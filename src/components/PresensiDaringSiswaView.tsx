import React, { useEffect, useRef, useState } from 'react';
import { Box, Check, CircleAlert, GraduationCap, Loader2, ScanFace, Square } from 'lucide-react';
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

  useEffect(() => () => {
    scanningRef.current = false;
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    clearFaceMesh3dOverlay(meshCanvasRef.current);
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
              : 'Wajah belum terdeteksi. Posisikan wajah di tengah lingkaran 3D.'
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
        const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
        setSubmission({ message: `Pemindaian 3D Face Mesh gagal: ${detail}`, error: true });
        return;
      }
    }
    if (scanningRef.current) {
      scanTimerRef.current = setTimeout(() => void detectFace(), 160);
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
      setScanStatus('Posisikan wajah di tengah lingkaran untuk pemetaan 3D.');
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

  const mobileScanMessage = submitting
    ? 'Memeriksa kecocokan 3D Face Mesh...'
    : scanStatus.startsWith('Terdeteksi lebih dari satu')
      ? 'Pastikan hanya satu wajah terlihat'
      : scanStatus.startsWith('Wajah belum terdeteksi')
        ? 'Pastikan wajahmu terlihat jelas'
        : scanStatus.startsWith('Jaring 3D wajah terkunci')
          ? 'Jaring 3D terkunci, tahan posisi...'
          : scanStatus || 'Posisikan wajahmu dalam lingkaran';

  return (
    <main
      className={`flex min-h-screen items-center justify-center px-4 py-10 text-slate-100 ${
        cameraViewActive
          ? 'bg-slate-950 px-0 py-8 sm:px-4 sm:py-10'
          : submission?.error
            ? 'bg-rose-950'
            : 'bg-slate-950'
      }`}
    >
      <section
        className={`w-full max-w-lg space-y-5 rounded-2xl ${
          cameraViewActive
            ? 'border-0 bg-transparent p-0 shadow-none sm:space-y-5 sm:border sm:border-indigo-500/20 sm:bg-slate-900 sm:p-6 sm:shadow-2xl'
            : 'border border-indigo-500/20 bg-slate-900 p-6 shadow-2xl'
        }`}
      >
        <div className={`items-center gap-3 ${cameraViewActive ? 'hidden sm:flex' : 'flex'}`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Presensi Kelas Daring • 3D Mesh</h1>
            <p className="text-sm text-slate-400">Presensi Digital 8.G</p>
          </div>
        </div>

        {loading ? (
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa tautan sesi...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-xl border border-rose-300/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : session ? (
          <>
            <p className={`text-sm text-slate-300 ${cameraViewActive ? 'hidden sm:block' : ''}`}>
              Sesi kelas <strong>{session.kelas}</strong> aktif sampai{' '}
              {new Date(session.expiresAt).toLocaleString('id-ID')}.
            </p>

            {cameraViewActive && (
              <div className="space-y-5 sm:space-y-3">
                <h1 className="px-5 text-center text-2xl font-bold leading-tight text-slate-100 sm:text-lg">
                  Arahkan wajah ke dalam lingkaran 3D
                </h1>
                <div
                  className={`relative mx-auto aspect-square w-[min(72vw,320px)] overflow-hidden rounded-full bg-slate-900 ring-4 shadow-lg transition-all ${
                    scanStatus.startsWith('Wajah tertangkap') ||
                    scanStatus.startsWith('Diam sebentar') ||
                    scanStatus.startsWith('Jaring 3D wajah terkunci')
                      ? 'ring-emerald-400 shadow-emerald-950/50'
                      : 'ring-cyan-400/70 shadow-cyan-950/40'
                  }`}
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    aria-label="Pratinjau kamera untuk pencocokan 3D Face Mesh"
                    className={`h-full w-full -scale-x-100 rounded-full object-cover ${
                      isScanning ? '' : 'invisible'
                    }`}
                  />
                  <canvas
                    ref={meshCanvasRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 h-full w-full rounded-full ${
                      isScanning ? '' : 'invisible'
                    }`}
                  />
                  {(cameraStarting || submitting) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
                      <p className="flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm text-white">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {submitting ? 'Memeriksa 3D Face Mesh...' : 'Membuka kamera...'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 px-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-950/60 px-2.5 py-1 text-cyan-200">
                    <Box className="h-3.5 w-3.5 text-cyan-400" />
                    3D Face Mesh • 478 Titik
                  </span>
                  {meshTelemetry && (
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                      Yaw {meshTelemetry.pose.yawDeg}° · Depth {meshTelemetry.depthRelief}
                    </span>
                  )}
                </div>

                {scanStatus && (
                  <p
                    role="status"
                    className="mx-auto flex min-h-24 w-[calc(100%-2rem)] items-center gap-4 rounded-2xl border border-slate-700 bg-slate-900 px-6 py-5 text-base font-semibold leading-snug text-white sm:min-h-0 sm:w-full sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm sm:font-normal"
                  >
                    <ScanFace className="hidden h-5 w-5 shrink-0 text-cyan-300 sm:block" />
                    {scanStatus.startsWith('Wajah tertangkap') ||
                    scanStatus.startsWith('Diam sebentar') ||
                    scanStatus.startsWith('Jaring 3D wajah terkunci') ? (
                      <ScanFace className="h-7 w-7 shrink-0 text-emerald-400 sm:hidden" />
                    ) : (
                      <CircleAlert className="h-7 w-7 shrink-0 fill-rose-500 text-slate-900 sm:hidden" />
                    )}
                    <span className="hidden sm:inline">{scanStatus}</span>
                    <span className="sm:hidden">{mobileScanMessage}</span>
                  </p>
                )}
                {!cameraStarting && !submitting && (
                  <button
                    type="button"
                    onClick={() => (isScanning ? stopCamera() : void startFaceScan())}
                    className="hidden items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-indigo-400 hover:bg-slate-800 sm:inline-flex"
                  >
                    <Square className="h-4 w-4" /> {isScanning ? 'Hentikan kamera' : 'Aktifkan kamera'}
                  </button>
                )}
              </div>
            )}
          </>
        ) : null}
      </section>
      {session && !welcomeAcknowledged && !showResultDialog && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 px-4 py-8">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-welcome-title"
            className="w-full max-w-md space-y-5 rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600">
                <GraduationCap className="h-7 w-7" />
              </div>
              <div>
                <h2 id="attendance-welcome-title" className="text-xl font-bold">Selamat datang!</h2>
                <p className="text-sm text-slate-400">Presensi 3D Mesh Kelas {session.kelas}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Posisikan wajah di tengah kamera dan diam sebentar saat sistem memetakan jaring <strong>3D Face Mesh (478 titik)</strong> dalam tiga sampel untuk mencocokkan wajahmu. Foto tidak dikirim atau disimpan.
            </p>
            <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-800/80 p-4">
              <p className="text-sm text-slate-300">
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">Hari/tanggal presensi</span>
                <strong className="mt-1 block text-base capitalize text-white">{attendanceDate}</strong>
              </p>
              <p className="text-sm text-slate-300">
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">Batas sesi</span>
                <strong className="mt-1 block text-base capitalize text-white">{sessionDeadline} WIB</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWelcomeAcknowledged(true)}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-500"
            >
              Lanjutkan ke pindai 3D Face Mesh
            </button>
          </section>
        </div>
      )}
      {showResultDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 px-4 py-8" role="presentation">
          {submission?.error ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-error-title"
              className="w-full max-w-md space-y-4 rounded-2xl border border-rose-300/50 bg-rose-950 p-6 text-center shadow-2xl"
            >
              <CircleAlert className="mx-auto h-14 w-14 text-rose-300" />
              <h2 id="attendance-error-title" className="text-2xl font-bold text-rose-100">
                {submission.message.includes('Wajah tidak cocok')
                  ? '3D Face Mesh tidak cocok'
                  : verifiedAttendance
                    ? 'Presensi belum tersimpan'
                    : 'Verifikasi gagal'}
              </h2>
              <p className="text-sm text-rose-100">{submission.message}</p>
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
                className="w-full rounded-lg bg-rose-200 px-4 py-3 font-semibold text-rose-950 hover:bg-white disabled:opacity-50"
              >
                {verifiedAttendance ? 'Coba simpan lagi' : 'Coba lagi'}
              </button>
            </section>
          ) : verifiedAttendance ? (
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="attendance-match-title"
              className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-300/50 bg-emerald-950 p-6 text-center shadow-2xl"
            >
              <Check className="mx-auto h-14 w-14 text-emerald-300" />
              <h2 id="attendance-match-title" className="text-2xl font-bold text-emerald-100">
                3D Face Mesh cocok
              </h2>
              <p className="text-sm text-emerald-100">
                Topologi 3D wajah cocok dengan siswa <strong>{verifiedAttendance.nama}</strong>. Pastikan nama sudah benar, lalu konfirmasi presensi.
              </p>
              <button
                type="button"
                onClick={() => void confirmAttendance()}
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-300 px-4 py-3 font-semibold text-emerald-950 hover:bg-white disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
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
                className="w-full rounded-lg border border-emerald-200/50 px-4 py-2 text-sm font-semibold text-emerald-100 hover:bg-emerald-900 disabled:opacity-50"
              >
                Pindai ulang
              </button>
            </section>
          ) : completed && submission ? (
            <section
              role="status"
              aria-labelledby="attendance-saved-title"
              className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-300/50 bg-emerald-950 p-6 text-center shadow-2xl"
            >
              <Check className="mx-auto h-14 w-14 text-emerald-300" />
              <h2 id="attendance-saved-title" className="text-2xl font-bold text-emerald-100">
                Presensi berhasil
              </h2>
              <p className="text-sm text-emerald-100">{submission.message}</p>
              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setSubmission(null);
                  setCameraRestartKey((key) => key + 1);
                }}
                className="w-full rounded-lg bg-emerald-300 px-4 py-3 font-semibold text-emerald-950 hover:bg-white"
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
