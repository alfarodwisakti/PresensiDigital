import { Siswa, PresensiRecord, UserSession, ApiResponse, RekapHarianData, RekapPeriodeData, StatusPresensi, SiswaRekapStat } from '../types';
import { supabase } from '../lib/supabase';
import { callSupabaseAttendanceAPI } from './supabaseAttendance';

export const DEFAULT_KELAS = "8.G";
const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbzotsk1nzXkB4oEsV_lzycVr85ccGNWYVQGk0F34C-csCy1qiTrrZPP5wzHDdhQ1ViSUw/exec";

const INITIAL_SISWA: Siswa[] = [];
const USE_SUPABASE_ATTENDANCE = import.meta.env.VITE_ATTENDANCE_BACKEND === 'supabase';
// Online sessions and their student lookup remain in Apps Script/Google Sheets.
const SUPABASE_ATTENDANCE_ACTIONS = new Set([
  'getDaftarSiswa',
  'tambahSiswa',
  'editSiswa',
  'hapusSiswa',
  'getRekapHarian',
  'getRekapPeriode',
  'simpanPresensi'
]);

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
  expiresAt: number;
  active: boolean;
}

export async function createOnlineAttendanceSession(kelas: string): Promise<ApiResponse<OnlineAttendanceSession>> {
  return callAPI("buatSesiPresensiDaring", { kelas });
}

export async function closeOnlineAttendanceSession(token: string): Promise<ApiResponse> {
  return callAPI("tutupSesiPresensiDaring", { sessionToken: token });
}

export async function getOnlineAttendanceSession(token: string): Promise<ApiResponse<OnlineAttendanceSession>> {
  return callAPI("getSesiPresensiDaring", { sessionToken: token });
}

export async function submitOnlineAttendance(sessionToken: string, studentIdentifier: string): Promise<ApiResponse> {
  const response = await callAPI("simpanPresensiDaring", { sessionToken, nomorQr: studentIdentifier });
  if (!response.success && response.message?.toLowerCase().includes("nomor qr tidak terdaftar di kelas sesi ini")) {
    return {
      ...response,
      message: "Backend presensi daring masih menggunakan versi lama atau data QR belum cocok. Deploy ulang Apps Script dengan versi terbaru, pastikan URL Web App di Pengaturan mengarah ke deployment tersebut, lalu buat tautan sesi baru. Kode terbaru mencocokkan nomor QR, barcode, atau nama siswa."
    };
  }
  if (!response.success && response.message?.includes("Action simpanPresensiDaring belum diimplementasi")) {
    return {
      ...response,
      message: "URL Apps Script yang tersimpan di browser mengarah ke backend lama. Buka Pengaturan > URL Web App, klik Kembalikan Default (atau masukkan URL deployment terbaru), lalu Simpan URL dan muat ulang aplikasi. Setelah itu buat tautan sesi baru dan coba kembali."
    };
  }
  return response;
}

// Session Storage
export function saveSession(user: UserSession): void {
  localStorage.setItem("presensi_user", JSON.stringify(user));
  sessionStorage.setItem("presensi_user", JSON.stringify(user));
}

export function getSession(): UserSession | null {
  const raw = localStorage.getItem("presensi_user") || sessionStorage.getItem("presensi_user");
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    if (!session || typeof session !== "object" || !session.token) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem("presensi_user");
  sessionStorage.removeItem("presensi_user");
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
    noOrtu: noOrtu || undefined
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
    list.push({ nomorQr: nomorQr.trim(), barcode: cleanBarcode || nomorQr.trim(), nama: nama.trim(), kelas: kelas.trim() });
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
  if (USE_SUPABASE_ATTENDANCE && SUPABASE_ATTENDANCE_ACTIONS.has(action)) {
    if (!supabase) {
      return {
        success: false,
        offline: true,
        message: 'Backend presensi Supabase dipilih, tetapi VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY belum dikonfigurasi.'
      };
    }
    try {
      return await callSupabaseAttendanceAPI(action, payload);
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Kesalahan tidak diketahui.';
      return {
        success: false,
        offline: true,
        message: `Tidak dapat menghubungi Supabase. Data tidak tersimpan. Detail: ${detail}`
      };
    }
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
  // "application/json" — fetch dengan header tersebut akan memicu preflight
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
        // Bukan sumber data utama — semua aksi tetap wajib lewat server.
        saveLocalSiswa(json.data);
      }
      return json;
    }

     // PENTING: sebelumnya kode ini diam-diam jatuh ke penyimpanan lokal
     // (localStorage) di perangkat itu sendiri kalau server tidak merespon
     // dengan status OK. Akibatnya data presensi/rekap yang "berhasil"
     // tersimpan sebenarnya HANYA ada di satu perangkat/browser itu saja,
     // dan tidak pernah sampai ke Google Sheet bersama — perangkat/akun lain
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