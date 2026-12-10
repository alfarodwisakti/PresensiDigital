import React, { useEffect, useState } from 'react';
import { BarChart3, CalendarClock, ClipboardCheck, Globe, Loader2, RefreshCw } from 'lucide-react';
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
    setLoading(true);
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
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Halo, {guruNama}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Jadwal mengajar aktif dan akses cepat presensi mata pelajaran Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('presensi-daring')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 active:bg-emerald-900 sm:text-sm"
          >
            <Globe aria-hidden="true" className="h-4 w-4" />
            <span>Presensi Daring</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rekap')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 sm:text-sm"
          >
            <BarChart3 aria-hidden="true" className="h-4 w-4" />
            <span>Lihat Rekap Mapel Saya</span>
          </button>
          <button
            type="button"
            onClick={() => void loadSchedule()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100 sm:text-sm"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? 'animate-spin text-sky-700' : 'text-slate-700'}`}
            />
            <span>Perbarui Jadwal</span>
          </button>
        </div>
      </header>

      {demoClock && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          Mode simulasi aktif: jadwal contoh untuk {demoClock.date} pukul {demoClock.time} WIB. Tidak ada data presensi nyata yang diubah.
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="surface-card p-5 sm:p-6">
          <p className="text-xs font-bold text-slate-600">Mata Pelajaran Terjadwal</p>
          <p className="tabular-nums mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {subjectCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">Sesuai penugasan pada jadwal mengajar kelas</p>
        </div>
        <div className="surface-card p-5 sm:p-6">
          <p className="text-xs font-bold text-emerald-800">Jadwal Dapat Diabsen Sekarang</p>
          <p className="tabular-nums mt-2 text-3xl font-extrabold text-emerald-800 sm:text-4xl">
            {availableCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Dibuka 15 menit sebelum pelajaran dimulai hingga jam selesai (WIB).
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadSchedule()}
            className="min-h-[38px] rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            Muat Ulang
          </button>
        </div>
      )}

      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-extrabold text-slate-900">Daftar Jadwal Mengajar</h2>
            {updatedAt && (
              <p className="mt-0.5 text-xs text-slate-600">Diperbarui {updatedAt} WIB</p>
            )}
          </div>
          <span className="icon-halo flex h-9 w-9 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
            <CalendarClock aria-hidden="true" className="h-5 w-5" />
          </span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm font-medium text-slate-600">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" /> Memuat jadwal mengajar...
          </div>
        ) : displayedSchedules.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-bold text-slate-900">Belum ada jadwal yang ditautkan ke akun ini.</p>
            <p className="mt-1.5 text-xs text-slate-600">
              Hubungi Admin kelas untuk menambahkan nama guru, mata pelajaran, hari, dan jam mengajar pada menu Sistem.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {displayedSchedules.map((schedule, index) => (
              <div
                key={`${schedule.hari}-${schedule.jamMulai}-${schedule.mapel}-${schedule.kelas}-${index}`}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-slate-900">{schedule.mapel}</span>
                    {schedule.activeNow && (
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        Bisa absen sekarang
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-600">
                    {schedule.hari} · {schedule.jamMulai} s.d. {schedule.jamSelesai} · Kelas{' '}
                    {schedule.kelas}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => schedule.activeNow && onNavigate('presensi-mapel')}
                  disabled={!schedule.activeNow}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    schedule.activeNow
                      ? 'bg-sky-700 text-white shadow-2xs hover:bg-sky-800 active:bg-sky-900'
                      : 'border border-slate-200 bg-slate-100 text-slate-500'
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
