import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  QrCode,
  RotateCcw,
  Square
} from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { callAPI, formatTanggal, getTeacherSchedule } from '../services/api';
import { speakAttendanceSuccess } from '../services/voiceService';
import type { Siswa, StatusPresensi, TeachingSchedule } from '../types';
import {
  getDemoClock,
  getDemoSchedules,
  getDemoStudents,
  isScheduleActiveAt,
  subscribeToDemoClock,
  type DemoClockValue
} from '../services/attendanceDemo';

interface PresensiMapelViewProps {
  guruNama: string;
  userRole: string;
}

interface RowState {
  nomorQr: string;
  nama: string;
  status: StatusPresensi;
  keterangan: string;
  metode: 'Observasi' | 'Barcode';
}

interface Notice {
  message: string;
  isError: boolean;
}

const STATUS_OPTIONS: { value: StatusPresensi; label: string; activeClass: string }[] = [
  {
    value: 'Hadir',
    label: 'Hadir',
    activeClass: 'border-emerald-700 bg-emerald-700 text-white'
  },
  {
    value: 'Izin',
    label: 'Izin',
    activeClass: 'border-sky-700 bg-sky-700 text-white'
  },
  {
    value: 'Sakit',
    label: 'Sakit',
    activeClass: 'border-purple-700 bg-purple-700 text-white'
  },
  {
    value: 'Alpa',
    label: 'Alpa',
    activeClass: 'border-rose-700 bg-rose-700 text-white'
  }
];

function scheduleKey(schedule: TeachingSchedule): string {
  return [
    schedule.guru.toLowerCase(),
    schedule.mapel.toLowerCase(),
    schedule.kelas.toLowerCase(),
    schedule.hari.toLowerCase(),
    schedule.jamMulai,
    schedule.jamSelesai
  ].join('|');
}

export const PresensiMapelView: React.FC<PresensiMapelViewProps> = ({ guruNama, userRole }) => {
  const isAdmin = userRole.toLowerCase() === 'admin';
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loadingSiswa, setLoadingSiswa] = useState(true);
  const [scheduleList, setScheduleList] = useState<TeachingSchedule[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [scheduleError, setScheduleError] = useState('');
  const [demoClock, setDemoClock] = useState<DemoClockValue | null>(getDemoClock());
  const [selectedScheduleKey, setSelectedScheduleKey] = useState('');
  const [mode, setMode] = useState<'onscreen' | 'barcode'>('onscreen');
  const [rows, setRows] = useState<RowState[]>([]);
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [scannerBusy, setScannerBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [barcodeLog, setBarcodeLog] = useState<string[]>([]);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerBusyRef = useRef(false);

  const selectedScheduleBase =
    scheduleList.find((schedule) => scheduleKey(schedule) === selectedScheduleKey) ||
    scheduleList[0] ||
    null;
  const selectedSchedule = selectedScheduleBase
    ? { ...selectedScheduleBase, activeNow: isScheduleActiveAt(selectedScheduleBase, demoClock) }
    : null;
  const scheduleIsOpen = Boolean(selectedSchedule?.activeNow);

  const loadSchedule = async () => {
    if (demoClock) {
      const sorted = getDemoSchedules(guruNama).sort((a, b) =>
        `${a.hari}-${a.jamMulai}-${a.mapel}`.localeCompare(`${b.hari}-${b.jamMulai}-${b.mapel}`)
      );
      setScheduleList(sorted);
      setSelectedScheduleKey((current) =>
        sorted.some((schedule) => scheduleKey(schedule) === current)
          ? current
          : scheduleKey(sorted[0])
      );
      setScheduleError('');
      setLoadingSchedule(false);
      return;
    }

    const response = await getTeacherSchedule();
    if (response.success && Array.isArray(response.data)) {
      const sorted = [...response.data].sort((a, b) =>
        `${a.hari}-${a.jamMulai}-${a.mapel}`.localeCompare(`${b.hari}-${b.jamMulai}-${b.mapel}`)
      );
      setScheduleList(sorted);
      setSelectedScheduleKey((current) => {
        if (sorted.some((schedule) => scheduleKey(schedule) === current)) return current;
        const preferred = sorted.find((schedule) => schedule.activeNow) || sorted[0];
        return preferred ? scheduleKey(preferred) : '';
      });
      setScheduleError('');
    } else {
      setScheduleList([]);
      setSelectedScheduleKey('');
      setScheduleError(response.message || 'Jadwal mengajar tidak dapat dimuat.');
    }
    setLoadingSchedule(false);
  };

  useEffect(() => {
    const unsubscribe = subscribeToDemoClock(() => setDemoClock(getDemoClock()));
    void loadSchedule();
    const interval = window.setInterval(() => void loadSchedule(), 30_000);
    return () => {
      window.clearInterval(interval);
      unsubscribe();
      const scanner = scannerRef.current;
      if (scanner?.isScanning) {
        void scanner
          .stop()
          .catch((error: unknown) => {
            console.warn('Scanner barcode mapel gagal dihentikan:', error);
          })
          .finally(() => {
            try {
              scanner.clear();
            } catch (error) {
              console.warn('Scanner barcode mapel gagal dibersihkan:', error);
            }
          });
      }
    };
  }, [demoClock]);

  useEffect(() => {
    let mounted = true;
    if (!selectedSchedule) {
      setSiswaList([]);
      setRows([]);
      setLoadingSiswa(false);
      return () => {
        mounted = false;
      };
    }

    setLoadingSiswa(true);
    const loadStudents = async () => {
      if (demoClock) {
        const demoStudents = getDemoStudents(selectedSchedule.kelas);
        setSiswaList(demoStudents);
        setRows(
          demoStudents.map((student) => ({
            nomorQr: student.nomorQr,
            nama: student.nama,
            status: 'Hadir',
            keterangan: '',
            metode: 'Observasi'
          }))
        );
        setLoadingSiswa(false);
        return;
      }

      const response = await callAPI('getDaftarSiswa', { kelas: selectedSchedule.kelas });
      if (!mounted) return;
      if (response.success && Array.isArray(response.data)) {
        setSiswaList(response.data);
        setRows(
          response.data.map((student: Siswa) => ({
            nomorQr: student.nomorQr,
            nama: student.nama,
            status: 'Hadir',
            keterangan: '',
            metode: 'Observasi'
          }))
        );
      } else {
        setNotice({
          message: response.message || 'Daftar siswa tidak dapat dimuat.',
          isError: true
        });
        setSiswaList([]);
        setRows([]);
      }
      setLoadingSiswa(false);
    };
    void loadStudents();
    return () => {
      mounted = false;
    };
  }, [selectedSchedule?.kelas, demoClock]);

  useEffect(() => {
    if (!selectedSchedule) return;
    setRows((current) =>
      current.map((row) => ({
        ...row,
        status: mode === 'barcode' ? 'Alpa' : 'Hadir',
        keterangan: '',
        metode: 'Observasi'
      }))
    );
    setConfirmChecked(false);
    setBarcodeLog([]);
    setNotice(null);
  }, [selectedScheduleKey, mode]);

  const rekapCepat = useMemo(() => {
    const count: Record<StatusPresensi, number> = {
      Hadir: 0,
      Terlambat: 0,
      Izin: 0,
      Sakit: 0,
      Alpa: 0
    };
    rows.forEach((row) => {
      count[row.status] += 1;
    });
    return count;
  }, [rows]);

  const setStatusRow = (nomorQr: string, status: StatusPresensi) => {
    setConfirmChecked(false);
    setRows((previous) =>
      previous.map((row) =>
        row.nomorQr === nomorQr ? { ...row, status, metode: 'Observasi' } : row
      )
    );
  };

  const setKeteranganRow = (nomorQr: string, keterangan: string) => {
    setRows((previous) =>
      previous.map((row) => (row.nomorQr === nomorQr ? { ...row, keterangan } : row))
    );
  };

  const tandaiSemuaHadir = () => {
    setConfirmChecked(false);
    setRows((previous) =>
      previous.map((row) => ({ ...row, status: 'Hadir', metode: 'Observasi' }))
    );
  };

  const handleSubmit = async () => {
    if (!selectedSchedule || !scheduleIsOpen) {
      setNotice({
        message: 'Presensi hanya tersedia pada jadwal mengajar yang sedang aktif.',
        isError: true
      });
      return;
    }
    if (!rows.length) {
      setNotice({ message: 'Belum ada data siswa yang dimuat.', isError: true });
      return;
    }
    if (!confirmChecked) {
      setNotice({
        message: 'Centang konfirmasi validasi kehadiran sebelum menyimpan.',
        isError: true
      });
      return;
    }
    if (demoClock) {
      setNotice({
        message: 'Simulasi berhasil. Tidak ada data presensi yang dikirim atau disimpan.',
        isError: false
      });
      setConfirmChecked(false);
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      const response = await callAPI('simpanPresensiMapel', {
        mapel: selectedSchedule.mapel,
        guru: selectedSchedule.guru,
        kelas: selectedSchedule.kelas,
        records: rows.map((row) => ({
          nomorQr: row.nomorQr,
          status: row.status,
          keterangan: row.keterangan,
          metode: row.metode
        }))
      });
      if (response.success) {
        setNotice({ message: response.message || 'Presensi mapel tersimpan.', isError: false });
        setConfirmChecked(false);
      } else {
        setNotice({
          message: response.message || 'Gagal menyimpan presensi mapel.',
          isError: true
        });
      }
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? error.message
            : 'Terjadi kesalahan saat menyimpan presensi.',
        isError: true
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBarcode = async (decodedText: string) => {
    if (!selectedSchedule || !scheduleIsOpen || scannerBusyRef.current) return;
    const code = decodedText.trim();
    if (!code) return;

    if (demoClock) {
      scannerBusyRef.current = true;
      setScannerBusy(true);
      const student = siswaList.find(
        (item) =>
          item.nomorQr.toLowerCase() === code.toLowerCase() ||
          String(item.barcode || item.nomorQr).toLowerCase() === code.toLowerCase()
      );
      if (!student) {
        setNotice({
          message: 'Kode demo tidak dikenal. Coba DEMO-001, DEMO-002, atau DEMO-003.',
          isError: true
        });
      } else {
        setRows((previous) =>
          previous.map((row) =>
            row.nomorQr === student.nomorQr
              ? { ...row, status: 'Hadir', metode: 'Barcode' }
              : row
          )
        );
        setBarcodeLog((previous) => [student.nama, ...previous].slice(0, 5));
        void speakAttendanceSuccess(student.nama);
        setNotice({
          message: `Simulasi barcode berhasil untuk ${student.nama}; tidak ada data disimpan.`,
          isError: false
        });
      }
      window.setTimeout(() => {
        scannerBusyRef.current = false;
        setScannerBusy(false);
      }, 900);
      return;
    }

    scannerBusyRef.current = true;
    setScannerBusy(true);
    setNotice({ message: `Memproses barcode ${code}...`, isError: false });
    try {
      const response = await callAPI('simpanPresensiMapelBarcode', {
        nomorQr: code,
        mapel: selectedSchedule.mapel,
        guru: selectedSchedule.guru,
        kelas: selectedSchedule.kelas
      });
      if (response.success) {
        if (response.duplicate) {
          setNotice({
            message: response.message || 'Siswa sudah tercatat pada jadwal ini.',
            isError: true
          });
        } else {
          const student = siswaList.find(
            (item) =>
              item.nomorQr.toLowerCase() === code.toLowerCase() ||
              String(item.barcode || item.nomorQr).toLowerCase() === code.toLowerCase()
          );
          if (student) {
            setRows((previous) =>
              previous.map((row) =>
                row.nomorQr === student.nomorQr
                  ? { ...row, status: 'Hadir', metode: 'Barcode' }
                  : row
              )
            );
          }
          const attendedName = response.nama || student?.nama || code;
          setBarcodeLog((previous) => [attendedName, ...previous].slice(0, 5));
          void speakAttendanceSuccess(attendedName);
          setNotice({
            message: response.message || 'Presensi barcode berhasil dicatat.',
            isError: false
          });
        }
      } else {
        setNotice({ message: response.message || 'Barcode tidak dapat dicatat.', isError: true });
      }
    } catch (error) {
      setNotice({
        message: error instanceof Error ? error.message : 'Kesalahan saat memproses barcode.',
        isError: true
      });
    } finally {
      window.setTimeout(() => {
        scannerBusyRef.current = false;
        setScannerBusy(false);
      }, 900);
    }
  };

  const startScanner = async () => {
    if (!selectedSchedule || !scheduleIsOpen || scannerActive) return;
    setNotice(null);
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('mapel-barcode-reader', {
          verbose: false,
          useBarCodeDetectorIfSupported: true,
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.CODE_93,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.CODABAR,
            Html5QrcodeSupportedFormats.ITF,
            Html5QrcodeSupportedFormats.DATA_MATRIX
          ]
        });
      }
      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 12, qrbox: { width: 240, height: 240 }, aspectRatio: 1 },
        (decodedText) => void handleBarcode(decodedText),
        () => undefined
      );
      setScannerActive(true);
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? `Kamera barcode tidak dapat dibuka: ${error.message}`
            : 'Kamera barcode tidak dapat dibuka. Periksa izin kamera.',
        isError: true
      });
    }
  };

  const stopScanner = async () => {
    const scanner = scannerRef.current;
    if (!scanner?.isScanning) {
      setScannerActive(false);
      return;
    }
    try {
      await scanner.stop();
      scanner.clear();
      setScannerActive(false);
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? `Scanner gagal dihentikan: ${error.message}`
            : 'Scanner gagal dihentikan.',
        isError: true
      });
    }
  };

  useEffect(() => {
    if (!scheduleIsOpen && scannerActive) void stopScanner();
  }, [scheduleIsOpen, scannerActive]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <ClipboardCheck aria-hidden="true" className="h-7 w-7 text-sky-700" />
          Presensi Per Mata Pelajaran
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Guru membuka mata pelajaran sesuai jadwal yang ditugaskan. Absensi dibuka 15 menit sebelum pelajaran hingga jam selesai (WIB).
        </p>
      </header>

      <section className="surface-card space-y-3.5 p-5 sm:p-6">
        <label htmlFor="teachingSchedule" className="block text-xs font-bold text-slate-800">
          Jadwal Mengajar {isAdmin ? '(pilih guru dan mata pelajaran)' : ''}
        </label>
        {loadingSchedule ? (
          <p role="status" className="flex items-center gap-2 text-sm text-slate-600">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" /> Memuat
            jadwal guru...
          </p>
        ) : scheduleList.length > 0 ? (
          <select
            id="teachingSchedule"
            value={selectedSchedule ? scheduleKey(selectedSchedule) : ''}
            onChange={(event) => {
              if (scannerActive) void stopScanner();
              setSelectedScheduleKey(event.target.value);
            }}
            className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
          >
            {scheduleList.map((schedule) => (
              <option key={scheduleKey(schedule)} value={scheduleKey(schedule)}>
                {isAdmin ? `${schedule.guru} · ` : ''}
                {schedule.mapel} · {schedule.kelas} · {schedule.hari} {schedule.jamMulai} s.d.{' '}
                {schedule.jamSelesai}
                {isScheduleActiveAt(schedule, demoClock) ? ' (Aktif Sekarang)' : ''}
              </option>
            ))}
          </select>
        ) : (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-900">
            {scheduleError ||
              'Belum ada jadwal yang ditugaskan. Hubungi Admin untuk mengisi tab Jadwal Mengajar.'}
          </p>
        )}
        {scheduleError && scheduleList.length > 0 && (
          <p role="alert" className="text-sm font-semibold text-rose-800">
            {scheduleError}
          </p>
        )}
        {selectedSchedule && (
          <p className="text-xs text-slate-600">
            Guru: <span className="font-bold text-slate-900">{selectedSchedule.guru}</span>
            {' · '}Kelas {selectedSchedule.kelas}
            {' · '}Tanggal {demoClock ? demoClock.date : formatTanggal()}
          </p>
        )}
        {demoClock && (
          <p
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-semibold text-amber-900"
          >
            Mode simulasi · {demoClock.date} {demoClock.time} WIB · Data jadwal/siswa contoh; penyimpanan presensi dinonaktifkan.
          </p>
        )}
        {!loadingSchedule && selectedSchedule && !scheduleIsOpen && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-900">
            Absensi belum dibuka. Jadwal ini aktif mulai 15 menit sebelum jam pelajaran hingga jam selesai.
          </p>
        )}
      </section>

      {selectedSchedule && scheduleIsOpen && (
        <section className="surface-card space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={mode === 'onscreen'}
              disabled={mode === 'barcode' && barcodeLog.length > 0}
              onClick={() => {
                if (scannerActive) void stopScanner();
                setMode('onscreen');
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${
                mode === 'onscreen'
                  ? 'bg-sky-700 text-white shadow-2xs'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck aria-hidden="true" className="h-4 w-4" /> Absen di Layar
            </button>
            <button
              type="button"
              aria-pressed={mode === 'barcode'}
              onClick={() => {
                if (scannerActive) void stopScanner();
                setMode('barcode');
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                mode === 'barcode'
                  ? 'bg-sky-700 text-white shadow-2xs'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <QrCode aria-hidden="true" className="h-4 w-4" /> Absen Barcode
            </button>
          </div>

          {mode === 'barcode' ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-700">
                Pindai kartu siswa untuk mencatat Hadir langsung pada mata pelajaran{' '}
                <strong className="text-slate-900">{selectedSchedule.mapel}</strong>. Pemindaian
                ulang tidak membuat catatan ganda.
              </p>
              {demoClock && (
                <p className="text-xs font-semibold text-amber-800">
                  Untuk simulasi pindai gunakan kode DEMO-001, DEMO-002, atau DEMO-003.
                </p>
              )}
              <div
                id="mapel-barcode-reader"
                className="mx-auto min-h-0 w-full max-w-md overflow-hidden rounded-2xl border border-slate-300 bg-slate-950"
              />
              <div className="flex flex-wrap items-center gap-2">
                {!scannerActive ? (
                  <button
                    type="button"
                    onClick={() => void startScanner()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-800"
                  >
                    <Barcode aria-hidden="true" className="h-4 w-4" /> Mulai Pindai Barcode
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void stopScanner()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-800 hover:bg-rose-100"
                  >
                    <Square aria-hidden="true" className="h-4 w-4" /> Hentikan Kamera
                  </button>
                )}
                {scannerBusy && (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" />
                )}
              </div>
              {barcodeLog.length > 0 && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                  <p className="font-bold">Pemindaian berhasil pada sesi ini</p>
                  <p className="mt-1 text-xs text-emerald-900">
                    Presensi barcode tersimpan langsung. Metode layar dinonaktifkan agar catatan pertemuan ini tidak tergandakan.
                  </p>
                  <ul className="mt-1.5 list-inside list-disc text-xs font-semibold">
                    {barcodeLog.map((name, index) => (
                      <li key={`${name}-${index}`}>{name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
                  <span>{rows.length} Siswa</span>
                  <span className="text-emerald-800">Hadir {rekapCepat.Hadir}</span>
                  <span className="text-sky-800">Izin {rekapCepat.Izin}</span>
                  <span className="text-purple-700">Sakit {rekapCepat.Sakit}</span>
                  <span className="text-rose-800">Alpa {rekapCepat.Alpa}</span>
                </div>
                <button
                  type="button"
                  onClick={tandaiSemuaHadir}
                  disabled={loadingSiswa || rows.length === 0}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-40"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Tandai Semua Hadir
                </button>
              </div>

              {loadingSiswa ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm font-medium text-slate-600">
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" />{' '}
                  Memuat data siswa...
                </div>
              ) : rows.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-600">
                  Belum ada data siswa terdaftar di kelas {selectedSchedule.kelas}.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-bold text-slate-700">
                        <th scope="col" className="w-10 px-4 py-3">
                          No
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Nama Siswa
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Status Kehadiran
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Keterangan
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rows.map((row, index) => (
                        <tr key={row.nomorQr} className="hover:bg-slate-50/80">
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">{row.nama}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {STATUS_OPTIONS.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={row.status === option.value}
                                  onClick={() => setStatusRow(row.nomorQr, option.value)}
                                  className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-bold transition ${
                                    row.status === option.value
                                      ? option.activeClass
                                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                                  }`}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              aria-label={`Keterangan untuk ${row.nama}`}
                              value={row.keterangan}
                              onChange={(event) =>
                                setKeteranganRow(row.nomorQr, event.target.value)
                              }
                              placeholder={
                                row.status === 'Hadir' ? 'Opsional' : 'Tulis alasan singkat'
                              }
                              className="control-input min-h-[36px] w-full px-2.5 py-1.5 text-xs"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <div className="surface-subcard flex items-start gap-3 p-3.5 text-sm text-slate-700">
                  <input
                    id="mapelConfirmCheckbox"
                    type="checkbox"
                    checked={confirmChecked}
                    onChange={(event) => setConfirmChecked(event.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700"
                  />
                  <label htmlFor="mapelConfirmCheckbox" className="leading-relaxed">
                    Saya,{' '}
                    <span className="font-bold text-slate-900">
                      {selectedSchedule.guru || guruNama}
                    </span>
                    , mengonfirmasi data kehadiran{' '}
                    <span className="font-bold text-sky-800">{selectedSchedule.mapel}</span> kelas{' '}
                    {selectedSchedule.kelas}.
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={submitting || loadingSiswa || rows.length === 0}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-45"
                >
                  {submitting ? (
                    <>
                      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Menyimpan
                      Presensi...
                    </>
                  ) : (
                    <>
                      <ClipboardCheck aria-hidden="true" className="h-4 w-4" />{' '}
                      {demoClock
                        ? 'Uji Konfirmasi (Tanpa Menyimpan)'
                        : 'Konfirmasi & Simpan Presensi Mapel'}
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {notice && (
        <div
          role={notice.isError ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs font-semibold ${
            notice.isError
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
          }`}
        >
          {notice.isError ? (
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          ) : (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            />
          )}
          <span>{notice.message}</span>
        </div>
      )}
    </div>
  );
};
