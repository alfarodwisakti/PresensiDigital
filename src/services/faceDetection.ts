import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { detectFaceBoxes, type YoloFaceBox } from './yoloFaceDetection';

export interface DetectedFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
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
    const xs = points.map((point) => point.x * width / scale);
    const ys = points.map((point) => point.y * height / scale);
    const left = Math.max(0, Math.min(...xs));
    const top = Math.max(0, Math.min(...ys));
    const right = Math.min(width / scale, Math.max(...xs));
    const bottom = Math.min(height / scale, Math.max(...ys));
    return { x: left, y: top, width: right - left, height: bottom - top };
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
