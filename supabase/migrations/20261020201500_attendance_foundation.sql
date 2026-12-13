create schema if not exists private;

create table if not exists public.presensi8g_staff_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'teacher')),
  created_at timestamptz not null default now()
);

create table if not exists public.presensi8g_students (
  nomor_qr text primary key check (length(trim(nomor_qr)) between 1 and 64),
  barcode text not null,
  nama text not null check (length(trim(nama)) > 0),
  kelas text not null,
  no_ortu text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists presensi8g_students_qr_ci_uidx
  on public.presensi8g_students (lower(nomor_qr));

create unique index if not exists presensi8g_students_barcode_ci_uidx
  on public.presensi8g_students (lower(barcode))
  where length(trim(barcode)) > 0;

create table if not exists public.presensi8g_attendance (
  id uuid primary key default gen_random_uuid(),
  attendance_date date not null,
  attendance_time time not null,
  nomor_qr text not null references public.presensi8g_students (nomor_qr) on update cascade on delete restrict,
  nama text not null,
  kelas text not null,
  status text not null check (status in ('Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa')),
  metode text not null check (
    metode in ('Scan', 'Manual', 'Wajah', 'Daring', 'Otomatis', 'Barcode')
  ),
  keterangan text not null default '',
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  constraint attendance_one_record_per_student_per_day unique (nomor_qr, attendance_date)
);

create index if not exists presensi8g_attendance_class_date_idx
  on public.presensi8g_attendance (kelas, attendance_date);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'presensi8g_attendance'
    ) then
      alter publication supabase_realtime add table public.presensi8g_attendance;
    end if;
  end if;
end;
$$;

create or replace function private.presensi8g_has_staff_role(required_role text default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.presensi8g_staff_roles
    where user_id = (select auth.uid())
      and (required_role is null or role = required_role)
  );
$$;

revoke all on function private.presensi8g_has_staff_role(text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.presensi8g_has_staff_role(text) to authenticated;

alter table public.presensi8g_staff_roles enable row level security;
alter table public.presensi8g_students enable row level security;
alter table public.presensi8g_attendance enable row level security;

drop policy if exists "Users can read their own staff role" on public.presensi8g_staff_roles;
create policy "Users can read their own staff role"
  on public.presensi8g_staff_roles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Staff can read students" on public.presensi8g_students;
create policy "Staff can read students"
  on public.presensi8g_students for select to authenticated
  using ((select private.presensi8g_has_staff_role()));

drop policy if exists "Admins can insert students" on public.presensi8g_students;
create policy "Admins can insert students"
  on public.presensi8g_students for insert to authenticated
  with check ((select private.presensi8g_has_staff_role('admin')));

drop policy if exists "Admins can update students" on public.presensi8g_students;
create policy "Admins can update students"
  on public.presensi8g_students for update to authenticated
  using ((select private.presensi8g_has_staff_role('admin')))
  with check ((select private.presensi8g_has_staff_role('admin')));

drop policy if exists "Admins can delete students" on public.presensi8g_students;
create policy "Admins can delete students"
  on public.presensi8g_students for delete to authenticated
  using ((select private.presensi8g_has_staff_role('admin')));

drop policy if exists "Staff can read attendance" on public.presensi8g_attendance;
create policy "Staff can read attendance"
  on public.presensi8g_attendance for select to authenticated
  using ((select private.presensi8g_has_staff_role()));

revoke all on public.presensi8g_staff_roles, public.presensi8g_students, public.presensi8g_attendance from anon, authenticated;
grant select on public.presensi8g_staff_roles to authenticated;
grant select on public.presensi8g_students, public.presensi8g_attendance to authenticated;
grant insert, update, delete on public.presensi8g_students to authenticated;

create or replace function public.record_attendance(
  p_nomor_qr text,
  p_status text default 'Hadir',
  p_metode text default 'Scan',
  p_keterangan text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student public.presensi8g_students%rowtype;
  v_now timestamptz := clock_timestamp();
  v_local_time time := (v_now at time zone 'Asia/Jakarta')::time;
  v_local_date date := (v_now at time zone 'Asia/Jakarta')::date;
  v_status text;
  v_method text;
  v_record_id uuid;
begin
  if not (select private.presensi8g_has_staff_role()) then
    raise exception 'Akun ini tidak memiliki izin petugas.';
  end if;

  if length(trim(coalesce(p_nomor_qr, ''))) not between 1 and 64 then
    raise exception 'Nomor QR wajib diisi dan maksimal 64 karakter.';
  end if;

  select *
    into v_student
    from public.presensi8g_students
    where (
        lower(nomor_qr) = lower(trim(p_nomor_qr))
        or lower(barcode) = lower(trim(p_nomor_qr))
      )
      and active = true
  order by (lower(nomor_qr) = lower(trim(p_nomor_qr))) desc
  limit 1;

  if not found then
    raise exception 'Nomor QR tidak terdaftar atau siswa tidak aktif.';
  end if;

  if coalesce(p_status, 'Hadir') not in ('Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa') then
    raise exception 'Status presensi tidak valid.';
  end if;

  if coalesce(p_metode, 'Scan') not in (
    'Scan', 'Manual', 'Wajah', 'Daring', 'Otomatis', 'Barcode'
  ) then
    raise exception 'Metode presensi tidak valid.';
  end if;

  v_status := case
    when coalesce(p_status, 'Hadir') in ('Hadir', 'Terlambat') and v_local_time > time '08:00:00'
      then 'Terlambat'
    when coalesce(p_status, 'Hadir') in ('Hadir', 'Terlambat')
      then 'Hadir'
    else p_status
  end;
  v_method := coalesce(p_metode, 'Scan');

  insert into public.presensi8g_attendance (
    attendance_date, attendance_time, nomor_qr, nama, kelas,
    status, metode, keterangan, created_by
  )
  values (
    v_local_date, v_local_time, v_student.nomor_qr, v_student.nama, v_student.kelas,
    v_status, v_method, left(coalesce(p_keterangan, ''), 500), (select auth.uid())
  )
  on conflict (nomor_qr, attendance_date) do nothing
  returning id into v_record_id;

  if v_record_id is null then
    return jsonb_build_object(
      'success', true,
      'duplicate', true,
      'nama', v_student.nama,
      'message', v_student.nama || ' sudah presensi hari ini; presensi tidak dicatat ulang.'
    );
  end if;

  return jsonb_build_object(
    'success', true,
    'duplicate', false,
    'id', v_record_id,
    'nama', v_student.nama,
    'status', v_status,
    'message', 'Presensi berhasil dicatat.'
  );
end;
$$;

revoke all on function public.record_attendance(text, text, text, text) from public, anon;
grant execute on function public.record_attendance(text, text, text, text) to authenticated;
