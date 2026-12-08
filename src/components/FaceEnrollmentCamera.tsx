import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, ScanFace, X } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import {
  appendConsistentFaceSample,
  averageFaceDescriptors,
  computeFaceDescriptor,
  loadFaceRecognitionModel
} from '../services/faceRecognition';
import {
  assessFaceCropQuality,
  createFaceRecognitionCrop,
  detectFacesWithFallback,
  evaluateFaceFrame
} from '../services/faceDetection';

const ENROLLMENT_REQUIRED_SAMPLES = 5;
const ENROLLMENT_MAX_SAMPLE_DISTANCE = 0.28;

interface FaceEnrollmentCameraProps {
  onCapture: (descriptor: number[]) => void;
  onClose: () => void;
}

interface FaceRuntime {
  landmarker: FaceLandmarker;
}

let fallbackRuntimePromise: Promise<FaceRuntime> | null = null;

function loadFallbackRuntime(): Promise<FaceRuntime> {
  if (!fallbackRuntimePromise) {
    fallbackRuntimePromise = import('@mediapipe/tasks-vision').then(async (vision) => {
      const landmarker = await vision.FaceLandmarker.createFromOptions(
        { wasmLoaderPath: visionWasmLoaderPath, wasmBinaryPath: visionWasmBinaryPath },
        {
          baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task` },
          runningMode: 'VIDEO',
          numFaces: 2,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        }
      );
      return { landmarker };
    }).catch((error: unknown) => {
      fallbackRuntimePromise = null;
      throw error;
    });
  }
  return fallbackRuntimePromise;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackRuntimeRef = useRef<FaceRuntime | null>(null);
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
      if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        let stage = 'mendeteksi wajah';
        try {
          const runtime = fallbackRuntimeRef.current;
          if (!runtime) throw new Error('Model deteksi wajah belum siap.');
          const faces = await detectFacesWithFallback(video, runtime.landmarker);
          const faceBox = faces.length === 1 ? faces[0] : null;

          if (!mountedRef.current || !scanningRef.current) return;

          if (!faceBox) {
            samplesRef.current = [];
            setCaptureProgress(0);
            setFrameFits(false);
            setStatus(faces.length > 1
              ? 'Terdeteksi lebih dari satu wajah. Pastikan hanya satu wajah terlihat.'
              : 'Wajah belum terdeteksi. Hadapkan wajah ke kamera dan pastikan cahaya cukup.');
            timerRef.current = setTimeout(() => void scan(), 220);
            return;
          }

          const frame = evaluateFaceFrame(video, faceBox);
          if (!frame.fits) {
            samplesRef.current = [];
            setCaptureProgress(0);
            setFrameFits(false);
            setStatus(frame.status);
            timerRef.current = setTimeout(() => void scan(), 220);
            return;
          }

          const crop = createFaceRecognitionCrop(video, faceBox);
          const quality = assessFaceCropQuality(crop);
          if (!quality.ok) {
            setFrameFits(false);
            setStatus(quality.status || 'Perbaiki pencahayaan dan tahan posisi wajah.');
            timerRef.current = setTimeout(() => void scan(), 220);
            return;
          }

          setFrameFits(true);
          setStatus('Wajah pas. Membaca ciri wajah...');
          stage = 'membuat vektor wajah';
          const descriptor = await computeFaceDescriptor(crop);
          if (!mountedRef.current || !scanningRef.current) return;

          const updated = appendConsistentFaceSample(
            samplesRef.current,
            descriptor,
            ENROLLMENT_MAX_SAMPLE_DISTANCE
          );
          samplesRef.current = updated.samples;
          setCaptureProgress(samplesRef.current.length);

          if (samplesRef.current.length >= ENROLLMENT_REQUIRED_SAMPLES) {
            const averaged = averageFaceDescriptors(samplesRef.current);
            stopCamera();
            onCapture(averaged);
            return;
          }
          setStatus(
            updated.stable
              ? `Tahan posisi wajah tetap lurus (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
              : `Wajah sempat bergerak, tahan posisi (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
          );
        } catch (scanError) {
          stopCamera();
          const detail = scanError instanceof Error ? scanError.message : String(scanError);
          console.error(`Perekaman wajah gagal saat ${stage}:`, scanError);
          setError(`Gagal ${stage}: ${detail}`);
          return;
        }
      }
      timerRef.current = setTimeout(() => void scan(), 220);
    };

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Browser ini tidak mendukung akses kamera.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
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
        setStatus('Memuat model deteksi & pengenalan wajah...');
        const [runtime] = await Promise.all([
          loadFallbackRuntime(),
          loadFaceRecognitionModel()
        ]);
        fallbackRuntimeRef.current = runtime;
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

        <div
          className={`relative mx-auto aspect-square w-64 sm:w-72 overflow-hidden rounded-full bg-slate-950 ring-4 transition-all ${
            frameFits
              ? 'ring-emerald-400 shadow-lg shadow-emerald-500/25'
              : 'ring-slate-300'
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="h-full w-full rounded-full object-cover [transform:scaleX(-1)]"
          />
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
          <div aria-label={`Progres perekaman ${captureProgress} dari ${ENROLLMENT_REQUIRED_SAMPLES}`} className="flex gap-2">
            {Array.from({ length: ENROLLMENT_REQUIRED_SAMPLES }, (_, index) => index + 1).map((sample) => (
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
