import assert from 'node:assert/strict';
import { computeStreakLeaderboard } from '../src/services/streakLeaderboard';
import type { StatusPresensi } from '../src/types';

// Senin 2026-12-21 s.d. Jumat 2026-12-25, lalu Senin 2026-12-28 (hari ini).
// Rabu 23 libur. Akhir pekan tidak dihitung.
const students = [
  { nomorQr: '001', nama: 'Andi' },
  { nomorQr: '002', nama: 'Bunga' },
  { nomorQr: '003', nama: 'Citra' }
];

const rec = (nomorQr: string, tanggal: string, status: StatusPresensi) => ({
  nomorQr,
  tanggal,
  status
});

const records = [
  // Andi: hadir tepat waktu terus, sakit sekali (netral), hari ini belum presensi.
  rec('001', '2026-12-21', 'Hadir'),
  rec('001', '2026-12-22', 'Hadir'),
  rec('001', '2026-12-24', 'Sakit'),
  rec('001', '2026-12-25', 'Hadir'),
  // Bunga: terlambat memutus streak, lalu hadir lagi.
  rec('002', '2026-12-21', 'Hadir'),
  rec('002', '2026-12-22', 'Terlambat'),
  rec('002', '2026-12-24', 'Hadir'),
  rec('002', '2026-12-25', 'Hadir'),
  rec('002', '2026-12-28', 'Hadir'),
  // Citra: alpa sekali, lalu hadir.
  rec('003', '2026-12-21', 'Alpa'),
  rec('003', '2026-12-22', 'Hadir'),
  rec('003', '2026-12-24', 'Hadir'),
  rec('003', '2026-12-25', 'Hadir'),
  rec('003', '2026-12-28', 'Hadir')
];

const result = computeStreakLeaderboard(students, records, {
  today: '2026-12-28',
  holidays: ['2026-12-23'],
  windowDays: 30
});

assert.equal(result.schoolDays, 5, 'Senin-Jumat dikurangi 1 libur, plus Senin berikutnya');

const byName = new Map(result.entries.map((entry) => [entry.nama, entry]));
// Andi: 3 hadir tepat waktu, sakit netral, hari ini belum presensi tidak memutus.
assert.equal(byName.get('Andi')?.currentStreak, 3);
assert.equal(byName.get('Andi')?.bestStreak, 3);
assert.equal(byName.get('Andi')?.badge?.id, 'pemula');
assert.equal(byName.get('Andi')?.points, 32);
// Bunga: streak putus karena terlambat, lalu 3 hari beruntun.
assert.equal(byName.get('Bunga')?.currentStreak, 3);
assert.equal(byName.get('Bunga')?.terlambat, 1);
// Citra: alpa di awal, lalu 4 hari beruntun sehingga memimpin.
assert.equal(byName.get('Citra')?.currentStreak, 4);
assert.equal(result.entries[0].nama, 'Citra');

// Hari kerja tanpa catatan kelas sama sekali dilewati (dianggap sekolah libur).
const noRecordDay = computeStreakLeaderboard(
  students,
  records.filter((record) => record.tanggal !== '2026-12-24'),
  { today: '2026-12-28', holidays: ['2026-12-23'], windowDays: 30 }
);
assert.equal(noRecordDay.schoolDays, 4);

console.log('test-streak: semua pemeriksaan lulus');
