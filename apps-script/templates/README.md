# Template sheet untuk Google Sheets

Buat 3 sheet dengan nama persis berikut:

1. Admin
2. Siswa
3. Presensi

Catatan: untuk login pengunjung, tidak diperlukan sheet terpisah. Pengunjung cukup login dengan email Google yang valid.

## Admin.csv
username,password,nama,role
admin,admin123,Admin Utama,Admin

## Siswa.csv
nomorQr,barcode,nama,kelas
2408001,2408001,AFIFAH SYAHIRA FITRI,8.G
2408002,2408002,AFIQAH KHAIRUNNISA RIZALOV,8.G
2408003,2408003,ALFARIS ADRIAN AKBAR,8.G

Kolom `Face Descriptor` dibuat otomatis saat data wajah siswa pertama kali disimpan. Jika kolom belum muncul setelah perekaman, pastikan Web App memakai deployment terbaru dan URL `/exec` deployment itu sudah disimpan di Pengaturan aplikasi.

## Presensi.csv
tanggal,jam,nomorQr,nama,kelas,status,metode,keterangan
2026-09-18,06:45:12,2408001,AFIFAH SYAHIRA FITRI,8.G,Hadir,Scan,
2026-09-18,06:50:35,2408002,AFIQAH KHAIRUNNISA RIZALOV,8.G,Terlambat,Scan,Terlambat masuk

Setelah sheet dibuat, ganti nilai `SPREADSHEET_ID` di [apps-script/PresensiDigital.gs](../PresensiDigital.gs) dengan ID spreadsheet Anda lalu deploy ulang Web App. Di editor Apps Script, jalankan fungsi `setupAutomaticAlpa` satu kali dan izinkan pemicu untuk membuat catatan Alpa harian otomatis.

Sheet `Presensi Mapel` akan dibuat otomatis ketika konfirmasi presensi per mata pelajaran pertama kali berhasil. Jangan ubah nama atau header kolom sheet tersebut setelah dibuat. Setelah memperbarui kode Apps Script, buka **Deploy > Manage deployments**, edit deployment Web App, pilih **New version**, lalu deploy agar aksi konfirmasi tersedia di aplikasi.

Presensi harian hanya memiliki satu catatan per siswa. Status **Hadir** yang dicatat setelah pukul 08.00 otomatis menjadi **Terlambat**. Setelah pukul 14.15 WIB pada Senin–Jumat, siswa yang belum tercatat akan diberi status **Alpa** otomatis. Jika siswa tersebut hadir kemudian, scan akan memperbarui catatan Alpa otomatis menjadi **Terlambat**. Pemicu Apps Script berjalan sekitar pukul 14.16–14.46; saat dashboard memuat rekap setelah pukul 14.15, penandaan Alpa juga langsung dijalankan. Untuk libur mendadak, admin dapat mengelola tanggal di menu **Aturan Kehadiran > Libur Manual**. Jika Alpa otomatis sudah terlanjur dibuat untuk tanggal itu, penyimpanan tanggal libur akan menghapus catatan Alpa otomatis tersebut.

## Presensi Daring

Menu **Presensi Daring** dapat digunakan Admin atau Guru untuk membuat tautan sesi acak yang kedaluwarsa dalam 2 jam. Hanya akun pembuat sesi yang dapat menutupnya. Data siswa dan presensi daring menggunakan Google Sheets melalui Apps Script; fitur ini tidak membaca atau menulis tabel Supabase. Apps Script menyimpan hash token sesi, bukan token tautan mentah. Siswa memasukkan QR/barcode lalu kamera memakai landmark Face Mesh MediaPipe untuk menormalkan posisi dan kemiringan mata sebelum membuat tiga descriptor 128 angka. Descriptor hasil scan dikirim ke Apps Script; server memuat descriptor siswa dari kolom `Face Descriptor`, menghitung jarak Euclidean, dan otomatis mencatat presensi jika jarak tidak lebih dari `ONLINE_FACE_MATCH_THRESHOLD` (default awal 0.6). Foto tidak dikirim. Setelah perubahan alignment, rekam ulang descriptor seluruh siswa agar pendaftaran dan pemindaian memakai metode yang sama. Ambang ini belum dikalibrasi untuk kamera, kondisi cahaya, dan populasi siswa proyek ini; uji false accept/reject sebelum mengandalkannya.

Setelah memperbarui `PresensiDigital.gs`, deploy **New version** lewat **Deploy > Manage deployments > Edit > New version > Deploy** dan pastikan URL Web App di Pengaturan aplikasi mengarah ke deployment terbaru. Buat tautan sesi baru setelah deployment. Pastikan siswa sudah memiliki descriptor valid di kolom `Face Descriptor`; tanpa itu, server menolak presensi.

Pencocokan descriptor bukan liveness. Descriptor dikirim oleh browser publik yang juga menjalankan model, sehingga request atau descriptor dapat dipalsukan; sistem ini tidak dapat menjamin siswa hadir secara langsung atau mencegah foto/video. Jangan perlakukan hasil ini sebagai verifikasi anti-kecurangan. API Express di `server.js` menyediakan status dan endpoint biometrik yang menolak permintaan secara default; jangan aktifkan pengambilan data biometrik produksi melalui API tersebut tanpa implementasi, kontrol akses, persetujuan, retensi/penghapusan, dan peninjauan yang sesuai.

Untuk menjalankan API dan aplikasi hasil build pada satu layanan Node seperti Azure App Service, jalankan `npm run build` lalu `npm start`. Endpoint pemeriksaan tersedia di `/api/healthz`; `/api/biometrics/status` hanya melaporkan apakah konfigurasi dasar tersedia, bukan menyatakan pencocokan siap. Endpoint biometrik tetap nonaktif dan membalas HTTP 503 sampai implementasi produksi selesai. Deployment Vercel statis tidak menjalankan `server.js`.

Sebelum implementasi produksi, pengelola Azure harus menyediakan Azure App Service dan database PostgreSQL privat, menetapkan `BIOMETRICS_DATABASE_URL`, `BIOMETRICS_ENCRYPTION_KEY`, `FACE_LIVENESS_PROVIDER_URL`, dan `FACE_LIVENESS_PROVIDER_API_KEY` sebagai Application settings/rahasia di Azure (bukan di frontend atau repository), lalu memilih dan meninjau layanan face matching/liveness. Contoh nama konfigurasi ada di `.env.example`; jangan isi file contoh itu dengan rahasia. Mengisi pengaturan ini saja tidak mengaktifkan endpoint. Pengambilan dan pencocokan wajah tetap harus dinonaktifkan sampai implementasi, uji keamanan, uji anti-spoofing, kontrol akses, retensi/penghapusan, dan alur persetujuan sekolah selesai ditinjau.

## Supabase Realtime

Kartu jumlah siswa, persentase hadir, dan status **LIVE** pada halaman login memakai data Google Sheets yang sebenarnya. Perubahan data dikirim ke browser melalui Supabase Realtime Broadcast; tidak ada polling berkala.

1. Di Supabase, siapkan URL proyek dan **Secret key** (`sb_secret_...`). Jangan pernah menaruh Secret key di file `.env` frontend atau kode browser.
2. Di Apps Script, buka **Project Settings > Script Properties** dan tambahkan:
   - `SUPABASE_URL`: URL proyek, misalnya `https://<project-ref>.supabase.co`
   - `SUPABASE_SECRET_KEY`: Secret key Supabase
3. Pastikan konfigurasi frontend `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` mengarah ke proyek Supabase yang sama.
4. Setelah memperbarui `PresensiDigital.gs`, deploy versi baru lewat **Deploy > Manage deployments > Edit > New version > Deploy**.
5. Setelah deploy, jalankan ulang `setupAutomaticAlpa` satu kali dari editor Apps Script dan setujui izin. Fungsi ini juga memasang pemicu edit spreadsheet agar perubahan manual di sheet Siswa/Presensi ikut disiarkan.

Tanpa konfigurasi frontend, Script Properties, atau koneksi Realtime, kartu menampilkan `SETUP`/`OFF`, bukan mengklaim data sedang live.

## Sinkronisasi Dua Arah Supabase ↔ Google Sheets (`SupabaseTwoWaySync.gs`)

File [apps-script/SupabaseTwoWaySync.gs](../SupabaseTwoWaySync.gs) menyediakan sync antara tabel PostgreSQL di Supabase (REST API/PostgREST) dan Google Sheets. Default-nya disesuaikan proyek ini: tabel `presensi8g_students`, sheet `Siswa`, primary key `nomor_qr`, kolom `barcode,nama,kelas,no_ortu,active`.

### ⚠️ Mode Default: SUPABASE = SUMBER UTAMA (Source of Truth)

Secara default skrip berjalan **satu arah: Supabase → Sheets**. Data master selalu di Supabase (diisi dari web/app presensi); Google Sheets hanya cerminan yang otomatis disegarkan. Edit/hapus di sheet TIDAK dikirim ke Supabase kecuali Anda mengaktifkannya lewat Script Properties:

- `TWS_ALLOW_SHEET_PUSH=true` → onChange akan mengirim `PATCH`/`POST`/`DELETE` ke Supabase (two-way penuh). Bisa juga ditoggle dari menu **🔄 Supabase Sync > Mode: Sheets Boleh Push ke Supabase** / **Mode: Supabase Saja yang Boleh Menimpa (Default)**.
- `TWS_PUSH_TO_SUPABASE=true` → time-driven `runTwoWaySync` juga melakukan push (default hanya pull).

Kalau "Supabase tidak sinkron" (perubahan di web tidak muncul di Sheets), penyebabnya biasanya trigger belum terpasang atau permission belum diberi — ikuti langkah 4 di bawah, lalu jalankan `syncSupabaseToSheets()` manual sekali untuk memastikan.

### Pemasangan

1. Buka spreadsheet Presensi → **Extensions > Apps Script**, buat file baru `SupabaseTwoWaySync.gs`, tempel seluruh isinya, simpan.
2. **Project Settings > Script Properties**, tambahkan:
   - `SUPABASE_URL` = `https://yaeeoefrpqzoenrnotxn.supabase.co` (URL project Anda)
   - `SUPABASE_SECRET_KEY` = Service Role Key / Secret Key (`sb_secret_...` atau JWT lama). Jangan pernah menulis kunci ini langsung ke kode yang di-commit.
   - Opsional untuk mengganti target tanpa edit kode: `SUPABASE_TABLE`, `SHEET_NAME`, `PRIMARY_KEY_COLUMN`, `SYNC_COLUMNS`.
3. Jalankan `testSupabaseConnection()` satu kali dan izinkan permission (UrlFetchApp + Spreadsheet). Cek hasil di **Execution log / Logger.log**.
4. Pasang trigger otomatis, pilih salah satu (atau keduanya):
   - **Otomatis via fungsi**: jalankan `setupTwoWaySyncTriggers()` sekali — memasang trigger `onChange` (onEdit) dan time-driven `runTwoWaySync` tiap 5 menit.
   - **Manual via menu**: **Triggers (⏰ kiri editor) > Add Trigger** → fungsi `onChange`, event source `From spreadsheets`, type `On edit` (deteksi edit & Delete Row); dan/atau fungsi `runTwoWaySync`, time-based interval min. 5 menit.
   - ⚠️ **Penting saat update kode**: setiap kali mengganti isi file skrip, **hapus dulu file/deployment lama di editor lalu tempel ulang seluruh kode terbaru**, baru jalankan `setupTwoWaySyncTriggers()`. Error lama seperti `TypeError: t.getFunctionName is not a function` muncul jika kode setup versi lama masih tersimpan sebagian di proyek; versi sekarang sudah memakai guard `twsDeleteTriggersByName_()` sehingga tidak lagi terjadi. Jika masih ada trigger sisa dari percobaan lama, buka halaman **Triggers** dan hapus manual sebelum menjalankan setup ulang.
5. Setelah itu setiap edit sel dikirim sebagai `PATCH` (filter PK), baris baru sebagai `POST`, dan baris yang dihapus dari sheet terdeteksi dengan membandingkan ID sheet vs Supabase lalu di-`DELETE` di Supabase. Perubahan juga disiarkan ke dashboard lewat `notifyRealtimeClassDataChanged()` (Realtime Broadcast) yang sudah ada di `PresensiDigital.gs`.
6. Menu **🔄 Supabase Sync** muncul di Sheets setelah reload (dari `onOpen`) untuk jalan manual. Untuk melepas: jalankan `removeTwoWaySyncTriggers()`.

Catatan error dasar dicatat dengan `Logger.log` (prefix `TWS:`), termasuk status HTTP non-2xx dari Supabase; `LockService` + token `TWS_LOCK_TOKEN` mencegah loop onChange akibat penulisan balik skrip sendiri.
