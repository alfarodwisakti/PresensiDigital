// Google Apps Script backend untuk Presensi Digital 8.G
const SPREADSHEET_ID = "1IvcU5AgRMF4a9CiY8QnSuMAQMG9pvj_mJBv_bdQPnzo";
const SHEET_ADMIN = "Admin";
const SHEET_DATA_SISWA = "Siswa"; // PASTIKAN NAMA TAB DI GOOGLE SHEET ADALAH "Siswa"
const SHEET_PRESENSI = "Presensi";
const SHEET_PRESENSI_MAPEL = "Presensi Mapel";
const SHEET_JADWAL_MENGAJAR = "Jadwal Mengajar";
const SHEET_HARI_LIBUR = "Hari Libur";
const DEFAULT_KELAS = "8.G";
const ATTENDANCE_TIME_ZONE = "Asia/Jakarta";
const SUBJECT_ATTENDANCE_EARLY_MINUTES = 15;
const LATE_AFTER = "08:00:00";
const ALPA_AFTER = "14:15:00";
const ONLINE_ATTENDANCE_SESSION_PREFIX = "PRESENSI_DARING_SESSION_";
// Threshold jarak Euclidean 1:N untuk face-api.js (dlib ResNet-34 raw 128D descriptor).
// Nilai 0.6 terlalu longgar untuk pencocokan 1:N satu kelas (~32 siswa sebaya) sehingga memicu
// salah cocok (false positive). 0.48 + margin pemisah ke kandidat ke-2 menjaga presisi tinggi.
const ONLINE_FACE_MATCH_THRESHOLD = 0.44;
const ONLINE_FACE_MATCH_MIN_MARGIN = 0.045;
const ONLINE_FACE_MATCH_MAX_RATIO = 0.89;
const ONLINE_FACE_DUPLICATE_ENROLL_THRESHOLD = 0.385;
const TYPICAL_RAW_FACE_DESCRIPTOR_NORM = 1.36;
const FACE_MESH_3D_DESCRIPTOR_LENGTH = 64;
const ONLINE_FACE_MESH3D_MAX_DISTANCE = 0.78;
const ONLINE_FACE_HYBRID_MAX_APPEARANCE = 0.45;

// --- KONFIGURASI WHATSAPP GATEWAY ---
// CATATAN DEPLOY: Web App Apps Script menjalankan SALINAN kode pada saat
// "Deploy > New deployment / Manage deployments" dibuat. Konstanta yang diubah
// di editor sumber TIDAK berlaku sampai redeploy. Karena itu WA_URL & token
// dibaca lewat fungsi + Script Properties (lihat getWaUrl/getWaToken) agar
// bisa dikoreksi tanpa deploy ulang, dan tersedia setupWaNotifikasi() untuk
// mendiagnosis penyebab "pesan scan tidak terkirim ke orang tua".
const WA_URL = "https://api.fonnte.com/send";

function getWaUrl() {
  const stored = asText(PropertiesService.getScriptProperties().getProperty("WA_URL"));
  return stored || WA_URL;
}

function getWaToken() {
  // WA_TOKEN adalah nama kunci lama; FONNTE_TOKEN dipakai sebagai alternatif.
  const props = PropertiesService.getScriptProperties();
  return asText(props.getProperty("WA_TOKEN") || props.getProperty("FONNTE_TOKEN"));
}

function getSupabaseRealtimeConfig() {
  const properties = PropertiesService.getScriptProperties();
  return {
    url: asText(properties.getProperty("SUPABASE_URL")).replace(/\/+$/, ""),
    key: asText(properties.getProperty("SUPABASE_SECRET_KEY"))
  };
}

function notifyRealtimeClassDataChanged() {
  const config = getSupabaseRealtimeConfig();
  if (!config.url || !config.key) {
    Logger.log("Realtime belum dikonfigurasi: isi SUPABASE_URL dan SUPABASE_SECRET_KEY di Script Properties.");
    return false;
  }

  try {
    const response = UrlFetchApp.fetch(
      config.url + "/realtime/v1/api/broadcast/presensi-kelas-8-g/events/class-data-updated",
      {
        method: "post",
        contentType: "application/json",
        headers: { apikey: config.key },
        payload: JSON.stringify({ changedAt: new Date().toISOString() }),
        muteHttpExceptions: true
      }
    );
    const status = response.getResponseCode();
    if (status >= 200 && status < 300) return true;
    Logger.log("Realtime gagal mengirim notifikasi. Status Supabase: " + status + ".");
  } catch (error) {
    Logger.log("Realtime gagal menghubungi Supabase; perubahan data tetap tersimpan.");
    return false;
  }
  return false;
}

function getSpreadsheet() {
  if (!SPREADSHEET_ID) throw new Error("Spreadsheet ID tidak ditemukan.");
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function asText(value) {
  return value == null ? "" : String(value).trim();
}

function normalizeClassKey(value) {
  return asText(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function normalizeDate(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd");
  }
  const raw = asText(value);
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
    const [d, m, y] = raw.split("/");
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return raw;
}

function normalizeTime(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone() || "GMT+7", "HH:mm:ss");
  }
  const raw = asText(value).replace(/\./g, ":");
  if (!raw) return "";
  if (/^\d{1,2}:\d{2}$/.test(raw)) {
    const [h, m] = raw.split(":");
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  return raw;
}

// Deteksi baris header dengan dua kata kunci, atau satu untuk sheet satu kolom,
// lalu baca baris data SETELAH baris header tersebut. Ini mengatasi sheet
// "Siswa" yang diawali baris kop/judul (mis. dari file Excel: "REKAP PRESENSI",
// "KELAS 8.G", "SMP NEGERI 18 PADANG", baris kosong) — penyebab utama
// "data siswa tidak muncul / tidak ada yang cocok": tanpa deteksi ini,
// header terbaca dari baris yang salah sehingga kolom nomorQr & nama tidak
// pernah ketemu dan seluruh baris terbuang menjadi siswa kosong.
function findHeaderRowIndex(values, keywords) {
  for (let i = 0; i < Math.min(values.length, 30); i++) {
    const norm = values[i].map(function (c) {
      return asText(c).toLowerCase().replace(/[^a-z0-9]/g, "");
    });
    let found = 0;
    for (let k = 0; k < keywords.length; k++) {
      if (norm.indexOf(keywords[k]) >= 0) found++;
    }
    if (keywords.length > 0 && found >= Math.min(2, keywords.length)) return i;
  }
  return -1;
}

// Cari indeks kolom berdasarkan daftar variasi nama header (sudah dinormalisasi).
function pickColumnIndex(normRow, candidates) {
  for (var c = 0; c < candidates.length; c++) {
    var idx = normRow.indexOf(candidates[c]);
    if (idx >= 0) return idx;
  }
  return -1;
}

var QR_HEADER_CANDIDATES = ["nomorqr", "noqr", "kodeqr", "qr", "kode", "nisn", "nis", "id"];
var NAMA_HEADER_CANDIDATES = ["namasiswa", "namalengkap", "nama", "name"];
var KELAS_HEADER_CANDIDATES = ["ruangankelas", "rombel", "kelas"];
// DAFTAR VARIASI NAMA KOLOM NOMOR ORANG TUA/WALI.
// PENTING: daftar ini juga bisa dioverride lewat Script Properties (key:
// ORTU_HEADER_CANDIDATES, dipisah koma) supaya bisa disesuaikan TANPA deploy
// ulang kode — lihat getOrtuHeaderCandidates() dan setupWaNotifikasi().
var DEFAULT_ORTU_HEADER_CANDIDATES = [
  "noortu", "nomorortu", "nohportu", "nomorhportu",
  "nohporangtua", "nomorhporangtua", "nomorhportua",
  "nowali", "nomorwali", "nohpwali", "nomorhpwali",
  "notelp", "nomortelp", "notelepon", "nomortelepon",
  "hportu", "nohp", "nomorhp", "waortu",
  "nowaortu", "nomorwaortu", "nowhatsapp", "nomorwhatsapp",
  "whatsapportu", "whatsapporangtua", "nowhatsapporangtua",
  "nomorwhatsapporangtua", "whatsappwali", "nomorwhatsappwali",
  // variasi lain yang umum dipakai di sheet sekolah
  "kontak", "nomorkontak", "kontakortu", "nohportu",
  "nomorhandphone", "nohandphone", "telepon", "telephone", "nomorteleponortu"
];

// Baca daftar kandidat kolom nomor ortu. Prioritas: Script Properties
// (langsung berlaku tanpa deploy ulang) -> konstanta default di sumber ini.
function getOrtuHeaderCandidates() {
  var stored = "";
  try {
    stored = asText(PropertiesService.getScriptProperties().getProperty("ORTU_HEADER_CANDIDATES"));
  } catch (e) {
    stored = "";
  }
  if (stored) {
    var list = stored.split(",").map(function (s) {
      return asText(s).toLowerCase().replace(/[^a-z0-9]/g, "");
    }).filter(function (s) { return s !== ""; });
    if (list.length > 0) return list;
  }
  return DEFAULT_ORTU_HEADER_CANDIDATES.slice();
}

// Nama variabel lama tetap dipertahankan agar tidak ada kode yang tertinggal.
var ORTU_HEADER_CANDIDATES = DEFAULT_ORTU_HEADER_CANDIDATES;

function readSheetRows(sheetName) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    Logger.log("ERROR: Sheet '" + sheetName + "' tidak ditemukan!");
    return [];
  }

  // getDisplayValues: nilai apa pun (tanggal/angka) jadi string tampil,
  // hindari objek Date pada ID numerik.
  const values = sheet.getDataRange().getDisplayValues();
  if (!values || values.length < 2) return [];

  // Baris 0 dipakai sebagai header bila memang memuat kata kunci kolom;
  // jika tidak (ada baris kop/judul di atasnya), scan sampai 30 baris pertama.
  let headerIdx = findHeaderRowIndex(values, QR_HEADER_CANDIDATES.concat(NAMA_HEADER_CANDIDATES));
  if (headerIdx < 0) {
    // Fallback: perlakukan baris pertama sebagai header seperti perilaku lama.
    headerIdx = 0;
  }

  const normHeader = values[headerIdx].map(function (h) {
    return asText(h).toLowerCase().replace(/[^a-z0-9]/g, "");
  });

  const qrCol = pickColumnIndex(normHeader, QR_HEADER_CANDIDATES);
  const namaCol = pickColumnIndex(normHeader, NAMA_HEADER_CANDIDATES);
  const kelasCol = pickColumnIndex(normHeader, KELAS_HEADER_CANDIDATES);
  const ortuCol = pickColumnIndex(normHeader, getOrtuHeaderCandidates());
  const idCol = pickColumnIndex(normHeader, ["id"]);

  // Bangun objek per baris dengan key kanonik + key header mentah (fallback).
  return values.slice(headerIdx + 1).map(function (row) {
    const rowObj = {};
    normHeader.forEach(function (header, idx) {
      if (header) rowObj[header] = asText(row[idx]);
    });
    if (qrCol >= 0) rowObj.nomorQr = asText(row[qrCol]);
    if (namaCol >= 0) rowObj.nama = asText(row[namaCol]);
    if (kelasCol >= 0) rowObj.kelas = asText(row[kelasCol]);
    if (ortuCol >= 0) rowObj.noOrtu = asText(row[ortuCol]);
    if (idCol >= 0) rowObj.id = asText(row[idCol]);
    return rowObj;
  });
}

function getAdminUsers() {
  return readSheetRows(SHEET_ADMIN).map((row) => ({
    username: asText(row.username),
    password: asText(row.password),
    nama: asText(row.nama || row.username),
    role: asText(row.role || "Admin")
  }));
}

function isTeacherRole(role) {
  return /^guru(?:\s|$)/i.test(asText(role));
}

function normalizeScheduleDay(value) {
  const day = asText(value).toLowerCase();
  const days = {
    "senin": 1, "monday": 1,
    "selasa": 2, "tuesday": 2,
    "rabu": 3, "wednesday": 3,
    "kamis": 4, "thursday": 4,
    "jumat": 5, "friday": 5,
    "sabtu": 6, "saturday": 6,
    "minggu": 7, "sunday": 7
  };
  return days[day] || 0;
}

function parseScheduleMinutes(value) {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(normalizeTime(value));
  if (!match) return -1;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return -1;
  return hours * 60 + minutes;
}

function getTeachingScheduleRows() {
  const spreadsheet = getSpreadsheet();
  const sheet = spreadsheet.getSheetByName(SHEET_JADWAL_MENGAJAR)
    || spreadsheet.insertSheet(SHEET_JADWAL_MENGAJAR);
  const requiredHeaders = ["Guru", "Mapel", "Kelas", "Hari", "Jam Mulai", "Jam Selesai"];
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
    return [];
  }

  const values = sheet.getDataRange().getDisplayValues();
  const headers = values[0].map((value) => asText(value).toLowerCase().replace(/[^a-z0-9]/g, ""));
  const indexes = {
    guru: headers.indexOf("guru"),
    mapel: Math.max(headers.indexOf("mapel"), headers.indexOf("matapelajaran")),
    kelas: headers.indexOf("kelas"),
    hari: headers.indexOf("hari"),
    mulai: Math.max(headers.indexOf("jammulai"), headers.indexOf("mulai")),
    selesai: Math.max(headers.indexOf("jamselesai"), headers.indexOf("selesai"))
  };
  if (Object.keys(indexes).some((key) => indexes[key] < 0)) {
    throw new Error("Header tab '" + SHEET_JADWAL_MENGAJAR + "' harus memuat: " + requiredHeaders.join(", ") + ".");
  }

  return values.slice(1).map((row, index) => {
    const raw = {
      guru: asText(row[indexes.guru]),
      mapel: asText(row[indexes.mapel]),
      kelas: asText(row[indexes.kelas]),
      hari: asText(row[indexes.hari]),
      jamMulai: normalizeTime(row[indexes.mulai]),
      jamSelesai: normalizeTime(row[indexes.selesai])
    };
    if (!raw.guru && !raw.mapel && !raw.kelas && !raw.hari && !raw.jamMulai && !raw.jamSelesai) return null;

    const startMinutes = parseScheduleMinutes(raw.jamMulai);
    const endMinutes = parseScheduleMinutes(raw.jamSelesai);
    if (!raw.guru || !raw.mapel || !raw.kelas || !normalizeScheduleDay(raw.hari) ||
      startMinutes < 0 || endMinutes <= startMinutes) {
      throw new Error("Data jadwal pada baris " + (index + 2) + " tidak lengkap atau tidak valid.");
    }
    return {
      guru: raw.guru,
      mapel: raw.mapel,
      kelas: raw.kelas,
      hari: raw.hari,
      jamMulai: raw.jamMulai,
      jamSelesai: raw.jamSelesai
    };
  }).filter((row) => row !== null);
}

function getTeacherAccount(userSession) {
  const username = asText(userSession && userSession.username).toLowerCase();
  return getAdminUsers().find((user) => user.username.toLowerCase() === username) || null;
}

function getTeacherScheduleForSession(userSession) {
  const role = asText(userSession && userSession.role).toLowerCase();
  if (!isTeacherRole(role) && role !== "admin") return null;

  const allSchedules = getTeachingScheduleRows();
  if (role === "admin") return allSchedules;

  const account = getTeacherAccount(userSession);
  const names = [
    asText(userSession.nama),
    asText(account && account.nama),
    asText(userSession.username)
  ].filter(Boolean).map((name) => name.toLowerCase());
  return allSchedules.filter((schedule) => names.indexOf(schedule.guru.toLowerCase()) >= 0);
}

function getOpenTeacherSchedule(userSession, requestedTeacher, requestedSubject, requestedClass) {
  const role = asText(userSession && userSession.role).toLowerCase();
  const teacherRole = isTeacherRole(role);
  const account = teacherRole ? getTeacherAccount(userSession) : null;
  const teacherNames = teacherRole
    ? [asText(userSession.nama), asText(account && account.nama), asText(userSession.username)]
        .filter(Boolean).map((name) => name.toLowerCase())
    : [asText(requestedTeacher).toLowerCase()];
  const attendanceTime = getAttendanceDateTime();
  const today = new Date();
  const weekday = Number(Utilities.formatDate(today, ATTENDANCE_TIME_ZONE, "u"));
  const nowMinutes = parseScheduleMinutes(attendanceTime.jam);
  const schedules = getTeachingScheduleRows();

  return schedules.find((schedule) => {
    if (teacherNames.indexOf(schedule.guru.toLowerCase()) < 0) return false;
    if (asText(requestedSubject).toLowerCase() !== schedule.mapel.toLowerCase()) return false;
    if (normalizeClassKey(requestedClass) !== normalizeClassKey(schedule.kelas)) return false;
    if (normalizeScheduleDay(schedule.hari) !== weekday) return false;
    const startMinutes = parseScheduleMinutes(schedule.jamMulai);
    const endMinutes = parseScheduleMinutes(schedule.jamSelesai);
    return nowMinutes >= startMinutes - SUBJECT_ATTENDANCE_EARLY_MINUTES &&
      nowMinutes < endMinutes;
  }) || null;
}

function getDaftarSiswa(kelasFilter, includeFaceDescriptors) {
  // readSheetRows sudah mendeteksi baris header (melewati baris kop/judul
  // ala Excel) dan memetakan kolom secara fleksibel (nomorQr/nama/kelas/noOrtu).
  const rawRows = readSheetRows(SHEET_DATA_SISWA);
  if (rawRows.length === 0) return [];

  // Header ternormalisasi untuk penentuan kolom cadangan bila perlu.
  const sampleKeys = Object.keys(rawRows[0]);

  const rows = rawRows.filter(function (row) {
    const activeRaw = row.active !== undefined && row.active !== null ? row.active : row.aktif;
    const activeValue = asText(activeRaw).toLowerCase();
    return activeValue !== "false" && activeValue !== "0" && activeValue !== "nonaktif";
  }).map(function (row) {
    const barcode = asText(row.barcode || "");
    const nomorQr = asText(row.nomorQr || row["nomorqr"] || row["noqr"] || row.nis || row.nisn || row.kode || row.id || barcode);
    const noOrtu = asText(row.noOrtu || row["noortu"] || row["nohportu"] || row.notelp || row.notelepon || row.hportu || row.nohp || row.waortu || "");
    const kelas = asText(row.kelas || row.rombel || row.ruangankelas || "") || DEFAULT_KELAS;

    // Nama: pakai kolom nama kanonik; jika kosong, ambil sel teks terpanjang
    // yang bukan nomor QR dan bukan kode kelas.
    let nama = asText(row.nama || row["namasiswa"] || row["namalengkap"] || "");
    if (!nama) {
      sampleKeys.forEach(function (k) {
        if (k === "nomorqr" || k === "noqr" || k === "nis" || k === "nisn" || k === "kode" || k === "id" || k === "kelas" || k === "barcode" || k === "facedescriptor" || k === "facemesh3d" || k === "faceposegallery") return;
        const cell = asText(row[k]);
        if (cell && isNaN(Number(cell)) && cell !== kelas && cell.length > nama.length) nama = cell;
      });
    }

    const parsedDescriptor = parseFaceDescriptor(row.facedescriptor);
    const parsedMesh3d = parseFaceMesh3dDescriptor(row.facemesh3d);
    const parsedPoseGallery = parseFacePoseGallery(row.faceposegallery);
    const student = {
      nomorQr: nomorQr,
      barcode: barcode || nomorQr,
      nama: nama,
      kelas: kelas,
      noOrtu: noOrtu,
      faceRegistered: Boolean(parsedDescriptor),
      faceMeshRegistered: Boolean(parsedMesh3d),
      facePoseRegistered: Boolean(parsedPoseGallery && parsedPoseGallery.length > 1)
    };
    if (includeFaceDescriptors) {
      student.faceDescriptor = parsedDescriptor;
      student.faceMesh3d = parsedMesh3d;
      student.facePoseGallery = parsedPoseGallery;
    }
    return student;
  }).filter(function (s) {
    // Buang baris kop/kosong/catatan: siswa valid minimal punya Nomor QR dan Nama.
    return s.nomorQr !== "" && s.nama !== "";
  });

  if (!kelasFilter) return rows;
  const normalizedClassFilter = normalizeClassKey(kelasFilter);
  return rows.filter((item) => normalizeClassKey(item.kelas) === normalizedClassFilter);
}

function parseFaceDescriptor(value) {
  if (Array.isArray(value)) {
    var descriptor = value;
  } else {
    try {
      descriptor = JSON.parse(asText(value));
    } catch (error) {
      return null;
    }
  }
  if (!Array.isArray(descriptor) || descriptor.length !== 128) return null;
  for (var i = 0; i < descriptor.length; i++) {
    if (typeof descriptor[i] !== "number" || !isFinite(descriptor[i])) return null;
  }
  return descriptor;
}

function parseFaceMesh3dDescriptor(value) {
  if (value == null || asText(value) === "") return null;
  var descriptor;
  if (Array.isArray(value)) {
    descriptor = value;
  } else {
    try {
      descriptor = JSON.parse(asText(value));
    } catch (error) {
      return null;
    }
  }
  if (!Array.isArray(descriptor) || descriptor.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH) return null;
  var sumSquares = 0;
  for (var i = 0; i < descriptor.length; i++) {
    if (typeof descriptor[i] !== "number" || !isFinite(descriptor[i])) return null;
    sumSquares += descriptor[i] * descriptor[i];
  }
  var norm = Math.sqrt(sumSquares);
  if (!isFinite(norm) || norm <= 1e-6) return null;
  return descriptor.map(function (v) { return v / norm; });
}

function parseFacePoseGallery(value) {
  if (value == null || asText(value) === "") return null;
  var gallery;
  if (Array.isArray(value)) {
    gallery = value;
  } else {
    try {
      gallery = JSON.parse(asText(value));
    } catch (error) {
      return null;
    }
  }
  if (!Array.isArray(gallery) || gallery.length === 0 || gallery.length > 10) return null;
  var validVectors = [];
  for (var i = 0; i < gallery.length; i++) {
    var parsed = parseFaceDescriptor(gallery[i]);
    if (!parsed) return null;
    validVectors.push(parsed);
  }
  return validVectors.length > 0 ? validVectors : null;
}

function getFaceMesh3dDistance(left, right) {
  if (
    !Array.isArray(left) ||
    !Array.isArray(right) ||
    left.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH ||
    right.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH
  ) {
    return Infinity;
  }
  var sumSquares = 0;
  for (var i = 0; i < FACE_MESH_3D_DESCRIPTOR_LENGTH; i++) {
    var diff = left[i] - right[i];
    sumSquares += diff * diff;
  }
  return Math.sqrt(sumSquares);
}

function getDescriptorL2Norm(descriptor) {
  let sumSquares = 0;
  for (let i = 0; i < descriptor.length; i++) {
    sumSquares += descriptor[i] * descriptor[i];
  }
  return Math.sqrt(sumSquares);
}

function getFaceMatchThreshold() {
  const configured = Number(PropertiesService.getScriptProperties().getProperty("ONLINE_FACE_MATCH_THRESHOLD"));
  if (isFinite(configured) && configured >= 0.3 && configured <= 0.65) {
    return configured;
  }
  return ONLINE_FACE_MATCH_THRESHOLD;
}

function getFaceDescriptorDistance(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== 128 || right.length !== 128) {
    return Infinity;
  }
  const leftNorm = getDescriptorL2Norm(left);
  const rightNorm = getDescriptorL2Norm(right);
  if (!isFinite(leftNorm) || !isFinite(rightNorm) || leftNorm === 0 || rightNorm === 0) {
    return Infinity;
  }

  // Deteksi vektor lama yang terlanjur disimpan dengan normalisasi L2 (norm === 1.0).
  // Vektor mentah faceRecognitionNet (dlib) selalu memiliki norm >= 1.20 (~1.25–1.55).
  const leftIsUnit = Math.abs(leftNorm - 1) <= 0.025;
  const rightIsUnit = Math.abs(rightNorm - 1) <= 0.025;
  let leftScale = 1;
  let rightScale = 1;

  if (leftIsUnit && rightIsUnit) {
    leftScale = TYPICAL_RAW_FACE_DESCRIPTOR_NORM / leftNorm;
    rightScale = TYPICAL_RAW_FACE_DESCRIPTOR_NORM / rightNorm;
  } else if (leftIsUnit && !rightIsUnit) {
    leftScale = rightNorm / leftNorm;
  } else if (!leftIsUnit && rightIsUnit) {
    rightScale = leftNorm / rightNorm;
  }

  let squaredDistance = 0;
  let dotProduct = 0;
  for (let i = 0; i < 128; i++) {
    const lv = left[i];
    const rv = right[i];
    const difference = lv * leftScale - rv * rightScale;
    squaredDistance += difference * difference;
    dotProduct += lv * rv;
  }
  const euclideanDist = Math.sqrt(squaredDistance);
  const cosSim = Math.max(-1, Math.min(1, dotProduct / (leftNorm * rightNorm)));
  const angularChordDist = TYPICAL_RAW_FACE_DESCRIPTOR_NORM * Math.sqrt(Math.max(0, 2 * (1 - cosSim)));
  return 0.5 * euclideanDist + 0.5 * angularChordDist;
}

function getEffectiveAppearanceDistance(probeDescriptor, candidateDescriptor, candidatePoseGallery) {
  var masterDist = getFaceDescriptorDistance(probeDescriptor, candidateDescriptor);
  if (!isFinite(masterDist)) return Infinity;
  if (Array.isArray(candidatePoseGallery) && candidatePoseGallery.length > 0) {
    var bestPoseDist = Infinity;
    for (var i = 0; i < candidatePoseGallery.length; i++) {
      var d = getFaceDescriptorDistance(probeDescriptor, candidatePoseGallery[i]);
      if (d < bestPoseDist) bestPoseDist = d;
    }
    if (isFinite(bestPoseDist)) {
      return Math.min(masterDist, 0.35 * masterDist + 0.65 * bestPoseDist);
    }
  }
  return masterDist;
}

function findConflictingFaceOwner(excludeNomorQr, kelas, faceDescriptor, facePoseGallery) {
  if (!faceDescriptor) return null;
  var cleanExclude = asText(excludeNomorQr).toLowerCase();
  var enrolled = getDaftarSiswa(kelas, true).filter(function (s) {
    return s.faceDescriptor && s.nomorQr.toLowerCase() !== cleanExclude;
  });
  var closest = null;
  for (var i = 0; i < enrolled.length; i++) {
    var other = enrolled[i];
    var distForward = getEffectiveAppearanceDistance(faceDescriptor, other.faceDescriptor, other.facePoseGallery);
    var distReverse = getEffectiveAppearanceDistance(other.faceDescriptor, faceDescriptor, facePoseGallery);
    var dist = Math.min(distForward, distReverse);
    if (dist <= ONLINE_FACE_DUPLICATE_ENROLL_THRESHOLD && (!closest || dist < closest.distance)) {
      closest = { siswa: other, distance: dist };
    }
  }
  return closest;
}

function verifyFaceAttendanceCandidate(kelas, faceDescriptor, faceMesh3d) {
  const submittedDescriptor = parseFaceDescriptor(faceDescriptor);
  if (!submittedDescriptor) {
    return { success: false, message: "Vektor wajah dari kamera tidak valid. Muat ulang halaman dan coba lagi." };
  }
  const submittedMesh3d = parseFaceMesh3dDescriptor(faceMesh3d);

  const sessionStudents = getDaftarSiswa(kelas, true);
  const enrolledStudents = sessionStudents.filter((student) => student.faceDescriptor);
  if (enrolledStudents.length === 0) {
    return { success: false, message: "Belum ada data wajah siswa yang direkam di kelas ini. Hubungi guru." };
  }

  const threshold = getFaceMatchThreshold();
  const rankedCandidates = enrolledStudents
    .map((student) => {
      const appearanceDistance = getEffectiveAppearanceDistance(
        submittedDescriptor,
        student.faceDescriptor,
        student.facePoseGallery
      );
      let combinedDistance = appearanceDistance;
      let mesh3dDistance = null;

      if (appearanceDistance > ONLINE_FACE_HYBRID_MAX_APPEARANCE) {
        combinedDistance = Infinity;
      } else if (submittedMesh3d && student.faceMesh3d) {
        mesh3dDistance = getFaceMesh3dDistance(submittedMesh3d, student.faceMesh3d);
        if (mesh3dDistance > ONLINE_FACE_MESH3D_MAX_DISTANCE) {
          combinedDistance = Infinity;
        } else {
          // Koreksi struktural 3D berpusat-nol: memperkuat pembeda wajah mirip tanpa memberi diskon 0.78x pada orang berbeda
          const meshDelta = Math.max(-0.015, Math.min(0.065, (mesh3dDistance - 0.30) * 0.14));
          combinedDistance = Math.max(0, appearanceDistance + meshDelta);
        }
      }

      return {
        siswa: student,
        distance: combinedDistance,
        appearanceDistance: appearanceDistance,
        mesh3dDistance: mesh3dDistance
      };
    })
    .sort((left, right) => left.distance - right.distance);

  const bestMatch = rankedCandidates[0];
  if (!bestMatch || bestMatch.distance > threshold) {
    return {
      success: false,
      message: "Wajah tidak cocok dengan data 3D Face Mesh siswa pada kelas ini. Hadapkan wajah lurus ke kamera dengan pencahayaan cukup, lalu coba lagi."
    };
  }

  const secondMatch = rankedCandidates[1];
  const distanceRatio = secondMatch && isFinite(secondMatch.distance) && secondMatch.distance > 0
    ? bestMatch.distance / secondMatch.distance
    : 0;
  if (
    secondMatch &&
    isFinite(secondMatch.distance) &&
    (secondMatch.distance - bestMatch.distance < ONLINE_FACE_MATCH_MIN_MARGIN ||
      distanceRatio > ONLINE_FACE_MATCH_MAX_RATIO)
  ) {
    return {
      success: false,
      message: "Kemiripan wajah terlalu dekat dengan lebih dari satu data siswa. Dekatkan wajah lurus ke kamera dengan cahaya terang atau minta guru merekam ulang 3D Face Mesh."
    };
  }

  return {
    success: true,
    siswa: bestMatch.siswa,
    distance: Number(bestMatch.distance.toFixed(4)),
    mesh3dMatched: bestMatch.mesh3dDistance !== null
  };
}

function verifyOnlineAttendanceCandidate(sessionToken, faceDescriptor, faceMesh3d) {
  const onlineSession = getOnlineAttendanceSession(sessionToken);
  if (!onlineSession) {
    return { success: false, message: "Tautan presensi tidak valid, sudah ditutup, atau kedaluwarsa." };
  }
  const startsAt = Number(onlineSession.startsAt || onlineSession.createdAt || 0);
  if (Date.now() < startsAt) {
    const formattedStart = Utilities.formatDate(new Date(startsAt), ATTENDANCE_TIME_ZONE, "dd/MM/yyyy HH:mm");
    return { success: false, message: "Presensi daring belum dibuka. Sesi dimulai pada " + formattedStart + " WIB." };
  }
  return verifyFaceAttendanceCandidate(onlineSession.kelas, faceDescriptor, faceMesh3d);
}

function ensureFaceDescriptorColumn(sheet, headerIndex, headers) {
  var columnIndex = headers.indexOf("facedescriptor");
  if (columnIndex >= 0) return columnIndex;

  var lastHeaderIndex = headers.length - 1;
  while (lastHeaderIndex >= 0 && !headers[lastHeaderIndex]) lastHeaderIndex--;
  columnIndex = lastHeaderIndex + 1;

  if (columnIndex >= sheet.getMaxColumns()) {
    sheet.insertColumnAfter(sheet.getMaxColumns());
  }
  sheet.getRange(headerIndex + 1, columnIndex + 1).setValue("Face Descriptor");
  headers[columnIndex] = "facedescriptor";
  return columnIndex;
}

function ensureFaceMesh3dColumn(sheet, headerIndex, headers) {
  var columnIndex = headers.indexOf("facemesh3d");
  if (columnIndex >= 0) return columnIndex;

  var lastHeaderIndex = headers.length - 1;
  while (lastHeaderIndex >= 0 && !headers[lastHeaderIndex]) lastHeaderIndex--;
  columnIndex = lastHeaderIndex + 1;

  if (columnIndex >= sheet.getMaxColumns()) {
    sheet.insertColumnAfter(sheet.getMaxColumns());
  }
  sheet.getRange(headerIndex + 1, columnIndex + 1).setValue("Face Mesh 3D");
  headers[columnIndex] = "facemesh3d";
  return columnIndex;
}

function ensureFacePoseGalleryColumn(sheet, headerIndex, headers) {
  var columnIndex = headers.indexOf("faceposegallery");
  if (columnIndex >= 0) return columnIndex;

  var lastHeaderIndex = headers.length - 1;
  while (lastHeaderIndex >= 0 && !headers[lastHeaderIndex]) lastHeaderIndex--;
  columnIndex = lastHeaderIndex + 1;

  if (columnIndex >= sheet.getMaxColumns()) {
    sheet.insertColumnAfter(sheet.getMaxColumns());
  }
  sheet.getRange(headerIndex + 1, columnIndex + 1).setValue("Face Pose Gallery");
  headers[columnIndex] = "faceposegallery";
  return columnIndex;
}

function getPresensiRows() {
  return readSheetRows(SHEET_PRESENSI).map((row) => ({
    id: asText(row.id),
    tanggal: asText(row.tanggal),
    jam: normalizeTime(row.jam),
    nomorQr: asText(row["nomorqr"] || row["noqr"]),
    nama: asText(row.nama),
    kelas: asText(row.kelas),
    status: asText(row.status),
    metode: asText(row.metode || "Scan"),
    keterangan: asText(row.keterangan)
  }));
}

// === JALUR CEPAT PRESENSI WAJAH ===
// Roster ringan (tanpa vektor wajah) di-cache 10 menit agar presensi tidak membaca seluruh sheet Siswa.
const ROSTER_CACHE_TTL_SEC = 600;

function rosterCacheKey(kelas) {
  return "ROSTER_BASIC_" + normalizeClassKey(kelas || DEFAULT_KELAS);
}

function getRosterBasic(kelas) {
  const cache = CacheService.getScriptCache();
  const key = rosterCacheKey(kelas);
  const hit = cache.get(key);
  if (hit) {
    try { return JSON.parse(hit); } catch (error) { /* lanjut baca sheet */ }
  }
  const list = getDaftarSiswa(kelas).map(function (s) {
    return { nomorQr: s.nomorQr, nama: s.nama, kelas: s.kelas, noOrtu: s.noOrtu };
  });
  try { cache.put(key, JSON.stringify(list), ROSTER_CACHE_TTL_SEC); } catch (error) { /* abaikan */ }
  return list;
}

function invalidateRosterCache(kelas) {
  const cache = CacheService.getScriptCache();
  cache.remove(rosterCacheKey(DEFAULT_KELAS));
  if (kelas) cache.remove(rosterCacheKey(kelas));
}

function getAttendanceOperatorSession(token) {
  const session = getAuthenticatedSession(token);
  if (!session) return null;
  const role = asText(session.role).toLowerCase();
  return (role === "admin" || isTeacherRole(role)) ? session : null;
}

// Hanya membaca ~500 baris terakhir sheet Presensi (bukan seluruh riwayat) untuk cek presensi hari ini.
function findAttendanceRecordTail(nomorQr, tanggal) {
  const sheet = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
  if (!sheet) return { missingSheet: true };
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return null;

  const top = sheet.getRange(1, 1, Math.min(30, lastRow), lastCol).getDisplayValues();
  const headerIdx = findHeaderRowIndex(top, ["nomorqr", "nama", "tanggal"]);
  const target = asText(nomorQr).toLowerCase();

  if (headerIdx < 0) {
    const rows = getPresensiRows();
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i].nomorQr.toLowerCase() === target && normalizeDate(rows[i].tanggal) === tanggal) {
        return { status: rows[i].status, metode: rows[i].metode };
      }
    }
    return null;
  }

  const headers = top[headerIdx].map(function (h) {
    return asText(h).toLowerCase().replace(/[^a-z0-9]/g, "");
  });
  const colTanggal = headers.indexOf("tanggal");
  const colQr = pickColumnIndex(headers, QR_HEADER_CANDIDATES);
  const colStatus = headers.indexOf("status");
  const colMetode = headers.indexOf("metode");
  if (colTanggal < 0 || colQr < 0) return null;

  const startRow = Math.max(headerIdx + 2, lastRow - 499);
  const count = lastRow - startRow + 1;
  if (count <= 0) return null;
  const rows = sheet.getRange(startRow, 1, count, lastCol).getDisplayValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (
      asText(rows[i][colQr]).toLowerCase() === target &&
      normalizeDate(rows[i][colTanggal]) === tanggal
    ) {
      return {
        status: colStatus >= 0 ? asText(rows[i][colStatus]) : "",
        metode: colMetode >= 0 ? asText(rows[i][colMetode]) : ""
      };
    }
  }
  return null;
}

function getPresensiMapelRows() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PRESENSI_MAPEL);
  if (!sheet || sheet.getLastRow() < 2) return [];

  return readSheetRows(SHEET_PRESENSI_MAPEL)
    .map((row) => ({
      id: asText(row.id),
      tanggal: normalizeDate(row.tanggal),
      jam: normalizeTime(row.jam),
      nomorQr: asText(row.nomorQr || row["nomorqr"] || row["noqr"]),
      nama: asText(row.nama),
      kelas: asText(row.kelas) || DEFAULT_KELAS,
      mapel: asText(row.mapel || row.matapelajaran),
      guru: asText(row.guru),
      status: asText(row.status),
      metode: asText(row.metode || "Observasi"),
      keterangan: asText(row.keterangan)
    }))
    .filter((row) => row.nomorQr !== "" && row.mapel !== "");
}

function isFirstLessonForClass(kelas, mapel, guru, attendanceDate) {
  const date = new Date(asText(attendanceDate) + "T12:00:00+07:00");
  if (isNaN(date.getTime())) return false;
  const day = Number(Utilities.formatDate(date, ATTENDANCE_TIME_ZONE, "u"));
  const classKey = normalizeClassKey(kelas);
  const schedules = getTeachingScheduleRows().filter((schedule) =>
    normalizeClassKey(schedule.kelas) === classKey &&
    normalizeScheduleDay(schedule.hari) === day
  );
  if (schedules.length === 0) return false;

  const firstStart = Math.min.apply(null, schedules.map((schedule) =>
    parseScheduleMinutes(schedule.jamMulai)
  ));
  return schedules.some((schedule) =>
    parseScheduleMinutes(schedule.jamMulai) === firstStart &&
    schedule.mapel.toLowerCase() === asText(mapel).toLowerCase() &&
    schedule.guru.toLowerCase() === asText(guru).toLowerCase()
  );
}

function syncFirstLessonAttendanceToDaily(kelas, mapel, guru, attendanceTime, records, metode) {
  if (!isFirstLessonForClass(kelas, mapel, guru, attendanceTime.tanggal)) return 0;

  const sheet = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
  if (!sheet || sheet.getLastRow() < 1) {
    throw new Error("Sheet '" + SHEET_PRESENSI + "' tidak tersedia untuk sinkronisasi presensi harian.");
  }
  const values = sheet.getDataRange().getDisplayValues();
  const headerIndex = findHeaderRowIndex(values, ["nomorqr", "nama", "tanggal"]);
  if (headerIndex < 0) throw new Error("Header sheet Presensi tidak ditemukan.");

  const headers = values[headerIndex].map((header) =>
    asText(header).toLowerCase().replace(/[^a-z0-9]/g, "")
  );
  const columns = {
    id: headers.indexOf("id"),
    tanggal: headers.indexOf("tanggal"),
    jam: headers.indexOf("jam"),
    nomorQr: pickColumnIndex(headers, QR_HEADER_CANDIDATES),
    nama: pickColumnIndex(headers, NAMA_HEADER_CANDIDATES),
    kelas: pickColumnIndex(headers, KELAS_HEADER_CANDIDATES),
    status: headers.indexOf("status"),
    metode: headers.indexOf("metode"),
    keterangan: headers.indexOf("keterangan")
  };
  const requiredColumns = ["tanggal", "jam", "nomorQr", "nama", "kelas", "status", "metode", "keterangan"];
  if (requiredColumns.some((key) => columns[key] < 0)) {
    throw new Error("Header sheet Presensi tidak memiliki kolom wajib untuk sinkronisasi.");
  }

  const width = values[headerIndex].length;
  const rowsToAppend = [];
  let syncedCount = 0;
  records.forEach((record) => {
    const qr = asText(record.nomorQr).toLowerCase();
    let existingIndex = -1;
    for (let rowIndex = headerIndex + 1; rowIndex < values.length; rowIndex++) {
      if (
        asText(values[rowIndex][columns.nomorQr]).toLowerCase() === qr &&
        normalizeDate(values[rowIndex][columns.tanggal]) === attendanceTime.tanggal
      ) {
        existingIndex = rowIndex;
        break;
      }
    }

    const status = resolveAttendanceStatus(asText(record.status), attendanceTime.jam);
    const keterangan = "Sinkronisasi presensi mapel pertama (" + mapel + ").";
    if (existingIndex >= 0) {
      const existing = values[existingIndex];
      if (
        asText(existing[columns.status]) !== "Alpa" ||
        asText(existing[columns.metode]).toLowerCase() !== "otomatis"
      ) {
        return;
      }
      sheet.getRange(existingIndex + 1, columns.jam + 1).setValue(attendanceTime.jam);
      sheet.getRange(existingIndex + 1, columns.status + 1).setValue(status);
      sheet.getRange(existingIndex + 1, columns.metode + 1).setValue(metode);
      sheet.getRange(existingIndex + 1, columns.keterangan + 1).setValue(keterangan);
      syncedCount++;
      return;
    }

    const row = new Array(width).fill("");
    if (columns.id >= 0) row[columns.id] = "P-" + Utilities.getUuid().replace(/-/g, "");
    row[columns.tanggal] = attendanceTime.tanggal;
    row[columns.jam] = attendanceTime.jam;
    row[columns.nomorQr] = record.nomorQr;
    row[columns.nama] = record.nama;
    row[columns.kelas] = record.kelas || kelas;
    row[columns.status] = status;
    row[columns.metode] = metode;
    row[columns.keterangan] = keterangan;
    rowsToAppend.push(row);
  });

  if (rowsToAppend.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, width).setValues(rowsToAppend);
    syncedCount += rowsToAppend.length;
  }
  return syncedCount;
}

function saveOnlineSubjectAttendance(session, student, attendanceTime) {
  const duplicate = getPresensiMapelRows().some((record) =>
    record.nomorQr.toLowerCase() === student.nomorQr.toLowerCase() &&
    record.tanggal === attendanceTime.tanggal &&
    record.mapel.toLowerCase() === asText(session.mapel).toLowerCase() &&
    normalizeClassKey(record.kelas) === normalizeClassKey(session.kelas)
  );
  const dailyRecord = {
    nomorQr: student.nomorQr,
    nama: student.nama,
    kelas: student.kelas || session.kelas,
    status: "Hadir"
  };
  if (duplicate) {
    const dailySynced = syncFirstLessonAttendanceToDaily(
      session.kelas,
      session.mapel,
      session.guru,
      attendanceTime,
      [dailyRecord],
      "Daring"
    );
    return {
      success: true,
      duplicate: true,
      nama: student.nama,
      nomorQr: student.nomorQr,
      status: "Hadir",
      dailySynced: dailySynced > 0,
      message: student.nama + " sudah tercatat pada presensi mapel ini hari ini." +
        (dailySynced > 0 ? " Presensi harian juga tersinkron." : "")
    };
  }

  const spreadsheet = getSpreadsheet();
  const sheet = spreadsheet.getSheetByName(SHEET_PRESENSI_MAPEL)
    || spreadsheet.insertSheet(SHEET_PRESENSI_MAPEL);
  const headers = ["id", "tanggal", "jam", "nomorQr", "nama", "kelas", "mapel", "guru", "status", "metode", "keterangan"];
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  const sheetHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0]
    .map((header) => asText(header).toLowerCase().replace(/[^a-z0-9]/g, ""));
  const columnIndexes = headers.map((header) => sheetHeaders.indexOf(header.toLowerCase()));
  if (columnIndexes.some((index) => index < 0)) {
    return {
      success: false,
      message: "Header sheet '" + SHEET_PRESENSI_MAPEL + "' tidak sesuai. Gunakan kolom: " + headers.join(", ") + "."
    };
  }

  const values = {
    id: "MP-" + Utilities.getUuid(),
    tanggal: attendanceTime.tanggal,
    jam: attendanceTime.jam,
    nomorQr: student.nomorQr,
    nama: student.nama,
    kelas: student.kelas || session.kelas,
    mapel: session.mapel,
    guru: session.guru,
    status: "Hadir",
    metode: "Daring",
    keterangan: "Presensi mapel melalui tautan daring"
  };
  const row = new Array(sheetHeaders.length).fill("");
  headers.forEach((header, index) => {
    row[columnIndexes[index]] = values[header];
  });
  sheet.getRange(sheet.getLastRow() + 1, 1, 1, sheetHeaders.length).setValues([row]);
  const dailySynced = syncFirstLessonAttendanceToDaily(
    session.kelas,
    session.mapel,
    session.guru,
    attendanceTime,
    [dailyRecord],
    "Daring"
  );
  return {
    success: true,
    nama: student.nama,
    nomorQr: student.nomorQr,
    status: "Hadir",
    dailySynced: dailySynced > 0,
    message: "Presensi " + session.mapel + " berhasil dicatat." +
      (dailySynced > 0 ? " Presensi harian juga tersinkron." : "")
  };
}

function getAttendanceDateTime(date) {
  const value = date || new Date();
  return {
    tanggal: Utilities.formatDate(value, ATTENDANCE_TIME_ZONE, "yyyy-MM-dd"),
    jam: Utilities.formatDate(value, ATTENDANCE_TIME_ZONE, "HH:mm:ss")
  };
}

function isAfterAlpaCutoff(jam) {
  return normalizeTime(jam) > ALPA_AFTER;
}

function resolveAttendanceStatus(status, jam) {
  if (status === "Hadir" || status === "Terlambat") {
    return normalizeTime(jam) > LATE_AFTER ? "Terlambat" : "Hadir";
  }
  return status;
}

function isSchoolDay(date) {
  const weekday = Number(Utilities.formatDate(date, ATTENDANCE_TIME_ZONE, "u"));
  if (weekday > 5) return false;

  const dateString = Utilities.formatDate(date, ATTENDANCE_TIME_ZONE, "yyyy-MM-dd");
  const holidays = getSchoolHolidayDates();
  return holidays.indexOf(dateString) < 0;
}

function getSchoolHolidayDates() {
  return asText(PropertiesService.getScriptProperties().getProperty("SCHOOL_HOLIDAYS"))
    .split(/[,\s]+/)
    .filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function isValidSchoolHolidayDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !isNaN(parsed.getTime()) && parsed.toISOString().substring(0, 10) === value;
}

const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getAuthenticatedSession(token) {
  if (!/^gas_[a-f0-9-]{36}$/i.test(asText(token))) return null;
  const properties = PropertiesService.getScriptProperties();
  const key = "PRESENSI_SESSION_" + token;
  const session = properties.getProperty(key);
  if (!session) return null;
  try {
    const parsed = JSON.parse(session);
    const now = Date.now();
    if (parsed.expiresAt <= now) return null;
    if (parsed.expiresAt - now < 5 * 24 * 60 * 60 * 1000) {
      parsed.expiresAt = now + ADMIN_SESSION_TTL_MS;
      properties.setProperty(key, JSON.stringify(parsed));
    }
    return parsed;
  } catch (error) {
    return null;
  }
}

function getAdminSession(token) {
  const session = getAuthenticatedSession(token);
  return session && asText(session.role).toLowerCase() === "admin" ? session : null;
}

function hashOnlineAttendanceToken(token) {
  if (!/^pds_[a-f0-9]{64}$/i.test(asText(token))) return "";
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token);
  return digest.map(function (byte) {
    return ("0" + ((byte + 256) % 256).toString(16)).slice(-2);
  }).join("");
}

function getOnlineAttendanceSession(token) {
  const cleanToken = asText(token);
  if (!/^pds_[a-f0-9]{64}$/i.test(cleanToken)) return null;

  const key = ONLINE_ATTENDANCE_SESSION_PREFIX + hashOnlineAttendanceToken(cleanToken);
  const raw = PropertiesService.getScriptProperties().getProperty(key);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    if (session.closed || session.expiresAt <= Date.now()) return null;
    return session;
  } catch (error) {
    return null;
  }
}

function removeExpiredOnlineAttendanceSessions() {
  const properties = PropertiesService.getScriptProperties();
  const allProperties = properties.getProperties();
  let activeCount = 0;
  Object.keys(allProperties).forEach(function (key) {
    if (key.indexOf(ONLINE_ATTENDANCE_SESSION_PREFIX) !== 0) return;
    try {
      const session = JSON.parse(allProperties[key]);
      if (!session || session.closed || session.expiresAt <= Date.now()) properties.deleteProperty(key);
      else activeCount++;
    } catch (error) {
      properties.deleteProperty(key);
    }
  });
  return activeCount;
}

function removeAutomaticAlpaForHolidays(dates) {
  if (dates.length === 0) return 0;
  const sheet = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
  if (!sheet || sheet.getLastRow() < 2) return 0;

  const values = sheet.getDataRange().getDisplayValues();
  const headerIndex = findHeaderRowIndex(values, ["nomorqr", "nama", "tanggal"]);
  if (headerIndex < 0) throw new Error("Header sheet Presensi tidak ditemukan.");
  const headers = values[headerIndex].map((header) =>
    asText(header).toLowerCase().replace(/[^a-z0-9]/g, "")
  );
  const dateColumn = headers.indexOf("tanggal");
  const statusColumn = headers.indexOf("status");
  const methodColumn = headers.indexOf("metode");
  if (dateColumn < 0 || statusColumn < 0 || methodColumn < 0) {
    throw new Error("Header sheet Presensi tidak lengkap untuk menyesuaikan libur.");
  }

  const holidaySet = new Set(dates);
  const rowsToDelete = [];
  for (let rowIndex = headerIndex + 1; rowIndex < values.length; rowIndex++) {
    const row = values[rowIndex];
    if (
      holidaySet.has(normalizeDate(row[dateColumn])) &&
      asText(row[statusColumn]) === "Alpa" &&
      asText(row[methodColumn]).toLowerCase() === "otomatis"
    ) {
      rowsToDelete.push(rowIndex + 1);
    }
  }

  rowsToDelete.reverse().forEach((rowNumber) => sheet.deleteRow(rowNumber));
  if (rowsToDelete.length > 0) notifyRealtimeClassDataChanged();
  return rowsToDelete.length;
}

function ensureAutomaticAlpaForToday(requestedDate) {
  const now = getAttendanceDateTime();
  if (isSchoolDay(new Date()) && normalizeDate(requestedDate) === now.tanggal && isAfterAlpaCutoff(now.jam)) {
    createAutomaticAlpaRecords(now.tanggal);
  }
}

function createAutomaticAlpaRecords(tanggal) {
  const students = getDaftarSiswa(DEFAULT_KELAS);
  if (students.length === 0) return 0;

  const sheet = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
  if (!sheet) throw new Error("Sheet '" + SHEET_PRESENSI + "' tidak ditemukan.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let appendedCount = 0;
  try {
    const values = sheet.getDataRange().getDisplayValues();
    const headerIndex = findHeaderRowIndex(values, ["nomorqr", "nama", "tanggal"]);
    if (headerIndex < 0) throw new Error("Header sheet Presensi tidak ditemukan.");

    const headers = values[headerIndex].map((header) =>
      asText(header).toLowerCase().replace(/[^a-z0-9]/g, "")
    );
    const columns = {
      id: headers.indexOf("id"),
      tanggal: headers.indexOf("tanggal"),
      jam: headers.indexOf("jam"),
      nomorQr: pickColumnIndex(headers, QR_HEADER_CANDIDATES),
      nama: pickColumnIndex(headers, NAMA_HEADER_CANDIDATES),
      kelas: pickColumnIndex(headers, KELAS_HEADER_CANDIDATES),
      status: headers.indexOf("status"),
      metode: headers.indexOf("metode"),
      keterangan: headers.indexOf("keterangan")
    };
    const requiredColumns = ["tanggal", "jam", "nomorQr", "nama", "kelas", "status", "metode", "keterangan"];
    if (requiredColumns.some((key) => columns[key] < 0)) {
      throw new Error("Header sheet Presensi tidak memiliki kolom wajib untuk membuat Alpa otomatis.");
    }

    const recordedQr = {};
    for (let rowIndex = headerIndex + 1; rowIndex < values.length; rowIndex++) {
      const row = values[rowIndex];
      if (normalizeDate(row[columns.tanggal]) === tanggal) {
        recordedQr[asText(row[columns.nomorQr]).toLowerCase()] = true;
      }
    }

    const width = values[headerIndex].length;
    const rowsToAppend = students
      .filter((student) => !recordedQr[student.nomorQr.toLowerCase()])
      .map((student) => {
        const row = new Array(width).fill("");
        if (columns.id >= 0) row[columns.id] = "P-" + Utilities.getUuid();
        row[columns.tanggal] = tanggal;
        row[columns.jam] = ALPA_AFTER;
        row[columns.nomorQr] = student.nomorQr;
        row[columns.nama] = student.nama;
        row[columns.kelas] = student.kelas || DEFAULT_KELAS;
        row[columns.status] = "Alpa";
        row[columns.metode] = "Otomatis";
        row[columns.keterangan] = "Belum presensi sampai pukul 14.15";
        return row;
      });

    if (rowsToAppend.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, width).setValues(rowsToAppend);
      appendedCount = rowsToAppend.length;
    }
  } finally {
    lock.releaseLock();
  }
  if (appendedCount > 0) notifyRealtimeClassDataChanged();
  return appendedCount;
}

function updateAutomaticAlpaRecord(sheet, nomorQr, tanggal, jam, status, metode, keterangan) {
  const values = sheet.getDataRange().getDisplayValues();
  const headerIndex = findHeaderRowIndex(values, ["nomorqr", "nama", "tanggal"]);
  if (headerIndex < 0) throw new Error("Header sheet Presensi tidak ditemukan.");

  const headers = values[headerIndex].map((header) =>
    asText(header).toLowerCase().replace(/[^a-z0-9]/g, "")
  );
  const columns = {
    tanggal: headers.indexOf("tanggal"),
    jam: headers.indexOf("jam"),
    nomorQr: pickColumnIndex(headers, QR_HEADER_CANDIDATES),
    status: headers.indexOf("status"),
    metode: headers.indexOf("metode"),
    keterangan: headers.indexOf("keterangan")
  };
  if (Object.keys(columns).some((key) => columns[key] < 0)) {
    throw new Error("Header sheet Presensi tidak lengkap untuk memperbarui Alpa otomatis.");
  }

  for (let rowIndex = headerIndex + 1; rowIndex < values.length; rowIndex++) {
    const row = values[rowIndex];
    if (
      asText(row[columns.nomorQr]).toLowerCase() === nomorQr.toLowerCase() &&
      normalizeDate(row[columns.tanggal]) === tanggal &&
      asText(row[columns.status]) === "Alpa" &&
      asText(row[columns.metode]).toLowerCase() === "otomatis"
    ) {
      const sheetRow = rowIndex + 1;
      sheet.getRange(sheetRow, columns.jam + 1).setValue(jam);
      sheet.getRange(sheetRow, columns.status + 1).setValue(status);
      sheet.getRange(sheetRow, columns.metode + 1).setValue(metode);
      sheet.getRange(sheetRow, columns.keterangan + 1).setValue(keterangan);
      return true;
    }
  }
  return false;
}

function setupAutomaticAlpa() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) =>
      trigger.getHandlerFunction() === "runAutomaticAlpa" ||
      trigger.getHandlerFunction() === "notifyRealtimeSheetEdit"
    )
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  Logger.log("Pemicu lama dihapus. Alpa dan realtime sekarang dikelola Supabase.");
}

function setupRealtimeAttendanceTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === "notifyRealtimeSheetEdit")
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  Logger.log("Pemicu edit Spreadsheet lama dihapus; Sheet tidak lagi menjadi sumber realtime.");
}

function notifyRealtimeSheetEdit(event) {
  return false;
}

function runAutomaticAlpa() {
  Logger.log("Pemicu Alpa Apps Script dinonaktifkan; data dikelola Supabase.");
  return 0;
}

function parseRequestBody(payload) {
  if (!payload) return {};
  if (typeof payload === "string") {
    try { return JSON.parse(payload); } catch (err) { return {}; }
  }
  return payload;
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    message: "Endpoint ini hanya menerima salinan satu arah dari Supabase.",
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function normalizeSyncHeader(value) {
  return asText(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getSyncSheetContext(sheet, keywords, defaultHeaders) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, defaultHeaders.length).setValues([defaultHeaders]);
  }
  const values = sheet.getDataRange().getDisplayValues();
  const headerIndex = findHeaderRowIndex(values, keywords);
  if (headerIndex < 0) {
    throw new Error("Header sheet '" + sheet.getName() + "' tidak dapat dikenali untuk sinkronisasi.");
  }
  return {
    values: values,
    headerIndex: headerIndex,
    headers: values[headerIndex].map(normalizeSyncHeader)
  };
}

function ensureSyncSheetColumn(sheet, context, candidates, label) {
  let columnIndex = pickColumnIndex(context.headers, candidates);
  if (columnIndex >= 0) return columnIndex;

  columnIndex = context.headers.length;
  while (columnIndex > 0 && !context.headers[columnIndex - 1]) columnIndex--;
  if (columnIndex >= sheet.getMaxColumns()) {
    sheet.insertColumnAfter(sheet.getMaxColumns());
  }
  sheet.getRange(context.headerIndex + 1, columnIndex + 1).setValue(label);
  context.headers[columnIndex] = normalizeSyncHeader(label);
  return columnIndex;
}

function findSyncStudentRow(values, headerIndex, qrColumn, nomorQr) {
  const target = asText(nomorQr).toLowerCase();
  for (let rowIndex = headerIndex + 1; rowIndex < values.length; rowIndex++) {
    if (asText(values[rowIndex][qrColumn]).toLowerCase() === target) return rowIndex + 1;
  }
  return -1;
}

function syncSupabaseStudent(record, eventType) {
  const sheet = getSpreadsheet().getSheetByName(SHEET_DATA_SISWA);
  if (!sheet) throw new Error("Sheet '" + SHEET_DATA_SISWA + "' tidak ditemukan.");
  const context = getSyncSheetContext(
    sheet,
    ["nomorqr", "nama"],
    ["Nomor QR", "Barcode", "Nama", "Kelas", "No Ortu", "Active"]
  );
  const qrColumn = pickColumnIndex(context.headers, ["nomorqr", "noqr"]);
  const nameColumn = pickColumnIndex(context.headers, NAMA_HEADER_CANDIDATES);
  if (qrColumn < 0 || nameColumn < 0) {
    throw new Error("Sheet Siswa wajib memiliki kolom Nomor QR dan Nama.");
  }

  const barcodeColumn = ensureSyncSheetColumn(sheet, context, ["barcode"], "Barcode");
  const classColumn = ensureSyncSheetColumn(sheet, context, KELAS_HEADER_CANDIDATES, "Kelas");
  const parentColumn = ensureSyncSheetColumn(sheet, context, getOrtuHeaderCandidates(), "No Ortu");
  const activeColumn = ensureSyncSheetColumn(sheet, context, ["active", "aktif"], "Active");
  const width = sheet.getLastColumn();
  const values = sheet.getDataRange().getDisplayValues();
  const rowNumber = findSyncStudentRow(values, context.headerIndex, qrColumn, record.nomor_qr);
  if (eventType === "DELETE") {
    if (rowNumber > 0) sheet.deleteRow(rowNumber);
    invalidateRosterCache(asText(record.kelas));
    return { table: "presensi8g_students", operation: rowNumber > 0 ? "deleted" : "unchanged" };
  }
  const isActive = eventType !== "DELETE" && record.active !== false;
  const row = rowNumber > 0
    ? sheet.getRange(rowNumber, 1, 1, width).getValues()[0]
    : new Array(width).fill("");

  row[qrColumn] = asText(record.nomor_qr);
  row[barcodeColumn] = asText(record.barcode || record.nomor_qr);
  row[nameColumn] = asText(record.nama);
  row[classColumn] = asText(record.kelas);
  row[parentColumn] = asText(record.no_ortu);
  row[activeColumn] = isActive;

  if (rowNumber > 0) {
    sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
  } else {
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, width).setValues([row]);
  }
  invalidateRosterCache(asText(record.kelas));
  return { table: "presensi8g_students", operation: rowNumber > 0 ? "updated" : "inserted" };
}

function syncSupabaseAttendance(record, eventType) {
  const sheet = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
  if (!sheet) throw new Error("Sheet '" + SHEET_PRESENSI + "' tidak ditemukan.");
  const context = getSyncSheetContext(
    sheet,
    ["nomorqr", "nama"],
    ["ID", "Tanggal", "Jam", "Nomor QR", "Nama", "Kelas", "Status", "Metode", "Keterangan", "Supabase ID"]
  );
  const qrColumn = pickColumnIndex(context.headers, ["nomorqr", "noqr"]);
  const nameColumn = pickColumnIndex(context.headers, NAMA_HEADER_CANDIDATES);
  if (qrColumn < 0 || nameColumn < 0) {
    throw new Error("Sheet Presensi wajib memiliki kolom Nomor QR dan Nama.");
  }

  const idColumn = pickColumnIndex(context.headers, ["id"]);
  const dateColumn = ensureSyncSheetColumn(sheet, context, ["tanggal", "attendancedate"], "Tanggal");
  const timeColumn = ensureSyncSheetColumn(sheet, context, ["jam", "attendancetime"], "Jam");
  const classColumn = ensureSyncSheetColumn(sheet, context, KELAS_HEADER_CANDIDATES, "Kelas");
  const statusColumn = ensureSyncSheetColumn(sheet, context, ["status"], "Status");
  const methodColumn = ensureSyncSheetColumn(sheet, context, ["metode", "method"], "Metode");
  const noteColumn = ensureSyncSheetColumn(sheet, context, ["keterangan", "note"], "Keterangan");
  const supabaseIdColumn = ensureSyncSheetColumn(sheet, context, ["supabaseid"], "Supabase ID");
  const width = sheet.getLastColumn();
  const values = sheet.getDataRange().getDisplayValues();
  let rowNumber = -1;
  const targetDate = normalizeDate(record.attendance_date);
  const targetQr = asText(record.nomor_qr).toLowerCase();

  for (let rowIndex = context.headerIndex + 1; rowIndex < values.length; rowIndex++) {
    const existingId = asText(values[rowIndex][supabaseIdColumn]);
    const existingQr = asText(values[rowIndex][qrColumn]).toLowerCase();
    const existingDate = normalizeDate(values[rowIndex][dateColumn]);
    if (existingId === asText(record.id) ||
      (existingQr === targetQr && existingDate === targetDate)) {
      rowNumber = rowIndex + 1;
      break;
    }
  }

  if (eventType === "DELETE") {
    if (rowNumber > 0) sheet.deleteRow(rowNumber);
    return { table: "presensi8g_attendance", operation: rowNumber > 0 ? "deleted" : "unchanged" };
  }

  const row = rowNumber > 0
    ? sheet.getRange(rowNumber, 1, 1, width).getValues()[0]
    : new Array(width).fill("");
  if (idColumn >= 0 && !asText(row[idColumn])) row[idColumn] = "SB-" + asText(record.id);
  row[dateColumn] = targetDate;
  row[timeColumn] = normalizeTime(record.attendance_time);
  row[qrColumn] = asText(record.nomor_qr);
  row[nameColumn] = asText(record.nama);
  row[classColumn] = asText(record.kelas);
  row[statusColumn] = asText(record.status);
  row[methodColumn] = asText(record.metode);
  row[noteColumn] = asText(record.keterangan);
  row[supabaseIdColumn] = asText(record.id);

  if (rowNumber > 0) {
    sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
  } else {
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, width).setValues([row]);
  }
  return { table: "presensi8g_attendance", operation: rowNumber > 0 ? "updated" : "inserted" };
}

function syncSupabaseSheetRecord(table, sheetName, record, eventType, keyField, fields, keywords) {
  const sheet = getSpreadsheet().getSheetByName(sheetName) || getSpreadsheet().insertSheet(sheetName);
  const defaultHeaders = ["Supabase ID"].concat(fields.map(function (field) { return field.label; }));
  const context = getSyncSheetContext(sheet, keywords, defaultHeaders);
  const keyColumn = ensureSyncSheetColumn(sheet, context, ["supabaseid"], "Supabase ID");
  const values = sheet.getDataRange().getDisplayValues();
  const key = asText(record[keyField]);
  if (!key) throw new Error("Record " + table + " tidak memiliki primary key " + keyField + ".");

  let rowNumber = -1;
  for (let rowIndex = context.headerIndex + 1; rowIndex < values.length; rowIndex++) {
    if (asText(values[rowIndex][keyColumn]) === key) {
      rowNumber = rowIndex + 1;
      break;
    }
  }

  if (eventType === "DELETE") {
    if (rowNumber > 0) sheet.deleteRow(rowNumber);
    return { table: table, operation: rowNumber > 0 ? "deleted" : "unchanged" };
  }

  const columns = fields.map(function (field) {
    return ensureSyncSheetColumn(sheet, context, field.candidates, field.label);
  });
  const width = sheet.getLastColumn();
  const row = rowNumber > 0
    ? sheet.getRange(rowNumber, 1, 1, width).getValues()[0]
    : new Array(width).fill("");
  row[keyColumn] = key;
  fields.forEach(function (field, index) {
    row[columns[index]] = field.value(record);
  });
  if (rowNumber > 0) {
    sheet.getRange(rowNumber, 1, 1, width).setValues([row]);
  } else {
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, width).setValues([row]);
  }
  return { table: table, operation: rowNumber > 0 ? "updated" : "inserted" };
}

function syncSupabaseSubjectAttendance(record, eventType) {
  return syncSupabaseSheetRecord(
    "presensi8g_subject_attendance",
    SHEET_PRESENSI_MAPEL,
    record,
    eventType,
    "id",
    [
      { label: "Tanggal", candidates: ["tanggal", "attendancedate"], value: function (r) { return normalizeDate(r.attendance_date); } },
      { label: "Jam", candidates: ["jam", "attendancetime"], value: function (r) { return normalizeTime(r.attendance_time); } },
      { label: "Nomor QR", candidates: ["nomorqr", "noqr"], value: function (r) { return asText(r.nomor_qr); } },
      { label: "Nama", candidates: NAMA_HEADER_CANDIDATES, value: function (r) { return asText(r.nama); } },
      { label: "Kelas", candidates: KELAS_HEADER_CANDIDATES, value: function (r) { return asText(r.kelas); } },
      { label: "Mata Pelajaran", candidates: ["mapel", "matapelajaran"], value: function (r) { return asText(r.mapel); } },
      { label: "Guru", candidates: ["guru", "namaguru"], value: function (r) { return asText(r.guru); } },
      { label: "Status", candidates: ["status"], value: function (r) { return asText(r.status); } },
      { label: "Metode", candidates: ["metode", "method"], value: function (r) { return asText(r.metode); } },
      { label: "Keterangan", candidates: ["keterangan", "note"], value: function (r) { return asText(r.keterangan); } }
    ],
    ["nomorqr", "nama"]
  );
}

function syncSupabaseTeacherSchedule(record, eventType) {
  const weekdays = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  return syncSupabaseSheetRecord(
    "presensi8g_teacher_schedules",
    SHEET_JADWAL_MENGAJAR,
    record,
    eventType,
    "id",
    [
      { label: "Guru", candidates: ["guru", "namaguru"], value: function (r) { return asText(r.teacher); } },
      { label: "Mata Pelajaran", candidates: ["mapel", "matapelajaran"], value: function (r) { return asText(r.mapel); } },
      { label: "Kelas", candidates: KELAS_HEADER_CANDIDATES, value: function (r) { return asText(r.kelas); } },
      { label: "Hari", candidates: ["hari", "weekday"], value: function (r) { return weekdays[Number(r.weekday)] || ""; } },
      { label: "Jam Mulai", candidates: ["jammulai", "startsat"], value: function (r) { return normalizeTime(r.starts_at); } },
      { label: "Jam Selesai", candidates: ["jamselesai", "endsat"], value: function (r) { return normalizeTime(r.ends_at); } },
      { label: "Active", candidates: ["active", "aktif"], value: function (r) { return r.active === true; } }
    ],
    ["guru", "mapel", "matapelajaran"]
  );
}

function syncSupabaseSchoolHoliday(record, eventType) {
  return syncSupabaseSheetRecord(
    "presensi8g_school_holidays",
    SHEET_HARI_LIBUR,
    record,
    eventType,
    "holiday_date",
    [
      { label: "Tanggal", candidates: ["tanggal", "holidaydate"], value: function (r) { return normalizeDate(r.holiday_date); } }
    ],
    ["tanggal"]
  );
}

function syncSupabaseWebhookRecord(body) {
  const configuredSecret = asText(PropertiesService.getScriptProperties().getProperty("SUPABASE_SYNC_SECRET"));
  const providedSecret = asText(body.syncSecret);
  if (configuredSecret.length < 32 || providedSecret !== configuredSecret) {
    return { success: false, message: "Autentikasi sinkronisasi Supabase gagal." };
  }

  const table = asText(body.table);
  const eventType = asText(body.eventType).toUpperCase();
  const record = eventType === "DELETE" ? body.oldRecord : body.record;
  if (!record || typeof record !== "object") {
    return { success: false, message: "Payload sinkronisasi tidak memiliki record." };
  }
  if (eventType !== "INSERT" && eventType !== "UPDATE" && eventType !== "DELETE") {
    return { success: false, message: "Jenis event sinkronisasi tidak didukung." };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let result;
    if (table === "presensi8g_students") {
      result = syncSupabaseStudent(record, eventType);
    } else if (table === "presensi8g_attendance") {
      result = syncSupabaseAttendance(record, eventType);
    } else if (table === "presensi8g_subject_attendance") {
      result = syncSupabaseSubjectAttendance(record, eventType);
    } else if (table === "presensi8g_teacher_schedules") {
      result = syncSupabaseTeacherSchedule(record, eventType);
    } else if (table === "presensi8g_school_holidays") {
      result = syncSupabaseSchoolHoliday(record, eventType);
    } else {
      return { success: false, message: "Tabel atau event sinkronisasi tidak didukung." };
    }
    return Object.assign({ success: true }, result);
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  let response = { success: false, message: "Aksi tidak dikenali." };
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = parseRequestBody(rawBody);
    const action = asText(body.action);

    if (action !== "syncFromSupabase") {
      return outputJson({ success: false, message: "Apps Script hanya menerima salinan satu arah dari Supabase." });
    }
    return outputJson(syncSupabaseWebhookRecord(body));

    switch (action) {
      case "login": {
        const users = getAdminUsers();
        const matched = users.find((u) => u.username.toLowerCase() === asText(body.username).toLowerCase() && u.password === asText(body.password));
        if (!matched) return outputJson({ success: false, message: "Username/password salah." });
        const properties = PropertiesService.getScriptProperties();
        Object.keys(properties.getProperties()).forEach((key) => {
          if (key.indexOf("PRESENSI_SESSION_gas_") !== 0) return;
          try {
            const oldSession = JSON.parse(properties.getProperty(key));
            if (!oldSession || oldSession.expiresAt <= Date.now()) properties.deleteProperty(key);
          } catch (error) {
            properties.deleteProperty(key);
          }
        });
        const token = "gas_" + Utilities.getUuid();
        const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
        properties.setProperty("PRESENSI_SESSION_" + token, JSON.stringify({
          username: matched.username,
          nama: matched.nama,
          role: matched.role,
          expiresAt: expiresAt
        }));
        return outputJson({ 
          success: true, 
          username: matched.username, 
          nama: matched.nama, 
          role: matched.role, 
          token: token,
          expiresAt: expiresAt
        });
      }

      case "buatSesiPresensiDaring": {
        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({ success: false, message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const role = asText(userSession.role).toLowerCase();
        if (role !== "admin" && !isTeacherRole(role)) {
          return outputJson({ success: false, message: "Hanya Admin atau Guru yang dapat membuat sesi presensi daring." });
        }
        const startsAt = Number(body.startsAt);
        const expiresAt = Number(body.expiresAt);
        if (!Number.isFinite(startsAt) || !Number.isFinite(expiresAt) || startsAt >= expiresAt) {
          return outputJson({ success: false, message: "Atur tanggal dan jam mulai sebelum tenggat." });
        }
        if (expiresAt <= Date.now()) {
          return outputJson({ success: false, message: "Tenggat presensi harus berada di masa mendatang." });
        }
        let kelas = asText(body.kelas) || DEFAULT_KELAS;
        let mapel = "";
        let guru = "";
        let attendanceMode = "harian";
        if (isTeacherRole(role)) {
          const requestedMapel = asText(body.mapel).toLowerCase();
          const schedules = getTeacherScheduleForSession(userSession) || [];
          const schedule = schedules.find((item) =>
            item.mapel.toLowerCase() === requestedMapel &&
            normalizeClassKey(item.kelas) === normalizeClassKey(kelas)
          );
          if (!schedule) {
            return outputJson({ success: false, message: "Guru hanya dapat membuat tautan untuk mapel dan kelas yang ditugaskan kepadanya." });
          }
          kelas = schedule.kelas;
          mapel = schedule.mapel;
          guru = schedule.guru;
          attendanceMode = "perMapel";
        }
        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let sessionToken;
        try {
          if (removeExpiredOnlineAttendanceSessions() >= 40) {
            return outputJson({ success: false, message: "Terlalu banyak sesi aktif. Tutup sesi yang tidak digunakan, lalu coba lagi." });
          }
          sessionToken = "pds_" + Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
          const session = {
            kelas: kelas,
            mapel: mapel,
            guru: guru,
            attendanceMode: attendanceMode,
            createdBy: asText(userSession.username),
            createdAt: Date.now(),
            startsAt: startsAt,
            expiresAt: expiresAt,
            closed: false
          };
          PropertiesService.getScriptProperties().setProperty(
            ONLINE_ATTENDANCE_SESSION_PREFIX + hashOnlineAttendanceToken(sessionToken),
            JSON.stringify(session)
          );
        } finally {
          lock.releaseLock();
        }
        return outputJson({
          success: true,
          attendanceSession: {
            token: sessionToken,
            kelas: kelas,
            mapel: mapel,
            guru: guru,
            attendanceMode: attendanceMode,
            startsAt: startsAt,
            expiresAt: expiresAt,
            active: true,
            available: Date.now() >= startsAt
          }
        });
      }

      case "getSesiPresensiDaring": {
        const session = getOnlineAttendanceSession(body.sessionToken);
        if (!session) {
          return outputJson({ success: false, message: "Tautan sesi tidak valid atau sudah kedaluwarsa." });
        }
        return outputJson({
          success: true,
          attendanceSession: {
            kelas: session.kelas,
            mapel: asText(session.mapel),
            guru: asText(session.guru),
            attendanceMode: session.attendanceMode === "perMapel" ? "perMapel" : "harian",
            startsAt: Number(session.startsAt || session.createdAt || 0),
            expiresAt: session.expiresAt,
            active: true,
            available: Date.now() >= Number(session.startsAt || session.createdAt || 0)
          }
        });
      }

      case "tutupSesiPresensiDaring": {
        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({ success: false, message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const sessionToken = asText(body.sessionToken);
        const tokenHash = hashOnlineAttendanceToken(sessionToken);
        if (!tokenHash) {
          return outputJson({ success: false, message: "Sesi tidak ditemukan atau sudah berakhir." });
        }
        const key = ONLINE_ATTENDANCE_SESSION_PREFIX + tokenHash;
        const properties = PropertiesService.getScriptProperties();
        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        try {
          const raw = properties.getProperty(key);
          if (!raw) {
            return outputJson({ success: false, message: "Sesi tidak ditemukan atau sudah berakhir." });
          }
          let session;
          try {
            session = JSON.parse(raw);
          } catch (error) {
            properties.deleteProperty(key);
            return outputJson({ success: false, message: "Data sesi tidak valid." });
          }
          if (session.createdBy !== asText(userSession.username)) {
            return outputJson({ success: false, message: "Hanya pembuat sesi yang dapat menutupnya." });
          }
          properties.deleteProperty(key);
        } finally {
          lock.releaseLock();
        }
        return outputJson({ success: true, message: "Sesi presensi daring berhasil ditutup." });
      }

      case "getSchoolHolidays": {
        return outputJson({ success: true, data: getSchoolHolidayDates().sort() });
      }

      case "getRealtimeStatus": {
        const realtimeConfig = getSupabaseRealtimeConfig();
        return outputJson({
          success: true,
          data: { configured: Boolean(realtimeConfig.url && realtimeConfig.key) }
        });
      }

      case "setSchoolHolidays": {
        const adminSession = getAdminSession(body.token);
        if (!adminSession) {
          return outputJson({ success: false, message: "Sesi admin tidak valid atau telah berakhir. Silakan login ulang." });
        }
        if (!Array.isArray(body.dates)) {
          return outputJson({ success: false, message: "Daftar tanggal libur tidak valid." });
        }
        const dates = Array.from(new Set(body.dates.map((value) => asText(value))));
        if (dates.some((value) => !isValidSchoolHolidayDate(value))) {
          return outputJson({ success: false, message: "Gunakan tanggal libur yang valid dengan format YYYY-MM-DD." });
        }
        dates.sort();
        const properties = PropertiesService.getScriptProperties();
        const previousDates = getSchoolHolidayDates();
        const newlyAddedDates = dates.filter((date) => previousDates.indexOf(date) < 0);
        removeAutomaticAlpaForHolidays(newlyAddedDates);
        properties.setProperty("SCHOOL_HOLIDAYS", dates.join(","));
        return outputJson({ success: true, data: dates, message: "Tanggal libur manual berhasil disimpan." });
      }

      // === DATA SISWA ===
      // AKAR MASALAH "data siswa tidak muncul": action getDaftarSiswa (dan
      // aksi CRUD siswa/rekap lainnya) TIDAK PERNAH diimplementasi di sini,
      // sehingga server selalu membalas "Action belum diimplementasi" dan
      // frontend tidak pernah menerima daftar siswa.
      case "getDaftarSiswa": {
        const kelasFilter = asText(body.kelas || body.Kelas || "");
        // Buang baris tanpa Nomor QR (mis. catatan/kosong di sheet) agar tidak muncul sebagai siswa kosong.
        const daftar = getDaftarSiswa(kelasFilter).filter(s => s.nomorQr !== "");
        return outputJson({ success: true, data: daftar, total: daftar.length });
      }

      case "tambahSiswa": {
        const nomorQr = asText(body.nomorQr || body["Nomor Qr"] || "");
        const nama = asText(body.nama || body.Nama || "");
        const kelas = asText(body.kelas || body.Kelas || "") || DEFAULT_KELAS;
        const noOrtu = asText(body.noOrtu || body["no_ortu"] || body["No Ortu"] || body["Nomor HP Orang Tua"] || "");
        if (!nomorQr || !nama) return outputJson({ success: false, message: "Nomor QR dan Nama wajib diisi." });
        if (noOrtu) {
          const cekFormat = normalizeWhatsAppNumber(noOrtu);
          if (!cekFormat.success) return outputJson({ success: false, message: "Nomor WhatsApp orang tua tidak valid: " + cekFormat.message });
        }

        const sheetSiswa = getSpreadsheet().getSheetByName(SHEET_DATA_SISWA);
        if (!sheetSiswa) return outputJson({ success: false, message: "Sheet '" + SHEET_DATA_SISWA + "' tidak ditemukan. Pastikan nama tab di Google Sheet adalah '" + SHEET_DATA_SISWA + "'." });

        const existing = getDaftarSiswa();
        const dup = existing.find(s => s.nomorQr.toLowerCase() === nomorQr.toLowerCase());
        if (dup) return outputJson({ success: false, message: "Nomor QR '" + nomorQr + "' sudah terdaftar atas nama " + dup.nama + "." });

        const faceDescriptor = body.faceDescriptor == null ? null : parseFaceDescriptor(body.faceDescriptor);
        if (body.faceDescriptor != null && !faceDescriptor) {
          return outputJson({ success: false, message: "Data vektor wajah tidak valid." });
        }
        const faceMesh3d = body.faceMesh3d == null ? null : parseFaceMesh3dDescriptor(body.faceMesh3d);
        if (body.faceMesh3d != null && !faceMesh3d) {
          return outputJson({ success: false, message: "Data geometri 3D Face Mesh tidak valid." });
        }
        const facePoseGallery = body.facePoseGallery == null ? null : parseFacePoseGallery(body.facePoseGallery);
        if (faceDescriptor) {
          const faceConflict = findConflictingFaceOwner(nomorQr, kelas, faceDescriptor, facePoseGallery);
          if (faceConflict) {
            return outputJson({
              success: false,
              message: "Wajah ini terdeteksi sudah terdaftar atas nama " + faceConflict.siswa.nama + " (" + faceConflict.siswa.nomorQr + "). Pastikan siswa di depan kamera tidak tertukar."
            });
          }
        }
        const sheetValues = sheetSiswa.getDataRange().getDisplayValues();
        const headerIndex = findHeaderRowIndex(sheetValues, QR_HEADER_CANDIDATES.concat(NAMA_HEADER_CANDIDATES));
        if (headerIndex < 0) return outputJson({ success: false, message: "Header kolom siswa tidak ditemukan." });
        const headerRow = sheetValues[headerIndex].map(h => asText(h).toLowerCase().replace(/[^a-z0-9]/g, ""));
        const faceDescriptorCol = ensureFaceDescriptorColumn(sheetSiswa, headerIndex, headerRow);
        const faceMesh3dCol = faceMesh3d ? ensureFaceMesh3dColumn(sheetSiswa, headerIndex, headerRow) : headerRow.indexOf("facemesh3d");
        const facePoseGalleryCol = facePoseGallery ? ensureFacePoseGalleryColumn(sheetSiswa, headerIndex, headerRow) : headerRow.indexOf("faceposegallery");
        const rowArr = headerRow.map(h => {
          if (h === "nomorqr" || h === "noqr" || h === "nisn" || h === "nis") return nomorQr;
          if (h === "barcode") return asText(body.barcode) || nomorQr;
          if (h === "nama") return nama;
          if (h === "kelas") return kelas;
          if (h === "facedescriptor") return faceDescriptor ? JSON.stringify(faceDescriptor) : "";
          if (h === "facemesh3d") return faceMesh3d ? JSON.stringify(faceMesh3d) : "";
          if (h === "faceposegallery") return facePoseGallery ? JSON.stringify(facePoseGallery) : "";
          if (getOrtuHeaderCandidates().indexOf(h.replace(/[^a-z0-9]/g, "")) >= 0) return noOrtu;
          return "";
        });
        rowArr[faceDescriptorCol] = faceDescriptor ? JSON.stringify(faceDescriptor) : "";
        if (faceMesh3dCol >= 0) {
          rowArr[faceMesh3dCol] = faceMesh3d ? JSON.stringify(faceMesh3d) : "";
        }
        if (facePoseGalleryCol >= 0) {
          rowArr[facePoseGalleryCol] = facePoseGallery ? JSON.stringify(facePoseGallery) : "";
        }
        sheetSiswa.appendRow(rowArr);
        if (faceDescriptor) {
          const savedDescriptor = parseFaceDescriptor(sheetSiswa.getRange(sheetSiswa.getLastRow(), headerRow.indexOf("facedescriptor") + 1).getValue());
          if (!savedDescriptor) return outputJson({ success: false, message: "Descriptor wajah belum berhasil disimpan ke Sheet Siswa." });
        }
        notifyRealtimeClassDataChanged();
        invalidateRosterCache(kelas);
        return outputJson({ success: true, message: "Siswa berhasil ditambahkan." });
      }

      case "editSiswa": {
        const nomorQr = asText(body.nomorQr).toLowerCase();
        if (!nomorQr) return outputJson({ success: false, message: "Nomor QR kosong." });

        const sheetSiswa = getSpreadsheet().getSheetByName(SHEET_DATA_SISWA);
        if (!sheetSiswa) return outputJson({ success: false, message: "Sheet '" + SHEET_DATA_SISWA + "' tidak ditemukan." });

        const values = sheetSiswa.getDataRange().getValues();
        const headerIndex = findHeaderRowIndex(values, QR_HEADER_CANDIDATES.concat(NAMA_HEADER_CANDIDATES));
        if (headerIndex < 0) return outputJson({ success: false, message: "Header kolom siswa tidak ditemukan." });
        const headers = values[headerIndex].map(h => asText(h).toLowerCase().replace(/[^a-z0-9]/g, ""));
        const qrCol = headers.findIndex(h => h === "nomorqr" || h === "noqr" || h === "nisn" || h === "nis");
        if (qrCol < 0) return outputJson({ success: false, message: "Kolom Nomor QR tidak ditemukan di sheet Siswa." });

        const hasFaceDescriptor = Object.prototype.hasOwnProperty.call(body, "faceDescriptor");
        const faceDescriptor = body.faceDescriptor == null ? null : parseFaceDescriptor(body.faceDescriptor);
        if (hasFaceDescriptor && body.faceDescriptor != null && !faceDescriptor) {
          return outputJson({ success: false, message: "Data vektor wajah tidak valid." });
        }
        const hasFaceMesh3d = Object.prototype.hasOwnProperty.call(body, "faceMesh3d");
        const faceMesh3d = body.faceMesh3d == null ? null : parseFaceMesh3dDescriptor(body.faceMesh3d);
        if (hasFaceMesh3d && body.faceMesh3d != null && !faceMesh3d) {
          return outputJson({ success: false, message: "Data geometri 3D Face Mesh tidak valid." });
        }
        const hasFacePoseGallery = Object.prototype.hasOwnProperty.call(body, "facePoseGallery");
        const facePoseGallery = body.facePoseGallery == null ? null : parseFacePoseGallery(body.facePoseGallery);
        if (hasFaceDescriptor && faceDescriptor) {
          const targetClass = asText(body.kelas) || DEFAULT_KELAS;
          const faceConflict = findConflictingFaceOwner(nomorQr, targetClass, faceDescriptor, facePoseGallery);
          if (faceConflict) {
            return outputJson({
              success: false,
              message: "Wajah ini terdeteksi sudah terdaftar atas nama " + faceConflict.siswa.nama + " (" + faceConflict.siswa.nomorQr + "). Pastikan siswa di depan kamera sesuai dengan data yang dipilih."
            });
          }
        }

        if (body.noOrtu != null && asText(body.noOrtu) !== "") {
          const cekFormat = normalizeWhatsAppNumber(asText(body.noOrtu));
          if (!cekFormat.success) return outputJson({ success: false, message: "Nomor WhatsApp orang tua tidak valid: " + cekFormat.message });
        }

        for (let i = headerIndex + 1; i < values.length; i++) {
          if (asText(values[i][qrCol]).toLowerCase() === nomorQr) {
            const namaIdx = headers.indexOf("nama");
            const kelasIdx = headers.indexOf("kelas");
            const ortuIdx = headers.findIndex(h => getOrtuHeaderCandidates().indexOf(h.replace(/[^a-z0-9]/g, "")) >= 0);
            if (namaIdx >= 0 && body.nama != null) values[i][namaIdx] = asText(body.nama);
            if (kelasIdx >= 0 && body.kelas != null) values[i][kelasIdx] = asText(body.kelas);
            if (ortuIdx >= 0 && body.noOrtu != null) values[i][ortuIdx] = asText(body.noOrtu);
            let faceDescriptorIdx = headers.indexOf("facedescriptor");
            if (hasFaceDescriptor) {
              faceDescriptorIdx = ensureFaceDescriptorColumn(sheetSiswa, headerIndex, headers);
            }
            let faceMesh3dIdx = headers.indexOf("facemesh3d");
            if (hasFaceMesh3d && faceMesh3d) {
              faceMesh3dIdx = ensureFaceMesh3dColumn(sheetSiswa, headerIndex, headers);
            }
            let facePoseGalleryIdx = headers.indexOf("faceposegallery");
            if (hasFacePoseGallery && facePoseGallery) {
              facePoseGalleryIdx = ensureFacePoseGalleryColumn(sheetSiswa, headerIndex, headers);
            }
            if (namaIdx >= 0 && body.nama != null) sheetSiswa.getRange(i + 1, namaIdx + 1).setValue(values[i][namaIdx]);
            if (kelasIdx >= 0 && body.kelas != null) sheetSiswa.getRange(i + 1, kelasIdx + 1).setValue(values[i][kelasIdx]);
            if (ortuIdx >= 0 && body.noOrtu != null) sheetSiswa.getRange(i + 1, ortuIdx + 1).setValue(values[i][ortuIdx]);
            if (hasFaceDescriptor) {
              const serializedDescriptor = faceDescriptor ? JSON.stringify(faceDescriptor) : "";
              sheetSiswa.getRange(i + 1, faceDescriptorIdx + 1).setValue(serializedDescriptor);
              if (!faceDescriptor) {
                if (faceMesh3dIdx >= 0) sheetSiswa.getRange(i + 1, faceMesh3dIdx + 1).setValue("");
                if (facePoseGalleryIdx >= 0) sheetSiswa.getRange(i + 1, facePoseGalleryIdx + 1).setValue("");
              }
              if (hasFaceMesh3d && faceMesh3dIdx >= 0) {
                sheetSiswa.getRange(i + 1, faceMesh3dIdx + 1).setValue(
                  faceMesh3d ? JSON.stringify(faceMesh3d) : ""
                );
              }
              if (hasFacePoseGallery && facePoseGalleryIdx >= 0) {
                sheetSiswa.getRange(i + 1, facePoseGalleryIdx + 1).setValue(
                  facePoseGallery ? JSON.stringify(facePoseGallery) : ""
                );
              }
              SpreadsheetApp.flush();
              const savedDescriptor = parseFaceDescriptor(sheetSiswa.getRange(i + 1, faceDescriptorIdx + 1).getValue());
              if (faceDescriptor && !savedDescriptor) {
                return outputJson({ success: false, message: "Descriptor wajah belum berhasil disimpan ke Sheet Siswa." });
              }
            } else if (hasFaceMesh3d && faceMesh3dIdx >= 0) {
              sheetSiswa.getRange(i + 1, faceMesh3dIdx + 1).setValue(
                faceMesh3d ? JSON.stringify(faceMesh3d) : ""
              );
              SpreadsheetApp.flush();
            }
            notifyRealtimeClassDataChanged();
            invalidateRosterCache(body.kelas);
            return outputJson({ success: true, message: "Data siswa berhasil diperbarui." });
          }
        }
        return outputJson({ success: false, message: "Siswa dengan Nomor QR tersebut tidak ditemukan." });
      }

      case "hapusSiswa": {
        const nomorQr = asText(body.nomorQr).toLowerCase();
        if (!nomorQr) return outputJson({ success: false, message: "Nomor QR kosong." });

        const sheetSiswa = getSpreadsheet().getSheetByName(SHEET_DATA_SISWA);
        if (!sheetSiswa) return outputJson({ success: false, message: "Sheet '" + SHEET_DATA_SISWA + "' tidak ditemukan." });

        const values = sheetSiswa.getDataRange().getValues();
        const headers = values[0].map(h => asText(h).toLowerCase().replace(/\s+/g, ""));
        const qrCol = headers.findIndex(h => h === "nomorqr" || h === "noqr" || h === "nisn" || h === "nis");
        if (qrCol < 0) return outputJson({ success: false, message: "Kolom Nomor QR tidak ditemukan di sheet Siswa." });

        for (let i = 1; i < values.length; i++) {
          if (asText(values[i][qrCol]).toLowerCase() === nomorQr) {
            sheetSiswa.deleteRow(i + 1);
            notifyRealtimeClassDataChanged();
            invalidateRosterCache(body.kelas);
            return outputJson({ success: true, message: "Data siswa berhasil dihapus." });
          }
        }
        return outputJson({ success: false, message: "Siswa dengan Nomor QR tersebut tidak ditemukan." });
      }

      // === REKAP HARIAN (dipakai DashboardView) ===
      case "getRekapHarian": {
        const tanggalReq = normalizeDate(body.tanggal || new Date());
        ensureAutomaticAlpaForToday(tanggalReq);
        const kelasFilter = asText(body.kelas || "");
        const records = getPresensiRows().filter(r => normalizeDate(r.tanggal) === tanggalReq);
        const filtered = kelasFilter ? records.filter(r => r.kelas.toUpperCase() === kelasFilter.toUpperCase()) : records;
        const hitung = (st) => filtered.filter(r => r.status === st).length;
        return outputJson({
          success: true,
          data: {
            hadir: hitung("Hadir") + hitung("Terlambat"),
            terlambat: hitung("Terlambat"),
            izin: hitung("Izin"),
            sakit: hitung("Sakit"),
            alpa: hitung("Alpa"),
            log: filtered.map(r => ({
              id: r.id, jam: r.jam, nomorQr: r.nomorQr, nama: r.nama,
              kelas: r.kelas, status: r.status, metode: r.metode, keterangan: r.keterangan
            }))
          }
        });
      }

      // === REKAP PERIODE (dipakai RekapView) ===
      case "getRekapPeriode": {
        const tglAwal = normalizeDate(body.mulai || body.tanggalAwal || body.dari);
        const tglAkhir = normalizeDate(body.selesai || body.tanggalAkhir || body.sampai);
        const kelasFilter = asText(body.kelas || "");
        const daftar = getDaftarSiswa(kelasFilter);
        const records = getPresensiRows().filter(r => {
          const t = normalizeDate(r.tanggal);
          return (!tglAwal || t >= tglAwal) && (!tglAkhir || t <= tglAkhir);
        });
        let totalHadir = 0, totalIzin = 0, totalSakit = 0, totalAlpa = 0;
        const perSiswa = daftar.map(s => {
          const milik = records.filter(r => r.nomorQr.toLowerCase() === s.nomorQr.toLowerCase());
          const hadir = milik.filter(r => r.status === "Hadir" || r.status === "Terlambat").length;
          const izin = milik.filter(r => r.status === "Izin").length;
          const sakit = milik.filter(r => r.status === "Sakit").length;
          const alpa = milik.filter(r => r.status === "Alpa").length;
          totalHadir += hadir; totalIzin += izin; totalSakit += sakit; totalAlpa += alpa;
          const persenHadir = milik.length > 0 ? Math.round((hadir / milik.length) * 100) : 0;
          return { nomorQr: s.nomorQr, nama: s.nama, hadir, izin, sakit, alpa, persenHadir };
        });
        return outputJson({ success: true, data: { totalHadir, totalIzin, totalSakit, totalAlpa, perSiswa } });
      }

      // === REKAP PER MATA PELAJARAN (Guru & Admin) ===
      case "getRekapMapel": {
        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({
            success: false,
            message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang."
          });
        }
        const role = asText(userSession.role).toLowerCase();
        const teacherRole = isTeacherRole(role);
        if (!teacherRole && role !== "admin") {
          return outputJson({
            success: false,
            message: "Rekap mata pelajaran hanya tersedia untuk akun Guru atau Admin."
          });
        }

        const tglAwal = normalizeDate(body.mulai || body.tanggalAwal || body.dari);
        const tglAkhir = normalizeDate(body.selesai || body.tanggalAkhir || body.sampai);

        let allowedSchedules = [];
        try {
          allowedSchedules = getTeacherScheduleForSession(userSession) || [];
        } catch (scheduleErr) {
          allowedSchedules = [];
        }

        const allMapelRows = getPresensiMapelRows();
        const account = teacherRole ? getTeacherAccount(userSession) : null;
        const teacherAliases = teacherRole
          ? [asText(userSession.nama), asText(account && account.nama), asText(userSession.username)]
              .filter(Boolean)
              .map((n) => n.toLowerCase())
          : [];

        // Kumpulkan daftar kombinasi unik (guru, mapel, kelas) yang berhak dilihat pengguna ini
        const courseMap = {};
        const registerCourse = function (guruName, mapelName, kelasName) {
          const g = asText(guruName);
          const m = asText(mapelName);
          const k = asText(kelasName) || DEFAULT_KELAS;
          if (!g || !m) return;
          if (teacherRole && teacherAliases.indexOf(g.toLowerCase()) < 0) return;
          const key = g.toLowerCase() + "|" + m.toLowerCase() + "|" + normalizeClassKey(k);
          if (!courseMap[key]) {
            courseMap[key] = { guru: g, mapel: m, kelas: k };
          }
        };

        allowedSchedules.forEach(function (sch) {
          registerCourse(sch.guru, sch.mapel, sch.kelas);
        });
        allMapelRows.forEach(function (row) {
          registerCourse(row.guru, row.mapel, row.kelas);
        });

        const courses = Object.keys(courseMap)
          .map(function (k) { return courseMap[k]; })
          .sort(function (a, b) {
            return (a.guru + "|" + a.mapel + "|" + a.kelas).localeCompare(
              b.guru + "|" + b.mapel + "|" + b.kelas
            );
          });

        if (courses.length === 0) {
          return outputJson({
            success: true,
            data: {
              courses: [],
              selectedCourse: null,
              totalPertemuan: 0,
              totalHadir: 0,
              totalIzin: 0,
              totalSakit: 0,
              totalAlpa: 0,
              perSiswa: [],
              riwayatPertemuan: []
            }
          });
        }

        const reqGuru = asText(body.guru).toLowerCase();
        const reqMapel = asText(body.mapel).toLowerCase();
        const reqKelas = normalizeClassKey(body.kelas || "");

        let selectedCourse = courses.find(function (c) {
          const matchGuru = !reqGuru || c.guru.toLowerCase() === reqGuru;
          const matchMapel = !reqMapel || c.mapel.toLowerCase() === reqMapel;
          const matchKelas = !reqKelas || normalizeClassKey(c.kelas) === reqKelas;
          return matchGuru && matchMapel && matchKelas;
        });
        if (!selectedCourse) {
          selectedCourse = courses[0];
        }

        const scopedRecords = allMapelRows.filter(function (r) {
          if (r.guru.toLowerCase() !== selectedCourse.guru.toLowerCase()) return false;
          if (r.mapel.toLowerCase() !== selectedCourse.mapel.toLowerCase()) return false;
          if (normalizeClassKey(r.kelas) !== normalizeClassKey(selectedCourse.kelas)) return false;
          if (tglAwal && r.tanggal < tglAwal) return false;
          if (tglAkhir && r.tanggal > tglAkhir) return false;
          return true;
        });

        // Kelompokkan riwayat per tanggal pertemuan
        const meetingMap = {};
        scopedRecords.forEach(function (r) {
          const d = r.tanggal;
          if (!meetingMap[d]) {
            meetingMap[d] = {
              tanggal: d,
              mapel: selectedCourse.mapel,
              guru: selectedCourse.guru,
              kelas: selectedCourse.kelas,
              hadir: 0,
              izin: 0,
              sakit: 0,
              alpa: 0,
              total: 0
            };
          }
          if (r.status === "Hadir" || r.status === "Terlambat") meetingMap[d].hadir++;
          else if (r.status === "Izin") meetingMap[d].izin++;
          else if (r.status === "Sakit") meetingMap[d].sakit++;
          else if (r.status === "Alpa") meetingMap[d].alpa++;
          meetingMap[d].total++;
        });

        const riwayatPertemuan = Object.keys(meetingMap)
          .sort()
          .reverse()
          .map(function (d) { return meetingMap[d]; });
        const totalPertemuan = riwayatPertemuan.length;

        const daftarSiswa = getDaftarSiswa(selectedCourse.kelas);
        let totalHadir = 0;
        let totalIzin = 0;
        let totalSakit = 0;
        let totalAlpa = 0;

        const perSiswa = daftarSiswa.map(function (s) {
          const milik = scopedRecords.filter(function (r) {
            return r.nomorQr.toLowerCase() === s.nomorQr.toLowerCase();
          });
          const hadir = milik.filter(function (r) {
            return r.status === "Hadir" || r.status === "Terlambat";
          }).length;
          const izin = milik.filter(function (r) { return r.status === "Izin"; }).length;
          const sakit = milik.filter(function (r) { return r.status === "Sakit"; }).length;
          const alpa = milik.filter(function (r) { return r.status === "Alpa"; }).length;

          totalHadir += hadir;
          totalIzin += izin;
          totalSakit += sakit;
          totalAlpa += alpa;

          const denom = milik.length > 0 ? milik.length : totalPertemuan;
          const persenHadir = denom > 0 ? Math.round((hadir / denom) * 100) : 0;
          return {
            nomorQr: s.nomorQr,
            nama: s.nama,
            hadir: hadir,
            izin: izin,
            sakit: sakit,
            alpa: alpa,
            totalPertemuan: milik.length,
            persenHadir: persenHadir
          };
        });

        return outputJson({
          success: true,
          data: {
            courses: courses,
            selectedCourse: selectedCourse,
            totalPertemuan: totalPertemuan,
            totalHadir: totalHadir,
            totalIzin: totalIzin,
            totalSakit: totalSakit,
            totalAlpa: totalAlpa,
            perSiswa: perSiswa,
            riwayatPertemuan: riwayatPertemuan
          }
        });
      }

      case "getAdminUsers": {
        // Hanya untuk kebutuhan UI login — tanpa password.
        const users = getAdminUsers().map(u => ({ username: u.username, nama: u.nama, role: u.role }));
        return outputJson({ success: true, data: users });
      }

      case "getJadwalGuru": {
        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({ success: false, message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const schedules = getTeacherScheduleForSession(userSession);
        if (!schedules) {
          return outputJson({ success: false, message: "Jadwal mengajar hanya tersedia untuk akun Guru atau Admin." });
        }

        const now = new Date();
        const nowDay = Number(Utilities.formatDate(now, ATTENDANCE_TIME_ZONE, "u"));
        const nowTime = Utilities.formatDate(now, ATTENDANCE_TIME_ZONE, "HH:mm");
        const nowMinutes = parseScheduleMinutes(nowTime);
        const data = schedules.map((schedule) => {
          const startMinutes = parseScheduleMinutes(schedule.jamMulai);
          const endMinutes = parseScheduleMinutes(schedule.jamSelesai);
          const activeNow = normalizeScheduleDay(schedule.hari) === nowDay &&
            nowMinutes >= startMinutes - SUBJECT_ATTENDANCE_EARLY_MINUTES &&
            nowMinutes < endMinutes;
          return Object.assign({}, schedule, { activeNow: activeNow });
        });
        return outputJson({
          success: true,
          data: data,
          now: {
            hari: Utilities.formatDate(now, ATTENDANCE_TIME_ZONE, "EEEE"),
            jam: nowTime,
            zonaWaktu: ATTENDANCE_TIME_ZONE
          }
        });
      }

      case "simpanPresensiMapel": {
        const mapel = asText(body.mapel);
        const kelas = asText(body.kelas) || DEFAULT_KELAS;
        const records = body.records;

        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({ success: false, message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const role = asText(userSession.role).toLowerCase();
        if (!isTeacherRole(role) && role !== "admin") {
          return outputJson({ success: false, message: "Hanya Guru atau Admin yang dapat mencatat presensi mapel." });
        }
        if (!mapel) return outputJson({ success: false, message: "Mata pelajaran belum dipilih." });
        if (!Array.isArray(records) || records.length === 0) {
          return outputJson({ success: false, message: "Tidak ada data kehadiran untuk disimpan." });
        }
        const schedule = getOpenTeacherSchedule(userSession, body.guru, mapel, kelas);
        if (!schedule) {
          return outputJson({ success: false, message: "Presensi hanya dapat disimpan untuk mapel dan kelas yang dijadwalkan, mulai 15 menit sebelum pelajaran hingga jam selesai (WIB)." });
        }
        const attendanceTime = getAttendanceDateTime();
        const tanggal = attendanceTime.tanggal;
        const jam = attendanceTime.jam;
        const guru = schedule.guru;

        const statuses = ["Hadir", "Izin", "Sakit", "Alpa"];
        const students = getDaftarSiswa(kelas);
        const studentsByQr = {};
        students.forEach((student) => {
          studentsByQr[student.nomorQr.toLowerCase()] = student;
        });

        const seenQr = {};
        const validatedRecords = [];
        for (let i = 0; i < records.length; i++) {
          const record = records[i] || {};
          const nomorQr = asText(record.nomorQr);
          const key = nomorQr.toLowerCase();
          const siswa = studentsByQr[key];
          const status = asText(record.status);
          const metode = asText(record.metode || "Observasi");

          if (!nomorQr || !siswa) {
            return outputJson({ success: false, message: "Siswa dengan Nomor QR '" + (nomorQr || "(kosong)") + "' tidak ditemukan di kelas " + kelas + "." });
          }
          if (seenQr[key]) {
            return outputJson({ success: false, message: "Data siswa " + siswa.nama + " tercantum lebih dari sekali." });
          }
          if (statuses.indexOf(status) < 0) {
            return outputJson({ success: false, message: "Status kehadiran untuk " + siswa.nama + " tidak valid." });
          }
          if (metode !== "Observasi" && metode !== "Barcode") {
            return outputJson({ success: false, message: "Metode presensi untuk " + siswa.nama + " tidak valid." });
          }

          seenQr[key] = true;
          validatedRecords.push({
            nomorQr: siswa.nomorQr,
            nama: siswa.nama,
            kelas: siswa.kelas || kelas,
            status: status,
            keterangan: asText(record.keterangan),
            metode: metode
          });
        }

        const spreadsheet = getSpreadsheet();
        const sheetMapel = spreadsheet.getSheetByName(SHEET_PRESENSI_MAPEL)
          || spreadsheet.insertSheet(SHEET_PRESENSI_MAPEL);
        const headers = ["id", "tanggal", "jam", "nomorQr", "nama", "kelas", "mapel", "guru", "status", "metode", "keterangan"];
        if (sheetMapel.getLastRow() === 0) {
          sheetMapel.getRange(1, 1, 1, headers.length).setValues([headers]);
        }
        const sheetHeaders = sheetMapel.getRange(1, 1, 1, sheetMapel.getLastColumn()).getDisplayValues()[0]
          .map((header) => asText(header).toLowerCase().replace(/[^a-z0-9]/g, ""));
        const columnIndexes = headers.map((header) => sheetHeaders.indexOf(header.toLowerCase()));
        if (columnIndexes.some((index) => index < 0)) {
          return outputJson({ success: false, message: "Header sheet '" + SHEET_PRESENSI_MAPEL + "' tidak sesuai. Gunakan kolom: " + headers.join(", ") + "." });
        }

        const rowsToAppend = validatedRecords.map((record) => {
          const values = {
            id: "MP-" + Utilities.getUuid(),
            tanggal: tanggal,
            jam: jam,
            nomorQr: record.nomorQr,
            nama: record.nama,
            kelas: record.kelas,
            mapel: mapel,
            guru: guru,
            status: record.status,
            metode: record.metode,
            keterangan: record.keterangan
          };
          const row = new Array(sheetHeaders.length).fill("");
          headers.forEach((header, index) => {
            row[columnIndexes[index]] = values[header];
          });
          return row;
        });

        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let dailySynced = 0;
        let duplicateCount = 0;
        try {
          const existingRows = sheetMapel.getDataRange().getDisplayValues();
          const qrColumn = sheetHeaders.indexOf("nomorqr");
          const dateColumn = sheetHeaders.indexOf("tanggal");
          const subjectColumn = sheetHeaders.indexOf("mapel");
          const classColumn = sheetHeaders.indexOf("kelas");
          const duplicateRecords = validatedRecords.filter((record) =>
            existingRows.slice(1).some((existing) =>
              asText(existing[qrColumn]).toLowerCase() === record.nomorQr.toLowerCase() &&
              normalizeDate(existing[dateColumn]) === tanggal &&
              asText(existing[subjectColumn]).toLowerCase() === mapel.toLowerCase() &&
              asText(existing[classColumn]).toLowerCase() === kelas.toLowerCase()
            )
          );
          if (duplicateRecords.length > 0) {
            duplicateCount = duplicateRecords.length;
            dailySynced = syncFirstLessonAttendanceToDaily(
              kelas,
              mapel,
              guru,
              attendanceTime,
              duplicateRecords,
              "Mapel"
            );
          } else {
            const firstRow = sheetMapel.getLastRow() + 1;
            sheetMapel.getRange(firstRow, 1, rowsToAppend.length, sheetHeaders.length).setValues(rowsToAppend);
            dailySynced = syncFirstLessonAttendanceToDaily(
              kelas,
              mapel,
              guru,
              attendanceTime,
              validatedRecords,
              "Mapel"
            );
          }
        } finally {
          lock.releaseLock();
        }

        if (duplicateCount > 0) {
          if (dailySynced > 0) notifyRealtimeClassDataChanged();
          return outputJson({
            success: dailySynced > 0,
            duplicate: true,
            dailySynced: dailySynced,
            message: dailySynced > 0
              ? "Data presensi mapel yang sudah tercatat berhasil disinkronkan ke presensi harian untuk " + dailySynced + " siswa."
              : "Sebagian siswa sudah tercatat pada mapel ini hari ini. Gunakan satu metode absensi untuk setiap pertemuan."
          });
        }

        notifyRealtimeClassDataChanged();
        return outputJson({
          success: true,
          saved: rowsToAppend.length,
          dailySynced: dailySynced,
          message: "Presensi " + mapel + " berhasil dikonfirmasi untuk " + rowsToAppend.length +
            " siswa." + (dailySynced > 0
              ? " Presensi harian tersinkron untuk " + dailySynced + " siswa."
              : "")
        });
      }

      case "simpanPresensiMapelBarcode": {
        const userSession = getAuthenticatedSession(body.token);
        if (!userSession) {
          return outputJson({ success: false, message: "Sesi pengguna tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const role = asText(userSession.role).toLowerCase();
        if (!isTeacherRole(role) && role !== "admin") {
          return outputJson({ success: false, message: "Hanya Guru atau Admin yang dapat mencatat presensi mapel." });
        }

        const mapel = asText(body.mapel);
        const kelas = asText(body.kelas) || DEFAULT_KELAS;
        const nomorQr = asText(body.nomorQr);
        if (!mapel || !nomorQr) {
          return outputJson({ success: false, message: "Mapel dan barcode siswa wajib diisi." });
        }
        const schedule = getOpenTeacherSchedule(userSession, body.guru, mapel, kelas);
        if (!schedule) {
          return outputJson({ success: false, message: "Scan barcode hanya dapat dilakukan untuk mapel dan kelas yang dijadwalkan, mulai 15 menit sebelum pelajaran hingga jam selesai (WIB)." });
        }

        const student = getDaftarSiswa(kelas).find((item) =>
          item.nomorQr.toLowerCase() === nomorQr.toLowerCase() ||
          asText(item.barcode).toLowerCase() === nomorQr.toLowerCase()
        );
        if (!student) {
          return outputJson({ success: false, message: "Barcode tidak terdaftar pada kelas " + kelas + "." });
        }

        const spreadsheet = getSpreadsheet();
        const sheetMapel = spreadsheet.getSheetByName(SHEET_PRESENSI_MAPEL)
          || spreadsheet.insertSheet(SHEET_PRESENSI_MAPEL);
        const headers = ["id", "tanggal", "jam", "nomorQr", "nama", "kelas", "mapel", "guru", "status", "metode", "keterangan"];
        if (sheetMapel.getLastRow() === 0) {
          sheetMapel.getRange(1, 1, 1, headers.length).setValues([headers]);
        }
        const sheetHeaders = sheetMapel.getRange(1, 1, 1, sheetMapel.getLastColumn()).getDisplayValues()[0]
          .map((header) => asText(header).toLowerCase().replace(/[^a-z0-9]/g, ""));
        const columnIndexes = headers.map((header) => sheetHeaders.indexOf(header.toLowerCase()));
        if (columnIndexes.some((index) => index < 0)) {
          return outputJson({ success: false, message: "Header sheet '" + SHEET_PRESENSI_MAPEL + "' tidak sesuai. Gunakan kolom: " + headers.join(", ") + "." });
        }

        const attendanceTime = getAttendanceDateTime();
        const values = {
          id: "MP-" + Utilities.getUuid(),
          tanggal: attendanceTime.tanggal,
          jam: attendanceTime.jam,
          nomorQr: student.nomorQr,
          nama: student.nama,
          kelas: student.kelas || kelas,
          mapel: schedule.mapel,
          guru: schedule.guru,
          status: "Hadir",
          metode: "Barcode",
          keterangan: ""
        };
        const row = new Array(sheetHeaders.length).fill("");
        headers.forEach((header, index) => {
          row[columnIndexes[index]] = values[header];
        });

        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let dailySynced = 0;
        let duplicate = false;
        try {
          const existingRows = sheetMapel.getDataRange().getDisplayValues();
          const currentHeaders = existingRows[0].map((header) => asText(header).toLowerCase().replace(/[^a-z0-9]/g, ""));
          const qrCol = currentHeaders.indexOf("nomorqr");
          const dateCol = currentHeaders.indexOf("tanggal");
          const subjectCol = currentHeaders.indexOf("mapel");
          const classCol = currentHeaders.indexOf("kelas");
          duplicate = existingRows.slice(1).some((existing) =>
            asText(existing[qrCol]).toLowerCase() === student.nomorQr.toLowerCase() &&
            normalizeDate(existing[dateCol]) === attendanceTime.tanggal &&
            asText(existing[subjectCol]).toLowerCase() === schedule.mapel.toLowerCase() &&
            asText(existing[classCol]).toLowerCase() === schedule.kelas.toLowerCase()
          );
          if (duplicate) {
            dailySynced = syncFirstLessonAttendanceToDaily(
              schedule.kelas,
              schedule.mapel,
              schedule.guru,
              attendanceTime,
              [{
                nomorQr: student.nomorQr,
                nama: student.nama,
                kelas: student.kelas || schedule.kelas,
                status: "Hadir"
              }],
              "Barcode"
            );
          } else {
            sheetMapel.getRange(sheetMapel.getLastRow() + 1, 1, 1, sheetHeaders.length).setValues([row]);
            dailySynced = syncFirstLessonAttendanceToDaily(
              schedule.kelas,
              schedule.mapel,
              schedule.guru,
              attendanceTime,
              [{
                nomorQr: student.nomorQr,
                nama: student.nama,
                kelas: student.kelas || schedule.kelas,
                status: "Hadir"
              }],
              "Barcode"
            );
          }
        } finally {
          lock.releaseLock();
        }

        if (duplicate) {
          if (dailySynced > 0) notifyRealtimeClassDataChanged();
          return outputJson({
            success: true,
            duplicate: true,
            dailySynced: dailySynced > 0,
            nama: student.nama,
            message: student.nama + " sudah tercatat pada presensi mapel ini hari ini." +
              (dailySynced > 0 ? " Presensi harian juga tersinkron." : "")
          });
        }

        notifyRealtimeClassDataChanged();
        return outputJson({
          success: true,
          nama: student.nama,
          status: "Hadir",
          dailySynced: dailySynced > 0,
          message: student.nama + " berhasil dicatat hadir dengan barcode." +
            (dailySynced > 0 ? " Presensi harian juga tersinkron." : "")
        });
      }

      case "getGaleriWajahKelas": {
        // Galeri wajah dikirim sekali ke perangkat Admin/Guru agar pencocokan 1:N berjalan lokal (<5 ms).
        const operator = getAttendanceOperatorSession(body.token);
        if (!operator) {
          return outputJson({ success: false, message: "Sesi Admin/Guru tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const kelasGaleri = asText(body.kelas) || DEFAULT_KELAS;
        const galeri = getDaftarSiswa(kelasGaleri, true)
          .filter(function (s) { return s.faceDescriptor; })
          .map(function (s) {
            return {
              nomorQr: s.nomorQr,
              nama: s.nama,
              kelas: s.kelas,
              faceDescriptor: s.faceDescriptor,
              faceMesh3d: s.faceMesh3d || null,
              facePoseGallery: s.facePoseGallery || null
            };
          });
        return outputJson({
          success: true,
          data: galeri,
          thresholds: {
            match: getFaceMatchThreshold(),
            minMargin: ONLINE_FACE_MATCH_MIN_MARGIN,
            maxRatio: ONLINE_FACE_MATCH_MAX_RATIO,
            hybridMaxAppearance: ONLINE_FACE_HYBRID_MAX_APPEARANCE,
            mesh3dMax: ONLINE_FACE_MESH3D_MAX_DISTANCE
          }
        });
      }

      case "simpanPresensiWajahTerverifikasi": {
        // Wajah sudah dicocokkan di perangkat Admin/Guru; server hanya mencatat (jalur cepat ~1 detik).
        const operator = getAttendanceOperatorSession(body.token);
        if (!operator) {
          return outputJson({ success: false, message: "Sesi Admin/Guru tidak valid atau telah berakhir. Silakan login ulang." });
        }
        const kelasCepat = asText(body.kelas) || DEFAULT_KELAS;
        const qrCepat = asText(body.nomorQr).toLowerCase();
        if (!qrCepat) return outputJson({ success: false, message: "Nomor QR siswa kosong." });
        const siswaCepat = getRosterBasic(kelasCepat).filter(function (s) {
          return s.nomorQr.toLowerCase() === qrCepat;
        })[0];
        if (!siswaCepat) {
          return outputJson({ success: false, message: "Siswa tidak ditemukan pada kelas " + kelasCepat + ". Muat ulang data siswa." });
        }

        const waktuCepat = getAttendanceDateTime();
        const tanggalCepat = waktuCepat.tanggal;
        const jamCepat = waktuCepat.jam;
        const statusCepat = resolveAttendanceStatus("Hadir", jamCepat);
        const metodeCepat = "Wajah";
        const ketCepat = "Presensi wajah harian";

        const lockCepat = LockService.getScriptLock();
        lockCepat.waitLock(10000);
        let sudahAda = null;
        let diperbaruiAlpa = false;
        try {
          sudahAda = findAttendanceRecordTail(siswaCepat.nomorQr, tanggalCepat);
          if (sudahAda && sudahAda.missingSheet) {
            return outputJson({ success: false, message: "Sheet '" + SHEET_PRESENSI + "' tidak ditemukan." });
          }
          if (
            sudahAda &&
            statusCepat === "Terlambat" &&
            sudahAda.status === "Alpa" &&
            asText(sudahAda.metode).toLowerCase() === "otomatis"
          ) {
            diperbaruiAlpa = updateAutomaticAlpaRecord(
              getSpreadsheet().getSheetByName(SHEET_PRESENSI),
              siswaCepat.nomorQr, tanggalCepat, jamCepat, statusCepat, metodeCepat, ketCepat
            );
          }
          if (!sudahAda) {
            getSpreadsheet().getSheetByName(SHEET_PRESENSI).appendRow([
              "P-" + Utilities.getUuid().replace(/-/g, ""),
              tanggalCepat,
              jamCepat,
              siswaCepat.nomorQr,
              siswaCepat.nama,
              siswaCepat.kelas,
              statusCepat,
              metodeCepat,
              ketCepat
            ]);
          }
        } finally {
          lockCepat.releaseLock();
        }

        if (sudahAda && !diperbaruiAlpa) {
          return outputJson({
            success: true,
            duplicate: true,
            nama: siswaCepat.nama,
            nomorQr: siswaCepat.nomorQr,
            status: sudahAda.status || statusCepat,
            message: siswaCepat.nama + " sudah presensi hari ini; presensi tidak dicatat ulang."
          });
        }
        return outputJson({
          success: true,
          nama: siswaCepat.nama,
          nomorQr: siswaCepat.nomorQr,
          status: statusCepat,
          tanggal: tanggalCepat,
          jam: jamCepat,
          message: "Wajah cocok dan presensi berhasil dicatat."
        });
      }

      case "pascaPresensiWajah": {
        // Dipanggil di latar belakang setelah presensi tercatat: notifikasi realtime + WhatsApp orang tua.
        const operator = getAttendanceOperatorSession(body.token);
        if (!operator) {
          return outputJson({ success: false, message: "Sesi Admin/Guru tidak valid." });
        }
        const kelasPasca = asText(body.kelas) || DEFAULT_KELAS;
        const qrPasca = asText(body.nomorQr).toLowerCase();
        const siswaPasca = getRosterBasic(kelasPasca).filter(function (s) {
          return s.nomorQr.toLowerCase() === qrPasca;
        })[0];
        if (!siswaPasca) return outputJson({ success: false, message: "Siswa tidak ditemukan." });

        notifyRealtimeClassDataChanged();
        const noOrtuPasca = asText(siswaPasca.noOrtu || "");
        const waPasca = noOrtuPasca
          ? kirimWaOrtu(
              siswaPasca.nama,
              asText(body.status) || "Hadir",
              noOrtuPasca,
              asText(body.jam).substring(0, 5),
              asText(body.tanggal)
            )
          : { success: false, message: "Nomor WhatsApp wali murid belum diisi di data siswa." };
        return outputJson({ success: true, whatsapp: waPasca });
      }

      case "simpanPresensiWajahHarian": {
        const verification = verifyFaceAttendanceCandidate(
          asText(body.kelas || DEFAULT_KELAS),
          body.faceDescriptor,
          body.faceMesh3d
        );
        if (!verification.success) return outputJson(verification);

        const siswa = verification.siswa;
        const attendanceTime = getAttendanceDateTime();
        const tanggal = attendanceTime.tanggal;
        const jam = attendanceTime.jam;
        const status = resolveAttendanceStatus("Hadir", jam);
        const metode = "Wajah";
        const keterangan = "Presensi wajah harian";
        if (isSchoolDay(new Date()) && isAfterAlpaCutoff(jam)) createAutomaticAlpaRecords(tanggal);

        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let alreadyRecorded = false;
        let updatedAutomaticAlpa = false;
        try {
          alreadyRecorded = getPresensiRows().some((record) =>
            record.nomorQr.toLowerCase() === siswa.nomorQr.toLowerCase() &&
            normalizeDate(record.tanggal) === tanggal
          );
          if (alreadyRecorded && status === "Terlambat") {
            updatedAutomaticAlpa = updateAutomaticAlpaRecord(
              getSpreadsheet().getSheetByName(SHEET_PRESENSI),
              siswa.nomorQr,
              tanggal,
              jam,
              status,
              metode,
              keterangan
            );
          }
          if (!alreadyRecorded) {
            getSpreadsheet().getSheetByName(SHEET_PRESENSI).appendRow([
              "P-" + Utilities.getUuid().replace(/-/g, ""),
              tanggal,
              jam,
              siswa.nomorQr,
              siswa.nama,
              siswa.kelas,
              status,
              metode,
              keterangan
            ]);
          }
        } finally {
          lock.releaseLock();
        }

        if (alreadyRecorded && !updatedAutomaticAlpa) {
          return outputJson({
            success: true,
            duplicate: true,
            nama: siswa.nama,
            nomorQr: siswa.nomorQr,
            status: status,
            message: siswa.nama + " sudah presensi hari ini; presensi tidak dicatat ulang."
          });
        }

        notifyRealtimeClassDataChanged();
        const noOrtu = asText(siswa.noOrtu || "");
        const whatsapp = noOrtu
          ? kirimWaOrtu(siswa.nama, status, noOrtu, jam.substring(0, 5), tanggal)
          : { success: false, message: "Nomor WhatsApp wali murid belum diisi di data siswa." };
        return outputJson({
          success: true,
          nama: siswa.nama,
          nomorQr: siswa.nomorQr,
          status: status,
          whatsapp: whatsapp,
          message: "Wajah cocok dan presensi berhasil dicatat."
        });
      }

      case "verifikasiPresensiDaring": {
        const verification = verifyOnlineAttendanceCandidate(
          body.sessionToken,
          body.faceDescriptor,
          body.faceMesh3d
        );
        if (!verification.success) return outputJson(verification);

        return outputJson({
          success: true,
          nama: verification.siswa.nama,
          message: "Wajah cocok dengan data siswa yang terdaftar. Konfirmasi untuk menyimpan presensi."
        });
      }

      case "simpanPresensiDaring": {
        const sessionToken = asText(body.sessionToken);
        const verification = verifyOnlineAttendanceCandidate(
          sessionToken,
          body.faceDescriptor,
          body.faceMesh3d
        );
        if (!verification.success) return outputJson(verification);
        const siswa = verification.siswa;
        const attendanceSession = getOnlineAttendanceSession(sessionToken);
        if (!attendanceSession) {
          return outputJson({ success: false, message: "Sesi presensi sudah ditutup atau kedaluwarsa." });
        }

        const attendanceTime = getAttendanceDateTime();
        const tanggal = attendanceTime.tanggal;
        const jam = attendanceTime.jam;
        const status = resolveAttendanceStatus("Hadir", jam);
        if (
          attendanceSession.attendanceMode !== "perMapel" &&
          isSchoolDay(new Date()) &&
          isAfterAlpaCutoff(jam)
        ) {
          createAutomaticAlpaRecords(tanggal);
        }

        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let alreadyRecorded = false;
        let updatedAutomaticAlpa = false;
        let subjectAttendanceResult = null;
        try {
          const currentSession = getOnlineAttendanceSession(sessionToken);
          if (!currentSession) {
            return outputJson({ success: false, message: "Sesi presensi sudah ditutup atau kedaluwarsa." });
          }
          if (currentSession.attendanceMode === "perMapel") {
            if (!currentSession.mapel || !currentSession.guru) {
              return outputJson({ success: false, message: "Sesi presensi mapel tidak memiliki jadwal yang valid." });
            }
            subjectAttendanceResult = saveOnlineSubjectAttendance(
              currentSession,
              siswa,
              attendanceTime
            );
            if (!subjectAttendanceResult.success) return outputJson(subjectAttendanceResult);
          } else {
            alreadyRecorded = getPresensiRows().some((record) =>
              record.nomorQr.toLowerCase() === siswa.nomorQr.toLowerCase() &&
              normalizeDate(record.tanggal) === tanggal
            );
            if (alreadyRecorded) {
              updatedAutomaticAlpa = updateAutomaticAlpaRecord(
                getSpreadsheet().getSheetByName(SHEET_PRESENSI),
                siswa.nomorQr,
                tanggal,
                jam,
                status,
                "Daring",
                status === "Terlambat"
                  ? "Presensi daring dengan pencocokan wajah setelah batas pukul 08.00"
                  : "Presensi daring dengan pencocokan wajah"
              );
            } else {
              getSpreadsheet().getSheetByName(SHEET_PRESENSI).appendRow([
                "P-" + Utilities.getUuid().replace(/-/g, ""),
                tanggal,
                jam,
                siswa.nomorQr,
                siswa.nama,
                siswa.kelas,
                status,
                "Daring",
                "Presensi daring dengan pencocokan wajah"
              ]);
            }
          }
        } finally {
          lock.releaseLock();
        }

        if (subjectAttendanceResult) {
          if (subjectAttendanceResult.duplicate) {
            if (subjectAttendanceResult.dailySynced) notifyRealtimeClassDataChanged();
            return outputJson(subjectAttendanceResult);
          }
          notifyRealtimeClassDataChanged();
          return outputJson(subjectAttendanceResult);
        }

        if (alreadyRecorded && !updatedAutomaticAlpa) {
          return outputJson({
            success: true,
            duplicate: true,
            nama: siswa.nama,
            message: siswa.nama + " sudah presensi hari ini; presensi tidak dicatat ulang."
          });
        }

        notifyRealtimeClassDataChanged();
        const noOrtu = asText(siswa.noOrtu || "");
        const whatsapp = noOrtu
          ? kirimWaOrtu(siswa.nama, status, noOrtu, jam.substring(0, 5), tanggal)
          : { success: false, message: "Nomor WhatsApp wali murid belum diisi di data siswa." };
        return outputJson({
          success: true,
          nama: siswa.nama,
          status: status,
          whatsapp: whatsapp,
          message: "Wajah cocok dengan data terdaftar dan presensi berhasil dicatat."
        });
      }

      case "simpanPresensi": {
        const nomorQr = asText(body.nomorQr);
        if (!nomorQr) return outputJson({ success: false, message: "Nomor QR kosong." });

        const daftarSiswa = getDaftarSiswa();
        const cleanQr = nomorQr.toLowerCase();
        
        // Cari siswa berdasarkan QR
        const siswa = daftarSiswa.find(s => s.nomorQr.toLowerCase() === cleanQr);

        if (!siswa) {
          // LOG DEBUG: Jika error ini muncul, berarti data QR di sheet tidak cocok
          Logger.log("GAGAL: QR '" + nomorQr + "' tidak ditemukan di sheet '" + SHEET_DATA_SISWA + "'.");
          Logger.log("Isi sheet siswa (5 pertama): " + JSON.stringify(daftarSiswa.slice(0,5)));
          return outputJson({ success: false, message: "Nomor QR '" + nomorQr + "' TIDAK TERDAFTAR di database." });
        }

        const attendanceTime = getAttendanceDateTime();
        const tanggal = attendanceTime.tanggal;
        const jam = attendanceTime.jam;
        const requestedStatus = asText(body.status || "Hadir");
        const status = resolveAttendanceStatus(requestedStatus, jam);
        const requestedMethod = asText(body.metode);
        const metode = requestedMethod === "Manual" || requestedMethod === "Wajah"
          ? requestedMethod
          : "Scan";

        if (isSchoolDay(new Date()) && isAfterAlpaCutoff(jam)) createAutomaticAlpaRecords(tanggal);

        const lock = LockService.getScriptLock();
        lock.waitLock(10000);
        let sudahAbsen = false;
        let diperbaruiDariAlpa = false;
        let presensiBerubah = false;
        try {
          sudahAbsen = getPresensiRows().some(r =>
            r.nomorQr.toLowerCase() === cleanQr && normalizeDate(r.tanggal) === tanggal
          );
          if (sudahAbsen && (status === "Terlambat" || metode === "Manual")) {
            diperbaruiDariAlpa = updateAutomaticAlpaRecord(
              getSpreadsheet().getSheetByName(SHEET_PRESENSI),
              nomorQr,
              tanggal,
              jam,
              status,
              metode,
              status === "Terlambat" ? "Hadir setelah batas pukul 08.00" : asText(body.keterangan)
            );
          }
          if (!sudahAbsen) {
            const id = "P-" + Math.random().toString(36).substr(2, 8).toUpperCase();
            const sheetPresensi = getSpreadsheet().getSheetByName(SHEET_PRESENSI);
            sheetPresensi.appendRow([id, tanggal, jam, nomorQr, siswa.nama, siswa.kelas, status, metode, ""]);
            presensiBerubah = true;
          }
          if (diperbaruiDariAlpa) presensiBerubah = true;
        } finally {
          lock.releaseLock();
        }

        if (presensiBerubah) notifyRealtimeClassDataChanged();

        if (sudahAbsen && !diperbaruiDariAlpa) {
          // Duplikat scan tetap memberi info status ke frontend. Notifikasi WA
          // TIDAK dikirim ulang untuk spam, tetapi jika nomor ortu tersedia dan
          // WA_WA_DUPLIKAT=true di Script Properties, pesan kedua boleh dikirim.
          const noOrtuDup = asText(siswa.noOrtu || body.noOrtu || "");
          const kirimDup = asText(PropertiesService.getScriptProperties().getProperty("WA_KIRIM_DUPLIKAT")).toLowerCase() === "true";
          let whatsappDup;
          if (kirimDup && noOrtuDup) {
            whatsappDup = kirimWaOrtu(siswa.nama, "Hadir (scan ulang)", noOrtuDup, normalizeTime(body.jam || new Date()).substring(0,5), normalizeDate(body.tanggal || new Date()));
          } else if (noOrtuDup) {
            whatsappDup = { success: false, skipped: true, message: "Sudah presensi hari ini; WhatsApp tidak dikirim ulang." };
          }
          return outputJson({
            success: true,
            duplicate: true,
            nama: siswa.nama,
            whatsapp: whatsappDup,
            message: siswa.nama + " sudah presensi hari ini; notifikasi WhatsApp tidak dikirim ulang."
          });
        }

        // --- PROSES KIRIM WA ---
        // Sumber nomor: kolom No_Ortu di sheet Siswa (via getDaftarSiswa),
        // lalu fallback nilai yang dikirim frontend.
        const noOrtu = asText(siswa.noOrtu || body.noOrtu || body["no_ortu"] || body["No Ortu"]);
        Logger.log("Mencoba kirim WA ke nomor wali yang terdaftar (Siswa: " + siswa.nama + ", NoOrtu: " + (noOrtu ? normalizeWhatsAppNumber(noOrtu).target || "(invalid)" : "(kosong)") + ")");
        let whatsapp;
        if (noOrtu) {
          whatsapp = kirimWaOrtu(siswa.nama, status, noOrtu, jam.substring(0,5), tanggal);
        } else {
          Logger.log("GAGAL KIRIM WA: Kolom No_Ortu kosong untuk siswa " + siswa.nama);
          whatsapp = { success: false, message: "Nomor WhatsApp wali murid belum diisi di sheet Siswa (kolom No_Ortunya kosong). Isi nomor HP wali, lalu scan ulang." };
        }

        response = {
          success: true,
          message: "Berhasil",
          nama: siswa.nama,
          status: status,
          whatsapp: whatsapp
        };
        break;
      }
      
      // Case lain (getRekapHarian, dll) bisa ditambahkan sesuai kebutuhan dasar
      default:
        response = { success: false, message: "Action " + action + " belum diimplementasi di versi debug ini." };
    }
  } catch (err) {
    Logger.log("ERROR SYSTEM: " + err.toString());
    response = { success: false, message: err.toString() };
  }

  return outputJson(response);
}

// === DIAGNOSIS NOTIFIKASI WHATSAPP ===
// Jalankan fungsi ini dari editor Apps Script (pilih fungsi setupWaNotifikasi
// lalu Run) ketika "pesan saat scan tidak terkirim ke orang tua". Fungsinya
// memeriksa seluruh titik kegagalan secara berurutan dan menampilkan hasilnya
// di Execution Log, plus mengirim satu pesan tes jika memungkinkan.
function setupWaNotifikasi() {
  const hasil = [];
  const props = PropertiesService.getScriptProperties();

  // 1. Token Fonnte
  const waToken = getWaToken();
  if (waToken) {
    hasil.push("OK  : Token Fonnte ditemukan (WA_TOKEN/FONNTE_TOKEN), panjang " + waToken.length + ".");
  } else {
    hasil.push("GAGAL: WA_TOKEN belum diisi. Buka Project Settings (ikon roda gigi) > Script Properties > Tambah property bernama WA_TOKEN dengan token dari fonnte.com/dashboard/#account/apikey, lalu jalankan fungsi ini lagi.");
  }

  // 2. Akses spreadsheet & sheet Siswa
  let daftarSiswa = [];
  try {
    const ss = getSpreadsheet();
    hasil.push("OK  : Spreadsheet '" + ss.getName() + "' dapat diakses.");
    const sheetSiswa = ss.getSheetByName(SHEET_DATA_SISWA);
    if (!sheetSiswa) {
      hasil.push("GAGAL: Sheet '" + SHEET_DATA_SISWA + "' tidak ditemukan — tidak ada data siswa/noOrtu sama sekali.");
    } else {
      daftarSiswa = getDaftarSiswa();
      hasil.push("OK  : Sheet '" + SHEET_DATA_SISWA + "' terbaca, jumlah siswa: " + daftarSiswa.length + ".");
    }
  } catch (e) {
    hasil.push("GAGAL: Spreadsheet tidak bisa dibuka: " + e);
  }

  // 3. Kolom nomor ortu: terdeteksi atau tidak?
  if (daftarSiswa.length > 0) {
    const punyaNomor = daftarSiswa.filter(function (s) { return asText(s.noOrtu) !== ""; });
    if (punyaNomor.length === 0) {
      hasil.push("GAGAL: Tidak ada satu pun siswa yang punya nomor ortu. Kemungkinan penyebabnya:");
      hasil.push("       a) Kolom nomor wali di sheet Siswa masih KOSONG — isi dulu nomornya; atau");
      hasil.push("       b) Nama kolomnya tidak dikenali. Header saat ini: " + JSON.stringify(getSiswaHeaders()));
      hasil.push("       Solusi (b): set Script Properties ORTU_HEADER_CANDIDATES berisi nama kolom persis di sheet, contoh 'nomorwali'.");
    } else {
      hasil.push("OK  : " + punyaNomor.length + "/" + daftarSiswa.length + " siswa memiliki nomor ortu. Contoh: " +
        punyaNomor.slice(0, 3).map(function (s) { return s.nama + " -> " + s.noOrtu; }).join("; "));

      // validasi format tanpa mengirim
      const rusak = punyaNomor.filter(function (s) { return !normalizeWhatsAppNumber(s.noOrtu).success; });
      if (rusak.length > 0) {
        hasil.push("PERINGATAN: " + rusak.length + " nomor tidak valid formatnya, mis. " +
          rusak.slice(0, 3).map(function (s) { return s.nama + " (" + s.noOrtu + ")"; }).join(", "));
      } else {
        hasil.push("OK  : Semua nomor yang terisi lolos validasi format.");
      }
    }
  }

  // 4. Kirim pesan tes bila token tersedia
  const targetTes = asText(props.getProperty("WA_TEST_TARGET"));
  if (waToken && targetTes) {
    const norm = normalizeWhatsAppNumber(targetTes);
    if (norm.success) {
      const tes = kirimWaOrtu("(TES)", "Setup", targetTes, Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+7", "HH:mm"), normalizeDate(new Date()));
      hasil.push(tes.success ? "OK  : Pesan TES TERKIRIM ke " + norm.target + ". Jika WA benar-benar masuk, sistem siap." : "GAGAL: Pesan tes ditolak: " + tes.message);
    } else {
      hasil.push("GAGAL: WA_TEST_TARGET tidak valid: " + norm.message);
    }
  } else if (waToken) {
    hasil.push("INFO: Untuk uji kirim sungguhan, set Script Properties WA_TEST_TARGET=08xxxxxxxxxx lalu jalankan lagi.");
  }

  Logger.log("=== HASIL SETUP WA ===\n" + hasil.join("\n"));
  return hasil.join("\n");
}

// Jalankan sekali dari editor Apps Script untuk memberikan izin HTTP keluar.
// Panggilan GET ini tidak mengirim pesan dan tidak menggunakan token Fonnte.
function authorizeUrlFetchAccess() {
  const response = UrlFetchApp.fetch("https://www.google.com/generate_204", {
    method: "get",
    muteHttpExceptions: true
  });
  Logger.log("Izin UrlFetchApp aktif. HTTP " + response.getResponseCode());
}

// Ambil header mentah sheet Siswa (untuk pesan diagnosis).
function getSiswaHeaders() {
  try {
    const sheet = getSpreadsheet().getSheetByName(SHEET_DATA_SISWA);
    if (!sheet) return [];
    const values = sheet.getDataRange().getDisplayValues();
    const idx = findHeaderRowIndex(values, QR_HEADER_CANDIDATES.concat(NAMA_HEADER_CANDIDATES));
    return values[idx < 0 ? 0 : idx].map(asText).filter(function (h) { return h !== ""; });
  } catch (e) {
    return [];
  }
}

function outputJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function normalizeWhatsAppNumber(noHp) {
  const raw = asText(noHp);
  const hasPlusPrefix = /^\s*\+/.test(raw);
  const has00Prefix = /^\s*00/.test(raw);
  let digits = raw.replace(/\D/g, "");

  if (!digits) {
    return { success: false, message: "Nomor WhatsApp wali murid tidak berisi angka yang valid." };
  }
  if (has00Prefix) digits = digits.slice(2);

  const validIndonesianMobile = (nationalNumber) =>
    nationalNumber.charAt(0) === "8" && nationalNumber.length >= 9 && nationalNumber.length <= 12;

  if (digits.startsWith("62")) {
    if (!validIndonesianMobile(digits.slice(2))) {
      return { success: false, message: "Nomor Indonesia tidak valid. Gunakan format 08... atau 628...." };
    }
    return { success: true, target: digits };
  }

  if (hasPlusPrefix || has00Prefix) {
    if (digits.startsWith("1") && digits.length === 11) {
      return { success: true, target: digits, countryCode: "1" };
    }
    return {
      success: false,
      message: "Format internasional tidak didukung. Gunakan nomor Indonesia 08.../628... atau nomor AS +1.../001...."
    };
  }

  if (digits.startsWith("0")) {
    const nationalNumber = digits.slice(1);
    if (!validIndonesianMobile(nationalNumber)) {
      return { success: false, message: "Nomor Indonesia tidak valid. Gunakan format 08... atau 628...." };
    }
    return { success: true, target: "62" + nationalNumber };
  }

  if (validIndonesianMobile(digits)) {
    // Sheet angka dapat menghilangkan nol pertama dari nomor lokal 08...
    return { success: true, target: "62" + digits };
  }

  if (digits.startsWith("1") && digits.length === 11) {
    // Accept the US country code as digits because Sheets may drop a leading "+".
    return { success: true, target: digits, countryCode: "1" };
  }

  return {
    success: false,
    message: "Format nomor tidak valid. Gunakan nomor Indonesia 8.../08.../628... atau nomor AS 1 diikuti 10 digit."
  };
}

// Bangun isi pesan WA. Template bisa dioverride lewat Script Properties
// (key: WA_TEMPLATE) dengan placeholder {nama}, {status}, {jam}, {tanggal}.
function buildWaPesan(nama, status, jam, tanggal) {
  const template = asText(
    PropertiesService.getScriptProperties().getProperty("WA_TEMPLATE")
  );
  if (template) {
    return template
      .replace(/\{nama\}/g, nama)
      .replace(/\{status\}/g, status)
      .replace(/\{jam\}/g, jam)
      .replace(/\{tanggal\}/g, tanggal || "");
  }
  return "Yth. Wali Murid,\n\nAnak Anda *" + nama + "* telah presensi *" + status +
    "* pada jam " + jam + ".\n\nTerima kasih.\n- Class Digital SMPN 18 Padang";
}

function kirimWaOrtu(nama, status, noHp, jam, tanggal) {
  const waToken = getWaToken();
  if (!waToken) {
    Logger.log("GAGAL KIRIM WA: Token Fonnte belum diisi di Script Properties.");
    return { success: false, message: "Token Fonnte tidak ditemukan di Script Properties (WA_TOKEN). Buka Project Settings > Script Properties, lalu jalankan setupWaNotifikasi()." };
  }

  const rawNoHp = asText(noHp);
  if (!rawNoHp) {
    Logger.log("GAGAL KIRIM WA: Nomor HP wali murid kosong.");
    return { success: false, message: "Nomor WhatsApp wali murid kosong." };
  }

  const normalized = normalizeWhatsAppNumber(rawNoHp);
  if (!normalized.success) {
    Logger.log("GAGAL KIRIM WA: " + normalized.message + " Nilai: " + rawNoHp);
    return { success: false, message: normalized.message };
  }

  const pesan = buildWaPesan(nama, status, jam, tanggal);

  const payload = {
    target: normalized.target,
    message: pesan
  };
  if (normalized.countryCode) payload.countryCode = normalized.countryCode;

  Logger.log("Kirim WA target=" + normalized.target + " countryCode=" + (normalized.countryCode || "(none)"));

  const options = {
    method: 'post',
    headers: { Authorization: waToken },
    payload: payload,
    muteHttpExceptions: true,
    followRedirects: true
  };

  try {
    const response = UrlFetchApp.fetch(getWaUrl(), options);
    const body = response.getContentText();
    const parsed = (() => {
      try { return JSON.parse(body); } catch (e) { return null; }
    })();
    const responseCode = response.getResponseCode();
    const accepted = responseCode >= 200 && responseCode < 300 && parsed &&
      (parsed.status === true || parsed.status === "true" || parsed.success === true);

    if (accepted) {
      Logger.log("Fonnte menerima permintaan WhatsApp. HTTP " + responseCode);
      return { success: true, message: "Permintaan diterima Fonnte." };
    }

    const apiMessage = parsed && (parsed.reason || parsed.message || parsed.error);
    const message = apiMessage
      ? "Fonnte menolak permintaan: " + String(apiMessage)
      : "Fonnte memberi respons yang tidak menandakan sukses (HTTP " + responseCode + ").";
    Logger.log("GAGAL KIRIM WA: " + message);
    return { success: false, message: message };
  } catch (e) {
    Logger.log("Error Kirim WA: " + e.toString());
    return { success: false, message: "Permintaan ke Fonnte gagal: " + e.toString() };
  }
}