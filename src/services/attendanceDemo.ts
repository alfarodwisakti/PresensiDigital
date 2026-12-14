import type { RekapMapelData, Siswa, SubjectCourseOption, TeachingSchedule } from '../types';

export interface DemoClockValue {
  date: string;
  time: string;
}

const STORAGE_KEY = 'presensi_dev_demo_clock';
const CHANGE_EVENT = 'presensi-dev-demo-clock-change';

export function getDemoClock(): DemoClockValue | null {
  if (!import.meta.env.DEV) return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as DemoClockValue;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value.date) && /^\d{2}:\d{2}$/.test(value.time)) {
      return value;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return null;
}

export function setDemoClock(value: DemoClockValue): void {
  if (!import.meta.env.DEV) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearDemoClock(): void {
  if (!import.meta.env.DEV) return;
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToDemoClock(listener: () => void): () => void {
  if (!import.meta.env.DEV) return () => undefined;
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

export function getDemoSchedules(guru: string): TeachingSchedule[] {
  return [
    { guru, mapel: 'IPA', kelas: '8.G', hari: 'Senin', jamMulai: '08:00', jamSelesai: '09:20', activeNow: false },
    { guru, mapel: 'MATEMATIKA', kelas: '8.G', hari: 'Selasa', jamMulai: '09:00', jamSelesai: '10:20', activeNow: false },
    { guru, mapel: 'BAHASA INDONESIA', kelas: '8.G', hari: 'Rabu', jamMulai: '10:00', jamSelesai: '11:20', activeNow: false },
    { guru, mapel: 'IPS', kelas: '8.G', hari: 'Kamis', jamMulai: '08:00', jamSelesai: '09:20', activeNow: false },
    { guru, mapel: 'INFORMATIKA', kelas: '8.G', hari: 'Jumat', jamMulai: '09:00', jamSelesai: '10:20', activeNow: false }
  ];
}

export function getDemoStudents(kelas: string): Siswa[] {
  return [
    { nomorQr: 'DEMO-001', barcode: 'DEMO-001', nama: 'Siswa Demo 01', kelas },
    { nomorQr: 'DEMO-002', barcode: 'DEMO-002', nama: 'Siswa Demo 02', kelas },
    { nomorQr: 'DEMO-003', barcode: 'DEMO-003', nama: 'Siswa Demo 03', kelas }
  ];
}

export function isScheduleActiveAt(
  schedule: TeachingSchedule,
  clock: DemoClockValue | null
): boolean {
  if (!clock) return schedule.activeNow;

  const dateParts = clock.date.split('-').map(Number);
  const selectedDay = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2])).getUTCDay();
  const dayNumbers: Record<string, number> = {
    minggu: 0, sunday: 0,
    senin: 1, monday: 1,
    selasa: 2, tuesday: 2,
    rabu: 3, wednesday: 3,
    kamis: 4, thursday: 4,
    jumat: 5, friday: 5,
    sabtu: 6, saturday: 6
  };
  const start = schedule.jamMulai.split(':').map(Number);
  const end = schedule.jamSelesai.split(':').map(Number);
  const now = clock.time.split(':').map(Number);
  const startMinutes = start[0] * 60 + start[1];
  const endMinutes = end[0] * 60 + end[1];
  const nowMinutes = now[0] * 60 + now[1];

  const openMinutes =
    startMinutes <= 8 * 60 ? Math.min(startMinutes - 15, 7 * 60) : startMinutes - 15;
  return dayNumbers[schedule.hari.trim().toLowerCase()] === selectedDay &&
    nowMinutes >= openMinutes &&
    nowMinutes < endMinutes;
}

export function getDemoRekapMapel(
  guruNama: string,
  isAdmin: boolean,
  requestedGuru?: string,
  requestedMapel?: string
): RekapMapelData {
  const teacherCourses: SubjectCourseOption[] = isAdmin
    ? [
        { guru: 'Budi Santoso, S.Pd', mapel: 'MATEMATIKA', kelas: '8.G' },
        { guru: 'Budi Santoso, S.Pd', mapel: 'INFORMATIKA', kelas: '8.G' },
        { guru: 'Siti Rahma, M.Pd', mapel: 'IPA', kelas: '8.G' },
        { guru: 'Rina Marlina, S.Pd', mapel: 'BAHASA INDONESIA', kelas: '8.G' }
      ]
    : getDemoSchedules(guruNama).map((s) => ({
        guru: s.guru,
        mapel: s.mapel,
        kelas: s.kelas
      }));

  const selectedCourse =
    teacherCourses.find(
      (c) =>
        (!requestedGuru || c.guru.toLowerCase() === requestedGuru.toLowerCase()) &&
        (!requestedMapel || c.mapel.toLowerCase() === requestedMapel.toLowerCase())
    ) ||
    teacherCourses[0] ||
    null;

  if (!selectedCourse) {
    return {
      courses: [],
      selectedCourse: null,
      totalPertemuan: 0,
      totalHadir: 0,
      totalIzin: 0,
      totalSakit: 0,
      totalAlpa: 0,
      perSiswa: [],
      riwayatPertemuan: []
    };
  }

  const demoStudents = getDemoStudents(selectedCourse.kelas);
  const perSiswa = demoStudents.map((s, idx) => {
    const hadir = idx === 2 ? 2 : 3;
    const izin = idx === 2 ? 1 : 0;
    return {
      nomorQr: s.nomorQr,
      nama: s.nama,
      hadir,
      izin,
      sakit: 0,
      alpa: 0,
      totalPertemuan: 3,
      persenHadir: Math.round((hadir / 3) * 100)
    };
  });

  return {
    courses: teacherCourses,
    selectedCourse,
    totalPertemuan: 3,
    totalHadir: 8,
    totalIzin: 1,
    totalSakit: 0,
    totalAlpa: 0,
    perSiswa,
    riwayatPertemuan: [
      {
        tanggal: '2026-12-09',
        mapel: selectedCourse.mapel,
        guru: selectedCourse.guru,
        kelas: selectedCourse.kelas,
        hadir: 3,
        izin: 0,
        sakit: 0,
        alpa: 0,
        total: 3
      },
      {
        tanggal: '2026-12-02',
        mapel: selectedCourse.mapel,
        guru: selectedCourse.guru,
        kelas: selectedCourse.kelas,
        hadir: 2,
        izin: 1,
        sakit: 0,
        alpa: 0,
        total: 3
      },
      {
        tanggal: '2026-11-25',
        mapel: selectedCourse.mapel,
        guru: selectedCourse.guru,
        kelas: selectedCourse.kelas,
        hadir: 3,
        izin: 0,
        sakit: 0,
        alpa: 0,
        total: 3
      }
    ]
  };
}
