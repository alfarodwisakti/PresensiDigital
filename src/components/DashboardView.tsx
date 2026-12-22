import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  RefreshCw,
  ScanFace,
  Search,
  Users,
  WifiOff,
  XCircle
} from 'lucide-react';
import { callAPI, formatTanggal, formatJam, DEFAULT_KELAS } from '../services/api';
import { RekapHarianData, StatusPresensi } from '../types';
import { NavTab } from './Sidebar';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
  userRole?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, userRole }) => {
  const [data, setData] = useState<RekapHarianData>({
    hadir: 0,
    terlambat: 0,
    izin: 0,
    sakit: 0,
    alpa: 0,
    log: []
  });
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [realtimeConfigured, setRealtimeConfigured] = useState(false);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [currentTime, setCurrentTime] = useState(formatJam());
  const [searchQuery, setSearchQuery] = useState('');

  const todayStr = formatTanggal();
  const isVisitor = userRole === 'Pengunjung';
  const realtimeActive = realtimeConfigured && realtimeConnected && !syncError;
  const recordedTotal = data.hadir + data.izin + data.sakit + data.alpa;
  const hadirPct = recordedTotal > 0 ? Math.round((data.hadir / recordedTotal) * 100) : 0;
  const onTimeCount = Math.max(0, data.hadir - data.terlambat);

  const filteredLog = data.log.filter((row) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return row.nama.toLowerCase().includes(q) || row.nomorQr.toLowerCase().includes(q);
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await callAPI('getRekapHarian', { tanggal: todayStr, kelas: DEFAULT_KELAS });
      if (res.success && res.data) {
        setData(res.data);
        setSyncError(null);
      } else {
        setSyncError(res.message || 'Gagal memuat data dari server.');
      }
    } catch (err) {
      console.error('Gagal memuat rekap harian:', err);
      setSyncError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();

    const timer = setInterval(() => {
      setCurrentTime(formatJam());
    }, 1000);

    let mounted = true;
    const checkRealtimeConfig = async () => {
      const res = await callAPI('getRealtimeStatus');
      if (mounted) setRealtimeConfigured(Boolean(res.success && res.data?.configured));
    };
    void checkRealtimeConfig();

    const channel = supabase
      ?.channel(CLASS_REALTIME_TOPIC)
      .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
        void loadData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'presensi8g_attendance' }, () => {
        void loadData();
      })
      .subscribe((status) => {
        if (!mounted) return;
        const connected = status === 'SUBSCRIBED';
        setRealtimeConnected(connected);
        if (connected) void loadData();
      });

    return () => {
      mounted = false;
      clearInterval(timer);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  const getStatusBadge = (status: StatusPresensi) => {
    switch (status) {
      case 'Hadir':
        return (
          <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            Hadir
          </span>
        );
      case 'Terlambat':
        return (
          <span className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
            Terlambat
          </span>
        );
      case 'Izin':
        return (
          <span className="inline-flex items-center rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-800">
            Izin
          </span>
        );
      case 'Sakit':
        return (
          <span className="inline-flex items-center rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
            Sakit
          </span>
        );
      case 'Alpa':
        return (
          <span className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
            Alpa
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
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
                {syncError} Periksa jaringan atau tekan Muat Ulang untuk menyinkronkan data terbaru.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="min-h-[40px] rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 active:bg-rose-200"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Daylight Architectural Header (No redundant eyebrow pill above H1 per R-09) */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {isVisitor
                  ? `Monitor Kehadiran Kelas ${DEFAULT_KELAS}`
                  : `Ringkasan Kehadiran Kelas ${DEFAULT_KELAS}`}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                  realtimeActive
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-slate-100 text-slate-700'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    realtimeActive ? 'bg-emerald-600' : 'bg-slate-500'
                  }`}
                />
                {realtimeActive
                  ? 'Sinkronisasi Langsung'
                  : realtimeConfigured
                    ? 'Menghubungkan Realtime'
                    : 'Mode Standar'}
              </span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {isVisitor
                ? 'Rekapitulasi kehadiran siswa SMP Negeri 18 Padang hari ini berdasarkan pencatatan kelas.'
                : 'Pantauan langsung presensi wajah 3D Face Mesh, kode kartu QR, dan pencatatan kehadiran harian.'}
            </p>
          </div>

          <div className="surface-subcard flex items-center gap-3 self-start px-4 py-2.5 md:self-auto">
            <Calendar aria-hidden="true" className="h-5 w-5 text-sky-700" />
            <div className="text-right">
              <div className="text-[11px] font-semibold text-slate-600">{todayStr}</div>
              <div className="font-mono text-lg font-extrabold tracking-wider text-slate-900">
                {currentTime}
              </div>
            </div>
            <button
              id="btnRefreshDashboard"
              type="button"
              onClick={() => void loadData()}
              title="Muat ulang data"
              aria-label="Muat ulang data kehadiran"
              className="ml-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loading ? 'animate-spin text-sky-700' : ''}`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Asymmetric Attendance Breakdown (Featured Primary Stat + 3 Supporting Counts) */}
      <section aria-label="Statistik hari ini" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-emerald-800">Hadir Hari Ini</span>
              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="tabular-nums text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                  {data.hadir}
                </span>
                <span className="tabular-nums rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  {hadirPct}% dari tercatat
                </span>
              </div>
            </div>
            <span className="icon-halo flex h-11 w-11 items-center justify-center bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: `${Math.min(100, hadirPct)}%` }}
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                <strong className="tabular-nums text-slate-900">{onTimeCount}</strong> tepat waktu
              </span>
              <span>
                <strong className="tabular-nums text-amber-800">{data.terlambat}</strong> terlambat
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-7">
          <div className="surface-card flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-800">Izin</span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                <Clock aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-extrabold text-slate-900">{data.izin}</div>
              <p className="mt-1 text-xs text-slate-600">Terkonfirmasi</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-purple-800">Sakit</span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center bg-purple-50 text-purple-700 ring-1 ring-purple-200">
                <AlertCircle aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-extrabold text-slate-900">{data.sakit}</div>
              <p className="mt-1 text-xs text-slate-600">Surat / wali</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-rose-800">Alpa</span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center bg-rose-50 text-rose-700 ring-1 ring-rose-200">
                <XCircle aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-extrabold text-slate-900">{data.alpa}</div>
              <p className="mt-1 text-xs text-slate-600">Tanpa kabar</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Launch Module Cards (R-08: No decorative arrows on every button; varied primary accent) */}
      <section aria-label="Pintasan modul">
        <div
          className={`grid grid-cols-1 gap-3.5 ${
            isVisitor ? 'md:grid-cols-2' : 'md:grid-cols-12'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate(isVisitor ? 'rules' : 'presensi')}
            className={`group flex min-h-[88px] items-start gap-3.5 rounded-[20px] border p-5 text-left transition ${
              isVisitor
                ? 'surface-card hover:border-sky-600 hover:bg-sky-50/40 active:bg-sky-100/50'
                : 'md:col-span-5 border-sky-700 bg-sky-700 text-white shadow-xs hover:bg-sky-800 active:bg-sky-900'
            }`}
          >
            <span
              className={`icon-halo flex h-11 w-11 shrink-0 items-center justify-center ${
                isVisitor
                  ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                  : 'bg-white/15 text-white ring-1 ring-white/25'
              }`}
            >
              {isVisitor ? (
                <BookOpen aria-hidden="true" className="h-5 w-5" />
              ) : (
                <ScanFace aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <div>
              <div
                className={`text-sm font-extrabold ${
                  isVisitor ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isVisitor ? 'Lihat Panduan & Jam Masuk' : 'Buka Pemindai Presensi 3D'}
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isVisitor ? 'text-slate-600' : 'text-sky-100'
                }`}
              >
                {isVisitor
                  ? 'Ketentuan jam masuk WIB, batas keterlambatan, dan hari libur sekolah.'
                  : 'Mulai verifikasi wajah 3D Face Mesh layar penuh, pindai QR, atau input sesi daring.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rekap')}
            className={`surface-card group flex min-h-[88px] items-start gap-3.5 p-5 text-left transition hover:border-sky-600 hover:bg-sky-50/40 active:bg-sky-100/50 ${
              isVisitor ? '' : 'md:col-span-4'
            }`}
          >
            <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center bg-slate-100 text-slate-800 ring-1 ring-slate-200 group-hover:bg-sky-100 group-hover:text-sky-800">
              <BarChart3 aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                Analitik &amp; Laporan PDF
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Tinjau persentase kehadiran per periode dan unduh dokumen rekap resmi.
              </p>
            </div>
          </button>

          {!isVisitor && (
            <button
              type="button"
              onClick={() => onNavigate('siswa')}
              className="surface-card group flex min-h-[88px] items-start gap-3.5 p-5 text-left transition hover:border-sky-600 hover:bg-sky-50/40 active:bg-sky-100/50 md:col-span-3"
            >
              <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center bg-slate-100 text-slate-800 ring-1 ring-slate-200 group-hover:bg-sky-100 group-hover:text-sky-800">
                <Users aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Data &amp; Biometrik Siswa
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Rekam jaring wajah 3D dan cetak kartu QR.
                </p>
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Live Attendance Stream Table */}
      <section className="surface-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Daftar Kehadiran Hari Ini</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Catatan siswa kelas {DEFAULT_KELAS} pada {todayStr}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <label htmlFor="dashboardSearchLog" className="sr-only">
                Cari nama atau nomor QR pada catatan hari ini
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-500"
              />
              <input
                id="dashboardSearchLog"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau nomor QR..."
                className="control-input min-h-[40px] w-full py-1.5 pr-3 pl-9 text-xs font-medium"
              />
            </div>
            <span className="tabular-nums rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800">
              {filteredLog.length} Catatan
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                <th scope="col" className="px-5 py-3.5">
                  Jam
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Nomor QR
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Nama Siswa
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Metode
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && data.log.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm font-medium text-slate-600">
                    <Loader2
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-700"
                    />
                    Memuat catatan kehadiran hari ini...
                  </td>
                </tr>
              ) : filteredLog.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center text-sm text-slate-600">
                    <HelpCircle
                      aria-hidden="true"
                      className="mx-auto mb-2 h-8 w-8 text-slate-400"
                    />
                    <p className="font-bold text-slate-800">
                      {searchQuery
                        ? 'Tidak ada catatan siswa yang cocok dengan kata kunci tersebut.'
                        : 'Belum ada presensi yang tercatat untuk hari ini.'}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {searchQuery
                        ? 'Periksa ejaan nama atau kosongkan kolom pencarian.'
                        : isVisitor
                          ? 'Data akan muncul otomatis saat presensi kelas dimulai.'
                          : 'Buka menu Presensi 3D untuk memulai pemindaian wajah atau kartu QR.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLog.map((row, idx) => (
                  <tr
                    key={`${row.nomorQr}-${row.jam}-${idx}`}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{row.jam}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-sky-800">
                      {row.nomorQr}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{row.nama}</td>
                    <td className="px-5 py-3.5">{getStatusBadge(row.status)}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {row.metode}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
