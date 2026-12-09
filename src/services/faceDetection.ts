import type { FaceLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  analyzeFaceMesh3d,
  type FaceMesh3dAnalysis
} from './faceMesh3d';
import { detectFallbackFaceKeypoints } from './faceRecognition';
import { detectFaceBoxes, type YoloFaceBox } from './yoloFaceDetection';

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

// Indeks kontur MediaPipe FaceMesh yang berkorespondensi langsung dengan 68-landmark dlib:
// Mata kanan subjek (kiri gambar kamera mentah): dlib 36..41
const MP_LEFT_IMAGE_EYE_INDICES = [33, 160, 158, 133, 153, 144] as const;
// Mata kiri subjek (kanan gambar kamera mentah): dlib 42..47
const MP_RIGHT_IMAGE_EYE_INDICES = [362, 385, 387, 263, 373, 380] as const;
// Kontur bibir luar & dalam simetris kiri-kanan: dlib 48..67
const MP_MOUTH_INDICES = [
  61, 185, 40, 37, 0, 267, 270, 409,
  291, 375, 321, 314, 17, 84, 91, 146,
  78, 81, 13, 311, 308, 402, 14, 178
] as const;

// Konstanta alignment dlib (selaras dengan dlib get_face_chip 150x150 padding=0.25 & face-api.js alignDlib)
const DLIB_CHIP_SIZE = 150;
const DLIB_REL_X = 0.5;
const DLIB_REL_Y = 0.43;
const DLIB_REL_SCALE = 0.43;

const lastTimestamps = new WeakMap<FaceLandmarker, number>();
let fallbackEnhancedCanvas: HTMLCanvasElement | null = null;

function nextTimestamp(landmarker: FaceLandmarker): number {
  const timestamp = Math.max(performance.now(), (lastTimestamps.get(landmarker) ?? 0) + 1);
  lastTimestamps.set(landmarker, timestamp);
  return timestamp;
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

function filterSignificantFaces(faces: DetectedFaceBox[], frameWidth: number, frameHeight: number): DetectedFaceBox[] {
  const minValidWidth = frameWidth * 0.06;
  const minValidHeight = frameHeight * 0.06;
  const valid = faces.filter((box) => box.width >= minValidWidth && box.height >= minValidHeight);
  if (valid.length <= 1) return valid;

  const largestArea = Math.max(...valid.map((box) => box.width * box.height));
  // Abaikan artefak latar belakang yang sangat kecil (<18% luas wajah utama) agar tidak memicu false multi-face.
  return valid.filter((box) => box.width * box.height >= largestArea * 0.18);
}

function getLandmarkBoxes(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement
): DetectedFaceBox[] {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (width <= 0 || height <= 0) return [];

  const result = landmarker.detectForVideo(video, nextTimestamp(landmarker));
  const boxes = result.faceLandmarks.map((points, faceIdx) => {
    const normalizedLandmarks = points.map((point) => ({
      x: point.x,
      y: point.y,
      z: point.z,
      visibility: point.visibility ?? 1
    }));
    const landmarks = points.map((point) => ({
      x: point.x * width,
      y: point.y * height,
      z: point.z * width
    }));
    const xs = landmarks.map((point) => point.x);
    const ys = landmarks.map((point) => point.y);
    const left = Math.max(0, Math.min(...xs));
    const top = Math.max(0, Math.min(...ys));
    const right = Math.min(width, Math.max(...xs));
    const bottom = Math.min(height, Math.max(...ys));
    const keypoints = extractMediaPipeKeypoints(landmarks);
    const mesh3d = analyzeFaceMesh3d(
      normalizedLandmarks,
      width,
      height,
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
  }).filter((box) => box.width > 0 && box.height > 0);

  return filterSignificantFaces(boxes, width, height);
}

function getEnhancedCanvas(video: HTMLVideoElement): HTMLCanvasElement {
  if (!fallbackEnhancedCanvas) {
    fallbackEnhancedCanvas = document.createElement('canvas');
  }
  if (
    fallbackEnhancedCanvas.width !== video.videoWidth ||
    fallbackEnhancedCanvas.height !== video.videoHeight
  ) {
    fallbackEnhancedCanvas.width = video.videoWidth;
    fallbackEnhancedCanvas.height = video.videoHeight;
  }
  const context = fallbackEnhancedCanvas.getContext('2d');
  if (!context) throw new Error('Gagal menyiapkan gambar untuk deteksi wajah.');
  context.filter = 'contrast(1.18) brightness(1.08)';
  context.drawImage(video, 0, 0, fallbackEnhancedCanvas.width, fallbackEnhancedCanvas.height);
  context.filter = 'none';
  return fallbackEnhancedCanvas;
}

function toDetectedBox(box: YoloFaceBox): DetectedFaceBox {
  return {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height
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

  const maxRadialSpan = Math.max(viewport.width, viewport.height) * 0.34;
  const allowedCenterDist = Math.max(circleRadius * 0.66, maxRadialSpan);
  const distFromCenter = Math.hypot(faceCenterX - circleCenterX, faceCenterY - circleCenterY);
  if (circleRadius > 0 && distFromCenter > allowedCenterDist) {
    return { fits: false, status: 'Arahkan wajah ke tengah area pindai 3D.' };
  }

  const keypoints = face.keypoints;
  if (!keypoints) {
    return { fits: false, status: 'Pastikan seluruh wajah terlihat jelas agar jaring 3D terbentuk.' };
  }

  // Pastikan mata & mulut tidak terpotong tepi sensor kamera
  const edgePadX = vw * 0.02;
  const edgePadY = vh * 0.02;
  const criticalPoints = [keypoints.leftEye, keypoints.rightEye, keypoints.mouth];
  const insideSensor = criticalPoints.every(
    (pt) => pt.x >= edgePadX && pt.x <= vw - edgePadX && pt.y >= edgePadY && pt.y <= vh - edgePadY
  );
  if (!insideSensor) {
    return { fits: false, status: 'Arahkan seluruh wajah agar masuk utuh ke area kamera.' };
  }

  // Jalur utama: evaluasi presisi berbasis Geometri 3D Face Mesh (478 titik)
  if (face.mesh3d) {
    const { pose, interOcular3dPx, is3dSurfaceValid, blendshapes } = face.mesh3d;
    const maxYaw = options.maxYawDeg ?? 20;
    const maxPitch = options.maxPitchDeg ?? 20;
    const maxRoll = options.maxRollDeg ?? 24;

    if (interOcular3dPx < 20) {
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
        status: pose.pitchDeg > 0
          ? 'Turunkan dagu sedikit agar wajah lurus ke kamera.'
          : 'Angkat wajah sedikit agar menghadap lurus ke kamera.'
      };
    }

    if (blendshapes) {
      if (blendshapes.eyeBlinkLeft > 0.68 && blendshapes.eyeBlinkRight > 0.68) {
        return { fits: false, status: 'Pertahankan mata terbuka sebentar saat pemindaian 3D.' };
      }
      if (blendshapes.jawOpen > 0.68) {
        return { fits: false, status: 'Rilekskan mulut/rahang agar geometri 3D wajah akurat.' };
      }
    }

    return { fits: true, status: 'Jaring 3D wajah terkunci. Tahan posisi sebentar...' };
  }

  // Fallback 2D apabila jaring 3D tidak tersedia (mis. saat jalur cadangan YOLO aktif)
  const dx = keypoints.rightEye.x - keypoints.leftEye.x;
  const dy = keypoints.rightEye.y - keypoints.leftEye.y;
  const eyeDist = Math.hypot(dx, dy);
  if (eyeDist < 18) {
    return { fits: false, status: 'Dekatkan wajah sedikit agar terlihat jelas.' };
  }

  const rollAngle = Math.atan2(dy, dx);
  if (Math.abs(rollAngle) > 0.42) {
    return { fits: false, status: 'Tegakkan kepala agar tidak terlalu miring.' };
  }

  const eyeMidX = (keypoints.leftEye.x + keypoints.rightEye.x) / 2;
  const eyeMidY = (keypoints.leftEye.y + keypoints.rightEye.y) / 2;
  const eyeToMouthProj = (
    (keypoints.mouth.x - eyeMidX) * (-dy) +
    (keypoints.mouth.y - eyeMidY) * dx
  ) / eyeDist;

  if (eyeToMouthProj / eyeDist < 0.68 || eyeToMouthProj / eyeDist > 1.62) {
    return { fits: false, status: 'Hadapkan wajah lurus ke kamera.' };
  }

  return { fits: true, status: 'Wajah terdeteksi. Tahan posisi sebentar...' };
}

/**
 * Menyelaraskan wajah ke chip kanonik 150x150 dengan kompensasi rotasi 2D roll + koreksi perspektif
 * pitch/yaw ringan berbasis 3D Face Mesh sehingga selaras dengan ruang metrik dlib ResNet-34.
 */
export function createFaceRecognitionCrop(
  video: HTMLVideoElement,
  face: DetectedFaceBox
): HTMLCanvasElement {
  const crop = document.createElement('canvas');
  crop.width = DLIB_CHIP_SIZE;
  crop.height = DLIB_CHIP_SIZE;
  const context = crop.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Gagal menyiapkan area wajah untuk pengenalan.');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  const keypoints = face.keypoints;
  if (keypoints) {
    const [leftEye, rightEye] = keypoints.leftEye.x <= keypoints.rightEye.x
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
      // Kompensasi foreshortening perspektif 3D lembut (dibatasi maks 10% agar tidak mendistorsi tekstur)
      const yawRad = ((face.mesh3d?.pose.yawDeg ?? 0) * Math.PI) / 180;
      const pitchRad = ((face.mesh3d?.pose.pitchDeg ?? 0) * Math.PI) / 180;
      const unforeshortenX = Math.min(1.10, 1 / Math.max(0.88, Math.cos(yawRad)));
      const unforeshortenY = Math.min(1.10, 1 / Math.max(0.88, Math.cos(pitchRad)));

      // Gunakan jarak mata-ke-mulut terkompensasi pitch agar skala chip konsisten saat kamera agak tinggi/rendah
      const trueEyeToMouth = eyeToMouthDist * unforeshortenY;
      const baseScale = (DLIB_CHIP_SIZE * DLIB_REL_SCALE) / trueEyeToMouth;
      const sx = baseScale * unforeshortenX;
      const sy = baseScale * unforeshortenY;

      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      // Matriks komposisi: T(target) * Scale(sx, sy) * Rotate(-angle) * T(-ref)
      const a = sx * cosine;
      const b = -sy * sine;
      const c = sx * sine;
      const d = sy * cosine;
      const refX = (leftEye.x + rightEye.x + mouth.x) / 3;
      const refY = (leftEye.y + rightEye.y + mouth.y) / 3;
      const e = DLIB_CHIP_SIZE * DLIB_REL_X - a * refX - c * refY;
      const f = DLIB_CHIP_SIZE * DLIB_REL_Y - b * refX - d * refY;
      context.setTransform(a, b, c, d, e, f);
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      context.setTransform(1, 0, 0, 1, 0, 0);
      return crop;
    }
  }

  const size = Math.max(face.width, face.height) * 1.18;
  const sourceSize = Math.min(size, video.videoWidth, video.videoHeight);
  const sourceX = Math.max(0, Math.min(
    face.x + face.width / 2 - sourceSize / 2,
    video.videoWidth - sourceSize
  ));
  const sourceY = Math.max(0, Math.min(
    face.y + face.height * 0.53 - sourceSize / 2,
    video.videoHeight - sourceSize
  ));
  context.drawImage(video, sourceX, sourceY, sourceSize, sourceSize, 0, 0, crop.width, crop.height);
  return crop;
}

/**
 * Memeriksa pencahayaan, kontras, dan ketajaman minimum pada chip wajah 150x150
 * agar vektor tidak dibuat dari frame yang gelap (backlit), silau, atau blur parah.
 */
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
  const lum = new Float32Array(pixelCount);
  let sum = 0;

  for (let i = 0; i < pixelCount; i += 1) {
    const offset = i * 4;
    const y = 0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
    lum[i] = y;
    sum += y;
  }

  const meanY = sum / pixelCount;
  if (meanY < 42) {
    return { ok: false, status: 'Pencahayaan wajah terlalu gelap. Hadapkan wajah ke arah cahaya.' };
  }
  if (meanY > 235) {
    return { ok: false, status: 'Cahaya pada wajah terlalu silau. Kurangi cahaya berlebih.' };
  }

  let varianceSum = 0;
  for (let i = 0; i < pixelCount; i += 1) {
    const diff = lum[i] - meanY;
    varianceSum += diff * diff;
  }
  const stdY = Math.sqrt(varianceSum / pixelCount);
  if (stdY < 14) {
    return { ok: false, status: 'Wajah kurang terlihat jelas. Pastikan kamera bersih dan pencahayaan cukup.' };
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
  if (meanAbsLaplacian < 1.1) {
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

  // 1. Jalur utama: MediaPipe 3D FaceLandmarker (478 landmark 3D + pose 3D + blendshapes) pada stream video asli
  try {
    const mediaPipeFaces = getLandmarkBoxes(landmarker, video);
    if (mediaPipeFaces.length > 0) {
      return mediaPipeFaces;
    }
  } catch (error) {
    console.warn('Deteksi 3D Face Mesh MediaPipe gagal pada frame video ini.', error);
  }

  // 2. Fallback YOLO secara lazy hanya jika MediaPipe tidak menemukan wajah.
  let yoloBoxes: YoloFaceBox[] = [];
  let lastYoloError: unknown;
  try {
    yoloBoxes = await detectFaceBoxes(video);
    if (yoloBoxes.length === 0) {
      const enhanced = getEnhancedCanvas(video);
      yoloBoxes = await detectFaceBoxes(enhanced);
    }
  } catch (error) {
    lastYoloError = error;
    console.warn('Fallback deteksi wajah YOLO tidak tersedia.', error);
  }

  if (yoloBoxes.length > 0) {
    const filtered = filterSignificantFaces(
      yoloBoxes.map(toDetectedBox),
      video.videoWidth,
      video.videoHeight
    );
    if (filtered.length === 1) {
      filtered[0].keypoints = await detectFallbackFaceKeypoints(video, filtered[0]);
    }
    return filtered;
  }

  if (lastYoloError) throw lastYoloError;
  return [];
}
