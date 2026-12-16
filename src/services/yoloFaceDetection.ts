import type * as OrtType from 'onnxruntime-web';
import {
  probeHardwareBackends,
  recordEngineBackend,
  recordInferenceLatency
} from './faceWebMlRuntime';

export interface YoloFaceKeypoints {
  rightEye: { x: number; y: number };
  leftEye: { x: number; y: number };
  nose: { x: number; y: number };
  rightMouth: { x: number; y: number };
  leftMouth: { x: number; y: number };
}

export interface YoloFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  keypoints?: YoloFaceKeypoints;
}

type ImageSource = HTMLVideoElement | HTMLCanvasElement | OffscreenCanvas;

const YUNET_INPUT_SIZE = 640;
const YUNET_MIN_CONFIDENCE = 0.55;
const YUNET_NMS_IOU = 0.35;
const YUNET_STRIDES = [8, 16, 32] as const;

let ortModulePromise: Promise<typeof OrtType> | null = null;
let detectorPromise: Promise<OrtType.InferenceSession> | null = null;
let scratchSurface: OffscreenCanvas | HTMLCanvasElement | null = null;
let scratchInputBuffer: Float32Array | null = null;

/**
 * Memuat modul ONNX Runtime (WebGPU + WebGL + WASM) dengan fallback aman.
 */
export async function loadOrtModule(): Promise<typeof OrtType> {
  if (!ortModulePromise) {
    ortModulePromise = import('onnxruntime-web/all')
      .then((mod) => mod as unknown as typeof OrtType)
      .catch(() => import('onnxruntime-web'));
  }
  return ortModulePromise;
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
 * Memuat detektor wajah ultra-ringan OpenCV YuNet (228 KB, ONNX)
 * yang cepat di kamera jelek/gelap maupun bagus serta menghasilkan 5 titik landmark.
 */
export function loadYoloFaceDetector(): Promise<OrtType.InferenceSession> {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const [capabilities, ort] = await Promise.all([probeHardwareBackends(), loadOrtModule()]);
      try {
        ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
        ort.env.wasm.simd = capabilities.wasmSimdAvailable;
      } catch {
        // Abaikan jika properti env dikunci
      }

      const modelUrl = `${import.meta.env.BASE_URL}models/yunet_face_2023mar.onnx`;
      const providerCandidates: Array<{ id: 'webgpu' | 'webgl' | 'wasm'; label: string }> = [];
      if (capabilities.webgpuAvailable) {
        providerCandidates.push({ id: 'webgpu', label: 'WebGPU (YuNet ONNX)' });
      }
      if (capabilities.webgl2Available) {
        providerCandidates.push({ id: 'webgl', label: 'WebGL2 (YuNet ONNX)' });
      }
      providerCandidates.push({ id: 'wasm', label: 'WASM-SIMD (YuNet ONNX)' });

      let lastError: unknown = null;
      for (const candidate of providerCandidates) {
        try {
          const t0 = performance.now();
          const session = await ort.InferenceSession.create(modelUrl, {
            executionProviders: [candidate.id],
            graphOptimizationLevel: 'all'
          });
          recordEngineBackend('yoloFallback', candidate.label, performance.now() - t0);
          return session;
        } catch (err) {
          lastError = err;
          console.warn(`[WebML] YuNet gagal pada ${candidate.label}, mencoba fallback:`, err);
        }
      }

      throw lastError instanceof Error
        ? lastError
        : new Error('Gagal memuat model deteksi wajah YuNet ONNX.');
    })().catch((err) => {
      detectorPromise = null;
      throw err;
    });
  }
  return detectorPromise;
}

function getSourceDimensions(source: ImageSource): { width: number; height: number } {
  if (typeof HTMLVideoElement !== 'undefined' && source instanceof HTMLVideoElement) {
    return { width: source.videoWidth, height: source.videoHeight };
  }
  return { width: source.width, height: source.height };
}

function getScratchCanvas(): {
  canvas: OffscreenCanvas | HTMLCanvasElement;
  ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
} {
  if (!scratchSurface) {
    if (typeof OffscreenCanvas !== 'undefined') {
      scratchSurface = new OffscreenCanvas(YUNET_INPUT_SIZE, YUNET_INPUT_SIZE);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = YUNET_INPUT_SIZE;
      canvas.height = YUNET_INPUT_SIZE;
      scratchSurface = canvas;
    }
  }
  const ctx = scratchSurface.getContext('2d', { willReadFrequently: true }) as
    | OffscreenCanvasRenderingContext2D
    | CanvasRenderingContext2D
    | null;
  if (!ctx) {
    throw new Error('Canvas 2D untuk deteksi wajah YuNet tidak tersedia.');
  }
  return { canvas: scratchSurface, ctx };
}

function boxIoU(a: YoloFaceBox, b: YoloFaceBox): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  if (inter <= 0) return 0;
  const union = a.width * a.height + b.width * b.height - inter;
  return union > 0 ? inter / union : 0;
}

function applyNms(boxes: YoloFaceBox[], iouThreshold: number): YoloFaceBox[] {
  const sorted = [...boxes].sort((a, b) => b.confidence - a.confidence);
  const kept: YoloFaceBox[] = [];
  for (const box of sorted) {
    if (kept.every((k) => boxIoU(k, box) <= iouThreshold)) {
      kept.push(box);
    }
  }
  return kept;
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/**
 * Menjalankan deteksi wajah YuNet ONNX (228 KB) dengan letterbox 640x640 (BGR 0..255)
 * dan mengembalikan bounding box beserta 5 landmark wajah.
 */
export async function detectFaceBoxes(
  source: ImageSource,
  minConfidence = YUNET_MIN_CONFIDENCE
): Promise<YoloFaceBox[]> {
  const { width: srcW, height: srcH } = getSourceDimensions(source);
  if (srcW <= 0 || srcH <= 0) return [];

  const [ort, session] = await Promise.all([loadOrtModule(), loadYoloFaceDetector()]);
  const { ctx } = getScratchCanvas();

  const scale = Math.min(YUNET_INPUT_SIZE / srcW, YUNET_INPUT_SIZE / srcH);
  const drawW = Math.max(1, Math.round(srcW * scale));
  const drawH = Math.max(1, Math.round(srcH * scale));
  const padX = Math.floor((YUNET_INPUT_SIZE - drawW) / 2);
  const padY = Math.floor((YUNET_INPUT_SIZE - drawH) / 2);

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, YUNET_INPUT_SIZE, YUNET_INPUT_SIZE);
  ctx.drawImage(source as CanvasImageSource, padX, padY, drawW, drawH);

  const imageData = ctx.getImageData(0, 0, YUNET_INPUT_SIZE, YUNET_INPUT_SIZE).data;
  const planeSize = YUNET_INPUT_SIZE * YUNET_INPUT_SIZE;
  if (!scratchInputBuffer || scratchInputBuffer.length !== 3 * planeSize) {
    scratchInputBuffer = new Float32Array(3 * planeSize);
  }

  // YuNet OpenCV memakai format NCHW BGR dengan rentang 0..255
  const bOffset = 0;
  const gOffset = planeSize;
  const rOffset = planeSize * 2;
  for (let i = 0, p = 0; i < planeSize; i += 1, p += 4) {
    scratchInputBuffer[rOffset + i] = imageData[p];
    scratchInputBuffer[gOffset + i] = imageData[p + 1];
    scratchInputBuffer[bOffset + i] = imageData[p + 2];
  }

  const inputName = session.inputNames[0] || 'input';
  const inputTensor = new ort.Tensor('float32', scratchInputBuffer, [
    1,
    3,
    YUNET_INPUT_SIZE,
    YUNET_INPUT_SIZE
  ]);

  let outputs: OrtType.InferenceSession.OnnxValueMapType | null = null;
  const t0 = performance.now();
  try {
    outputs = await session.run({ [inputName]: inputTensor });
    recordInferenceLatency('yoloFallback', performance.now() - t0);

    const candidates: YoloFaceBox[] = [];
    const mapX = (x: number) => Math.max(0, Math.min(srcW, (x - padX) / scale));
    const mapY = (y: number) => Math.max(0, Math.min(srcH, (y - padY) / scale));

    for (const stride of YUNET_STRIDES) {
      const cls = outputs[`cls_${stride}`]?.data as Float32Array | undefined;
      const obj = outputs[`obj_${stride}`]?.data as Float32Array | undefined;
      const bbox = outputs[`bbox_${stride}`]?.data as Float32Array | undefined;
      const kps = outputs[`kps_${stride}`]?.data as Float32Array | undefined;
      if (!cls || !obj || !bbox || !kps) continue;

      const cols = Math.floor(YUNET_INPUT_SIZE / stride);
      const count = cls.length;

      for (let i = 0; i < count; i += 1) {
        const score = Math.sqrt(clamp01(cls[i]) * clamp01(obj[i]));
        if (score < minConfidence) continue;

        const row = Math.floor(i / cols);
        const col = i % cols;
        const bIdx = i * 4;
        const cx = (col + bbox[bIdx]) * stride;
        const cy = (row + bbox[bIdx + 1]) * stride;
        const bw = Math.exp(bbox[bIdx + 2]) * stride;
        const bh = Math.exp(bbox[bIdx + 3]) * stride;

        const x1 = mapX(cx - bw / 2);
        const y1 = mapY(cy - bh / 2);
        const x2 = mapX(cx + bw / 2);
        const y2 = mapY(cy + bh / 2);
        const width = x2 - x1;
        const height = y2 - y1;
        if (width < 12 || height < 12) continue;

        const kIdx = i * 10;
        const keypoints: YoloFaceKeypoints = {
          rightEye: {
            x: mapX((col + kps[kIdx]) * stride),
            y: mapY((row + kps[kIdx + 1]) * stride)
          },
          leftEye: {
            x: mapX((col + kps[kIdx + 2]) * stride),
            y: mapY((row + kps[kIdx + 3]) * stride)
          },
          nose: {
            x: mapX((col + kps[kIdx + 4]) * stride),
            y: mapY((row + kps[kIdx + 5]) * stride)
          },
          rightMouth: {
            x: mapX((col + kps[kIdx + 6]) * stride),
            y: mapY((row + kps[kIdx + 7]) * stride)
          },
          leftMouth: {
            x: mapX((col + kps[kIdx + 8]) * stride),
            y: mapY((row + kps[kIdx + 9]) * stride)
          }
        };

        candidates.push({ x: x1, y: y1, width, height, confidence: score, keypoints });
      }
    }

    return applyNms(candidates, YUNET_NMS_IOU);
  } finally {
    disposeOrtTensor(inputTensor);
    if (outputs) {
      for (const value of Object.values(outputs)) {
        disposeOrtTensor(value);
      }
    }
  }
}

export function releaseYoloScratchBuffers(): void {
  scratchInputBuffer = null;
  if (scratchSurface) {
    scratchSurface.width = 0;
    scratchSurface.height = 0;
    scratchSurface = null;
  }
}
