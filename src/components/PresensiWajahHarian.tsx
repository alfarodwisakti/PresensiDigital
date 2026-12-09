import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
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
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [showMeshOverlay, setShowMeshOverlay] = useState(true);
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);
  const [status, setStatus] = useState('Aktifkan kamera untuk memulai presensi 3D Face Mesh harian.');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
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

  const stopCamera = () => {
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
    samplesRef.current = [];
    setScanning(false);
    setStarting(false);
    startingRef.current = false;
  };

  useEffect(() => () => {
    stopCamera();
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    if (audioContextRef.current) void audioContextRef.current.close();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const showFeedback = (next: Feedback) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(next);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), next.type === 'error' ? 1400 : 1100);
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
          clearFaceMesh3dOverlay(meshCanvasRef.current);
          setStatus(
            faces.length > 1
              ? 'Pastikan hanya satu wajah terlihat di kamera.'
              : 'Wajah belum terdeteksi. Posisikan wajah menghadap kamera agar jaring 3D muncul.'
          );
        } else {
          const frame = evaluateFaceFrame(video, face);
          setMeshTelemetry(face.mesh3d ?? null);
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

  const startCamera = async (requestedFacingMode: 'user' | 'environment' = facingMode) => {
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
      stopCamera();
      void startCamera(nextFacingMode);
    }
  };

  const isBusyMatching = scanning && status.startsWith('Mencocokkan geometri 3D');

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
            <ScanFace className="h-5 w-5 text-blue-600" />
            Presensi Wajah 3D Mesh Harian
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Pemindaian jaring 3D kraniofasial (478 titik + kedalaman Z) berlangsung otomatis tanpa jeda antar siswa.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-[11px] font-bold text-cyan-800">
          <Box className="h-3.5 w-3.5 text-cyan-600" />
          3D Mesh Active
        </span>
      </header>

      <div className="relative min-h-[320px] overflow-hidden rounded-2xl bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-label="Pratinjau kamera presensi wajah 3D Mesh harian"
          className={`h-full min-h-[320px] w-full object-cover ${
            facingMode === 'user' ? '-scale-x-100' : ''
          } ${scanning ? '' : 'invisible'}`}
        />
        <canvas
          ref={meshCanvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            scanning && showMeshOverlay ? '' : 'invisible'
          }`}
        />

        {scanning && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-cyan-200 backdrop-blur-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  meshTelemetry?.is3dSurfaceValid ? 'bg-emerald-400' : 'bg-cyan-400'
                }`}
              />
              <span>478 Titik 3D</span>
              {meshTelemetry && (
                <span className="font-mono text-slate-300">
                  · Y:{meshTelemetry.pose.yawDeg}° P:{meshTelemetry.pose.pitchDeg}° · Z:{meshTelemetry.depthRelief}
                </span>
              )}
            </div>
          </div>
        )}

        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-6 text-center">
            <ScanFace className="mb-3 h-12 w-12 text-cyan-300" />
            <p className="text-sm font-semibold text-white">Pemindai 3D Face Mesh Siap</p>
            <p className="mt-1 max-w-sm text-xs text-slate-300">
              Sistem memetakan 478 titik topologi 3D wajah & kedalaman kontur secara real-time untuk pencocokan presisi tinggi.
            </p>
          </div>
        )}

        {(starting || isBusyMatching) && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
            <span className="flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm font-medium text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
              {starting ? 'Menyiapkan 3D Face Mesh...' : 'Mencocokkan 3D Face Mesh...'}
            </span>
          </div>
        )}

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/75 p-6 text-center"
            aria-live="polite"
          >
            <div className="flex flex-col items-center">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mb-3 h-16 w-16 text-emerald-400" />
              ) : feedback.type === 'duplicate' ? (
                <AlertTriangle className="mb-3 h-16 w-16 text-amber-400" />
              ) : (
                <XCircle className="mb-3 h-16 w-16 text-rose-400" />
              )}
              <p className="text-xl font-black text-white">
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
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="text-xs font-medium text-slate-600">
          {status}
          <br />
          Kamera aktif: {facingMode === 'user' ? 'depan (cermin)' : 'belakang'} · Jaring 3D:{' '}
          {showMeshOverlay ? 'ditampilkan' : 'disembunyikan'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowMeshOverlay((prev) => !prev)}
            aria-pressed={showMeshOverlay}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
          >
            {showMeshOverlay ? <Eye className="h-4 w-4 text-cyan-600" /> : <EyeOff className="h-4 w-4" />}
            Mesh 3D
          </button>
          <button
            type="button"
            onClick={toggleCamera}
            disabled={starting}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Ganti Kamera
          </button>
          <button
            type="button"
            onClick={() => (scanning ? stopCamera() : void startCamera())}
            disabled={starting}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm ${
              scanning ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {starting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : scanning ? (
              <Square className="h-4 w-4" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            {starting ? 'Menyiapkan kamera...' : scanning ? 'Hentikan Kamera' : 'Mulai Presensi 3D'}
          </button>
        </div>
      </div>
    </section>
  );
};
