import React, { useEffect, useRef, useState } from 'react';
import { Box, Camera, Loader2, Maximize2, Minimize2, ScanFace, X } from 'lucide-react';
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
  const modalRef = useRef<HTMLElement | null>(null);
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [captureProgress, setCaptureProgress] = useState(0);
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      const active = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (!active) setIsFullscreen(false);
      else if (active === modalRef.current) setIsFullscreen(true);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // Abaikan
      }
    } else {
      setIsFullscreen(true);
      const el = modalRef.current as any;
      try {
        if (el?.requestFullscreen) await el.requestFullscreen();
        else if (el?.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } catch {
        // Fallback CSS 100dvh aktif untuk iOS Safari
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    const stopCamera = () => {
      scanningRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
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
            timerRef.current = setTimeout(() => void scan(), 150);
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
            timerRef.current = setTimeout(() => void scan(), 150);
            return;
          }

          if (!faceBox.normalizedLandmarks || faceBox.normalizedLandmarks.length < 468) {
            setFrameFits(false);
            setStatus('Menunggu pembentukan 478 titik 3D Face Mesh yang utuh...');
            timerRef.current = setTimeout(() => void scan(), 150);
            return;
          }

          const crop = createFaceRecognitionCrop(video, faceBox);
          const quality = assessFaceCropQuality(crop);
          if (!quality.ok) {
            setFrameFits(false);
            setStatus(quality.status || 'Perbaiki pencahayaan dan tahan posisi wajah.');
            timerRef.current = setTimeout(() => void scan(), 150);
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
      timerRef.current = setTimeout(() => void scan(), 150);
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
        setStatus('3D Face Mesh siap. Arahkan wajah ke tengah pemindai...');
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
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [onCapture]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="face-enrollment-title"
        className={
          isFullscreen
            ? 'safe-top safe-bottom safe-x fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between bg-slate-950 text-slate-100'
            : 'surface-card w-full max-w-lg space-y-4 rounded-3xl p-5 text-slate-100 sm:p-6'
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="face-enrollment-title" className="flex items-center gap-2 text-lg font-extrabold text-white">
              <Camera aria-hidden="true" className="h-5 w-5 text-cyan-300" /> Rekam 3D Face Mesh
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Pemetaan biometrik 478 titik 3D kraniofasial + vektor wajah mendalam
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 px-3 py-1.5 text-xs font-bold text-cyan-200 ring-1 ring-cyan-300/30 hover:bg-cyan-400/25"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Kecilkan</span>
                </>
              ) : (
                <>
                  <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Layar Penuh</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup kamera"
              className="rounded-full bg-white/[0.06] p-2 text-slate-300 hover:bg-white/[0.14]"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={
            isFullscreen
              ? `relative mx-auto my-3 aspect-square w-[min(86vw,460px)] overflow-hidden rounded-3xl bg-black ring-4 transition-all ${
                  frameFits ? 'ring-emerald-400 shadow-lg shadow-emerald-500/30' : 'ring-cyan-400/60'
                }`
              : `relative mx-auto aspect-square w-64 overflow-hidden rounded-full bg-slate-950 ring-4 transition-all sm:w-72 ${
                  frameFits
                    ? 'ring-emerald-400 shadow-lg shadow-emerald-500/30'
                    : 'ring-cyan-400/70 shadow-md shadow-cyan-500/15'
                }`
          }
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className={`h-full w-full object-cover [transform:scaleX(-1)] ${
              isFullscreen ? 'rounded-3xl' : 'rounded-full'
            }`}
          />
          <canvas
            ref={meshCanvasRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full ${
              isFullscreen ? 'rounded-3xl' : 'rounded-full'
            }`}
          />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-950/60 px-2.5 py-1 text-cyan-200">
              <Box aria-hidden="true" className="h-3.5 w-3.5 text-cyan-400" />
              3D Mesh • 478 Titik
            </span>
            {meshTelemetry && (
              <>
                <span className="rounded-full border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-slate-300">
                  Yaw {meshTelemetry.pose.yawDeg}° · Pitch {meshTelemetry.pose.pitchDeg}°
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 ${
                    meshTelemetry.is3dSurfaceValid
                      ? 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                      : 'border border-amber-400/30 bg-amber-500/15 text-amber-200'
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
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold ${
              error
                ? 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                : frameFits
                  ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                  : loadingModels
                    ? 'border-cyan-400/25 bg-cyan-500/10 text-cyan-100'
                    : 'border-amber-400/25 bg-amber-500/12 text-amber-100'
            }`}
          >
            {loadingModels && !error && <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />}
            {!loadingModels && !error && <ScanFace aria-hidden="true" className="h-4 w-4 shrink-0" />}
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
                    captureProgress >= sample ? 'bg-emerald-400' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-[11px] leading-relaxed text-slate-400">
              Diproses lokal di perangkat; foto tidak pernah disimpan atau dikirim.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl bg-white/[0.07] px-4 py-2 text-xs font-bold text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.14]"
            >
              Tutup
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
