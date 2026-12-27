export interface Siswa {
  nomorQr: string;
  barcode?: string;
  nama: string;
  kelas: string;
  email?: string;
  noOrtu?: string;
  faceRegistered?: boolean;
  faceMeshRegistered?: boolean;
  facePoseRegistered?: boolean;
}

export type StatusPresensi = 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Alpa';
export type MetodePresensi = 'Scan' | 'Manual' | 'Wajah' | 'Daring' | 'Otomatis' | 'Observasi' | 'Barcode';

export interface PresensiRecord {
  id: string;
  tanggal: string; // Format: dd/mm/yyyy atau yyyy-mm-dd
  jam: string;     // Format: HH:mm:ss atau HH:mm
  nomorQr: string;
  nama: string;
  kelas: string;
  status: StatusPresensi;
  metode: MetodePresensi;
  keterangan: string;
  mapel?: string;
  guru?: string;
}

export interface StaffAccount {
  username: string;
  nama: string;
  role: 'admin' | 'teacher';
  createdAt?: string;
}

export interface UserSession {
  username: string;
  nama: string;
  role: string;
  token: string;
  email?: string;
  provider?: 'local' | 'supabase';
  expiresAt?: number;
}

export interface TeachingSchedule {
  guru: string;
  mapel: string;
  kelas: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  activeNow: boolean;
}

export interface RekapHarianData {
  hadir: number;
  terlambat: number;
  izin: number;
  sakit: number;
  alpa: number;
  log: Array<{
    jam: string;
    nomorQr: string;
    nama: string;
    status: StatusPresensi;
    metode: MetodePresensi;
  }>;
}

export interface SiswaRekapStat {
  nomorQr: string;
  nama: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  persenHadir: number;
}

export interface RekapPeriodeData {
  totalHadir: number;
  totalIzin: number;
  totalSakit: number;
  totalAlpa: number;
  perSiswa: SiswaRekapStat[];
}

export interface SubjectCourseOption {
  guru: string;
  mapel: string;
  kelas: string;
}

export interface PertemuanMapelSummary {
  tanggal: string;
  mapel: string;
  guru: string;
  kelas: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
}

export interface SiswaRekapMapelStat extends SiswaRekapStat {
  totalPertemuan: number;
}

export interface RekapMapelData {
  courses: SubjectCourseOption[];
  selectedCourse: SubjectCourseOption | null;
  totalPertemuan: number;
  totalHadir: number;
  totalIzin: number;
  totalSakit: number;
  totalAlpa: number;
  perSiswa: SiswaRekapMapelStat[];
  riwayatPertemuan: PertemuanMapelSummary[];
}

export interface StreakBadge {
  id: string;
  label: string;
  minStreak: number;
}

export interface SiswaStreakStat {
  nomorQr: string;
  nama: string;
  /** Hari sekolah beruntun hadir tepat waktu sampai hari sekolah terakhir. */
  currentStreak: number;
  /** Streak terpanjang dalam jendela hitung. */
  bestStreak: number;
  hadirTepatWaktu: number;
  terlambat: number;
  izinSakit: number;
  alpa: number;
  points: number;
  badge: StreakBadge | null;
}

export interface StreakLeaderboardData {
  kelas: string;
  windowDays: number;
  /** Jumlah hari sekolah yang benar-benar dihitung dalam jendela. */
  schoolDays: number;
  generatedForDate: string;
  entries: SiswaStreakStat[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  queuedOffline?: boolean;
  message?: string;
  data?: T;
  attendanceSession?: {
    token?: string;
    sessionCode?: string;
    kelas: string;
    startsAt: number;
    expiresAt: number;
    active: boolean;
    available: boolean;
    attendanceMode?: 'perMapel' | 'harian';
    mapel?: string;
    guru?: string;
  };
  nama?: string;
  nomorQr?: string;
  status?: StatusPresensi;
  username?: string;
  role?: string;
  token?: string;
  email?: string;
  provider?: 'local' | 'supabase';
  expiresAt?: number;
  noOrtu?: string;
  saved?: number;
  skipped?: string[];
  duplicate?: boolean;
  whatsapp?: {
    success: boolean;
    message: string;
  };
  offline?: boolean;
}
