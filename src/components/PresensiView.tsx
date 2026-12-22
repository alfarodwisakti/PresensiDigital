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
import { KioskPintuKelas } from './KioskPintuKelas';
import {
  prefetchVoiceAnnouncement,
  speakAttendanceDuplicate,
  speakAttendanceSuccess,
  stopVoiceAnnouncement
} from '../services/voiceService';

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
  const [kioskMode, setKioskMode] = useState(false);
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
    if (!isFullscreenScan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenScan(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreenScan]);

  useEffect(() => {
    void prefetchVoiceAnnouncement();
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
      stopVoiceAnnouncement();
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
        if (metode !== 'Wajah') {
          void speakAttendanceDuplicate(res.nama || payloadNama);
        }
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
      if (metode !== 'Wajah') {
        void speakAttendanceSuccess(studentName);
      }
      const recordedNomorQr = res.nomorQr || nomorQr;
      const attendanceMessage = `Presensi Berhasil: ${studentName} (${recordedNomorQr}), Status: ${finalStatus}`;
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
            : 'Server Supabase tidak mengirim status WhatsApp.'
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
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            Hadir
          </span>
        );
      case 'Terlambat':
        return (
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
            Terlambat
          </span>
        );
      case 'Izin':
        return (
          <span className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-800">
            Izin
          </span>
        );
      case 'Sakit':
        return (
          <span className="rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
            Sakit
          </span>
        );
      case 'Alpa':
        return (
          <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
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

  const handleMethodKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % methodTabs.length
        : (idx - 1 + methodTabs.length) % methodTabs.length;
    const nextTab = methodTabs[nextIdx];
    if (nextTab.id !== 'scan') {
      void stopScanner();
    }
    setActiveTab(nextTab.id);
    const btnId =
      nextTab.id === 'face'
        ? 'tabFaceBtn'
        : nextTab.id === 'scan'
          ? 'tabScanBtn'
          : 'tabManualBtn';
    document.getElementById(btnId)?.focus();
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Liquid Glass Sub-Method Switcher (R-10 Element #2, no eyebrow pill above H1) */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Presensi Harian Kelas {DEFAULT_KELAS}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Pilih verifikasi wajah 3D Face Mesh, pindai kode kartu QR, atau pencatatan manual petugas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Metode presensi harian"
          className="liquid-glass tab-scroller inline-flex self-start rounded-[18px] p-1.5 md:self-auto"
        >
          {methodTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            const btnId =
              tab.id === 'face'
                ? 'tabFaceBtn'
                : tab.id === 'scan'
                  ? 'tabScanBtn'
                  : 'tabManualBtn';
            return (
              <button
                key={tab.id}
                id={btnId}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={(e) => handleMethodKeyDown(e, idx)}
                onClick={() => {
                  if (tab.id !== 'scan') {
                    void stopScanner();
                  }
                  setActiveTab(tab.id);
                }}
                className={`group relative flex min-h-[42px] flex-none items-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:text-sm ${
                  selected
                    ? 'bg-sky-700 font-bold text-white shadow-2xs'
                    : 'font-semibold text-slate-700 hover:bg-white/80 hover:text-slate-900 active:bg-slate-200/60'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 ${
                    selected ? 'text-white' : 'text-slate-600 group-hover:text-sky-700'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={
            activeTab === 'face'
              ? 'tabFaceBtn'
              : activeTab === 'scan'
                ? 'tabScanBtn'
                : 'tabManualBtn'
          }
          className="space-y-4 lg:col-span-7"
        >
          {activeTab === 'face' ? (
            kioskMode ? (
              <KioskPintuKelas onAttendance={handleAttendance} onExit={() => setKioskMode(false)} />
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setKioskMode(true)}
                  className="min-h-[44px] w-full rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800"
                >
                  Mode Kios Pintu Kelas (layar penuh + papan 32 siswa)
                </button>
                <PresensiWajahHarian onAttendance={handleAttendance} />
              </div>
            )
          ) : activeTab === 'scan' ? (
            <div className="surface-card space-y-4 p-5 sm:p-6">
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
                    className="control-input min-h-[44px] w-full px-3.5 py-2 text-xs font-semibold sm:text-sm"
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 sm:text-sm"
                  >
                    <Video aria-hidden="true" className="h-4 w-4" />
                    <span>Mulai Kamera QR</span>
                  </button>
                ) : (
                  <button
                    id="btnStopScanner"
                    type="button"
                    onClick={stopScanner}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 active:bg-rose-200 sm:text-sm"
                  >
                    <Square aria-hidden="true" className="h-4 w-4" />
                    <span>Hentikan</span>
                  </button>
                )}

                <label className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100">
                  <Upload aria-hidden="true" className="h-3.5 w-3.5 text-sky-700" />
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
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 transition hover:bg-sky-100 active:bg-sky-200"
                >
                  <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Layar Penuh</span>
                </button>
              </div>

              <div
                className={
                  isFullscreenScan
                    ? 'fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col items-center justify-center bg-black'
                    : `relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border ${
                        isScanning
                          ? 'border-slate-800 bg-slate-950'
                          : 'border-slate-200 bg-slate-50'
                      }`
                }
              >
                {isFullscreenScan && (
                  <button
                    type="button"
                    onClick={() => setIsFullscreenScan(false)}
                    aria-label="Tutup layar penuh"
                    className="liquid-glass-dark safe-top absolute top-4 right-4 z-40 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-900/90"
                  >
                    <Minimize2 aria-hidden="true" className="h-4 w-4 text-sky-300" />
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
                      <span className="absolute top-0 left-0 h-9 w-9 rounded-tl-2xl border-t-3 border-l-3 border-sky-400" />
                      <span className="absolute top-0 right-0 h-9 w-9 rounded-tr-2xl border-t-3 border-r-3 border-sky-400" />
                      <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-2xl border-b-3 border-l-3 border-sky-400" />
                      <span className="absolute bottom-0 right-0 h-9 w-9 rounded-br-2xl border-b-3 border-r-3 border-sky-400" />
                    </div>
                  </div>
                )}

                {!isScanning && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 ring-1 ring-sky-200">
                      <Camera aria-hidden="true" className="h-7 w-7" />
                    </div>
                    <p className="text-base font-extrabold text-slate-900">
                      Pemindai QR &amp; Barcode Siap
                    </p>
                    <p className="mt-1 mb-5 max-w-xs text-xs text-slate-600">
                      Arahkan kartu identitas siswa ke tengah bingkai kamera.
                    </p>
                    <button
                      type="button"
                      onClick={startScanner}
                      className="min-h-[44px] rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900"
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
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                          torchOn
                            ? 'border-amber-300 bg-amber-400 text-slate-950'
                            : 'border-white/25 bg-slate-900/80 text-white hover:bg-slate-800'
                        }`}
                      >
                        {torchOn ? (
                          <Flashlight aria-hidden="true" className="h-5 w-5" />
                        ) : (
                          <FlashlightOff aria-hidden="true" className="h-5 w-5" />
                        )}
                      </button>
                    )}

                    {zoomSupported && zoomCaps && (
                      <div className="flex items-center gap-1 rounded-xl border border-white/25 bg-slate-900/80 px-1 py-1">
                        <button
                          type="button"
                          aria-label="Perkecil zoom"
                          onClick={() => handleZoomChange(zoomValue - zoomCaps.step)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-white transition hover:bg-white/20"
                        >
                          <ZoomOut aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <span className="w-10 select-none text-center font-mono text-[11px] font-bold text-white">
                          {zoomValue.toFixed(1)}x
                        </span>
                        <button
                          type="button"
                          aria-label="Perbesar zoom"
                          onClick={() => handleZoomChange(zoomValue + zoomCaps.step)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-white transition hover:bg-white/20"
                        >
                          <ZoomIn aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {isFullscreenScan && (
                  <div className="safe-bottom absolute bottom-5 left-1/2 z-20 max-w-[90%] -translate-x-1/2 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2 text-center text-xs font-medium text-white">
                    {scannerStatus}
                  </div>
                )}

                {isFullscreenScan && scanFeedback && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/85">
                    {scanFeedback.type === 'success' && (
                      <div className="animate-scan-pop flex flex-col items-center px-6 text-center">
                        <div className="relative mb-4 flex items-center justify-center">
                          <span className="animate-scan-ring absolute h-24 w-24 rounded-full border-4 border-emerald-400" />
                          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500">
                            <CheckCircle2 aria-hidden="true" className="h-14 w-14 text-slate-950" />
                          </div>
                        </div>
                        <p className="mb-1 text-2xl font-extrabold text-white">
                          {scanFeedback.nama || 'Presensi Berhasil'}
                        </p>
                        <p className="text-sm font-semibold text-emerald-300">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}

                    {scanFeedback.type === 'duplicate' && (
                      <div className="animate-scan-pop flex flex-col items-center px-6 text-center">
                        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-amber-500">
                          <Monitor aria-hidden="true" className="h-14 w-14 text-slate-950" />
                        </div>
                        <p className="mb-1 text-2xl font-extrabold text-white">
                          Hebat, {scanFeedback.nama || 'Siswa'}
                        </p>
                        <p className="text-sm font-semibold text-amber-300">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}

                    {scanFeedback.type === 'error' && (
                      <div className="animate-scan-shake flex flex-col items-center px-6 text-center">
                        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-rose-600">
                          <XCircle aria-hidden="true" className="h-14 w-14 text-white" />
                        </div>
                        <p className="mb-1 text-xl font-extrabold text-white">Pemindaian Gagal</p>
                        <p className="max-w-xs text-sm font-semibold text-rose-200">
                          {scanFeedback.message}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between px-1 text-xs text-slate-600">
                <span className="truncate font-medium">{scannerStatus}</span>
                <span className="ml-2 flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-600">
                  <Volume2 aria-hidden="true" className="h-3.5 w-3.5 text-sky-700" /> Audio Aktif
                </span>
              </div>

              {import.meta.env.DEV && siswaList.length > 0 && (
                <div className="border-t border-slate-200 pt-3.5">
                  <div className="mb-2 text-xs font-bold text-slate-700">
                    Uji Cepat Kode Siswa
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {siswaList.slice(0, 6).map((s) => (
                      <button
                        key={s.nomorQr}
                        type="button"
                        onClick={() => handleAttendance(s.nomorQr, 'Hadir', 'Scan', 'Simulasi Scan')}
                        className="min-h-[34px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800 transition hover:border-sky-600 hover:bg-sky-50 hover:text-sky-900"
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
              className="surface-card space-y-5 p-5 sm:p-6"
            >
              <div className="relative">
                <label
                  htmlFor="manualSearchInput"
                  className="mb-1.5 block text-xs font-bold text-slate-800"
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
                    className="control-input min-h-[44px] w-full py-2.5 pr-4 pl-10 text-sm font-medium"
                    required
                  />
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-500"
                  />
                </div>

                {showAutocomplete && filteredAutocomplete.length > 0 && (
                  <div className="absolute top-full right-0 left-0 z-20 mt-1.5 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-lg">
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
                        className="flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-sky-50"
                      >
                        <span className="font-semibold text-slate-900">{s.nama}</span>
                        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-sky-800">
                          {s.nomorQr}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <fieldset>
                <legend className="mb-1.5 block text-xs font-bold text-slate-800">
                  Status Kehadiran
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as StatusPresensi[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      aria-pressed={manualStatus === st}
                      onClick={() => {
                        setManualStatus(st);
                        setManualConfirmChecked(false);
                      }}
                      className={`min-h-[44px] rounded-xl py-2.5 px-3 text-center text-xs font-bold transition sm:text-sm ${
                        manualStatus === st
                          ? 'bg-sky-700 text-white shadow-2xs'
                          : 'border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="surface-subcard p-3.5">
                <p className="mb-2 text-xs font-bold text-sky-800">Validasi Petugas</p>
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    id="manualConfirmCheckbox"
                    type="checkbox"
                    checked={manualConfirmChecked}
                    onChange={(e) => setManualConfirmChecked(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700"
                  />
                  <span className="leading-relaxed">
                    Saya memverifikasi data siswa{' '}
                    <strong className="text-slate-900">{manualNama || 'belum dipilih'}</strong>{' '}
                    dengan status <strong className="text-sky-800">{manualStatus}</strong>.
                  </span>
                </label>
              </div>

              <div>
                <label
                  htmlFor="manualKetInput"
                  className="mb-1.5 block text-xs font-bold text-slate-800"
                >
                  Keterangan (Opsional)
                </label>
                <textarea
                  id="manualKetInput"
                  rows={2}
                  value={manualKeterangan}
                  onChange={(e) => setManualKeterangan(e.target.value)}
                  placeholder="Contoh: Surat izin dokter, kegiatan lomba sekolah, dsb."
                  className="control-input w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <button
                id="btnSubmitManual"
                type="submit"
                disabled={submittingManual || !manualNomorQr || !manualConfirmChecked}
                className="min-h-[46px] w-full rounded-xl bg-sky-700 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-45"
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
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              }`}
            >
              {notif.isError ? (
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
              ) : (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                />
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold">{notif.message}</p>
                <p className="mt-0.5 font-mono text-[11px] opacity-80">Waktu: {notif.time}</p>
              </div>
            </div>
          )}

          {scanResult && activeTab === 'scan' && (
            <section
              className={`rounded-2xl border p-4 ${
                scanResult.whatsappStatus === 'sent'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : scanResult.whatsappStatus === 'failed' ||
                      scanResult.whatsappStatus === 'not-sent'
                    ? 'border-rose-300 bg-rose-50 text-rose-950'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
              aria-live="polite"
            >
              <div className="flex items-start gap-3">
                {scanResult.whatsappStatus === 'sent' ? (
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                ) : scanResult.whatsappStatus === 'failed' ||
                  scanResult.whatsappStatus === 'not-sent' ? (
                  <XCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                ) : (
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">Hasil Presensi &amp; WhatsApp</h3>
                  <p className="mt-1 text-xs font-bold text-sky-800">{scanResult.nama}</p>
                  <p className="mt-1.5 text-sm text-slate-800">{scanResult.attendanceMessage}</p>
                  <p className="mt-1.5 text-xs font-bold text-slate-900">
                    WhatsApp:{' '}
                    {scanResult.whatsappStatus === 'sent'
                      ? 'Diterima Fonnte'
                      : scanResult.whatsappStatus === 'failed'
                        ? 'Gagal dikirim'
                        : scanResult.whatsappStatus === 'not-sent'
                          ? 'Tidak dikirim ulang'
                          : 'Belum dapat dipastikan'}
                  </p>
                  <p className="mt-1 break-words text-xs leading-relaxed text-slate-700">
                    {scanResult.whatsappMessage}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Stream: Session Logs */}
        <aside className="surface-card flex flex-col overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                <History aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Log Aktivitas Sesi</h2>
                <p className="text-[11px] text-slate-600">Rekaman langsung perangkat ini</p>
              </div>
            </div>
            <span className="tabular-nums rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800">
              {sessionLogs.length} Tercatat
            </span>
          </div>

          <div className="max-h-[480px] flex-1 divide-y divide-slate-200 overflow-y-auto px-5 py-2">
            {sessionLogs.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-600">
                <Clock aria-hidden="true" className="mx-auto mb-2.5 h-8 w-8 text-slate-400" />
                <p className="font-semibold text-slate-800">Belum ada presensi di sesi ini</p>
                <p className="mt-1 text-xs text-slate-600">
                  Hasil pemindaian wajah 3D atau QR akan langsung muncul di sini.
                </p>
              </div>
            ) : (
              sessionLogs.map((log, index) => (
                <div
                  key={`${log.nomorQr}-${index}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900">{log.nama}</div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-600">
                      <span className="font-bold text-sky-800">{log.nomorQr}</span>
                      <span>·</span>
                      <span>{log.metode}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {getStatusBadge(log.status)}
                    <div className="mt-1 font-mono text-[10px] text-slate-600">{log.jam}</div>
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
