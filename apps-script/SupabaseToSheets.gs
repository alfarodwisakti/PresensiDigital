/*******************************************************************************
 * SUPABASE -> GOOGLE SHEETS  (ONE-WAY / COPY ONLY)
 *******************************************************************************
 * Sesuai permintaan: TIDAK ADA sinkronisasi dua arah.
 *   - Supabase (PostgreSQL) = DATABASE UTAMA. Semua edit/hapus dilakukan lewat
 *     aplikasi web, bukan dari spreadsheet.
 *   - Google Sheets = SALINAN (baca-saja) dari tabel Supabase.
 *   - Skrip ini hanya menarik data (GET) dan menimpa isi sheet. Tidak pernah
 *     mengirim PATCH/POST/DELETE ke Supabase.
 *
 * Konfigurasi (Project Settings -> Script Properties):
 *   SUPABASE_URL          opsional, default sudah diisi di CONFIG di bawah
 *   SUPABASE_SECRET_KEY   WAJIB: Service Role Key (jangan di-commit!)
 *
 * Fungsi utama:
 *   syncSupabaseToSheets()        tarik semua baris -> tulis ke sheet
 *   setupSyncTriggers()           pasang time-driven trigger (misal tiap jam)
 *   removeSyncTriggers()          lepas semua trigger skrip ini
 *   testSupabaseConnection()      tes koneksi & jumlah baris
 *   onOpen()                      menu "🔄 Supabase Sync" di toolbar sheet
 *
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
 * TRIGGER (time-driven saja — tidak ada onChange karena sheet read-only)
 *******************************************************************************
 * Cara pasang otomatis: jalankan setupSyncTriggers() SEKALI, izinkan permission.
 * Cara pasang manual: Apps Script -> Triggers (+) ->
 *   fungsi: syncSupabaseToSheets | event: Time-driven |
 *   hour timer | interval: every hour (atau sesuai kebutuhan).
 ******************************************************************************/
function setupSyncTriggers() {
  twsDeleteTriggers_('syncSupabaseToSheets');
  ScriptApp.newTrigger('syncSupabaseToSheets')
    .timeBased()
    .everyHours(1)
    .create();
  Logger.log('TWS: trigger time-driven dibuat (tiap 1 jam: syncSupabaseToSheets).');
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
    .addItem('Pasang Trigger Otomatis (1 jam)', 'setupSyncTriggers')
    .addItem('Hapus Trigger Otomatis', 'removeSyncTriggers')
    .addToUi();
}
