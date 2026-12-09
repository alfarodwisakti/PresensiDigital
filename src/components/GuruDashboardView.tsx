import React, { useEffect, useState } from 'react';
import { BookOpenCheck, CalendarClock, ClipboardCheck, Loader2, RefreshCw } from 'lucide-react';
import { getTeacherSchedule } from '../services/api';
import type { TeachingSchedule } from '../types';
import type { NavTab } from './Sidebar';
import {
  getDemoClock,
  getDemoSchedules,
  isScheduleActiveAt,
  subscribeToDemoClock,
  type DemoClockValue
} from '../services/attendanceDemo';

interface GuruDashboardViewProps {
  guruNama: string;
  onNavigate: (tab: NavTab) => void;
}

export const GuruDashboardView: React.FC<GuruDashboardViewProps> = ({ guruNama, onNavigate }) => {
  const [schedules, setSchedules] = useState<TeachingSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');
  const [demoClock, setDemoClock] = useState<DemoClockValue | null>(getDemoClock());

  const loadSchedule = async () => {
    if (demoClock) {
      setSchedules(getDemoSchedules(guruNama));
      setError('');
      setUpdatedAt(`${demoClock.date} ${demoClock.time} (simulasi)`);
      setLoading(false);
      return;
    }

    const response = await getTeacherSchedule();
    if (response.success && Array.isArray(response.data)) {
      setSchedules(response.data);
      setError('');
      setUpdatedAt(
        new Intl.DateTimeFormat('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta'
        }).format(new Date())
      );
    } else {
      setSchedules([]);
      setError(response.message || 'Jadwal mengajar tidak dapat dimuat.');
    }
    setLoading(false);
  };

  useEffect(() => {
    const unsubscribe = subscribeToDemoClock(() => setDemoClock(getDemoClock()));
    void loadSchedule();
    const interval = window.setInterval(() => void loadSchedule(), 60_000);
    return () => {
      window.clearInterval(interval);
      unsubscribe();
    };
  }, [demoClock]);

  const displayedSchedules = schedules.map((schedule) => ({
    ...schedule,
    activeNow: isScheduleActiveAt(schedule, demoClock)
  }));
  const availableCount = displayedSchedules.filter((schedule) => schedule.activeNow).length;
  const subjectCount = new Set(displayedSchedules.map((schedule) => schedule.mapel.toLowerCase()))
    .size;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-[#0d1b38] to-indigo-950 p-6 text-white shadow-2xl">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-400/12 px-3 py-1 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
            <BookOpenCheck aria-hidden="true" className="h-4 w-4 text-cyan-300" /> Ruang Kerja Guru
          </div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Halo, {guruNama}</h1>
          <p className="mt-1 text-sm text-slate-300">
            Jadwal mengajar aktif dan akses cepat presensi mata pelajaran Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSchedule()}
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.08] px-4 py-2.5 text-xs font-bold text-white ring-1 ring-inset ring-white/15 transition hover:bg-white/[0.15] sm:text-sm"
        >
          <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-300' : ''}`} />
          <span>Perbarui Jadwal</span>
        </button>
      </header>

      {demoClock && (
        <div
          role="status"
          className="rounded-2xl border border-amber-400/30 bg-amber-500/12 p-4 text-sm font-semibold text-amber-200"
        >
          Mode demo aktif: jadwal contoh untuk {demoClock.date} pukul {demoClock.time} WIB. Tidak ada data presensi yang tersimpan.
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Mapel Terjadwal
          </p>
          <p className="tabular-nums mt-2 text-3xl font-black text-white sm:text-4xl">
            {subjectCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">Sesuai penugasan pada jadwal mengajar</p>
        </div>
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            Jadwal Dapat Diabsen Sekarang
          </p>
          <p className="tabular-nums mt-2 text-3xl font-black text-emerald-300 sm:text-4xl">
            {availableCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Dibuka 15 menit sebelum pelajaran dimulai hingga jam selesai (WIB).
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/30 bg-rose-500/12 p-4 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <h2 className="font-extrabold text-white">Daftar Jadwal Mengajar</h2>
            {updatedAt && (
              <p className="mt-0.5 text-xs text-slate-400">Diperbarui {updatedAt} WIB</p>
            )}
          </div>
          <span className="icon-halo flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
            <CalendarClock aria-hidden="true" className="h-5 w-5" />
          </span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-400">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-cyan-300" /> Memuat jadwal...
          </div>
        ) : displayedSchedules.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-bold text-white">Belum ada jadwal yang ditautkan ke akun ini.</p>
            <p className="mt-2 text-xs text-slate-400">
              Minta Admin mengisi nama guru, mapel, kelas, hari, dan jam pada tab Jadwal Mengajar.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {displayedSchedules.map((schedule, index) => (
              <div
                key={`${schedule.hari}-${schedule.jamMulai}-${schedule.mapel}-${schedule.kelas}-${index}`}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-white/[0.02]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-white">{schedule.mapel}</span>
                    {schedule.activeNow && (
                      <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                        Bisa absen sekarang
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {schedule.hari} · {schedule.jamMulai}–{schedule.jamSelesai} · Kelas{' '}
                    {schedule.kelas}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => schedule.activeNow && onNavigate('presensi-mapel')}
                  disabled={!schedule.activeNow}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed sm:text-sm ${
                    schedule.activeNow
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-[0_6px_18px_rgba(34,211,238,0.25)] hover:brightness-110'
                      : 'bg-white/[0.05] text-slate-500 ring-1 ring-inset ring-white/10'
                  }`}
                >
                  <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
                  <span>{schedule.activeNow ? 'Buka Presensi Mapel' : 'Belum Waktunya'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
