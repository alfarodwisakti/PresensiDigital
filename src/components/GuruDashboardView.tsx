import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  CalendarClock,
  ClipboardCheck,
  Clock,
  Globe,
  Loader2,
  RefreshCw
} from 'lucide-react';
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
import {
  getSubjectTheme,
  SubjectAnimatedEmblem
} from '../services/subjectThemes';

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
  const [selectedMapel, setSelectedMapel] = useState<string>('');

  const loadSchedule = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    if (demoClock) {
      setSchedules(getDemoSchedules(guruNama));
      setError('');
      setUpdatedAt(`${demoClock.date} ${demoClock.time} (simulasi)`);
      setLoading(false);
      return;
    }

    let response: Awaited<ReturnType<typeof getTeacherSchedule>>;
    try {
      response = await getTeacherSchedule();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Jadwal mengajar tidak dapat dimuat.');
      setLoading(false);
      return;
    }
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
    const interval = window.setInterval(() => void loadSchedule(false), 60_000);
    return () => {
      window.clearInterval(interval);
      unsubscribe();
    };
  }, [demoClock]);

  const displayedSchedules = useMemo(
    () =>
      schedules.map((schedule) => ({
        ...schedule,
        activeNow: isScheduleActiveAt(schedule, demoClock)
      })),
    [schedules, demoClock]
  );

  const uniqueSubjects = useMemo(
    () => Array.from(new Set(displayedSchedules.map((s) => s.mapel).filter(Boolean))),
    [displayedSchedules]
  );

  const activeSchedule = displayedSchedules.find((s) => s.activeNow);
  const primaryMapel =
    (selectedMapel && uniqueSubjects.includes(selectedMapel) ? selectedMapel : '') ||
    activeSchedule?.mapel ||
    uniqueSubjects[0] ||
    '';

  const heroTheme = getSubjectTheme(primaryMapel);
  const HeroIcon = heroTheme.icon;

  const availableCount = displayedSchedules.filter((schedule) => schedule.activeNow).length;
  const subjectCount = uniqueSubjects.length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Subject-Themed Animated Hero */}
      <motion.header
        key={heroTheme.key}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`relative overflow-hidden rounded-[22px] border ${heroTheme.borderTint} bg-gradient-to-br ${heroTheme.heroGradient} p-6 shadow-xs sm:p-7`}
      >
        {/* Ambient Floating Subject Tokens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          {heroTheme.floatingTokens.map((token, idx) => (
            <motion.span
              key={`${heroTheme.key}-${token}-${idx}`}
              initial={{ opacity: 0.14, y: 0 }}
              animate={{
                y: [0, idx % 2 === 0 ? -8 : 8, 0],
                opacity: [0.14, 0.28, 0.14]
              }}
              transition={{
                duration: 4 + idx * 0.7,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: idx * 0.3
              }}
              className={`font-mono absolute font-extrabold ${heroTheme.watermarkColor}`}
              style={{
                right: `${8 + idx * 9}%`,
                top: `${16 + (idx % 3) * 26}%`,
                fontSize: idx % 2 === 0 ? '1.1rem' : '0.85rem'
              }}
            >
              {token}
            </motion.span>
          ))}
        </div>

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 2 }}
              className={`hidden shrink-0 items-center justify-center rounded-2xl border ${heroTheme.borderTint} bg-white/85 p-2 shadow-2xs sm:flex`}
            >
              <SubjectAnimatedEmblem subjectKey={heroTheme.key} />
            </motion.div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${heroTheme.badgeBg} ${heroTheme.badgeText}`}
                >
                  <HeroIcon aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{primaryMapel || heroTheme.label}</span>
                </span>

                {activeSchedule && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                    </span>
                    Sedang Berlangsung
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Halo, {guruNama}
              </h1>
              <p className="max-w-xl text-xs font-medium text-slate-600 sm:text-sm">
                {heroTheme.tagline}
              </p>

              {uniqueSubjects.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {uniqueSubjects.map((mapelName) => {
                    const isActiveTab = mapelName === primaryMapel;
                    const chipTheme = getSubjectTheme(mapelName);
                    return (
                      <button
                        key={mapelName}
                        type="button"
                        onClick={() => setSelectedMapel(mapelName)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          isActiveTab
                            ? `${chipTheme.buttonBg} text-white shadow-2xs`
                            : 'border border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
                        }`}
                      >
                        {mapelName}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onNavigate('presensi-daring')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 active:bg-emerald-900 sm:text-sm"
            >
              <Globe aria-hidden="true" className="h-4 w-4" />
              <span>Presensi Daring</span>
            </motion.button>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onNavigate('rekap')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl ${heroTheme.buttonBg} ${heroTheme.buttonHover} px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition sm:text-sm`}
            >
              <BarChart3 aria-hidden="true" className="h-4 w-4" />
              <span>Rekap Mapel Saya</span>
            </motion.button>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => void loadSchedule()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white/95 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-white sm:text-sm"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loading ? 'animate-spin text-sky-700' : 'text-slate-700'}`}
              />
              <span>Perbarui Jadwal</span>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {demoClock && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          Mode simulasi aktif: jadwal contoh untuk {demoClock.date} pukul {demoClock.time} WIB. Tidak ada data presensi nyata yang diubah.
        </div>
      )}

      {/* Animated KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          whileHover={{ y: -2 }}
          className={`surface-card border ${heroTheme.borderTint} p-5 sm:p-6 transition-shadow hover:shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-600">Mata Pelajaran Terjadwal</p>
            <span className={`icon-halo h-8 w-8 ${heroTheme.accentBg} ${heroTheme.accentText} ring-1 ${heroTheme.accentRing}`}>
              <HeroIcon aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {subjectCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">Sesuai penugasan pada jadwal mengajar kelas</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          whileHover={{ y: -2 }}
          className="surface-card p-5 sm:p-6 transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-emerald-800">Jadwal Dapat Diabsen Sekarang</p>
            <span className="icon-halo h-8 w-8 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <Clock aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-extrabold text-emerald-800 sm:text-4xl">
            {availableCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Dibuka 15 menit sebelum pelajaran dimulai hingga jam selesai (WIB).
          </p>
        </motion.div>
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

      {/* Subject-Styled Schedule List */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-extrabold text-slate-900">Daftar Jadwal Mengajar</h2>
            {updatedAt && (
              <p className="mt-0.5 text-xs text-slate-600">Diperbarui {updatedAt} WIB</p>
            )}
          </div>
          <span className={`icon-halo flex h-9 w-9 items-center justify-center ${heroTheme.accentBg} ${heroTheme.accentText} ring-1 ${heroTheme.accentRing}`}>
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
            {displayedSchedules.map((schedule, index) => {
              const cardTheme = getSubjectTheme(schedule.mapel);
              const CardIcon = cardTheme.icon;
              return (
                <motion.div
                  key={`${schedule.hari}-${schedule.jamMulai}-${schedule.mapel}-${schedule.kelas}-${index}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.35) }}
                  className={`group flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50/90 ${
                    schedule.activeNow ? 'bg-emerald-50/35' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`icon-halo h-11 w-11 shrink-0 ${cardTheme.accentBg} ${cardTheme.accentText} ring-1 ${cardTheme.accentRing}`}
                    >
                      <CardIcon aria-hidden="true" className="h-5 w-5" />
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{schedule.mapel}</span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${cardTheme.badgeBg} ${cardTheme.badgeText}`}
                        >
                          Kelas {schedule.kelas}
                        </span>
                        {schedule.activeNow && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-600" />
                            Bisa absen sekarang
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-600">
                        {schedule.hari} · {schedule.jamMulai} s.d. {schedule.jamSelesai} WIB
                      </p>
                    </div>
                  </div>

                  <motion.button
                    whileHover={schedule.activeNow ? { scale: 1.02 } : undefined}
                    whileTap={schedule.activeNow ? { scale: 0.98 } : undefined}
                    type="button"
                    onClick={() => schedule.activeNow && onNavigate('presensi-mapel')}
                    disabled={!schedule.activeNow}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                      schedule.activeNow
                        ? `${cardTheme.buttonBg} ${cardTheme.buttonHover} text-white shadow-2xs`
                        : 'border border-slate-200 bg-slate-100 text-slate-500'
                    }`}
                  >
                    <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
                    <span>{schedule.activeNow ? 'Buka Presensi Mapel' : 'Belum Waktunya'}</span>
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
