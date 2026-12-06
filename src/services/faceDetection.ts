import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { detectFaceBoxes, type YoloFaceBox } from './yoloFaceDetection';

export interface DetectedFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  landmarks?: FaceMeshPoint[];
}

interface FaceMeshPoint {
  x: number;
  y: number;
  z: number;
}

interface DetectionVariant {
  source: HTMLVideoElement | HTMLCanvasElement;
  scale: number;
}

const lastTimestamps = new WeakMap<FaceLandmarker, number>();

function nextTimestamp(landmarker: FaceLandmarker): number {
  const timestamp = Math.max(performance.now(), (lastTimestamps.get(landmarker) ?? 0) + 1);
  lastTimestamps.set(landmarker, timestamp);
  return timestamp;
}

function getDimensions(source: HTMLVideoElement | HTMLCanvasElement) {
  return source instanceof HTMLVideoElement
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.width, height: source.height };
}

function getLandmarkBoxes(
  landmarker: FaceLandmarker,
  source: HTMLVideoElement | HTMLCanvasElement,
  scale: number
): DetectedFaceBox[] {
  const result = landmarker.detectForVideo(source, nextTimestamp(landmarker));
  const { width, height } = getDimensions(source);
  return result.faceLandmarks.map((points) => {
    const landmarks = points.map((point) => ({
      x: point.x * width / scale,
      y: point.y * height / scale,
      z: point.z * width / scale
    }));
    const xs = landmarks.map((point) => point.x);
    const ys = landmarks.map((point) => point.y);
    const left = Math.max(0, Math.min(...xs));
    const top = Math.max(0, Math.min(...ys));
    const right = Math.min(width / scale, Math.max(...xs));
    const bottom = Math.min(height / scale, Math.max(...ys));
    return { x: left, y: top, width: right - left, height: bottom - top, landmarks };
  }).filter((box) => box.width > 0 && box.height > 0);
}

function makeVariants(video: HTMLVideoElement): DetectionVariant[] {
  const variants: DetectionVariant[] = [{ source: video, scale: 1 }];
  const enhanced = document.createElement('canvas');
  enhanced.width = video.videoWidth;
  enhanced.height = video.videoHeight;
  const context = enhanced.getContext('2d');
  if (!context) throw new Error('Gagal menyiapkan gambar untuk deteksi wajah.');
  context.filter = 'contrast(1.25) brightness(1.08)';
  context.drawImage(video, 0, 0, enhanced.width, enhanced.height);
  variants.push({ source: enhanced, scale: 1 });

  if (Math.max(video.videoWidth, video.videoHeight) <= 1280) {
    const enlarged = document.createElement('canvas');
    enlarged.width = enhanced.width * 2;
    enlarged.height = enhanced.height * 2;
    const enlargedContext = enlarged.getContext('2d');
    if (!enlargedContext) throw new Error('Gagal memperbesar gambar untuk deteksi wajah.');
    enlargedContext.imageSmoothingEnabled = true;
    enlargedContext.imageSmoothingQuality = 'high';
    enlargedContext.filter = 'contrast(1.25) brightness(1.08)';
    enlargedContext.drawImage(enhanced, 0, 0, enlarged.width, enlarged.height);
    variants.push({ source: enlarged, scale: 2 });
  }

  return variants;
}

function scaleBox(box: YoloFaceBox, scale: number): DetectedFaceBox {
  return {
    x: box.x / scale,
    y: box.y / scale,
    width: box.width / scale,
    height: box.height / scale
  };
}

function midpoint(left: FaceMeshPoint, right: FaceMeshPoint): FaceMeshPoint {
  return {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
    z: (left.z + right.z) / 2
  };
}

export function createFaceRecognitionCrop(
  video: HTMLVideoElement,
  face: DetectedFaceBox
): HTMLCanvasElement {
  const crop = document.createElement('canvas');
  crop.width = 256;
  crop.height = 256;
  const context = crop.getContext('2d');
  if (!context) throw new Error('Gagal menyiapkan area wajah untuk pengenalan.');

  const landmarks = face.landmarks;
  if (landmarks && landmarks.length > 362) {
    const eyes = [
      midpoint(landmarks[33], landmarks[133]),
      midpoint(landmarks[362], landmarks[263])
    ].sort((left, right) => left.x - right.x);
    const [leftEye, rightEye] = eyes;
    const deltaX = rightEye.x - leftEye.x;
    const deltaY = rightEye.y - leftEye.y;
    const eyeDistance3d = Math.hypot(deltaX, deltaY, rightEye.z - leftEye.z);

    if (eyeDistance3d > 1) {
      const angle = Math.atan2(deltaY, deltaX);
      const scale = 102 / eyeDistance3d;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const a = scale * cosine;
      const b = -scale * sine;
      const c = scale * sine;
      const d = scale * cosine;
      const centerX = (leftEye.x + rightEye.x) / 2;
      const centerY = (leftEye.y + rightEye.y) / 2;
      const e = crop.width / 2 - a * centerX - c * centerY;
      const f = 92 - b * centerX - d * centerY;
      context.setTransform(a, b, c, d, e, f);
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      return crop;
    }
  }

  const size = Math.max(face.width, face.height) * 1.35;
  const sourceSize = Math.min(size, video.videoWidth, video.videoHeight);
  const sourceX = Math.max(0, Math.min(
    face.x + face.width / 2 - sourceSize / 2,
    video.videoWidth - sourceSize
  ));
  const sourceY = Math.max(0, Math.min(
    face.y + face.height / 2 - sourceSize / 2,
    video.videoHeight - sourceSize
  ));
  context.drawImage(video, sourceX, sourceY, sourceSize, sourceSize, 0, 0, crop.width, crop.height);
  return crop;
}

export async function detectFacesWithFallback(
  video: HTMLVideoElement,
  landmarker: FaceLandmarker
): Promise<DetectedFaceBox[]> {
  const variants = makeVariants(video);
  let yoloAvailable = true;
  let lastYoloError: unknown;

  for (const variant of variants) {
    try {
      const faces = getLandmarkBoxes(landmarker, variant.source, variant.scale);
      if (faces.length > 0) return faces;
    } catch (error) {
      console.warn('Deteksi wajah MediaPipe gagal pada varian gambar ini.', error);
    }

    if (yoloAvailable) {
      try {
        const faces = await detectFaceBoxes(variant.source);
        if (faces.length > 0) return faces.map((face) => scaleBox(face, variant.scale));
      } catch (error) {
        yoloAvailable = false;
        lastYoloError = error;
        console.warn('Fallback deteksi wajah YOLO tidak tersedia.', error);
      }
    }
  }

  if (lastYoloError) throw lastYoloError;
  return [];
}
