import type * as OrtType from 'onnxruntime-web';
import {
  probeHardwareBackends,
  recordEngineBackend,
  recordInferenceLatency
} from './faceWebMlRuntime';

export interface YoloFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

type ImageSource = HTMLVideoElement | HTMLCanvasElement | OffscreenCanvas;

const YOLO_INPUT_SIZE = 640;
const YOLO_MIN_CONFIDENCE = 0.45;

let ortModulePromise: Promise<typeof OrtType> | null = null;
let detectorPromise: Promise<OrtType.InferenceSession> | null = null;
let scratchSurface: OffscreenCanvas | HTMLCanvasElement | null = null;
let scratchInputBuffer: Float32Array | null = null;

/**
 * Memuat modul ONNX Runtime dengan dukungan lengkap WebGPU + WebGL + WASM (`onnxruntime-web/all`),
 * dengan fallback aman ke paket standar `onnxruntime-web`.
 */
async function loadOrtModule(): Promise<typeof OrtType> {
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

async function warmupYoloSession(
  ort: typeof OrtType,
  session: OrtType.InferenceSession
): Promise<number> {
  const t0 = performance.now();
  const dummyData = new Float32Array(3 * YOLO_INPUT_SIZE * YOLO_INPUT_SIZE);
  const dummyTensor = new ort.Tensor('float32', dummyData, [
    1,
    3,
    YOLO_INPUT_SIZE,
    YOLO_INPUT_SIZE
  ]);
  let outputs: OrtType.InferenceSession.OnnxValueMapType | null = null;
  try {
    const inputName = session.inputNames[0] || 'input';
    outputs = await session.run({ [inputName]: dummyTensor });
  } catch (warmupError) {
    console.warn('[WebML] Warmup YOLO11 ONNX dilewati:', warmupError);
  } finally {
    disposeOrtTensor(dummyTensor);
    if (outputs) {
      for (const value of Object.values(outputs)) {
        disposeOrtTensor(value);
      }
    }
  }
  return performance.now() - t0;
}

/**
 * Memuat sesi detektor cadangan YOLO11 dengan urutan akselerasi: WebGPU -> WebGL2 -> WASM,
 * diikuti proses warmup satu kali agar inferensi pertama bebas lag kompilasi grafik.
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

      const modelUrl = `${import.meta.env.BASE_URL}models/yolo11n-face.onnx`;
      const providerCandidates: Array<{ id: 'webgpu' | 'webgl' | 'wasm'; label: string }> = [];

      if (capabilities.webgpuAvailable) {
        providerCandidates.push({ id: 'webgpu', label: 'WebGPU (ONNX)' });
      }
      if (capabilities.webgl2Available) {
        providerCandidates.push({ id: 'webgl', label: 'WebGL2 (ONNX)' });
      }
      providerCandidates.push({
        id: 'wasm',
        label: capabilities.wasmSimdAvailable ? 'WASM-SIMD (ONNX)' : 'WASM (ONNX)'
      });

      let loadedSession: OrtType.InferenceSession | null = null;
      let chosenLabel = 'WASM (ONNX)';

      for (const candidate of providerCandidates) {
        try {
          loadedSession = await ort.InferenceSession.create(modelUrl, {
            executionProviders: [candidate.id],
            graphOptimizationLevel: 'all'
          });
          chosenLabel = candidate.label;
          break;
        } catch (error) {
          console.warn(
            `[WebML] Provider YOLO11 ${candidate.label} tidak dapat digunakan, beralih ke fallback berikutnya.`,
            error
          );
        }
      }

      if (!loadedSession) {
        loadedSession = await ort.InferenceSession.create(modelUrl, {
          executionProviders: ['wasm']
        });
        chosenLabel = 'WASM (ONNX)';
      }

      const warmupMs = await warmupYoloSession(ort, loadedSession);
      recordEngineBackend('yoloFallback', chosenLabel, warmupMs);
      return loadedSession;
    })().catch((error: unknown) => {
      detectorPromise = null;
      throw error;
    });
  }

  return detectorPromise;
}

function sourceSize(source: ImageSource) {
  if (typeof HTMLVideoElement !== 'undefined' && source instanceof HTMLVideoElement) {
    return { width: source.videoWidth, height: source.videoHeight };
  }
  return { width: source.width, height: source.height };
}

function intersectionOverUnion(left: YoloFaceBox, right: YoloFaceBox): number {
  const x1 = Math.max(left.x, right.x);
  const y1 = Math.max(left.y, right.y);
  const x2 = Math.min(left.x + left.width, right.x + right.width);
  const y2 = Math.min(left.y + left.height, right.y + right.height);
  const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = left.width * left.height + right.width * right.height - intersection;
  return union > 0 ? intersection / union : 0;
}

function getScratchSurface(width: number, height: number): OffscreenCanvas | HTMLCanvasElement {
  if (!scratchSurface) {
    scratchSurface =
      typeof OffscreenCanvas !== 'undefined'
        ? new OffscreenCanvas(width, height)
        : document.createElement('canvas');
  }
  if (scratchSurface.width !== width || scratchSurface.height !== height) {
    scratchSurface.width = width;
    scratchSurface.height = height;
  }
  return scratchSurface;
}

export async function detectFaceBoxes(source: ImageSource): Promise<YoloFaceBox[]> {
  const dimensions = sourceSize(source);
  if (dimensions.width <= 0 || dimensions.height <= 0) {
    return [];
  }

  const t0 = performance.now();
  const [ort, session] = await Promise.all([loadOrtModule(), loadYoloFaceDetector()]);
  const width = YOLO_INPUT_SIZE;
  const height = YOLO_INPUT_SIZE;
  const surface = getScratchSurface(width, height);

  const context = surface.getContext('2d', { willReadFrequently: true }) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!context) throw new Error('Gagal menyiapkan buffer gambar untuk deteksi wajah.');

  const scale = Math.min(width / dimensions.width, height / dimensions.height);
  const drawnWidth = dimensions.width * scale;
  const drawnHeight = dimensions.height * scale;
  const padX = (width - drawnWidth) / 2;
  const padY = (height - drawnHeight) / 2;

  context.fillStyle = '#727272';
  context.fillRect(0, 0, width, height);
  context.drawImage(
    source as CanvasImageSource,
    0,
    0,
    dimensions.width,
    dimensions.height,
    padX,
    padY,
    drawnWidth,
    drawnHeight
  );

  const imageData = context.getImageData(0, 0, width, height).data;
  const pixelCount = width * height;
  if (!scratchInputBuffer || scratchInputBuffer.length !== pixelCount * 3) {
    scratchInputBuffer = new Float32Array(pixelCount * 3);
  }
  const input = scratchInputBuffer;
  const inv255 = 1 / 255;

  for (let index = 0; index < pixelCount; index += 1) {
    const rgbaIndex = index * 4;
    input[index] = imageData[rgbaIndex] * inv255;
    input[index + pixelCount] = imageData[rgbaIndex + 1] * inv255;
    input[index + pixelCount * 2] = imageData[rgbaIndex + 2] * inv255;
  }

  const tensor = new ort.Tensor('float32', input, [1, 3, height, width]);
  let result: OrtType.InferenceSession.OnnxValueMapType | null = null;

  try {
    const inputName = session.inputNames[0] || 'input';
    result = await session.run({ [inputName]: tensor });
    const output = result[session.outputNames[0]];
    if (!output || !(output.data instanceof Float32Array)) {
      throw new Error('Format output model YOLO11 tidak valid.');
    }

    const [batchSize, firstDimension, secondDimension] = output.dims;
    if (batchSize !== 1 || (firstDimension !== 5 && secondDimension !== 5)) {
      throw new Error(`Bentuk output model YOLO11 tidak didukung: ${output.dims.join('x')}.`);
    }

    const channelsFirst = firstDimension === 5;
    const candidateCount = channelsFirst ? secondDimension : firstDimension;
    const channelCount = 5;
    const detections = output.data;
    const valueAt = (candidate: number, channel: number) =>
      channelsFirst
        ? detections[channel * candidateCount + candidate]
        : detections[candidate * channelCount + channel];

    const candidates: YoloFaceBox[] = [];
    for (let index = 0; index < candidateCount; index += 1) {
      const x = valueAt(index, 0);
      const y = valueAt(index, 1);
      const boxWidth = valueAt(index, 2);
      const boxHeight = valueAt(index, 3);
      const confidence = valueAt(index, 4);
      if (
        ![x, y, boxWidth, boxHeight, confidence].every(Number.isFinite) ||
        confidence < YOLO_MIN_CONFIDENCE
      ) {
        continue;
      }

      const left = (x - boxWidth / 2 - padX) / scale;
      const top = (y - boxHeight / 2 - padY) / scale;
      const rectWidth = boxWidth / scale;
      const rectHeight = boxHeight / scale;
      if (rectWidth <= 0 || rectHeight <= 0) continue;

      const x1 = Math.max(0, left);
      const y1 = Math.max(0, top);
      const x2 = Math.min(dimensions.width, left + rectWidth);
      const y2 = Math.min(dimensions.height, top + rectHeight);
      if (x2 <= x1 || y2 <= y1) continue;

      candidates.push({
        x: x1,
        y: y1,
        width: x2 - x1,
        height: y2 - y1,
        confidence
      });
    }

    const selected: YoloFaceBox[] = [];
    candidates.sort((left, right) => right.confidence - left.confidence);
    for (const candidate of candidates) {
      if (selected.every((face) => intersectionOverUnion(face, candidate) <= 0.5)) {
        selected.push(candidate);
      }
    }

    return selected;
  } finally {
    disposeOrtTensor(tensor);
    if (result) {
      for (const value of Object.values(result)) {
        disposeOrtTensor(value);
      }
    }
    recordInferenceLatency('yoloFallback', performance.now() - t0);
  }
}

export async function detectBestFaceBox(video: HTMLVideoElement): Promise<YoloFaceBox | null> {
  const faces = await detectFaceBoxes(video);
  return faces[0] ?? null;
}

export function releaseYoloScratchBuffers(): void {
  if (scratchSurface) {
    scratchSurface.width = 1;
    scratchSurface.height = 1;
    scratchSurface = null;
  }
  scratchInputBuffer = null;
}
