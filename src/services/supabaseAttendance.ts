import type { ApiResponse, RekapHarianData, RekapPeriodeData, Siswa } from '../types';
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

function isFacePoseGallery(value: unknown): value is number[][] {
  return Array.isArray(value) && value.every((sample) => isNumberArray(sample, 128));
}

function faceColumnsFromPayload(
  payload: Record<string, unknown>
): { columns: Record<string, unknown>; error: string | null } {
  const columns: Record<string, unknown> = {};
  const fields = [
    { payloadKey: 'faceDescriptor', column: 'face_descriptor', length: 128 },
    { payloadKey: 'faceMesh3d', column: 'face_mesh3d', length: 64 }
  ] as const;

  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(payload, field.payloadKey)) continue;
    const value = payload[field.payloadKey];
    if (value !== null && !isNumberArray(value, field.length)) {
      return { columns: {}, error: `Data ${field.payloadKey} tidak valid.` };
    }
    columns[field.column] = value;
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

async function getStudents(kelas: string): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase
    .from('presensi8g_students')
    .select('nomor_qr, barcode, nama, kelas, no_ortu, face_registered, face_mesh_registered, face_pose_registered')
    .eq('active', true)
    .eq('kelas', kelas)
    .order('nama');

  if (error) return failure(`Gagal memuat siswa dari Supabase: ${error.message}`);
  return { success: true, data: (data as StudentRow[]).map(studentFromRow) };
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
      .filter((row) => isNumberArray(row.face_descriptor, 128))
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
    supabase
      .from('presensi8g_students')
      .select('nomor_qr, barcode, nama, kelas, no_ortu')
      .eq('active', true)
      .eq('kelas', kelas)
      .order('nama'),
    getAttendanceRows(kelas, startDate, endDate)
  ]);

  if (studentsResult.error) return failure(`Gagal memuat siswa dari Supabase: ${studentsResult.error.message}`);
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

async function recordAttendance(payload: Record<string, unknown>): Promise<ApiResponse> {
  if (!supabase) return failure('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase.rpc('record_attendance', {
    p_nomor_qr: String(payload.nomorQr || '').trim(),
    p_status: String(payload.status || 'Hadir'),
    p_metode: String(payload.metode || 'Scan'),
    p_keterangan: String(payload.keterangan || '')
  });

  if (error) return failure(`Presensi tidak tersimpan di Supabase: ${error.message}`);
  if (!data || typeof data !== 'object') {
    return failure('Supabase mengirim respons presensi yang tidak valid.');
  }
  const response = data as ApiResponse;
  if (response.success && !response.duplicate) {
    response.whatsapp = {
      success: false,
      message: 'Notifikasi WhatsApp belum diintegrasikan dengan backend Supabase.'
    };
  }
  return response;
}

function getRealtimeStatus(): ApiResponse {
  return {
    success: true,
    data: {
      configured: Boolean(supabase)
    }
  };
}

export async function callSupabaseAttendanceAPI(
  action: string,
  payload: Record<string, unknown>
): Promise<ApiResponse> {
  switch (action) {
    case 'getDaftarSiswa':
      return getStudents(String(payload.kelas || '8.G'));
    case 'tambahSiswa':
    case 'editSiswa':
      return saveStudent(action, payload);
    case 'hapusSiswa':
      return deactivateStudent(payload);
    case 'getRekapHarian':
      return getDailyReport(payload);
    case 'getRekapPeriode':
      return getPeriodReport(payload);
    case 'getRealtimeStatus':
      return getRealtimeStatus();
    case 'simpanPresensi':
      return recordAttendance(payload);
    case 'getGaleriWajahKelas':
      return getFaceGallery(String(payload.kelas || '8.G'));
    default:
      return failure(`Aksi ${action} belum tersedia pada backend Supabase.`);
  }
}
