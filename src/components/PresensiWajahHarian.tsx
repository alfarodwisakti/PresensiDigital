import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, Loader2, RefreshCw, ScanFace, Square, XCircle } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import {
  appendConsistentFaceSample,
  averageFaceDescriptors,
  computeFaceDescriptor,
  faceDescriptorDistance,
  loadFaceRecognitionModel
} from '../services/faceRecognition';
import {
  assessFaceCropQuality,
  createFaceRecognitionCrop,
  detectFacesWithFallback,
  evaluateFaceFrame
} from '../services/faceDetection';
import type { ApiResponse, MetodePresensi, StatusPresensi } from '../types';

const REQUIRED_FACE_SAMPLES = 2;
const MAX_SAMPLE_DISTANCE = 0.3;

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
  const [status, setStatus] = useState('Aktifkan kamera untuk memulai presensi wajah harian.');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const scanningRef = useRef(false);
  const cameraGenerationRef = useRef(0);
  const startingRef = useRef(false);
  const matchingRef = useRef(false);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const samplesRef = useRef<number[][]>([]);
  const attendedStudentsRef = useRef(new Set<string>());
  const attendedFaceDescriptorsRef = useRef<number[][]>([]);
  const lastUnmatchedAtRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);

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
    samplesRef.current = [];
    setScanning(false);
    setStarting(false);
    startingRef.current = false;
  };

  useEffect(() => () => {
    stopCamera();
    landmarkerRef.current?.close();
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
          setStatus(faces.length > 1
            ? 'Pastikan hanya satu wajah terlihat di kamera.'
            : 'Wajah belum terdeteksi. Posisikan wajah di tengah kamera.');
        } else {
          const frame = evaluateFaceFrame(video, face);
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
              const descriptor = await computeFaceDescriptor(crop);
              if (generation !== cameraGenerationRef.current || !scanningRef.current) return;
              const sampled = appendConsistentFaceSample(
                samplesRef.current,
                descriptor,
                MAX_SAMPLE_DISTANCE
              );
              samplesRef.current = sampled.samples;

              if (samplesRef.current.length >= REQUIRED_FACE_SAMPLES && !matchingRef.current) {
                const now = Date.now();
                if (now - lastUnmatchedAtRef.current >= 700) {
                  matchingRef.current = true;
                  const averagedDescriptor = averageFaceDescriptors(
                    samplesRef.current.slice(0, REQUIRED_FACE_SAMPLES)
                  );
                  samplesRef.current = [];
                  if (attendedFaceDescriptorsRef.current.some(
                    (attended) => faceDescriptorDistance(attended, averagedDescriptor) <= MAX_SAMPLE_DISTANCE
                  )) {
                    setStatus('Siswa ini sudah diproses pada sesi kamera ini.');
                    matchingRef.current = false;
                    return;
                  }
                  setStatus('Mencocokkan dan menyimpan presensi...');
                  try {
                    const result = await onAttendance(
                      '',
                      'Hadir',
                      'Wajah',
                      'Presensi wajah harian',
                      {
                        playSuccessSound: false,
                        playErrorSound: false,
                        faceDescriptor: averagedDescriptor
                      }
                    );
                    if (generation !== cameraGenerationRef.current || !scanningRef.current) return;
                    if (!result?.success || !result.nomorQr) {
                      lastUnmatchedAtRef.current = Date.now();
                      showFeedback({
                        type: 'error',
                        message: result?.message || 'Wajah belum cocok dengan data siswa.'
                      });
                      setStatus(result?.message || 'Wajah belum cocok. Coba lagi dengan posisi dan cahaya yang lebih baik.');
                    } else if (attendedStudentsRef.current.has(result.nomorQr)) {
                      attendedFaceDescriptorsRef.current.push(averagedDescriptor);
                      setStatus(`${result.nama || 'Siswa'} sudah diproses pada sesi kamera ini.`);
                    } else {
                      if (result.success) {
                        attendedStudentsRef.current.add(result.nomorQr);
                        attendedFaceDescriptorsRef.current.push(averagedDescriptor);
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
                          setStatus(`Presensi ${nama} berhasil dicatat.`);
                          playSuccessFeedback(nama);
                        }
                      } else {
                        showFeedback({
                          type: 'error',
                          message: result?.message || 'Presensi gagal dicatat.'
                        });
                        setStatus(result?.message || 'Presensi gagal dicatat.');
                      }
                    }
                  } catch (error) {
                    const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
                    lastUnmatchedAtRef.current = Date.now();
                    showFeedback({ type: 'error', message: `Gagal memproses wajah: ${detail}` });
                    setStatus(`Gagal memproses wajah: ${detail}`);
                  } finally {
                    matchingRef.current = false;
                  }
                }
              } else {
                setStatus(
                  sampled.stable
                    ? `Wajah stabil (${samplesRef.current.length}/${REQUIRED_FACE_SAMPLES}), memproses...`
                    : `Menstabilkan wajah (${samplesRef.current.length}/${REQUIRED_FACE_SAMPLES})...`
                );
              }
            }
          }
        }
      }
    } catch (error) {
      if (generation !== cameraGenerationRef.current) return;
      const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
      showFeedback({ type: 'error', message: `Pemindaian wajah gagal: ${detail}` });
      setStatus(`Pemindaian wajah gagal: ${detail}`);
    } finally {
      if (generation === cameraGenerationRef.current && scanningRef.current) {
        scanTimerRef.current = setTimeout(() => void detectFace(), 90);
      }
    }
  };

  const startCamera = async (requestedFacingMode: 'user' | 'environment' = facingMode) => {
    if (startingRef.current || scanningRef.current) return;
    startingRef.current = true;
    setStarting(true);
    setFeedback(null);
    setStatus('Menyiapkan kamera dan model pengenalan wajah...');
    attendedStudentsRef.current.clear();
    attendedFaceDescriptorsRef.current = [];
    lastUnmatchedAtRef.current = 0;
    samplesRef.current = [];

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak mendukung akses kamera.');
      }
      const [{ FaceLandmarker }] = await Promise.all([
        import('@mediapipe/tasks-vision'),
        loadFaceRecognitionModel()
      ]);
      if (!landmarkerRef.current) {
        const files = { wasmLoaderPath: visionWasmLoaderPath, wasmBinaryPath: visionWasmBinaryPath };
        const modelAssetPath = `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task`;
        const settings = {
          runningMode: 'VIDEO' as const,
          numFaces: 2,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        };
        try {
          landmarkerRef.current = await FaceLandmarker.createFromOptions(files, {
            ...settings,
            baseOptions: { modelAssetPath, delegate: 'GPU' }
          });
        } catch (gpuError) {
          console.warn('Delegate GPU tidak tersedia untuk deteksi wajah; menggunakan CPU.', gpuError);
          landmarkerRef.current = await FaceLandmarker.createFromOptions(files, {
            ...settings,
            baseOptions: { modelAssetPath, delegate: 'CPU' }
          });
        }
      }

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
      setStatus(`Kamera ${requestedFacingMode === 'user' ? 'depan' : 'belakang'} aktif. Arahkan satu wajah ke kamera.`);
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
    if (scanning) {
      stopCamera();
      void startCamera(nextFacingMode);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <header>
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
          <ScanFace className="h-5 w-5 text-blue-600" />
          Presensi Wajah Harian
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Pemindaian berlangsung terus-menerus. Dua frame wajah yang konsisten dicocokkan dengan data terdaftar; tidak ada jeda tetap antar siswa.
        </p>
      </header>

      <div className="relative min-h-[300px] overflow-hidden rounded-2xl bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-label="Pratinjau kamera presensi wajah harian"
          className={`h-full min-h-[300px] w-full object-cover ${scanning ? '' : 'invisible'}`}
        />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-6 text-center">
            <ScanFace className="mb-3 h-12 w-12 text-cyan-300" />
            <p className="text-sm font-semibold text-white">Kamera presensi wajah siap</p>
            <p className="mt-1 max-w-sm text-xs text-slate-300">
              Pastikan wajah terlihat jelas, hanya satu siswa berada di depan kamera, dan pencahayaan cukup.
            </p>
          </div>
        )}

        {(starting || (scanning && status === 'Mencocokkan dan menyimpan presensi...')) && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
            <span className="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm font-medium text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
              {starting ? 'Menyiapkan kamera...' : 'Mencocokkan dan menyimpan presensi...'}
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
              {feedback.type === 'success'
                ? <CheckCircle2 className="mb-3 h-16 w-16 text-emerald-400" />
                : feedback.type === 'duplicate'
                  ? <AlertTriangle className="mb-3 h-16 w-16 text-amber-400" />
                  : <XCircle className="mb-3 h-16 w-16 text-rose-400" />}
              <p className="text-xl font-black text-white">
                {feedback.type === 'success' ? feedback.nama : feedback.type === 'duplicate' ? `Hebat, ${feedback.nama}!` : 'Belum berhasil'}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-200">{feedback.message}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="text-xs font-medium text-slate-600">
          {status}<br />
          Kamera aktif: {facingMode === 'user' ? 'depan' : 'belakang'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleCamera}
            disabled={starting}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className="h-4 w-4" />
            Ganti Kamera
          </button>
          <button
            type="button"
            onClick={() => scanning ? stopCamera() : void startCamera()}
            disabled={starting}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
              scanning ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {starting
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : scanning
                ? <Square className="h-4 w-4" />
                : <Camera className="h-4 w-4" />}
            {starting ? 'Menyiapkan kamera...' : scanning ? 'Hentikan Kamera' : 'Mulai Presensi Wajah'}
          </button>
        </div>
      </div>
    </section>
  );
};