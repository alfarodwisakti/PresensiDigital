import {
  assessFaceCropQuality,
  createFaceRecognitionCrop,
  type DetectedFaceBox
} from './faceDetection';
import { computeFaceMesh3dDescriptor } from './faceMesh3d';
import {
  probeHardwareBackends,
  recordInferenceLatency
} from './faceWebMlRuntime';
import type {
  WorkerProcessRequest,
  WorkerProcessResponse
} from '../workers/facePipeline.worker';

export interface AlignedFaceProcessResult {
  ok: boolean;
  chipSize?: number;
  rgbInt32?: Int32Array;
  mesh3d?: number[];
  status?: string;
}

interface PendingJob {
  resolve: (res: WorkerProcessResponse) => void;
  reject: (err: Error) => void;
}

let sharedWorker: Worker | null = null;
let workerDisabled = false;
let requestCounter = 0;
const pendingJobs = new Map<number, PendingJob>();

function ensureFaceWorker(): Worker | null {
  if (workerDisabled) return null;
  if (sharedWorker) return sharedWorker;

  if (
    typeof Worker === 'undefined' ||
    typeof OffscreenCanvas === 'undefined' ||
    typeof createImageBitmap !== 'function'
  ) {
    workerDisabled = true;
    return null;
  }

  try {
    const worker = new Worker(
      new URL('../workers/facePipeline.worker.ts', import.meta.url),
      { type: 'module', name: 'face-webml-pipeline' }
    );

    worker.onmessage = (event: MessageEvent<WorkerProcessResponse>) => {
      const data = event.data;
      if (!data || typeof data.id !== 'number') return;
      const job = pendingJobs.get(data.id);
      if (!job) return;
      pendingJobs.delete(data.id);
      if (data.error) {
        job.reject(new Error(data.error));
      } else {
        job.resolve(data);
      }
    };

    worker.onerror = (err) => {
      console.warn('[WebML] Worker OffscreenCanvas mengalami kendala, beralih ke fallback main-thread.', err);
      workerDisabled = true;
      for (const [, job] of pendingJobs) {
        job.reject(new Error('Web Worker terhenti'));
      }
      pendingJobs.clear();
      worker.terminate();
      sharedWorker = null;
    };

    sharedWorker = worker;
    return sharedWorker;
  } catch (initError) {
    console.warn('[WebML] Tidak dapat memulai Web Worker, memakai fallback main-thread.', initError);
    workerDisabled = true;
    return null;
  }
}

/**
 * Fallback main-thread terpakai-ulang jika browser (misal WebView lawas) tidak mendukung OffscreenCanvas di Worker.
 */
function processAlignedFaceOnMainThread(
  video: HTMLVideoElement,
  face: DetectedFaceBox
): AlignedFaceProcessResult {
  const crop = createFaceRecognitionCrop(video, face);
  const quality = assessFaceCropQuality(crop);
  if (!quality.ok) {
    return { ok: false, status: quality.status };
  }

  const ctx = crop.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Konteks 2D untuk ekstraksi chip wajah tidak tersedia.');
  }

  const chipSize = crop.width;
  const rgba = ctx.getImageData(0, 0, chipSize, chipSize).data;
  const pixelCount = chipSize * chipSize;
  const rgbInt32 = new Int32Array(pixelCount * 3);
  for (let i = 0; i < pixelCount; i += 1) {
    const src = i * 4;
    const dst = i * 3;
    rgbInt32[dst] = rgba[src];
    rgbInt32[dst + 1] = rgba[src + 1];
    rgbInt32[dst + 2] = rgba[src + 2];
  }

  let mesh3d: number[] | undefined;
  if (face.normalizedLandmarks && face.normalizedLandmarks.length >= 468) {
    try {
      mesh3d = computeFaceMesh3dDescriptor(
        face.normalizedLandmarks,
        video.videoWidth,
        video.videoHeight,
        face.mesh3d?.blendshapes
      );
    } catch {
      // Abaikan jika ekstraksi mesh3d pada frame tunggal gagal
    }
  }

  return {
    ok: true,
    chipSize,
    rgbInt32,
    mesh3d
  };
}

/**
 * Memotong hanya area ROI sekitar wajah dari stream `<video>` resolusi penuh (1280x720)
 * sebagai `ImageBitmap` ringan, lalu memindahkan alignment affine 3D, uji ketajaman Laplacian,
 * dan ekstraksi vektor 64D 3D Face Mesh ke Web Worker + OffscreenCanvas.
 */
export async function processAlignedFaceFrame(
  video: HTMLVideoElement,
  face: DetectedFaceBox
): Promise<AlignedFaceProcessResult> {
  const t0 = performance.now();
  await probeHardwareBackends();
  const worker = ensureFaceWorker();

  if (!worker || video.videoWidth <= 0 || video.videoHeight <= 0) {
    try {
      return processAlignedFaceOnMainThread(video, face);
    } finally {
      recordInferenceLatency('workerPreprocess', performance.now() - t0);
    }
  }

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  // Margin 105% di sekitar kotak wajah memastikan chip Dlib 150x150 beserta rotasi kepala tidak memotong batas ROI
  const baseSpan = Math.max(face.width, face.height);
  const marginX = Math.max(72, baseSpan * 1.05);
  const marginY = Math.max(72, baseSpan * 1.05);
  const roiX = Math.max(0, Math.floor(face.x - marginX));
  const roiY = Math.max(0, Math.floor(face.y - marginY));
  const roiW = Math.min(vw - roiX, Math.ceil(face.width + marginX * 2));
  const roiH = Math.min(vh - roiY, Math.ceil(face.height + marginY * 2));

  if (roiW < 32 || roiH < 32) {
    try {
      return processAlignedFaceOnMainThread(video, face);
    } finally {
      recordInferenceLatency('workerPreprocess', performance.now() - t0);
    }
  }

  let roiBitmap: ImageBitmap | null = null;
  try {
    roiBitmap = await createImageBitmap(video, roiX, roiY, roiW, roiH);
    const id = ++requestCounter;

    const compactLandmarks =
      face.normalizedLandmarks && face.normalizedLandmarks.length >= 468
        ? face.normalizedLandmarks.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z }))
        : undefined;

    const payload: WorkerProcessRequest = {
      type: 'PROCESS_ALIGNED_FACE',
      id,
      roiBitmap,
      roiX,
      roiY,
      roiW,
      roiH,
      videoWidth: vw,
      videoHeight: vh,
      faceBox: {
        x: face.x,
        y: face.y,
        width: face.width,
        height: face.height
      },
      keypoints: face.keypoints
        ? {
            leftEye: face.keypoints.leftEye,
            rightEye: face.keypoints.rightEye,
            mouth: face.keypoints.mouth
          }
        : undefined,
      pose: face.mesh3d?.pose,
      jawOpen: face.mesh3d?.blendshapes?.jawOpen,
      normalizedLandmarks: compactLandmarks
    };

    const responsePromise = new Promise<WorkerProcessResponse>((resolve, reject) => {
      pendingJobs.set(id, { resolve, reject });
    });

    // Ownership ImageBitmap berpindah (zero-copy) ke Worker
    worker.postMessage(payload, [roiBitmap]);
    roiBitmap = null;

    const response = await responsePromise;
    if (!response.ok || !response.rgbBuffer) {
      return { ok: false, status: response.status };
    }

    return {
      ok: true,
      chipSize: response.chipSize,
      rgbInt32: new Int32Array(response.rgbBuffer),
      mesh3d: response.mesh3d
    };
  } catch (workerErr) {
    if (roiBitmap) {
      try {
        roiBitmap.close();
      } catch {
        // Abaikan
      }
    }
    console.warn('[WebML] Jalur Worker gagal pada frame ini, menggunakan fallback main-thread.', workerErr);
    return processAlignedFaceOnMainThread(video, face);
  } finally {
    recordInferenceLatency('workerPreprocess', performance.now() - t0);
  }
}

export function releaseFaceWorkerBuffers(): void {
  if (sharedWorker) {
    try {
      sharedWorker.postMessage({ type: 'RELEASE_BUFFERS' });
    } catch {
      // Abaikan
    }
  }
}
