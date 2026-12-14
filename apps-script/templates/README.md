# Salinan Google Sheets

Supabase PostgreSQL adalah database utama. Google Sheets hanya menerima salinan
satu arah; aplikasi tidak membaca atau menulis Sheet. Data siswa lama di Sheet
tidak diimpor ke Supabase.

## Tab salinan

Buat/siapkan tab berikut pada Spreadsheet:

- `Siswa`
- `Presensi`
- `Presensi Mapel`
- `Jadwal Mengajar`
- `Hari Libur`

Tab `Admin` tidak dipakai. Akun dan role petugas dikelola di Supabase
Authentication dan `presensi8g_staff_roles`. Descriptor wajah, token sesi
daring, dan data autentikasi tidak disalin ke Spreadsheet.

Untuk mengisi snapshot awal, ekspor tabel terkait dari Supabase ke tab yang
sesuai. Jangan mengimpor data dari Sheet ke Supabase. Setelah webhook aktif,
perubahan berikutnya akan disalin otomatis.

## Siapkan Apps Script sebagai penerima

1. Pastikan `SPREADSHEET_ID` pada `apps-script/PresensiDigital.gs` menunjuk ke
   Spreadsheet salinan.
2. Deploy kode sebagai Web App (**Execute as: Me**, akses: **Anyone**) dan
   simpan URL `/exec`.
3. Tambahkan `SUPABASE_SYNC_SECRET` pada **Project Settings > Script Properties**.
   Gunakan secret acak minimal 32 karakter.
4. Jangan deploy `SupabaseToSheets.gs` atau script lain yang mendefinisikan
   `doPost` ke proyek Apps Script yang sama.
5. Setelah deploy, jalankan `setupAutomaticAlpa()` satu kali agar pemicu Alpa
   dan edit-Spreadsheet lama dihapus. Alpa otomatis kini dibuat melalui
   Supabase. Hapus juga trigger polling atau trigger two-way lama pada halaman
   **Triggers**; pipeline baru menggunakan Database Webhooks, bukan trigger
   Apps Script.

Endpoint Apps Script hanya menerima `syncFromSupabase`; semua operasi aplikasi
lain ditolak. Hapus deployment/URL Apps Script lama dari penggunaan aplikasi.

## Siapkan Supabase

Ikuti [petunjuk Supabase](../../supabase/README.md) untuk mengatur environment,
deploy fungsi `sync-spreadsheet`, dan buat database webhook bagi tabel siswa,
presensi harian, presensi mata pelajaran, jadwal guru, serta hari libur.
Webhook menyalin event INSERT, UPDATE, dan DELETE setelah pemasangannya.

Kredensial Edge Function disimpan sebagai Supabase secrets. Jangan menaruh
`service_role` key di browser, Sheet, atau file repository.

## Periksa hasil

Ubah satu baris uji di Supabase, lalu pastikan baris yang sesuai berubah di
Sheet. Uji juga pembuatan dan penghapusan data presensi/jadwal/hari libur.
Jika salinan gagal, periksa log Database Webhook, Edge Function, dan Apps Script.
Kegagalan sinkronisasi tidak mengubah Supabase sebagai sumber data utama.
