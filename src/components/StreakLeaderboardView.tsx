import React, { useCallback, useEffect, useState } from 'react';
import { Award, Crown, Flame, Medal, RefreshCw, Trophy } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import type { StreakLeaderboardData, SiswaStreakStat } from '../types';

const WINDOW_OPTIONS = [
  { days: 30, label: '30 hari' },
  { days: 90, label: '90 hari' },
  { days: 180, label: 'Satu semester' }
] as const;

const PODIUM_STYLES = [
  'border-amber-300 bg-amber-50 text-amber-900',
  'border-slate-300 bg-slate-50 text-slate-900',
  'border-orange-300 bg-orange-50 text-orange-900'
] as const;

function StreakFlame({ streak }: { streak: number }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold tabular-nums ${
        streak > 0
          ? 'bg-orange-100 text-orange-800'
          : 'bg-slate-100 text-slate-500'
      }`}
      title="Streak hadir tepat waktu saat ini"
    >
      <Flame aria-hidden="true" className="h-3.5 w-3.5" />
      {streak}
    </span>
  );
}

function BadgeChip({ entry }: { entry: SiswaStreakStat }) {
  if (!entry.badge) {
    return <span className="text-xs font-semibold text-slate-400">Belum ada lencana</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-xs font-bold text-violet-800">
      <Award aria-hidden="true" className="h-3.5 w-3.5" />
      {entry.badge.label}
    </span>
  );
}

export const StreakLeaderboardView: React.FC = () => {
  const [windowDays, setWindowDays] = useState<number>(90);
  const [data, setData] = useState<StreakLeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadLeaderboard = useCallback(async (days: number) => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await callAPI('getStreakLeaderboard', {
        kelas: DEFAULT_KELAS,
        windowDays: days
      });
      if (res.success && res.data) {
        setData(res.data as StreakLeaderboardData);
      } else {
        setLoadError(res.message || 'Gagal memuat peringkat streak.');
      }
    } catch (error) {
      console.error('Gagal memuat peringkat streak:', error);
      setLoadError('Tidak dapat terhubung ke server presensi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard(windowDays);
  }, [loadLeaderboard, windowDays]);

  const entries = data?.entries ?? [];
  const podium = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
            <Trophy aria-hidden="true" className="h-7 w-7 text-amber-500" />
            Peringkat Streak Kehadiran
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Siapa paling konsisten hadir tepat waktu di Kelas {DEFAULT_KELAS}? Streak
            bertambah setiap hari sekolah hadir tepat waktu. Izin dan sakit tidak
            memutus streak, tetapi terlambat dan alpa memutusnya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Jendela perhitungan streak"
            className="flex rounded-xl border border-slate-300 bg-white p-1"
          >
            {WINDOW_OPTIONS.map((option) => (
              <button
                key={option.days}
                type="button"
                aria-pressed={windowDays === option.days}
                onClick={() => setWindowDays(option.days)}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-bold transition ${
                  windowDays === option.days
                    ? 'bg-sky-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadLeaderboard(windowDays)}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? 'animate-spin text-sky-700' : ''}`}
            />
            Muat Ulang
          </button>
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-900"
        >
          {loadError}
        </div>
      )}

      {loading && !data ? (
        <div className="surface-card flex items-center justify-center p-12 text-sm font-medium text-slate-600">
          <RefreshCw aria-hidden="true" className="mr-2 h-5 w-5 animate-spin text-sky-700" />
          Menghitung streak kelas...
        </div>
      ) : entries.length === 0 ? (
        <div className="surface-card p-12 text-center text-sm text-slate-600">
          Belum ada data presensi untuk menghitung streak pada periode ini.
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-slate-500">
            Dihitung dari {data?.schoolDays ?? 0} hari sekolah dalam {windowDays} hari
            terakhir, per {data?.generatedForDate} (WIB).
          </p>

          <section
            aria-label="Tiga peringkat teratas"
            className="grid gap-4 sm:grid-cols-3"
          >
            {podium.map((entry, index) => (
              <article
                key={entry.nomorQr}
                className={`rounded-2xl border-2 p-5 text-center shadow-xs ${PODIUM_STYLES[index]}`}
              >
                {index === 0 ? (
                  <Crown aria-hidden="true" className="mx-auto h-8 w-8 text-amber-500" />
                ) : (
                  <Medal aria-hidden="true" className="mx-auto h-8 w-8 text-slate-400" />
                )}
                <div className="mt-2 text-xs font-extrabold tracking-wide uppercase">
                  Peringkat {index + 1}
                </div>
                <h2 className="mt-1 truncate text-lg font-extrabold" title={entry.nama}>
                  {entry.nama}
                </h2>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <StreakFlame streak={entry.currentStreak} />
                  <span className="text-xs font-bold">{entry.points} poin</span>
                </div>
                <div className="mt-3">
                  <BadgeChip entry={entry} />
                </div>
                <p className="mt-3 text-xs font-semibold opacity-75">
                  Streak terbaik {entry.bestStreak} hari · tepat waktu{' '}
                  {entry.hadirTepatWaktu} kali
                </p>
              </article>
            ))}
          </section>

          {rest.length > 0 && (
            <section aria-label="Peringkat berikutnya" className="surface-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                      <th scope="col" className="px-4 py-3 font-extrabold">Peringkat</th>
                      <th scope="col" className="px-4 py-3 font-extrabold">Siswa</th>
                      <th scope="col" className="px-4 py-3 font-extrabold">Streak</th>
                      <th scope="col" className="px-4 py-3 font-extrabold">Terbaik</th>
                      <th scope="col" className="px-4 py-3 font-extrabold">Poin</th>
                      <th scope="col" className="px-4 py-3 font-extrabold">Lencana</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rest.map((entry, index) => (
                      <tr
                        key={entry.nomorQr}
                        className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-500 tabular-nums">
                          {index + 4}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">{entry.nama}</td>
                        <td className="px-4 py-3">
                          <StreakFlame streak={entry.currentStreak} />
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700 tabular-nums">
                          {entry.bestStreak} hari
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700 tabular-nums">
                          {entry.points}
                        </td>
                        <td className="px-4 py-3">
                          <BadgeChip entry={entry} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="surface-card p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Cara mendapatkan lencana</h2>
            <ul className="mt-2 grid gap-2 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-5">
              <li><strong className="text-slate-900">Mulai Panas</strong> — streak 3 hari</li>
              <li><strong className="text-slate-900">Si Konsisten</strong> — streak 5 hari</li>
              <li><strong className="text-slate-900">Api Membara</strong> — streak 10 hari</li>
              <li><strong className="text-slate-900">Bintang Kelas</strong> — streak 20 hari</li>
              <li><strong className="text-slate-900">Legenda 8.G</strong> — streak 30 hari</li>
            </ul>
            <p className="mt-3 text-xs text-slate-500">
              Poin: hadir tepat waktu 10, terlambat 5, izin/sakit 2. Akhir pekan dan
              hari libur tidak dihitung, dan hari ini yang belum presensi tidak
              memutus streak.
            </p>
          </section>
        </>
      )}
    </div>
  );
};
