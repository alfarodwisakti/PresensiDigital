import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Flashlight,
  FlashlightOff,
  History,
  Maximize2,
  Minimize2,
  Monitor,
  QrCode,
  ScanFace,
  Search,
  Square,
  Upload,
  UserCheck,
  Video,
  Volume2,
  XCircle,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  callAPI,
  formatTanggal,
  formatJam,
  DEFAULT_KELAS,
  saveDailyFaceAttendance
} from '../services/api';
import { Siswa, StatusPresensi, MetodePresensi } from '../types';
import { PresensiWajahHarian } from './PresensiWajahHarian';

interface SessionLogItem {
  nomorQr: string;
  nama: string;
  status: StatusPresensi;
  metode: MetodePresensi;
  jam: string;
}

interface ScanFeedback {
  type: 'success' | 'duplicate' | 'error';
  nama?: string;
  message: string;
}

interface ScanResultPopup {
  nama: string;
  attendanceMessage: string;
  whatsappStatus: 'sent' | 'failed' | 'unknown' | 'not-sent';
  whatsappMessage: string;
}

export const PresensiView: React.FC = () => {
  const scanSoundUrl = new URL('../../store-scanner-beep-sound-effect.mp3', import.meta.url).href;

  const [activeTab, setActiveTab] = useState<'face' | 'scan' | 'manual'>('face');
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [sessionLogs, setSessionLogs] = useState<SessionLogItem[]>([]);

  // QR Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scannerStatus, setScannerStatus] = useState<string>(
    'Tekan "Mulai Kamera QR" untuk memindai kartu siswa.'
  );
  const [notif, setNotif] = useState<{ message: string; isError: boolean; time: string } | null>(
    null
  );
  const [selectedFacing, setSelectedFacing] = useState<string>('environment');
  const [availableCameras, setAvailableCameras] = useState<Array<{ id: string; label: string }>>(
    []
  );
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const isCooldownRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const [isFullscreenScan, setIsFullscreenScan] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<ScanFeedback | null>(null);
  const [scanResult, setScanResult] = useState<ScanResultPopup | null>(null);
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [zoomSupported, setZoomSupported] = useState(false);
  const [zoomCaps, setZoomCaps] = useState<{ min: number; max: number; step: number } | null>(null);
  const [zoomValue, setZoomValue] = useState(1);

  // Manual Tab state
  const [manualQuery, setManualQuery] = useState('');
  const [manualNomorQr, setManualNomorQr] = useState('');
  const [manualNama, setManualNama] = useState('');
  const [manualStatus, setManualStatus] = useState<StatusPresensi>('Hadir');
  const [manualKeterangan, setManualKeterangan] = useState('');
  const [manualConfirmChecked, setManualConfirmChecked] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [submittingManual, setSubmittingManual] = useState(false);

  const playBeep = (isSuccess: boolean) => {
    try {
      const audio = new Audio(scanSoundUrl);
      audio.volume = 0.8;
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
      return;
    } catch {
      // Fallback ke Web Audio oscillator
    }

    try {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtor();
      }
      const audioCtx = audioContextRef.current;
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const duration = isSuccess ? 0.18 : 0.26;
      const startFrequency = isSuccess ? 820 : 260;
      const endFrequency = isSuccess ? 1180 : 180;

      osc.frequency.setValueAtTime(startFrequency, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFrequency, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Abaikan jika dibatasi sebelum interaksi pengguna
    }
  };

  const speak = (text: string) => {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 1.25;
      utterance.pitch = 1.1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Abaikan
    }
  };

  const triggerScanFeedback = (feedback: ScanFeedback, durationMs: number = 900) => {
    if (feedbackTimeoutRef.current) {
      clearTimeout(feedbackTimeoutRef.current);
    }
    setScanFeedback(feedback);
    feedbackTimeoutRef.current = setTimeout(() => {
      setScanFeedback(null);
    }, durationMs);
  };

  const refreshTrackCapabilities = () => {
    try {
      const caps: any = html5QrCodeRef.current?.getRunningTrackCapabilities?.();
      if (!caps) {
        setTorchSupported(false);
        setZoomSupported(false);
        return;
      }
      setTorchSupported(!!caps.torch);
      if (caps.zoom && typeof caps.zoom === 'object') {
        const min = caps.zoom.min ?? 1;
        const max = caps.zoom.max ?? 1;
        const step = caps.zoom.step || 0.1;
        if (max > min) {
          setZoomSupported(true);
          setZoomCaps({ min, max, step });
          const settings: any = html5QrCodeRef.current?.getRunningTrackSettings?.();
          setZoomValue(settings?.zoom ?? min);
        } else {
          setZoomSupported(false);
          setZoomCaps(null);
        }
      } else {
        setZoomSupported(false);
        setZoomCaps(null);
      }
    } catch {
      setTorchSupported(false);
      setZoomSupported(false);
    }
  };

  const toggleTorch = async () => {
    if (!html5QrCodeRef.current || !torchSupported) return;
    const next = !torchOn;
    try {
      await html5QrCodeRef.current.applyVideoConstraints({ advanced: [{ torch: next }] } as any);
      setTorchOn(next);
    } catch (err) {
      console.warn('Senter tidak didukung perangkat/browser ini:', err);
      setTorchSupported(false);
    }
  };

  const handleZoomChange = async (value: number) => {
    if (!html5QrCodeRef.current || !zoomSupported || !zoomCaps) return;
    const clamped = Math.min(zoomCaps.max, Math.max(zoomCaps.min, value));
    try {
      await html5QrCodeRef.current.applyVideoConstraints({ advanced: [{ zoom: clamped }] } as any);
      setZoomValue(clamped);
    } catch (err) {
      console.warn('Zoom gagal diterapkan:', err);
    }
  };

  useEffect(() => {
    const loadStudents = async () => {
      const res = await callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS });
      if (res.success && Array.isArray(res.data)) {
        setSiswaList(res.data);
      }
    };
    void loadStudents();

    if (navigator.mediaDevices && typeof Html5Qrcode !== 'undefined') {
      Html5Qrcode.getCameras()
        .then((devices) => {
          if (devices && devices.length) {
            setAvailableCameras(devices);
          }
        })
        .catch((err) => {
          console.warn('Kamera devices check:', err);
        });
    }

    return () => {
      const scanner = html5QrCodeRef.current;
      if (scanner) {
        void scanner
          .stop()
          .catch(() => undefined)
          .finally(() => {
            try {
              scanner.clear();
            } catch {
              // Abaikan
            }
          });
      }
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
        feedbackTimeoutRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const showNotification = (message: string, isError: boolean) => {
    setNotif({
      message,
      isError,
      time: formatJam()
    });
  };

  const handleAttendance = async (
    nomorQr: string,
    statusInput: StatusPresensi,
    metode: MetodePresensi,
    keterangan: string = '',
    options: {
      playSuccessSound?: boolean;
      playErrorSound?: boolean;
      faceDescriptor?: number[];
      faceMesh3d?: number[];
    } = {}
  ) => {
    const { playSuccessSound = true, playErrorSound = true } = options;
    const nowJam = formatJam();
    const student = siswaList.find((item) => {
      const targetQr = String(item.nomorQr ?? '').trim();
      const targetBarcode = String(item.barcode ?? item.nomorQr ?? '').trim();
      return targetQr === String(nomorQr).trim() || targetBarcode === String(nomorQr).trim();
    });

    const payloadNama = student?.nama || 'Tidak Diketahui';
    const payloadKelas = student?.kelas || DEFAULT_KELAS;
    const payloadNoOrtu = student?.noOrtu || '';

    const attendancePayload = {
      nomorQr,
      nama: payloadNama,
      status: statusInput,
      metode,
      keterangan,
      kelas: payloadKelas,
      tanggal: formatTanggal(),
      jam: nowJam,
      noOrtu: payloadNoOrtu
    };
    const res =
      metode === 'Wajah' && Array.isArray(options.faceDescriptor)
        ? await saveDailyFaceAttendance(payloadKelas, options.faceDescriptor, options.faceMesh3d)
        : await callAPI('simpanPresensi', attendancePayload);

    if (res.success) {
      if (res.duplicate) {
        showNotification(
          res.message || 'Siswa sudah presensi hari ini. WhatsApp tidak dikirim ulang.',
          true
        );
        if (metode === 'Scan') {
          setScanResult({
            nama: res.nama || payloadNama,
            attendanceMessage: res.message || 'Siswa sudah presensi hari ini.',
            whatsappStatus: 'not-sent',
            whatsappMessage:
              'Pesan WhatsApp tidak dikirim ulang untuk presensi yang sudah tercatat.'
          });
        }
        return res;
      }

      if (playSuccessSound) {
        playBeep(true);
      }
      const studentName = res.nama || 'Siswa';
      const finalStatus = res.status || statusInput;
      const recordedNomorQr = res.nomorQr || nomorQr;
      const attendanceMessage = `Presensi Berhasil: ${studentName} (${recordedNomorQr}) — Status: ${finalStatus}`;
      if (res.whatsapp && !res.whatsapp.success) {
        showNotification(
          `${attendanceMessage} · WhatsApp tidak terkirim: ${res.whatsapp.message}`,
          true
        );
      } else if (res.whatsapp?.success) {
        showNotification(`${attendanceMessage} · WhatsApp masuk antrean Fonnte.`, false);
      } else {
        showNotification(attendanceMessage, false);
      }
      if (metode === 'Scan') {
        setScanResult({
          nama: studentName,
          attendanceMessage: `Presensi ${finalStatus} berhasil dicatat.`,
          whatsappStatus: res.whatsapp
            ? res.whatsapp.success
              ? 'sent'
              : 'failed'
            : 'unknown',
          whatsappMessage: res.whatsapp
            ? res.whatsapp.success
              ? 'Permintaan pesan diterima Fonnte dan masuk antrean.'
              : res.whatsapp.message || 'Fonnte menolak permintaan pengiriman.'
            : 'Server tidak mengirim status WhatsApp. Pastikan Apps Script versi terbaru sudah di-deploy.'
        });
      }

      setSessionLogs((prev) => [
        {
          nomorQr: recordedNomorQr,
          nama: studentName,
          status: finalStatus,
          metode,
          jam: nowJam
        },
        ...prev
      ]);
    } else {
      if (playErrorSound) {
        playBeep(false);
      }
      showNotification(
        `${res.message || 'Gagal mencatat presensi'} (Kode: ${nomorQr || '3D Mesh'})`,
        true
      );
      if (metode === 'Scan') {
        setScanResult({
          nama: payloadNama,
          attendanceMessage: res.message || 'Presensi gagal dicatat.',
          whatsappStatus: 'unknown',
          whatsappMessage:
            'Status pengiriman WhatsApp tidak dapat dipastikan karena presensi gagal diproses.'
        });
      }
    }
    return res;
  };

  const startScanner = async () => {
    if (isScanning) return;
    setScannerStatus('Membuka kamera...');

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('reader');
      }

      const qrConfig = {
        fps: 15,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      };

      const cameraMode =
        selectedFacing.length > 20
          ? selectedFacing
          : { facingMode: selectedFacing === 'user' ? 'user' : 'environment' };

      await html5QrCodeRef.current.start(
        cameraMode,
        qrConfig,
        async (decodedText) => {
          if (isCooldownRef.current) return;
          const cleaned = String(decodedText || '').trim();
          if (!cleaned) return;

          isCooldownRef.current = true;
          setScannerStatus(`Memproses kode: ${cleaned}...`);

          try {
            const result = await handleAttendance(cleaned, 'Hadir', 'Scan', '', {
              playSuccessSound: false,
              playErrorSound: false
            });

            if (result.success && result.duplicate) {
              speak('Hebat!');
              triggerScanFeedback({
                type: 'duplicate',
                nama: result.nama,
                message: 'Sudah presensi hari ini'
              });
            } else if (result.success) {
              playBeep(true);
              triggerScanFeedback({
                type: 'success',
                nama: result.nama,
                message: result.status || 'Hadir'
              });
            } else {
              playBeep(false);
              triggerScanFeedback({
                type: 'error',
                message: result.message || 'Barcode/QR tidak dikenali.'
              });
            }
          } catch (error) {
            console.error('Gagal memproses hasil scan:', error);
            playBeep(false);
            triggerScanFeedback({
              type: 'error',
              message: 'Terjadi kesalahan saat memproses presensi.'
            });
          } finally {
            const cooldownDuration = isFullscreenScan ? 1100 : 900;
            window.setTimeout(() => {
              isCooldownRef.current = false;
              setScannerStatus('Scanner aktif. Arahkan barcode/QR ke kamera.');
            }, cooldownDuration);
          }
        },
        () => undefined
      );

      setIsScanning(true);
      setScannerStatus('Scanner aktif. Arahkan barcode atau QR Code ke dalam bingkai.');
      refreshTrackCapabilities();
    } catch (err: any) {
      console.error('Camera start error:', err);
      setIsScanning(false);
      const errName = err?.name || '';
      if (errName === 'NotAllowedError') {
        setScannerStatus('Izin kamera ditolak. Izinkan akses kamera pada browser Anda.');
      } else if (errName === 'NotFoundError') {
        setScannerStatus('Kamera tidak ditemukan pada perangkat ini.');
      } else {
        setScannerStatus(
          `Kamera tidak dapat dibuka (${err?.message || 'Gagal akses'}). Gunakan input manual.`
        );
      }
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        await html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn('Scanner stop error:', err);
      } finally {
        setIsScanning(false);
        setScannerStatus('Scanner dihentikan.');
        setIsFullscreenScan(false);
        setScanFeedback(null);
        setTorchOn(false);
        setTorchSupported(false);
        setZoomSupported(false);
        setZoomCaps(null);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScannerStatus('Memindai gambar yang diunggah...');
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('reader');
      }
      const decoded = await html5QrCodeRef.current.scanFile(file, true);
      const cleaned = String(decoded || '').trim();
      if (cleaned) {
        await handleAttendance(cleaned, 'Hadir', 'Scan', 'Upload Barcode');
      }
    } catch {
      showNotification('Barcode/QR tidak terdeteksi pada gambar yang diunggah.', true);
    } finally {
      e.target.value = '';
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNomorQr) {
      showNotification('Pilih siswa dari daftar pencarian terlebih dahulu.', true);
      return;
    }

    if (!manualConfirmChecked) {
      showNotification('Centang konfirmasi data siswa sebelum menyimpan presensi manual.', true);
      return;
    }

    setSubmittingManual(true);
    const res = await handleAttendance(manualNomorQr, manualStatus, 'Manual', manualKeterangan);
    setSubmittingManual(false);

    if (res.success) {
      setManualQuery('');
      setManualNomorQr('');
      setManualNama('');
      setManualKeterangan('');
      setManualStatus('Hadir');
      setManualConfirmChecked(false);
    }
  };

  const filteredAutocomplete =
    manualQuery.trim() === ''
      ? []
      : siswaList
          .filter((s) => {
            const q = manualQuery.toLowerCase();
            return s.nama.toLowerCase().includes(q) || s.nomorQr.toLowerCase().includes(q);
          })
          .slice(0, 6);

  const getStatusBadge = (status: StatusPresensi) => {
    switch (status) {
      case 'Hadir':
        return (
          <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Hadir
          </span>
        );
      case 'Terlambat':
        return (
          <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-inset ring-amber-400/30">
            Terlambat
          </span>
        );
      case 'Izin':
        return (
          <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-xs font-bold text-sky-300 ring-1 ring-inset ring-sky-400/30">
            Izin
          </span>
        );
      case 'Sakit':
        return (
          <span className="rounded-full bg-violet-400/15 px-2.5 py-0.5 text-xs font-bold text-violet-300 ring-1 ring-inset ring-violet-400/30">
            Sakit
          </span>
        );
      case 'Alpa':
        return (
          <span className="rounded-full bg-rose-400/15 px-2.5 py-0.5 text-xs font-bold text-rose-300 ring-1 ring-inset ring-rose-400/30">
            Alpa
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  const methodTabs = [
    { id: 'face' as const, label: '3D Face Mesh', icon: ScanFace },
    { id: 'scan' as const, label: 'QR / Barcode', icon: QrCode },
    { id: 'manual' as const, label: 'Input Manual', icon: UserCheck }
  ];

  return (
    <div className="space-y-6">
      {/* Studio Header & Sculpted Sub-Method Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
            Terminal Kehadiran Harian
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Presensi Kelas {DEFAULT_KELAS}
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Pilih pemindaian biometrik 3D Face Mesh, kode kartu QR, atau pencatatan manual petugas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Metode presensi harian"
          className="tab-scroller inline-flex self-start rounded-2xl border border-white/[0.09] bg-slate-950/75 p-1.5 backdrop-blur-xl md:self-auto"
        >
          {methodTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={
                  tab.id === 'face'
                    ? 'tabFaceBtn'
                    : tab.id === 'scan'
                      ? 'tabScanBtn'
                      : 'tabManualBtn'
                }
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  if (tab.id !== 'scan') {
                    void stopScanner();
                  }
                  setActiveTab(tab.id);
                }}
                className={`group relative flex flex-none items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  selected
                    ? 'bg-gradient-to-b from-cyan-400/20 to-blue-500/12 text-white shadow-[0_6px_18px_-4px_rgba(34,211,238,0.3)] ring-1 ring-inset ring-cyan-300/35'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform duration-200 ${
                    selected
                      ? 'scale-105 text-cyan-300'
                      : 'text-slate-400 group-hover:-translate-y-0.5 group-hover:text-cyan-200'
                  }`}
                />
                <span>{tab.label}</span>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-0 border-b-2 border-cyan-300"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {activeTab === 'face' ? (
            <PresensiWajahHarian onAttendance={handleAttendance} />
          ) : activeTab === 'scan' ? (
            <div className="surface-card space-y-4 rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="min-w-[190px] flex-1">
                  <label htmlFor="cameraSelector" className="sr-only">
                    Pilih lensa kamera QR
                  </label>
                  <select
                    id="cameraSelector"
                    value={selectedFacing}
                    onChange={(e) => setSelectedFacing(e.target.value)}
                    disabled={isScanning}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-slate-100 outline-hidden focus:ring-2 focus:ring-cyan-400/50 sm:text-sm"
                  >
                    <option value="environment">Kamera Belakang (Utama)</option>
                    <option value="user">Kamera Depan (Selfie)</option>
                    {availableCameras.map((cam) => (
                      <option key={cam.id} value={cam.id}>
                        {cam.label || `Kamera ${cam.id.slice(0, 8)}`}
                      </option>
                    ))}
                  </select>
                </div>

                {!isScanning ? (
                  <button
                    id="btnStartScanner"
                    type="button"
                    onClick={startScanner}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_8px_20px_rgba(34,211,238,0.25)] transition hover:brightness-110 sm:text-sm"
                  >
                    <Video aria-hidden="true" className="h-4 w-4" />
                    <span>Mulai Kamera QR</span>
                  </button>
                ) : (
                  <button
                    id="btnStopScanner"
                    type="button"
                    onClick={stopScanner}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-200 ring-1 ring-inset ring-rose-400/35 transition hover:bg-rose-500/30 sm:text-sm"
                  >
                    <Square aria-hidden="true" className="h-4 w-4" />
                    <span>Hentikan</span>
                  </button>
                )}

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1]">
                  <Upload aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Unggah QR</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                </label>

                <button
                  type="button"
                  id="btnFullscreenScan"
                  onClick={() => {
                    if (!isScanning) {
                      void startScanner();
                    }
                    setIsFullscreenScan(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400/12 px-3.5 py-2 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/30 transition hover:bg-cyan-400/20"
                >
                  <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Layar Penuh</span>
                </button>
              </div>

              <div
                className={
                  isFullscreenScan
                    ? 'fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col items-center justify-center bg-black'
                    : 'relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-950'
                }
              >
                {isFullscreenScan && (
                  <button
                    type="button"
                    onClick={() => setIsFullscreenScan(false)}
                    aria-label="Tutup layar penuh"
                    className="safe-top absolute top-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    <Minimize2 aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                    <span>Tutup Layar Penuh</span>
                  </button>
                )}

                <div
                  id="reader"
                  className={isFullscreenScan ? 'h-full w-full max-w-none' : 'h-full w-full max-w-[420px]'}
                />

                {isFullscreenScan && isScanning && !scanFeedback && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                    <div className="relative h-64 w-64 sm:h-80 sm:w-80">
                      <span className="absolute top-0 left-0 h-9 w-9 rounded-tl-3xl border-t-3 border-l-3 border-cyan-400" />
                      <span className="absolute top-0 right-0 h-9 w-9 rounded-tr-3xl border-t-3 border-r-3 border-cyan-400" />
                      <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-3xl border-b-3 border-l-3 border-cyan-400" />
                      <span className="absolute bottom-0 right-0 h-9 w-9 rounded-br-3xl border-b-3 border-r-3 border-cyan-400" />
                    </div>
                  </div>
                )}

                {!isScanning && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/92 p-6 text-center">
                    <div className="mb-4 flex h-15 w-15 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-300/30">
                      <Camera aria-hidden="true" className="h-7 w-7" />
                    </div>
                    <p className="text-base font-bold text-white">Pemindai QR &amp; Barcode Siap</p>
                    <p className="mt-1 mb-5 max-w-xs text-xs text-slate-400">
                      Arahkan kartu identitas siswa ke tengah bingkai kamera.
                    </p>
                    <button
                      type="button"
                      onClick={startScanner}
                      className="rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_8px_22px_rgba(34,211,238,0.28)] transition hover:brightness-110"
                    >
                      Aktifkan Kamera QR
                    </button>
                  </div>
                )}

                {isFullscreenScan && isScanning && (torchSupported || zoomSupported) && (
                  <div className="absolute bottom-20 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
                    {torchSupported && (
                      <button
                        type="button"
                        onClick={toggleTorch}
                        aria-label="Senter"
                        className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                          torchOn
                            ? 'border-amber-300 bg-amber-400 text-slate-900'
                            : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {torchOn ? (
                          <Flashlight className="h-5 w-5" />
                        ) : (
                          <FlashlightOff className="h-5 w-5" />
                        )}
                      </button>
                    )}

                    {zoomSupported && zoomCaps && (
                      <div className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-1 py-1 backdrop-blur-sm">
                        <button
                          type="button"
                          aria-label="Perkecil zoom"
                          onClick={() => handleZoomChange(zoomValue - zoomCaps.step)}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/20"
                        >
                          <ZoomOut className="h-4 w-4" />
                        </button>
                        <span className="w-9 select-none text-center font-mono text-[11px] font-bold text-white">
                          {zoomValue.toFixed(1)}x
                        </span>
                        <button
                          type="button"
                          aria-label="Perbesar zoom"
                          onClick={() => handleZoomChange(zoomValue + zoomCaps.step)}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/20"
                        >
                          <ZoomIn className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {isFullscreenScan && (
                  <div className="safe-bottom absolute bottom-5 left-1/2 z-20 max-w-[90%] -translate-x-1/2 rounded-full border border-white/15 bg-slate-950/75 px-4 py-2 text-center text-xs font-medium text-white backdrop-blur-md">
                    {scannerStatus}
                  </div>
                )}

                {isFullscreenScan && scanFeedback && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
                    {scanFeedback.type === 'success' && (
                      <div className="animate-scan-pop flex flex-col items-center px-6 text-center">
                        <div className="relative mb-4 flex items-center justify-center">
                          <span className="animate-scan-ring absolute h-24 w-24 rounded-full border-4 border-emerald-400" />
                          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40">
                            <CheckCircle2 className="h-14 w-14 text-slate-950" />
                          </div>
                        </div>
                        <p className="mb-1 text-2xl font-black text-white">
                          {scanFeedback.nama || 'Presensi Berhasil'}
                        </p>
                        <p className="text-sm font-semibold text-emerald-300">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}

                    {scanFeedback.type === 'duplicate' && (
                      <div className="animate-scan-pop flex flex-col items-center px-6 text-center">
                        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-amber-500 shadow-lg shadow-amber-500/40">
                          <Monitor className="h-14 w-14 text-slate-950" />
                        </div>
                        <p className="mb-1 text-2xl font-black text-white">
                          Hebat, {scanFeedback.nama || 'Siswa'}!
                        </p>
                        <p className="text-sm font-semibold text-amber-300">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}

                    {scanFeedback.type === 'error' && (
                      <div className="animate-scan-shake flex flex-col items-center px-6 text-center">
                        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-rose-600 shadow-lg shadow-rose-600/40">
                          <XCircle className="h-14 w-14 text-white" />
                        </div>
                        <p className="mb-1 text-xl font-black text-white">Gagal</p>
                        <p className="max-w-xs text-sm font-semibold text-rose-300">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between px-1 text-xs text-slate-400">
                <span className="truncate font-medium">{scannerStatus}</span>
                <span className="ml-2 flex shrink-0 items-center gap-1 text-[11px] text-slate-500">
                  <Volume2 aria-hidden="true" className="h-3.5 w-3.5 text-cyan-400" /> Audio Aktif
                </span>
              </div>

              {siswaList.length > 0 && (
                <div className="border-t border-white/[0.08] pt-3.5">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Uji Cepat Kode Siswa
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {siswaList.slice(0, 6).map((s) => (
                      <button
                        key={s.nomorQr}
                        type="button"
                        onClick={() => handleAttendance(s.nomorQr, 'Hadir', 'Scan', 'Simulasi Scan')}
                        className="rounded-lg bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300 ring-1 ring-inset ring-white/10 transition hover:bg-cyan-400/15 hover:text-cyan-200 hover:ring-cyan-300/30"
                      >
                        {s.nomorQr} · {s.nama.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleManualSubmit}
              className="surface-card space-y-5 rounded-3xl p-5 sm:p-6"
            >
              <div className="relative">
                <label
                  htmlFor="manualSearchInput"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Cari Nama Siswa atau Nomor QR
                </label>
                <div className="relative">
                  <input
                    id="manualSearchInput"
                    type="text"
                    placeholder="Ketik nama atau nomor QR (contoh: 2408001)..."
                    value={manualQuery}
                    onChange={(e) => {
                      setManualQuery(e.target.value);
                      setManualConfirmChecked(false);
                      setShowAutocomplete(true);
                      if (manualNomorQr && e.target.value !== `${manualNama} (${manualNomorQr})`) {
                        setManualNomorQr('');
                        setManualNama('');
                      }
                    }}
                    onFocus={() => setShowAutocomplete(true)}
                    className="w-full rounded-xl border border-white/12 bg-slate-950/70 py-2.5 pr-4 pl-10 text-sm font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50"
                    required
                  />
                  <Search
                    aria-hidden="true"
                    className="absolute top-3 left-3.5 h-4 w-4 text-slate-400"
                  />
                </div>

                {showAutocomplete && filteredAutocomplete.length > 0 && (
                  <div className="absolute top-full right-0 left-0 z-20 mt-1.5 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/15 bg-slate-900/98 shadow-2xl backdrop-blur-xl">
                    {filteredAutocomplete.map((s) => (
                      <button
                        key={s.nomorQr}
                        type="button"
                        onClick={() => {
                          setManualNomorQr(s.nomorQr);
                          setManualNama(s.nama);
                          setManualQuery(`${s.nama} (${s.nomorQr})`);
                          setManualConfirmChecked(false);
                          setShowAutocomplete(false);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-cyan-400/12"
                      >
                        <span className="font-semibold text-slate-100">{s.nama}</span>
                        <span className="rounded-md bg-cyan-400/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                          {s.nomorQr}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Status Kehadiran
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as StatusPresensi[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setManualStatus(st);
                        setManualConfirmChecked(false);
                      }}
                      className={`rounded-xl py-2.5 px-3 text-center text-xs font-bold transition sm:text-sm ${
                        manualStatus === st
                          ? 'bg-cyan-400 text-slate-950 shadow-[0_6px_18px_rgba(34,211,238,0.28)]'
                          : 'bg-white/[0.04] text-slate-300 ring-1 ring-inset ring-white/10 hover:bg-white/[0.09]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="surface-subcard rounded-2xl p-3.5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Validasi Petugas
                </p>
                <label className="flex items-start gap-3 text-sm text-slate-300">
                  <input
                    id="manualConfirmCheckbox"
                    type="checkbox"
                    checked={manualConfirmChecked}
                    onChange={(e) => setManualConfirmChecked(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
                  />
                  <span className="leading-relaxed">
                    Saya memverifikasi data siswa{' '}
                    <strong className="text-white">{manualNama || 'belum dipilih'}</strong> dengan
                    status <strong className="text-cyan-300">{manualStatus}</strong>.
                  </span>
                </label>
              </div>

              <div>
                <label
                  htmlFor="manualKetInput"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Keterangan (Opsional)
                </label>
                <textarea
                  id="manualKetInput"
                  rows={2}
                  value={manualKeterangan}
                  onChange={(e) => setManualKeterangan(e.target.value)}
                  placeholder="Contoh: Surat izin dokter, kegiatan lomba sekolah, dsb."
                  className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50"
                />
              </div>

              <button
                id="btnSubmitManual"
                type="submit"
                disabled={submittingManual || !manualNomorQr || !manualConfirmChecked}
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 py-3 text-sm font-extrabold text-slate-950 shadow-[0_10px_28px_rgba(34,211,238,0.28)] transition hover:brightness-110 disabled:opacity-45"
              >
                {submittingManual ? 'Menyimpan Presensi...' : 'Konfirmasi & Simpan Presensi'}
              </button>
            </form>
          )}

          {notif && (
            <div
              role={notif.isError ? 'alert' : 'status'}
              className={`flex items-start gap-3 rounded-2xl border p-4 ${
                notif.isError
                  ? 'border-rose-400/30 bg-rose-500/12 text-rose-200'
                  : 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200'
              }`}
            >
              {notif.isError ? (
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                />
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold">{notif.message}</p>
                <p className="mt-0.5 font-mono text-[11px] opacity-75">Waktu: {notif.time}</p>
              </div>
            </div>
          )}

          {scanResult && activeTab === 'scan' && (
            <section
              className={`rounded-2xl border p-4 ${
                scanResult.whatsappStatus === 'sent'
                  ? 'border-emerald-400/30 bg-emerald-500/10'
                  : scanResult.whatsappStatus === 'failed' ||
                      scanResult.whatsappStatus === 'not-sent'
                    ? 'border-rose-400/30 bg-rose-500/10'
                    : 'border-amber-400/30 bg-amber-500/10'
              }`}
              aria-live="polite"
            >
              <div className="flex items-start gap-3">
                {scanResult.whatsappStatus === 'sent' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : scanResult.whatsappStatus === 'failed' ||
                  scanResult.whatsappStatus === 'not-sent' ? (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-white">Hasil Presensi &amp; WhatsApp</h3>
                  <p className="mt-1 text-xs font-semibold text-cyan-200">{scanResult.nama}</p>
                  <p className="mt-1.5 text-sm text-slate-200">{scanResult.attendanceMessage}</p>
                  <p className="mt-1.5 text-xs font-bold text-slate-100">
                    WhatsApp:{' '}
                    {scanResult.whatsappStatus === 'sent'
                      ? 'Diterima Fonnte'
                      : scanResult.whatsappStatus === 'failed'
                        ? 'Gagal dikirim'
                        : scanResult.whatsappStatus === 'not-sent'
                          ? 'Tidak dikirim ulang'
                          : 'Belum dapat dipastikan'}
                  </p>
                  <p className="mt-1 break-words text-xs leading-relaxed text-slate-400">
                    {scanResult.whatsappMessage}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Stream: Session Logs */}
        <aside className="surface-card flex flex-col overflow-hidden rounded-3xl lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="icon-halo flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
                <History aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-white">Log Aktivitas Sesi</h2>
                <p className="text-[11px] text-slate-400">Rekaman langsung perangkat ini</p>
              </div>
            </div>
            <span className="tabular-nums rounded-full bg-cyan-400/12 px-2.5 py-1 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
              {sessionLogs.length} Tercatat
            </span>
          </div>

          <div className="max-h-[480px] flex-1 divide-y divide-white/[0.06] overflow-y-auto px-5 py-2">
            {sessionLogs.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400">
                <Clock aria-hidden="true" className="mx-auto mb-2.5 h-8 w-8 text-slate-600" />
                Belum ada presensi tercatat pada sesi aktif ini.
              </div>
            ) : (
              sessionLogs.map((log, index) => (
                <div
                  key={`${log.nomorQr}-${index}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-100">{log.nama}</div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                      <span className="text-cyan-300">{log.nomorQr}</span>
                      <span>•</span>
                      <span>{log.metode}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {getStatusBadge(log.status)}
                    <div className="mt-1 font-mono text-[10px] text-slate-500">{log.jam}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
