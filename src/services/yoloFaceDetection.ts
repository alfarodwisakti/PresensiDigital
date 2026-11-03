import * as ort from 'onnxruntime-web';

export interface YoloFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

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

function sigmoid(value: number): number {
  return 1 / (1 + Math.exp(-value));
}

export async function detectBestFaceBox(video: HTMLVideoElement): Promise<YoloFaceBox | null> {
  const session = await loadYoloFaceDetector();
  const width = 640;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) return null;

  context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, 0, 0, width, height);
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
  const output = result.output0 as ort.Tensor;
  const detections = output.data as Float32Array;

  let best: YoloFaceBox | null = null;
  for (let index = 0; index < detections.length; index += 5) {
    const x = detections[index];
    const y = detections[index + 1];
    const boxWidth = detections[index + 2];
    const boxHeight = detections[index + 3];
    const confidence = sigmoid(detections[index + 4]);
    if (confidence < 0.18) continue;

    const left = (x - boxWidth / 2) * (video.videoWidth / width);
    const top = (y - boxHeight / 2) * (video.videoHeight / height);
    const rectWidth = boxWidth * (video.videoWidth / width);
    const rectHeight = boxHeight * (video.videoHeight / height);

    if (rectWidth <= 0 || rectHeight <= 0) continue;

    const candidate = {
      x: left,
      y: top,
      width: rectWidth,
      height: rectHeight,
      confidence
    };

    if (!best || candidate.confidence > best.confidence) {
      best = candidate;
    }
  }

  return best;
}
