/**
 * ============================================================================
 * SupabaseTwoWaySync.gs
 * Sinkronisasi DUA ARAH (two-way sync) antara tabel PostgreSQL di Supabase
 * (via REST API / PostgREST) dan Google Sheets.
 *
 * Disesuaikan dengan proyek PresensiDigital (SMP 18 / kelas 8.G):
 *   - Default tabel Supabase : presensi8g_students
 *   - Default sheet          : Siswa
 *   - Primary key            : nomor_qr (text, unik — lihat migration
 *                              supabase/migrations/20261020201500_attendance_foundation.sql)
 *   - Kolom lain             : barcode, nama, kelas, no_ortu, active
 *   - Konfigurasi Supabase dibaca dari Script Properties dengan kunci yang
 *     SAMA seperti PresensiDigital.gs: SUPABASE_URL dan SUPABASE_SECRET_KEY
 *     (service role / secret key). Realtime broadcast memakai
 *     notifyRealtimeClassDataChanged() yang sudah ada di PresensiDigital.gs.
 *
 * Semua nilai dapat diganti TANPA mengubah kode lewat
 * Project Settings > Script Properties:
 *   SUPABASE_TABLE       (default: presensi8g_students)
 *   SHEET_NAME           (default: Siswa)
 *   PRIMARY_KEY_COLUMN   (default: nomor_qr)
 *   SYNC_COLUMNS         (default: barcode,nama,kelas,no_ortu,active)
 *   SUPABASE_ID_SHEET_COLUMN (default: Supabase ID) -> kolom penanda baris
 *
 * CATATAN KEAMANAN: Service Role Key JANGAN pernah ditulis langsung ke file
 * ini bila repo di-commit. Kosongkan konstanta di bawah dan isi lewat
 * Script Properties (SUPABASE_SECRET_KEY).
 *
 * ⚠ MODE DEFAULT = SUPABASE SUMBER UTAMA (Source of Truth):
 *   Arah default adalah PULL (Supabase -> Sheets). Sheet hanya cerminan DB.
 *   Push dari sheet ke Supabase (PATCH/POST/DELETE) NONAKTIF kecuali:
 *     TWS_ALLOW_SHEET_PUSH=true  (untuk onChange / edit manual di sheet)
 *     TWS_PUSH_TO_SUPABASE=true  (untuk time-driven runTwoWaySync)
 *   Toggle juga tersedia dari menu 🔄 Supabase Sync di sheet.
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// 1. KONFIGURASI DASAR
// ---------------------------------------------------------------------------
const TWS_SUPABASE_URL = 'https://yaeeoefrpqzoenrnotxn.supabase.co'; // [ISI_URL_PROJECT]
const TWS_SUPABASE_SERVICE_ROLE_KEY = '';                            // [ISI_SERVICE_ROLE_KEY] kosongkan, isi via Script Properties
const TWS_SUPABASE_TABLE = 'presensi8g_students';                    // [ISI_NAMA_TABEL]
const TWS_SHEET_NAME = 'Siswa';                                      // [ISI_NAMA_SHEET]
const TWS_PRIMARY_KEY = 'nomor_qr';                                  // [ISI_NAMA_KOLOM_ID] kolom acuan unik (Primary Key)
const TWS_COLUMNS = ['barcode', 'nama', 'kelas', 'no_ortu', 'active']; // [ISI_DAFTAR_KOLOM] kolom selain primary key
const TWS_ID_SHEET_COLUMN = 'Supabase ID';                           // kolom internal penanda id baris hasil tarik Supabase
const TWS_TIMEZONE = 'Asia/Jakarta';

function twsGetConfig_() {
  const props = PropertiesService.getScriptProperties();
  return {
    url: (props.getProperty('SUPABASE_URL') || TWS_SUPABASE_URL || '').replace(/\/+$/, ''),
    key: props.getProperty('SUPABASE_SECRET_KEY') || props.getProperty('SUPABASE_SERVICE_ROLE_KEY') || TWS_SUPABASE_SERVICE_ROLE_KEY,
    table: props.getProperty('SUPABASE_TABLE') || TWS_SUPABASE_TABLE,
    sheetName: props.getProperty('SHEET_NAME') || TWS_SHEET_NAME,
    primaryKey: props.getProperty('PRIMARY_KEY_COLUMN') || TWS_PRIMARY_KEY,
    columns: (props.getProperty('SYNC_COLUMNS') || '')
      .split(',')
      .map(function (s) { return s.trim(); })
      .filter(String),
    idColumn: props.getProperty('SUPABASE_ID_SHEET_COLUMN') || TWS_ID_SHEET_COLUMN,
    lockTokenKey: 'TWS_LOCK_TOKEN',
    lastSyncKey: 'TWS_LAST_SYNC_ISO'
  };
}

function twsGetColumns_(config) {
  const extra = config.columns.length ? config.columns : TWS_COLUMNS;
  return [config.primaryKey].concat(extra); // urutan kolom sheet = struktur tabel
}

function twsGetSheet_(config) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(config.sheetName);
  if (!sheet) {
    Logger.log('TWS: Sheet "' + config.sheetName + '" belum ada, dibuat otomatis.');
    sheet = ss.insertSheet(config.sheetName);
  }
  return sheet;
}

function twsEnsureHeader_(sheet, config) {
  const headers = twsGetColumns_(config).concat([config.idColumn]);
  const firstRow = sheet.getLastColumn() > 0
    ? sheet.getRange(1, 1, 1, Math.max(headers.length, sheet.getLastColumn())).getValues()[0]
    : [];
  let matches = firstRow.length >= headers.length;
  for (let i = 0; matches && i < headers.length; i++) {
    if (String(firstRow[i] || '') !== headers[i]) matches = false;
  }
  if (!matches) {
    Logger.log('TWS: Header sheet disamakan dengan struktur tabel: ' + headers.join(' | ') +
      ' (baris data lama dipertahankan bila kompatibel).');
    // Tulis header baru di baris 1 tanpa menghapus data yang ada.
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return headers;
}

// ---------------------------------------------------------------------------
// Helper REST (Supabase PostgREST) + penanganan error dasar via Logger.log
// ---------------------------------------------------------------------------
function twsRequest_(config, path, method, payload) {
  if (!config.url || !config.key) {
    throw new Error('SUPABASE_URL / SUPABASE_SECRET_KEY belum diisi di Script Properties.');
  }
  const options = {
    method: method,
    contentType: 'application/json',
    headers: {
      apikey: config.key,
      Authorization: 'Bearer ' + config.key,
      Prefer: 'return=representation'
    },
    muteHttpExceptions: true
  };
  if (payload) options.payload = JSON.stringify(payload);
  const res = UrlFetchApp.fetch(config.url + '/rest/v1/' + path, options);
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code < 200 || code >= 300) {
    Logger.log('TWS ERROR HTTP ' + code + ' ' + String(method).toUpperCase() + ' ' + path + ' -> ' + text);
    throw new Error('Supabase REST gagal (' + code + '): ' + text);
  }
  try { return text ? JSON.parse(text) : null; } catch (e) { return null; }
}

function twsFetchAllRows_(config) {
  const cols = twsGetColumns_(config);
  const path = config.table +
    '?select=' + encodeURIComponent(cols.join(',')) +
    '&order=' + encodeURIComponent(cols[0] + '.asc') +
    '&limit=5000';
  return twsRequest_(config, path, 'get', null) || [];
}

function twsNormalizeValue_(value) {
  if (value instanceof Date) return Utilities.formatDate(value, TWS_TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss");
  const s = String(value == null ? '' : value).trim();
  if (/^(true|false)$/i.test(s)) return s.toLowerCase() === 'true';
  if (s !== '' && /^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

function twsNotifyRealtime_() {
  try {
    if (typeof notifyRealtimeClassDataChanged === 'function') notifyRealtimeClassDataChanged();
  } catch (e) {
    Logger.log('TWS: broadcast realtime dilewati (' + e.message + ')');
  }
}

function twsAcquireLock_(config) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (e) {
    Logger.log('TWS: tidak memperoleh lock (proses sinkron lain sedang berjalan): ' + e.message);
    return null;
  }
  PropertiesService.getScriptProperties().setProperty(config.lockTokenKey, Utilities.getUuid());
  return { lock: lock };
}

function twsReleaseLock_(lockHandle) {
  try { PropertiesService.getScriptProperties().deleteProperty('TWS_LOCK_TOKEN'); } catch (e) {}
  if (lockHandle && lockHandle.lock) lockHandle.lock.releaseLock();
}

// ---------------------------------------------------------------------------
// 2. SUPABASE -> GOOGLE SHEETS (Tarik Data)
// ---------------------------------------------------------------------------
/**
 * Mengambil SEMUA data dari Supabase (GET) dan memperbarui isi Google Sheets
 * agar urutan & struktur kolom sesuai tabel.
 */
function syncSupabaseToSheets() {
  const config = twsGetConfig_();
  const handle = twsAcquireLock_(config);
  if (!handle) return { success: false, message: 'Sinkron lain sedang berjalan.' };
  try {
    const rows = twsFetchAllRows_(config);
    const cols = twsGetColumns_(config);
    const sheet = twsGetSheet_(config);
    const headers = twsEnsureHeader_(sheet, config);

    const values = rows.map(function (r) {
      const out = cols.map(function (c) { return r[c]; });
      out.push(String(r[config.primaryKey] == null ? '' : r[config.primaryKey])); // kolom "Supabase ID"
      return out;
    });

    // Bandingkan dulu agar tidak menulis sia-sia (mencegah loop onChange).
    const existing = sheet.getDataRange().getDisplayValues();
    const existingBody = existing.slice(1).map(function (row) { return row.join('\u0001'); }).join('\n');
    const newBody = values.map(function (row) { return row.join('\u0001'); }).join('\n');
    if (existingBody === newBody) {
      Logger.log('TWS: Data sheet sudah sama dengan Supabase (' + rows.length + ' baris), tidak ada penulisan.');
      return { success: true, message: 'Tidak ada perubahan.', rowCount: rows.length };
    }

    if (sheet.getLastRow() > 1) sheet.deleteRows(2, sheet.getLastRow() - 1);
    if (values.length > 0) {
      sheet.getRange(2, 1, values.length, headers.length).setValues(values);
    }
    PropertiesService.getScriptProperties().setProperty(config.lastSyncKey, new Date().toISOString());
    Logger.log('TWS: Supabase -> Sheets selesai. ' + values.length + ' baris ditulis ke "' + config.sheetName + '".');
    return { success: true, message: 'Berhasil menarik ' + values.length + ' baris.', rowCount: values.length };
  } catch (error) {
    Logger.log('TWS ERROR syncSupabaseToSheets: ' + error.message);
    return { success: false, message: error.message };
  } finally {
    twsReleaseLock_(handle);
  }
}

// ---------------------------------------------------------------------------
// 3. GOOGLE SHEETS -> SUPABASE (Edit via PATCH & Hapus via DELETE)
// ---------------------------------------------------------------------------
/**
 * Push isi sheet ke Supabase:
 *  - Baris yang nilainya berubah vs Supabase          -> PATCH (berdasarkan PK)
 *  - Baris baru (PK belum ada di Supabase)            -> POST (insert)
 *  - PK ada di Supabase tapi hilang dari sheet        -> DELETE barisnya di Supabase
 */
function syncSheetsToSupabase() {
  const config = twsGetConfig_();
  const handle = twsAcquireLock_(config);
  if (!handle) return { success: false, message: 'Sinkron lain sedang berjalan.' };
  try {
    const sheet = twsGetSheet_(config);
    const headers = twsEnsureHeader_(sheet, config);
    const colIndex = {};
    headers.forEach(function (h, i) { colIndex[h] = i; });
    const pkIdx = colIndex[config.primaryKey];
    const dbCols = twsGetColumns_(config);

    const values = sheet.getDataRange().getDisplayValues().slice(1);
    const remoteRows = twsFetchAllRows_(config);
    const remoteByKey = {};
    remoteRows.forEach(function (r) { remoteByKey[String(r[config.primaryKey])] = r; });

    let inserted = 0, updated = 0, deleted = 0, skipped = 0;
    const seenKeys = {};

    for (let i = 0; i < values.length; i++) {
      const row = values[i];
      const pk = String(row[pkIdx] || '').trim();
      if (!pk) { skipped++; continue; }
      seenKeys[pk] = true;

      const payload = {};
      dbCols.forEach(function (c) { payload[c] = twsNormalizeValue_(row[colIndex[c]]); });

      const remote = remoteByKey[pk];
      if (!remote) {
        twsRequest_(config, config.table, 'post', payload);
        inserted++;
        Logger.log('TWS: INSERT ' + config.primaryKey + '=' + pk);
        continue;
      }

      let changed = false;
      for (let c = 0; c < dbCols.length; c++) {
        const col = dbCols[c];
        const rv = remote[col] == null ? '' : String(remote[col]);
        const sv = String(row[colIndex[col]] == null ? '' : row[colIndex[col]]).trim();
        if (rv !== sv) { changed = true; break; }
      }
      if (!changed) continue;

      const filter = encodeURIComponent(config.primaryKey) + '=eq.' + encodeURIComponent(pk);
      twsRequest_(config, config.table + '?' + filter, 'patch', payload);
      updated++;
      Logger.log('TWS: PATCH ' + config.primaryKey + '=' + pk);
    }

    // Deteksi baris yang DIHAPUS (Delete Row) dari sheet -> DELETE di Supabase.
    for (let k = 0; k < remoteRows.length; k++) {
      const pk = String(remoteRows[k][config.primaryKey]);
      if (!seenKeys[pk]) {
        const filter = encodeURIComponent(config.primaryKey) + '=eq.' + encodeURIComponent(pk);
        twsRequest_(config, config.table + '?' + filter, 'delete', null);
        deleted++;
        Logger.log('TWS: DELETE ' + config.primaryKey + '=' + pk + ' (baris hilang dari sheet)');
      }
    }

    Logger.log('TWS: Sheets -> Supabase selesai. insert=' + inserted + ' update=' + updated +
      ' delete=' + deleted + ' skip=' + skipped);
    if (inserted + updated + deleted > 0) twsNotifyRealtime_();
    return { success: true, inserted: inserted, updated: updated, deleted: deleted, skipped: skipped };
  } catch (error) {
    Logger.log('TWS ERROR syncSheetsToSupabase: ' + error.message);
    return { success: false, message: error.message };
  } finally {
    twsReleaseLock_(handle);
  }
}

/**
 * Trigger utama: jalan setiap ada edit / hapus baris di Google Sheets.
 * MODE SUPABASE = SUMBER UTAMA: push sheet ke Supabase HANYA jika
 * Script Properties TWS_ALLOW_SHEET_PUSH=true (default: false).
 * Jika false, perubahan di sheet tidak dikirim ke Supabase; sheet justru
 * ditarik ulang dari Supabase sehingga data DB tidak pernah tertimpa.
 */
function onChange(e) {
  const config = twsGetConfig_();
  const props = PropertiesService.getScriptProperties();
  const editingToken = props.getProperty(config.lockTokenKey);
  if (editingToken) {
    Logger.log('TWS: onChange diabaikan (skrip sedang menulis sheet sendiri).');
    return;
  }
  const editedSheet = e && e.range ? e.range.getSheet().getName() : null;
  if (editedSheet && editedSheet !== config.sheetName) return; // hanya sheet target

  const allowPush = String(props.getProperty('TWS_ALLOW_SHEET_PUSH') || 'false').toLowerCase() === 'true';
  Logger.log('TWS: onChange terdeteksi (' + (e && e.editType ? e.editType : 'unknown') + ') pada ' +
    (editedSheet || '?') + '. Push ke Supabase: ' + (allowPush ? 'AKTIF' : 'NONAKTIF (Supabase = sumber utama)'));

  if (allowPush) {
    const pushed = syncSheetsToSupabase();
    if (pushed.success) syncSupabaseToSheets();
  } else {
    // Kembalikan sheet ke kondisi Supabase agar user melihat data master yang benar.
    syncSupabaseToSheets();
  }
}

/**
 * Fungsi utama untuk Time-driven trigger (misal tiap 1-5 menit).
 * MODE SUPABASE SEBAGAI SUMBER UTAMA (Source of Truth):
 *   arah default = PULL -> Supabase menimpa Sheets. Jadi kalau Anda merasa
 *   "Supabase tidak sinkron", jalankan fungsi ini (atau menu
 *   "Tarik Supabase → Sheets") — sheet akan disamakan dengan data Supabase.
 *
 * Push balik ke Supabase hanya terjadi lewat edit manual di sheet yang
 * terdeteksi onChange, ATAU bila Script Properties TWS_PUSH_TO_SUPABASE=true
 * pada jadwal ini (hati-hati: bisa menimpa perubahan terakhir di DB).
 */
function runTwoWaySync() {
  const props = PropertiesService.getScriptProperties();
  const pushEnabled = String(props.getProperty('TWS_PUSH_TO_SUPABASE') || 'false').toLowerCase() === 'true';
  Logger.log('TWS: terjadwal berjalan. Mode: SUPABASE = sumber utama (pull). push=' + pushEnabled);
  let pushResult = null;
  if (pushEnabled) pushResult = syncSheetsToSupabase();
  const pullResult = syncSupabaseToSheets();
  Logger.log('TWS: terjadwal selesai. push=' + JSON.stringify(pushResult) + ' pull=' + JSON.stringify(pullResult));
  return { push: pushResult, pull: pullResult };
}

/** Alias agar jelas arahnya: selalu tarik Supabase -> Sheets. Pasang ini sebagai time-driven trigger. */
function syncScheduled() {
  return runTwoWaySync();
}

// ---------------------------------------------------------------------------
// Pemasangan trigger & utilitas
// ---------------------------------------------------------------------------
/**
 * Hapus semua trigger milik proyek yang merujuk ke fungsi `fnName`,
 * dengan guard agar tidak pernah melempar
 * "TypeError: xxx.getFunctionName is not a function" (mis. jika ada
 * fungsi global bernama sama / objek non-Trigger ikut terenumerasi).
 */
function twsDeleteTriggersByName_(fnName) {
  var triggers = [];
  try {
    triggers = ScriptApp.getProjectTriggers() || [];
  } catch (err) {
    Logger.log('TWS: tidak bisa membaca daftar trigger: ' + err.message);
    return;
  }
  for (var i = 0; i < triggers.length; i++) {
    var trig = triggers[i];
    try {
      if (trig && typeof trig.getFunctionName === 'function' &&
          trig.getFunctionName() === fnName) {
        ScriptApp.deleteTrigger(trig);
        Logger.log('TWS: trigger lama "' + fnName + '" dihapus.');
      }
    } catch (inner) {
      Logger.log('TWS: lewati satu objek trigger tak valid saat bersih-bersih: ' + inner.message);
    }
  }
}

/** Jalankan sekali dari editor: memasang onChange + time-driven trigger. */
function setupTwoWaySyncTriggers() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    Logger.log('TWS ERROR: buka spreadsheet target terlebih dahulu sebelum menjalankan setup.');
    return;
  }

  twsDeleteTriggersByName_('onChange');
  twsDeleteTriggersByName_('runTwoWaySync');

  // Trigger onChange (edit/hapus baris di sheet).
  ScriptApp.newTrigger('onChange').forSpreadsheet(ss).onEdit().create();
  Logger.log('TWS: trigger onChange terpasang.');

  // Time-driven tiap 5 menit. Batas kuota Apps Script adalah "everyMinutes(1|5|10|30)" —
  // nilai lain (misal 2) akan dilempar exception, jadi fallback ke 5 lalu 10.
  var timeOk = false;
  [5, 10, 1].some(function (m) {
    try {
      ScriptApp.newTrigger('runTwoWaySync').timeBased().everyMinutes(m).create();
      Logger.log('TWS: time-driven trigger runTwoWaySync terpasang (tiap ' + m + ' menit).');
      timeOk = true;
      return true;
    } catch (err) {
      Logger.log('TWS: everyMinutes(' + m + ') ditolak (' + err.message + '), coba interval lain...');
      return false;
    }
  });
  if (!timeOk) {
    Logger.log('TWS PERINGATAN: time-driven trigger gagal dipasang (kemungkinan kuota trigger habis). ' +
      'Pasang manual: https://script.google.com > Triggers (ikon jam kiri) > Add Trigger > ' +
      'fungsi "runTwoWaySync", event "Time-driven based" > "Minutes-based" > "Every 5 minutes".');
  }

  Logger.log('TWS: setup selesai. Mode default: SUPABASE = sumber utama (pull-only).');
  SpreadsheetApp.getActiveSpreadsheet()
    .toast('Trigger siap. Supabase = sumber utama.', '🔄 Two-Way Sync', 5);
}

/** Jalankan sekali untuk membersihkan semua trigger TWS. */
function removeTwoWaySyncTriggers() {
  twsDeleteTriggersByName_('onChange');
  twsDeleteTriggersByName_('runTwoWaySync');
  Logger.log('TWS: trigger dihapus.');
}

/** Cek koneksi + konfigurasi dari menu/editor. */
function testSupabaseConnection() {
  const config = twsGetConfig_();
  try {
    const rows = twsFetchAllRows_(config);
    Logger.log('TWS OK: tabel ' + config.table + ' terbaca, ' + rows.length + ' baris. URL=' + config.url);
    SpreadsheetApp.getActiveSpreadsheet()
      .toast('Koneksi Supabase OK. ' + rows.length + ' baris terbaca dari ' + config.table + '.', 'Two-Way Sync', 5);
  } catch (error) {
    Logger.log('TWS TEST GAGAL: ' + error.message);
    SpreadsheetApp.getActiveSpreadsheet().toast('Gagal: ' + error.message, 'Two-Way Sync', 8);
  }
}

/** Menu tambahan di Google Sheets. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🔄 Supabase Sync')
    .addItem('Tarik Supabase → Sheets (Utama)', 'syncSupabaseToSheets')
    .addItem('Kirim Sheets → Supabase (Paksa)', 'syncSheetsToSupabase')
    .addItem('Sync Terjadwal (Pull) Sekarang', 'runTwoWaySync')
    .addItem('Tes Koneksi', 'testSupabaseConnection')
    .addItem('Pasang Trigger Otomatis', 'setupTwoWaySyncTriggers')
    .addSeparator()
    .addItem('Mode: Sheets Boleh Push ke Supabase', 'enableSheetPush_')
    .addItem('Mode: Supabase Saja yang Boleh Menimpa (Default)', 'disableSheetPush_')
    .addToUi();
}

/** Aktifkan dua arah penuh (sheet boleh PATCH/POST/DELETE ke Supabase). */
function enableSheetPush_() {
  PropertiesService.getScriptProperties().setProperty('TWS_ALLOW_SHEET_PUSH', 'true');
  Logger.log('TWS: TWS_ALLOW_SHEET_PUSH=true (two-way penuh aktif).');
  SpreadsheetApp.getActiveSpreadsheet().toast('Edit/hapus di sheet AKAN dikirim ke Supabase.', 'Mode Sync', 5);
}

/** Matikan push dari sheet — Supabase menjadi sumber utama, sheet hanya dicerminkan. */
function disableSheetPush_() {
  PropertiesService.getScriptProperties().setProperty('TWS_ALLOW_SHEET_PUSH', 'false');
  Logger.log('TWS: TWS_ALLOW_SHEET_PUSH=false (Supabase = source of truth).');
  SpreadsheetApp.getActiveSpreadsheet().toast('Supabase = sumber utama. Sheet hanya ditarik, tidak menimpa DB.', 'Mode Sync', 5);
}
