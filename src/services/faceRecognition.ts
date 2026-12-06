import type * as FaceApi from 'face-api.js';

let faceApiPromise: Promise<typeof FaceApi> | null = null;

export function loadFaceRecognitionModel(): Promise<typeof FaceApi> {
  if (!faceApiPromise) {
    faceApiPromise = import('face-api.js').then(async (faceapi) => {
      await faceapi.tf.ready();
      await faceapi.nets.faceRecognitionNet.loadFromUri(`${import.meta.env.BASE_URL}face-models`);
      return faceapi;
    }).catch((error: unknown) => {
      faceApiPromise = null;
      throw error;
    });
  }
  return faceApiPromise;
}

export async function computeFaceDescriptor(canvas: HTMLCanvasElement): Promise<number[]> {
  const faceapi = await loadFaceRecognitionModel();
  let result: Float32Array | Float32Array[];
  try {
    result = await faceapi.nets.faceRecognitionNet.computeFaceDescriptor(canvas);
  } catch (gpuError) {
    console.warn('Backend GPU gagal saat membuat vektor wajah; mencoba backend CPU.', gpuError);
    const cpuReady = await faceapi.tf.setBackend('cpu');
    if (!cpuReady) throw gpuError;
    await faceapi.tf.ready();
    result = await faceapi.nets.faceRecognitionNet.computeFaceDescriptor(canvas);
  }

  const descriptor = Array.isArray(result) ? result[0] : result;
  if (!descriptor || descriptor.length !== 128 || Array.from(descriptor).some(value => !Number.isFinite(value))) {
    throw new Error('Vektor wajah tidak berhasil dibuat. Coba tambah pencahayaan dan hadapkan wajah ke kamera.');
  }
  return Array.from(descriptor);
}

export function averageFaceDescriptors(samples: number[][]): number[] {
  if (samples.length === 0 || samples.some((sample) => sample.length !== 128)) {
    throw new Error('Sampel descriptor wajah tidak lengkap.');
  }

  const average = samples[0].map((_, index) =>
    samples.reduce((sum, sample) => sum + sample[index], 0) / samples.length
  );
  const norm = Math.hypot(...average);
  if (!Number.isFinite(norm) || norm === 0) {
    throw new Error('Rata-rata descriptor wajah tidak valid.');
  }
  return average.map((value) => value / norm);
}
