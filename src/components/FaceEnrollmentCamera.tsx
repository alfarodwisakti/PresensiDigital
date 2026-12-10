import React, { useEffect, useRef, useState } from 'react';
import { Box, Camera, Loader2, Maximize2, Minimize2, ScanFace, X } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  appendConsistentFace3dSample,
  averageFace3dBiometricSamples,
  extractAlignedFace3dSampleOptimized,
  loadFaceRecognitionModel,
  type Face3dBiometricSample
} from '../services/faceRecognition';
import {
  detectFacesWithFallback,
  evaluateFaceFrame,
  releaseFaceDetectionBuffers
} from '../services/faceDetection';
import {
  clearFaceMesh3dOverlay,
  loadFaceMesh3dLandmarker,
  renderFaceMesh3dOverlay,
  type FaceMesh3dAnalysis
} from '../services/faceMesh3d';
import {
  logFaceWebMlPerfSummary,
  startAdaptiveCameraLoop,
  type AdaptiveCameraLoopHandle,
  type CameraActivityHint
} from '../services/faceWebMlRuntime';

const ENROLLMENT_REQUIRED_SAMPLES = 5;
const ENROLLMENT_MAX_SAMPLE_DISTANCE = 0.28;
const ENROLLMENT_MAX_MESH3D_DISTANCE = 0.44;

interface FaceEnrollmentCameraProps {
  onCapture: (descriptor: number[], faceMesh3d?: number[]) => void;
  onClose: () => void;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({
  onCapture,
  onClose
}) => {
  const modalRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const loopHandleRef = useRef<AdaptiveCameraLoopHandle | null>(null);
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

  // R-32 Modal Escape & Focus Trap
  useEffect(() => {
    const dialog = modalRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable?.[0];
    const last = focusable?.[focusable.length - 1];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => undefined);
          }
        } else {
          onClose();
        }
        return;
      }
      if (e.key === 'Tab' && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, onClose]);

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
      if (loopHandleRef.current) {
        loopHandleRef.current.stop();
        loopHandleRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      releaseFaceDetectionBuffers();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };

    const scanFrame = async (): Promise<CameraActivityHint> => {
      if (!mountedRef.current || !scanningRef.current) return 'idle';
      const video = videoRef.current;
      if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        return 'tracking';
      }

      let stage = 'mendeteksi jaring 3D wajah';
      try {
        const landmarker = landmarkerRef.current;
        if (!landmarker) throw new Error('Model 3D Face Mesh belum siap.');
        const faces = await detectFacesWithFallback(video, landmarker);
        const faceBox = faces.length === 1 ? faces[0] : null;
        logFaceWebMlPerfSummary('Perekaman3D');

        if (!mountedRef.current || !scanningRef.current) return 'idle';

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
          return faces.length > 1 ? 'tracking' : 'idle';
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
          return 'tracking';
        }

        if (!faceBox.normalizedLandmarks || faceBox.normalizedLandmarks.length < 468) {
          setFrameFits(false);
          setStatus('Menunggu pembentukan 478 titik 3D Face Mesh yang utuh...');
          return 'tracking';
        }

        stage = 'membuat vektor 3D Face Mesh';
        const extracted = await extractAlignedFace3dSampleOptimized(video, faceBox);
        if (!mountedRef.current || !scanningRef.current) return 'idle';

        if (!extracted.ok || !extracted.sample) {
          setFrameFits(false);
          setStatus(extracted.status);
          return 'tracking';
        }

        setFrameFits(true);
        const updated = appendConsistentFace3dSample(
          samplesRef.current,
          extracted.sample,
          ENROLLMENT_MAX_SAMPLE_DISTANCE,
          ENROLLMENT_MAX_MESH3D_DISTANCE
        );
        samplesRef.current = updated.samples;
        setCaptureProgress(samplesRef.current.length);

        if (samplesRef.current.length >= ENROLLMENT_REQUIRED_SAMPLES) {
          const averaged = averageFace3dBiometricSamples(samplesRef.current);
          logFaceWebMlPerfSummary('Perekaman3D·Selesai', true);
          stopCamera();
          onCapture(averaged.descriptor, averaged.mesh3d);
          return 'idle';
        }
        setStatus(
          updated.stable
            ? `Merekam topologi 3D Face Mesh (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
            : `Wajah sempat bergerak, menstabilkan jaring 3D (${samplesRef.current.length}/${ENROLLMENT_REQUIRED_SAMPLES})...`
        );
        return 'locked';
      } catch (scanError) {
        stopCamera();
        const detail = scanError instanceof Error ? scanError.message : String(scanError);
        console.error(`Perekaman 3D Face Mesh gagal saat ${stage}:`, scanError);
        setError(`Gagal ${stage}: ${detail}`);
        return 'idle';
      }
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
        loopHandleRef.current?.stop();
        loopHandleRef.current = startAdaptiveCameraLoop({
          video,
          lockedIntervalMs: 75,
          trackingIntervalMs: 95,
          idleIntervalMs: 160,
          onFrame: scanFrame
        });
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
      if (loopHandleRef.current) {
        loopHandleRef.current.stop();
        loopHandleRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      releaseFaceDetectionBuffers();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [onCapture]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="face-enrollment-title"
        className={
          isFullscreen
            ? 'safe-top safe-bottom safe-x fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between bg-slate-950 text-white'
            : 'surface-card w-full max-w-lg space-y-4 p-5 text-slate-900 shadow-xl sm:p-6'
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2
              id="face-enrollment-title"
              className={`flex items-center gap-2 text-lg font-extrabold ${
                isFullscreen ? 'text-white' : 'text-slate-900'
              }`}
            >
              <Camera
                aria-hidden="true"
                className={`h-5 w-5 ${isFullscreen ? 'text-sky-300' : 'text-sky-700'}`}
              />
              Rekam 3D Face Mesh
            </h2>
            <p
              className={`mt-0.5 text-xs ${
                isFullscreen ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Pemetaan biometrik 478 titik 3D kraniofasial &amp; vektor wajah siswa
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isFullscreen
                  ? 'border border-white/25 bg-slate-800 text-white hover:bg-slate-700'
                  : 'border border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
              }`}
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
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition ${
                isFullscreen
                  ? 'border border-white/20 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={
            isFullscreen
              ? `relative mx-auto my-3 aspect-square w-[min(86vw,460px)] overflow-hidden rounded-3xl bg-black ring-4 transition-all ${
                  frameFits ? 'ring-emerald-400' : 'ring-sky-400/75'
                }`
              : `relative mx-auto aspect-square w-64 overflow-hidden rounded-full bg-slate-950 ring-4 transition-all sm:w-72 ${
                  frameFits ? 'ring-emerald-600' : 'ring-sky-600'
                }`
          }
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            width={1280}
            height={720}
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
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 ${
                isFullscreen
                  ? 'border-sky-400/30 bg-sky-950/60 text-sky-200'
                  : 'border-sky-200 bg-sky-50 text-sky-800'
              }`}
            >
              <Box aria-hidden="true" className="h-3.5 w-3.5" />
              3D Mesh · 478 Titik
            </span>
            {meshTelemetry && (
              <>
                <span
                  className={`rounded-lg border px-2.5 py-1 font-mono ${
                    isFullscreen
                      ? 'border-white/15 bg-slate-900 text-slate-200'
                      : 'border-slate-200 bg-slate-100 text-slate-800'
                  }`}
                >
                  Yaw {meshTelemetry.pose.yawDeg}° · Pitch {meshTelemetry.pose.pitchDeg}°
                </span>
                <span
                  className={`rounded-lg border px-2.5 py-1 ${
                    meshTelemetry.is3dSurfaceValid
                      ? isFullscreen
                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : isFullscreen
                        ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {meshTelemetry.is3dSurfaceValid
                    ? `Kedalaman 3D OK (${meshTelemetry.depthRelief})`
                    : 'Cek Kedalaman 3D'}
                </span>
              </>
            )}
          </div>

          <p
            role={error ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
              error
                ? isFullscreen
                  ? 'border-rose-400/35 bg-rose-950 text-rose-100'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
                : frameFits
                  ? isFullscreen
                    ? 'border-emerald-400/35 bg-emerald-950 text-emerald-100'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : loadingModels
                    ? isFullscreen
                      ? 'border-sky-400/30 bg-slate-900 text-sky-100'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                    : isFullscreen
                      ? 'border-amber-400/30 bg-amber-950 text-amber-100'
                      : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {loadingModels && !error && (
              <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
            )}
            {!loadingModels && !error && (
              <ScanFace aria-hidden="true" className="h-4 w-4 shrink-0" />
            )}
            <span>{error || status}</span>
          </p>

          {!error && !loadingModels && (
            <div
              aria-label={`Progres perekaman 3D Face Mesh ${captureProgress} dari ${ENROLLMENT_REQUIRED_SAMPLES}`}
              className="flex gap-2"
            >
              {Array.from({ length: ENROLLMENT_REQUIRED_SAMPLES }, (_, index) => index + 1).map(
                (sample) => (
                  <div
                    key={sample}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      captureProgress >= sample
                        ? 'bg-emerald-600'
                        : isFullscreen
                          ? 'bg-white/15'
                          : 'bg-slate-200'
                    }`}
                  />
                )
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <p
              className={`text-[11px] leading-relaxed ${
                isFullscreen ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Diproses lokal di perangkat; foto tidak pernah disimpan atau dikirim.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[40px] shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                isFullscreen
                  ? 'border border-white/20 bg-slate-800 text-slate-100 hover:bg-slate-700'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              Tutup
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
