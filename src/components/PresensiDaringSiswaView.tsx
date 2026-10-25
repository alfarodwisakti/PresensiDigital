import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, CircleAlert, GraduationCap, Loader2, ScanFace, Square } from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import { getOnlineAttendanceSession, submitOnlineAttendance } from '../services/api';
import type { OnlineAttendanceSession } from '../services/api';

interface PresensiDaringSiswaViewProps {
  token: string;
}

export const PresensiDaringSiswaView: React.FC<PresensiDaringSiswaViewProps> = ({ token }) => {
  const [session, setSession] = useState<OnlineAttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [cameraStarting, setCameraStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [faceReady, setFaceReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [submission, setSubmission] = useState<{ message: string; error: boolean } | null>(null);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const consecutiveFaceFramesRef = useRef(0);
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
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    landmarkerRef.current?.close();
  }, []);

  const stopCamera = () => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsScanning(false);
    setCameraStarting(false);
    setFaceReady(false);
  };

  const submitAttendanceRequest = async () => {
    if (!faceReady || !isScanning) return;
    if (attendanceRequestRef.current) return;
    attendanceRequestRef.current = true;
    setSubmitting(true);
    stopCamera();
    setSubmission(null);
    try {
      const response = await submitOnlineAttendance(token, studentIdentifier.trim());
      if (!response.success) {
        setSubmission({ message: response.message || 'Presensi gagal disimpan. Silakan coba lagi.', error: true });
        return;
      }
      setCompleted(true);
      setSubmission({
        message: response.duplicate
          ? response.message || 'Presensi siswa ini sudah tercatat hari ini.'
          : `Pengajuan presensi ${response.nama || 'siswa'} sudah dikirim. Presensi baru dicatat setelah guru mengonfirmasi.`,
        error: false
      });
    } catch {
      setSubmission({ message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.', error: true });
    } finally {
      attendanceRequestRef.current = false;
      setSubmitting(false);
    }
  };

  const detectFace = () => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || !streamRef.current || attendanceRequestRef.current) return;

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      try {
        const result = landmarker.detectForVideo(video, performance.now());
        const faceCount = result.faceLandmarks.length;
        if (faceCount === 1) {
          const points = result.faceLandmarks[0];
          const xs = points.map((point) => point.x);
          const ys = points.map((point) => point.y);
          const left = Math.min(...xs);
          const right = Math.max(...xs);
          const top = Math.min(...ys);
          const bottom = Math.max(...ys);
          const centerX = 1 - (left + right) / 2;
          const centerY = (top + bottom) / 2;
          const width = right - left;
          const height = bottom - top;
          let frameStatus = '';

          if (centerX < 0.28) frameStatus = 'Geser wajah sedikit ke kanan.';
          else if (centerX > 0.72) frameStatus = 'Geser wajah sedikit ke kiri.';
          else if (centerY < 0.25) frameStatus = 'Turunkan posisi wajah ke dalam frame.';
          else if (centerY > 0.75) frameStatus = 'Naikkan posisi wajah ke dalam frame.';
          else if (left < 0.01 || right > 0.99 || top < 0.01 || bottom > 0.99) frameStatus = 'Pastikan seluruh wajah masuk ke dalam frame.';
          else if (width < 0.15 || height < 0.20) frameStatus = 'Dekatkan wajah sedikit ke kamera.';
          else if (width > 0.72 || height > 0.98) frameStatus = 'Jauhkan wajah agar masuk ke frame.';

          if (frameStatus) {
            consecutiveFaceFramesRef.current = 0;
            setFaceReady(false);
            setScanStatus(frameStatus);
          } else {
            consecutiveFaceFramesRef.current += 1;
            const framesNeeded = 8;
            const ready = consecutiveFaceFramesRef.current >= framesNeeded;
            setFaceReady(ready);
            setScanStatus(ready
              ? 'Satu wajah terdeteksi dan posisinya sesuai. Tekan tombol untuk mengirim pengajuan ke guru.'
              : `Satu wajah terdeteksi, posisi sesuai (${consecutiveFaceFramesRef.current}/${framesNeeded}). Tahan posisi.`);
          }
        } else {
          consecutiveFaceFramesRef.current = 0;
          setFaceReady(false);
          setScanStatus(faceCount > 1
            ? 'Pastikan hanya wajah siswa yang terlihat di kamera.'
            : 'Wajah belum terdeteksi. Posisikan wajah di tengah kamera.');
        }
      } catch (scanError) {
        stopCamera();
        const detail = scanError instanceof Error ? scanError.message : 'Kesalahan tidak diketahui.';
        setSubmission({ message: `Pemindaian wajah gagal: ${detail}`, error: true });
        return;
      }
    }

    scanTimerRef.current = setTimeout(detectFace, 150);
  };

  const startFaceScan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!studentIdentifier.trim() || !session || cameraStarting || isScanning || submitting) return;

    setCameraStarting(true);
    setSubmission(null);
    setScanStatus('Menyiapkan pemindaian wajah...');
    consecutiveFaceFramesRef.current = 0;
    setFaceReady(false);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser ini tidak mendukung akses kamera.');
      }

      if (!landmarkerRef.current) {
        const { FaceLandmarker } = await import('@mediapipe/tasks-vision');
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
      setCameraStarting(false);
      setIsScanning(true);
      setScanStatus('Posisikan wajah di tengah kamera.');
      detectFace();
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
                <p className="text-xs text-slate-400">
                  QR/barcode akan divalidasi server. Setelah pemeriksaan kamera, pengajuan tetap menunggu konfirmasi guru.
                </p>
                <button
                  type="submit"
                  disabled={cameraStarting || submitting || !studentIdentifier.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cameraStarting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  {cameraStarting ? 'Menyiapkan kamera...' : 'Periksa wajah dengan kamera'}
                </button>
                {submitting && (
                  <p role="status" className="flex items-center gap-2 text-sm text-slate-300">
                    <Loader2 className="h-4 w-4 animate-spin" /> Mengirim pengajuan ke antrean guru...
                  </p>
                )}
              </form>
            )}

            {(isScanning || cameraStarting) && (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-slate-700 bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    aria-label="Pratinjau kamera untuk pemindaian wajah"
                    className={`aspect-video w-full -scale-x-100 object-cover ${isScanning ? '' : 'invisible'}`}
                  />
                  {cameraStarting && (
                    <p className="flex items-center justify-center gap-2 p-5 text-sm text-slate-300">
                      <Loader2 className="h-4 w-4 animate-spin" /> Membuka kamera...
                    </p>
                  )}
                </div>
                <p role="status" className="flex items-center gap-2 text-sm text-slate-200">
                  <ScanFace className={`h-5 w-5 shrink-0 ${faceReady ? 'text-emerald-300' : 'text-cyan-300'}`} />
                  {scanStatus}
                </p>
                {isScanning && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void submitAttendanceRequest()}
                      disabled={!faceReady || attendanceRequestRef.current}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Ajukan ke guru
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                    >
                      <Square className="h-4 w-4" /> Hentikan kamera
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-blue-300/20 bg-blue-950/30 p-3 text-xs text-blue-100">
              Kamera hanya menunjukkan satu wajah terdeteksi dengan posisi sesuai. Foto tidak dikirim atau disimpan;
              ini bukan pencocokan identitas, bukti siswa asli, maupun perlindungan dari pemalsuan. Guru tetap harus
              memeriksa pengajuan sebelum presensi dicatat.
            </div>

            {submission && (
              <div
                role={submission.error ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
                  submission.error
                    ? 'border-rose-300/30 bg-rose-950/40 text-rose-200'
                    : 'border-emerald-300/30 bg-emerald-950/40 text-emerald-100'
                }`}
              >
                {submission.error ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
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
