import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, ScanFace, X } from 'lucide-react';
import type * as FaceApi from 'face-api.js';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import '@tensorflow/tfjs-core/dist/backends/cpu/backend_cpu';
import '@tensorflow/tfjs-core/dist/backends/webgl/backend_webgl';

interface FaceEnrollmentCameraProps {
  onCapture: (descriptor: number[]) => void;
  onClose: () => void;
}

interface FaceFrameResult {
  fits: boolean;
  status: string;
}

function checkFaceFrame(
  box: { x: number; y: number; width: number; height: number },
  videoWidth: number,
  videoHeight: number
): FaceFrameResult {
  const centerX = 1 - (box.x + box.width / 2) / videoWidth;
  const centerY = (box.y + box.height / 2) / videoHeight;
  const width = box.width / videoWidth;
  const height = box.height / videoHeight;

  if (centerX < 0.28) return { fits: false, status: 'Geser wajah sedikit ke kanan.' };
  if (centerX > 0.72) return { fits: false, status: 'Geser wajah sedikit ke kiri.' };
  if (centerY < 0.25) return { fits: false, status: 'Turunkan posisi wajah ke dalam frame.' };
  if (centerY > 0.75) return { fits: false, status: 'Naikkan posisi wajah ke dalam frame.' };
  if (width < 0.15 || height < 0.20) return { fits: false, status: 'Dekatkan wajah sedikit ke kamera.' };
  if (width > 0.72 || height > 0.98) return { fits: false, status: 'Jauhkan wajah agar seluruhnya masuk frame.' };

  return { fits: true, status: 'Pas! Tahan posisi wajah di dalam frame.' };
}

interface FaceRuntime {
  faceapi: typeof FaceApi;
  landmarker: FaceLandmarker;
}

let runtimePromise: Promise<FaceRuntime> | null = null;

function loadFaceRuntime(): Promise<FaceRuntime> {
  if (!runtimePromise) {
    runtimePromise = Promise.all([
      import('face-api.js'),
      import('@mediapipe/tasks-vision')
    ]).then(async ([faceapi, vision]) => {
      const modelUrl = `${import.meta.env.BASE_URL}face-models`;
      await faceapi.tf.ready();
      const [landmarker] = await Promise.all([
        vision.FaceLandmarker.createFromOptions(
          { wasmLoaderPath: visionWasmLoaderPath, wasmBinaryPath: visionWasmBinaryPath },
          {
            baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task` },
            runningMode: 'VIDEO',
            numFaces: 2,
            minFaceDetectionConfidence: 0.4,
            minFacePresenceConfidence: 0.4
          }
        ),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelUrl)
      ]);
      return { faceapi, landmarker };
    }).catch((error: unknown) => {
      runtimePromise = null;
      throw error;
    });
  }
  return runtimePromise;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const runtimeRef = useRef<FaceRuntime | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const scanningRef = useRef(false);
  const samplesRef = useRef<number[][]>([]);
  const [status, setStatus] = useState('Meminta akses kamera...');
  const [error, setError] = useState('');
  const [loadingModels, setLoadingModels] = useState(true);
  const [frameFits, setFrameFits] = useState(false);
  const [captureProgress, setCaptureProgress] = useState(0);

  useEffect(() => {
    mountedRef.current = true;
    const stopCamera = () => {
      scanningRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    const scan = async () => {
      if (!mountedRef.current || !scanningRef.current) return;
      const video = videoRef.current;
      const runtime = runtimeRef.current;
      if (video && runtime && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        let stage = 'mendeteksi wajah';
        try {
          const result = runtime.landmarker.detectForVideo(video, performance.now());
          if (!mountedRef.current || !scanningRef.current) return;
          const faces = result.faceLandmarks;
          if (faces.length === 1) {
            const points = faces[0];
            const xs = points.map((point) => point.x * video.videoWidth);
            const ys = points.map((point) => point.y * video.videoHeight);
            const left = Math.max(0, Math.min(...xs));
            const top = Math.max(0, Math.min(...ys));
            const right = Math.min(video.videoWidth, Math.max(...xs));
            const bottom = Math.min(video.videoHeight, Math.max(...ys));
            const faceBox = { x: left, y: top, width: right - left, height: bottom - top };
            const frame = checkFaceFrame(faceBox, video.videoWidth, video.videoHeight);
            if (!frame.fits) {
              samplesRef.current = [];
              setCaptureProgress(0);
              setFrameFits(false);
              setStatus(frame.status);
              timerRef.current = setTimeout(() => void scan(), 250);
              return;
            }
            setFrameFits(true);
            setStatus('Wajah pas. Membaca ciri wajah...');
            const size = Math.max(faceBox.width, faceBox.height) * 1.35;
            const sourceX = Math.max(0, faceBox.x + faceBox.width / 2 - size / 2);
            const sourceY = Math.max(0, faceBox.y + faceBox.height / 2 - size / 2);
            const sourceSize = Math.min(size, video.videoWidth - sourceX, video.videoHeight - sourceY);
            const crop = document.createElement('canvas');
            crop.width = 256;
            crop.height = 256;
            const context = crop.getContext('2d');
            if (!context || sourceSize <= 0) {
              throw new Error('Gagal menyiapkan area wajah. Coba posisikan wajah di tengah kamera.');
            }
            context.drawImage(video, sourceX, sourceY, sourceSize, sourceSize, 0, 0, crop.width, crop.height);
            stage = 'membuat vektor wajah';
            let descriptorResult: Float32Array | Float32Array[];
            try {
              descriptorResult = await runtime.faceapi.nets.faceRecognitionNet.computeFaceDescriptor(crop);
            } catch (gpuError) {
              console.warn('Backend GPU gagal saat membuat vektor wajah; mencoba backend CPU.', gpuError);
              const cpuReady = await runtime.faceapi.tf.setBackend('cpu');
              if (!cpuReady) throw gpuError;
              await runtime.faceapi.tf.ready();
              descriptorResult = await runtime.faceapi.nets.faceRecognitionNet.computeFaceDescriptor(crop);
            }
            if (!mountedRef.current || !scanningRef.current) return;
            const descriptor = Array.isArray(descriptorResult) ? descriptorResult[0] : descriptorResult;
            if (!descriptor || descriptor.length !== 128) {
              throw new Error('Vektor wajah tidak berhasil dibuat. Coba tambah pencahayaan dan hadapkan wajah ke kamera.');
            }
            samplesRef.current.push(Array.from(descriptor));
            setCaptureProgress(samplesRef.current.length);
            if (samplesRef.current.length >= 3) {
              const descriptor = samplesRef.current[0].map((_, index) =>
                samplesRef.current.reduce((sum, sample) => sum + sample[index], 0) / samplesRef.current.length
              );
              stopCamera();
              onCapture(descriptor);
              return;
            }
            setStatus(`Tahan posisi (${samplesRef.current.length}/3)...`);
          } else {
            samplesRef.current = [];
            setCaptureProgress(0);
            setFrameFits(false);
            setStatus(faces.length > 1
              ? `Terdeteksi ${faces.length} wajah. Pastikan hanya satu wajah terlihat.`
              : 'Wajah belum terdeteksi. Hadapkan wajah ke kamera dan pastikan cahaya cukup.');
          }
        } catch (scanError) {
          stopCamera();
          const detail = scanError instanceof Error ? scanError.message : String(scanError);
          console.error(`Perekaman wajah gagal saat ${stage}:`, scanError);
          setError(`Gagal ${stage}: ${detail}`);
          return;
        }
      }
      timerRef.current = setTimeout(() => void scan(), 250);
    };

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Browser ini tidak mendukung akses kamera.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
        });
        if (!mountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) throw new Error('Tampilan kamera tidak tersedia.');
        video.srcObject = stream;
        await video.play();
        setStatus('Memuat model deteksi dan pengenalan wajah...');
        runtimeRef.current = await loadFaceRuntime();
        if (!mountedRef.current) return;
        scanningRef.current = true;
        setLoadingModels(false);
        setStatus('Model siap. Kamera sedang mencari wajah...');
        void scan();
      } catch (cameraError) {
        if (!mountedRef.current) return;
        const detail = cameraError instanceof Error ? cameraError.message : String(cameraError);
        console.error('Gagal menyiapkan kamera atau model wajah:', cameraError);
        setLoadingModels(false);
        setError(`Gagal menyiapkan kamera/model wajah: ${detail}`);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };

    void startCamera();
    return () => {
      mountedRef.current = false;
      scanningRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [onCapture]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="face-enrollment-title" className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="face-enrollment-title" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Camera className="h-5 w-5 text-blue-600" /> Rekam data wajah
          </h2>
          <button type="button" onClick={onClose} aria-label="Tutup kamera" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-950">
          <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover [transform:scaleX(-1)]" />
          <svg
            aria-hidden="true"
            viewBox="0 0 640 480"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
          >
            <path
              d="M320 45 C238 45 190 112 190 200 L190 252 C190 331 247 397 320 435 C393 397 450 331 450 252 L450 200 C450 112 402 45 320 45 Z"
                fill={frameFits ? 'rgba(16,185,129,0.16)' : 'rgba(15,23,42,0.12)'}
                stroke={frameFits ? '#34d399' : 'white'}
                strokeWidth={frameFits ? '8' : '5'}
              strokeDasharray="12 9"
            />
            <path
              d="M145 105 V65 H185 M455 65 H495 V105 M145 375 V415 H185 M455 415 H495 V375"
              fill="none"
                stroke={frameFits ? '#34d399' : 'rgba(255,255,255,0.8)'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p role={error ? 'alert' : 'status'} aria-live="polite" className={`flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold ${
          error
            ? 'bg-rose-50 text-rose-700'
            : frameFits
              ? 'bg-emerald-50 text-emerald-800'
              : loadingModels
                ? 'bg-blue-50 text-blue-800'
                : 'bg-amber-50 text-amber-900'
        }`}>
          {loadingModels && !error && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
          {!loadingModels && !error && <ScanFace className="h-4 w-4 shrink-0" />}
          <span>{error || status}</span>
        </p>
        {!error && !loadingModels && (
          <div aria-label={`Progres perekaman ${captureProgress} dari 3`} className="flex gap-2">
            {[1, 2, 3].map((sample) => (
              <div
                key={sample}
                className={`h-2 flex-1 rounded-full ${
                  captureProgress >= sample ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        )}
        <p className="text-xs leading-relaxed text-slate-500">
          Kamera diproses di perangkat ini. Foto tidak disimpan atau dikirim; hanya descriptor vektor wajah yang direkam.
        </p>
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
            Tutup
          </button>
        </div>
      </section>
    </div>
  );
};
