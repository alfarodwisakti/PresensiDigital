import React, { useEffect, useRef, useState } from 'react';
import { Box, Camera, Loader2, ScanFace, X } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  appendConsistentFace3dSample,
  averageFace3dBiometricSamples,
  computeFace3dBiometricSample,
  loadFaceRecognitionModel,
  type Face3dBiometricSample
} from '../services/faceRecognition';
import {
  assessFaceCropQuality,
  createFaceRecognitionCrop,
  detectFacesWithFallback,
  evaluateFaceFrame
} from '../services/faceDetection';
import {
  clearFaceMesh3dOverlay,
  loadFaceMesh3dLandmarker,
  renderFaceMesh3dOverlay,
  type FaceMesh3dAnalysis
} from '../services/faceMesh3d';

const ENROLLMENT_REQUIRED_SAMPLES = 5;
const ENROLLMENT_MAX_SAMPLE_DISTANCE = 0.28;
const ENROLLMENT_MAX_MESH3D_DISTANCE = 0.44;

interface FaceEnrollmentCameraProps {
  onCapture: (descriptor: number[], faceMesh3d?: number[]) => void;
  onClose: () => void;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const scanningRef = useRef(false);
  const samplesRef = useRef<Face3dBiometricSample[]>([]);
  const [status, setStatus] = useState('Meminta akses kamera...');
  const [error, setError] = useState('');
  const [loadingModels, setLoadingModels] = useState(true);
  const [frameFits, setFrameFits] = useState(false);
  const [captureProgress, setCaptureProgress] = useState(0);
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    const stopCamera = () => {
      scanningRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
    };

    const scan = async () => {
      if (!mountedRef.current || !scanningRef.current) return;
      const video = videoRef.current;
      if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        let stage = 'mendeteksi jaring 3D wajah';
        try {
          const landmarker = landmarkerRef.current;
          if (!landmarker) throw new Error('Model 3D Face Mesh belum siap.');
          const faces = await detectFacesWithFallback(video, landmarker);
          const faceBox = faces.length === 1 ? faces[0] : null;

          if (!mountedRef.current || !scanningRef.current) return;

          if (!faceBox) {
            samplesRef.current = [];
            setCaptureProgress(0);
            setFrameFits(false);
            setMeshTelemetry(null);
            clearFaceMesh3dOverlay(meshCanvasRef.current);
            setStatus(
              faces.length > 1
                ? 'Terdeteksi lebih dari satu wajah. Pastikan hanya satu wajah terlihat.'
                : 'Wajah belum terdeteksi. Hadapkan wajah ke kamera agar jaring 3D terbentuk.'
            );
            timerRef.current = setTimeout(() => void scan(), 160);
            return;
          }

          const frame = evaluateFaceFrame(video, faceBox, {
            maxYawDeg: 18,
            maxPitchDeg: 18,
            maxRollDeg: 22
          });
          setMeshTelemetry(faceBox.mesh3d ?? null);
          renderFaceMesh3dOverlay(meshCanvasRef.current, video, faceBox.normalizedLandmarks, {
            mirrored: true,
            aligned: frame.fits,
            analysis: faceBox.mesh3d
          });

          if (!frame.fits) {
            samplesRef.current = [];
            setCaptureProgress(0);
            setFrameFits(false);
            setStatus(frame.status);
            timerRef.current = setTimeout(() => void scan(), 160);
            return;
          }

          // Wajibkan jaring 3D lengkap saat perekaman agar template biometrik memiliki geometri 3D Mesh
          if (!faceBox.normalizedLandmarks || faceBox.normalizedLandmarks.length < 468) {
            setFrameFits(false);
            setStatus('Menunggu pembentukan 478 titik 3D Face Mesh yang utuh...');
            timerRef.current = setTimeout(() => void scan(), 160);
            return;
          }

          const crop = createFaceRecognitionCrop(video, faceBox);
          const quality = assessFaceCropQuality(crop);
          if (!quality.ok) {
            setFrameFits(false);
            setStatus(quality.status || 'Perbaiki pencahayaan dan tahan posisi wajah.');
            timerRef.current = setTimeout(() => void scan(), 160);
            return;
          }

          setFrameFits(true);
          setStatus('Jaring 3D terkunci. Mengekstrak topologi 3D & vektor wajah...');
          stage = 'membuat vektor 3D Face Mesh';
          const sample = await computeFace3dBiometricSample(
            crop,
            faceBox,
            video.videoWidth,
            video.videoHeight
          );
          if (!mountedRef.current || !scanningRef.current) return;

          const updated = appendConsistentFace3dSample(
            samplesRef.current,
            sample,
            ENROLLMENT_MAX_SAMPLE_DISTANCE,
            ENROLLMENT_MAX_MESH3D_DISTANCE
          );
          samplesRef.current = updated.samples;
          setCaptureProgress(samplesRef.current.length);

          if (samplesRef.current.length >= ENROLLMENT_REQUIRED_SAMPLES) {
            const averaged = averageFace3dBiometricSamples(samplesRef.current);
            stopCamera();
            onCapture(averaged.descriptor, averaged.mesh3d);
            return;
          }
          setStatus(
            updated.stable
              ? `Merekam topologi 3D Face Mesh (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
              : `Wajah sempat bergerak, menstabilkan jaring 3D (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
          );
        } catch (scanError) {
          stopCamera();
          const detail = scanError instanceof Error ? scanError.message : String(scanError);
          console.error(`Perekaman 3D Face Mesh gagal saat ${stage}:`, scanError);
          setError(`Gagal ${stage}: ${detail}`);
          return;
        }
      }
      timerRef.current = setTimeout(() => void scan(), 160);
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
        setStatus('Memuat model 3D Face Mesh (478 titik) & pengenalan wajah...');
        const [landmarker] = await Promise.all([
          loadFaceMesh3dLandmarker(),
          loadFaceRecognitionModel()
        ]);
        landmarkerRef.current = landmarker;
        if (!mountedRef.current) return;
        scanningRef.current = true;
        setLoadingModels(false);
        setStatus('3D Face Mesh siap. Arahkan wajah ke dalam lingkaran...');
        void scan();
      } catch (cameraError) {
        if (!mountedRef.current) return;
        const detail = cameraError instanceof Error ? cameraError.message : String(cameraError);
        console.error('Gagal menyiapkan kamera atau model 3D Face Mesh:', cameraError);
        setLoadingModels(false);
        setError(`Gagal menyiapkan kamera/model 3D Face Mesh: ${detail}`);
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
      clearFaceMesh3dOverlay(meshCanvasRef.current);
    };
  }, [onCapture]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="face-enrollment-title"
        className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="face-enrollment-title" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Camera className="h-5 w-5 text-blue-600" /> Rekam 3D Face Mesh
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pemetaan biometrik 478 titik 3D kraniofasial + vektor wajah mendalam
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamera"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`relative mx-auto aspect-square w-64 overflow-hidden rounded-full bg-slate-950 ring-4 transition-all sm:w-72 ${
            frameFits
              ? 'ring-emerald-400 shadow-lg shadow-emerald-500/30'
              : 'ring-cyan-400/70 shadow-md shadow-cyan-500/15'
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="h-full w-full rounded-full object-cover [transform:scaleX(-1)]"
          />
          <canvas
            ref={meshCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full rounded-full"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-1 text-cyan-800 border border-cyan-200">
            <Box className="h-3.5 w-3.5 text-cyan-600" />
            3D Mesh • 478 Titik
          </span>
          {meshTelemetry && (
            <>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-slate-700">
                Yaw {meshTelemetry.pose.yawDeg}° · Pitch {meshTelemetry.pose.pitchDeg}°
              </span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  meshTelemetry.is3dSurfaceValid
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {meshTelemetry.is3dSurfaceValid
                  ? `Depth 3D OK (${meshTelemetry.depthRelief})`
                  : 'Cek Kedalaman 3D'}
              </span>
            </>
          )}
        </div>

        <p
          role={error ? 'alert' : 'status'}
          aria-live="polite"
          className={`flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold ${
            error
              ? 'bg-rose-50 text-rose-700'
              : frameFits
                ? 'bg-emerald-50 text-emerald-800'
                : loadingModels
                  ? 'bg-blue-50 text-blue-800'
                  : 'bg-amber-50 text-amber-900'
          }`}
        >
          {loadingModels && !error && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
          {!loadingModels && !error && <ScanFace className="h-4 w-4 shrink-0" />}
          <span>{error || status}</span>
        </p>

        {!error && !loadingModels && (
          <div
            aria-label={`Progres perekaman 3D Face Mesh ${captureProgress} dari ${ENROLLMENT_REQUIRED_SAMPLES}`}
            className="flex gap-2"
          >
            {Array.from({ length: ENROLLMENT_REQUIRED_SAMPLES }, (_, index) => index + 1).map((sample) => (
              <div
                key={sample}
                className={`h-2 flex-1 rounded-full transition-colors ${
                  captureProgress >= sample ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        )}
        <p className="text-xs leading-relaxed text-slate-500">
          Pemetaan 3D diproses seluruhnya di perangkat ini. Foto wajah tidak pernah disimpan atau dikirim; hanya vektor geometri 3D Face Mesh (64D) dan descriptor wajah (128D) yang disimpan.
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Tutup
          </button>
        </div>
      </section>
    </div>
  );
};
