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
  { value: 'Hadir', label: 'Hadir', activeClass: 'bg-emerald-600 border-emerald-600 text-white' },
  { value: 'Izin', label: 'Izin', activeClass: 'bg-blue-600 border-blue-600 text-white' },
  { value: 'Sakit', label: 'Sakit', activeClass: 'bg-purple-600 border-purple-600 text-white' },
  { value: 'Alpa', label: 'Alpa', activeClass: 'bg-rose-600 border-rose-600 text-white' }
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

  const selectedScheduleBase = scheduleList.find((schedule) => scheduleKey(schedule) === selectedScheduleKey)
    || scheduleList[0]
    || null;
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
        void scanner.stop().catch((error: unknown) => {
          console.warn('Scanner barcode mapel gagal dihentikan:', error);
        }).finally(() => {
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
      return () => { mounted = false; };
    }

    setLoadingSiswa(true);
    const loadStudents = async () => {
      if (demoClock) {
        const demoStudents = getDemoStudents(selectedSchedule.kelas);
        setSiswaList(demoStudents);
        setRows(demoStudents.map((student) => ({
          nomorQr: student.nomorQr,
          nama: student.nama,
          status: 'Hadir',
          keterangan: '',
          metode: 'Observasi'
        })));
        setLoadingSiswa(false);
        return;
      }

      const response = await callAPI('getDaftarSiswa', { kelas: selectedSchedule.kelas });
      if (!mounted) return;
      if (response.success && Array.isArray(response.data)) {
        setSiswaList(response.data);
        setRows(response.data.map((student: Siswa) => ({
          nomorQr: student.nomorQr,
          nama: student.nama,
          status: 'Hadir',
          keterangan: '',
          metode: 'Observasi'
        })));
      } else {
        setNotice({ message: response.message || 'Daftar siswa tidak dapat dimuat.', isError: true });
        setSiswaList([]);
        setRows([]);
      }
      setLoadingSiswa(false);
    };
    void loadStudents();
    return () => { mounted = false; };
  }, [selectedSchedule?.kelas, demoClock]);

  useEffect(() => {
    if (!selectedSchedule) return;
    setRows((current) => current.map((row) => ({
      ...row,
      status: mode === 'barcode' ? 'Alpa' : 'Hadir',
      keterangan: '',
      metode: 'Observasi'
    })));
    setConfirmChecked(false);
    setBarcodeLog([]);
    setNotice(null);
  }, [selectedScheduleKey, mode]);

  const rekapCepat = useMemo(() => {
    const count: Record<StatusPresensi, number> = { Hadir: 0, Terlambat: 0, Izin: 0, Sakit: 0, Alpa: 0 };
    rows.forEach((row) => { count[row.status] += 1; });
    return count;
  }, [rows]);

  const setStatusRow = (nomorQr: string, status: StatusPresensi) => {
    setConfirmChecked(false);
    setRows((previous) => previous.map((row) =>
      row.nomorQr === nomorQr ? { ...row, status, metode: 'Observasi' } : row
    ));
  };

  const setKeteranganRow = (nomorQr: string, keterangan: string) => {
    setRows((previous) => previous.map((row) => row.nomorQr === nomorQr ? { ...row, keterangan } : row));
  };

  const tandaiSemuaHadir = () => {
    setConfirmChecked(false);
    setRows((previous) => previous.map((row) => ({ ...row, status: 'Hadir', metode: 'Observasi' })));
  };

  const handleSubmit = async () => {
    if (!selectedSchedule || !scheduleIsOpen) {
      setNotice({ message: 'Presensi hanya tersedia pada jadwal mengajar yang sedang aktif.', isError: true });
      return;
    }
    if (!rows.length) {
      setNotice({ message: 'Belum ada data siswa yang dimuat.', isError: true });
      return;
    }
    if (!confirmChecked) {
      setNotice({ message: 'Centang konfirmasi validasi kehadiran sebelum menyimpan.', isError: true });
      return;
    }
    if (demoClock) {
      setNotice({ message: 'Simulasi berhasil. Tidak ada data presensi yang dikirim atau disimpan.', isError: false });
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
        setNotice({ message: response.message || 'Gagal menyimpan presensi mapel.', isError: true });
      }
    } catch (error) {
      setNotice({
        message: error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan presensi.',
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
      const student = siswaList.find((item) =>
        item.nomorQr.toLowerCase() === code.toLowerCase() ||
        String(item.barcode || item.nomorQr).toLowerCase() === code.toLowerCase()
      );
      if (!student) {
        setNotice({ message: 'Kode demo tidak dikenal. Coba DEMO-001, DEMO-002, atau DEMO-003.', isError: true });
      } else {
        setRows((previous) => previous.map((row) =>
          row.nomorQr === student.nomorQr ? { ...row, status: 'Hadir', metode: 'Barcode' } : row
        ));
        setBarcodeLog((previous) => [student.nama, ...previous].slice(0, 5));
        setNotice({ message: `Simulasi barcode berhasil untuk ${student.nama}; tidak ada data disimpan.`, isError: false });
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
          setNotice({ message: response.message || 'Siswa sudah tercatat pada jadwal ini.', isError: true });
        } else {
          const student = siswaList.find((item) =>
            item.nomorQr.toLowerCase() === code.toLowerCase() ||
            String(item.barcode || item.nomorQr).toLowerCase() === code.toLowerCase()
          );
          if (student) {
            setRows((previous) => previous.map((row) =>
              row.nomorQr === student.nomorQr ? { ...row, status: 'Hadir', metode: 'Barcode' } : row
            ));
          }
          setBarcodeLog((previous) => [response.nama || code, ...previous].slice(0, 5));
          setNotice({ message: response.message || 'Presensi barcode berhasil dicatat.', isError: false });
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
        message: error instanceof Error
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
        message: error instanceof Error ? `Scanner gagal dihentikan: ${error.message}` : 'Scanner gagal dihentikan.',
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
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-800">
          <ClipboardCheck className="h-6 w-6 text-blue-600" />
          Presensi Per Mata Pelajaran
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Guru hanya dapat membuka mapel pada jadwal yang ditugaskan. Absensi dibuka 15 menit sebelum pelajaran sampai jam selesai (WIB).
        </p>
      </header>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <label htmlFor="teachingSchedule" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Jadwal mengajar {isAdmin ? '(pilih guru dan mapel)' : ''}
        </label>
        {loadingSchedule ? (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat jadwal guru...
          </p>
        ) : scheduleList.length > 0 ? (
          <select
            id="teachingSchedule"
            value={selectedSchedule ? scheduleKey(selectedSchedule) : ''}
            onChange={(event) => {
              if (scannerActive) void stopScanner();
              setSelectedScheduleKey(event.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-hidden focus:ring-2 focus:ring-blue-500"
          >
            {scheduleList.map((schedule) => (
              <option key={scheduleKey(schedule)} value={scheduleKey(schedule)}>
                {isAdmin ? `${schedule.guru} · ` : ''}{schedule.mapel} · {schedule.kelas} · {schedule.hari} {schedule.jamMulai}–{schedule.jamSelesai}
                {isScheduleActiveAt(schedule, demoClock) ? ' · BISA ABSEN SEKARANG' : ''}
              </option>
            ))}
          </select>
        ) : (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {scheduleError || 'Belum ada jadwal yang ditugaskan. Minta Admin mengisi tab Jadwal Mengajar.'}
          </p>
        )}
        {scheduleError && scheduleList.length > 0 && (
          <p role="alert" className="text-sm text-rose-700">{scheduleError}</p>
        )}
        {selectedSchedule && (
          <p className="text-xs text-slate-500">
            Guru: <span className="font-semibold text-slate-700">{selectedSchedule.guru}</span>
            {' · '}Kelas {selectedSchedule.kelas}
            {' · '}Tanggal {demoClock ? demoClock.date : formatTanggal()}
          </p>
        )}
        {demoClock && (
          <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
            MODE DEMO · {demoClock.date} {demoClock.time} WIB · Data jadwal/siswa contoh; penyimpanan presensi dinonaktifkan.
          </p>
        )}
        {!loadingSchedule && selectedSchedule && !scheduleIsOpen && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Absensi belum dibuka. Jadwal ini hanya aktif mulai 15 menit sebelum jam pelajaran hingga jam selesai.
          </p>
        )}
      </section>

      {selectedSchedule && scheduleIsOpen && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={mode === 'barcode' && barcodeLog.length > 0}
              onClick={() => {
                if (scannerActive) void stopScanner();
                setMode('onscreen');
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
                mode === 'onscreen' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" /> Absen di layar
            </button>
            <button
              type="button"
              onClick={() => {
                if (scannerActive) void stopScanner();
                setMode('barcode');
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
                mode === 'barcode' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <QrCode className="h-4 w-4" /> Absen barcode
            </button>
          </div>

          {mode === 'barcode' ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Scan kartu siswa untuk mencatat Hadir langsung pada mapel {selectedSchedule.mapel}. Scan ulang tidak membuat catatan duplikat.
              </p>
              {demoClock && (
                <p className="text-xs text-amber-800">Untuk simulasi scan gunakan kode DEMO-001, DEMO-002, atau DEMO-003.</p>
              )}
              <div id="mapel-barcode-reader" className="mx-auto min-h-0 w-full max-w-md overflow-hidden rounded-xl bg-slate-950" />
              <div className="flex flex-wrap items-center gap-2">
                {!scannerActive ? (
                  <button
                    type="button"
                    onClick={() => void startScanner()}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    <Barcode className="h-4 w-4" /> Mulai scan barcode
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void stopScanner()}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-700"
                  >
                    <Square className="h-4 w-4" /> Hentikan kamera
                  </button>
                )}
                {scannerBusy && <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />}
              </div>
              {barcodeLog.length > 0 && (
                <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                  <p className="font-bold">Scan berhasil pada sesi ini</p>
                  <p className="mt-1 text-xs">Presensi barcode tersimpan langsung. Metode layar dinonaktifkan agar catatan pertemuan ini tidak tergandakan.</p>
                  <ul className="mt-1 list-inside list-disc">
                    {barcodeLog.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                  <span>{rows.length} Siswa</span>
                  <span className="text-emerald-600">Hadir {rekapCepat.Hadir}</span>
                  <span className="text-blue-600">Izin {rekapCepat.Izin}</span>
                  <span className="text-purple-600">Sakit {rekapCepat.Sakit}</span>
                  <span className="text-rose-600">Alpa {rekapCepat.Alpa}</span>
                </div>
                <button
                  type="button"
                  onClick={tandaiSemuaHadir}
                  disabled={loadingSiswa || rows.length === 0}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-blue-600 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Tandai Semua Hadir
                </button>
              </div>

              {loadingSiswa ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin" /> Memuat data siswa...
                </div>
              ) : rows.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">Belum ada data siswa di kelas {selectedSchedule.kelas}.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="w-10 px-4 py-2.5">No</th>
                        <th className="px-4 py-2.5">Nama Siswa</th>
                        <th className="px-4 py-2.5">Status Kehadiran</th>
                        <th className="px-4 py-2.5">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row, index) => (
                        <tr key={row.nomorQr}>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{index + 1}</td>
                          <td className="px-4 py-2.5 font-semibold text-slate-800">{row.nama}</td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-wrap gap-1.5">
                              {STATUS_OPTIONS.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  onClick={() => setStatusRow(row.nomorQr, option.value)}
                                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                                    row.status === option.value
                                      ? option.activeClass
                                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <input
                              type="text"
                              value={row.keterangan}
                              onChange={(event) => setKeteranganRow(row.nomorQr, event.target.value)}
                              placeholder={row.status === 'Hadir' ? '-' : 'Keterangan (opsional)'}
                              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 outline-hidden focus:ring-2 focus:ring-blue-500"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-4 border-t border-slate-100 pt-4">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                  <input
                    id="mapelConfirmCheckbox"
                    type="checkbox"
                    checked={confirmChecked}
                    onChange={(event) => setConfirmChecked(event.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="mapelConfirmCheckbox" className="leading-relaxed">
                    Saya, <span className="font-semibold">{selectedSchedule.guru || guruNama}</span>, mengonfirmasi data kehadiran
                    {' '}<span className="font-semibold">{selectedSchedule.mapel}</span> kelas {selectedSchedule.kelas}.
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={submitting || loadingSiswa || rows.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 disabled:opacity-50"
                >
                  {submitting
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan Presensi...</>
                    : <><ClipboardCheck className="h-4 w-4" /> {demoClock ? 'Uji Konfirmasi (tanpa menyimpan)' : 'Konfirmasi & Simpan Presensi Mapel'}</>}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {notice && (
        <div role={notice.isError ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-semibold ${
          notice.isError
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}>
          {notice.isError
            ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{notice.message}</span>
        </div>
      )}
    </div>
  );
};
