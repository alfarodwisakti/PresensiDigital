import {
  Siswa,
  PresensiRecord,
  UserSession,
  ApiResponse,
  RekapHarianData,
  RekapPeriodeData,
  RekapMapelData,
  StatusPresensi,
  SiswaRekapStat,
  TeachingSchedule
} from '../types';
import { callSupabaseAttendanceAPI } from './supabaseAttendance';

export const DEFAULT_KELAS = "8.G";
const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycby8k11PjlZ188zE-h6APFkdqucu-O-3MIp18GduMil-s3GfMwGTGLqocAR04kfa9B-uEw/exec";
const SUPABASE_ACTIONS = new Set([
  'getDaftarSiswa',
  'tambahSiswa',
  'editSiswa',
  'hapusSiswa',
  'getRekapHarian',
  'getRekapPeriode',
  'getRealtimeStatus',
  'simpanPresensi',
  'getGaleriWajahKelas'
]);

export function isTeacherRole(role?: string): boolean {
  return /^guru(?:\s|$)/i.test(role?.trim() || '');
}

const INITIAL_SISWA: Siswa[] = [];

export function getApiUrl(): string {
  return localStorage.getItem("presensi_api_url") || DEFAULT_API_URL;
}

export function setApiUrl(url: string): void {
  localStorage.setItem("presensi_api_url", url.trim());
}

export function resetApiUrl(): void {
  localStorage.setItem("presensi_api_url", DEFAULT_API_URL);
}

export interface OnlineAttendanceSession {
  token?: string;
  kelas: string;
  startsAt: number;
  expiresAt: number;
  active: boolean;
  available: boolean;
  attendanceMode: 'perMapel' | 'harian';
  mapel?: string;
  guru?: string;
}

export async function createOnlineAttendanceSession(
  kelas: string,
  startsAt: number,
  expiresAt: number,
  mapel?: string
): Promise<ApiResponse<OnlineAttendanceSession>> {
  return callAPI("buatSesiPresensiDaring", { kelas, startsAt, expiresAt, mapel });
}

export async function closeOnlineAttendanceSession(token: string): Promise<ApiResponse> {
  return callAPI("tutupSesiPresensiDaring", { sessionToken: token });
}

export async function getOnlineAttendanceSession(token: string): Promise<ApiResponse<OnlineAttendanceSession>> {
  const response = await callAPI("getSesiPresensiDaring", { sessionToken: token });
  if (response.success && response.attendanceSession) {
    const startsAt = Number.isFinite(response.attendanceSession.startsAt)
      ? response.attendanceSession.startsAt
      : 0;
    return {
      ...response,
      attendanceSession: {
        ...response.attendanceSession,
        startsAt,
        available:
          typeof response.attendanceSession.available === "boolean"
            ? response.attendanceSession.available
            : true,
        attendanceMode:
          response.attendanceSession.attendanceMode === "perMapel" ||
          Boolean(response.attendanceSession.mapel)
            ? "perMapel"
            : "harian"
      }
    };
  }
  return response;
}

export async function getTeacherSchedule(): Promise<ApiResponse<TeachingSchedule[]>> {
  return callAPI("getJadwalGuru");
}

export interface GetRekapMapelParams {
  mulai: string;
  selesai: string;
  kelas?: string;
  guru?: string;
  mapel?: string;
}

export async function getSubjectAttendanceRecap(
  params: GetRekapMapelParams
): Promise<ApiResponse<RekapMapelData>> {
  const response = await callAPI("getRekapMapel", params);
  if (
    !response.success &&
    (response.message?.includes("Action getRekapMapel belum diimplementasi") ||
      response.message === "Aksi tidak dikenali.")
  ) {
    return {
      ...response,
      message:
        "Backend Apps Script belum memuat fitur Rekap Mata Pelajaran. Deploy versi terbaru PresensiDigital.gs pada Google Apps Script."
    };
  }
  return response;
}

export async function verifyOnlineAttendance(
  sessionToken: string,
  faceDescriptor: number[],
  faceMesh3d?: number[]
): Promise<ApiResponse> {
  const response = await callAPI("verifikasiPresensiDaring", {
    sessionToken,
    faceDescriptor,
    ...(Array.isArray(faceMesh3d) ? { faceMesh3d } : {})
  });
  if (
    !response.success &&
    (response.message?.includes("Action verifikasiPresensiDaring belum diimplementasi") ||
      response.message === "Aksi tidak dikenali.")
  ) {
    return {
      ...response,
      message: "Backend Apps Script belum menjalankan verifikasi wajah. Deploy versi terbaru Apps Script, pastikan URL Web App di Pengaturan mengarah ke deployment tersebut, lalu buat sesi baru."
    };
  }
  return response;
}

export async function saveDailyFaceAttendance(
  kelas: string,
  faceDescriptor: number[],
  faceMesh3d?: number[]
): Promise<ApiResponse> {
  const response = await callAPI("simpanPresensiWajahHarian", {
    kelas,
    faceDescriptor,
    ...(Array.isArray(faceMesh3d) ? { faceMesh3d } : {})
  });
  if (
    !response.success &&
    (response.message?.includes("Action simpanPresensiWajahHarian belum diimplementasi") ||
      response.message === "Aksi tidak dikenali.")
  ) {
    return {
      ...response,
      message: "Backend Apps Script belum menjalankan pencatatan wajah harian. Deploy versi terbaru Apps Script dan pastikan URL Web App di Pengaturan mengarah ke deployment tersebut."
    };
  }
  return response;
}

export async function submitOnlineAttendance(
  sessionToken: string,
  faceDescriptor: number[],
  faceMesh3d?: number[]
): Promise<ApiResponse> {
  const response = await callAPI("simpanPresensiDaring", {
    sessionToken,
    faceDescriptor,
    ...(Array.isArray(faceMesh3d) ? { faceMesh3d } : {})
  });
  if (
    !response.success &&
    (response.message?.includes("Action simpanPresensiDaring belum diimplementasi") ||
      response.message?.includes("Pencatatan langsung melalui tautan daring dinonaktifkan"))
  ) {
    return {
      ...response,
      message: "Backend Apps Script belum menjalankan pencocokan wajah. Deploy versi terbaru Apps Script, pastikan URL Web App di Pengaturan mengarah ke deployment tersebut, lalu buat sesi baru."
    };
  }
  return response;
}

// Session Storage (Cookie + localStorage + sessionStorage)
const SESSION_STORAGE_KEY = "presensi_user";
const SESSION_COOKIE_NAME = "presensi_session";
export const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const match = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(prefix));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch {
    return null;
  }
}

function writeSessionCookie(serialized: string, expiresAtMs: number): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const encoded = encodeURIComponent(serialized);
  // Batas ukuran 1 cookie browser adalah ~4KB; token JWT panjang tetap aman di localStorage.
  if (encoded.length > 3600) return;
  const maxAgeSeconds = Math.max(60, Math.floor((expiresAtMs - Date.now()) / 1000));
  const expiresUtc = new Date(expiresAtMs).toUTCString();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  try {
    document.cookie = `${SESSION_COOKIE_NAME}=${encoded}; Max-Age=${maxAgeSeconds}; Expires=${expiresUtc}; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Abaikan jika browser membatasi penulisan cookie
  }
}

function deleteSessionCookie(): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  try {
    document.cookie = `${SESSION_COOKIE_NAME}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Abaikan
  }
}

export function saveSession(user: UserSession): void {
  const provider = user.provider ?? "local";
  const expiresAt =
    typeof user.expiresAt === "number" && Number.isFinite(user.expiresAt)
      ? user.expiresAt
      : Date.now() + DEFAULT_SESSION_TTL_MS;
  const normalizedUser: UserSession = {
    ...user,
    provider,
    expiresAt
  };
  const serialized = JSON.stringify(normalizedUser);
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Fallback ke cookie/sessionStorage bila localStorage penuh/dibatasi
  }
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Abaikan
  }
  writeSessionCookie(serialized, expiresAt);
}

export function getSession(): UserSession | null {
  let raw: string | null = null;
  let fromCookieOnly = false;
  try {
    raw = localStorage.getItem(SESSION_STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (!raw) {
    raw = readCookieValue(SESSION_COOKIE_NAME);
    fromCookieOnly = Boolean(raw);
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.token) {
      clearSession();
      return null;
    }
    if (typeof parsed.expiresAt === "number" && parsed.expiresAt <= Date.now()) {
      clearSession();
      return null;
    }
    const normalized: UserSession = {
      ...parsed,
      provider: parsed.provider === "supabase" ? "supabase" : "local"
    };
    if (fromCookieOnly) {
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalized));
      } catch {
        // Abaikan
      }
    }
    return normalized;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Abaikan
  }
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Abaikan
  }
  deleteSessionCookie();
}

// Date & Time formatting
export function formatTanggal(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatJam(date: Date = new Date()): string {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function normalizeDateString(value: any): string {
  if (!value) return "";
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
    const [day, month, year] = str.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  if (/^\d{2}-\d{2}-\d{4}$/.test(str)) {
    const [day, month, year] = str.split("-");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  return str;
}

export function normalizeTimeString(value: any): string {
  return String(value ?? "").trim().replace(/\./g, ":");
}

export function escapeHtml(value: any): string {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  }[char] || char));
}

function normalizeSiswaRecord(student: any): Siswa {
  const nomorQr = String(
    student?.nomorQr ??
    student?.["Nomor Qr"] ??
    student?.["nomor qr"] ??
    student?.noqr ??
    student?.nisn ??
    student?.nis ??
    ""
  ).trim();
  const barcode = String(student?.barcode ?? nomorQr).trim();
  const noOrtu = String(
    student?.noOrtu ||
    student?.["no_ortu"] ||
    student?.["No Ortu"] ||
    student?.nohp ||
    student?.noHp ||
    student?.nomorHp ||
    student?.noWa ||
    student?.["No HP Orang Tua"] ||
    student?.["Nomor HP Orang Tua"] ||
    student?.["Nomor WA Orang Tua"] ||
    student?.["WhatsApp Orang Tua"] ||
    student?.["No WhatsApp Orang Tua"] ||
    student?.["Nomor WhatsApp Orang Tua"] ||
    student?.["WhatsApp Wali"] ||
    ""
  ).trim();
  return {
    nomorQr,
    barcode: barcode || nomorQr,
    nama: String(student?.nama ?? student?.Nama ?? "").trim(),
    kelas: String(student?.kelas ?? student?.Kelas ?? "").trim(),
    noOrtu: noOrtu || undefined,
    faceRegistered: Boolean(student?.faceRegistered),
    faceMeshRegistered: Boolean(student?.faceMeshRegistered),
    facePoseRegistered: Boolean(student?.facePoseRegistered)
  };
}

// Local Database Helpers
function getLocalSiswa(): Siswa[] {
  const raw = localStorage.getItem("presensi_local_siswa");
  if (!raw) {
    localStorage.setItem("presensi_local_siswa", JSON.stringify(INITIAL_SISWA));
    return INITIAL_SISWA;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_SISWA;
    }
    return parsed.map(normalizeSiswaRecord);
  } catch {
    return INITIAL_SISWA;
  }
}

function saveLocalSiswa(list: Siswa[]): void {
  localStorage.setItem("presensi_local_siswa", JSON.stringify(list.map(normalizeSiswaRecord)));
}

function getLocalRecords(): PresensiRecord[] {
  const raw = localStorage.getItem("presensi_local_records");
  if (!raw) {
    const today = formatTanggal();
    const sampleRecords: PresensiRecord[] = [
      {
        id: "rec_1",
        tanggal: today,
        jam: "06:45:12",
        nomorQr: "2408001",
        nama: "Ahmad Fauzi",
        kelas: "8.G",
        status: "Hadir",
        metode: "Scan",
        keterangan: ""
      }
    ];
    localStorage.setItem("presensi_local_records", JSON.stringify(sampleRecords));
    return sampleRecords;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveLocalRecords(records: PresensiRecord[]): void {
  localStorage.setItem("presensi_local_records", JSON.stringify(records));
}

// Local execution helper
function executeLocalAction(action: string, payload: any): ApiResponse {
  const session = getSession();

  if (action === "login") {
    // Admin credentials are verified only by the Apps Script endpoint. They are
    // intentionally never copied into localStorage or used for offline login.
    return {
      success: false,
      message: "Login Admin memerlukan koneksi ke server. Periksa URL Web App dan koneksi internet."
    };
  }

  if (!session?.token) {
    return { success: false, message: "Sesi login tidak valid atau sudah berakhir." };
  }

  if (action === "getDaftarSiswa") {
    const list = getLocalSiswa();
    const filtered = payload.kelas
      ? list.filter(s => s.kelas.toUpperCase() === String(payload.kelas).toUpperCase())
      : list;
    return { success: true, data: filtered };
  }

  if (action === "tambahSiswa") {
    const { nomorQr, barcode, nama, kelas } = payload;
    if (!nomorQr || !nama || !kelas) {
      return { success: false, message: "Nomor QR, nama, dan kelas wajib diisi." };
    }
    const cleanBarcode = String(barcode ?? nomorQr).trim();
    const list = getLocalSiswa();
    list.push({
      nomorQr: nomorQr.trim(),
      barcode: cleanBarcode || nomorQr.trim(),
      nama: nama.trim(),
      kelas: kelas.trim(),
      faceRegistered: Array.isArray(payload.faceDescriptor) && payload.faceDescriptor.length === 128,
      faceMeshRegistered: Array.isArray(payload.faceMesh3d) && payload.faceMesh3d.length === 64
    });
    saveLocalSiswa(list);
    return { success: true };
  }

  if (action === "simpanPresensi") {
    const { nomorQr, status: statusInput, metode, tanggal, jam, keterangan, kelas, noOrtu } = payload;
    const list = getLocalSiswa();
    const siswa = list.find(s => s.nomorQr.trim() === String(nomorQr).trim());
    if (!siswa) {
      return { success: false, message: `Nomor QR "${nomorQr}" tidak ditemukan / tidak terdaftar.` };
    }

    const attendanceDate = tanggal || formatTanggal();
    const attendanceTime = jam || formatJam();
    const records = getLocalRecords();
    const alreadyRecorded = records.some(record =>
      record.nomorQr.trim().toLowerCase() === siswa.nomorQr.trim().toLowerCase() &&
      normalizeDateString(record.tanggal) === normalizeDateString(attendanceDate)
    );
    if (alreadyRecorded) {
      return {
        success: true,
        duplicate: true,
        nama: siswa.nama,
        message: `${siswa.nama} sudah presensi hari ini; presensi tidak dicatat ulang.`
      };
    }

    const finalStatus: StatusPresensi =
      statusInput === "Hadir" || statusInput === "Terlambat"
        ? (normalizeTimeString(attendanceTime) > "08:00:00" ? "Terlambat" : "Hadir")
        : statusInput || "Hadir";
    const newRecord: PresensiRecord = {
      id: "rec_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
      tanggal: attendanceDate,
      jam: attendanceTime,
      nomorQr: siswa.nomorQr,
      nama: siswa.nama,
      kelas: kelas || siswa.kelas || DEFAULT_KELAS,
      status: finalStatus,
      metode: metode || "Scan",
      keterangan: keterangan || ""
    };

    records.unshift(newRecord);
    saveLocalRecords(records);

    return {
      success: true,
      nama: siswa.nama,
      status: finalStatus,
      noOrtu: noOrtu || siswa.noOrtu // Kirim noOrtu jika ada
    };
  }

  return { success: false, message: "Aksi tidak dikenali." };
}

// Master API caller with robust mapping for Uppercase Spreadsheet headers
export async function callAPI(action: string, payload: Record<string, any> = {}): Promise<ApiResponse> {
  if (
    import.meta.env.VITE_ATTENDANCE_BACKEND === 'supabase' &&
    SUPABASE_ACTIONS.has(action)
  ) {
    return callSupabaseAttendanceAPI(action, payload);
  }

  const apiUrl = getApiUrl();
  const session = getSession();

  if (!apiUrl || apiUrl.includes("MY_APP_URL")) {
    return {
      success: false,
      offline: true,
      message: "URL Web App belum diatur. Buka menu Settings dan isi URL Apps Script terlebih dahulu."
    };
  }

  // CATATAN PENTING (penyebab "data siswa tidak muncul"):
  // Google Apps Script Web App TIDAK mengizinkan header Content-Type
  // "application/json": fetch dengan header tersebut akan memicu preflight
  // CORS (OPTIONS) yang selalu ditolak Apps Script, sehingga request gagal
  // sebelum sampai ke server. Gunakan "text/plain" (simple request) dan biarkan
  // doPost mem-parse body sebagai string JSON di sisi server.

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      signal: controller.signal,
      body: JSON.stringify({ action, ...payload, token: session?.token })
    });

    if (res.ok) {
      let json: ApiResponse;
      try {
        json = await res.json();
      } catch {
        return { success: false, offline: true, message: "Server mengirim respons yang tidak valid. Coba lagi." };
      }
      if (json && json.success && action === "getDaftarSiswa" && Array.isArray(json.data)) {
        // Cache lokal HANYA untuk mempercepat tampilan (autocomplete dsb).
        // Bukan sumber data utama; semua aksi tetap wajib lewat server.
        saveLocalSiswa(json.data);
      }
      return json;
    }

     // PENTING: sebelumnya kode ini diam-diam jatuh ke penyimpanan lokal
     // (localStorage) di perangkat itu sendiri kalau server tidak merespon
     // dengan status OK. Akibatnya data presensi/rekap yang "berhasil"
     // tersimpan sebenarnya HANYA ada di satu perangkat/browser itu saja,
     // dan tidak pernah sampai ke Google Sheet bersama, sehingga perangkat/akun lain
     // tidak akan pernah melihatnya. Sekarang kegagalan dilaporkan apa
     // adanya supaya tidak ada data yang "hilang" secara diam-diam.
     return {
       success: false,
       offline: true,
       message: `Server merespon dengan status ${res.status}. Data TIDAK tersimpan ke database bersama. Periksa deployment Apps Script.`
     };
   } catch (err: any) {
     const isTimeout = err?.name === "AbortError";
    return {
      success: false,
      offline: true,
      message: isTimeout
        ? "Waktu tunggu server habis (15 detik). Data TIDAK tersimpan ke database bersama. Coba lagi atau periksa koneksi internet."
        : "Tidak dapat terhubung ke server pusat (Google Sheet). Data TIDAK tersimpan/tersinkron ke perangkat lain. Periksa koneksi internet atau URL Web App di menu Settings."
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export function resetDatabaseToDefault(): void {
  localStorage.setItem("presensi_local_siswa", JSON.stringify(INITIAL_SISWA));
  localStorage.removeItem("presensi_local_records");
}