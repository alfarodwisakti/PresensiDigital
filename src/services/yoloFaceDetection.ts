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

export async function detectFaceBoxes(source: ImageSource): Promise<YoloFaceBox[]> {
  const session = await loadYoloFaceDetector();
  const width = 640;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Gagal menyiapkan gambar untuk deteksi wajah.');

  const dimensions = sourceSize(source);
  context.drawImage(source, 0, 0, dimensions.width, dimensions.height, 0, 0, width, height);
  const imageData = context.getImageData(0, 0, width, height).data;
  const input = new Float32Array(width * height * 3);

  for (let index = 0; index < width * height; index += 1) {
    const rgbaIndex = index * 4;
    const flatIndex = index;
    input[flatIndex] = imageData[rgbaIndex] / 255;
    input[flatIndex + width * height] = imageData[rgbaIndex + 1] / 255;
    input[flatIndex + width * height * 2] = imageData[rgbaIndex + 2] / 255;
  }

  const tensor = new ort.Tensor('float32', input, [1, 3, height, width]);
  const result = await session.run({ input: tensor });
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
    if (![x, y, boxWidth, boxHeight, confidence].every(Number.isFinite) || confidence < 0.3) continue;

    const left = (x - boxWidth / 2) * (dimensions.width / width);
    const top = (y - boxHeight / 2) * (dimensions.height / height);
    const rectWidth = boxWidth * (dimensions.width / width);
    const rectHeight = boxHeight * (dimensions.height / height);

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
