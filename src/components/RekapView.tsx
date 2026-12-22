import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  HelpCircle,
  Loader2,
  Search,
  WifiOff,
  XCircle
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS, isTeacherRole } from '../services/api';
import { RekapMapelSection } from './RekapMapelSection';
import {
  downloadDailyAttendancePdf,
  downloadWeeklyAttendancePdf
} from '../services/attendanceReportPdf';
import type { WeeklyPdfPage } from '../services/attendanceReportPdf';
import type { RekapPeriodeData } from '../types';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';

interface RekapViewProps {
  userRole?: string;
  guruNama?: string;
}

function parseLocalDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getIsoWeek(date: Date): number {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const weekday = (utcDate.getUTCDay() + 6) % 7;
  utcDate.setUTCDate(utcDate.getUTCDate() - weekday + 3);
  const firstThursday = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 4));
  return (
    1 + Math.round((utcDate.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000))
  );
}

export const RekapView: React.FC<RekapViewProps> = ({ userRole, guruNama = 'Guru' }) => {
  const isTeacher = isTeacherRole(userRole);
  const isAdmin = (userRole || '').toLowerCase() === 'admin';
  const [rekapMode, setRekapMode] = useState<'daily' | 'subject'>(() =>
    isTeacher ? 'subject' : 'daily'
  );
  const formatDateInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 6);

  const [tglMulai, setTglMulai] = useState(formatDateInput(weekAgo));
  const [tglSelesai, setTglSelesai] = useState(formatDateInput(today));
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<RekapPeriodeData>({
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    perSiswa: []
  });

  const loadRekap = async () => {
    setLoading(true);
    try {
      const res = await callAPI('getRekapPeriode', {
        mulai: tglMulai,
        selesai: tglSelesai,
        kelas: DEFAULT_KELAS
      });

      if (res.success && res.data) {
        setData(res.data);
        setSyncError(null);
      } else {
        setSyncError(res.message || 'Gagal memuat data dari server.');
      }
    } catch (err) {
      console.error('Gagal memuat rekap:', err);
      setSyncError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTeacher || rekapMode !== 'daily') return;
    void loadRekap();

    const channel = supabase
      ?.channel(CLASS_REALTIME_TOPIC)
      .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
        void loadRekap();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'presensi8g_attendance' }, () => {
        void loadRekap();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void loadRekap();
      });

    return () => {
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, [tglMulai, tglSelesai, isTeacher, rekapMode]);

  const setPreset = (type: 'today' | '7days' | 'month') => {
    const now = new Date();
    if (type === 'today') {
      setTglMulai(formatDateInput(now));
      setTglSelesai(formatDateInput(now));
    } else if (type === '7days') {
      const past = new Date();
      past.setDate(now.getDate() - 6);
      setTglMulai(formatDateInput(past));
      setTglSelesai(formatDateInput(now));
    } else if (type === 'month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      setTglMulai(formatDateInput(startOfMonth));
      setTglSelesai(formatDateInput(now));
    }
  };

  const normalizeSearch = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

  const filteredStudents = data.perSiswa.filter((s) => {
    const q = normalizeSearch(searchQuery);
    if (!q) return true;
    return normalizeSearch(s.nama).includes(q) || normalizeSearch(s.nomorQr).includes(q);
  });

  const reportRows = filteredStudents;

  const exportToPdf = async () => {
    if (syncError) {
      alert(`Rekap belum tersinkron dengan server: ${syncError}`);
      return;
    }
    if (reportRows.length === 0) {
      alert('Tidak ada data siswa untuk diekspor pada filter pencarian ini.');
      return;
    }

    setExportingPdf(true);
    try {
      const startDate = parseLocalDate(tglMulai);
      const endDate = parseLocalDate(tglSelesai);
      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        startDate > endDate
      ) {
        alert('Rentang tanggal tidak valid. Pastikan tanggal awal tidak melewati tanggal akhir.');
        return;
      }

      const academicYearStart =
        startDate.getMonth() >= 6 ? startDate.getFullYear() : startDate.getFullYear() - 1;
      const academicYear = `${academicYearStart}/${academicYearStart + 1}`;

      if (tglMulai === tglSelesai) {
        downloadDailyAttendancePdf({
          date: startDate,
          className: DEFAULT_KELAS,
          academicYear,
          students: reportRows
        });
      } else {
        const dates: Date[] = [];
        const cursor = new Date(startDate);
        while (cursor <= endDate) {
          const weekday = cursor.getDay();
          if (weekday >= 1 && weekday <= 5) dates.push(new Date(cursor));
          cursor.setDate(cursor.getDate() + 1);
        }

        if (dates.length === 0) {
          alert('Rentang tanggal ini tidak memuat hari sekolah (Senin sampai Jumat).');
          return;
        }

        const weeks = new Map<string, Date[]>();
        dates.forEach((date) => {
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
          const key = toDateKey(weekStart);
          weeks.set(key, [...(weeks.get(key) || []), date]);
        });

        const selectedStudents = new Set(
          reportRows.map((student) => student.nomorQr.toLowerCase())
        );
        const pdfWeeks: WeeklyPdfPage[] = [];
        for (const weekDates of weeks.values()) {
          const firstDate = toDateKey(weekDates[0]);
          const lastDate = toDateKey(weekDates[weekDates.length - 1]);
          const periodResponse = await callAPI('getRekapPeriode', {
            mulai: firstDate,
            selesai: lastDate,
            kelas: DEFAULT_KELAS
          });

          if (
            !periodResponse.success ||
            !periodResponse.data ||
            !Array.isArray(periodResponse.data.perSiswa)
          ) {
            throw new Error(
              periodResponse.message || `Gagal memuat rekap minggu ${getIsoWeek(weekDates[0])}.`
            );
          }
          const weeklyStudents = (periodResponse.data as RekapPeriodeData).perSiswa.filter(
            (student) => selectedStudents.has(student.nomorQr.toLowerCase())
          );
          if (weeklyStudents.length === 0) {
            throw new Error(`Tidak ada data siswa untuk minggu ${getIsoWeek(weekDates[0])}.`);
          }

          pdfWeeks.push({
            dates: weekDates,
            weekNumber: getIsoWeek(weekDates[0]),
            monthName: weekDates[0].toLocaleDateString('id-ID', { month: 'long' }),
            year: weekDates[0].getFullYear(),
            students: weeklyStudents
          });
        }

        downloadWeeklyAttendancePdf({
          startDate: tglMulai,
          endDate: tglSelesai,
          className: DEFAULT_KELAS,
          academicYear,
          weeks: pdfWeeks
        });
      }
    } catch (error) {
      console.error('Gagal membuat rekap PDF:', error);
      alert(
        error instanceof Error
          ? `Gagal membuat rekap PDF: ${error.message}`
          : 'Gagal membuat rekap PDF.'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const totalLogs = data.totalHadir + data.totalIzin + data.totalSakit + data.totalAlpa;
  const persenHadirOverall = totalLogs > 0 ? Math.round((data.totalHadir / totalLogs) * 100) : 0;
  const isVisitor = userRole === 'Pengunjung';

  const getStatusPill = (persen: number) => {
    if (persen < 75) {
      return (
        <span className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
          Perlu Perhatian
        </span>
      );
    }
    if (persen < 90) {
      return (
        <span className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          Cukup Baik
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
        Sangat Baik
      </span>
    );
  };

  if (isTeacher) {
    return (
      <div className="mx-auto max-w-6xl">
        <RekapMapelSection userRole={userRole} guruNama={guruNama} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Jenis laporan rekapitulasi"
            className="liquid-glass inline-flex rounded-[18px] p-1.5"
          >
            <button
              id="tabRekapDaily"
              type="button"
              role="tab"
              aria-selected={rekapMode === 'daily'}
              aria-controls="panelRekapActive"
              tabIndex={rekapMode === 'daily' ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  setRekapMode('subject');
                  document.getElementById('tabRekapSubject')?.focus();
                }
              }}
              onClick={() => setRekapMode('daily')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:text-sm ${
                rekapMode === 'daily'
                  ? 'bg-sky-700 font-bold text-white shadow-2xs'
                  : 'font-semibold text-slate-700 hover:bg-white/80 hover:text-slate-900'
              }`}
            >
              <ClipboardList aria-hidden="true" className="h-4 w-4" />
              <span>Rekap Harian Kelas</span>
            </button>
            <button
              id="tabRekapSubject"
              type="button"
              role="tab"
              aria-selected={rekapMode === 'subject'}
              aria-controls="panelRekapActive"
              tabIndex={rekapMode === 'subject' ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  setRekapMode('daily');
                  document.getElementById('tabRekapDaily')?.focus();
                }
              }}
              onClick={() => setRekapMode('subject')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:text-sm ${
                rekapMode === 'subject'
                  ? 'bg-sky-700 font-bold text-white shadow-2xs'
                  : 'font-semibold text-slate-700 hover:bg-white/80 hover:text-slate-900'
              }`}
            >
              <BookOpenCheck aria-hidden="true" className="h-4 w-4" />
              <span>Rekap Per Mata Pelajaran</span>
            </button>
          </div>
        </div>
      )}

      {rekapMode === 'subject' && isAdmin ? (
        <div id="panelRekapActive" role="tabpanel" aria-labelledby="tabRekapSubject">
          <RekapMapelSection userRole={userRole} guruNama={guruNama} />
        </div>
      ) : (
        <div id="panelRekapActive" role="tabpanel" aria-labelledby="tabRekapDaily" className="space-y-6">
      {syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950"
        >
          <div className="flex items-start gap-3">
            <WifiOff aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <div>
              <p className="font-bold">Tidak terhubung ke server pusat</p>
              <p className="mt-0.5 text-xs text-rose-800">
                {syncError} Rekap yang tampil mungkin belum tersinkron dengan perangkat lain.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadRekap()}
            className="min-h-[38px] rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {isVisitor ? 'Rekap Kehadiran Publik' : `Rekap Presensi Kelas ${DEFAULT_KELAS}`}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Periode laporan {tglMulai} sampai {tglSelesai}
          </p>
        </div>

        <button
          id="btnExportPdf"
          type="button"
          onClick={() => void exportToPdf()}
          disabled={loading || exportingPdf}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-50 sm:self-auto sm:text-sm"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          <span>{exportingPdf ? 'Menyiapkan PDF...' : 'Unduh Rekap PDF'}</span>
        </button>
      </div>

      {/* Filter Card */}
      <div className="surface-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Calendar aria-hidden="true" className="h-4 w-4 text-sky-700" />
            <span>Rentang Periode Laporan</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['today', 'Hari Ini'],
                ['7days', '7 Hari Terakhir'],
                ['month', 'Bulan Ini']
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-sky-600 hover:bg-sky-50 hover:text-sky-900"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label
              htmlFor="inputTglMulai"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Dari Tanggal
            </label>
            <input
              id="inputTglMulai"
              type="date"
              value={tglMulai}
              onChange={(e) => setTglMulai(e.target.value)}
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="inputTglSelesai"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Sampai Tanggal
            </label>
            <input
              id="inputTglSelesai"
              type="date"
              value={tglSelesai}
              onChange={(e) => setTglSelesai(e.target.value)}
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="sm:col-span-4">
            <button
              id="btnFilterRekap"
              type="button"
              onClick={() => void loadRekap()}
              disabled={loading}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
            >
              <BarChart3 aria-hidden="true" className="h-4 w-4" />
              <span>{loading ? 'Memuat Data...' : 'Tampilkan Rekap'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Statistics (Featured Total Hadir + 3 Breakdown Tiles) */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-12">
        <div className="surface-card col-span-2 p-5 sm:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">Total Kehadiran</span>
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="tabular-nums text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {data.totalHadir}
            </span>
            <span className="tabular-nums rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
              {persenHadirOverall}% rata-rata
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-600">Akumulasi Hadir &amp; Terlambat</div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-sky-800">Izin</span>
            <Clock aria-hidden="true" className="h-4 w-4 text-sky-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalIzin}
          </div>
          <div className="mt-1 text-xs text-slate-600">Terkonfirmasi</div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-purple-800">Sakit</span>
            <AlertCircle aria-hidden="true" className="h-4 w-4 text-purple-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalSakit}
          </div>
          <div className="mt-1 text-xs text-slate-600">Surat / wali</div>
        </div>

        <div className="surface-card col-span-2 p-5 sm:col-span-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800">Alpa</span>
            <XCircle aria-hidden="true" className="h-4 w-4 text-rose-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalAlpa}
          </div>
          <div className="mt-1 text-xs text-slate-600">Tanpa keterangan</div>
        </div>
      </div>

      {/* Visual Distribution Bar */}
      <div className="surface-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Distribusi Kehadiran Kelas {DEFAULT_KELAS}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Proporsi kehadiran periode terpilih:{' '}
              <strong className="tabular-nums text-sky-800">{persenHadirOverall}%</strong>
            </p>
          </div>
          <span className="tabular-nums rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
            {totalLogs} Total Catatan
          </span>
        </div>

        {totalLogs > 0 ? (
          <div className="space-y-3">
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
              {data.totalHadir > 0 && (
                <div
                  style={{ width: `${(data.totalHadir / totalLogs) * 100}%` }}
                  className="h-full bg-emerald-600 transition-all"
                  title={`Hadir: ${data.totalHadir}`}
                />
              )}
              {data.totalIzin > 0 && (
                <div
                  style={{ width: `${(data.totalIzin / totalLogs) * 100}%` }}
                  className="h-full bg-sky-600 transition-all"
                  title={`Izin: ${data.totalIzin}`}
                />
              )}
              {data.totalSakit > 0 && (
                <div
                  style={{ width: `${(data.totalSakit / totalLogs) * 100}%` }}
                  className="h-full bg-purple-600 transition-all"
                  title={`Sakit: ${data.totalSakit}`}
                />
              )}
              {data.totalAlpa > 0 && (
                <div
                  style={{ width: `${(data.totalAlpa / totalLogs) * 100}%` }}
                  className="h-full bg-rose-600 transition-all"
                  title={`Alpa: ${data.totalAlpa}`}
                />
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                <span>Hadir ({Math.round((data.totalHadir / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                <span>Izin ({Math.round((data.totalIzin / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
                <span>Sakit ({Math.round((data.totalSakit / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                <span>Alpa ({Math.round((data.totalAlpa / totalLogs) * 100)}%)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-600">
            Belum ada catatan kehadiran pada rentang tanggal yang dipilih.
          </div>
        )}
      </div>

      {/* Rekap per Siswa Table */}
      <div className="surface-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Rincian Kehadiran Per Siswa</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Siswa dengan tingkat kehadiran di bawah 75% ditandai khusus
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="rekapSearchInput" className="sr-only">
              Cari siswa pada tabel rekap
            </label>
            <input
              id="rekapSearchInput"
              type="text"
              placeholder="Cari siswa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="control-input min-h-[40px] w-full py-2 pr-3 pl-9 text-xs font-medium"
            />
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 text-slate-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                <th scope="col" className="px-4 py-3.5 text-center">
                  No
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Nama Siswa
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Nomor QR
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Hadir
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Izin
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Sakit
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Alpa
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  % Hadir
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Predikat
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && data.perSiswa.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs font-medium text-slate-600">
                    <Loader2
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-700"
                    />
                    Memuat rincian rekap periode...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-slate-600">
                    <HelpCircle
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 text-slate-400"
                    />
                    <p className="font-bold text-slate-800">
                      {searchQuery
                        ? 'Tidak ada data siswa yang cocok dengan filter pencarian.'
                        : 'Belum ada data rekap pada rentang tanggal ini.'}
                    </p>
                    <p className="mt-1 text-slate-600">
                      {searchQuery
                        ? 'Kosongkan pencarian atau ubah kata kunci nama siswa.'
                        : 'Pilih rentang tanggal lain lalu tekan Tampilkan Rekap.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s, index) => {
                  const isLow = s.persenHadir < 75;
                  return (
                    <tr
                      key={s.nomorQr}
                      className={`transition hover:bg-slate-50 ${
                        isLow ? 'bg-rose-50/60' : ''
                      }`}
                    >
                      <td className="tabular-nums px-4 py-3.5 text-center text-xs font-semibold text-slate-600">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{s.nama}</span>
                          {isLow && (
                            <span className="rounded border border-rose-200 bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                              &lt;75%
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-xs font-bold text-sky-800">
                        {s.nomorQr}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center font-bold text-emerald-800">
                        {s.hadir}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center text-slate-700">
                        {s.izin}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center text-slate-700">
                        {s.sakit}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center font-bold text-rose-800">
                        {s.alpa}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`tabular-nums inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${
                            isLow
                              ? 'border-rose-200 bg-rose-50 text-rose-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {s.persenHadir}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">{getStatusPill(s.persenHadir)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
