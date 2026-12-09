import type * as FaceApi from 'face-api.js';
import type { DetectedFaceBox } from './faceDetection';
import {
  averageFaceMesh3dDescriptors,
  computeFaceMesh3dDescriptor,
  FACE_MESH_3D_DESCRIPTOR_LENGTH,
  faceMesh3dDistance
} from './faceMesh3d';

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

export function loadFaceRecognitionModel(): Promise<typeof FaceApi> {
  if (!faceApiPromise) {
    faceApiPromise = import('face-api.js').then(async (faceapi) => {
      await faceapi.tf.ready();
      const modelsUri = `${import.meta.env.BASE_URL}face-models`;
      await faceapi.nets.faceRecognitionNet.loadFromUri(modelsUri);
      try {
        await faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelsUri);
        landmarkModelLoaded = true;
      } catch (landmarkError) {
        landmarkModelLoaded = false;
        console.warn('Model landmark 68 tiny gagal dimuat; fallback alignment memakai kotak deteksi.', landmarkError);
      }
      return faceapi;
    }).catch((error: unknown) => {
      faceApiPromise = null;
      landmarkModelLoaded = false;
      throw error;
    });
  }
  return faceApiPromise;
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

  const patch = document.createElement('canvas');
  patch.width = sw;
  patch.height = sh;
  const context = patch.getContext('2d');
  if (!context) return undefined;
  context.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);

  let landmarksResult: FaceApi.FaceLandmarks68;
  try {
    const detected = await faceapi.nets.faceLandmark68TinyNet.detectLandmarks(patch);
    landmarksResult = Array.isArray(detected) ? detected[0] : detected;
  } catch (gpuError) {
    console.warn('Backend GPU gagal saat mendeteksi landmark fallback; mencoba backend CPU.', gpuError);
    const cpuReady = await faceapi.tf.setBackend('cpu');
    if (!cpuReady) return undefined;
    await faceapi.tf.ready();
    const detected = await faceapi.nets.faceLandmark68TinyNet.detectLandmarks(patch);
    landmarksResult = Array.isArray(detected) ? detected[0] : detected;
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

export async function computeFaceDescriptor(canvas: HTMLCanvasElement): Promise<number[]> {
  const faceapi = await loadFaceRecognitionModel();
  let result: Float32Array | Float32Array[];
  try {
    result = await faceapi.nets.faceRecognitionNet.computeFaceDescriptor(canvas);
  } catch (gpuError) {
    console.warn('Backend GPU gagal saat membuat vektor wajah; mencoba backend CPU.', gpuError);
    const cpuReady = await faceapi.tf.setBackend('cpu');
    if (!cpuReady) throw gpuError;
    await faceapi.tf.ready();
    result = await faceapi.nets.faceRecognitionNet.computeFaceDescriptor(canvas);
  }

  const descriptor = Array.isArray(result) ? result[0] : result;
  if (!descriptor || descriptor.length !== 128 || Array.from(descriptor).some(value => !Number.isFinite(value))) {
    throw new Error('Vektor wajah tidak berhasil dibuat. Coba tambah pencahayaan dan hadapkan wajah ke kamera.');
  }
  return Array.from(descriptor);
}

/**
 * Mengekstrak sampel biometrik hibrida 3D (embedding 128D terfrontalisasi + geometri 3D Face Mesh 64D).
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

export function faceDescriptorDistance(left: number[], right: number[]): number {
  if (left.length !== 128 || right.length !== 128) return Infinity;
  let sumSquares = 0;
  for (let index = 0; index < 128; index += 1) {
    const diff = left[index] - right[index];
    sumSquares += diff * diff;
  }
  return Math.sqrt(sumSquares);
}

/**
 * Menghitung jarak biometrik hibrida yang menggabungkan embedding penampilan (128D)
 * dengan geometri kraniofasial 3D Face Mesh (64D) pada skala metrik yang terkalibrasi.
 */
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

/**
 * Menambahkan sampel descriptor hanya jika konsisten dengan sampel sebelumnya.
 * Jika wajah sempat bergerak/blur/berkedip sehingga jarak antar-frame melonjak,
 * buffer dimulai ulang dari sampel terbaru agar template tidak tercemar outlier.
 */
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

/**
 * Menambahkan sampel biometrik 3D hibrida (128D + 64D 3D Mesh) dengan pemeriksaan konsistensi ganda:
 * baik tekstur wajah maupun topologi 3D Face Mesh harus konsisten antar-frame.
 */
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
 * Merata-ratakan sampel descriptor wajah TANPA normalisasi L2 ke panjang 1.0.
 * PENTING: faceRecognitionNet (dlib ResNet-34) menghasilkan vektor dengan norm ~1.25–1.55
 * dan metrik Euclidean face-api.js dikalibrasi pada skala mentah tersebut. Membagi dengan
 * norm akan menyusutkan seluruh jarak antarwajah ~30–35% dan memicu salah cocok (false positive).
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

  const average = selectedSamples[0].map((_, index) =>
    selectedSamples.reduce((sum, sample) => sum + sample[index], 0) / selectedSamples.length
  );
  const norm = Math.hypot(...average);
  if (!Number.isFinite(norm) || norm === 0) {
    throw new Error('Rata-rata descriptor wajah tidak valid.');
  }
  return average;
}

/**
 * Merata-ratakan kumpulan sampel biometrik 3D menjadi satu template gabungan (128D + 64D 3D Face Mesh).
 */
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
