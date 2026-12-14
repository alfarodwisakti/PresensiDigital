/*******************************************************************************
 * SUPABASE -> GOOGLE SHEETS  (ONE-WAY / REALTIME COPY)
 *******************************************************************************
 * Supabase (PostgreSQL) = DATABASE UTAMA. Google Sheets = SALINAN REALTIME.
 * Sheet diperbarui otomatis segera setelah ada perubahan data di Supabase
 * (INSERT / UPDATE / DELETE), TANPA menunggu jadwal.
 *
 * Cara kerja realtime:
 *   1. Di Supabase jalankan sekali fungsi SQL enable_realtime_for_table()
 *      (ada di supabase/migrations/..._realtime_copy_to_sheets.sql) untuk
 *      mengaktifkan Realtime Publication pada tabel sumber.
 *   2. Deploy skrip ini sebagai Web App (Deploy -> New deployment -> Web app,
 *      Execute as: Me, Who has access: Anyone).
 *   3. Salin URL Web App (/exec), tempel di Supabase -> Database -> Webhooks
 *      -> Create a new database webhook:
 *        Schema/table : public / presensi8g_students
 *        Events       : INSERT, UPDATE, DELETE
 *        Backoff      : 5 detik, retries 3
 *        HTTP header  : X-Webhook-Secret = <nilai Secret Anda>
 *        Extension    : supabase_vault (opsional, agar payload terenkripsi)
 *      Payload yang dikirim Supabase: { type, table, record, old_record, ... }
 *
 * Konfigurasi (Project Settings -> Script Properties):
 *   SUPABASE_URL          opsional, default sudah diisi di CONFIG di bawah
 *   SUPABASE_SECRET_KEY   WAJIB: Service Role Key (jangan di-commit!)
 *   WEBHOOK_SECRET        WAJIB: secret sama dengan header X-Webhook-Secret
 *
 * Fungsi utama:
 *   doPost(e)                     dipanggil webhook Supabase -> refresh sheet
 *                                 + debounce anti spam (lihat DEBOUNCE_SECONDS)
 *   syncSupabaseToSheets()        tarik semua baris -> tulis ke sheet
 *   setupSyncTriggers()           cadangan: pull berkala (tiap menit)
 *   removeSyncTriggers()          lepas semua trigger skrip ini
 *   testSupabaseConnection()      tes koneksi & jumlah baris
 *   onOpen()                      menu "🔄 Supabase Sync" di toolbar sheet
 *
 * Batasan Apps Script: eksekusi maksimal ~6 menit (konsumsi) / 30 menit wall
 * clock, jadi realtime di sini = webhook memicu refresh penuh (< 5 detik
 * setelah perubahan), BUKAN streaming WebSocket seperti di aplikasi web.
 * Penanganan error: setiap kegagalan dicatat via Logger.log dengan prefix "TWS:".
 *******************************************************************************/

const CONFIG = {
  // URL project Supabase (sama dengan yang dipakai aplikasi web / .env)
  supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
  // Nama tabel sumber di Supabase
  tableName: 'presensi8g_students',
  // Urutan kolom sesuai struktur tabel (kolom pertama = Primary Key)
  columns: ['nomor_qr', 'barcode', 'nama', 'kelas', 'no_ortu', 'active'],
  primaryKey: 'nomor_qr',
  // Nama tab/sheet tujuan di Google Sheets
  sheetName: 'Siswa',
  // Debounce: abaikan webhook kedua dst. dalam rentang ini (detik), agar
  // perubahan massal (import) tidak memicu refresh berulang & kena kuota.
  debounceSeconds: 10,
};

/** Ambil Service Role Key dari Script Properties (tidak disimpan di kode). */
function twsGetKey_() {
  const key = PropertiesService.getScriptProperties().getProperty('SUPABASE_SECRET_KEY');
  if (!key) {
    throw new Error(
      'SUPABASE_SECRET_KEY belum diatur. Buka Apps Script -> Project Settings ' +
      '-> Script Properties, tambahkan SUPABASE_SECRET_KEY = <Service Role Key>.'
    );
  }
  return key;
}

function twsBaseUrl_() {
  const url = PropertiesService.getScriptProperties().getProperty('SUPABASE_URL') || CONFIG.supabaseUrl;
  if (!/^https:\/\/.+\.supabase\.(co|in)$/i.test(url)) {
    throw new Error('SUPABASE_URL tidak valid: ' + url);
  }
  return url.replace(/\/+$/, '');
}

/**
 * GET semua baris dari Supabase.
 * Dipagination agar aman untuk tabel besar (>1000 baris).
 */
function twsFetchAllRows_() {
  const base = twsBaseUrl_();
  const key = twsGetKey_();
  const PAGE = 1000;
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const url = base + '/rest/v1/' + CONFIG.tableName +
      '?select=' + encodeURIComponent(CONFIG.columns.join(',')) +
      '&order=' + encodeURIComponent(CONFIG.primaryKey) + '.asc&offset=' + from + '&limit=' + PAGE;
    const res = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: { apikey: key, Authorization: 'Bearer ' + key, Accept: 'application/json' },
      muteHttpExceptions: true,
    });
    const code = res.getResponseCode();
    if (code < 200 || code >= 300) {
      throw new Error('HTTP ' + code + ' dari Supabase: ' + res.getContentText().slice(0, 300));
    }
    const batch = JSON.parse(res.getContentText() || '[]');
    rows.push.apply(rows, batch);
    if (batch.length < PAGE) break;
  }
  return rows;
}

/** Normalisasi nilai sel (boolean -> ya/tidak, null -> kosong). */
function twsCell_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'ya' : 'tidak';
  return v;
}

/**
 * FITUR UTAMA: Tarik SEMUA data dari Supabase dan timpa isi Google Sheets.
 * Sheet selalu mencerminkan kondisi terkini database (urutan kolom = CONFIG.columns).
 */
function syncSupabaseToSheets() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
  } catch (e) {
    Logger.log('TWS: skip, lock sedang dipakai (' + e.message + ')');
    return null;
  }
  try {
    const rows = twsFetchAllRows_();
    Logger.log('TWS: diambil ' + rows.length + ' baris dari Supabase.' + CONFIG.tableName);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(CONFIG.sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.sheetName);
      Logger.log('TWS: sheet "' + CONFIG.sheetName + '" dibuat otomatis.');
    }

    // Bangun grid: header + data, urutan kolom mengikuti struktur tabel
    const grid = [CONFIG.columns.slice()];
    for (const r of rows) {
      grid.push(CONFIG.columns.map((c) => twsCell_(r[c])));
    }

    // Bersihkan area lama lalu tulis sekaligus (cepat & atomik secara visual)
    const lastRow = sheet.getMaxRows();
    const lastCol = sheet.getMaxColumns();
    sheet.clearContents();
    if (grid.length > lastRow || grid[0].length > lastCol) {
      // pastikan cukup baris/kolom
      if (grid.length > lastRow) sheet.insertRowsAfter(lastRow, grid.length - lastRow);
      if (grid[0].length > lastCol) sheet.insertColumnsAfter(lastCol, grid[0].length - lastCol);
    }
    sheet.getRange(1, 1, grid.length, grid[0].length).setValues(grid);

    // Format header
    sheet.getRange(1, 1, 1, CONFIG.columns.length)
      .setFontWeight('bold')
      .setBackground('#1a73e8')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);

    Logger.log('TWS: OK — sheet "' + CONFIG.sheetName + '" diperbarui (' + (grid.length - 1) + ' data).');
    return rows.length;
  } catch (error) {
    Logger.log('TWS ERROR syncSupabaseToSheets: ' + error.message);
    throw error;
  } finally {
    lock.releaseLock();
  }
}

/** Jalankan manual dari menu. */
function runSyncNow_() {
  const n = syncSupabaseToSheets();
  SpreadsheetApp.getActiveSpreadsheet()
    .toast(n === null ? 'Sinkronisasi dilewati (lock).' : n + ' baris disalin dari Supabase.',
           'Supabase → Sheets', 5);
}

/** Tes koneksi: tampilkan jumlah baris di log. */
function testSupabaseConnection() {
  try {
    const rows = twsFetchAllRows_();
    Logger.log('TWS: koneksi OK. Tabel ' + CONFIG.tableName + ' berisi ' + rows.length + ' baris.');
    return rows.length;
  } catch (e) {
    Logger.log('TWS ERROR testSupabaseConnection: ' + e.message);
    throw e;
  }
}

/*******************************************************************************
 * REALTIME: WEBHOOK DARI SUPABASE (doPost)
 *******************************************************************************
 * Supabase Database Webhooks mengirim POST ke URL Web App setiap ada
 * INSERT/UPDATE/DELETE pada tabel sumber. Kita validasi secret, debounce,
 * lalu tarik ulang seluruh tabel & timpa sheet (salinan selalu identik DB).
 * Jika memakai extension supabase_vault, payload datang sebagai {name, iv,
 * ciphertext} — didekripsi via Vault decrypt REST endpoint.
 ******************************************************************************/
function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();

    // 1) Validasi secret (header X-Webhook-Secret dari konfigurasi webhook)
    const expectedSecret = props.getProperty('WEBHOOK_SECRET');
    const gotSecret = (e && e.parameter && e.parameter.secret) ||
      (e && e.headers && (e.headers['X-Webhook-Secret'] || e.headers['x-webhook-secret'])) || '';
    if (!expectedSecret) {
      Logger.log('TWS: WEBHOOK_SECRET belum diisi di Script Properties — permintaan ditolak.');
      return twsJson_({ ok: false, error: 'WEBHOOK_SECRET belum dikonfigurasi' });
    }
    if (String(gotSecret) !== String(expectedSecret)) {
      Logger.log('TWS: secret webhook tidak cocok — permintaan ditolak.');
      return twsJson_({ ok: false, error: 'invalid secret' });
    }

    // 2) Parse payload (vault-encrypted atau plain JSON)
    let payload = {};
    try { payload = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (_) {}
    if (payload && payload.ciphertext && payload.iv && payload.name) {
      payload = twsDecryptVault_(payload);
    }
    if (payload && payload.table && payload.table !== CONFIG.tableName) {
      Logger.log('TWS: webhook untuk tabel "' + payload.table + '" diabaikan (bukan ' + CONFIG.tableName + ').');
      return twsJson_({ ok: true, skipped: 'other table' });
    }

    // 3) Debounce anti-spam saat perubahan massal
    const cache = CacheService.getScriptCache();
    if (cache.get('tws_last_webhook')) {
      Logger.log('TWS: webhook dalam jendela debounce — refresh dilewati (sheet baru saja disegarkan).');
      return twsJson_({ ok: true, skipped: 'debounced' });
    }
    cache.put('tws_last_webhook', '1', CONFIG.debounceSeconds);

    // 4) Refresh penuh salinan
    const n = syncSupabaseToSheets();
    Logger.log('TWS: realtime OK — event ' + (payload.type || '?') + ', sheet disegarkan (' + n + ' baris).');
    return twsJson_({ ok: true, rows: n, event: payload.type || null });
  } catch (err) {
    Logger.log('TWS ERROR doPost: ' + err.message);
    return twsJson_({ ok: false, error: String(err.message) });
  }
}

/** Balasan JSON standar untuk webhook. */
function twsJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Dekripsi payload vault (extension supabase_vault) via REST /rpc/decrypt. */
function twsDecryptVault_(payload) {
  try {
    const base = twsBaseUrl_();
    const key = twsGetKey_();
    const res = UrlFetchApp.fetch(base + '/rest/v1/rpc/decrypt', {
      method: 'post',
      contentType: 'application/json',
      headers: { apikey: key, Authorization: 'Bearer ' + key },
      payload: JSON.stringify({ name: payload.name, iv: payload.iv, ciphertext: payload.ciphertext }),
      muteHttpExceptions: true,
    });
    if (res.getResponseCode() !== 200) {
      throw new Error('HTTP ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
    }
    return JSON.parse(res.getContentText());
  } catch (e) {
    Logger.log('TWS ERROR dekripsi vault: ' + e.message + ' — tetap refresh sebagai langkah aman.');
    return {}; // tetap refresh penuh meski payload tak terbaca (aman karena one-way)
  }
}

/*******************************************************************************
 * TRIGGER CADANGAN (time-driven — pelengkap webhook, bukan satu-satunya jalur)
 *******************************************************************************
 * Webhook adalah jalur realtime utama. Trigger tiap menit di bawah hanyalah
 * jaring pengaman bila webhook gagal (mis. Apps Script pernah down).
 * Cara pasang otomatis: jalankan setupSyncTriggers() SEKALI, izinkan permission.
 * Alternatif manual: Apps Script -> Triggers (+) -> syncSupabaseToSheets |
 *   Time-driven | minute timer | every minute.
 ******************************************************************************/
function setupSyncTriggers() {
  twsDeleteTriggers_('syncSupabaseToSheets');
  let created = false;
  try {
    ScriptApp.newTrigger('syncSupabaseToSheets').timeBased().everyMinutes(1).create();
    created = true;
    Logger.log('TWS: trigger cadangan dibuat (tiap 1 menit).');
  } catch (e) {
    Logger.log('TWS: quota trigger menit penuh (' + e.message + '), fallback tiap jam...');
  }
  if (!created) {
    ScriptApp.newTrigger('syncSupabaseToSheets').timeBased().everyHours(1).create();
    Logger.log('TWS: trigger cadangan dibuat (tiap 1 jam).');
  }
}

/** Hapus semua trigger milik fungsi tertentu (aman terhadap objek non-Trigger). */
function twsDeleteTriggers_(fnName) {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    try {
      if (typeof t.getFunctionName === 'function' && t.getFunctionName() === fnName) {
        ScriptApp.deleteTrigger(t);
      }
    } catch (e) {
      Logger.log('TWS: gagal menghapus satu trigger: ' + e.message);
    }
  });
}

function removeSyncTriggers() {
  twsDeleteTriggers_('syncSupabaseToSheets');
  Logger.log('TWS: semua trigger syncSupabaseToSheets dihapus.');
}

/*******************************************************************************
 * MENU
 ******************************************************************************/
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🔄 Supabase Sync')
    .addItem('Tarik Data dari Supabase Sekarang', 'runSyncNow_')
    .addItem('Tes Koneksi Supabase', 'testSupabaseConnection')
    .addItem('Pasang Trigger Cadangan (1 menit)', 'setupSyncTriggers')
    .addItem('Hapus Trigger Otomatis', 'removeSyncTriggers')
    .addToUi();
}
