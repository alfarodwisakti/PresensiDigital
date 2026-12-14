# Supabase sebagai sumber data utama

Semua data operasional aplikasi dibaca dan ditulis ke Supabase PostgreSQL.
Google Sheets hanya menerima salinan satu arah dari Supabase. Aplikasi tidak
menggunakan Spreadsheet atau Apps Script sebagai fallback database, dan data
lama di Spreadsheet tidak diimpor otomatis.

## Terapkan schema

Jalankan migration berikut secara berurutan di **Supabase Dashboard > SQL
Editor**:

1. `migrations/20261020201500_attendance_foundation.sql`
2. `migrations/20261213000000_align_attendance_methods.sql`
3. `migrations/20261214000000_realtime_copy_to_sheets.sql`
4. `migrations/20261214094700_student_face_templates.sql`
5. `migrations/20261214110000_supabase_authoritative_data.sql`
6. `migrations/20261214120000_staff_username_login.sql`
7. `migrations/20261214130000_staff_username_management.sql`

Supabase menyimpan akun/role, siswa dan template biometrik, presensi harian,
jadwal guru, hari libur, presensi mata pelajaran, serta metadata sesi daring.
Setelah migration, isi jadwal guru di `presensi8g_teacher_schedules` dan berikan
role petugas. Karena tidak ada impor dari Spreadsheet, hanya data yang sudah
ada/ditambahkan di Supabase yang dipakai aplikasi.

## Konfigurasi aplikasi dan role

Atur `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada environment build
frontend. Gunakan hanya anon/publishable key di browser; jangan pernah
menaruh `service_role` key di frontend.

Buat akun petugas di **Authentication > Users**, lalu kaitkan user ID dengan
role:

```sql
insert into public.presensi8g_staff_roles (user_id, role, username)
values ('AUTH_USER_UUID', 'admin', 'admin8g')
on conflict (user_id) do update
set role = excluded.role, username = excluded.username;
```

Gunakan `teacher` untuk guru. Username unik, 3-64 karakter, huruf kecil/angka,
titik, garis bawah, atau tanda hubung. Jadwal harus mengacu pada
`teacher_user_id` akun Supabase yang sesuai. Login tetap meminta username dan
password: username dipetakan ke akun petugas, sementara password diverifikasi
oleh Supabase Auth dan tidak disimpan di tabel aplikasi. Akun tanpa role tetap
tidak dapat membaca/menulis data operasional.
Halaman login hanya memakai RPC ringkasan agregat publik; data siswa dan detail
presensi tetap tidak dapat dibaca tanpa autentikasi petugas.

Deploy fungsi login tanpa verifikasi JWT bawaan karena pemakai belum login saat
memanggilnya. Fungsi hanya mengembalikan sesi jika username terdaftar pada role
petugas, lalu meminta Supabase Auth memverifikasi password:

```bash
supabase functions deploy staff-login --no-verify-jwt
supabase functions deploy staff-accounts --no-verify-jwt
```

Setelah akun Admin pertama aktif, Admin dapat membuat, mengubah, mereset kata
sandi, atau menghapus akun Guru (`teacher`) dan Admin lain langsung dari menu
**Pengaturan > Manajemen Akun Petugas** cukup dengan **username & kata sandi**
tanpa perlu menyalin UID.

Untuk menambah jadwal mengajar guru lewat SQL Editor tanpa menyalin UID,
gunakan fungsi berbasis username berikut:

```sql
select public.upsert_teacher_schedule_by_username(
  'username_guru',
  'Matematika',
  '8.G',
  1,          -- 1=Senin .. 7=Minggu
  '07:30',
  '09:00'
);
```

## Verifikasi schema

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name like 'presensi8g_%'
order by table_name;

select proname
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in (
    'record_attendance',
    'record_automatic_alpa',
    'get_public_attendance_summary',
    'record_subject_attendance',
    'create_online_attendance_session',
    'get_online_attendance_session'
  )
order by proname;
```

Untuk mempertahankan Alpa otomatis harian tanpa Apps Script, aktifkan extension
`pg_cron` pada proyek Supabase dan jadwalkan RPC pukul 14.31 WIB (07.31 UTC),
Senin-Jumat:

```sql
select cron.schedule(
  'presensi8g-daily-alpa',
  '31 7 * * 1-5',
  $$select public.record_automatic_alpa('8.G')$$
);
```

RPC juga dipanggil saat rekap hari ini dibuka dan sebelum presensi wajah harian.
Fungsi tidak menambahkan data pada akhir pekan atau tanggal libur.

Deploy fungsi `face-attendance` dengan verifikasi JWT dimatikan karena tautan
presensi daring digunakan siswa tanpa login. Fungsi memeriksa token sesi
ber-hash di database; aksi presensi harian tetap memvalidasi JWT dan role
petugas di dalam fungsi.

```bash
supabase functions deploy face-attendance --no-verify-jwt
```

## Sinkronisasi salinan ke Google Sheets

Sinkronisasi bersifat satu arah: Supabase adalah sumber data utama, sedangkan
Google Sheets menerima salinan untuk laporan dan arsip. Handler sinkronisasi
idempoten: siswa dicocokkan berdasarkan nomor QR, dan presensi dicocokkan
berdasarkan ID Supabase atau pasangan nomor QR/tanggal.

### Deploy Apps Script

1. Salin perubahan `apps-script/PresensiDigital.gs` ke proyek Apps Script yang
   dipakai sebagai penerima salinan. Jangan pasang script sinkronisasi lama
   yang memiliki `doPost` lain pada proyek yang sama.
2. Pada **Project Settings > Script Properties**, tambahkan
   `SUPABASE_SYNC_SECRET` dengan secret acak minimal 32 karakter.
3. Buat deployment versi baru Web App (**Execute as: Me**, akses: **Anyone**)
   dan salin URL `/exec`. Endpoint menolak semua aksi kecuali `syncFromSupabase`.

### Deploy Edge Function

Deploy fungsi dengan verifikasi JWT bawaan dinonaktifkan; fungsi memeriksa
header Bearer rahasianya sendiri:

```bash
supabase functions deploy sync-spreadsheet --no-verify-jwt
```

Atur secrets tanpa memasukkannya ke source control:

```bash
supabase secrets set APPS_SCRIPT_SYNC_URL="URL_WEB_APP_APPS_SCRIPT"
supabase secrets set APPS_SCRIPT_SYNC_SECRET="SECRET_YANG_SAMA_DENGAN_SCRIPT_PROPERTIES"
supabase secrets set SUPABASE_SYNC_WEBHOOK_SECRET="SECRET_WEBHOOK_ACAK_MINIMAL_32_KARAKTER"
```

### Buat Database Webhooks

Di **Database > Webhooks**, buat webhook `POST` ke:

```text
https://PROJECT_REF.supabase.co/functions/v1/sync-spreadsheet
```

Tambahkan header `Authorization` dengan nilai `Bearer <SUPABASE_SYNC_WEBHOOK_SECRET>`.
Gunakan secret yang sama dengan secret Edge Function. Buat webhook `POST` (INSERT, UPDATE, DELETE) untuk:

- `presensi8g_students`;
- `presensi8g_attendance`;
- `presensi8g_subject_attendance`;
- `presensi8g_teacher_schedules`;
- `presensi8g_school_holidays`.

Fungsi akan menolak tabel/event lain, mencoba ulang panggilan Apps Script sampai
3 kali, mengirim notifikasi Realtime Supabase, dan mengembalikan error jika
Sheet atau notifikasi tidak mengonfirmasi keberhasilan.
Periksa log webhook/function setelah pengujian. Penyalinan hanya satu arah dan
tidak menyertakan descriptor biometrik, role pengguna, atau sesi daring.
Webhook hanya menyalin perubahan setelah diaktifkan; untuk snapshot awal,
ekspor data dari Supabase ke tab Sheet yang sesuai. Jangan impor balik data
Spreadsheet ke Supabase.

### Uji sebelum penggunaan harian

1. Perbarui data satu siswa uji di Supabase dan pastikan baris siswa di Sheet
   berubah. Status `active = false` akan ditandai pada kolom `Active` dan tidak
   ditampilkan lagi sebagai siswa aktif oleh Apps Script.
2. Catat satu presensi uji dan pastikan hanya ada satu baris yang sesuai di tab
   `Presensi`. Mengirim ulang event yang sama tidak membuat baris duplikat.
3. Ubah satu jadwal/hari libur dan simpan presensi mata pelajaran; pastikan
   tab `Jadwal Mengajar`, `Hari Libur`, dan `Presensi Mapel` ikut diperbarui.
4. Jika sinkronisasi gagal, jangan anggap Sheet sudah diperbarui. Periksa log
   Edge Function, Apps Script, dan Database Webhook sebelum melanjutkan.
