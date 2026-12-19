import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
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
import {
  getOnlineAttendanceSession,
  submitOnlineAttendance,
  verifyOnlineAttendance
} from '../services/api';
import type { OnlineAttendanceSession } from '../services/api';
import {
  appendConsistentFace3dSample,
  averageFace3dBiometricSamples,
  extractAlignedFace3dSampleOptimized,
  isFaceRecognitionModelReady,
  loadFaceRecognitionModel,
  type Face3dBiometricSample
} from '../services/faceRecognition';
import {
  detectFacesWithFallback,
  evaluateFaceFrame,
  openCrispCameraStream,
  releaseFaceDetectionBuffers,
  selectPrimaryFace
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
import {
  prefetchVoiceAnnouncement,
  speakAttendanceDuplicate,
  speakAttendanceSuccess,
  stopVoiceAnnouncement
} from '../services/voiceService';

const VERIFICATION_REQUIRED_SAMPLES = 1;
const VERIFICATION_MAX_SAMPLE_DISTANCE = 0.30;
const VERIFICATION_MAX_MESH3D_DISTANCE = 0.52;
const MAX_TIMEOUT_DELAY_MS = 2_147_000_000;

function scheduleAt(timestamp: number, callback: () => void): () => void {
  let timer: number | undefined;
  const checkTime = () => {
    const remaining = timestamp - Date.now();
    if (remaining > 0) {
      timer = window.setTimeout(checkTime, Math.min(remaining, MAX_TIMEOUT_DELAY_MS));
    } else {
      callback();
    }
  };
  timer = window.setTimeout(checkTime, Math.min(Math.max(0, timestamp - Date.now()), MAX_TIMEOUT_DELAY_MS));
  return () => {
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

interface PresensiDaringSiswaViewProps {
  token: string;
  onBackToLogin?: () => void;
}

export const PresensiDaringSiswaView: React.FC<PresensiDaringSiswaViewProps> = ({ token, onBackToLogin }) => {
  const [session, setSession] = useState<OnlineAttendanceSession | null>(null);
  const [sessionNow, setSessionNow] = useState(Date.now());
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
  const loopHandleRef = useRef<AdaptiveCameraLoopHandle | null>(null);
  const samplesRef = useRef<Face3dBiometricSample[]>([]);
  const scanningRef = useRef(false);
  const attendanceRequestRef = useRef(false);
  const unmatchedCooldownUntilRef = useRef(0);
  const cameraStartRequestRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const loadSession = async () => {
      try {
        const response = await getOnlineAttendanceSession(token);
        if (!mounted) return;
        if (response.success && response.attendanceSession?.active) {
          setSession({
            ...response.attendanceSession,
            attendanceMode:
              response.attendanceSession.attendanceMode ||
              (response.attendanceSession.mapel ? 'perMapel' : 'harian')
          });
          setSessionNow(Date.now());
        } else {
          setError(response.message || 'Tautan sesi tidak valid atau sudah kedaluwarsa.');
        }
      } catch {
        if (mounted)
          setError('Tidak dapat memeriksa tautan sesi. Periksa koneksi internet lalu coba lagi.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void loadSession();
    void loadFaceMesh3dLandmarker().catch(() => undefined);
    void loadFaceRecognitionModel().catch(() => undefined);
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
      } else if (
        (document as any).webkitFullscreenElement &&
        (document as any).webkitExitFullscreen
      ) {
        await (document as any).webkitExitFullscreen();
      }
    } catch {
      // Abaikan
    }
  };

  useEffect(() => {
    const warmupTimer = window.setTimeout(() => {
      void loadFaceMesh3dLandmarker().catch(() => undefined);
      void loadFaceRecognitionModel().catch(() => undefined);
    }, 300);
    return () => {
      window.clearTimeout(warmupTimer);
      scanningRef.current = false;
      if (loopHandleRef.current) {
        loopHandleRef.current.stop();
        loopHandleRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      releaseFaceDetectionBuffers();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
      if (audioContextRef.current) void audioContextRef.current.close();
      stopVoiceAnnouncement();
    };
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

  const stopCamera = useCallback(() => {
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
    setMeshTelemetry(null);
    samplesRef.current = [];
    setIsScanning(false);
    setCameraStarting(false);
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    let cancelStartTimer: (() => void) | undefined;
    if (!session.available) {
      cancelStartTimer = scheduleAt(
        Math.max(session.startsAt + 1000, Date.now() + 5000),
        () => {
          void getOnlineAttendanceSession(token)
            .then((response) => {
              if (!active) return;
              if (response.success && response.attendanceSession?.active) {
                setSession({
                  ...response.attendanceSession,
                  attendanceMode:
                    response.attendanceSession.attendanceMode ||
                    (response.attendanceSession.mapel ? 'perMapel' : 'harian')
                });
                setSessionNow(Date.now());
              } else {
                setError(response.message || 'Sesi presensi tidak dapat dibuka.');
              }
            })
            .catch(() => {
              if (active) setError('Tidak dapat memeriksa jadwal sesi. Muat ulang halaman.');
            });
        }
      );
    }
    const cancelEndTimer = scheduleAt(session.expiresAt, () => {
      if (!active) return;
      stopCamera();
      setVerifiedAttendance(null);
      setCompleted(false);
      setSubmission(null);
      setSession(null);
      setError('Tenggat waktu presensi daring telah berakhir.');
      setSessionNow(Date.now());
    });
    return () => {
      active = false;
      cancelStartTimer?.();
      cancelEndTimer();
    };
  }, [session, stopCamera, token]);

  const isHardSessionError = (message: string): boolean => {
    const lower = message.toLowerCase();
    return (
      lower.includes('tenggat') ||
      lower.includes('berakhir') ||
      lower.includes('ditutup') ||
      lower.includes('kedaluwarsa') ||
      lower.includes('tidak aktif') ||
      lower.includes('tautan sesi') ||
      lower.includes('belum dibuka')
    );
  };

  const verifyAttendance = async (sample: Face3dBiometricSample) => {
    if (attendanceRequestRef.current) return;
    attendanceRequestRef.current = true;
    setSubmitting(true);
    setScanStatus('Memeriksa kecocokan 3D Face Mesh...');
    try {
      const response = await verifyOnlineAttendance(token, sample.descriptor, sample.mesh3d);
      if (!response.success) {
        const msg = response.message || '';
        if (isHardSessionError(msg)) {
          stopCamera();
          if (isFullscreen) void exitFullscreen();
          setSubmission({
            message: msg,
            error: true
          });
          playFeedbackSound(false);
          return;
        }
        // Wajah belum cocok: jangan hentikan kamera dan jangan tampilkan popup error — lanjut memindai diam-diam
        samplesRef.current = [];
        unmatchedCooldownUntilRef.current = Date.now() + 600;
        setScanStatus('Posisikan wajah di tengah kamera untuk pemetaan 3D.');
        return;
      }
      stopCamera();
      if (isFullscreen) void exitFullscreen();
      setVerifiedAttendance({
        descriptor: sample.descriptor,
        mesh3d: sample.mesh3d,
        nama: response.nama || 'Siswa'
      });
      playFeedbackSound(true);
    } catch {
      // Gangguan jaringan sesaat saat memindai: lanjutkan pemindaian tanpa popup error yang mengganggu
      samplesRef.current = [];
      unmatchedCooldownUntilRef.current = Date.now() + 1000;
      setScanStatus('Posisikan wajah di tengah kamera untuk pemetaan 3D.');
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
        setSubmission({
          message: response.message || 'Presensi tidak dapat disimpan. Coba lagi.',
          error: true
        });
        playFeedbackSound(false);
        return;
      }
      const confirmedName = response.nama || verifiedAttendance.nama;
      setCompleted(true);
      setSubmission({
        message: response.duplicate
          ? response.message || 'Presensi siswa ini sudah tercatat hari ini.'
          : `Presensi ${confirmedName} berhasil disimpan dengan status ${response.status || 'Hadir'}.`,
        error: false
      });
      setVerifiedAttendance(null);
      playFeedbackSound(true);
      if (response.duplicate) {
        void speakAttendanceDuplicate(confirmedName);
      } else {
        void speakAttendanceSuccess(confirmedName);
      }
    } catch {
      setSubmission({
        message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.',
        error: true
      });
      playFeedbackSound(false);
    } finally {
      attendanceRequestRef.current = false;
      setSubmitting(false);
    }
  };

  const processOnlineFrame = async (): Promise<CameraActivityHint> => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || !streamRef.current || !scanningRef.current) return 'idle';

    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      return 'tracking';
    }

    try {
      const faces = await detectFacesWithFallback(video, landmarker);
      logFaceWebMlPerfSummary('PresensiDaring');
      const faceBox = selectPrimaryFace(faces);

      if (!faceBox) {
        samplesRef.current = [];
        setMeshTelemetry(null);
        clearFaceMesh3dOverlay(meshCanvasRef.current);
        setScanStatus('Wajah belum terdeteksi. Posisikan wajah di tengah kamera 3D.');
        return 'idle';
      }

      const frame = evaluateFaceFrame(video, faceBox);
      setMeshTelemetry(faceBox.mesh3d ?? null);
      renderFaceMesh3dOverlay(meshCanvasRef.current, video, faceBox.normalizedLandmarks, {
        mirrored: true,
        aligned: frame.fits,
        analysis: faceBox.mesh3d,
        fallbackBox: faceBox
      });

      if (!frame.fits) {
        samplesRef.current = [];
        setScanStatus(frame.status);
        return 'tracking';
      }

      if (attendanceRequestRef.current || Date.now() < unmatchedCooldownUntilRef.current) {
        return 'tracking';
      }

      if (!isFaceRecognitionModelReady()) {
        setScanStatus('Jaring 3D terkunci · Menyiapkan mesin pencocokan wajah...');
      }
      const extracted = await extractAlignedFace3dSampleOptimized(video, faceBox);
      if (!scanningRef.current) return 'idle';

      if (!extracted.ok || !extracted.sample) {
        setScanStatus(extracted.status);
        return 'tracking';
      }

      const updated = appendConsistentFace3dSample(
        samplesRef.current,
        extracted.sample,
        VERIFICATION_MAX_SAMPLE_DISTANCE,
        VERIFICATION_MAX_MESH3D_DISTANCE
      );
      samplesRef.current = updated.samples;

      if (samplesRef.current.length >= VERIFICATION_REQUIRED_SAMPLES) {
        const averagedSample = averageFace3dBiometricSamples(
          samplesRef.current.slice(0, VERIFICATION_REQUIRED_SAMPLES)
        );
        logFaceWebMlPerfSummary('PresensiDaring·Verify', true);
        setScanStatus('Wajah tertangkap. Memverifikasi topologi 3D Face Mesh...');
        await verifyAttendance(averagedSample);
        return 'idle';
      }
      setScanStatus(
        updated.stable
          ? `Diam sebentar, memetakan 3D Face Mesh (${samplesRef.current.length}/${VERIFICATION_REQUIRED_SAMPLES})...`
          : `Tahan posisi wajah tetap stabil (${samplesRef.current.length}/${VERIFICATION_REQUIRED_SAMPLES})...`
      );
      return 'locked';
    } catch {
      samplesRef.current = [];
      unmatchedCooldownUntilRef.current = Date.now() + 500;
      setScanStatus('Posisikan wajah di tengah kamera untuk pemetaan 3D.');
      return 'tracking';
    }
  };

  const startFaceScan = async () => {
    if (!session || cameraStartRequestRef.current || streamRef.current || isScanning || submitting)
      return;

    cameraStartRequestRef.current = true;
    setCameraStarting(true);
    setSubmission(null);
    void prefetchVoiceAnnouncement();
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

      const landmarkerPromise = loadFaceMesh3dLandmarker();
      void loadFaceRecognitionModel().catch(() => undefined);

      const video = videoRef.current;
      if (!video) throw new Error('Tampilan kamera tidak tersedia.');
      const stream = await openCrispCameraStream('user');
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      setScanStatus('Kamera aktif. Menyiapkan jaring vektor 3D Face Mesh...');
      const landmarker = await landmarkerPromise;
      landmarkerRef.current = landmarker;
      scanningRef.current = true;
      setCameraStarting(false);
      setIsScanning(true);
      setScanStatus('Posisikan wajah di tengah kamera untuk pemetaan 3D.');
      loopHandleRef.current?.stop();
      loopHandleRef.current = startAdaptiveCameraLoop({
        video,
        lockedIntervalMs: 45,
        trackingIntervalMs: 60,
        idleIntervalMs: 125,
        onFrame: processOnlineFrame
      });
    } catch (scanError) {
      stopCamera();
      const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
      setSubmission({
        message: `Pemindaian 3D Face Mesh tidak dapat dimulai: ${detail}`,
        error: true
      });
    } finally {
      cameraStartRequestRef.current = false;
    }
  };

  const showResultDialog = Boolean(submission?.error || verifiedAttendance || completed);
  const sessionWithinWindow = Boolean(
    session && session.available && sessionNow < session.expiresAt
  );
  const sessionBeforeStart = Boolean(session && !session.available);
  const cameraViewActive = sessionWithinWindow && welcomeAcknowledged && !showResultDialog;
  const formatSessionTime = (timestamp: number) =>
    new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta'
    }).format(new Date(timestamp));
  const sessionStartTime = session ? formatSessionTime(session.startsAt) : '';
  const sessionDeadline = session
    ? formatSessionTime(session.expiresAt)
    : '';

  useEffect(() => {
    if (sessionWithinWindow && welcomeAcknowledged && !showResultDialog) void startFaceScan();
  }, [sessionWithinWindow, welcomeAcknowledged, cameraRestartKey, showResultDialog]);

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
    <main className="digital-app-shell flex min-h-[100dvh] flex-col items-center justify-center px-4 py-8">
      {/* Liquid Glass Top Capsule (R-10 Element #1 on Student Online Portal) */}
      <div className="liquid-glass mb-4 flex w-full max-w-lg items-center justify-between gap-3 rounded-[20px] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0A264E] shadow-xs">
            <img src="/icons/icon-192.png?v=2" alt="Logo Presensi 8.G" className="h-full w-full object-cover" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Presensi Daring 3D Mesh
            </h1>
            <p className="text-xs font-medium text-slate-600">
              {session?.mapel ? `${session.mapel} · ` : ''}
              Kelas {session?.kelas || '8.G'} · SMP Negeri 18 Padang
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cameraViewActive && (
            <button
              type="button"
              onClick={() => void (isFullscreen ? exitFullscreen() : enterFullscreen())}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100"
            >
              <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Layar Penuh</span>
            </button>
          )}
          {onBackToLogin && (
            <button
              type="button"
              onClick={onBackToLogin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>
          )}
        </div>
      </div>

      <section className="surface-card relative z-10 w-full max-w-lg space-y-5 p-5 sm:p-7">
        {loading ? (
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" /> Memeriksa
            tautan sesi presensi...
          </p>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="font-bold">Tautan tidak dapat digunakan</p>
            <p className="mt-1 text-xs text-rose-800">{error}</p>
          </div>
        ) : session ? (
          <>
            <p className="text-xs text-slate-600">
              {session.mapel && (
                <>
                  Mapel <strong className="text-slate-900">{session.mapel}</strong> ·{' '}
                </>
              )}
              Sesi kelas <strong className="text-slate-900">{session.kelas}</strong> · Mulai{' '}
              {sessionStartTime} WIB · Tenggat {sessionDeadline} WIB.
            </p>

            {sessionBeforeStart && (
              <p role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
                Presensi belum dibuka. Silakan kembali mulai {sessionStartTime} WIB.
              </p>
            )}

            {cameraViewActive && (
              <div className="space-y-4">
                {/* Container Tunggal Kamera Daring (Lingkaran Standar <-> Layar Penuh Smartphone & Laptop) */}
                <div
                  ref={scannerContainerRef}
                  className={
                    isFullscreen
                      ? 'fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between overflow-hidden bg-black'
                      : `relative mx-auto aspect-square w-[min(74vw,320px)] overflow-hidden rounded-full bg-slate-950 ring-4 transition-all ${
                          isLockedState ? 'ring-emerald-600' : 'ring-sky-600'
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
                    aria-label="Pratinjau kamera untuk pencocokan 3D Face Mesh"
                    className={`${
                      isFullscreen
                        ? 'absolute inset-0 h-full w-full object-cover'
                        : 'h-full w-full rounded-full object-cover'
                    } -scale-x-100 ${isScanning || cameraStarting ? '' : 'invisible'}`}
                  />
                  <canvas
                    ref={meshCanvasRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 h-full w-full ${
                      isFullscreen ? '' : 'rounded-full'
                    } ${isScanning || cameraStarting ? '' : 'invisible'}`}
                  />

                  {isFullscreen && (
                    <div className="safe-top safe-x relative z-20 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent pb-6">
                      <span className="liquid-glass-dark inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white">
                        <Box aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
                        3D Mesh · 478 Titik
                        {meshTelemetry && (
                          <span className="font-mono text-slate-200">
                            · Y:{meshTelemetry.pose.yawDeg}° · Z:{meshTelemetry.depthRelief}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => void exitFullscreen()}
                        className="liquid-glass-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-900/90"
                      >
                        <Minimize2 aria-hidden="true" className="h-4 w-4 text-sky-300" />
                        <span>Tutup Layar Penuh</span>
                      </button>
                    </div>
                  )}

                  {cameraStarting && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65">
                      <p className="flex items-center gap-2 rounded-xl bg-slate-950/90 px-4 py-2 text-sm font-semibold text-white">
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-300" />
                        Membuka kamera...
                      </p>
                    </div>
                  )}

                  {isFullscreen && (
                    <div className="safe-bottom safe-x relative z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-8">
                      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                        <p
                          role="status"
                          className="w-full rounded-xl border border-white/20 bg-slate-950/85 px-4 py-3 text-center text-sm font-semibold text-white"
                        >
                          {scanStatus || mobileScanMessage}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-sky-800">
                    <Box aria-hidden="true" className="h-3.5 w-3.5" />
                    3D Face Mesh · 478 Titik
                  </span>
                  {meshTelemetry && (
                    <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-800">
                      Yaw {meshTelemetry.pose.yawDeg}° · Depth {meshTelemetry.depthRelief}
                    </span>
                  )}
                </div>

                {scanStatus && (
                  <p
                    role="status"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-800"
                  >
                    {isLockedState ? (
                      <ScanFace aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-700" />
                    ) : (
                      <CircleAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-sky-700" />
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
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Square aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{isScanning ? 'Jeda Kamera' : 'Aktifkan Kamera'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void enterFullscreen()}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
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

      {sessionWithinWindow && !welcomeAcknowledged && !showResultDialog && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 px-4 py-8">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-welcome-title"
            className="surface-card w-full max-w-md space-y-5 p-6 text-slate-900 shadow-xl sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-700 text-white">
                <GraduationCap aria-hidden="true" className="h-7 w-7" />
              </div>
              <div>
                <h2 id="attendance-welcome-title" className="text-xl font-extrabold text-slate-900">
                  Verifikasi Presensi Daring
                </h2>
                <p className="text-sm text-slate-600">
                  {session.mapel ? `${session.mapel} · ` : ''}
                  Kelas {session.kelas} · SMPN 18 Padang
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              Posisikan wajah di tengah kamera (tersedia mode{' '}
              <strong className="text-sky-800">Layar Penuh</strong> untuk smartphone &amp; laptop)
              saat sistem memetakan jaring <strong>3D Face Mesh (478 titik)</strong>. Foto tidak
              pernah dikirim atau disimpan.
            </p>
            <div className="surface-subcard space-y-3 p-4">
              <p className="text-sm text-slate-700">
                <span className="block text-xs font-bold text-slate-600">
                  Mulai presensi
                </span>
                <strong className="mt-0.5 block text-base capitalize text-slate-900">
                  {sessionStartTime} WIB
                </strong>
              </p>
              <p className="text-sm text-slate-700">
                <span className="block text-xs font-bold text-slate-600">Tenggat presensi</span>
                <strong className="mt-0.5 block text-base capitalize text-slate-900">
                  {sessionDeadline} WIB
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWelcomeAcknowledged(true)}
              className="min-h-[46px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900"
            >
              Mulai Pindai 3D Face Mesh
            </button>
          </section>
        </div>
      )}

      {showResultDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-8"
          role="presentation"
        >
          {submission?.error ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-error-title"
              className="surface-card w-full max-w-md space-y-4 border-rose-300 p-6 text-center shadow-xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                <CircleAlert aria-hidden="true" className="h-8 w-8" />
              </div>
              <h2 id="attendance-error-title" className="text-xl font-extrabold text-slate-900">
                {submission.message.includes('Wajah tidak cocok')
                  ? '3D Face Mesh Belum Cocok'
                  : verifiedAttendance
                    ? 'Presensi Belum Tersimpan'
                    : 'Verifikasi Gagal'}
              </h2>
              <p className="text-sm text-slate-700">{submission.message}</p>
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
                className="min-h-[44px] w-full rounded-xl bg-rose-700 px-4 py-3 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {verifiedAttendance ? 'Coba Simpan Lagi' : 'Pindai Ulang'}
              </button>
            </section>
          ) : verifiedAttendance ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-match-title"
              className="surface-card w-full max-w-md space-y-4 border-emerald-300 p-6 text-center shadow-xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check aria-hidden="true" className="h-8 w-8" />
              </div>
              <h2 id="attendance-match-title" className="text-xl font-extrabold text-slate-900">
                3D Face Mesh Cocok
              </h2>
              <p className="text-sm text-slate-700">
                Topologi 3D wajah cocok dengan siswa{' '}
                <strong className="text-slate-900">{verifiedAttendance.nama}</strong>. Pastikan nama
                sudah benar, lalu simpan presensi.
              </p>
              <button
                type="button"
                onClick={() => void confirmAttendance()}
                disabled={submitting}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {submitting && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {submitting ? 'Menyimpan Presensi...' : 'Konfirmasi & Simpan Presensi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifiedAttendance(null);
                  setSubmission(null);
                  setCameraRestartKey((key) => key + 1);
                }}
                disabled={submitting}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                Pindai Ulang
              </button>
            </section>
          ) : completed && submission ? (
            <section
              role="status"
              aria-labelledby="attendance-saved-title"
              className="surface-card w-full max-w-md space-y-4 border-emerald-300 p-6 text-center shadow-xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check aria-hidden="true" className="h-8 w-8" />
              </div>
              <h2 id="attendance-saved-title" className="text-xl font-extrabold text-slate-900">
                Presensi Berhasil Dicatat
              </h2>
              <p className="text-sm text-slate-700">{submission.message}</p>
              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setSubmission(null);
                  setCameraRestartKey((key) => key + 1);
                }}
                className="min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800"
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
