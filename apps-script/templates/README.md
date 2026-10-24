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

Menu **Presensi Daring** dapat digunakan oleh semua role yang berhasil login untuk membuat tautan sesi acak yang kedaluwarsa dalam 2 jam. Sesi hanya dapat ditutup oleh akun pembuatnya. Data siswa dan presensi daring menggunakan Google Sheets melalui Apps Script; fitur ini tidak membaca atau menulis tabel Supabase. Apps Script menyimpan hash token, bukan token tautan mentah. Siswa mengisi nama (harus cocok tepat dan unik) atau nomor QR/barcode, lalu memindai keberadaan wajah melalui kamera sebelum presensi disimpan. Pemindaian wajah hanya dilakukan di perangkat dan tidak memverifikasi identitas siswa atau mengirim gambar ke server.

Setelah memperbarui `PresensiDigital.gs`, deploy **New version** lewat **Deploy > Manage deployments > Edit > New version > Deploy** dan pastikan URL Web App di Pengaturan aplikasi mengarah ke deployment terbaru. Buat tautan sesi baru setelah deployment. Versi Apps Script lama dapat menolak nama siswa atau barcode dengan pesan bahwa nomor QR tidak terdaftar.

Tautan sesi saat ini hanya fondasi: halaman siswa memvalidasi masa aktif tautan, tetapi pencocokan wajah, pengumpulan tanggal lahir, pendaftaran wajah, dan pencatatan hadir tetap dinonaktifkan. Jangan menganggap tautan aktif sebagai bukti kehadiran. API Express di `server.js` menyediakan status dan endpoint biometrik yang menolak permintaan secara default; form pendaftaran di aplikasi juga dinonaktifkan. Kode ini tidak menyimpan atau mencocokkan wajah. Jangan aktifkan pengambilan data nyata sebelum layanan pencocokan, database terenkripsi, autentikasi, persetujuan yang sesuai, retensi/penghapusan, dan pengujian anti-penipuan siap serta ditinjau.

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
