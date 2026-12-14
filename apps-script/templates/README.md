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

## Salinan Google Sheets dari Supabase (`SupabaseToSheets.gs`)

File [apps-script/SupabaseToSheets.gs](../SupabaseToSheets.gs) menyediakan penyalinan **satu arah REALTIME: Supabase → Google Sheets**. Sesuai keputusan proyek: **Supabase (PostgreSQL) adalah database utama** — semua tambah/edit/hapus data siswa dilakukan lewat aplikasi web. Google Sheets hanyalah **salinan baca-saja** yang disegarkan otomatis **dalam hitungan detik** setiap ada perubahan di Supabase, melalui Database Webhooks yang memanggil `doPost()` skrip. Skrip **tidak pernah** mengirim `PATCH`/`POST`/`DELETE` ke Supabase. Trigger `onChange` dan seluruh logika push two-way sudah dihapus dari skrip lama `SupabaseTwoWaySync.gs` (file tersebut tidak dipakai lagi — hapus juga dari editor Apps Script Anda jika masih ada, beserta trigger `onChange`/`runTwoWaySync` lama di halaman Triggers).

Default disesuaikan proyek ini: tabel `presensi8g_students`, sheet `Siswa`, urutan kolom `nomor_qr, barcode, nama, kelas, no_ortu, active`.

### Pemasangan (realtime via webhook)

1. Buka spreadsheet Presensi → **Extensions > Apps Script**, buat file baru `SupabaseToSheets.gs`, tempel seluruh isinya, simpan. Hapus file `SupabaseTwoWaySync.gs` lama dari editor, lalu buka halaman **Triggers (⏰)** dan hapus semua trigger lama (`onChange`, `runTwoWaySync`, dsb.) agar tidak menimpa data Supabase dari sheet.
2. **Project Settings > Script Properties**, tambahkan:
   - `SUPABASE_URL` = `https://yaeeoefrpqzoenrnotxn.supabase.co` (URL project Anda)
   - `SUPABASE_SECRET_KEY` = Service Role Key (`sb_secret_...` atau JWT lama). Jangan pernah menulis kunci ini langsung ke kode yang di-commit.
   - `WEBHOOK_SECRET` = string acak bebas (mis. hasil `openssl rand -hex 16`) — akan dipakai sebagai header rahasia webhook.
3. Aktifkan Realtime pada tabel: jalankan sekali SQL dari [supabase/migrations/20261214000000_realtime_copy_to_sheets.sql](../../supabase/migrations/20261214000000_realtime_copy_to_sheets.sql) di **SQL Editor** Supabase (fungsi `enable_realtime_for_table('public.presensi8g_students')`). Atau lebih mudah: **Database > Replication > supabase_realtime publication > tambahkan tabel `presensi8g_students`**.
4. Jalankan `testSupabaseConnection()` satu kali, izinkan permission (UrlFetchApp + Spreadsheet), cek jumlah baris di Execution log.
5. Jalankan `syncSupabaseToSheets()` manual sekali — sheet `Siswa` akan dibuat/ditimpa dengan salinan penuh data Supabase (header dibold, baris pertama beku).
6. **Deploy > New deployment > Web app**: Execute as **Me**, Who has access **Anyone**. Salin URL yang berakhiran `/exec`.
7. Di Supabase: **Database > Webhooks > Create a new database webhook** — schema `public`, tabel `presensi8g_students`, event INSERT + UPDATE + DELETE, method POST, URL = URL Web App dari langkah 6, HTTP header `X-Webhook-Secret` = nilai `WEBHOOK_SECRET`, backoff 5 detik. Simpan & tes dengan tombol "Send test request" — sheet harus ter-refresh dalam beberapa detik (cek Execution log Apps Script, entri `TWS: realtime OK`).
8. (Opsional, jaring pengaman) jalankan `setupSyncTriggers()` sekali → pull berkala tiap 1 menit bila webhook gagal. Untuk melepas: `removeSyncTriggers()`.
9. Menu **🔄 Supabase Sync** muncul di toolbar Sheets setelah reload (dari `onOpen`) untuk menarik data kapan pun.

### Catatan

- Karena sheet hanya cerminan, edit apa pun di sheet akan **tertimpa** pada penyegaran berikutnya. Jika ingin membatasi user mengedit salinan, proteksi range via **Data > Protect sheets and ranges**.
- "Realtime" di Apps Script berarti **event-driven refresh** (webhook memicu penarikan penuh < 5 detik setelah perubahan), bukan streaming WebSocket; ada jeda beberapa detik dan kuota trigger/UrlFetch harian Apps Script tetap berlaku. Perubahan massal (import) didebounce 10 detik (`CONFIG.debounceSeconds`) agar tidak boros kuota.
- ⚠️ Jangan menjalankan Edge Function `sync-spreadsheet` (arah Sheets → Supabase) untuk tabel yang sama bersamaan dengan skrip ini, karena bisa menulis balik data lama ke database.
- Penanganan error dicatat dengan `Logger.log` (prefix `TWS:`), termasuk status HTTP non-2xx dari Supabase dan secret webhook yang salah; `LockService` mencegah dua penarikan berjalan bersamaan.
