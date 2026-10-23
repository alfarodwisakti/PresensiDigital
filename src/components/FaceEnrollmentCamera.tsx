import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, X } from 'lucide-react';
import type * as FaceApi from 'face-api.js';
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
  const faceRatio = (box.width / box.height) * (videoWidth / videoHeight);

  if (centerX < 0.43) return { fits: false, status: 'Geser wajah sedikit ke kanan.' };
  if (centerX > 0.57) return { fits: false, status: 'Geser wajah sedikit ke kiri.' };
  if (centerY < 0.40) return { fits: false, status: 'Turunkan posisi wajah ke dalam frame.' };
  if (centerY > 0.60) return { fits: false, status: 'Naikkan posisi wajah ke dalam frame.' };
  if (width < 0.27 || height < 0.50) return { fits: false, status: 'Dekatkan wajah hingga memenuhi frame.' };
  if (width > 0.44 || height > 0.82) return { fits: false, status: 'Jauhkan wajah agar seluruhnya masuk frame.' };
  if (faceRatio < 0.50 || faceRatio > 0.88) return { fits: false, status: 'Atur jarak agar rasio wajah pas di dalam frame.' };

  return { fits: true, status: 'Pas! Tahan posisi wajah di dalam frame.' };
}

let modelsPromise: Promise<typeof FaceApi> | null = null;

function loadFaceModels(): Promise<typeof FaceApi> {
  if (!modelsPromise) {
    modelsPromise = import('face-api.js').then(async (faceapi) => {
      const modelUrl = `${import.meta.env.BASE_URL}face-models`;
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl),
        faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelUrl),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelUrl)
      ]);
      return faceapi;
    }).catch((error: unknown) => {
      modelsPromise = null;
      throw error;
    });
  }
  return modelsPromise;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const scanningRef = useRef(false);
  const samplesRef = useRef<number[][]>([]);
  const [status, setStatus] = useState('Meminta akses kamera...');
  const [error, setError] = useState('');

  useEffect(() => {
    mountedRef.current = true;
    let faceapi: typeof FaceApi;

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
      if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        try {
          const detections = await faceapi
            .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
            .withFaceLandmarks(true)
            .withFaceDescriptors();

          if (!mountedRef.current || !scanningRef.current) return;
          if (detections.length === 1) {
            const frame = checkFaceFrame(
              detections[0].detection.box,
              video.videoWidth,
              video.videoHeight
            );
            if (!frame.fits) {
              samplesRef.current = [];
              setStatus(frame.status);
              timerRef.current = setTimeout(() => void scan(), 250);
              return;
            }
            samplesRef.current.push(Array.from(detections[0].descriptor));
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
            setStatus(detections.length > 1
              ? 'Pastikan hanya satu wajah terlihat.'
              : 'Sejajarkan wajah dengan frame.');
          }
        } catch (scanError) {
          stopCamera();
          setError(scanError instanceof Error ? scanError.message : 'Gagal memproses wajah.');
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
        setStatus('Memuat model pengenalan wajah...');
        faceapi = await loadFaceModels();
        if (!mountedRef.current) return;
        scanningRef.current = true;
        setStatus('Sejajarkan wajah dengan frame.');
        void scan();
      } catch (cameraError) {
        if (!mountedRef.current) return;
        setError(cameraError instanceof Error ? cameraError.message : 'Kamera tidak dapat dimulai.');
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
              fill="rgba(15,23,42,0.12)"
              stroke="white"
              strokeWidth="5"
              strokeDasharray="12 9"
            />
            <path
              d="M145 105 V65 H185 M455 65 H495 V105 M145 375 V415 H185 M455 415 H495 V375"
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p role={error ? 'alert' : 'status'} className={`text-sm ${error ? 'text-rose-700' : 'text-slate-600'}`}>
          {error ? error : <><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />{status}</>}
        </p>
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
