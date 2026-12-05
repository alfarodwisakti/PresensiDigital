import type { Siswa, TeachingSchedule } from '../types';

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

  return dayNumbers[schedule.hari.trim().toLowerCase()] === selectedDay &&
    nowMinutes >= startMinutes - 15 &&
    nowMinutes < endMinutes;
}
