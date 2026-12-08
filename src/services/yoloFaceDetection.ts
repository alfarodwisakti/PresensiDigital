import * as ort from 'onnxruntime-web';

export interface YoloFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

type ImageSource = HTMLVideoElement | HTMLCanvasElement;

let detectorPromise: Promise<ort.InferenceSession> | null = null;

export function loadYoloFaceDetector(): Promise<ort.InferenceSession> {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const modelUrl = `${import.meta.env.BASE_URL}models/yolo11n-face.onnx`;
      const providers = ['webgpu', 'webgl', 'wasm'] as const;
      for (const provider of providers) {
        try {
          return await ort.InferenceSession.create(modelUrl, {
            executionProviders: [provider]
          });
        } catch (error) {
          console.warn(`YOLO11 fallback provider ${provider} gagal, mencoba provider berikutnya.`, error);
        }
      }
      return ort.InferenceSession.create(modelUrl, {
        executionProviders: ['wasm']
      });
    })().catch((error: unknown) => {
      detectorPromise = null;
      throw error;
    });
  }

  return detectorPromise;
}

function sourceSize(source: ImageSource) {
  return source instanceof HTMLVideoElement
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.width, height: source.height };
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

const YOLO_INPUT_SIZE = 640;
const YOLO_MIN_CONFIDENCE = 0.45;
let scratchCanvas: HTMLCanvasElement | null = null;
let scratchInputBuffer: Float32Array | null = null;

export async function detectFaceBoxes(source: ImageSource): Promise<YoloFaceBox[]> {
  const dimensions = sourceSize(source);
  if (dimensions.width <= 0 || dimensions.height <= 0) {
    return [];
  }

  const session = await loadYoloFaceDetector();
  const width = YOLO_INPUT_SIZE;
  const height = YOLO_INPUT_SIZE;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = width;
    scratchCanvas.height = height;
  }

  const context = scratchCanvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Gagal menyiapkan gambar untuk deteksi wajah.');

  // Gunakan letterboxing agar rasio aspek wajah tidak gepeng/terdistorsi pada video 4:3, 16:9, atau potret.
  const scale = Math.min(width / dimensions.width, height / dimensions.height);
  const drawnWidth = dimensions.width * scale;
  const drawnHeight = dimensions.height * scale;
  const padX = (width - drawnWidth) / 2;
  const padY = (height - drawnHeight) / 2;

  context.fillStyle = '#727272';
  context.fillRect(0, 0, width, height);
  context.drawImage(source, 0, 0, dimensions.width, dimensions.height, padX, padY, drawnWidth, drawnHeight);

  const imageData = context.getImageData(0, 0, width, height).data;
  const pixelCount = width * height;
  if (!scratchInputBuffer || scratchInputBuffer.length !== pixelCount * 3) {
    scratchInputBuffer = new Float32Array(pixelCount * 3);
  }
  const input = scratchInputBuffer;

  for (let index = 0; index < pixelCount; index += 1) {
    const rgbaIndex = index * 4;
    input[index] = imageData[rgbaIndex] / 255;
    input[index + pixelCount] = imageData[rgbaIndex + 1] / 255;
    input[index + pixelCount * 2] = imageData[rgbaIndex + 2] / 255;
  }

  const tensor = new ort.Tensor('float32', input, [1, 3, height, width]);
  const inputName = session.inputNames[0] || 'input';
  const result = await session.run({ [inputName]: tensor });
  const output = result[session.outputNames[0]];
  if (!(output instanceof ort.Tensor) || !(output.data instanceof Float32Array)) {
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
  const valueAt = (candidate: number, channel: number) => (
    channelsFirst
      ? detections[channel * candidateCount + candidate]
      : detections[candidate * channelCount + channel]
  );

  const candidates: YoloFaceBox[] = [];
  for (let index = 0; index < candidateCount; index += 1) {
    const x = valueAt(index, 0);
    const y = valueAt(index, 1);
    const boxWidth = valueAt(index, 2);
    const boxHeight = valueAt(index, 3);
    const confidence = valueAt(index, 4);
    if (![x, y, boxWidth, boxHeight, confidence].every(Number.isFinite) || confidence < YOLO_MIN_CONFIDENCE) continue;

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
}

export async function detectBestFaceBox(video: HTMLVideoElement): Promise<YoloFaceBox | null> {
  const faces = await detectFaceBoxes(video);
  return faces[0] ?? null;
}
