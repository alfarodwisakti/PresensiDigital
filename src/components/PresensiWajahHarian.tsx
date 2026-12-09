import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  ScanFace,
  Square,
  XCircle
} from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  appendConsistentFace3dSample,
  averageFace3dBiometricSamples,
  computeFace3dBiometricSample,
  hybridFace3dDistance,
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
import type { ApiResponse, MetodePresensi, StatusPresensi } from '../types';

const REQUIRED_FACE_SAMPLES = 2;
const MAX_SAMPLE_DISTANCE = 0.30;
const MAX_MESH3D_SAMPLE_DISTANCE = 0.46;

interface PresensiWajahHarianProps {
  onAttendance: (
    nomorQr: string,
    status: StatusPresensi,
    metode: MetodePresensi,
    keterangan: string,
    options: {
      playSuccessSound?: boolean;
      playErrorSound?: boolean;
      faceDescriptor?: number[];
      faceMesh3d?: number[];
    }
  ) => Promise<ApiResponse | undefined>;
}

interface Feedback {
  type: 'success' | 'duplicate' | 'error';
  nama?: string;
  message: string;
}

export const PresensiWajahHarian: React.FC<PresensiWajahHarianProps> = ({ onAttendance }) => {
  const [starting, setStarting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [frameLocked, setFrameLocked] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [showMeshOverlay, setShowMeshOverlay] = useState(true);
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);
  const [status, setStatus] = useState('Aktifkan kamera atau mode Layar Penuh untuk memulai pindai 3D Face Mesh.');
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const viewportContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const showMeshOverlayRef = useRef(true);
  const facingModeRef = useRef<'user' | 'environment'>('user');
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const scanningRef = useRef(false);
  const cameraGenerationRef = useRef(0);
  const startingRef = useRef(false);
  const matchingRef = useRef(false);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const samplesRef = useRef<Face3dBiometricSample[]>([]);
  const attendedStudentsRef = useRef(new Set<string>());
  const attendedFaceSamplesRef = useRef<Face3dBiometricSample[]>([]);
  const lastUnmatchedAtRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    showMeshOverlayRef.current = showMeshOverlay;
    if (!showMeshOverlay) {
      clearFaceMesh3dOverlay(meshCanvasRef.current);
    }
  }, [showMeshOverlay]);

  useEffect(() => {
    facingModeRef.current = facingMode;
  }, [facingMode]);

  // Sinkronisasi Native Fullscreen API (laptop & Android) + fallback viewport penuh (iPhone/iOS Safari)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const activeEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (!activeEl) {
        setIsFullscreen(false);
      } else if (activeEl === viewportContainerRef.current) {
        setIsFullscreen(true);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        void exitFullscreenMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const enterFullscreenMode = async () => {
    setIsFullscreen(true);
    const el = viewportContainerRef.current as any;
    try {
      if (el?.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el?.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Tetap menggunakan mode fixed inset-0 100dvh jika browser membatasi Native Fullscreen API (mis. iOS Safari)
    }
    if (!scanningRef.current && !startingRef.current) {
      void startCamera();
    }
  };

  const exitFullscreenMode = async () => {
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if ((document as any).webkitFullscreenElement && (document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      }
    } catch {
      // Abaikan
    }
  };

  const toggleFullscreenMode = () => {
    if (isFullscreen) {
      void exitFullscreenMode();
    } else {
      void enterFullscreenMode();
    }
  };

  const stopCamera = (alsoExitFullscreen: boolean = false) => {
    cameraGenerationRef.current += 1;
    scanningRef.current = false;
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    clearFaceMesh3dOverlay(meshCanvasRef.current);
    setMeshTelemetry(null);
    setFrameLocked(false);
    samplesRef.current = [];
    setScanning(false);
    setStarting(false);
    startingRef.current = false;
    if (alsoExitFullscreen && isFullscreen) {
      void exitFullscreenMode();
    }
  };

  useEffect(() => () => {
    stopCamera();
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    if (audioContextRef.current) void audioContextRef.current.close();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const showFeedback = (next: Feedback) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(next);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), next.type === 'error' ? 1400 : 1150);
  };

  const playSuccessFeedback = (nama: string) => {
    try {
      const AudioContextConstructor = window.AudioContext;
      if (AudioContextConstructor) {
        audioContextRef.current = audioContextRef.current || new AudioContextConstructor();
        const context = audioContextRef.current;
        if (context.state === 'suspended') void context.resume();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(820, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1180, context.currentTime + 0.18);
        gain.gain.setValueAtTime(0.18, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(context.currentTime);
        oscillator.stop(context.currentTime + 0.18);
      }
    } catch (error) {
      console.warn('Suara konfirmasi presensi wajah tidak dapat diputar:', error);
    }

    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`${nama}, presensi berhasil`);
        utterance.lang = 'id-ID';
        utterance.rate = 1.15;
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.warn('Suara nama siswa tidak dapat diputar:', error);
    }
  };

  const detectFace = async () => {
    const generation = cameraGenerationRef.current;
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || !streamRef.current || !scanningRef.current) return;

    try {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const faces = await detectFacesWithFallback(video, landmarker);
        if (generation !== cameraGenerationRef.current || !scanningRef.current) return;
        const face = faces.length === 1 ? faces[0] : null;

        if (!face) {
          samplesRef.current = [];
          setMeshTelemetry(null);
          setFrameLocked(false);
          clearFaceMesh3dOverlay(meshCanvasRef.current);
          setStatus(
            faces.length > 1
              ? 'Pastikan hanya satu wajah terlihat di kamera.'
              : 'Wajah belum terdeteksi. Posisikan wajah menghadap kamera agar jaring 3D muncul.'
          );
        } else {
          const frame = evaluateFaceFrame(video, face);
          setMeshTelemetry(face.mesh3d ?? null);
          setFrameLocked(frame.fits);
          if (showMeshOverlayRef.current) {
            renderFaceMesh3dOverlay(meshCanvasRef.current, video, face.normalizedLandmarks, {
              mirrored: facingModeRef.current === 'user',
              aligned: frame.fits,
              analysis: face.mesh3d
            });
          }

          if (!frame.fits) {
            samplesRef.current = [];
            setStatus(frame.status);
          } else {
            const crop = createFaceRecognitionCrop(video, face);
            const quality = assessFaceCropQuality(crop);
            if (!quality.ok) {
              samplesRef.current = [];
              setFrameLocked(false);
              setStatus(quality.status || 'Perbaiki pencahayaan dan fokus wajah.');
            } else {
              const sample = await computeFace3dBiometricSample(
                crop,
                face,
                video.videoWidth,
                video.videoHeight
              );
              if (generation !== cameraGenerationRef.current || !scanningRef.current) return;
              const sampled = appendConsistentFace3dSample(
                samplesRef.current,
                sample,
                MAX_SAMPLE_DISTANCE,
                MAX_MESH3D_SAMPLE_DISTANCE
              );
              samplesRef.current = sampled.samples;

              if (samplesRef.current.length >= REQUIRED_FACE_SAMPLES && !matchingRef.current) {
                const now = Date.now();
                if (now - lastUnmatchedAtRef.current >= 700) {
                  matchingRef.current = true;
                  const averagedSample = averageFace3dBiometricSamples(
                    samplesRef.current.slice(0, REQUIRED_FACE_SAMPLES)
                  );
                  samplesRef.current = [];
                  if (
                    attendedFaceSamplesRef.current.some(
                      (attended) => hybridFace3dDistance(attended, averagedSample) <= MAX_SAMPLE_DISTANCE
                    )
                  ) {
                    setStatus('Siswa ini sudah diproses pada sesi kamera 3D ini.');
                    matchingRef.current = false;
                    return;
                  }
                  setStatus('Mencocokkan geometri 3D Face Mesh & menyimpan presensi...');
                  try {
                    const result = await onAttendance(
                      '',
                      'Hadir',
                      'Wajah',
                      'Presensi wajah 3D Mesh harian',
                      {
                        playSuccessSound: false,
                        playErrorSound: false,
                        faceDescriptor: averagedSample.descriptor,
                        faceMesh3d: averagedSample.mesh3d
                      }
                    );
                    if (generation !== cameraGenerationRef.current || !scanningRef.current) return;
                    if (!result?.success || !result.nomorQr) {
                      lastUnmatchedAtRef.current = Date.now();
                      showFeedback({
                        type: 'error',
                        message: result?.message || '3D Face Mesh belum cocok dengan data siswa.'
                      });
                      setStatus(
                        result?.message ||
                          '3D Face Mesh belum cocok. Hadapkan wajah lurus ke kamera dengan cahaya cukup.'
                      );
                    } else if (attendedStudentsRef.current.has(result.nomorQr)) {
                      attendedFaceSamplesRef.current.push(averagedSample);
                      setStatus(`${result.nama || 'Siswa'} sudah diproses pada sesi kamera ini.`);
                    } else if (result.success) {
                      attendedStudentsRef.current.add(result.nomorQr);
                      attendedFaceSamplesRef.current.push(averagedSample);
                      const nama = result.nama || 'Siswa';
                      if (result.duplicate) {
                        showFeedback({
                          type: 'duplicate',
                          nama,
                          message: 'Sudah presensi hari ini'
                        });
                        setStatus(`${nama} sudah presensi hari ini.`);
                      } else {
                        showFeedback({
                          type: 'success',
                          nama,
                          message: result.status || 'Hadir'
                        });
                        setStatus(`Presensi 3D Face Mesh ${nama} berhasil dicatat.`);
                        playSuccessFeedback(nama);
                      }
                    } else {
                      showFeedback({
                        type: 'error',
                        message: result?.message || 'Presensi gagal dicatat.'
                      });
                      setStatus(result?.message || 'Presensi gagal dicatat.');
                    }
                  } catch (error) {
                    const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
                    lastUnmatchedAtRef.current = Date.now();
                    showFeedback({ type: 'error', message: `Gagal memproses 3D Face Mesh: ${detail}` });
                    setStatus(`Gagal memproses 3D Face Mesh: ${detail}`);
                  } finally {
                    matchingRef.current = false;
                  }
                }
              } else {
                setStatus(
                  sampled.stable
                    ? `Jaring 3D stabil (${samplesRef.current.length}/${REQUIRED_FACE_SAMPLES}), memproses...`
                    : `Menstabilkan jaring 3D (${samplesRef.current.length}/${REQUIRED_FACE_SAMPLES})...`
                );
              }
            }
          }
        }
      }
    } catch (error) {
      if (generation !== cameraGenerationRef.current) return;
      const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
      showFeedback({ type: 'error', message: `Pemindaian 3D Face Mesh gagal: ${detail}` });
      setStatus(`Pemindaian 3D Face Mesh gagal: ${detail}`);
    } finally {
      if (generation === cameraGenerationRef.current && scanningRef.current) {
        scanTimerRef.current = setTimeout(() => void detectFace(), 85);
      }
    }
  };

  const startCamera = async (requestedFacingMode: 'user' | 'environment' = facingModeRef.current) => {
    if (startingRef.current || scanningRef.current) return;
    startingRef.current = true;
    setStarting(true);
    setFeedback(null);
    setStatus('Menyiapkan kamera dan engine 3D Face Mesh (478 titik)...');
    attendedStudentsRef.current.clear();
    attendedFaceSamplesRef.current = [];
    lastUnmatchedAtRef.current = 0;
    samplesRef.current = [];

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak mendukung akses kamera.');
      }
      const [landmarker] = await Promise.all([
        loadFaceMesh3dLandmarker(),
        loadFaceRecognitionModel()
      ]);
      landmarkerRef.current = landmarker;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: requestedFacingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error('Pratinjau kamera tidak tersedia.');
      video.srcObject = stream;
      await video.play();
      scanningRef.current = true;
      setStarting(false);
      setScanning(true);
      setStatus(
        `Kamera ${requestedFacingMode === 'user' ? 'depan' : 'belakang'} aktif • Pemetaan 3D Face Mesh siap.`
      );
      void detectFace();
    } catch (error) {
      stopCamera();
      const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
      showFeedback({ type: 'error', message: `Kamera tidak dapat dimulai: ${detail}` });
      setStatus(`Kamera tidak dapat dimulai: ${detail}`);
    } finally {
      startingRef.current = false;
      setStarting(false);
    }
  };

  const toggleCamera = () => {
    const nextFacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacingMode);
    facingModeRef.current = nextFacingMode;
    if (scanning) {
      stopCamera(false);
      void startCamera(nextFacingMode);
    }
  };

  const isBusyMatching = scanning && status.startsWith('Mencocokkan geometri 3D');

  return (
    <section className="surface-card space-y-4 rounded-3xl p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            <Box aria-hidden="true" className="h-3.5 w-3.5" />
            Biometrik Kraniofasial 3D
          </div>
          <h2 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
            Pemindai Wajah 3D Mesh
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Pemetaan 478 titik 3D &amp; kedalaman kontur Z berjalan kontinu tanpa jeda antar siswa.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleFullscreenMode}
          className="inline-flex items-center gap-2 rounded-full bg-cyan-400/12 px-3.5 py-2 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/30 transition hover:bg-cyan-400/22 hover:text-white"
        >
          <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Layar Penuh</span>
        </button>
      </header>

      {/* Container tunggal untuk Inline & Layar Penuh (HP / Laptop) agar stream video tidak pernah terputus */}
      <div
        ref={viewportContainerRef}
        className={
          isFullscreen
            ? 'fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between overflow-hidden bg-black'
            : 'relative min-h-[340px] overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-950 sm:min-h-[380px]'
        }
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-label="Pratinjau kamera presensi wajah 3D Mesh harian"
          className={`${
            isFullscreen ? 'absolute inset-0 h-full w-full' : 'h-full min-h-[340px] w-full sm:min-h-[380px]'
          } object-cover ${facingMode === 'user' ? '-scale-x-100' : ''} ${scanning ? '' : 'invisible'}`}
        />
        <canvas
          ref={meshCanvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            scanning && showMeshOverlay ? '' : 'invisible'
          }`}
        />

        {/* Panduan Reticle 3D Organik saat Kamera Aktif */}
        {scanning && !feedback && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
          >
            <div
              className={`relative aspect-[4/5] h-[64%] max-h-[420px] max-w-[340px] transition-all duration-300 ${
                frameLocked ? 'scale-[1.02]' : 'scale-100'
              }`}
            >
              <span
                className={`absolute top-0 left-0 h-8 w-8 rounded-tl-3xl border-t-2 border-l-2 transition-colors ${
                  frameLocked ? 'border-emerald-400' : 'border-cyan-300/55'
                }`}
              />
              <span
                className={`absolute top-0 right-0 h-8 w-8 rounded-tr-3xl border-t-2 border-r-2 transition-colors ${
                  frameLocked ? 'border-emerald-400' : 'border-cyan-300/55'
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 h-8 w-8 rounded-bl-3xl border-b-2 border-l-2 transition-colors ${
                  frameLocked ? 'border-emerald-400' : 'border-cyan-300/55'
                }`}
              />
              <span
                className={`absolute bottom-0 right-0 h-8 w-8 rounded-br-3xl border-b-2 border-r-2 transition-colors ${
                  frameLocked ? 'border-emerald-400' : 'border-cyan-300/55'
                }`}
              />
            </div>
          </div>
        )}

        {/* Top HUD Bar (muncul baik mode normal maupun Layar Penuh HP/Laptop) */}
        <div
          className={`relative z-20 flex items-center justify-between gap-2 ${
            isFullscreen
              ? 'safe-top safe-x bg-gradient-to-b from-black/80 via-black/35 to-transparent pb-6'
              : 'pointer-events-none absolute top-3 right-3 left-3'
          }`}
        >
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                !scanning
                  ? 'bg-slate-500'
                  : meshTelemetry?.is3dSurfaceValid
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : 'bg-cyan-400'
              }`}
            />
            <span>478 Titik 3D</span>
            {meshTelemetry && scanning && (
              <span className="font-mono text-slate-300">
                · Y:{meshTelemetry.pose.yawDeg}° P:{meshTelemetry.pose.pitchDeg}° · Z:{meshTelemetry.depthRelief}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleFullscreenMode}
            aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Buka mode layar penuh'}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15"
          >
            {isFullscreen ? (
              <>
                <Minimize2 aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                <span>Tutup Layar Penuh</span>
              </>
            ) : (
              <Maximize2 aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />
            )}
          </button>
        </div>

        {/* Placeholder saat Kamera Belum Aktif */}
        {!scanning && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/92 p-6 text-center">
            <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400/20 via-sky-500/15 to-indigo-500/20 text-cyan-300 ring-1 ring-cyan-300/30">
              <ScanFace aria-hidden="true" className="h-8 w-8" />
            </div>
            <p className="text-base font-bold text-white">Studio Pindai 3D Face Mesh Siap</p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
              Gunakan tampilan standar atau mode <strong className="text-cyan-200">Layar Penuh</strong> untuk pengalaman pemindaian optimal di smartphone maupun laptop.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void startCamera()}
                disabled={starting}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_10px_28px_rgba(34,211,238,0.3)] transition hover:brightness-110 disabled:opacity-50 sm:text-sm"
              >
                <Camera aria-hidden="true" className="h-4 w-4" />
                <span>Mulai Pindai 3D</span>
              </button>
              {!isFullscreen && (
                <button
                  type="button"
                  onClick={() => void enterFullscreenMode()}
                  disabled={starting}
                  className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-slate-100 ring-1 ring-inset ring-white/15 transition hover:bg-white/[0.12] sm:text-sm"
                >
                  <Maximize2 aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                  <span>Buka Layar Penuh</span>
                </button>
              )}
            </div>
          </div>
        )}

        {(starting || isBusyMatching) && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px]">
            <span className="flex items-center gap-2.5 rounded-full border border-white/15 bg-slate-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-xl">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-cyan-300" />
              {starting ? 'Menyiapkan 3D Face Mesh...' : 'Mencocokkan 3D Face Mesh...'}
            </span>
          </div>
        )}

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-6 text-center backdrop-blur-sm"
            aria-live="polite"
          >
            <div className="animate-scan-pop flex flex-col items-center">
              {feedback.type === 'success' ? (
                <CheckCircle2 aria-hidden="true" className="mb-3 h-16 w-16 text-emerald-400" />
              ) : feedback.type === 'duplicate' ? (
                <AlertTriangle aria-hidden="true" className="mb-3 h-16 w-16 text-amber-400" />
              ) : (
                <XCircle aria-hidden="true" className="mb-3 h-16 w-16 text-rose-400" />
              )}
              <p className="text-xl font-black text-white sm:text-2xl">
                {feedback.type === 'success'
                  ? feedback.nama
                  : feedback.type === 'duplicate'
                    ? `Hebat, ${feedback.nama}!`
                    : 'Belum berhasil'}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-200">{feedback.message}</p>
            </div>
          </div>
        )}

        {/* Floating Bottom Control Dock khusus Mode Layar Penuh (Smartphone & Laptop) */}
        {isFullscreen && (
          <div className="safe-bottom safe-x relative z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-8">
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
              <p
                role="status"
                className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-2.5 text-center text-xs font-semibold text-slate-100 backdrop-blur-md sm:text-sm"
              >
                {status}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMeshOverlay((prev) => !prev)}
                  aria-pressed={showMeshOverlay}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  {showMeshOverlay ? (
                    <Eye aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                  ) : (
                    <EyeOff aria-hidden="true" className="h-4 w-4 text-slate-300" />
                  )}
                  <span>Mesh 3D</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCamera}
                  disabled={starting}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-50"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  <span>Kamera {facingMode === 'user' ? 'Depan' : 'Belakang'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => (scanning ? stopCamera(false) : void startCamera())}
                  disabled={starting}
                  className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold transition disabled:opacity-50 ${
                    scanning
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                  }`}
                >
                  {scanning ? (
                    <>
                      <Square aria-hidden="true" className="h-4 w-4" />
                      <span>Jeda Kamera</span>
                    </>
                  ) : (
                    <>
                      <Camera aria-hidden="true" className="h-4 w-4" />
                      <span>Mulai Kamera</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Kontrol Bawah Mode Inline Standar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="text-xs leading-relaxed font-medium text-slate-300">
          {status}
          <span className="mt-0.5 block text-[11px] text-slate-500">
            Lensa: {facingMode === 'user' ? 'depan (cermin)' : 'belakang'} · Jaring 3D:{' '}
            {showMeshOverlay ? 'aktif' : 'tersembunyi'}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMeshOverlay((prev) => !prev)}
            aria-pressed={showMeshOverlay}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1]"
          >
            {showMeshOverlay ? (
              <Eye aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />
            ) : (
              <EyeOff aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>Mesh 3D</span>
          </button>

          <button
            type="button"
            onClick={toggleCamera}
            disabled={starting}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1] disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Ganti Lensa</span>
          </button>

          <button
            type="button"
            onClick={() => (scanning ? stopCamera(false) : void startCamera())}
            disabled={starting}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
              scanning
                ? 'bg-rose-500/20 text-rose-200 ring-1 ring-inset ring-rose-400/35 hover:bg-rose-500/30'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-[0_8px_22px_rgba(34,211,238,0.25)] hover:brightness-110'
            }`}
          >
            {starting ? (
              <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
            ) : scanning ? (
              <Square aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <Camera aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            <span>
              {starting ? 'Menyiapkan...' : scanning ? 'Hentikan Kamera' : 'Mulai Pindai 3D'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
