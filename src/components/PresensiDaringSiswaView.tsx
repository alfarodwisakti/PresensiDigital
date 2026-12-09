import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Check,
  CircleAlert,
  GraduationCap,
  Loader2,
  Maximize2,
  Minimize2,
  ScanFace,
  Square
} from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { getOnlineAttendanceSession, submitOnlineAttendance, verifyOnlineAttendance } from '../services/api';
import type { OnlineAttendanceSession } from '../services/api';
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

const VERIFICATION_REQUIRED_SAMPLES = 3;
const VERIFICATION_MAX_SAMPLE_DISTANCE = 0.30;
const VERIFICATION_MAX_MESH3D_DISTANCE = 0.46;

interface PresensiDaringSiswaViewProps {
  token: string;
}

export const PresensiDaringSiswaView: React.FC<PresensiDaringSiswaViewProps> = ({ token }) => {
  const [session, setSession] = useState<OnlineAttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [welcomeAcknowledged, setWelcomeAcknowledged] = useState(false);
  const [cameraRestartKey, setCameraRestartKey] = useState(0);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);
  const [submission, setSubmission] = useState<{ message: string; error: boolean } | null>(null);
  const [completed, setCompleted] = useState(false);
  const [verifiedAttendance, setVerifiedAttendance] = useState<{
    descriptor: number[];
    mesh3d?: number[];
    nama: string;
  } | null>(null);

  const scannerContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const samplesRef = useRef<Face3dBiometricSample[]>([]);
  const scanningRef = useRef(false);
  const attendanceRequestRef = useRef(false);
  const cameraStartRequestRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const loadSession = async () => {
      try {
        const response = await getOnlineAttendanceSession(token);
        if (!mounted) return;
        if (response.success && response.attendanceSession?.active) {
          setSession(response.attendanceSession);
        } else {
          setError(response.message || 'Tautan sesi tidak valid atau sudah kedaluwarsa.');
        }
      } catch {
        if (mounted) setError('Tidak dapat memeriksa tautan sesi. Periksa koneksi internet lalu coba lagi.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void loadSession();
    return () => {
      mounted = false;
    };
  }, [token]);

  useEffect(() => {
    const handleFsChange = () => {
      const active = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (!active) {
        setIsFullscreen(false);
      } else if (active === scannerContainerRef.current) {
        setIsFullscreen(true);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void exitFullscreen();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  const enterFullscreen = async () => {
    setIsFullscreen(true);
    const el = scannerContainerRef.current as any;
    try {
      if (el?.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el?.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Fallback CSS fixed 100dvh aktif untuk iOS Safari
    }
  };

  const exitFullscreen = async () => {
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

  useEffect(() => () => {
    scanningRef.current = false;
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    clearFaceMesh3dOverlay(meshCanvasRef.current);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    if (audioContextRef.current) void audioContextRef.current.close();
  }, []);

  const playFeedbackSound = (matched: boolean) => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;
    if (audioContext.state === 'suspended') {
      void audioContext.resume().catch((audioError: unknown) => {
        console.warn('Suara konfirmasi presensi tidak dapat diputar:', audioError);
      });
    }

    const frequencies = matched ? [880, 1174] : [330, 220];
    frequencies.forEach((frequency, index) => {
      const startAt = audioContext.currentTime + index * 0.18;
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      oscillator.frequency.setValueAtTime(frequency, startAt);
      volume.gain.setValueAtTime(0.0001, startAt);
      volume.gain.exponentialRampToValueAtTime(0.12, startAt + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.15);
      oscillator.connect(volume);
      volume.connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.16);
    });
  };

  const stopCamera = () => {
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
    samplesRef.current = [];
    setIsScanning(false);
    setCameraStarting(false);
  };

  const verifyAttendance = async (sample: Face3dBiometricSample) => {
    if (attendanceRequestRef.current) return;
    attendanceRequestRef.current = true;
    stopCamera();
    if (isFullscreen) void exitFullscreen();
    setSubmitting(true);
    setScanStatus('Mencocokkan geometri 3D Face Mesh dengan data terdaftar di server...');
    setSubmission(null);
    try {
      const response = await verifyOnlineAttendance(token, sample.descriptor, sample.mesh3d);
      if (!response.success) {
        setSubmission({ message: response.message || 'Wajah tidak dapat diverifikasi. Coba lagi.', error: true });
        playFeedbackSound(false);
        return;
      }
      setVerifiedAttendance({
        descriptor: sample.descriptor,
        mesh3d: sample.mesh3d,
        nama: response.nama || 'Siswa'
      });
      playFeedbackSound(true);
    } catch {
      setSubmission({ message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.', error: true });
      playFeedbackSound(false);
    } finally {
      attendanceRequestRef.current = false;
      setSubmitting(false);
    }
  };

  const confirmAttendance = async () => {
    if (!verifiedAttendance || attendanceRequestRef.current) return;
    attendanceRequestRef.current = true;
    setSubmitting(true);
    setSubmission(null);
    try {
      const response = await submitOnlineAttendance(
        token,
        verifiedAttendance.descriptor,
        verifiedAttendance.mesh3d
      );
      if (!response.success) {
        setSubmission({ message: response.message || 'Presensi tidak dapat disimpan. Coba lagi.', error: true });
        playFeedbackSound(false);
        return;
      }
      setCompleted(true);
      setSubmission({
        message: response.duplicate
          ? response.message || 'Presensi siswa ini sudah tercatat hari ini.'
          : `Presensi ${response.nama || verifiedAttendance.nama} berhasil disimpan dengan status ${response.status || 'Hadir'}.`,
        error: false
      });
      setVerifiedAttendance(null);
      playFeedbackSound(true);
    } catch {
      setSubmission({ message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.', error: true });
      playFeedbackSound(false);
    } finally {
      attendanceRequestRef.current = false;
      setSubmitting(false);
    }
  };

  const detectFace = async () => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || !streamRef.current || !scanningRef.current) return;

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      try {
        const faces = await detectFacesWithFallback(video, landmarker);
        const faceCount = faces.length;
        const faceBox = faceCount === 1 ? faces[0] : null;

        if (!faceBox) {
          samplesRef.current = [];
          setMeshTelemetry(null);
          clearFaceMesh3dOverlay(meshCanvasRef.current);
          setScanStatus(
            faceCount > 1
              ? 'Terdeteksi lebih dari satu wajah. Pastikan hanya satu wajah terlihat.'
              : 'Wajah belum terdeteksi. Posisikan wajah di tengah kamera 3D.'
          );
        } else {
          const frame = evaluateFaceFrame(video, faceBox);
          setMeshTelemetry(faceBox.mesh3d ?? null);
          renderFaceMesh3dOverlay(meshCanvasRef.current, video, faceBox.normalizedLandmarks, {
            mirrored: true,
            aligned: frame.fits,
            analysis: faceBox.mesh3d
          });

          if (!frame.fits) {
            samplesRef.current = [];
            setScanStatus(frame.status);
          } else {
            const crop = createFaceRecognitionCrop(video, faceBox);
            const quality = assessFaceCropQuality(crop);
            if (!quality.ok) {
              setScanStatus(quality.status || 'Perbaiki pencahayaan dan tahan posisi wajah.');
            } else {
              const sample = await computeFace3dBiometricSample(
                crop,
                faceBox,
                video.videoWidth,
                video.videoHeight
              );
              if (!scanningRef.current) return;

              const updated = appendConsistentFace3dSample(
                samplesRef.current,
                sample,
                VERIFICATION_MAX_SAMPLE_DISTANCE,
                VERIFICATION_MAX_MESH3D_DISTANCE
              );
              samplesRef.current = updated.samples;

              if (samplesRef.current.length >= VERIFICATION_REQUIRED_SAMPLES) {
                const averagedSample = averageFace3dBiometricSamples(
                  samplesRef.current.slice(0, VERIFICATION_REQUIRED_SAMPLES)
                );
                setScanStatus('Wajah tertangkap. Memverifikasi topologi 3D Face Mesh...');
                await verifyAttendance(averagedSample);
                return;
              }
              setScanStatus(
                updated.stable
                  ? `Diam sebentar, memetakan 3D Face Mesh (${samplesRef.current.length}/${VERIFICATION_REQUIRED_SAMPLES})...`
                  : `Tahan posisi wajah tetap stabil (${samplesRef.current.length}/${VERIFICATION_REQUIRED_SAMPLES})...`
              );
            }
          }
        }
      } catch (scanError) {
        stopCamera();
        if (isFullscreen) void exitFullscreen();
        const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
        setSubmission({ message: `Pemindaian 3D Face Mesh gagal: ${detail}`, error: true });
        return;
      }
    }
    if (scanningRef.current) {
      scanTimerRef.current = setTimeout(() => void detectFace(), 150);
    }
  };

  const startFaceScan = async () => {
    if (!session || cameraStartRequestRef.current || streamRef.current || isScanning || submitting) return;

    cameraStartRequestRef.current = true;
    setCameraStarting(true);
    setSubmission(null);
    setScanStatus('Menyiapkan kamera dan model 3D Face Mesh...');
    samplesRef.current = [];
    try {
      if (typeof window.AudioContext !== 'undefined') {
        try {
          audioContextRef.current = audioContextRef.current || new window.AudioContext();
          await audioContextRef.current.resume();
        } catch (audioError) {
          console.warn('Audio konfirmasi presensi tidak dapat diaktifkan:', audioError);
        }
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak mendukung akses kamera.');
      }

      const [landmarker] = await Promise.all([
        loadFaceMesh3dLandmarker(),
        loadFaceRecognitionModel()
      ]);
      landmarkerRef.current = landmarker;

      const video = videoRef.current;
      if (!video) throw new Error('Tampilan kamera tidak tersedia.');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      scanningRef.current = true;
      setCameraStarting(false);
      setIsScanning(true);
      setScanStatus('Posisikan wajah di tengah kamera untuk pemetaan 3D.');
      void detectFace();
    } catch (scanError) {
      stopCamera();
      const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
      setSubmission({ message: `Pemindaian 3D Face Mesh tidak dapat dimulai: ${detail}`, error: true });
    } finally {
      cameraStartRequestRef.current = false;
    }
  };

  const showResultDialog = Boolean(submission?.error || verifiedAttendance || completed);
  const cameraViewActive = Boolean(session) && welcomeAcknowledged && !showResultDialog;
  const attendanceDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  }).format(new Date());
  const sessionDeadline = session
    ? new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta'
      }).format(new Date(session.expiresAt))
    : '';

  useEffect(() => {
    if (session && welcomeAcknowledged && !showResultDialog) void startFaceScan();
  }, [session, welcomeAcknowledged, cameraRestartKey, showResultDialog]);

  const isLockedState =
    scanStatus.startsWith('Wajah tertangkap') ||
    scanStatus.startsWith('Diam sebentar') ||
    scanStatus.startsWith('Jaring 3D wajah terkunci');

  const mobileScanMessage = submitting
    ? 'Memeriksa kecocokan 3D Face Mesh...'
    : scanStatus.startsWith('Terdeteksi lebih dari satu')
      ? 'Pastikan hanya satu wajah terlihat'
      : scanStatus.startsWith('Wajah belum terdeteksi')
        ? 'Pastikan wajahmu terlihat jelas'
        : scanStatus.startsWith('Jaring 3D wajah terkunci')
          ? 'Jaring 3D terkunci, tahan posisi...'
          : scanStatus || 'Posisikan wajahmu dalam kamera';

  return (
    <main
      className={`digital-app-shell flex min-h-[100dvh] items-center justify-center px-4 py-8 text-slate-100 ${
        submission?.error ? 'bg-rose-950' : ''
      }`}
    >
      <div className="digital-grid" />
      <section className="surface-card relative z-10 w-full max-w-lg space-y-5 rounded-3xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-400/25 to-indigo-500/25 text-cyan-300 ring-1 ring-cyan-300/30">
              <GraduationCap aria-hidden="true" className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white sm:text-xl">Presensi Daring • 3D Mesh</h1>
              <p className="text-xs text-slate-400">Kelas {session?.kelas || '8.G'} · SMPN 18 Padang</p>
            </div>
          </div>

          {cameraViewActive && (
            <button
              type="button"
              onClick={() => void (isFullscreen ? exitFullscreen() : enterFullscreen())}
              className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 px-3.5 py-2 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/30 transition hover:bg-cyan-400/25"
            >
              <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Layar Penuh</span>
            </button>
          )}
        </div>

        {loading ? (
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-cyan-300" /> Memeriksa tautan sesi...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-2xl border border-rose-300/30 bg-rose-950/50 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : session ? (
          <>
            <p className="text-xs text-slate-400">
              Sesi kelas <strong className="text-slate-200">{session.kelas}</strong> aktif sampai{' '}
              {new Date(session.expiresAt).toLocaleString('id-ID')}.
            </p>

            {cameraViewActive && (
              <div className="space-y-4">
                {/* Container Tunggal Kamera Daring (Lingkaran Standar <-> Layar Penuh Smartphone & Laptop) */}
                <div
                  ref={scannerContainerRef}
                  className={
                    isFullscreen
                      ? 'fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between overflow-hidden bg-black'
                      : `relative mx-auto aspect-square w-[min(74vw,320px)] overflow-hidden rounded-full bg-slate-950 ring-4 shadow-xl transition-all ${
                          isLockedState
                            ? 'ring-emerald-400 shadow-emerald-950/50'
                            : 'ring-cyan-400/70 shadow-cyan-950/40'
                        }`
                  }
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    aria-label="Pratinjau kamera untuk pencocokan 3D Face Mesh"
                    className={`${
                      isFullscreen
                        ? 'absolute inset-0 h-full w-full object-cover'
                        : 'h-full w-full rounded-full object-cover'
                    } -scale-x-100 ${isScanning ? '' : 'invisible'}`}
                  />
                  <canvas
                    ref={meshCanvasRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 h-full w-full ${
                      isFullscreen ? '' : 'rounded-full'
                    } ${isScanning ? '' : 'invisible'}`}
                  />

                  {isFullscreen && (
                    <div className="safe-top safe-x relative z-20 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent pb-6">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
                        <Box aria-hidden="true" className="h-3.5 w-3.5 text-cyan-400" />
                        3D Mesh • 478 Titik
                        {meshTelemetry && (
                          <span className="font-mono text-slate-300">
                            · Y:{meshTelemetry.pose.yawDeg}° · Z:{meshTelemetry.depthRelief}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => void exitFullscreen()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/15"
                      >
                        <Minimize2 aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                        <span>Tutup Layar Penuh</span>
                      </button>
                    </div>
                  )}

                  {(cameraStarting || submitting) && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/50">
                      <p className="flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-sm text-white">
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-cyan-300" />
                        {submitting ? 'Memeriksa 3D Face Mesh...' : 'Membuka kamera...'}
                      </p>
                    </div>
                  )}

                  {isFullscreen && (
                    <div className="safe-bottom safe-x relative z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-8">
                      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                        <p
                          role="status"
                          className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-center text-sm font-semibold text-white backdrop-blur-md"
                        >
                          {scanStatus || mobileScanMessage}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-950/50 px-2.5 py-1 text-cyan-200">
                    <Box aria-hidden="true" className="h-3.5 w-3.5 text-cyan-400" />
                    3D Face Mesh • 478 Titik
                  </span>
                  {meshTelemetry && (
                    <span className="rounded-full border border-white/10 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                      Yaw {meshTelemetry.pose.yawDeg}° · Depth {meshTelemetry.depthRelief}
                    </span>
                  )}
                </div>

                {scanStatus && (
                  <p
                    role="status"
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/65 px-4 py-3.5 text-sm font-medium text-slate-100"
                  >
                    {isLockedState ? (
                      <ScanFace aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <CircleAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-cyan-300" />
                    )}
                    <span className="hidden sm:inline">{scanStatus}</span>
                    <span className="sm:hidden">{mobileScanMessage}</span>
                  </p>
                )}

                {!cameraStarting && !submitting && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => (isScanning ? stopCamera() : void startFaceScan())}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.1]"
                    >
                      <Square aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{isScanning ? 'Jeda kamera' : 'Aktifkan kamera'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void enterFullscreen()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400/12 px-3.5 py-2 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25 hover:bg-cyan-400/20"
                    >
                      <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Mode Layar Penuh</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        ) : null}
      </section>

      {session && !welcomeAcknowledged && !showResultDialog && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 px-4 py-8 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-welcome-title"
            className="surface-card w-full max-w-md space-y-5 rounded-3xl p-6 text-slate-100 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-400/25 to-indigo-500/25 text-cyan-300 ring-1 ring-cyan-300/30">
                <GraduationCap aria-hidden="true" className="h-7 w-7" />
              </div>
              <div>
                <h2 id="attendance-welcome-title" className="text-xl font-extrabold text-white">
                  Selamat datang!
                </h2>
                <p className="text-sm text-slate-400">Presensi 3D Mesh Kelas {session.kelas}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Posisikan wajah di tengah kamera (tersedia mode <strong className="text-cyan-200">Layar Penuh</strong> untuk HP &amp; laptop) saat sistem memetakan jaring <strong>3D Face Mesh (478 titik)</strong>. Foto tidak pernah dikirim atau disimpan.
            </p>
            <div className="surface-subcard space-y-3 rounded-2xl p-4">
              <p className="text-sm text-slate-300">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Hari/tanggal presensi
                </span>
                <strong className="mt-1 block text-base capitalize text-white">{attendanceDate}</strong>
              </p>
              <p className="text-sm text-slate-300">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Batas sesi
                </span>
                <strong className="mt-1 block text-base capitalize text-white">{sessionDeadline} WIB</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWelcomeAcknowledged(true)}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_12px_28px_rgba(34,211,238,0.28)] transition hover:brightness-110"
            >
              Mulai Pindai 3D Face Mesh
            </button>
          </section>
        </div>
      )}

      {showResultDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 px-4 py-8 backdrop-blur-sm" role="presentation">
          {submission?.error ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-error-title"
              className="w-full max-w-md space-y-4 rounded-3xl border border-rose-400/35 bg-rose-950/95 p-6 text-center shadow-2xl"
            >
              <CircleAlert aria-hidden="true" className="mx-auto h-14 w-14 text-rose-300" />
              <h2 id="attendance-error-title" className="text-2xl font-extrabold text-rose-100">
                {submission.message.includes('Wajah tidak cocok')
                  ? '3D Face Mesh tidak cocok'
                  : verifiedAttendance
                    ? 'Presensi belum tersimpan'
                    : 'Verifikasi gagal'}
              </h2>
              <p className="text-sm text-rose-100/90">{submission.message}</p>
              <button
                type="button"
                onClick={() => {
                  if (verifiedAttendance) {
                    setSubmission(null);
                    void confirmAttendance();
                  } else {
                    setSubmission(null);
                    setCameraRestartKey((key) => key + 1);
                  }
                }}
                disabled={submitting}
                className="w-full rounded-xl bg-rose-200 px-4 py-3 font-bold text-rose-950 hover:bg-white disabled:opacity-50"
              >
                {verifiedAttendance ? 'Coba simpan lagi' : 'Coba lagi'}
              </button>
            </section>
          ) : verifiedAttendance ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-match-title"
              className="w-full max-w-md space-y-4 rounded-3xl border border-emerald-400/35 bg-emerald-950/95 p-6 text-center shadow-2xl"
            >
              <Check aria-hidden="true" className="mx-auto h-14 w-14 text-emerald-300" />
              <h2 id="attendance-match-title" className="text-2xl font-extrabold text-emerald-100">
                3D Face Mesh cocok
              </h2>
              <p className="text-sm text-emerald-100/90">
                Topologi 3D wajah cocok dengan siswa <strong>{verifiedAttendance.nama}</strong>. Pastikan nama sudah benar, lalu konfirmasi presensi.
              </p>
              <button
                type="button"
                onClick={() => void confirmAttendance()}
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-300 px-4 py-3 font-bold text-emerald-950 hover:bg-white disabled:opacity-50"
              >
                {submitting && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {submitting ? 'Menyimpan presensi...' : 'Konfirmasi & simpan presensi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifiedAttendance(null);
                  setSubmission(null);
                  setCameraRestartKey((key) => key + 1);
                }}
                disabled={submitting}
                className="w-full rounded-xl border border-emerald-200/40 px-4 py-2.5 text-sm font-semibold text-emerald-100 hover:bg-emerald-900 disabled:opacity-50"
              >
                Pindai ulang
              </button>
            </section>
          ) : completed && submission ? (
            <section
              role="status"
              aria-labelledby="attendance-saved-title"
              className="w-full max-w-md space-y-4 rounded-3xl border border-emerald-400/35 bg-emerald-950/95 p-6 text-center shadow-2xl"
            >
              <Check aria-hidden="true" className="mx-auto h-14 w-14 text-emerald-300" />
              <h2 id="attendance-saved-title" className="text-2xl font-extrabold text-emerald-100">
                Presensi berhasil
              </h2>
              <p className="text-sm text-emerald-100/90">{submission.message}</p>
              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setSubmission(null);
                  setCameraRestartKey((key) => key + 1);
                }}
                className="w-full rounded-xl bg-emerald-300 px-4 py-3 font-bold text-emerald-950 hover:bg-white"
              >
                Selesai
              </button>
            </section>
          ) : null}
        </div>
      )}
    </main>
  );
};
