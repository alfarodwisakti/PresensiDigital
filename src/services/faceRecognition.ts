import type * as OrtType from 'onnxruntime-web';
import type { DetectedFaceBox } from './faceDetection';
import {
  computeFaceMesh3dDescriptor,
  FACE_MESH_3D_DESCRIPTOR_LENGTH,
  averageFaceMesh3dDescriptors,
  faceMesh3dDistance
} from './faceMesh3d';
import { processAlignedFaceFrame } from './faceWorkerClient';
import {
  probeHardwareBackends,
  recordEngineBackend,
  recordInferenceLatency
} from './faceWebMlRuntime';
import { loadOrtModule } from './yoloFaceDetection';

export const ARCFACE_EMBEDDING_LENGTH = 512;
const ARCFACE_INPUT_SIZE = 112;

export interface FallbackFaceKeypoints {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  mouth: { x: number; y: number };
  noseTip?: { x: number; y: number };
}

export interface Face3dBiometricSample {
  descriptor: number[];
  mesh3d?: number[];
  poseGallery?: number[][];
}

export interface MultiPoseEnrollmentResult {
  descriptor: number[];
  mesh3d?: number[];
  poseGallery: number[][];
}

let arcfaceSessionPromise: Promise<OrtType.InferenceSession> | null = null;
let arcfaceModelReady = false;
let scratchResizeCanvas: HTMLCanvasElement | null = null;
let scratchInputBuffer: Float32Array | null = null;

export function isFaceRecognitionModelReady(): boolean {
  return arcfaceModelReady;
}

function disposeOrtTensor(tensor: unknown): void {
  try {
    if (tensor && typeof (tensor as { dispose?: () => void }).dispose === 'function') {
      (tensor as { dispose: () => void }).dispose();
    }
  } catch {
    // Abaikan jika tensor sudah dibersihkan runtime
  }
}

/**
 * Memuat model pengenalan wajah modern InsightFace ArcFace MobileFaceNet (`w600k_mbf.onnx`, 512-D)
 * lewat 1 runtime ONNX (WebGPU -> WebGL2 -> WASM) tanpa TensorFlow.js / face-api.js.
 */
export function loadFaceRecognitionModel(): Promise<OrtType.InferenceSession> {
  if (!arcfaceSessionPromise) {
    arcfaceSessionPromise = (async () => {
      const [capabilities, ort] = await Promise.all([probeHardwareBackends(), loadOrtModule()]);
      try {
        ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
        ort.env.wasm.simd = capabilities.wasmSimdAvailable;
      } catch {
        // Abaikan jika properti env dikunci
      }

      const modelUrl = `${import.meta.env.BASE_URL}models/w600k_mbf.onnx`;
      // Hindari backend legacy 'webgl' karena tidak mendukung dimensi batch dinamis '[,3,112,112]' pada w600k_mbf.onnx
      const providerCandidates: Array<{ id: 'webgpu' | 'wasm'; label: string }> = [];
      if (capabilities.webgpuAvailable) {
        providerCandidates.push({ id: 'webgpu', label: 'WebGPU (ArcFace 512D)' });
      }
      providerCandidates.push({ id: 'wasm', label: 'WASM-SIMD (ArcFace 512D)' });

      let lastError: unknown = null;
      for (const candidate of providerCandidates) {
        try {
          const t0 = performance.now();
          const session = await ort.InferenceSession.create(modelUrl, {
            executionProviders: [candidate.id],
            graphOptimizationLevel: 'all'
          });
          // Uji 1 kali inferensi dummy untuk memastikan provider benar-benar berjalan mulus pada perangkat ini
          const dummyInput = new ort.Tensor(
            'float32',
            new Float32Array(3 * ARCFACE_INPUT_SIZE * ARCFACE_INPUT_SIZE),
            [1, 3, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE]
          );
          const inputName = session.inputNames[0] || 'input.1';
          const warmupOut = await session.run({ [inputName]: dummyInput });
          disposeOrtTensor(dummyInput);
          for (const value of Object.values(warmupOut)) {
            disposeOrtTensor(value);
          }
          arcfaceModelReady = true;
          recordEngineBackend('faceRecognition128d', candidate.label, performance.now() - t0);
          return session;
        } catch (err) {
          lastError = err;
          console.warn(`[WebML] ArcFace gagal pada ${candidate.label}, mencoba fallback:`, err);
        }
      }

      throw lastError instanceof Error
        ? lastError
        : new Error('Gagal memuat model pengenalan wajah ArcFace MobileFaceNet (ONNX).');
    })().catch((err) => {
      arcfaceSessionPromise = null;
      arcfaceModelReady = false;
      throw err;
    });
  }
  return arcfaceSessionPromise;
}

/**
 * Fallback keypoints kini langsung dipasok oleh detektor YuNet (5 landmark) di `faceDetection.ts`,
 * sehingga tidak lagi memuat model landmark TensorFlow.js yang berat.
 */
export async function detectFallbackFaceKeypoints(
  _video: HTMLVideoElement,
  _box: Pick<DetectedFaceBox, 'x' | 'y' | 'width' | 'height'>
): Promise<FallbackFaceKeypoints | undefined> {
  return undefined;
}

function getResizeCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!scratchResizeCanvas) {
    scratchResizeCanvas = document.createElement('canvas');
    scratchResizeCanvas.width = ARCFACE_INPUT_SIZE;
    scratchResizeCanvas.height = ARCFACE_INPUT_SIZE;
  }
  const ctx = scratchResizeCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D untuk normalisasi wajah ArcFace tidak tersedia.');
  }
  return { canvas: scratchResizeCanvas, ctx };
}

/**
 * Normalisasi kecerahan & kontras adaptif ringan untuk membantu kamera buram/gelap
 * tanpa merusak detail pada kamera yang sudah terang dan tajam.
 */
function buildArcFaceTensorBuffer(rgbaOrRgb: Uint8ClampedArray | Int32Array, stride: 3 | 4): Float32Array {
  const planeSize = ARCFACE_INPUT_SIZE * ARCFACE_INPUT_SIZE;
  if (!scratchInputBuffer || scratchInputBuffer.length !== 3 * planeSize) {
    scratchInputBuffer = new Float32Array(3 * planeSize);
  }

  let minLum = 255;
  let maxLum = 0;
  let sumLum = 0;
  for (let i = 0, p = 0; i < planeSize; i += 1, p += stride) {
    const lum = 0.299 * rgbaOrRgb[p] + 0.587 * rgbaOrRgb[p + 1] + 0.114 * rgbaOrRgb[p + 2];
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;
    sumLum += lum;
  }

  const meanLum = sumLum / planeSize;
  const spread = maxLum - minLum;
  const shouldEnhance = (meanLum < 92 || spread < 95) && spread > 12;
  const gain = shouldEnhance ? Math.min(1.85, 195 / spread) : 1;
  const lift = shouldEnhance ? Math.max(0, 118 - meanLum * gain) * 0.45 : 0;

  const rOffset = 0;
  const gOffset = planeSize;
  const bOffset = planeSize * 2;

  for (let i = 0, p = 0; i < planeSize; i += 1, p += stride) {
    let r = rgbaOrRgb[p];
    let g = rgbaOrRgb[p + 1];
    let b = rgbaOrRgb[p + 2];

    if (shouldEnhance) {
      r = Math.max(0, Math.min(255, (r - minLum) * gain + lift));
      g = Math.max(0, Math.min(255, (g - minLum) * gain + lift));
      b = Math.max(0, Math.min(255, (b - minLum) * gain + lift));
    }

    // ArcFace MobileFaceNet (w600k_mbf): RGB NCHW normalized ke [-1, 1]
    scratchInputBuffer[rOffset + i] = (r - 127.5) / 127.5;
    scratchInputBuffer[gOffset + i] = (g - 127.5) / 127.5;
    scratchInputBuffer[bOffset + i] = (b - 127.5) / 127.5;
  }

  return scratchInputBuffer;
}

function l2Normalize(raw: Float32Array): number[] {
  let normSq = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const v = raw[i];
    if (!Number.isFinite(v)) {
      throw new Error('Vektor wajah ArcFace tidak valid.');
    }
    normSq += v * v;
  }
  const norm = Math.sqrt(normSq);
  if (!Number.isFinite(norm) || norm < 1e-6) {
    throw new Error('Vektor wajah ArcFace kosong. Tambah pencahayaan lalu coba lagi.');
  }
  const out = new Array<number>(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    out[i] = Number((raw[i] / norm).toFixed(5));
  }
  return out;
}

async function runArcFaceInference(inputBuffer: Float32Array): Promise<number[]> {
  const [ort, session] = await Promise.all([loadOrtModule(), loadFaceRecognitionModel()]);
  const inputName = session.inputNames[0] || 'input.1';
  const outputName = session.outputNames[0] || '516';
  const tensor = new ort.Tensor('float32', inputBuffer, [1, 3, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE]);

  let outputs: OrtType.InferenceSession.OnnxValueMapType | null = null;
  const t0 = performance.now();
  try {
    outputs = await session.run({ [inputName]: tensor });
    recordInferenceLatency('embed128d', performance.now() - t0);
    const outTensor = outputs[outputName];
    if (!outTensor || !(outTensor.data instanceof Float32Array) || outTensor.data.length !== ARCFACE_EMBEDDING_LENGTH) {
      throw new Error('Output embedding ArcFace 512-D tidak sesuai.');
    }
    return l2Normalize(outTensor.data);
  } finally {
    disposeOrtTensor(tensor);
    if (outputs) {
      for (const value of Object.values(outputs)) {
        disposeOrtTensor(value);
      }
    }
  }
}

export async function computeFaceDescriptor(canvas: HTMLCanvasElement): Promise<number[]> {
  const { ctx } = getResizeCanvas();
  ctx.clearRect(0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
  ctx.drawImage(canvas, 0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
  const rgba = ctx.getImageData(0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE).data;
  const buffer = buildArcFaceTensorBuffer(rgba, 4);
  return runArcFaceInference(buffer);
}

export async function computeFaceDescriptorFromRgbBuffer(
  rgbBuffer: Int32Array,
  width: number = 150,
  height: number = 150
): Promise<number[]> {
  if (width === ARCFACE_INPUT_SIZE && height === ARCFACE_INPUT_SIZE) {
    return runArcFaceInference(buildArcFaceTensorBuffer(rgbBuffer, 3));
  }

  // Resample bilinear cepat ke 112x112 untuk ArcFace MobileFaceNet
  const { ctx } = getResizeCanvas();
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = width;
  srcCanvas.height = height;
  const srcCtx = srcCanvas.getContext('2d');
  if (!srcCtx) {
    throw new Error('Gagal menyiapkan kanvas resample wajah.');
  }
  const imgData = srcCtx.createImageData(width, height);
  const dst = imgData.data;
  for (let i = 0, s = 0, d = 0; i < width * height; i += 1, s += 3, d += 4) {
    dst[d] = rgbBuffer[s];
    dst[d + 1] = rgbBuffer[s + 1];
    dst[d + 2] = rgbBuffer[s + 2];
    dst[d + 3] = 255;
  }
  srcCtx.putImageData(imgData, 0, 0);
  ctx.clearRect(0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
  ctx.drawImage(srcCanvas, 0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
  srcCanvas.width = 0;
  srcCanvas.height = 0;

  const rgba = ctx.getImageData(0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE).data;
  return runArcFaceInference(buildArcFaceTensorBuffer(rgba, 4));
}

/**
 * Jalur terpadu berkecepatan tinggi berbasis Web Worker + ArcFace MobileFaceNet 512-D (ONNX).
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
  scratchInputBuffer = null;
  if (scratchResizeCanvas) {
    scratchResizeCanvas.width = 0;
    scratchResizeCanvas.height = 0;
    scratchResizeCanvas = null;
  }
}

export function isSupportedDescriptorLength(length: number): boolean {
  return length === ARCFACE_EMBEDDING_LENGTH || length === 128;
}

/**
 * Jarak biometrik wajah:
 * - Untuk ArcFace 512-D: Cosine Distance (`1 - cosSim`), sangat stabil di kamera buram/gelap maupun bagus.
 * - Untuk 128-D lama: tetap didukung agar transisi aman tanpa error.
 */
export function faceDescriptorDistance(left: number[], right: number[]): number {
  if (!isSupportedDescriptorLength(left.length) || left.length !== right.length) {
    return Infinity;
  }

  let dot = 0;
  let leftNormSq = 0;
  let rightNormSq = 0;
  for (let i = 0; i < left.length; i += 1) {
    const lv = left[i];
    const rv = right[i];
    dot += lv * rv;
    leftNormSq += lv * lv;
    rightNormSq += rv * rv;
  }

  const leftNorm = Math.sqrt(leftNormSq);
  const rightNorm = Math.sqrt(rightNormSq);
  if (!Number.isFinite(leftNorm) || !Number.isFinite(rightNorm) || leftNorm < 1e-6 || rightNorm < 1e-6) {
    return Infinity;
  }

  const cosSim = Math.max(-1, Math.min(1, dot / (leftNorm * rightNorm)));
  return Math.max(0, 1 - cosSim);
}

export function hybridFace3dDistance(
  left: Face3dBiometricSample,
  right: Face3dBiometricSample
): number {
  let effectiveAppearance = faceDescriptorDistance(left.descriptor, right.descriptor);
  if (!Number.isFinite(effectiveAppearance)) return Infinity;

  const gallery =
    right.poseGallery && right.poseGallery.length > 0
      ? right.poseGallery
      : left.poseGallery && left.poseGallery.length > 0
        ? left.poseGallery
        : null;
  const probeDescriptor =
    right.poseGallery && right.poseGallery.length > 0 ? left.descriptor : right.descriptor;

  if (gallery) {
    let bestPoseDist = Infinity;
    for (const poseVec of gallery) {
      if (Array.isArray(poseVec) && poseVec.length === probeDescriptor.length) {
        const d = faceDescriptorDistance(probeDescriptor, poseVec);
        if (d < bestPoseDist) bestPoseDist = d;
      }
    }
    if (Number.isFinite(bestPoseDist)) {
      effectiveAppearance = Math.min(
        effectiveAppearance,
        0.35 * effectiveAppearance + 0.65 * bestPoseDist
      );
    }
  }

  if (
    left.mesh3d &&
    right.mesh3d &&
    left.mesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH &&
    right.mesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH
  ) {
    const meshDist = faceMesh3dDistance(left.mesh3d, right.mesh3d);
    if (Number.isFinite(meshDist)) {
      if (meshDist > 1.1) return Infinity;
      const meshDelta = Math.max(-0.02, Math.min(0.025, (meshDist - 0.42) * 0.06));
      return Math.max(0, effectiveAppearance + meshDelta);
    }
  }
  return effectiveAppearance;
}

export function appendConsistentFaceSample(
  existingSamples: number[][],
  nextSample: number[],
  maxSampleDistance: number = 0.32
): { samples: number[][]; stable: boolean } {
  if (!isSupportedDescriptorLength(nextSample.length) || nextSample.some((v) => !Number.isFinite(v))) {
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
  maxAppearanceDistance: number = 0.32,
  maxMesh3dDistance: number = 0.48
): { samples: Face3dBiometricSample[]; stable: boolean } {
  if (
    !isSupportedDescriptorLength(nextSample.descriptor.length) ||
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
 * Merata-ratakan sampel embedding ArcFace 512-D dengan menolak outlier lalu menormalisasi ke unit-norm (L2 = 1).
 */
export function averageFaceDescriptors(samples: number[][]): number[] {
  if (samples.length === 0) {
    throw new Error('Sampel descriptor wajah tidak lengkap.');
  }
  const dim = samples[0].length;
  if (!isSupportedDescriptorLength(dim) || samples.some((sample) => sample.length !== dim)) {
    throw new Error('Dimensi sampel descriptor wajah tidak konsisten.');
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
    const outlierCutoff = Math.max(medianDistance * 1.45, 0.24);
    const inliers = samples.filter((_, i) => meanDistances[i] <= outlierCutoff);
    if (inliers.length >= 3) {
      selectedSamples = inliers;
    }
  }

  const average = new Array<number>(dim).fill(0);
  for (const sample of selectedSamples) {
    for (let i = 0; i < dim; i += 1) {
      average[i] += sample[i];
    }
  }
  const rawNorm = Math.hypot(...average);
  if (!Number.isFinite(rawNorm) || rawNorm < 1e-6) {
    throw new Error('Rata-rata descriptor wajah tidak valid.');
  }

  return average.map((val) => Number((val / rawNorm).toFixed(5)));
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

/**
 * Menyusun profil biometrik Multi-Pose (ArcFace 512-D) dari pemindaian putar wajah 3D.
 */
export function synthesizeMultiPoseFaceProfile(input: {
  center: Face3dBiometricSample[];
  left: Face3dBiometricSample[];
  right: Face3dBiometricSample[];
  up: Face3dBiometricSample[];
  down: Face3dBiometricSample[];
}): MultiPoseEnrollmentResult {
  if (input.center.length === 0) {
    throw new Error('Sampel wajah menghadap lurus (tengah) belum terekam.');
  }

  const frontalProfile = averageFace3dBiometricSamples(input.center);
  const frontalDescriptor = frontalProfile.descriptor;
  const frontalNorm = Math.hypot(...frontalDescriptor);
  if (!Number.isFinite(frontalNorm) || frontalNorm < 0.5) {
    throw new Error('Vektor utama wajah frontal tidak valid.');
  }

  const quantize4 = (vec: number[]) => vec.map((v) => Number(v.toFixed(4)));
  const poseGallery: number[][] = [quantize4(frontalDescriptor)];
  const directionalAnchors: number[][] = [];

  const buckets = [input.left, input.right, input.up, input.down];
  for (const bucket of buckets) {
    if (bucket.length === 0) continue;
    const anchor = averageFaceDescriptors(bucket.map((s) => s.descriptor));
    const distToFrontal = faceDescriptorDistance(frontalDescriptor, anchor);
    if (!Number.isFinite(distToFrontal) || distToFrontal > 0.58) {
      throw new Error(
        'Konsistensi identitas berubah saat memutar wajah. Pastikan hanya satu wajah siswa yang sama di depan kamera.'
      );
    }
    directionalAnchors.push(anchor);
    poseGallery.push(quantize4(anchor));
  }

  let masterDescriptor = frontalDescriptor;
  if (directionalAnchors.length > 0) {
    const dirMean = frontalDescriptor.map(
      (_, idx) =>
        directionalAnchors.reduce((sum, vec) => sum + vec[idx], 0) / directionalAnchors.length
    );
    const blended = frontalDescriptor.map((val, idx) => 0.64 * val + 0.36 * dirMean[idx]);
    const blendedNorm = Math.hypot(...blended);
    if (Number.isFinite(blendedNorm) && blendedNorm > 1e-6) {
      masterDescriptor = blended.map((v) => Number((v / blendedNorm).toFixed(5)));
    }
  }

  const allMeshCandidates = [
    ...input.center,
    ...input.center,
    ...input.left,
    ...input.right,
    ...input.up,
    ...input.down
  ]
    .map((s) => s.mesh3d)
    .filter((m): m is number[] => Array.isArray(m) && m.length === FACE_MESH_3D_DESCRIPTOR_LENGTH);

  const masterMesh3d =
    allMeshCandidates.length > 0 ? averageFaceMesh3dDescriptors(allMeshCandidates) : undefined;

  return {
    descriptor: masterDescriptor,
    mesh3d: masterMesh3d,
    poseGallery
  };
}
