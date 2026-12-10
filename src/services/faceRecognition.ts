import type * as FaceApi from 'face-api.js';
import type { DetectedFaceBox } from './faceDetection';
import {
  averageFaceMesh3dDescriptors,
  computeFaceMesh3dDescriptor,
  FACE_MESH_3D_DESCRIPTOR_LENGTH,
  faceMesh3dDistance
} from './faceMesh3d';
import {
  probeHardwareBackends,
  recordEngineBackend,
  recordInferenceLatency,
  registerMemorySnapshotProvider
} from './faceWebMlRuntime';
import { processAlignedFaceFrame } from './faceWorkerClient';

export interface FallbackFaceKeypoints {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  mouth: { x: number; y: number };
  noseTip: { x: number; y: number };
}

/**
 * Paket sampel biometrik wajah hibrida:
 * - `descriptor`: 128 angka embedding tekstur mendalam (ResNet-34 pada chip wajah terfrontalisasi 3D)
 * - `mesh3d`: 64 angka tanda tangan geometri kraniofasial 3D Face Mesh kanonik (478 titik)
 */
export interface Face3dBiometricSample {
  descriptor: number[];
  mesh3d?: number[];
}

let faceApiPromise: Promise<typeof FaceApi> | null = null;
let landmarkModelLoaded = false;
let pooledFallbackPatchCanvas: HTMLCanvasElement | null = null;

function safeSetTfFlag(tf: any, flagName: string, value: boolean | number): void {
  try {
    const env = tf.ENV || (typeof tf.env === 'function' ? tf.env() : null);
    if (!env) return;
    if (env.registry && !(flagName in env.registry) && env.features && !(flagName in env.features)) {
      return;
    }
    env.set(flagName, value);
  } catch {
    // Abaikan jika flag tidak terdaftar pada versi tfjs-core ini
  }
}

/**
 * Menegosiasikan backend TensorFlow.js dengan prioritas ketat: WebGPU -> WebGL2 -> WASM -> CPU.
 */
async function negotiateTfBackend(faceapi: typeof FaceApi): Promise<string> {
  const capabilities = await probeHardwareBackends();
  const tf: any = faceapi.tf;
  const registry: Record<string, unknown> = tf.engine?.()?.registryFactory ?? {};

  const candidates: string[] = [];
  if (capabilities.webgpuAvailable && 'webgpu' in registry) {
    candidates.push('webgpu');
  }
  if ('webgl' in registry) {
    candidates.push('webgl');
  }
  if ('wasm' in registry) {
    candidates.push('wasm');
  }
  candidates.push('cpu');

  // Optimasi shader WebGL2 sebelum backend diinisialisasi
  safeSetTfFlag(tf, 'WEBGL_PACK', true);
  safeSetTfFlag(tf, 'WEBGL_CONV_IM2COL', true);
  safeSetTfFlag(tf, 'WEBGL_LAZILY_UNPACK', true);
  // Jaga presisi FP32 agar jarak Euclidean embedding 128D tetap konsisten di semua perangkat
  safeSetTfFlag(tf, 'WEBGL_FORCE_F16_TEXTURES', false);

  for (const backendName of candidates) {
    try {
      const ok = await tf.setBackend(backendName);
      if (!ok) continue;
      await tf.ready();
      const active = String(tf.getBackend?.() || backendName);
      if (active === 'webgl') {
        const glVersion = Number(tf.ENV?.getNumber?.('WEBGL_VERSION') ?? 1);
        return glVersion >= 2 ? 'WebGL2 (TFJS)' : 'WebGL1 (TFJS)';
      }
      if (active === 'webgpu') return 'WebGPU (TFJS)';
      if (active === 'wasm') return 'WASM (TFJS)';
      return `${active.toUpperCase()} (TFJS)`;
    } catch (err) {
      console.warn(`[WebML] Gagal mengaktifkan backend TFJS '${backendName}', mencoba fallback.`, err);
    }
  }

  await tf.ready();
  return `${String(tf.getBackend?.() || 'cpu').toUpperCase()} (TFJS)`;
}

/**
 * Warmup dummy tensor pada ResNet-34 (150x150x3) dan Landmark68Tiny (112x112x3)
 * dengan pembersihan tensor deterministik (0 tensor bocor).
 */
async function warmupFaceRecognitionNets(faceapi: typeof FaceApi): Promise<number> {
  const t0 = performance.now();
  const tf: any = faceapi.tf;

  let dummyRecInput: FaceApi.tf.Tensor3D | null = null;
  let dummyRecOutput: FaceApi.tf.Tensor2D | null = null;
  try {
    dummyRecInput = tf.zeros([150, 150, 3], 'int32');
    const netInput = new faceapi.NetInput([dummyRecInput as any]);
    dummyRecOutput = tf.tidy(() => faceapi.nets.faceRecognitionNet.forwardInput(netInput));
    await dummyRecOutput!.data();
  } catch (warmupErr) {
    console.warn('[WebML] Warmup FaceRecognitionNet dilewati:', warmupErr);
  } finally {
    dummyRecInput?.dispose();
    dummyRecOutput?.dispose();
  }

  if (landmarkModelLoaded) {
    let dummyLmInput: FaceApi.tf.Tensor3D | null = null;
    try {
      dummyLmInput = tf.zeros([112, 112, 3], 'int32');
      const lmNet: any = faceapi.nets.faceLandmark68TinyNet;
      if (typeof lmNet.forwardInput === 'function') {
        const lmOut = tf.tidy(() =>
          lmNet.forwardInput(new faceapi.NetInput([dummyLmInput as any]))
        );
        if (lmOut && typeof lmOut.data === 'function') {
          await lmOut.data();
          lmOut.dispose();
        }
      }
    } catch {
      // Abaikan kegagalan warmup landmark cadangan
    } finally {
      dummyLmInput?.dispose();
    }
  }

  return performance.now() - t0;
}

export function loadFaceRecognitionModel(): Promise<typeof FaceApi> {
  if (!faceApiPromise) {
    faceApiPromise = import('face-api.js')
      .then(async (faceapi) => {
        const backendLabel = await negotiateTfBackend(faceapi);

        registerMemorySnapshotProvider(() => {
          try {
            const mem: any = faceapi.tf.memory();
            return {
              numTensors: mem.numTensors ?? 0,
              numBytes: mem.numBytes ?? 0,
              numBytesInGPU: mem.numBytesInGPU
            };
          } catch {
            return null;
          }
        });

        const modelsUri = `${import.meta.env.BASE_URL}face-models`;
        await faceapi.nets.faceRecognitionNet.loadFromUri(modelsUri);
        try {
          await faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelsUri);
          landmarkModelLoaded = true;
        } catch (landmarkError) {
          landmarkModelLoaded = false;
          console.warn(
            '[WebML] Model landmark 68 tiny gagal dimuat; fallback alignment memakai kotak deteksi.',
            landmarkError
          );
        }

        const warmupMs = await warmupFaceRecognitionNets(faceapi);
        recordEngineBackend('faceRecognition128d', backendLabel, warmupMs);
        return faceapi;
      })
      .catch((error: unknown) => {
        faceApiPromise = null;
        landmarkModelLoaded = false;
        throw error;
      });
  }
  return faceApiPromise;
}

function getPooledFallbackPatchCanvas(width: number, height: number): HTMLCanvasElement {
  if (!pooledFallbackPatchCanvas) {
    pooledFallbackPatchCanvas = document.createElement('canvas');
  }
  if (pooledFallbackPatchCanvas.width !== width || pooledFallbackPatchCanvas.height !== height) {
    pooledFallbackPatchCanvas.width = width;
    pooledFallbackPatchCanvas.height = height;
  }
  return pooledFallbackPatchCanvas;
}

export async function detectFallbackFaceKeypoints(
  video: HTMLVideoElement,
  box: { x: number; y: number; width: number; height: number }
): Promise<FallbackFaceKeypoints | undefined> {
  const faceapi = await loadFaceRecognitionModel();
  if (!landmarkModelLoaded || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return undefined;
  }

  const padX = box.width * 0.15;
  const padY = box.height * 0.15;
  const sx = Math.max(0, Math.floor(box.x - padX));
  const sy = Math.max(0, Math.floor(box.y - padY));
  const sw = Math.min(video.videoWidth - sx, Math.ceil(box.width + padX * 2));
  const sh = Math.min(video.videoHeight - sy, Math.ceil(box.height + padY * 2));
  if (sw < 32 || sh < 32) return undefined;

  const patch = getPooledFallbackPatchCanvas(sw, sh);
  const context = patch.getContext('2d');
  if (!context) return undefined;
  context.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);

  const tf: any = faceapi.tf;
  let inputTensor: FaceApi.tf.Tensor3D | null = null;
  let landmarksResult: FaceApi.FaceLandmarks68 | undefined;

  try {
    inputTensor = tf.browser.fromPixels(patch);
    const detected = await faceapi.nets.faceLandmark68TinyNet.detectLandmarks(inputTensor as any);
    landmarksResult = Array.isArray(detected) ? detected[0] : detected;
  } catch (gpuError) {
    console.warn(
      '[WebML] Backend GPU gagal saat mendeteksi landmark fallback; beralih ke backend CPU.',
      gpuError
    );
    inputTensor?.dispose();
    inputTensor = null;
    const cpuReady = await faceapi.tf.setBackend('cpu');
    if (!cpuReady) return undefined;
    await faceapi.tf.ready();
    recordEngineBackend('faceRecognition128d', 'CPU-Fallback (TFJS)');
    inputTensor = tf.browser.fromPixels(patch);
    const detected = await faceapi.nets.faceLandmark68TinyNet.detectLandmarks(inputTensor as any);
    landmarksResult = Array.isArray(detected) ? detected[0] : detected;
  } finally {
    inputTensor?.dispose();
  }

  if (!landmarksResult || landmarksResult.positions.length < 68) {
    return undefined;
  }

  const centroid = (points: Array<{ x: number; y: number }>) => {
    const total = points.reduce(
      (acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }),
      { x: 0, y: 0 }
    );
    return { x: total.x / points.length, y: total.y / points.length };
  };

  const leftEyePts = landmarksResult.getLeftEye();
  const rightEyePts = landmarksResult.getRightEye();
  const mouthPts = landmarksResult.getMouth();
  if (leftEyePts.length === 0 || rightEyePts.length === 0 || mouthPts.length === 0) {
    return undefined;
  }

  const rawLeftEye = centroid(leftEyePts);
  const rawRightEye = centroid(rightEyePts);
  const rawMouth = centroid(mouthPts);

  const eyes = [
    { x: sx + rawLeftEye.x, y: sy + rawLeftEye.y },
    { x: sx + rawRightEye.x, y: sy + rawRightEye.y }
  ].sort((a, b) => a.x - b.x);
  const mouth = { x: sx + rawMouth.x, y: sy + rawMouth.y };
  const nosePoint = landmarksResult.positions[30];
  const noseTip = { x: sx + nosePoint.x, y: sy + nosePoint.y };

  return {
    leftEye: eyes[0],
    rightEye: eyes[1],
    mouth,
    noseTip
  };
}

/**
 * Mengeksekusi forward pass ResNet-34 128D dengan pembersihan tensor deterministik (`tf.tidy` + `finally .dispose()`)
 * sehingga tidak ada kebocoran tekstur VRAM meskipun terjadi eksepsi asinkron.
 */
async function runFaceRecognitionTensorPass(
  faceapi: typeof FaceApi,
  makeInputTensor: () => FaceApi.tf.Tensor3D
): Promise<number[]> {
  const t0 = performance.now();
  const tf: any = faceapi.tf;

  const executeOnce = async (): Promise<Float32Array> => {
    let inputTensor: FaceApi.tf.Tensor3D | null = null;
    let outputTensor: FaceApi.tf.Tensor2D | null = null;
    try {
      inputTensor = makeInputTensor();
      const netInput = new faceapi.NetInput([inputTensor as any]);
      outputTensor = tf.tidy(() => faceapi.nets.faceRecognitionNet.forwardInput(netInput));
      const raw = await outputTensor!.data();
      return raw instanceof Float32Array ? raw : Float32Array.from(raw);
    } finally {
      inputTensor?.dispose();
      outputTensor?.dispose();
    }
  };

  let descriptor: Float32Array;
  try {
    descriptor = await executeOnce();
  } catch (gpuError) {
    console.warn(
      '[WebML] Backend GPU gagal saat mengekstrak vektor wajah 128D; beralih ke backend CPU.',
      gpuError
    );
    const cpuReady = await faceapi.tf.setBackend('cpu');
    if (!cpuReady) throw gpuError;
    await faceapi.tf.ready();
    recordEngineBackend('faceRecognition128d', 'CPU-Fallback (TFJS)');
    descriptor = await executeOnce();
  } finally {
    recordInferenceLatency('embed128d', performance.now() - t0);
  }

  if (
    !descriptor ||
    descriptor.length !== 128 ||
    Array.from(descriptor).some((value) => !Number.isFinite(value))
  ) {
    throw new Error(
      'Vektor wajah tidak berhasil dibuat. Coba tambah pencahayaan dan hadapkan wajah ke kamera.'
    );
  }
  return Array.from(descriptor);
}

export async function computeFaceDescriptor(canvas: HTMLCanvasElement): Promise<number[]> {
  const faceapi = await loadFaceRecognitionModel();
  const tf: any = faceapi.tf;
  return runFaceRecognitionTensorPass(faceapi, () => tf.browser.fromPixels(canvas));
}

export async function computeFaceDescriptorFromRgbBuffer(
  rgbBuffer: Int32Array,
  width: number = 150,
  height: number = 150
): Promise<number[]> {
  const faceapi = await loadFaceRecognitionModel();
  const tf: any = faceapi.tf;
  return runFaceRecognitionTensorPass(faceapi, () =>
    tf.tensor3d(rgbBuffer, [height, width, 3], 'int32')
  );
}

/**
 * Jalur terpadu berkecepatan tinggi berbasis Web Worker + OffscreenCanvas:
 * - Mengirim potongan ROI video ke Worker untuk alignment perspektif 3D (150x150),
 *   uji ketajaman Laplacian & pencahayaan, serta ekstraksi vektor geometri 3D Face Mesh (64D) di luar main thread.
 * - Mengeksekusi tensor ResNet-34 (128D) di GPU dengan pembersihan VRAM deterministik.
 */
export async function extractAlignedFace3dSampleOptimized(
  video: HTMLVideoElement,
  face: DetectedFaceBox
): Promise<{
  ok: boolean;
  sample?: Face3dBiometricSample;
  status: string;
}> {
  const workerResult = await processAlignedFaceFrame(video, face);
  if (!workerResult.ok || !workerResult.rgbInt32 || !workerResult.chipSize) {
    return {
      ok: false,
      status: workerResult.status || 'Perbaiki pencahayaan dan tahan posisi wajah.'
    };
  }

  const descriptor = await computeFaceDescriptorFromRgbBuffer(
    workerResult.rgbInt32,
    workerResult.chipSize,
    workerResult.chipSize
  );

  return {
    ok: true,
    status: '',
    sample: {
      descriptor,
      mesh3d: workerResult.mesh3d
    }
  };
}

/**
 * Mengekstrak sampel biometrik hibrida 3D dari canvas crop yang sudah diselaraskan (kompatibilitas API lama).
 */
export async function computeFace3dBiometricSample(
  crop: HTMLCanvasElement,
  face: DetectedFaceBox,
  videoWidth: number,
  videoHeight: number
): Promise<Face3dBiometricSample> {
  const descriptor = await computeFaceDescriptor(crop);
  let mesh3d: number[] | undefined;
  if (face.normalizedLandmarks && face.normalizedLandmarks.length >= 468) {
    try {
      mesh3d = computeFaceMesh3dDescriptor(
        face.normalizedLandmarks,
        videoWidth,
        videoHeight,
        face.mesh3d?.blendshapes
      );
    } catch (meshError) {
      console.warn('Ekstraksi vektor geometri 3D Face Mesh dilewati pada frame ini:', meshError);
    }
  }
  return { descriptor, mesh3d };
}

export function releaseFaceRecognitionScratchBuffers(): void {
  if (pooledFallbackPatchCanvas) {
    pooledFallbackPatchCanvas.width = 0;
    pooledFallbackPatchCanvas.height = 0;
    pooledFallbackPatchCanvas = null;
  }
}

export function faceDescriptorDistance(left: number[], right: number[]): number {
  if (left.length !== 128 || right.length !== 128) return Infinity;
  let sumSquares = 0;
  for (let index = 0; index < 128; index += 1) {
    const diff = left[index] - right[index];
    sumSquares += diff * diff;
  }
  return Math.sqrt(sumSquares);
}

export function hybridFace3dDistance(
  left: Face3dBiometricSample,
  right: Face3dBiometricSample
): number {
  const appearanceDist = faceDescriptorDistance(left.descriptor, right.descriptor);
  if (!Number.isFinite(appearanceDist)) return Infinity;

  if (
    left.mesh3d &&
    right.mesh3d &&
    left.mesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH &&
    right.mesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH
  ) {
    const meshDist = faceMesh3dDistance(left.mesh3d, right.mesh3d);
    if (Number.isFinite(meshDist)) {
      if (meshDist > 0.88) return Infinity;
      return 0.78 * appearanceDist + 0.22 * (meshDist * 0.52);
    }
  }
  return appearanceDist;
}

export function appendConsistentFaceSample(
  existingSamples: number[][],
  nextSample: number[],
  maxSampleDistance: number = 0.30
): { samples: number[][]; stable: boolean } {
  if (nextSample.length !== 128 || nextSample.some((value) => !Number.isFinite(value))) {
    return { samples: existingSamples, stable: false };
  }

  if (existingSamples.length === 0) {
    return { samples: [nextSample], stable: true };
  }

  const distanceToLast = faceDescriptorDistance(
    existingSamples[existingSamples.length - 1],
    nextSample
  );
  const maxDistanceToCluster = Math.max(
    ...existingSamples.map((sample) => faceDescriptorDistance(sample, nextSample))
  );

  if (distanceToLast > maxSampleDistance || maxDistanceToCluster > maxSampleDistance * 1.15) {
    return { samples: [nextSample], stable: false };
  }

  return { samples: [...existingSamples, nextSample], stable: true };
}

export function appendConsistentFace3dSample(
  existingSamples: Face3dBiometricSample[],
  nextSample: Face3dBiometricSample,
  maxAppearanceDistance: number = 0.30,
  maxMesh3dDistance: number = 0.48
): { samples: Face3dBiometricSample[]; stable: boolean } {
  if (
    nextSample.descriptor.length !== 128 ||
    nextSample.descriptor.some((value) => !Number.isFinite(value))
  ) {
    return { samples: existingSamples, stable: false };
  }

  if (existingSamples.length === 0) {
    return { samples: [nextSample], stable: true };
  }

  const last = existingSamples[existingSamples.length - 1];
  const distToLast = faceDescriptorDistance(last.descriptor, nextSample.descriptor);
  const maxDistToCluster = Math.max(
    ...existingSamples.map((s) => faceDescriptorDistance(s.descriptor, nextSample.descriptor))
  );

  let meshConsistent = true;
  if (nextSample.mesh3d && last.mesh3d) {
    const meshDist = faceMesh3dDistance(last.mesh3d, nextSample.mesh3d);
    if (meshDist > maxMesh3dDistance) {
      meshConsistent = false;
    }
  }

  if (
    !meshConsistent ||
    distToLast > maxAppearanceDistance ||
    maxDistToCluster > maxAppearanceDistance * 1.15
  ) {
    return { samples: [nextSample], stable: false };
  }

  return { samples: [...existingSamples, nextSample], stable: true };
}

/**
 * Merata-ratakan sampel descriptor wajah TANPA normalisasi L2 ke panjang 1.0
 * agar skala metrik Euclidean ResNet-34 tetap terkalibrasi.
 */
export function averageFaceDescriptors(samples: number[][]): number[] {
  if (samples.length === 0 || samples.some((sample) => sample.length !== 128)) {
    throw new Error('Sampel descriptor wajah tidak lengkap.');
  }

  let selectedSamples = samples;
  if (samples.length >= 4) {
    const meanDistances = samples.map((sample, i) => {
      let total = 0;
      for (let j = 0; j < samples.length; j += 1) {
        if (i !== j) total += faceDescriptorDistance(sample, samples[j]);
      }
      return total / (samples.length - 1);
    });
    const sortedDistances = [...meanDistances].sort((a, b) => a - b);
    const medianDistance = sortedDistances[Math.floor(sortedDistances.length / 2)];
    const outlierCutoff = Math.max(medianDistance * 1.45, 0.22);
    const inliers = samples.filter((_, i) => meanDistances[i] <= outlierCutoff);
    if (inliers.length >= 3) {
      selectedSamples = inliers;
    }
  }

  const average = selectedSamples[0].map(
    (_, index) =>
      selectedSamples.reduce((sum, sample) => sum + sample[index], 0) / selectedSamples.length
  );
  const norm = Math.hypot(...average);
  if (!Number.isFinite(norm) || norm === 0) {
    throw new Error('Rata-rata descriptor wajah tidak valid.');
  }
  return average;
}

export function averageFace3dBiometricSamples(
  samples: Face3dBiometricSample[]
): Face3dBiometricSample {
  const averagedDescriptor = averageFaceDescriptors(samples.map((s) => s.descriptor));
  const meshSamples = samples
    .map((s) => s.mesh3d)
    .filter((m): m is number[] => Array.isArray(m) && m.length === FACE_MESH_3D_DESCRIPTOR_LENGTH);

  const averagedMesh3d =
    meshSamples.length > 0 ? averageFaceMesh3dDescriptors(meshSamples) : undefined;

  return {
    descriptor: averagedDescriptor,
    mesh3d: averagedMesh3d
  };
}
