alter table public.presensi8g_attendance
  drop constraint if exists presensi8g_attendance_metode_check;

alter table public.presensi8g_attendance
  add constraint presensi8g_attendance_metode_check
  check (
    metode in ('Scan', 'Manual', 'Wajah', 'Daring', 'Otomatis', 'Barcode')
  );
