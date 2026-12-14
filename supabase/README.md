# Konfigurasi Supabase - Tahap 1

Tahap pertama menyiapkan database Supabase sebagai sumber data utama untuk
siswa dan presensi. Google Sheets belum disinkronkan pada tahap ini.

## Terapkan schema

1. Buka **Supabase Dashboard > SQL Editor**.
2. Jalankan seluruh isi
   `migrations/20261020201500_attendance_foundation.sql`.
3. Jalankan `migrations/20261214094700_student_face_templates.sql` untuk
   menambahkan template biometrik wajah dan status pendaftarannya.
4. Pastikan tabel berikut tersedia:
   - `public.presensi8g_staff_roles`
   - `public.presensi8g_students`
   - `public.presensi8g_attendance`
5. Pastikan fungsi `public.record_attendance(...)` tersedia.

## Berikan role petugas

1. Buka **Authentication > Users** dan login satu kali melalui aplikasi.
2. Salin UUID akun yang telah login.
3. Jalankan SQL berikut setelah mengganti UUID:

   ```sql
   insert into public.presensi8g_staff_roles (user_id, role)
   values ('AUTH_USER_UUID', 'admin')
   on conflict (user_id) do update set role = excluded.role;
   ```

Gunakan role `teacher` untuk guru yang boleh mencatat presensi tetapi tidak
boleh mengelola siswa. Hanya berikan role kepada akun yang disetujui sekolah.

## Verifikasi

Jalankan pemeriksaan berikut:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in (
    'presensi8g_staff_roles',
    'presensi8g_students',
    'presensi8g_attendance'
  )
order by table_name;

select proname
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname = 'record_attendance';
```

Jangan menaruh `service_role` key pada frontend. Variabel
`VITE_SUPABASE_ANON_KEY` hanya boleh menggunakan anon key.

Pada tahap ini, aplikasi tetap memakai Apps Script/Google Sheets. Sinkronisasi
Supabase ke Spreadsheet dilakukan setelah routing frontend dan uji data dasar
selesai.

## Tahap 2 - Routing frontend

Setelah schema tervalidasi, set environment frontend:

```env
VITE_ATTENDANCE_BACKEND=supabase
```

Fitur berikut akan memakai Supabase:

- daftar siswa;
- tambah, ubah, dan nonaktifkan siswa;
- rekap harian dan periode;
- pencatatan presensi dasar;
- pendaftaran template wajah dan galeri pencocokan wajah;
- status realtime.

Fitur lain tetap memakai Apps Script/Google Sheets sampai dipindahkan pada
tahap berikutnya. Jangan menghapus URL Apps Script selama periode migrasi.

Jika migration awal sudah diterapkan sebelum metode `Wajah` dan `Barcode`
ditambahkan, jalankan juga
`migrations/20261213000000_align_attendance_methods.sql`.

## Tahap 3 - Sinkronisasi Supabase ke Google Sheets

Sinkronisasi bersifat satu arah: Supabase adalah sumber data utama, sedangkan
Google Sheets menerima salinan untuk laporan dan arsip. Handler sinkronisasi
idempoten: siswa dicocokkan berdasarkan nomor QR, dan presensi dicocokkan
berdasarkan ID Supabase atau pasangan nomor QR/tanggal.

### Deploy Apps Script

1. Salin perubahan `apps-script/PresensiDigital.gs` ke proyek Apps Script yang
   dipakai oleh Web App.
2. Pada **Project Settings > Script Properties**, tambahkan
   `SUPABASE_SYNC_SECRET` dengan secret acak minimal 32 karakter.
3. Buat deployment versi baru Web App dan pastikan aksesnya sesuai kebutuhan
   aplikasi. Salin URL `/exec`.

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
Gunakan secret yang sama dengan secret Edge Function. Buat webhook untuk:

- `presensi8g_students`: `INSERT`, `UPDATE`, dan `DELETE`;
- `presensi8g_attendance`: `INSERT` dan `UPDATE`.

Fungsi akan menolak tabel/event lain, mencoba ulang panggilan Apps Script sampai
3 kali, dan mengembalikan error jika Sheet tidak mengonfirmasi penyimpanan.
Periksa log webhook/function setelah pengujian. Payload sinkronisasi tidak
mencakup descriptor biometrik.

### Uji sebelum penggunaan harian

1. Perbarui data satu siswa uji di Supabase dan pastikan baris siswa di Sheet
   berubah. Status `active = false` akan ditandai pada kolom `Active` dan tidak
   ditampilkan lagi sebagai siswa aktif oleh Apps Script.
2. Catat satu presensi uji dan pastikan hanya ada satu baris yang sesuai di tab
   `Presensi`. Mengirim ulang event yang sama tidak membuat baris duplikat.
3. Jika sinkronisasi gagal, jangan anggap Sheet sudah diperbarui. Periksa log
   Edge Function, Apps Script, dan Database Webhook sebelum melanjutkan.
