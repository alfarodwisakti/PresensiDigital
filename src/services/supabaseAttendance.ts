import { clearFaceGalleryCache } from './faceGalleryMatcher';
import {
  enqueueOfflineAttendance,
  flushOfflineAttendanceQueue,
  isDeviceOnline,
  isLikelyNetworkError
} from './offlineAttendanceQueue';
import { deriveTokenFromSessionCode, generateSessionCode, resolveSessionInputToToken } from './sessionCode';
import { computeStreakLeaderboard } from './streakLeaderboard';
import type {
  ApiResponse,
  RekapHarianData,
  RekapMapelData,
  RekapPeriodeData,
  Siswa,
  SiswaRekapMapelStat,
  StreakLeaderboardData,
  TeachingSchedule
} from '../types';
import { supabase } from '../lib/supabase';

interface StudentRow {
  nomor_qr: string;
  barcode: string;
  nama: string;
  kelas: string;
  no_ortu: string | null;
  face_registered: boolean;
  face_mesh_registered: boolean;
  face_pose_registered: boolean;
}

interface FaceGalleryRow {
  nomor_qr: string;
  nama: string;
  kelas: string;
  face_descriptor: unknown;
  face_mesh3d: unknown;
  face_pose_gallery: unknown;
}

interface TeacherScheduleRow {
  id: string;
  teacher_user_id: string;
  teacher: string;
  mapel: string;
  kelas: string;
  weekday: number;
  starts_at: string;
  ends_at: string;
}

interface SubjectAttendanceRow {
  id: string;
  attendance_date: string;
  attendance_time: string;
  nomor_qr: string;
  nama: string;
  kelas: string;
  mapel: string;
  guru: string;
  teacher_user_id: string | null;
  status: 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Alpa';
  metode: 'Observasi' | 'Barcode' | 'Wajah' | 'Daring';
  keterangan: string;
}

interface AttendanceRow {
  id: string;
  attendance_date: string;
  attendance_time: string;
  nomor_qr: string;
  nama: string;
  kelas: string;
  status: 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Alpa';
  metode: 'Scan' | 'Manual' | 'Wajah' | 'Daring' | 'Otomatis';
  keterangan: string;
}

const failure = (message: string): ApiResponse => ({ success: false, message });

function isNumberArray(value: unknown, length: number): value is number[] {
  return Array.isArray(value) &&
    value.length === length &&
    value.every((item) => typeof item === 'number' && Number.isFinite(item));
}

function isFaceDescriptorVector(value: unknown): value is number[] {
  return isNumberArray(value, 512) || isNumberArray(value, 128);
}

function isFacePoseGallery(value: unknown): value is number[][] {
  return Array.isArray(value) && value.every((sample) => isFaceDescriptorVector(sample));
}

function faceColumnsFromPayload(
  payload: Record<string, unknown>
): { columns: Record<string, unknown>; error: string | null } {
  const columns: Record<string, unknown> = {};
  if (Object.prototype.hasOwnProperty.call(payload, 'faceDescriptor')) {
    const value = payload.faceDescriptor;
    if (value !== null && !isFaceDescriptorVector(value)) {
      return { columns: {}, error: 'Data faceDescriptor tidak valid (harus 512-D atau 128-D).' };
    }
    columns.face_descriptor = value;
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'faceMesh3d')) {
    const value = payload.faceMesh3d;
    if (value !== null && !isNumberArray(value, 64)) {
      return { columns: {}, error: 'Data faceMesh3d tidak valid.' };
    }
    columns.face_mesh3d = value;
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'facePoseGallery')) {
    const value = payload.facePoseGallery;
    if (value !== null && !isFacePoseGallery(value)) {
      return { columns: {}, error: 'Data facePoseGallery tidak valid.' };
    }
    columns.face_pose_gallery = value;
  }

  return { columns, error: null };
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  const date = String(value ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const localDate = date.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (localDate) return `${localDate[3]}-${localDate[2]}-${localDate[1]}`;
  return date;
}

const WEEKDAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

function getJakartaClock(): { weekday: number; minutes: number } {
  const date = new Date();
  const weekdayName = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long'
  }).format(date);
  const weekday = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    .indexOf(weekdayName) + 1;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  return { weekday, minutes: hour * 60 + minute };
}

function getJakartaDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function timeToMinutes(value: string): number {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1;
}

function getScheduleOpenMinutes(startsAtMinutes: number): number {
  // Guru jam pertama (mulai <= 08:00 WIB) dapat membuka presensi sejak pukul 07:00 WIB
  if (startsAtMinutes <= 8 * 60) {
    return Math.min(startsAtMinutes - 15, 7 * 60);
  }
  return startsAtMinutes - 15;
}

function scheduleFromRow(row: TeacherScheduleRow, clock = getJakartaClock()): TeachingSchedule {
  const startsAt = timeToMinutes(row.starts_at);
  const endsAt = timeToMinutes(row.ends_at);
  const openAt = getScheduleOpenMinutes(startsAt);
  return {
    guru: row.teacher,
    mapel: row.mapel,
    kelas: row.kelas,
    hari: WEEKDAY_NAMES[row.weekday - 1] || '',
    jamMulai: row.starts_at,
    jamSelesai: row.ends_at,
    activeNow:
      clock.weekday === row.weekday &&
      clock.minutes >= openAt &&
      clock.minutes < endsAt
  };
}

const STAFF_ROLE_CACHE_KEY = 'presensi8g_staff_role_cache_v1';

function readCachedStaffRole(expectedUserId?: string): { userId: string; role: 'admin' | 'teacher' } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STAFF_ROLE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { userId?: string; role?: string };
    if (
      !parsed?.userId ||
      (parsed.role !== 'admin' && parsed.role !== 'teacher') ||
      (expectedUserId && parsed.userId !== expectedUserId)
    ) {
      return null;
    }
    return { userId: parsed.userId, role: parsed.role };
  } catch {
    return null;
  }
}

function writeCachedStaffRole(staff: { userId: string; role: 'admin' | 'teacher' } | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (!staff) {
      localStorage.removeItem(STAFF_ROLE_CACHE_KEY);
    } else {
      localStorage.setItem(STAFF_ROLE_CACHE_KEY, JSON.stringify(staff));
    }
  } catch {
    // Abaikan
  }
}

async function getStaffRole(): Promise<{ userId: string; role: 'admin' | 'teacher' } | null> {
  if (!supabase) return null;

  // Baca sesi lokal terlebih dahulu agar tetap berfungsi saat perangkat offline
  let userId = '';
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    userId = sessionData.session?.user?.id || '';
  } catch {
    // Abaikan
  }

  if (!isDeviceOnline()) {
    return readCachedStaffRole(userId || undefined);
  }

  if (!userId) {
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        return isLikelyNetworkError(userError?.message) ? readCachedStaffRole() : null;
      }
      userId = userData.user.id;
    } catch (err) {
      return isLikelyNetworkError(err) ? readCachedStaffRole() : null;
    }
  }

  try {
    const { data, error } = await supabase
      .from('presensi8g_staff_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      if (isLikelyNetworkError(error.message)) {
        return readCachedStaffRole(userId);
      }
      return null;
    }
    if (data?.role !== 'admin' && data?.role !== 'teacher') {
      writeCachedStaffRole(null);
      return null;
    }
    const staff = { userId, role: data.role as 'admin' | 'teacher' };
    writeCachedStaffRole(staff);
    return staff;
  } catch (err) {
    if (isLikelyNetworkError(err)) {
      return readCachedStaffRole(userId);
    }
    return null;
  }
}

function emptySubjectReport(): RekapMapelData {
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

const studentFromRow = (row: StudentRow): Siswa => ({
  nomorQr: row.nomor_qr,
  barcode: row.barcode || row.nomor_qr,
  nama: row.nama,
  kelas: row.kelas,
  noOrtu: row.no_ortu || undefined,
  faceRegistered: row.face_registered,
  faceMeshRegistered: row.face_mesh_registered,
  facePoseRegistered: row.face_pose_registered
});

async function fetchStudentRowsWithVisitorFallback(
  kelas: string
): Promise<{ data: StudentRow[] | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase belum dikonfigurasi.' };
  const { data, error } = await supabase
    .from('presensi8g_students')
    .select('nomor_qr, barcode, nama, kelas, no_ortu, face_registered, face_mesh_registered, face_pose_registered')
    .eq('active', true)
    .eq('kelas', kelas)
    .order('nama');

  if (error) return { data: null, error: error.message };
  if (Array.isArray(data) && data.length > 0) {
    return { data: data as StudentRow[], error: null };
  }

  // Untuk akun Pengunjung (authenticated non-staf), RLS tabel siswa menyembunyikan data sensitif;
  // gunakan RPC read-only aman yang hanya mengembalikan identitas dasar tanpa no_ortu & biometrik.
  const { data: visitorData, error: visitorError } = await supabase.rpc('get_visitor_students', {
    p_kelas: kelas
  });
  if (visitorError) {
    return { data: (data as StudentRow[]) || [], error: null };
  }
  return { data: (visitorData as StudentRow[]) || [], error: null };
}

async function getStudents(kelas: string): Promise<ApiResponse> {
  const { data, error } = await fetchStudentRowsWithVisitorFallback(kelas);
  if (error || !data) return failure(`Gagal memuat siswa dari Supabase: ${error || 'Data tidak tersedia.'}`);
  return { success: true, data: data.map(studentFromRow) };
}

async function signIn(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const username = String(payload.username || '').trim().toLowerCase();
  const password = typeof payload.password === 'string' ? payload.password : '';
  if (!username || !password) return failure('Username dan kata sandi wajib diisi.');

  const { data, error } = await supabase.functions.invoke('staff-login', {
    body: { username, password }
  });
  if (error) {
    let detail = '';
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) {
        const parsed = await ctx.json() as { message?: string; error?: string };
        detail = parsed?.message || parsed?.error || '';
      }
    } catch {
      // Abaikan jika respons bukan JSON
    }
    return failure(
      detail || 'Login gagal. Pastikan fungsi staff-login sudah di-deploy dengan Verify JWT nonaktif.'
    );
  }
  if (
    !data ||
    typeof data.access_token !== 'string' ||
    typeof data.refresh_token !== 'string'
  ) {
    return failure('Layanan login Supabase mengirim sesi yang tidak valid.');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token
  });
  if (sessionError) return failure(`Gagal membuat sesi Supabase: ${sessionError.message}`);
  if (!sessionData.session || !sessionData.user) {
    return failure('Supabase tidak mengembalikan sesi login.');
  }

  const staff = await getStaffRole();
  if (!staff) {
    await supabase.auth.signOut();
    return failure('Akun belum diberi role Admin atau Guru di Supabase.');
  }

  const role = staff.role === 'admin' ? 'Admin' : 'Guru';
  return {
    success: true,
    provider: 'supabase',
    token: sessionData.session.access_token,
    expiresAt: (sessionData.session.expires_at || 0) * 1000,
    username,
    nama: String(sessionData.user.user_metadata?.full_name || username),
    role
  };
}

async function saveStudent(action: string, payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const nomorQr = String(payload.nomorQr || '').trim();
  const nama = String(payload.nama || '').trim();
  const kelas = String(payload.kelas || '').trim();
  if (!nomorQr || !nama || !kelas) {
    return failure('Nomor QR, nama, dan kelas wajib diisi.');
  }
  const faceFields = faceColumnsFromPayload(payload);
  if (faceFields.error) return failure(faceFields.error);

  if (action === 'tambahSiswa') {
    const { error } = await supabase.from('presensi8g_students').insert({
      nomor_qr: nomorQr,
      barcode: String(payload.barcode || nomorQr).trim(),
      nama,
      kelas,
      no_ortu: String(payload.noOrtu || '').trim() || null,
      ...faceFields.columns
    });
    return error ? failure(`Gagal menambahkan siswa: ${error.message}`) : { success: true };
  }

  const changes: {
    nama: string;
    kelas: string;
    no_ortu?: string | null;
    updated_at: string;
    [column: string]: unknown;
  } = {
    nama,
    kelas,
    updated_at: new Date().toISOString()
  };
  if (payload.noOrtu !== undefined) {
    changes.no_ortu = String(payload.noOrtu || '').trim() || null;
  }
  Object.assign(changes, faceFields.columns);
  const { data, error } = await supabase
    .from('presensi8g_students')
    .update(changes)
    .eq('nomor_qr', nomorQr)
    .eq('active', true)
    .select('nomor_qr')
    .maybeSingle();
  if (!error && !data) return failure('Siswa tidak ditemukan atau sudah dinonaktifkan.');
  return error ? failure(`Gagal memperbarui siswa: ${error.message}`) : { success: true };
}

async function getFaceGallery(kelas: string): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase
    .from('presensi8g_students')
    .select('nomor_qr, nama, kelas, face_descriptor, face_mesh3d, face_pose_gallery')
    .eq('active', true)
    .eq('kelas', kelas)
    .not('face_descriptor', 'is', null)
    .order('nama');

  if (error) return failure(`Gagal memuat galeri wajah dari Supabase: ${error.message}`);
  if (!data) return failure('Supabase tidak mengembalikan galeri wajah.');

  const rows = data as FaceGalleryRow[];
  return {
    success: true,
    data: rows
      .filter((row) => isFaceDescriptorVector(row.face_descriptor))
      .map((row) => ({
        nomorQr: row.nomor_qr,
        nama: row.nama,
        kelas: row.kelas,
        faceDescriptor: row.face_descriptor,
        faceMesh3d: isNumberArray(row.face_mesh3d, 64) ? row.face_mesh3d : null,
        facePoseGallery: isFacePoseGallery(row.face_pose_gallery) ? row.face_pose_gallery : null
      }))
  };
}

async function getSchoolHolidays(): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase
    .from('presensi8g_school_holidays')
    .select('holiday_date')
    .order('holiday_date');
  if (error) return failure(`Gagal memuat hari libur dari Supabase: ${error.message}`);
  return { success: true, data: (data || []).map((row) => row.holiday_date) };
}

async function setSchoolHolidays(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  if (
    !Array.isArray(payload.dates) ||
    !payload.dates.every((date) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))
  ) {
    return failure('Daftar tanggal libur tidak valid. Gunakan format YYYY-MM-DD.');
  }
  const dates = [...new Set(payload.dates as string[])].sort();
  const { data, error } = await supabase.rpc('set_school_holidays', { p_dates: dates });
  if (error) return failure(`Gagal menyimpan hari libur di Supabase: ${error.message}`);
  return {
    success: true,
    data: data || [],
    message: 'Tanggal libur berhasil disimpan di Supabase.'
  };
}

async function getTeacherSchedule(): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  if (!(await getStaffRole())) return failure('Akun ini tidak memiliki role petugas di Supabase.');
  const { data, error } = await supabase
    .from('presensi8g_teacher_schedules')
    .select('id, teacher_user_id, teacher, mapel, kelas, weekday, starts_at, ends_at')
    .eq('active', true)
    .order('weekday')
    .order('starts_at');
  if (error) return failure(`Gagal memuat jadwal guru dari Supabase: ${error.message}`);
  return {
    success: true,
    data: (data as TeacherScheduleRow[]).map((row) => scheduleFromRow(row))
  };
}

async function recordSubjectAttendance(
  action: 'simpanPresensiMapel' | 'simpanPresensiMapelBarcode',
  payload: Record<string, unknown>
): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const mapel = String(payload.mapel || '').trim();
  const kelas = String(payload.kelas || '8.G').trim();
  let records: Array<Record<string, unknown>>;
  if (action === 'simpanPresensiMapelBarcode') {
    const code = String(payload.nomorQr || '').trim();
    if (!mapel || !code) return failure('Mata pelajaran dan barcode wajib diisi.');
    const { data: students, error: studentsError } = await supabase
      .from('presensi8g_students')
      .select('nomor_qr, barcode')
      .eq('active', true)
      .eq('kelas', kelas);
    if (studentsError) return failure(`Gagal memeriksa barcode di Supabase: ${studentsError.message}`);
    const student = (students || []).find((row) =>
      row.nomor_qr.toLowerCase() === code.toLowerCase() ||
      row.barcode.toLowerCase() === code.toLowerCase()
    );
    if (!student) return failure(`Barcode tidak terdaftar pada kelas ${kelas}.`);
    records = [{ nomorQr: student.nomor_qr, status: 'Hadir', metode: 'Barcode', keterangan: '' }];
  } else {
    if (!mapel || !Array.isArray(payload.records) || payload.records.length === 0) {
      return failure('Mata pelajaran dan data kehadiran wajib diisi.');
    }
    records = payload.records as Array<Record<string, unknown>>;
  }

  const { data, error } = await supabase.rpc('record_subject_attendance', {
    p_mapel: mapel,
    p_kelas: kelas,
    p_guru: String(payload.guru || ''),
    p_records: records
  });
  if (error) return failure(`Presensi mata pelajaran tidak tersimpan di Supabase: ${error.message}`);
  if (!data || typeof data !== 'object') {
    return failure('Supabase mengirim respons presensi mata pelajaran yang tidak valid.');
  }
  return data as ApiResponse;
}

async function getSubjectAttendanceReport(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const staff = await getStaffRole();
  if (!staff) return failure('Akun ini tidak memiliki role petugas di Supabase.');

  let query = supabase
    .from('presensi8g_subject_attendance')
    .select('id, attendance_date, attendance_time, nomor_qr, nama, kelas, mapel, guru, teacher_user_id, status, metode, keterangan')
    .order('attendance_date', { ascending: false })
    .range(0, 99999);
  const startDate = toIsoDate(payload.mulai || payload.tanggalAwal || payload.dari || '');
  const endDate = toIsoDate(payload.selesai || payload.tanggalAkhir || payload.sampai || '');
  if (startDate) query = query.gte('attendance_date', startDate);
  if (endDate) query = query.lte('attendance_date', endDate);
  const [{ data, error }, { data: scheduleData }] = await Promise.all([
    query,
    supabase
      .from('presensi8g_teacher_schedules')
      .select('teacher, mapel, kelas')
      .eq('active', true)
  ]);
  if (error) return failure(`Gagal memuat rekap mata pelajaran dari Supabase: ${error.message}`);

  const rows = (data || []) as SubjectAttendanceRow[];
  const courseMap = new Map<string, { guru: string; mapel: string; kelas: string }>();
  ((scheduleData || []) as Array<{ teacher: string; mapel: string; kelas: string }>).forEach((sched) => {
    const guru = (sched.teacher || '').trim();
    const mapel = (sched.mapel || '').trim();
    const kelas = (sched.kelas || '').trim();
    if (!guru || !mapel || !kelas) return;
    const key = `${guru.toLowerCase()}|${mapel.toLowerCase()}|${kelas.toLowerCase()}`;
    if (!courseMap.has(key)) courseMap.set(key, { guru, mapel, kelas });
  });
  rows.forEach((row) => {
    const key = `${row.guru.toLowerCase()}|${row.mapel.toLowerCase()}|${row.kelas.toLowerCase()}`;
    if (!courseMap.has(key)) courseMap.set(key, { guru: row.guru, mapel: row.mapel, kelas: row.kelas });
  });
  const courses = [...courseMap.values()].sort((a, b) =>
    `${a.guru}|${a.mapel}|${a.kelas}`.localeCompare(`${b.guru}|${b.mapel}|${b.kelas}`)
  );
  if (!courses.length) return { success: true, data: emptySubjectReport() };

  const requestGuru = String(payload.guru || '').trim().toLowerCase();
  const requestMapel = String(payload.mapel || '').trim().toLowerCase();
  const requestKelas = String(payload.kelas || '').trim().toLowerCase();
  const selectedCourse = courses.find((course) =>
    (!requestGuru || course.guru.toLowerCase() === requestGuru) &&
    (!requestMapel || course.mapel.toLowerCase() === requestMapel) &&
    (!requestKelas || course.kelas.toLowerCase() === requestKelas)
  ) || courses[0];
  const scopedRows = rows.filter((row) =>
    row.guru.toLowerCase() === selectedCourse.guru.toLowerCase() &&
    row.mapel.toLowerCase() === selectedCourse.mapel.toLowerCase() &&
    row.kelas.toLowerCase() === selectedCourse.kelas.toLowerCase()
  );
  const meetingMap = new Map<string, {
    tanggal: string;
    mapel: string;
    guru: string;
    kelas: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    total: number;
  }>();
  scopedRows.forEach((row) => {
    let meeting = meetingMap.get(row.attendance_date);
    if (!meeting) {
      meeting = {
        tanggal: row.attendance_date,
        mapel: row.mapel,
        guru: row.guru,
        kelas: row.kelas,
        hadir: 0,
        izin: 0,
        sakit: 0,
        alpa: 0,
        total: 0
      };
      meetingMap.set(row.attendance_date, meeting);
    }
    if (row.status === 'Hadir' || row.status === 'Terlambat') meeting.hadir += 1;
    else if (row.status === 'Izin') meeting.izin += 1;
    else if (row.status === 'Sakit') meeting.sakit += 1;
    else if (row.status === 'Alpa') meeting.alpa += 1;
    meeting.total += 1;
  });
  const riwayatPertemuan = [...meetingMap.values()].sort((a, b) =>
    b.tanggal.localeCompare(a.tanggal)
  );

  const { data: students, error: studentError } = await supabase
    .from('presensi8g_students')
    .select('nomor_qr, nama')
    .eq('active', true)
    .eq('kelas', selectedCourse.kelas)
    .order('nama');
  if (studentError) return failure(`Gagal memuat siswa untuk rekap mapel: ${studentError.message}`);

  let totalHadir = 0;
  let totalIzin = 0;
  let totalSakit = 0;
  let totalAlpa = 0;
  const perSiswa: SiswaRekapMapelStat[] = (students || []).map((student) => {
    const studentRows = scopedRows.filter((row) =>
      row.nomor_qr.toLowerCase() === student.nomor_qr.toLowerCase()
    );
    const hadir = studentRows.filter((row) => row.status === 'Hadir' || row.status === 'Terlambat').length;
    const izin = studentRows.filter((row) => row.status === 'Izin').length;
    const sakit = studentRows.filter((row) => row.status === 'Sakit').length;
    const alpa = studentRows.filter((row) => row.status === 'Alpa').length;
    totalHadir += hadir;
    totalIzin += izin;
    totalSakit += sakit;
    totalAlpa += alpa;
    const denominator = Math.max(studentRows.length, riwayatPertemuan.length);
    return {
      nomorQr: student.nomor_qr,
      nama: student.nama,
      hadir,
      izin,
      sakit,
      alpa,
      totalPertemuan: denominator,
      persenHadir: denominator ? Math.round((hadir / denominator) * 100) : 0
    };
  });

  const report: RekapMapelData = {
    courses,
    selectedCourse,
    totalPertemuan: riwayatPertemuan.length,
    totalHadir,
    totalIzin,
    totalSakit,
    totalAlpa,
    perSiswa,
    riwayatPertemuan
  };
  return { success: true, data: report };
}

function randomFaceSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `pds_${hex}`;
}

async function hashToken(token: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function createOnlineSession(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const sessionCode = generateSessionCode();
  const token = await deriveTokenFromSessionCode(sessionCode);
  const startsAt = Number(payload.startsAt);
  const expiresAt = Number(payload.expiresAt);
  if (!Number.isFinite(startsAt) || !Number.isFinite(expiresAt) || startsAt >= expiresAt) {
    return failure('Waktu mulai dan tenggat sesi tidak valid.');
  }
  const { data, error } = await supabase.rpc('create_online_attendance_session', {
    p_token_hash: await hashToken(token),
    p_kelas: String(payload.kelas || '8.G'),
    p_starts_at: new Date(startsAt).toISOString(),
    p_expires_at: new Date(expiresAt).toISOString(),
    p_mapel: payload.mapel ? String(payload.mapel) : null
  });
  if (error) return failure(`Gagal membuat sesi di Supabase: ${error.message}`);
  if (!data || typeof data !== 'object') return failure('Respons sesi dari Supabase tidak valid.');
  return { success: true, attendanceSession: { ...data, token, sessionCode } as ApiResponse['attendanceSession'] };
}

async function getOnlineSession(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const resolved = await resolveSessionInputToToken(String(payload.sessionToken || ''));
  if (!resolved) return failure('Kode atau tautan sesi tidak valid.');
  const token = resolved;
  const { data, error } = await supabase.rpc('get_online_attendance_session', {
    p_token_hash: await hashToken(token)
  });
  if (error) return failure(`Gagal memeriksa sesi Supabase: ${error.message}`);
  if (!data || typeof data !== 'object') return failure('Tautan sesi tidak valid atau kedaluwarsa.');
  return { success: true, attendanceSession: data as ApiResponse['attendanceSession'] };
}

async function closeOnlineSession(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const resolved = await resolveSessionInputToToken(String(payload.sessionToken || ''));
  if (!resolved) return failure('Kode atau tautan sesi tidak valid.');
  const token = resolved;
  const { data, error } = await supabase.rpc('close_online_attendance_session', {
    p_token_hash: await hashToken(token)
  });
  if (error) return failure(`Gagal menutup sesi Supabase: ${error.message}`);
  if (data !== true) return failure('Sesi tidak ditemukan atau Anda bukan pembuat sesi.');
  return { success: true, message: 'Sesi presensi daring berhasil ditutup.' };
}

async function invokeFaceAttendance(
  action: 'daily' | 'verify' | 'submit',
  payload: Record<string, unknown>
): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  if ((action === 'verify' || action === 'submit') && typeof payload.sessionToken === 'string') {
    const resolved = await resolveSessionInputToToken(payload.sessionToken);
    if (!resolved) return failure('Kode atau tautan sesi tidak valid.');
    payload = { ...payload, sessionToken: resolved };
  }
  if (action === 'daily') {
    if (!(await getStaffRole())) return failure('Akun ini tidak memiliki role petugas di Supabase.');
    const { error: alpaError } = await supabase.rpc('record_automatic_alpa', {
      p_kelas: String(payload.kelas || '8.G')
    });
    if (alpaError) return failure(`Gagal membuat Alpa otomatis di Supabase: ${alpaError.message}`);
  }
  const invokeOnce = async (reqPayload: Record<string, unknown>) => {
    const res = await supabase.functions.invoke('face-attendance', {
      body: { ...reqPayload, action }
    });
    if (!res.error) return { data: res.data, errorMessage: '', errorCode: '' };
    let errorMessage = res.error.message || 'Layanan verifikasi wajah gagal.';
    let errorCode = '';
    try {
      const ctx = (res.error as { context?: Response }).context;
      if (ctx) {
        const rawText = await ctx.clone().text();
        try {
          const parsed = JSON.parse(rawText) as { message?: string; error?: string; code?: string };
          if (parsed?.code) errorCode = String(parsed.code);
          if (parsed?.message || parsed?.error) {
            errorMessage = String(parsed.message || parsed.error);
          }
        } catch {
          if (rawText.includes('3d_mismatch')) errorCode = '3d_mismatch';
        }
      }
    } catch {
      // Abaikan bila body error tidak dapat dibaca
    }
    if (!errorCode && errorMessage.includes('3d_mismatch')) {
      errorCode = '3d_mismatch';
    }
    return { data: res.data, errorMessage, errorCode };
  };

  let result = await invokeOnce(payload);
  // Bila Edge Function Supabase yang aktif masih versi lama dan menolak 3d_mismatch lintas kamera (HP vs laptop),
  // ulangi otomatis sekali menggunakan vektor wajah 128D saja agar presensi tetap berhasil.
  if (result.errorCode === '3d_mismatch' && 'faceMesh3d' in payload) {
    const { faceMesh3d: _omitted, ...descriptorOnlyPayload } = payload;
    result = await invokeOnce(descriptorOnlyPayload);
  }
  if (result.errorMessage) {
    return failure(
      result.errorCode === '3d_mismatch'
        ? 'Geometri 3D wajah berbeda antar perangkat. Hadapkan wajah lurus ke kamera atau deploy ulang fungsi face-attendance di Supabase.'
        : result.errorMessage
    );
  }
  const data = result.data;
  if (!data || typeof data !== 'object') return failure('Layanan wajah Supabase mengirim respons tidak valid.');
  return data as ApiResponse;
}

async function deactivateStudent(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const nomorQr = String(payload.nomorQr || '').trim();
  if (!nomorQr) return failure('Nomor QR kosong.');

  const { data, error } = await supabase
    .from('presensi8g_students')
    .update({ active: false, updated_at: new Date().toISOString() })
    .eq('nomor_qr', nomorQr)
    .eq('active', true)
    .select('nomor_qr')
    .maybeSingle();
  if (!error && !data) return failure('Siswa tidak ditemukan atau sudah dinonaktifkan.');
  return error ? failure(`Gagal menonaktifkan siswa: ${error.message}`) : { success: true };
}

async function getAttendanceRows(
  kelas: string,
  startDate?: string,
  endDate?: string
): Promise<{ data: AttendanceRow[] | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase belum dikonfigurasi.' };

  const rows: AttendanceRow[] = [];
  const pageSize = 1000;
  const maxRows = 100000;
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    let query = supabase
      .from('presensi8g_attendance')
      .select('id, attendance_date, attendance_time, nomor_qr, nama, kelas, status, metode, keterangan')
      .order('attendance_date')
      .order('attendance_time')
      .range(offset, offset + pageSize - 1);
    if (kelas) query = query.eq('kelas', kelas);
    if (startDate) query = query.gte('attendance_date', startDate);
    if (endDate) query = query.lte('attendance_date', endDate);

    const { data, error } = await query;
    if (error) return { data: null, error: error.message };
    rows.push(...(data as AttendanceRow[]));
    if (data.length < pageSize) return { data: rows, error: null };
  }
  return { data: null, error: 'Rentang rekap melebihi batas aman 100.000 catatan. Persempit rentang tanggal.' };
}

async function getDailyReport(payload: Record<string, unknown>): Promise<ApiResponse> {
  const date = toIsoDate(payload.tanggal || new Date());
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  if (date === getJakartaDate() && (await getStaffRole())) {
    const { error } = await supabase.rpc('record_automatic_alpa', {
      p_kelas: String(payload.kelas || '8.G')
    });
    if (error) return failure(`Gagal membuat Alpa otomatis di Supabase: ${error.message}`);
  }
  const rowsResult = await getAttendanceRows(String(payload.kelas || ''), date, date);
  if (rowsResult.error || !rowsResult.data) {
    return failure(`Gagal memuat presensi dari Supabase: ${rowsResult.error}`);
  }

  const rows = rowsResult.data;
  const data: RekapHarianData = {
    hadir: rows.filter((row) => row.status === 'Hadir' || row.status === 'Terlambat').length,
    terlambat: rows.filter((row) => row.status === 'Terlambat').length,
    izin: rows.filter((row) => row.status === 'Izin').length,
    sakit: rows.filter((row) => row.status === 'Sakit').length,
    alpa: rows.filter((row) => row.status === 'Alpa').length,
    log: rows.map((row) => ({
      jam: row.attendance_time,
      nomorQr: row.nomor_qr,
      nama: row.nama,
      status: row.status,
      metode: row.metode
    }))
  };
  return { success: true, data };
}

async function getPeriodReport(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const kelas = String(payload.kelas || '');
  const startDate = toIsoDate(payload.mulai || payload.tanggalAwal || payload.dari || '');
  const endDate = toIsoDate(payload.selesai || payload.tanggalAkhir || payload.sampai || '');
  const [studentsResult, attendanceResult] = await Promise.all([
    fetchStudentRowsWithVisitorFallback(kelas),
    getAttendanceRows(kelas, startDate, endDate)
  ]);

  if (studentsResult.error || !studentsResult.data) {
    return failure(`Gagal memuat siswa dari Supabase: ${studentsResult.error || 'Data tidak tersedia.'}`);
  }
  if (attendanceResult.error || !attendanceResult.data) {
    return failure(`Gagal memuat presensi dari Supabase: ${attendanceResult.error}`);
  }

  let totalHadir = 0;
  let totalIzin = 0;
  let totalSakit = 0;
  let totalAlpa = 0;
  const recordsByQr = new Map<string, AttendanceRow[]>();
  attendanceResult.data.forEach((row) => {
    const key = row.nomor_qr.toLowerCase();
    recordsByQr.set(key, [...(recordsByQr.get(key) || []), row]);
  });

  const perSiswa = (studentsResult.data as StudentRow[]).map((student) => {
    const records = recordsByQr.get(student.nomor_qr.toLowerCase()) || [];
    const hadir = records.filter((row) => row.status === 'Hadir' || row.status === 'Terlambat').length;
    const izin = records.filter((row) => row.status === 'Izin').length;
    const sakit = records.filter((row) => row.status === 'Sakit').length;
    const alpa = records.filter((row) => row.status === 'Alpa').length;
    totalHadir += hadir;
    totalIzin += izin;
    totalSakit += sakit;
    totalAlpa += alpa;
    return {
      nomorQr: student.nomor_qr,
      nama: student.nama,
      hadir,
      izin,
      sakit,
      alpa,
      persenHadir: records.length ? Math.round((hadir / records.length) * 100) : 0
    };
  });

  const data: RekapPeriodeData = { totalHadir, totalIzin, totalSakit, totalAlpa, perSiswa };
  return { success: true, data };
}

async function getStreakLeaderboard(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const kelas = String(payload.kelas || '8.G');
  const requestedWindow = Number(payload.windowDays);
  const windowDays = [30, 90, 180].includes(requestedWindow) ? requestedWindow : 90;
  const today = getJakartaDate();
  const start = new Date(`${today}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - (windowDays - 1));
  const startDate = start.toISOString().slice(0, 10);

  const [studentsResult, attendanceResult, holidaysResult] = await Promise.all([
    fetchStudentRowsWithVisitorFallback(kelas),
    getAttendanceRows(kelas, startDate, today),
    supabase.from('presensi8g_school_holidays').select('holiday_date')
  ]);

  if (studentsResult.error || !studentsResult.data) {
    return failure(`Gagal memuat siswa dari Supabase: ${studentsResult.error || 'Data tidak tersedia.'}`);
  }
  if (attendanceResult.error || !attendanceResult.data) {
    return failure(`Gagal memuat presensi dari Supabase: ${attendanceResult.error}`);
  }

  const holidays = holidaysResult.error
    ? []
    : ((holidaysResult.data || []) as Array<{ holiday_date: string }>).map(
        (row) => row.holiday_date
      );

  const data: StreakLeaderboardData = {
    ...computeStreakLeaderboard(
      studentsResult.data.map((student) => ({
        nomorQr: student.nomor_qr,
        nama: student.nama
      })),
      attendanceResult.data.map((row) => ({
        nomorQr: row.nomor_qr,
        tanggal: row.attendance_date,
        status: row.status
      })),
      { today, holidays, windowDays }
    ),
    kelas
  };
  return { success: true, data };
}

async function recordAttendance(
  payload: Record<string, unknown>,
  options: { skipOfflineEnqueue?: boolean } = {}
): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');

  const nomorQr = String(payload.nomorQr || '').trim();
  const nama = String(payload.nama || '').trim();
  const status = String(payload.status || 'Hadir') as NonNullable<ApiResponse['status']>;
  const metode = String(payload.metode || 'Scan');
  const keterangan = String(payload.keterangan || '');

  const queueLocally = (): ApiResponse => {
    const queued = enqueueOfflineAttendance({
      nomorQr,
      nama,
      kelas: String(payload.kelas || '8.G'),
      status,
      metode,
      keterangan,
      tanggal: typeof payload.tanggal === 'string' ? payload.tanggal : undefined,
      jam: typeof payload.jam === 'string' ? payload.jam : undefined
    });
    return {
      success: true,
      queuedOffline: true,
      duplicate: queued.duplicate,
      nomorQr,
      nama: queued.item.nama || nama || nomorQr,
      status,
      message: queued.duplicate
        ? `${queued.item.nama} sudah masuk antrean offline hari ini.`
        : `Tersimpan di antrean offline (${queued.item.nama}). Otomatis terkirim saat sinyal kembali.`,
      whatsapp: {
        success: true,
        message: 'Menunggu koneksi internet untuk mengirim notifikasi WhatsApp.'
      }
    };
  };

  if (!options.skipOfflineEnqueue && !isDeviceOnline() && nomorQr) {
    return queueLocally();
  }

  let data: unknown = null;
  let error: { message?: string } | null = null;
  try {
    const rpcRes = await supabase.rpc('record_attendance', {
      p_nomor_qr: nomorQr,
      p_status: status,
      p_metode: metode,
      p_keterangan: keterangan
    });
    data = rpcRes.data;
    error = rpcRes.error;
  } catch (err) {
    if (!options.skipOfflineEnqueue && nomorQr && isLikelyNetworkError(err)) {
      return queueLocally();
    }
    return failure(err instanceof Error ? err.message : 'Gagal menghubungi server presensi.');
  }

  if (error) {
    if (!options.skipOfflineEnqueue && nomorQr && isLikelyNetworkError(error.message)) {
      return queueLocally();
    }
    return failure(`Presensi tidak tersimpan di Supabase: ${error.message}`);
  }
  if (!data || typeof data !== 'object') {
    return failure('Supabase mengirim respons presensi yang tidak valid.');
  }
  const response = data as ApiResponse;
  if (response.success && !response.duplicate) {
    // Kirim WhatsApp Fonnte secara asinkron (latar belakang) agar konfirmasi presensi & suara siswa langsung instan (<0,5 dtk)
    const waPayload = {
      nomorQr: String(response.nomorQr || payload.nomorQr || '').trim(),
      nama: response.nama,
      status: String(response.status || payload.status || 'Hadir')
    };
    response.whatsapp = {
      success: true,
      message: 'Notifikasi WhatsApp sedang dikirim di latar belakang.'
    };
    void supabase.functions
      .invoke('send-whatsapp', { body: waPayload })
      .catch((err) => {
        console.warn('[WhatsApp] Pengiriman latar belakang gagal:', err);
      });
  }
  return response;
}

export async function syncOfflineAttendanceQueue(): Promise<{ synced: number; remaining: number }> {
  return flushOfflineAttendanceQueue(async (item) => {
    const res = await recordAttendance(
      {
        nomorQr: item.nomorQr,
        nama: item.nama,
        kelas: item.kelas,
        status: item.status,
        metode: item.metode,
        keterangan: item.keterangan,
        tanggal: item.tanggal,
        jam: item.jam
      },
      { skipOfflineEnqueue: true }
    );
    return {
      success: res.success,
      duplicate: res.duplicate,
      message: res.message
    };
  });
}

function getRealtimeStatus(): ApiResponse {
  return {
    success: true,
    data: {
      configured: Boolean(supabase)
    }
  };
}

async function getPublicAttendanceSummary(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase.rpc('get_public_attendance_summary', {
    p_kelas: String(payload.kelas || '8.G')
  });
  if (error) return failure(`Gagal memuat ringkasan publik dari Supabase: ${error.message}`);
  if (!data || typeof data !== 'object') return failure('Ringkasan publik Supabase tidak valid.');
  return { success: true, data };
}

async function invokeStaffAccounts(
  action: 'list' | 'create' | 'bulk_create' | 'update' | 'delete',
  payload: Record<string, unknown> = {}
): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase.functions.invoke('staff-accounts', {
    body: { action, ...payload }
  });
  if (error) {
    let message = error.message || 'Gagal menghubungi layanan manajemen akun Supabase.';
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) {
        const parsed = await ctx.json() as { message?: string };
        if (parsed?.message) message = parsed.message;
      }
    } catch {
      // Gunakan pesan error default
    }
    return failure(message);
  }
  if (!data || typeof data !== 'object') {
    return failure('Respons layanan manajemen akun tidak valid.');
  }
  return data as ApiResponse;
}

export async function callSupabaseAttendanceAPI(
  action: string,
  payload: Record<string, unknown>
): Promise<ApiResponse> {
  switch (action) {
    case 'login':
      return signIn(payload);
    case 'getDaftarSiswa':
      return getStudents(String(payload.kelas || '8.G'));
    case 'tambahSiswa':
    case 'editSiswa':
      return saveStudent(action, payload).then((r) => {
        clearFaceGalleryCache();
        return r;
      });
    case 'hapusSiswa':
      return deactivateStudent(payload).then((r) => {
        clearFaceGalleryCache();
        return r;
      });
    case 'getRekapHarian':
      return getDailyReport(payload);
    case 'getRekapPeriode':
      return getPeriodReport(payload);
    case 'getStreakLeaderboard':
      return getStreakLeaderboard(payload);
    case 'getRealtimeStatus':
      return getRealtimeStatus();
    case 'getPublicAttendanceSummary':
      return getPublicAttendanceSummary(payload);
    case 'getSchoolHolidays':
      return getSchoolHolidays();
    case 'setSchoolHolidays':
      return setSchoolHolidays(payload);
    case 'getJadwalGuru':
      return getTeacherSchedule();
    case 'getRekapMapel':
      return getSubjectAttendanceReport(payload);
    case 'simpanPresensiMapel':
    case 'simpanPresensiMapelBarcode':
      return recordSubjectAttendance(action, payload);
    case 'simpanPresensi':
      return recordAttendance(payload);
    case 'simpanPresensiWajahHarian':
      return invokeFaceAttendance('daily', payload);
    case 'buatSesiPresensiDaring':
      return createOnlineSession(payload);
    case 'getSesiPresensiDaring':
      return getOnlineSession(payload);
    case 'tutupSesiPresensiDaring':
      return closeOnlineSession(payload);
    case 'verifikasiPresensiDaring':
      return invokeFaceAttendance('verify', payload);
    case 'simpanPresensiDaring':
      return invokeFaceAttendance('submit', payload);
    case 'getGaleriWajahKelas':
      return getFaceGallery(String(payload.kelas || '8.G'));
    case 'getStaffAccounts':
      return invokeStaffAccounts('list');
    case 'createStaffAccount':
      return invokeStaffAccounts('create', payload);
    case 'bulkCreateStaffAccounts':
      return invokeStaffAccounts('bulk_create', payload);
    case 'updateStaffAccount':
      return invokeStaffAccounts('update', payload);
    case 'deleteStaffAccount':
      return invokeStaffAccounts('delete', payload);
    default:
      return failure(`Aksi ${action} belum tersedia pada backend Supabase.`);
  }
}
