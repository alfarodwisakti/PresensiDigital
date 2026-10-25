import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, CircleAlert, GraduationCap, Loader2, ScanFace, Square } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import { getOnlineAttendanceSession, submitOnlineAttendance } from '../services/api';
import type { OnlineAttendanceSession } from '../services/api';
import { computeFaceDescriptor, loadFaceRecognitionModel } from '../services/faceRecognition';

interface PresensiDaringSiswaViewProps {
  token: string;
}

function averageDescriptors(samples: number[][]): number[] {
  return samples[0].map((_, index) =>
    samples.reduce((sum, sample) => sum + sample[index], 0) / samples.length
  );
}

export const PresensiDaringSiswaView: React.FC<PresensiDaringSiswaViewProps> = ({ token }) => {
  const [session, setSession] = useState<OnlineAttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [cameraStarting, setCameraStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [matchConsent, setMatchConsent] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [submission, setSubmission] = useState<{ message: string; error: boolean } | null>(null);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const samplesRef = useRef<number[][]>([]);
  const scanningRef = useRef(false);
  const attendanceRequestRef = useRef(false);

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
    landmarkerRef.current?.close();
  }, []);

  const stopCamera = () => {
    scanningRef.current = false;
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    samplesRef.current = [];
    setIsScanning(false);
    setCameraStarting(false);
  };

  const submitAttendance = async (descriptor: number[]) => {
    if (attendanceRequestRef.current) return;
    attendanceRequestRef.current = true;
    stopCamera();
    setSubmitting(true);
    setScanStatus('Mencocokkan descriptor dengan data terdaftar di server...');
    setSubmission(null);
    try {
      const response = await submitOnlineAttendance(token, studentIdentifier.trim(), descriptor);
      if (!response.success) {
        setSubmission({ message: response.message || 'Wajah tidak dapat diverifikasi. Coba lagi.', error: true });
        return;
      }
      setCompleted(true);
      setSubmission({
        message: response.duplicate
          ? response.message || 'Presensi siswa ini sudah tercatat hari ini.'
          : `Wajah cocok dengan data terdaftar. Presensi ${response.nama || 'siswa'} berhasil dicatat dengan status ${response.status || 'Hadir'}.`,
        error: false
      });
    } catch {
      setSubmission({ message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.', error: true });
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
        const result = landmarker.detectForVideo(video, performance.now());
        const faceCount = result.faceLandmarks.length;
        if (faceCount === 1) {
          const points = result.faceLandmarks[0];
          const xs = points.map((point) => point.x * video.videoWidth);
          const ys = points.map((point) => point.y * video.videoHeight);
          const left = Math.max(0, Math.min(...xs));
          const top = Math.max(0, Math.min(...ys));
          const right = Math.min(video.videoWidth, Math.max(...xs));
          const bottom = Math.min(video.videoHeight, Math.max(...ys));
          const width = right - left;
          const height = bottom - top;
          const centerX = 1 - (left + width / 2) / video.videoWidth;
          const centerY = (top + height / 2) / video.videoHeight;
          let frameStatus = '';

          if (centerX < 0.28) frameStatus = 'Geser wajah sedikit ke kanan.';
          else if (centerX > 0.72) frameStatus = 'Geser wajah sedikit ke kiri.';
          else if (centerY < 0.25) frameStatus = 'Turunkan posisi wajah ke dalam frame.';
          else if (centerY > 0.75) frameStatus = 'Naikkan posisi wajah ke dalam frame.';
          else if (left < 0.01 * video.videoWidth || right > 0.99 * video.videoWidth ||
            top < 0.01 * video.videoHeight || bottom > 0.99 * video.videoHeight) {
            frameStatus = 'Pastikan seluruh wajah masuk ke dalam frame.';
          } else if (width / video.videoWidth < 0.15 || height / video.videoHeight < 0.20) {
            frameStatus = 'Dekatkan wajah sedikit ke kamera.';
          } else if (width / video.videoWidth > 0.72 || height / video.videoHeight > 0.98) {
            frameStatus = 'Jauhkan wajah agar masuk ke frame.';
          }

          if (frameStatus) {
            samplesRef.current = [];
            setScanStatus(frameStatus);
          } else {
            const size = Math.max(width, height) * 1.35;
            const sourceX = Math.max(0, left + width / 2 - size / 2);
            const sourceY = Math.max(0, top + height / 2 - size / 2);
            const sourceSize = Math.min(size, video.videoWidth - sourceX, video.videoHeight - sourceY);
            const crop = document.createElement('canvas');
            crop.width = 256;
            crop.height = 256;
            const context = crop.getContext('2d');
            if (!context || sourceSize <= 0) {
              throw new Error('Gagal menyiapkan area wajah. Coba posisikan wajah di tengah kamera.');
            }
            context.drawImage(video, sourceX, sourceY, sourceSize, sourceSize, 0, 0, crop.width, crop.height);
            const descriptor = await computeFaceDescriptor(crop);
            if (!scanningRef.current) return;

            samplesRef.current.push(descriptor);
            if (samplesRef.current.length >= 3) {
              const averagedDescriptor = averageDescriptors(samplesRef.current.slice(0, 3));
              setScanStatus('Tiga sampel terkumpul. Memverifikasi kecocokan di server...');
              await submitAttendance(averagedDescriptor);
              return;
            }
            setScanStatus(`Wajah terdeteksi. Mengambil sampel (${samplesRef.current.length}/3)...`);
          }
        } else {
          samplesRef.current = [];
          setScanStatus(faceCount > 1
            ? 'Terdeteksi lebih dari satu wajah. Pastikan hanya satu wajah terlihat.'
            : 'Wajah belum terdeteksi. Posisikan wajah di tengah kamera.');
        }
      } catch (scanError) {
        stopCamera();
        const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
        setSubmission({ message: `Pemindaian wajah gagal: ${detail}`, error: true });
        return;
      }
    }

    if (scanningRef.current) {
      scanTimerRef.current = setTimeout(() => void detectFace(), 250);
    }
  };

  const startFaceScan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!studentIdentifier.trim() || !session || !matchConsent || cameraStarting || isScanning || submitting) return;

    setCameraStarting(true);
    setSubmission(null);
    setScanStatus('Menyiapkan kamera dan model pencocokan wajah...');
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
        landmarkerRef.current = await FaceLandmarker.createFromOptions(
          { wasmLoaderPath: visionWasmLoaderPath, wasmBinaryPath: visionWasmBinaryPath },
          {
            baseOptions: { modelAssetPath: `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task` },
            runningMode: 'VIDEO',
            numFaces: 2,
            minFaceDetectionConfidence: 0.6,
            minFacePresenceConfidence: 0.6
          }
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error('Tampilan kamera tidak tersedia.');
      video.srcObject = stream;
      await video.play();
      scanningRef.current = true;
      setCameraStarting(false);
      setIsScanning(true);
      setScanStatus('Posisikan wajah di tengah kamera.');
      void detectFace();
    } catch (scanError) {
      stopCamera();
      const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
      setSubmission({ message: `Pemindaian wajah tidak dapat dimulai: ${detail}`, error: true });
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <section className="w-full max-w-lg space-y-5 rounded-2xl border border-cyan-300/20 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Presensi Kelas Daring</h1>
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
            <p className="text-sm text-slate-300">
              Sesi kelas <strong>{session.kelas}</strong> aktif sampai{' '}
              {new Date(session.expiresAt).toLocaleString('id-ID')}.
            </p>

            {!isScanning && !cameraStarting && !completed && (
              <form onSubmit={startFaceScan} className="space-y-3">
                <label htmlFor="online-attendance-student-id" className="block text-sm font-medium text-slate-200">
                  Nomor QR atau barcode siswa
                </label>
                <input
                  id="online-attendance-student-id"
                  type="text"
                  autoComplete="off"
                  required
                  maxLength={64}
                  value={studentIdentifier}
                  onChange={(event) => setStudentIdentifier(event.target.value)}
                  placeholder="Masukkan nomor QR atau barcode"
                  disabled={cameraStarting || submitting}
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-400 disabled:opacity-60"
                />
                <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                  <input
                    type="checkbox"
                    checked={matchConsent}
                    onChange={(event) => setMatchConsent(event.target.checked)}
                    className="mt-0.5"
                  />
                  Saya memahami descriptor wajah dari kamera dikirim ke Apps Script untuk dibandingkan dengan data
                  siswa. Foto tidak dikirim atau disimpan. Pemeriksaan ini bukan liveness dan tidak menjamin
                  perlindungan dari foto, video, atau pemalsuan request.
                </label>
                <button
                  type="submit"
                  disabled={cameraStarting || submitting || !studentIdentifier.trim() || !matchConsent}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cameraStarting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  {cameraStarting ? 'Menyiapkan model...' : 'Mulai pencocokan wajah'}
                </button>
              </form>
            )}

            {(isScanning || cameraStarting || submitting) && (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-slate-700 bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    aria-label="Pratinjau kamera untuk pencocokan wajah"
                    className={`aspect-video w-full -scale-x-100 object-cover ${isScanning ? '' : 'invisible'}`}
                  />
                  {(cameraStarting || submitting) && (
                    <p className="flex items-center justify-center gap-2 p-5 text-sm text-slate-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {submitting ? 'Memeriksa kecocokan wajah...' : 'Membuka kamera dan model...'}
                    </p>
                  )}
                </div>
                {scanStatus && (
                  <p role="status" className="flex items-center gap-2 text-sm text-slate-200">
                    <ScanFace className="h-5 w-5 shrink-0 text-cyan-300" />
                    {scanStatus}
                  </p>
                )}
                {isScanning && (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Square className="h-4 w-4" /> Hentikan kamera
                  </button>
                )}
              </div>
            )}

            {submission && (
              <div
                role={submission.error ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
                  submission.error
                    ? 'border-rose-300/30 bg-rose-950/40 text-rose-200'
                    : 'border-emerald-300/30 bg-emerald-950/40 text-emerald-100'
                }`}
              >
                {submission.error
                  ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>{submission.message}</span>
              </div>
            )}

            {completed && (
              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setSubmission(null);
                  setStudentIdentifier('');
                  setMatchConsent(false);
                }}
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Selesai
              </button>
            )}
          </>
        ) : null}
      </section>
    </main>
  );
};
