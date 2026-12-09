import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, () => {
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
          <span className="inline-flex items-center rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Hadir
          </span>
        );
      case 'Terlambat':
        return (
          <span className="inline-flex items-center rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-inset ring-amber-400/30">
            Terlambat
          </span>
        );
      case 'Izin':
        return (
          <span className="inline-flex items-center rounded-full bg-sky-400/15 px-2.5 py-0.5 text-xs font-bold text-sky-300 ring-1 ring-inset ring-sky-400/30">
            Izin
          </span>
        );
      case 'Sakit':
        return (
          <span className="inline-flex items-center rounded-full bg-violet-400/15 px-2.5 py-0.5 text-xs font-bold text-violet-300 ring-1 ring-inset ring-violet-400/30">
            Sakit
          </span>
        );
      case 'Alpa':
        return (
          <span className="inline-flex items-center rounded-full bg-rose-400/15 px-2.5 py-0.5 text-xs font-bold text-rose-300 ring-1 ring-inset ring-rose-400/30">
            Alpa
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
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
          className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/12 p-4 text-sm text-rose-100"
        >
          <WifiOff aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-bold">Tidak terhubung ke server pusat</p>
            <p className="mt-0.5 text-xs text-rose-200/85">
              {syncError} Data yang tampil mungkin belum tersinkron dengan perangkat lain.
            </p>
          </div>
        </div>
      )}

      {/* Architectural Hero Telemetry Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-gradient-to-br from-slate-900/95 via-[#0b1730] to-indigo-950/85 p-6 shadow-2xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-cyan-400/14 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
                <Activity aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />
                {isVisitor ? 'Pantauan Publik' : 'Pusat Kendali'} · Kelas {DEFAULT_KELAS}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                  realtimeActive
                    ? 'bg-emerald-400/12 text-emerald-200 ring-emerald-400/25'
                    : 'bg-slate-800/80 text-slate-300 ring-white/10'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    realtimeActive ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-400'
                  }`}
                />
                {realtimeActive
                  ? 'Sinkronisasi Langsung'
                  : realtimeConfigured
                    ? 'Menghubungkan Realtime'
                    : 'Mode Standar'}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {isVisitor ? 'Monitor Kehadiran Kelas 8.G' : 'Ringkasan Kehadiran Harian'}
            </h1>
            <p className="max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {isVisitor
                ? 'Pemantauan kehadiran siswa SMPN 18 Padang secara transparan dan real-time.'
                : 'Pemantauan biometrik 3D Face Mesh, pemindaian QR, dan rekapitulasi kehadiran terpusat.'}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-white/12 bg-slate-950/60 px-4 py-3 backdrop-blur-md md:self-auto">
            <Calendar aria-hidden="true" className="h-5 w-5 text-cyan-300" />
            <div className="text-right">
              <div className="text-[11px] font-semibold text-slate-400">{todayStr}</div>
              <div className="font-mono text-lg font-extrabold tracking-wider text-white">
                {currentTime}
              </div>
            </div>
            <button
              id="btnRefreshDashboard"
              type="button"
              onClick={() => void loadData()}
              title="Muat ulang data"
              aria-label="Muat ulang data kehadiran"
              className="ml-1 rounded-xl bg-white/[0.07] p-2.5 text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.14]"
            >
              <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-300' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      {/* Asymmetric Editorial Bento Metrics */}
      <section aria-label="Statistik hari ini" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Primary Featured Metric: Hadir */}
        <div className="surface-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                Hadir Hari Ini
              </span>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="tabular-nums text-4xl font-black tracking-tight text-white sm:text-5xl">
                  {data.hadir}
                </span>
                <span className="tabular-nums rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  {hadirPct}% dari tercatat
                </span>
              </div>
            </div>
            <span className="icon-halo flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
              <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                style={{ width: `${Math.min(100, hadirPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                <strong className="tabular-nums text-slate-200">{onTimeCount}</strong> tepat waktu
              </span>
              <span>
                <strong className="tabular-nums text-amber-300">{data.terlambat}</strong> terlambat
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Stat Bento Tiles */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-7">
          <div className="surface-card flex flex-col justify-between rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Izin
              </span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
                <Clock aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-black text-white">{data.izin}</div>
              <p className="mt-1 text-[11px] text-slate-400">Terkonfirmasi</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                Sakit
              </span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center rounded-full bg-violet-400/15 text-violet-300">
                <AlertCircle aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-black text-white">{data.sakit}</div>
              <p className="mt-1 text-[11px] text-slate-400">Surat / wali</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Alpa
              </span>
              <span className="icon-halo flex h-9 w-9 items-center justify-center rounded-full bg-rose-400/15 text-rose-300">
                <XCircle aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-black text-white">{data.alpa}</div>
              <p className="mt-1 text-[11px] text-slate-400">Tanpa kabar</p>
            </div>
          </div>
        </div>
      </section>

      {/* Fluid Quick-Launch Cards */}
      <section aria-label="Pintasan modul">
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate(isVisitor ? 'rules' : 'presensi')}
            className="surface-card group flex items-start justify-between gap-4 rounded-3xl p-5 text-left transition hover:border-cyan-400/35 hover:bg-slate-900/95"
          >
            <div className="flex items-start gap-3.5">
              <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
                {isVisitor ? (
                  <BookOpen aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <ScanFace aria-hidden="true" className="h-5 w-5" />
                )}
              </span>
              <div>
                <div className="text-sm font-extrabold text-white group-hover:text-cyan-200">
                  {isVisitor ? 'Panduan & Aturan' : 'Mulai Presensi 3D'}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {isVisitor
                    ? 'Pelajari ketentuan jam masuk WIB dan perhitungan status kehadiran.'
                    : 'Buka pemindai wajah 3D Face Mesh layar penuh, QR, atau daring.'}
                </p>
              </div>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300"
            />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rekap')}
            className="surface-card group flex items-start justify-between gap-4 rounded-3xl p-5 text-left transition hover:border-emerald-400/35 hover:bg-slate-900/95"
          >
            <div className="flex items-start gap-3.5">
              <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                <BarChart3 aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-extrabold text-white group-hover:text-emerald-200">
                  Analitik &amp; Laporan PDF
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Tinjau persentase kehadiran per periode dan unduh dokumen rekap resmi.
                </p>
              </div>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300"
            />
          </button>

          {!isVisitor && (
            <button
              type="button"
              onClick={() => onNavigate('siswa')}
              className="surface-card group flex items-start justify-between gap-4 rounded-3xl p-5 text-left transition hover:border-indigo-400/35 hover:bg-slate-900/95"
            >
              <div className="flex items-start gap-3.5">
                <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-indigo-300">
                  <Users aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold text-white group-hover:text-indigo-200">
                    Biometrik &amp; Data Siswa
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Kelola pendaftaran 3D Face Mesh siswa dan unduh kartu barcode kelas.
                  </p>
                </div>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-300"
              />
            </button>
          )}
        </div>
      </section>

      {/* Live Attendance Stream Table */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-white">Aliran Kehadiran Hari Ini</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Daftar siswa kelas {DEFAULT_KELAS} yang telah tercatat pada {todayStr}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="absolute top-2.5 left-3 h-4 w-4 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau nomor QR..."
                aria-label="Cari catatan kehadiran hari ini"
                className="w-full rounded-xl border border-white/10 bg-slate-950/65 py-1.5 pr-3 pl-9 text-xs font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50"
              />
            </div>
            <span className="tabular-nums rounded-full bg-white/[0.06] px-3 py-1 text-xs font-bold text-slate-200 ring-1 ring-inset ring-white/10">
              {filteredLog.length} Catatan
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-slate-950/45 text-[11px] font-bold uppercase tracking-wider text-slate-400">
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
            <tbody className="divide-y divide-white/[0.05]">
              {filteredLog.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-sm text-slate-400">
                    <HelpCircle aria-hidden="true" className="mx-auto mb-2 h-8 w-8 text-slate-600" />
                    {searchQuery
                      ? 'Tidak ada catatan siswa yang cocok dengan pencarian.'
                      : 'Belum ada presensi yang tercatat untuk hari ini.'}
                  </td>
                </tr>
              ) : (
                filteredLog.map((row, idx) => (
                  <tr
                    key={`${row.nomorQr}-${row.jam}-${idx}`}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-300">{row.jam}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-cyan-300">
                      {row.nomorQr}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">{row.nama}</td>
                    <td className="px-5 py-3.5">{getStatusBadge(row.status)}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center rounded-lg bg-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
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
