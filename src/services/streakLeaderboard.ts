import type {
  StatusPresensi,
  StreakBadge,
  StreakLeaderboardData,
  SiswaStreakStat
} from '../types';

export interface StreakStudentInput {
  nomorQr: string;
  nama: string;
}

export interface StreakRecordInput {
  nomorQr: string;
  /** Tanggal ISO yyyy-mm-dd (zona Asia/Jakarta). */
  tanggal: string;
  status: StatusPresensi;
}

export interface StreakOptions {
  /** Tanggal ISO hari ini menurut Asia/Jakarta. */
  today: string;
  /** Daftar tanggal libur ISO yyyy-mm-dd. */
  holidays?: Iterable<string>;
  /** Jumlah hari kalender ke belakang yang dihitung (termasuk hari ini). */
  windowDays?: number;
}

/**
 * Lencana berdasarkan streak terbaik yang pernah dicapai dalam jendela hitung.
 * Urut dari ambang tertinggi agar pencarian lencana berhenti di yang pertama cocok.
 */
export const STREAK_BADGES: readonly StreakBadge[] = [
  { id: 'legenda', label: 'Legenda 8.G', minStreak: 30 },
  { id: 'bintang', label: 'Bintang Kelas', minStreak: 20 },
  { id: 'api', label: 'Api Membara', minStreak: 10 },
  { id: 'konsisten', label: 'Si Konsisten', minStreak: 5 },
  { id: 'pemula', label: 'Mulai Panas', minStreak: 3 }
];

export function badgeForStreak(bestStreak: number): StreakBadge | null {
  return STREAK_BADGES.find((badge) => bestStreak >= badge.minStreak) ?? null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function parseIsoDate(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isFinite(time) ? time : null;
}

function toIsoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

/**
 * Menghitung peringkat streak kehadiran tepat waktu.
 *
 * Aturan main:
 * - Streak bertambah pada hari sekolah dengan status "Hadir" (tepat waktu).
 * - "Izin" dan "Sakit" bersifat netral: streak tidak bertambah, tetapi juga
 *   tidak putus, karena siswa tidak sedang membolos.
 * - "Terlambat", "Alpa", atau tidak ada catatan pada hari sekolah yang sudah
 *   lewat akan memutus streak.
 * - Hari ini yang belum ada catatannya tidak memutus streak (hari masih berjalan).
 * - Akhir pekan dan hari libur dilewati. Hari kerja tanpa satu pun catatan
 *   presensi kelas juga dilewati, karena kemungkinan besar sekolah memang
 *   tidak masuk pada hari itu (libur yang belum tercatat di kalender).
 * - Poin: Hadir = 10, Terlambat = 5, Izin/Sakit = 2, Alpa/tidak tercatat = 0.
 */
export function computeStreakLeaderboard(
  students: StreakStudentInput[],
  records: StreakRecordInput[],
  options: StreakOptions
): StreakLeaderboardData {
  const todayTime = parseIsoDate(options.today);
  const windowDays = Math.max(1, Math.floor(options.windowDays ?? 90));
  if (todayTime === null) {
    return {
      kelas: '',
      windowDays,
      schoolDays: 0,
      generatedForDate: options.today,
      entries: []
    };
  }

  const startTime = todayTime - (windowDays - 1) * DAY_MS;
  const holidays = new Set(options.holidays ?? []);

  const statusByStudentDate = new Map<string, StatusPresensi>();
  const datesWithRecords = new Set<string>();
  for (const record of records) {
    const time = parseIsoDate(record.tanggal);
    if (time === null || time < startTime || time > todayTime) continue;
    statusByStudentDate.set(
      `${record.nomorQr.toLowerCase()}|${record.tanggal}`,
      record.status
    );
    datesWithRecords.add(record.tanggal);
  }

  const schoolDays: string[] = [];
  for (let time = startTime; time <= todayTime; time += DAY_MS) {
    const weekday = new Date(time).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    const iso = toIsoDate(time);
    if (holidays.has(iso)) continue;
    if (!datesWithRecords.has(iso)) continue;
    schoolDays.push(iso);
  }

  const entries: SiswaStreakStat[] = students.map((student) => {
    let currentStreak = 0;
    let bestStreak = 0;
    let hadirTepatWaktu = 0;
    let terlambat = 0;
    let izinSakit = 0;
    let alpa = 0;
    let points = 0;

    for (const day of schoolDays) {
      const status = statusByStudentDate.get(
        `${student.nomorQr.toLowerCase()}|${day}`
      );
      if (status === 'Hadir') {
        currentStreak += 1;
        hadirTepatWaktu += 1;
        points += 10;
      } else if (status === 'Terlambat') {
        currentStreak = 0;
        terlambat += 1;
        points += 5;
      } else if (status === 'Izin' || status === 'Sakit') {
        izinSakit += 1;
        points += 2;
      } else if (day === options.today) {
        // Hari ini masih berjalan dan siswa belum presensi: jangan putuskan streak.
        continue;
      } else {
        currentStreak = 0;
        alpa += 1;
      }
      if (currentStreak > bestStreak) bestStreak = currentStreak;
    }

    return {
      nomorQr: student.nomorQr,
      nama: student.nama,
      currentStreak,
      bestStreak,
      hadirTepatWaktu,
      terlambat,
      izinSakit,
      alpa,
      points,
      badge: badgeForStreak(bestStreak)
    };
  });

  entries.sort(
    (a, b) =>
      b.currentStreak - a.currentStreak ||
      b.bestStreak - a.bestStreak ||
      b.points - a.points ||
      a.nama.localeCompare(b.nama, 'id')
  );

  return {
    kelas: '',
    windowDays,
    schoolDays: schoolDays.length,
    generatedForDate: options.today,
    entries
  };
}
