import type { FaceLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  analyzeFaceMesh3d,
  fallbackFaceMesh3dToCpu,
  isFaceMesh3dUsingGpuDelegate,
  type FaceMesh3dAnalysis
} from './faceMesh3d';
import {
  computeFace3dBiometricSample,
  detectFallbackFaceKeypoints,
  releaseFaceRecognitionScratchBuffers,
  type Face3dBiometricSample
} from './faceRecognition';
import { recordInferenceLatency } from './faceWebMlRuntime';
import { releaseFaceWorkerBuffers } from './faceWorkerClient';
import {
  detectFaceBoxes,
  releaseYoloScratchBuffers,
  type YoloFaceBox
} from './yoloFaceDetection';

export interface Point2D {
  x: number;
  y: number;
}

export interface FaceAlignmentKeypoints {
  leftEye: Point2D;
  rightEye: Point2D;
  mouth: Point2D;
  noseTip?: Point2D;
}

export interface FaceMeshPoint {
  x: number;
  y: number;
  z: number;
}

export interface DetectedFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  landmarks?: FaceMeshPoint[];
  /** 478 landmark 3D ternormalisasi [0..1] dari MediaPipe FaceLandmarker */
  normalizedLandmarks?: NormalizedLandmark[];
  /** Analisis geometri 3D kepala (Yaw/Pitch/Roll, kedalaman 3D, blendshapes, matriks 4x4) */
  mesh3d?: FaceMesh3dAnalysis;
  keypoints?: FaceAlignmentKeypoints;
}

export interface FaceFrameCheckResult {
  fits: boolean;
  status: string;
}

const MP_LEFT_IMAGE_EYE_INDICES = [33, 160, 158, 133, 153, 144] as const;
const MP_RIGHT_IMAGE_EYE_INDICES = [362, 385, 387, 263, 373, 380] as const;
const MP_MOUTH_INDICES = [
  61, 185, 40, 37, 0, 267, 270, 409,
  291, 375, 321, 314, 17, 84, 91, 146,
  78, 81, 13, 311, 308, 402, 14, 178
] as const;

const DLIB_CHIP_SIZE = 150;
const DLIB_REL_X = 0.5;
const DLIB_REL_Y = 0.43;
const DLIB_REL_SCALE = 0.45;

/**
 * Dimensi sisi terpanjang frame khusus inferensi deteksi wajah (misal 1280x720 -> 640x360).
 * Menjaga presisi sub-piksel 478 landmark mata/mulut pada jarak berdiri 60-100 cm sekaligus
 * tetap memangkas beban unggah tekstur GPU hingga 4x dibanding video HD penuh.
 */
const MAX_DETECTION_INFERENCE_DIM = 640;

/**
 * Throttling jalur cadangan YOLO11: jangan pernah memicu YOLO di setiap frame ruangan kosong!
 * Hanya jalankan maksimal sekali tiap 2200 ms setelah beberapa frame berturut-turut tanpa deteksi MediaPipe.
 */
const YOLO_FALLBACK_COOLDOWN_MS = 600;
const YOLO_FALLBACK_MIN_EMPTY_STREAK = 3;

const lastTimestamps = new WeakMap<FaceLandmarker, number>();
let pooledInferenceCanvas: HTMLCanvasElement | null = null;
let pooledCropCanvas: HTMLCanvasElement | null = null;
let pooledLuminanceBuffer: Float32Array | null = null;
let consecutiveEmptyFrames = 0;
let lastYoloFallbackAttemptAt = 0;
let runtimeLandmarkerOverride: FaceLandmarker | null = null;
let gpuFailureCount = 0;

function nextTimestamp(landmarker: FaceLandmarker): number {
  const timestamp = Math.max(performance.now(), (lastTimestamps.get(landmarker) ?? 1) + 1);
  lastTimestamps.set(landmarker, timestamp);
  return timestamp;
}

/**
 * Menurunkan resolusi frame video khusus untuk inferensi deteksi wajah (maks 416px dengan rasio aspek asli)
 * menggunakan satu `<canvas>` terpakai-ulang (zero per-frame DOM allocation).
 */
type FaceDetectionSource = HTMLVideoElement | HTMLImageElement;

function getSourceDimensions(source: FaceDetectionSource): { width: number; height: number } {
  return 'videoWidth' in source
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.naturalWidth, height: source.naturalHeight };
}

function prepareInferenceSurface(
  source: FaceDetectionSource
): HTMLVideoElement | HTMLImageElement | HTMLCanvasElement {
  const { width: vw, height: vh } = getSourceDimensions(source);
  const maxSide = Math.max(vw, vh);
  // Zero-copy: jika resolusi kamera sudah <= 640px (misal webcam 640x480), langsung proses tanpa copy ke canvas
  if (maxSide <= MAX_DETECTION_INFERENCE_DIM) {
    return source;
  }
  const scale = MAX_DETECTION_INFERENCE_DIM / maxSide;
  const targetW = Math.max(320, Math.round((vw * scale) / 2) * 2);
  const targetH = Math.max(240, Math.round((vh * scale) / 2) * 2);

  if (!pooledInferenceCanvas) {
    pooledInferenceCanvas = document.createElement('canvas');
  }
  if (pooledInferenceCanvas.width !== targetW || pooledInferenceCanvas.height !== targetH) {
    pooledInferenceCanvas.width = targetW;
    pooledInferenceCanvas.height = targetH;
  }

  const ctx = pooledInferenceCanvas.getContext('2d', { alpha: false });
  if (!ctx) {
    return source;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(source, 0, 0, targetW, targetH);
  return pooledInferenceCanvas;
}

/**
 * Membuka stream kamera tajam (HD 1280x720 dengan fallback mulus) yang optimal untuk webcam laptop maupun HP.
 */
export async function openCrispCameraStream(
  facingMode: 'user' | 'environment' = 'user'
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Browser ini tidak mendukung akses kamera.');
  }
  const isMobile =
    typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const constraintAttempts: MediaStreamConstraints[] = [
    {
      audio: false,
      video: isMobile
        ? {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            frameRate: { ideal: 30, max: 30 }
          }
        : {
            ...(facingMode === 'environment' ? { facingMode: { ideal: 'environment' } } : {}),
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            frameRate: { ideal: 30, max: 30 }
          }
    },
    {
      audio: false,
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    },
    { audio: false, video: true }
  ];

  let lastError: unknown;
  for (const constraints of constraintAttempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      lastError = err;
      const errName = (err as { name?: string })?.name;
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'NotFoundError') {
        throw err;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Kamera tidak dapat diakses.');
}

function averagePoints(landmarks: FaceMeshPoint[], indices: readonly number[]): Point2D {
  let sumX = 0;
  let sumY = 0;
  for (const idx of indices) {
    sumX += landmarks[idx].x;
    sumY += landmarks[idx].y;
  }
  return {
    x: sumX / indices.length,
    y: sumY / indices.length
  };
}

function extractMediaPipeKeypoints(landmarks: FaceMeshPoint[]): FaceAlignmentKeypoints | undefined {
  if (landmarks.length <= 454) return undefined;

  const eyes = [
    averagePoints(landmarks, MP_LEFT_IMAGE_EYE_INDICES),
    averagePoints(landmarks, MP_RIGHT_IMAGE_EYE_INDICES)
  ].sort((left, right) => left.x - right.x);

  const mouth = averagePoints(landmarks, MP_MOUTH_INDICES);
  const noseTip = { x: landmarks[1].x, y: landmarks[1].y };

  return {
    leftEye: eyes[0],
    rightEye: eyes[1],
    mouth,
    noseTip
  };
}

function filterSignificantFaces(
  faces: DetectedFaceBox[],
  frameWidth: number,
  frameHeight: number
): DetectedFaceBox[] {
  const minValidWidth = frameWidth * 0.035;
  const minValidHeight = frameHeight * 0.035;
  const valid = faces.filter((box) => box.width >= minValidWidth && box.height >= minValidHeight);
  if (valid.length <= 1) return valid;

  const largestArea = Math.max(...valid.map((box) => box.width * box.height));
  return valid.filter((box) => box.width * box.height >= largestArea * 0.18);
}

/**
 * Memilih satu wajah utama (terbesar / terdekat ke kamera) agar deteksi tetap stabil
 * meskipun ada orang lain terlihat di latar belakang kelas.
 */
export function selectPrimaryFace(faces: DetectedFaceBox[]): DetectedFaceBox | null {
  if (faces.length === 0) return null;
  if (faces.length === 1) return faces[0];
  let best = faces[0];
  let bestArea = best.width * best.height;
  for (let i = 1; i < faces.length; i += 1) {
    const area = faces[i].width * faces[i].height;
    if (area > bestArea) {
      best = faces[i];
      bestArea = area;
    }
  }
  return best;
}

function getLandmarkBoxes(
  landmarker: FaceLandmarker,
  source: FaceDetectionSource
): DetectedFaceBox[] {
  const { width: fullWidth, height: fullHeight } = getSourceDimensions(source);
  if (fullWidth <= 0 || fullHeight <= 0) return [];

  const t0 = performance.now();
  const inferenceSurface = prepareInferenceSurface(source);
  const result = landmarker.detectForVideo(inferenceSurface, nextTimestamp(landmarker));
  recordInferenceLatency('detect3d', performance.now() - t0);

  // Petakan kembali seluruh koordinat ternormalisasi [0..1] ke ruang piksel asli video HD (1280x720)
  const boxes = result.faceLandmarks
    .map((points, faceIdx) => {
      const normalizedLandmarks = points.map((point) => ({
        x: point.x,
        y: point.y,
        z: point.z,
        visibility: point.visibility ?? 1
      }));

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      const landmarks: FaceMeshPoint[] = new Array(points.length);

      for (let i = 0; i < points.length; i += 1) {
        const pt = points[i];
        const px = pt.x * fullWidth;
        const py = pt.y * fullHeight;
        const pz = pt.z * fullWidth;
        landmarks[i] = { x: px, y: py, z: pz };
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }

      const left = Math.max(0, minX);
      const top = Math.max(0, minY);
      const right = Math.min(fullWidth, maxX);
      const bottom = Math.min(fullHeight, maxY);
      const keypoints = extractMediaPipeKeypoints(landmarks);
      const mesh3d = analyzeFaceMesh3d(
        normalizedLandmarks,
        fullWidth,
        fullHeight,
        result.faceBlendshapes?.[faceIdx],
        result.facialTransformationMatrixes?.[faceIdx]
      );
      return {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
        landmarks,
        normalizedLandmarks,
        mesh3d,
        keypoints
      };
    })
    .filter((box) => box.width > 0 && box.height > 0);

  return filterSignificantFaces(boxes, fullWidth, fullHeight);
}

function toDetectedBox(box: YoloFaceBox): DetectedFaceBox {
  let keypoints: FaceAlignmentKeypoints | undefined;
  if (box.keypoints) {
    const { rightEye, leftEye, nose, rightMouth, leftMouth } = box.keypoints;
    keypoints = {
      leftEye: rightEye,
      rightEye: leftEye,
      mouth: {
        x: (rightMouth.x + leftMouth.x) / 2,
        y: (rightMouth.y + leftMouth.y) / 2
      },
      noseTip: nose
    };
  }
  return {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    keypoints
  };
}

function getVisibleViewport(video: HTMLVideoElement) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cw = video.clientWidth || vw;
  const ch = video.clientHeight || vh;
  if (cw <= 0 || ch <= 0 || vw <= 0 || vh <= 0) {
    return { x: 0, y: 0, width: vw, height: vh };
  }
  const coverScale = Math.max(cw / vw, ch / vh);
  const visW = Math.min(vw, cw / coverScale);
  const visH = Math.min(vh, ch / coverScale);
  return {
    x: (vw - visW) / 2,
    y: (vh - visH) / 2,
    width: visW,
    height: visH
  };
}

/**
 * Memvalidasi posisi wajah, orientasi 3D kepala (Yaw, Pitch, Roll), relief kedalaman 3D permukaan wajah,
 * serta keterbukaan mata/rahang berbasis 478 titik 3D Face Mesh.
 */
export function evaluateFaceFrame(
  video: HTMLVideoElement,
  face: DetectedFaceBox,
  options: { maxYawDeg?: number; maxPitchDeg?: number; maxRollDeg?: number } = {}
): FaceFrameCheckResult {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (vw <= 0 || vh <= 0) {
    return { fits: false, status: 'Menyiapkan tampilan kamera...' };
  }

  const viewport = getVisibleViewport(video);
  const circleRadius = Math.min(viewport.width, viewport.height) / 2;
  const circleCenterX = viewport.x + viewport.width / 2;
  const circleCenterY = viewport.y + viewport.height / 2;
  const faceCenterX = face.x + face.width / 2;
  const faceCenterY = face.y + face.height / 2;

  // Pastikan pusat wajah benar-benar berada di dalam bingkai tengah sebelum mulai memproses
  const maxOffsetX = viewport.width * 0.18;
  const maxOffsetY = viewport.height * 0.20;
  const offsetX = Math.abs(faceCenterX - circleCenterX);
  const offsetY = Math.abs(faceCenterY - circleCenterY);
  if (circleRadius > 0 && (offsetX > maxOffsetX || offsetY > maxOffsetY)) {
    return { fits: false, status: 'Posisikan wajah tepat di tengah bingkai terlebih dahulu.' };
  }

  const keypoints = face.keypoints;
  if (!keypoints) {
    return {
      fits: false,
      status: 'Pastikan seluruh wajah terlihat jelas agar jaring 3D terbentuk.'
    };
  }

  const edgePadX = vw * 0.02;
  const edgePadY = vh * 0.02;
  const criticalPoints = [keypoints.leftEye, keypoints.rightEye, keypoints.mouth];
  const insideSensor = criticalPoints.every(
    (pt) => pt.x >= edgePadX && pt.x <= vw - edgePadX && pt.y >= edgePadY && pt.y <= vh - edgePadY
  );
  if (!insideSensor) {
    return { fits: false, status: 'Arahkan seluruh wajah agar masuk utuh ke area kamera.' };
  }

  if (face.mesh3d) {
    const { pose, interOcular3dPx, is3dSurfaceValid, blendshapes } = face.mesh3d;
    const maxYaw = options.maxYawDeg ?? 28;
    const maxPitch = options.maxPitchDeg ?? 26;
    const maxRoll = options.maxRollDeg ?? 30;

    if (interOcular3dPx < 9) {
      return { fits: false, status: 'Dekatkan wajah sedikit agar jaring 3D terbaca tajam.' };
    }

    if (!is3dSurfaceValid) {
      return {
        fits: false,
        status: 'Kedalaman 3D wajah belum terbaca valid. Hadapkan wajah asli dengan cahaya merata.'
      };
    }

    if (Math.abs(pose.rollDeg) > maxRoll) {
      return { fits: false, status: 'Tegakkan kepala agar tidak terlalu miring.' };
    }

    if (Math.abs(pose.yawDeg) > maxYaw) {
      return {
        fits: false,
        status: 'Hadapkan wajah lurus ke kamera (jangan terlalu menoleh ke samping).'
      };
    }

    if (Math.abs(pose.pitchDeg) > maxPitch) {
      return {
        fits: false,
        status:
          pose.pitchDeg > 0
            ? 'Angkat wajah sedikit agar menghadap lurus ke kamera.'
            : 'Turunkan dagu sedikit agar wajah lurus ke kamera.'
      };
    }

    if (blendshapes) {
      if (blendshapes.eyeBlinkLeft > 0.82 && blendshapes.eyeBlinkRight > 0.82) {
        return { fits: false, status: 'Pertahankan mata terbuka sebentar saat pemindaian 3D.' };
      }
      if (blendshapes.jawOpen > 0.82) {
        return { fits: false, status: 'Rilekskan mulut/rahang agar geometri 3D wajah akurat.' };
      }
    }

    return { fits: true, status: 'Jaring 3D wajah terkunci. Tahan posisi sebentar...' };
  }

  const dx = keypoints.rightEye.x - keypoints.leftEye.x;
  const dy = keypoints.rightEye.y - keypoints.leftEye.y;
  const eyeDist = Math.hypot(dx, dy);
  if (eyeDist < 8) {
    return { fits: false, status: 'Dekatkan wajah sedikit agar terlihat jelas.' };
  }

  const rollAngle = Math.atan2(dy, dx);
  if (Math.abs(rollAngle) > 0.42) {
    return { fits: false, status: 'Tegakkan kepala agar tidak terlalu miring.' };
  }

  const eyeMidX = (keypoints.leftEye.x + keypoints.rightEye.x) / 2;
  const eyeMidY = (keypoints.leftEye.y + keypoints.rightEye.y) / 2;
  const eyeToMouthProj =
    ((keypoints.mouth.x - eyeMidX) * -dy + (keypoints.mouth.y - eyeMidY) * dx) / eyeDist;

  if (eyeToMouthProj / eyeDist < 0.68 || eyeToMouthProj / eyeDist > 1.62) {
    return { fits: false, status: 'Hadapkan wajah lurus ke kamera.' };
  }

  return { fits: true, status: 'Wajah terdeteksi. Tahan posisi sebentar...' };
}

/**
 * Menyelaraskan wajah ke chip kanonik 150x150 dari video HD menggunakan `<canvas>` terpakai-ulang
 * (dipakai oleh jalur fallback main-thread; jalur utama menggunakan OffscreenCanvas di Web Worker).
 */
export function createFaceRecognitionCrop(
  video: HTMLVideoElement | HTMLImageElement,
  face: DetectedFaceBox
): HTMLCanvasElement {
  const videoWidth = 'videoWidth' in video ? video.videoWidth : video.naturalWidth;
  const videoHeight = 'videoHeight' in video ? video.videoHeight : video.naturalHeight;
  if (!pooledCropCanvas) {
    pooledCropCanvas = document.createElement('canvas');
    pooledCropCanvas.width = DLIB_CHIP_SIZE;
    pooledCropCanvas.height = DLIB_CHIP_SIZE;
  }
  const crop = pooledCropCanvas;
  const context = crop.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Gagal menyiapkan area wajah untuk pengenalan.');
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(video, 0, 0, videoWidth, videoHeight, 0, 0, DLIB_CHIP_SIZE, DLIB_CHIP_SIZE);

  const keypoints = face.keypoints;
  if (keypoints) {
    const [leftEye, rightEye] =
      keypoints.leftEye.x <= keypoints.rightEye.x
        ? [keypoints.leftEye, keypoints.rightEye]
        : [keypoints.rightEye, keypoints.leftEye];
    const { mouth } = keypoints;
    const deltaX = rightEye.x - leftEye.x;
    const deltaY = rightEye.y - leftEye.y;
    const eyeDist2d = Math.hypot(deltaX, deltaY);
    const leftToMouth = Math.hypot(mouth.x - leftEye.x, mouth.y - leftEye.y);
    const rightToMouth = Math.hypot(mouth.x - rightEye.x, mouth.y - rightEye.y);
    const eyeToMouthDist = (leftToMouth + rightToMouth) / 2;

    if (eyeDist2d > 8 && eyeToMouthDist > 10) {
      const angle = Math.atan2(deltaY, deltaX);
      const scale = (DLIB_CHIP_SIZE * DLIB_REL_SCALE) / eyeToMouthDist;

      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const a = scale * cosine;
      const b = -scale * sine;
      const c = scale * sine;
      const d = scale * cosine;
      const refX = (leftEye.x + rightEye.x + mouth.x) / 3;
      const refY = (leftEye.y + rightEye.y + mouth.y) / 3;
      const e = DLIB_CHIP_SIZE * DLIB_REL_X - a * refX - c * refY;
      const f = DLIB_CHIP_SIZE * DLIB_REL_Y - b * refX - d * refY;
      context.setTransform(a, b, c, d, e, f);
      context.drawImage(video, 0, 0, videoWidth, videoHeight);
      context.setTransform(1, 0, 0, 1, 0, 0);
      return crop;
    }
  }

  const size = Math.max(face.width, face.height) * 1.18;
  const sourceSize = Math.min(size, videoWidth, videoHeight);
  const sourceX = Math.max(
    0,
    Math.min(face.x + face.width / 2 - sourceSize / 2, videoWidth - sourceSize)
  );
  const sourceY = Math.max(
    0,
    Math.min(face.y + face.height * 0.53 - sourceSize / 2, videoHeight - sourceSize)
  );
  context.drawImage(
    video,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    crop.width,
    crop.height
  );
  return crop;
}

export function assessFaceCropQuality(crop: HTMLCanvasElement): { ok: boolean; status?: string } {
  const context = crop.getContext('2d', { willReadFrequently: true });
  if (!context) return { ok: true };

  const x0 = Math.floor(crop.width * 0.16);
  const y0 = Math.floor(crop.height * 0.14);
  const roiW = Math.floor(crop.width * 0.68);
  const roiH = Math.floor(crop.height * 0.74);
  if (roiW < 16 || roiH < 16) return { ok: true };

  const { data } = context.getImageData(x0, y0, roiW, roiH);
  const pixelCount = roiW * roiH;
  if (!pooledLuminanceBuffer || pooledLuminanceBuffer.length < pixelCount) {
    pooledLuminanceBuffer = new Float32Array(pixelCount);
  }
  const lum = pooledLuminanceBuffer;
  let sum = 0;

  for (let i = 0; i < pixelCount; i += 1) {
    const offset = i * 4;
    const y = 0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
    lum[i] = y;
    sum += y;
  }

  const meanY = sum / pixelCount;
  if (meanY < 24) {
    return {
      ok: false,
      status: 'Pencahayaan wajah terlalu gelap. Hadapkan wajah ke arah cahaya.'
    };
  }
  if (meanY > 246) {
    return {
      ok: false,
      status: 'Cahaya pada wajah terlalu silau. Kurangi cahaya berlebih.'
    };
  }

  let varianceSum = 0;
  for (let i = 0; i < pixelCount; i += 1) {
    const diff = lum[i] - meanY;
    varianceSum += diff * diff;
  }
  const stdY = Math.sqrt(varianceSum / pixelCount);
  if (stdY < 8) {
    return {
      ok: false,
      status: 'Wajah kurang terlihat jelas. Pastikan kamera bersih dan pencahayaan cukup.'
    };
  }

  let laplacianAbsSum = 0;
  let innerCount = 0;
  for (let row = 1; row < roiH - 1; row += 1) {
    const rowOffset = row * roiW;
    for (let col = 1; col < roiW - 1; col += 1) {
      const idx = rowOffset + col;
      const lap = 4 * lum[idx] - lum[idx - 1] - lum[idx + 1] - lum[idx - roiW] - lum[idx + roiW];
      laplacianAbsSum += Math.abs(lap);
      innerCount += 1;
    }
  }
  const meanAbsLaplacian = innerCount > 0 ? laplacianAbsSum / innerCount : 10;
  if (meanAbsLaplacian < 0.55) {
    return { ok: false, status: 'Gambar wajah buram. Tahan posisi wajah agar kamera fokus.' };
  }

  return { ok: true };
}

export async function detectFacesWithFallback(
  video: HTMLVideoElement,
  landmarker: FaceLandmarker
): Promise<DetectedFaceBox[]> {
  if (video.videoWidth <= 0 || video.videoHeight <= 0) {
    return [];
  }

  let mediaPipeFailed = false;
  const activeLandmarker = runtimeLandmarkerOverride ?? landmarker;
  // 1. Jalur utama cepat: MediaPipe 3D FaceLandmarker pada frame tajam maks 640px (zero-copy bila <= 640px)
  try {
    const mediaPipeFaces = getLandmarkBoxes(activeLandmarker, video);
    if (mediaPipeFaces.length > 0) {
      consecutiveEmptyFrames = 0;
      gpuFailureCount = 0;
      return mediaPipeFaces;
    }
  } catch (error) {
    mediaPipeFailed = true;
    gpuFailureCount += 1;
    console.warn('[WebML] Deteksi 3D Face Mesh gagal pada frame ini:', error);
    if (isFaceMesh3dUsingGpuDelegate() && gpuFailureCount >= 2) {
      try {
        console.warn('[WebML] Beralih otomatis dari GPU delegate ke WASM-SIMD CPU untuk stabilitas webcam laptop.');
        runtimeLandmarkerOverride = await fallbackFaceMesh3dToCpu();
        gpuFailureCount = 0;
        const retryFaces = getLandmarkBoxes(runtimeLandmarkerOverride, video);
        if (retryFaces.length > 0) {
          consecutiveEmptyFrames = 0;
          return retryFaces;
        }
      } catch (fallbackErr) {
        console.warn('[WebML] Fallback CPU FaceLandmarker gagal:', fallbackErr);
      }
    }
  }

  consecutiveEmptyFrames += 1;
  const now = performance.now();
  const shouldAttemptYoloFallback =
    mediaPipeFailed ||
    (consecutiveEmptyFrames >= YOLO_FALLBACK_MIN_EMPTY_STREAK &&
      now - lastYoloFallbackAttemptAt >= YOLO_FALLBACK_COOLDOWN_MS);

  if (!shouldAttemptYoloFallback) {
    return [];
  }

  lastYoloFallbackAttemptAt = now;

  // 2. Jalur cadangan YOLO11 ONNX (WebGPU -> WebGL2 -> WASM) dengan throttling hemat sumber daya
  try {
    const yoloBoxes = await detectFaceBoxes(video);
    if (yoloBoxes.length > 0) {
      const filtered = filterSignificantFaces(
        yoloBoxes.map(toDetectedBox),
        video.videoWidth,
        video.videoHeight
      );
      if (filtered.length === 1 && !filtered[0].keypoints) {
        filtered[0].keypoints = await detectFallbackFaceKeypoints(video, filtered[0]);
      }
      consecutiveEmptyFrames = 0;
      return filtered;
    }
  } catch (error) {
    if (mediaPipeFailed) {
      throw error;
    }
    console.warn('[WebML] Fallback deteksi wajah YOLO11 tidak tersedia:', error);
  }

  return [];
}

export function detectFacesInImage(
  image: HTMLImageElement,
  landmarker: FaceLandmarker
): DetectedFaceBox[] {
  if (image.naturalWidth <= 0 || image.naturalHeight <= 0) return [];
  return getLandmarkBoxes(landmarker, image);
}

export async function extractFaceSampleFromImage(
  image: HTMLImageElement,
  face: DetectedFaceBox
): Promise<{ ok: boolean; sample?: Face3dBiometricSample; status: string }> {
  const crop = createFaceRecognitionCrop(image, face);
  const quality = assessFaceCropQuality(crop);
  if (!quality.ok) {
    return {
      ok: false,
      status: quality.status || 'Foto wajah kurang jelas. Pilih foto yang terang dan tidak buram.'
    };
  }
  return {
    ok: true,
    sample: await computeFace3dBiometricSample(crop, face, image.naturalWidth, image.naturalHeight),
    status: ''
  };
}

/**
 * Membersihkan seluruh scratch buffer kanvas, memori sementara Web Worker, dan buffer YOLO
 * saat kamera dimatikan agar penggunaan RAM/VRAM selalu stabil pada pemakaian jangka panjang.
 */
export function releaseFaceDetectionBuffers(): void {
  consecutiveEmptyFrames = 0;
  if (pooledInferenceCanvas) {
    pooledInferenceCanvas.width = 0;
    pooledInferenceCanvas.height = 0;
    pooledInferenceCanvas = null;
  }
  if (pooledCropCanvas) {
    pooledCropCanvas.width = 0;
    pooledCropCanvas.height = 0;
    pooledCropCanvas = null;
  }
  pooledLuminanceBuffer = null;
  releaseFaceWorkerBuffers();
  releaseFaceRecognitionScratchBuffers();
  releaseYoloScratchBuffers();
}
