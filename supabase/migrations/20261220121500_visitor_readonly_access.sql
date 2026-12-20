-- Memberikan akses baca aman (read-only) untuk akun Pengunjung (login Google / authenticated)
-- agar Dashboard dan Rekap kehadiran menampilkan daftar siswa & data presensi,
-- TANPA membuka kolom sensitif (no_ortu, face_descriptor, face_mesh3d, face_pose_gallery).

create or replace function public.get_visitor_students(p_kelas text default '8.G')
returns table (
  nomor_qr text,
  barcode text,
  nama text,
  kelas text,
  face_registered boolean,
  face_mesh_registered boolean,
  face_pose_registered boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    s.nomor_qr,
    s.barcode,
    s.nama,
    s.kelas,
    s.face_registered,
    s.face_mesh_registered,
    s.face_pose_registered
  from public.presensi8g_students s
  where s.active = true
    and (coalesce(trim(p_kelas), '') = '' or s.kelas = trim(p_kelas))
  order by s.nama;
$$;

revoke all on function public.get_visitor_students(text) from public, anon;
grant execute on function public.get_visitor_students(text) to authenticated;

drop policy if exists "Authenticated users can read attendance" on public.presensi8g_attendance;
create policy "Authenticated users can read attendance"
  on public.presensi8g_attendance for select to authenticated
  using (true);

drop policy if exists "Authenticated users can read school holidays" on public.presensi8g_school_holidays;
create policy "Authenticated users can read school holidays"
  on public.presensi8g_school_holidays for select to authenticated
  using (true);
