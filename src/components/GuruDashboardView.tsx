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
      setUpdatedAt(new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta'
      }).format(new Date()));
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
  const subjectCount = new Set(displayedSchedules.map((schedule) => schedule.mapel.toLowerCase())).size;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 p-6 text-white shadow-lg">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <BookOpenCheck className="h-4 w-4" /> Ruang Kerja Guru
          </div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Halo, {guruNama}</h1>
          <p className="mt-1 text-sm text-blue-100">Jadwal mengajar dan akses presensi mapel Anda.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadSchedule()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Perbarui jadwal
        </button>
      </header>

      {demoClock && (
        <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          Mode demo aktif: jadwal contoh untuk {demoClock.date} pukul {demoClock.time} WIB. Tidak ada data presensi yang tersimpan.
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Mapel terjadwal</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{subjectCount}</p>
          <p className="mt-1 text-sm text-slate-500">Sesuai penugasan pada jadwal mengajar</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jadwal dapat diabsen sekarang</p>
          <p className="mt-2 text-3xl font-black text-emerald-700">{availableCount}</p>
          <p className="mt-1 text-sm text-slate-500">
            Jendela absensi dibuka 15 menit sebelum pelajaran sampai jam selesai (WIB).
          </p>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">Jadwal mengajar</h2>
            {updatedAt && <p className="mt-0.5 text-xs text-slate-500">Diperbarui {updatedAt} WIB</p>}
          </div>
          <CalendarClock className="h-5 w-5 text-indigo-600" />
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat jadwal...
          </div>
        ) : displayedSchedules.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-semibold text-slate-800">Belum ada jadwal yang ditautkan ke akun ini.</p>
            <p className="mt-2 text-sm text-slate-500">
              Minta Admin mengisi nama akun/nama guru, mapel, kelas, hari, dan jam pada tab Jadwal Mengajar.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedSchedules.map((schedule, index) => (
              <div key={`${schedule.hari}-${schedule.jamMulai}-${schedule.mapel}-${schedule.kelas}-${index}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{schedule.mapel}</span>
                    {schedule.activeNow && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        Bisa absen sekarang
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {schedule.hari} · {schedule.jamMulai}–{schedule.jamSelesai} · Kelas {schedule.kelas}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => schedule.activeNow && onNavigate('presensi-mapel')}
                  disabled={!schedule.activeNow}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed ${
                    schedule.activeNow
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <ClipboardCheck className="h-4 w-4" /> {schedule.activeNow ? 'Buka presensi mapel' : 'Belum waktunya'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
