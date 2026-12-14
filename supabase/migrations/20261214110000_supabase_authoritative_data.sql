create table if not exists public.presensi8g_teacher_schedules (
  id uuid primary key default gen_random_uuid(),
  teacher_user_id uuid not null references auth.users (id) on delete cascade,
  teacher text not null check (length(trim(teacher)) > 0),
  mapel text not null check (length(trim(mapel)) > 0),
  kelas text not null check (length(trim(kelas)) > 0),
  weekday smallint not null check (weekday between 1 and 7),
  starts_at time not null,
  ends_at time not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint presensi8g_teacher_schedule_time_check check (ends_at > starts_at),
  constraint presensi8g_teacher_schedule_unique
    unique (teacher_user_id, mapel, kelas, weekday, starts_at)
);

create index if not exists presensi8g_teacher_schedules_user_day_idx
  on public.presensi8g_teacher_schedules (teacher_user_id, weekday, starts_at)
  where active;

create table if not exists public.presensi8g_school_holidays (
  holiday_date date primary key,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.presensi8g_subject_attendance (
  id uuid primary key default gen_random_uuid(),
  attendance_date date not null,
  attendance_time time not null,
  nomor_qr text not null references public.presensi8g_students (nomor_qr) on update cascade on delete restrict,
  nama text not null,
  kelas text not null,
  mapel text not null,
  guru text not null,
  teacher_user_id uuid references auth.users (id),
  status text not null check (status in ('Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa')),
  metode text not null check (metode in ('Observasi', 'Barcode', 'Wajah', 'Daring')),
  keterangan text not null default '',
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  constraint presensi8g_subject_attendance_once
    unique (attendance_date, kelas, mapel, nomor_qr)
);

create index if not exists presensi8g_subject_attendance_scope_idx
  on public.presensi8g_subject_attendance (attendance_date, kelas, mapel, teacher_user_id);

create table if not exists public.presensi8g_online_sessions (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  kelas text not null,
  mapel text,
  guru text,
  teacher_user_id uuid references auth.users (id),
  attendance_mode text not null check (attendance_mode in ('harian', 'perMapel')),
  created_by uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint presensi8g_online_session_window check (expires_at > starts_at)
);

create index if not exists presensi8g_online_sessions_expiry_idx
  on public.presensi8g_online_sessions (expires_at)
  where closed_at is null;

alter table public.presensi8g_teacher_schedules enable row level security;
alter table public.presensi8g_school_holidays enable row level security;
alter table public.presensi8g_subject_attendance enable row level security;
alter table public.presensi8g_online_sessions enable row level security;

drop policy if exists "Staff can read assigned schedules" on public.presensi8g_teacher_schedules;
create policy "Staff can read assigned schedules"
  on public.presensi8g_teacher_schedules for select to authenticated
  using (
    (select private.presensi8g_has_staff_role())
    and (
      (select private.presensi8g_has_staff_role('admin'))
      or teacher_user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can manage schedules" on public.presensi8g_teacher_schedules;
create policy "Admins can manage schedules"
  on public.presensi8g_teacher_schedules for all to authenticated
  using ((select private.presensi8g_has_staff_role('admin')))
  with check ((select private.presensi8g_has_staff_role('admin')));

drop policy if exists "Staff can read school holidays" on public.presensi8g_school_holidays;
create policy "Staff can read school holidays"
  on public.presensi8g_school_holidays for select to authenticated
  using ((select private.presensi8g_has_staff_role()));

drop policy if exists "Staff can read subject attendance" on public.presensi8g_subject_attendance;
create policy "Staff can read subject attendance"
  on public.presensi8g_subject_attendance for select to authenticated
  using (
    (select private.presensi8g_has_staff_role())
    and (
      (select private.presensi8g_has_staff_role('admin'))
      or teacher_user_id = (select auth.uid())
    )
  );

revoke all on public.presensi8g_teacher_schedules,
  public.presensi8g_school_holidays,
  public.presensi8g_subject_attendance,
  public.presensi8g_online_sessions
  from anon, authenticated;

grant select on public.presensi8g_teacher_schedules,
  public.presensi8g_school_holidays,
  public.presensi8g_subject_attendance
  to authenticated;

create or replace function public.set_school_holidays(p_dates date[])
returns date[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dates date[];
begin
  if not (select private.presensi8g_has_staff_role('admin')) then
    raise exception 'Hanya Admin yang dapat mengubah hari libur.';
  end if;

  if coalesce(array_length(p_dates, 1), 0) > 500 then
    raise exception 'Jumlah hari libur melebihi batas.';
  end if;

  if exists (select 1 from unnest(coalesce(p_dates, array[]::date[])) d where d is null) then
    raise exception 'Tanggal hari libur tidak valid.';
  end if;

  delete from public.presensi8g_school_holidays;
  insert into public.presensi8g_school_holidays (holiday_date, created_by)
  select distinct d, (select auth.uid())
  from unnest(coalesce(p_dates, array[]::date[])) d
  order by d;

  delete from public.presensi8g_attendance
  where attendance_date = any(coalesce(p_dates, array[]::date[]))
    and status = 'Alpa'
    and metode = 'Otomatis';

  select coalesce(array_agg(holiday_date order by holiday_date), array[]::date[])
    into v_dates
    from public.presensi8g_school_holidays;
  return v_dates;
end;
$$;

create or replace function public.record_automatic_alpa(p_kelas text default '8.G')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_local_time time := (v_now at time zone 'Asia/Jakarta')::time;
  v_local_date date := (v_now at time zone 'Asia/Jakarta')::date;
  v_weekday integer := extract(isodow from (v_now at time zone 'Asia/Jakarta'))::integer;
  v_inserted integer := 0;
begin
  if auth.uid() is not null and not (select private.presensi8g_has_staff_role()) then
    raise exception 'Akun ini tidak memiliki izin petugas.';
  end if;
  if length(trim(coalesce(p_kelas, ''))) = 0 then
    raise exception 'Kelas wajib diisi.';
  end if;
  if v_weekday > 5
    or v_local_time <= time '14:15:00'
    or exists (
      select 1
      from public.presensi8g_school_holidays h
      where h.holiday_date = v_local_date
    )
  then
    return 0;
  end if;

  insert into public.presensi8g_attendance (
    attendance_date, attendance_time, nomor_qr, nama, kelas,
    status, metode, keterangan, created_by
  )
  select
    v_local_date, time '14:15:00', s.nomor_qr, s.nama, s.kelas,
    'Alpa', 'Otomatis', 'Belum presensi sampai pukul 14.15', null
  from public.presensi8g_students s
  where s.active
    and lower(s.kelas) = lower(trim(p_kelas))
  on conflict (nomor_qr, attendance_date) do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted;
end;
$$;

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
  v_weekday integer := extract(isodow from (v_now at time zone 'Asia/Jakarta'))::integer;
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

  if v_weekday <= 5 and v_local_time > time '14:15:00' then
    perform public.record_automatic_alpa(v_student.kelas);
  end if;

  insert into public.presensi8g_attendance (
    attendance_date, attendance_time, nomor_qr, nama, kelas,
    status, metode, keterangan, created_by
  )
  values (
    v_local_date, v_local_time, v_student.nomor_qr, v_student.nama, v_student.kelas,
    v_status, v_method, left(coalesce(p_keterangan, ''), 500), (select auth.uid())
  )
  on conflict (nomor_qr, attendance_date) do update
    set attendance_time = excluded.attendance_time,
        nama = excluded.nama,
        kelas = excluded.kelas,
        status = excluded.status,
        metode = excluded.metode,
        keterangan = excluded.keterangan,
        created_by = excluded.created_by
    where public.presensi8g_attendance.status = 'Alpa'
      and public.presensi8g_attendance.metode = 'Otomatis'
      and v_method <> 'Otomatis'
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

create or replace function public.get_public_attendance_summary(p_kelas text default '8.G')
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'students', (
      select count(*)
      from public.presensi8g_students s
      where s.active and lower(s.kelas) = lower(trim(coalesce(p_kelas, '8.G')))
    ),
    'present', (
      select count(*)
      from public.presensi8g_attendance a
      where a.attendance_date = (now() at time zone 'Asia/Jakarta')::date
        and lower(a.kelas) = lower(trim(coalesce(p_kelas, '8.G')))
        and a.status in ('Hadir', 'Terlambat')
    )
  );
$$;

create or replace function public.record_subject_attendance(
  p_mapel text,
  p_kelas text,
  p_guru text,
  p_records jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_is_admin boolean := (select private.presensi8g_has_staff_role('admin'));
  v_now timestamptz := clock_timestamp();
  v_local_time time := (v_now at time zone 'Asia/Jakarta')::time;
  v_local_date date := (v_now at time zone 'Asia/Jakarta')::date;
  v_weekday integer := extract(isodow from (v_now at time zone 'Asia/Jakarta'))::integer;
  v_schedule public.presensi8g_teacher_schedules%rowtype;
  v_record jsonb;
  v_records jsonb := '[]'::jsonb;
  v_seen text[] := array[]::text[];
  v_qr text;
  v_student public.presensi8g_students%rowtype;
  v_status text;
  v_method text;
  v_note text;
  v_inserted integer := 0;
  v_expected integer := 0;
begin
  if not (select private.presensi8g_has_staff_role()) then
    raise exception 'Akun ini tidak memiliki izin petugas.';
  end if;
  if length(trim(coalesce(p_mapel, ''))) = 0 or length(trim(coalesce(p_kelas, ''))) = 0 then
    raise exception 'Mata pelajaran dan kelas wajib diisi.';
  end if;
  if p_records is null or jsonb_typeof(p_records) <> 'array' or jsonb_array_length(p_records) = 0 then
    raise exception 'Tidak ada data kehadiran untuk disimpan.';
  end if;

  select *
    into v_schedule
    from public.presensi8g_teacher_schedules s
    where s.active
      and s.weekday = v_weekday
      and lower(s.mapel) = lower(trim(p_mapel))
      and lower(s.kelas) = lower(trim(p_kelas))
      and (v_is_admin or s.teacher_user_id = v_user_id)
      and (v_is_admin is false or lower(s.teacher) = lower(trim(coalesce(p_guru, s.teacher))))
      and v_local_time >= s.starts_at - interval '15 minutes'
      and v_local_time < s.ends_at
    order by s.starts_at
    limit 1;
  if not found then
    raise exception 'Presensi hanya tersedia pada jadwal mengajar aktif, mulai 15 menit sebelum pelajaran.';
  end if;

  for v_record in select value from jsonb_array_elements(p_records)
  loop
    v_qr := trim(coalesce(v_record->>'nomorQr', ''));
    if v_qr = '' then
      raise exception 'Nomor QR siswa wajib diisi.';
    end if;
    if lower(v_qr) = any(v_seen) then
      raise exception 'Satu siswa tercantum lebih dari sekali.';
    end if;
    v_seen := array_append(v_seen, lower(v_qr));

    select *
      into v_student
      from public.presensi8g_students s
      where s.active
        and lower(s.kelas) = lower(trim(p_kelas))
        and lower(s.nomor_qr) = lower(v_qr)
      limit 1;
    if not found then
      raise exception 'Siswa % tidak ditemukan di kelas %.', v_qr, p_kelas;
    end if;

    v_status := coalesce(v_record->>'status', '');
    v_method := coalesce(v_record->>'metode', 'Observasi');
    v_note := left(coalesce(v_record->>'keterangan', ''), 500);
    if v_status not in ('Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa') then
      raise exception 'Status kehadiran siswa % tidak valid.', v_student.nama;
    end if;
    if v_method not in ('Observasi', 'Barcode', 'Wajah', 'Daring') then
      raise exception 'Metode presensi siswa % tidak valid.', v_student.nama;
    end if;

    v_records := v_records || jsonb_build_array(jsonb_build_object(
      'nomor_qr', v_student.nomor_qr,
      'nama', v_student.nama,
      'kelas', v_student.kelas,
      'status', v_status,
      'metode', v_method,
      'keterangan', v_note
    ));
  end loop;

  select count(*)
    into v_expected
    from jsonb_array_elements(v_records) r
    join public.presensi8g_subject_attendance a
      on lower(a.nomor_qr) = lower(r.value->>'nomor_qr')
      and a.attendance_date = v_local_date
      and lower(a.kelas) = lower(trim(p_kelas))
      and lower(a.mapel) = lower(trim(p_mapel));
  if v_expected > 0 then
    return jsonb_build_object(
      'success', true,
      'duplicate', true,
      'saved', 0,
      'message', 'Sebagian siswa sudah tercatat pada mata pelajaran ini hari ini.'
    );
  end if;

  insert into public.presensi8g_subject_attendance (
    attendance_date, attendance_time, nomor_qr, nama, kelas, mapel, guru,
    teacher_user_id, status, metode, keterangan, created_by
  )
  select
    v_local_date, v_local_time, r.value->>'nomor_qr', r.value->>'nama',
    r.value->>'kelas', trim(p_mapel), v_schedule.teacher, v_schedule.teacher_user_id,
    r.value->>'status', r.value->>'metode', r.value->>'keterangan', v_user_id
  from jsonb_array_elements(v_records) r
  on conflict (attendance_date, kelas, mapel, nomor_qr) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted <> jsonb_array_length(v_records) then
    raise exception 'Presensi mata pelajaran berubah bersamaan; muat ulang lalu coba lagi.';
  end if;

  return jsonb_build_object(
    'success', true,
    'duplicate', false,
    'saved', v_inserted,
    'message', 'Presensi mata pelajaran berhasil disimpan.'
  );
end;
$$;

create or replace function public.create_online_attendance_session(
  p_token_hash text,
  p_kelas text,
  p_starts_at timestamptz,
  p_expires_at timestamptz,
  p_mapel text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_is_admin boolean := (select private.presensi8g_has_staff_role('admin'));
  v_schedule public.presensi8g_teacher_schedules%rowtype;
  v_mapel text := trim(coalesce(p_mapel, ''));
  v_kelas text := trim(coalesce(p_kelas, ''));
  v_mode text := 'harian';
  v_guru text := '';
  v_active_sessions integer;
begin
  if not (select private.presensi8g_has_staff_role()) then
    raise exception 'Hanya Admin atau Guru yang dapat membuat sesi.';
  end if;
  if p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Token sesi tidak valid.';
  end if;
  if v_kelas = '' or p_starts_at >= p_expires_at or p_expires_at <= now() then
    raise exception 'Rentang waktu atau kelas sesi tidak valid.';
  end if;

  if not v_is_admin or v_mapel <> '' then
    select *
      into v_schedule
      from public.presensi8g_teacher_schedules s
      where s.active
        and lower(s.mapel) = lower(v_mapel)
        and lower(s.kelas) = lower(v_kelas)
        and (v_is_admin or s.teacher_user_id = v_user_id)
      order by s.weekday, s.starts_at
      limit 1;
    if not found then
      raise exception 'Jadwal mata pelajaran dan kelas tidak diberikan kepada akun ini.';
    end if;
    v_mode := 'perMapel';
    v_mapel := v_schedule.mapel;
    v_kelas := v_schedule.kelas;
    v_guru := v_schedule.teacher;
  end if;

  perform pg_advisory_xact_lock(hashtext('presensi8g_online_sessions'));
  delete from public.presensi8g_online_sessions
  where closed_at is not null or expires_at <= now();
  select count(*)
    into v_active_sessions
    from public.presensi8g_online_sessions
    where closed_at is null and expires_at > now();
  if v_active_sessions >= 40 then
    raise exception 'Terlalu banyak sesi aktif. Tutup sesi yang tidak digunakan, lalu coba lagi.';
  end if;

  insert into public.presensi8g_online_sessions (
    token_hash, kelas, mapel, guru, teacher_user_id, attendance_mode, created_by, starts_at, expires_at
  )
  values (
    p_token_hash,
    v_kelas,
    nullif(v_mapel, ''),
    nullif(v_guru, ''),
    case when v_mode = 'perMapel' then v_schedule.teacher_user_id else null end,
    v_mode,
    v_user_id,
    p_starts_at,
    p_expires_at
  );

  return jsonb_build_object(
    'kelas', v_kelas,
    'mapel', nullif(v_mapel, ''),
    'guru', nullif(v_guru, ''),
    'attendanceMode', v_mode,
    'startsAt', (extract(epoch from p_starts_at) * 1000)::bigint,
    'expiresAt', (extract(epoch from p_expires_at) * 1000)::bigint,
    'active', true,
    'available', p_starts_at <= now()
  );
end;
$$;

create or replace function public.get_online_attendance_session(p_token_hash text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'kelas', s.kelas,
    'mapel', s.mapel,
    'guru', s.guru,
    'attendanceMode', s.attendance_mode,
    'startsAt', (extract(epoch from s.starts_at) * 1000)::bigint,
    'expiresAt', (extract(epoch from s.expires_at) * 1000)::bigint,
    'active', true,
    'available', s.starts_at <= now()
  )
  from public.presensi8g_online_sessions s
  where s.token_hash = p_token_hash
    and s.closed_at is null
    and s.expires_at > now();
$$;

create or replace function public.close_online_attendance_session(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_is_admin boolean := (select private.presensi8g_has_staff_role('admin'));
  v_rows integer;
begin
  update public.presensi8g_online_sessions
    set closed_at = now()
    where token_hash = p_token_hash
      and closed_at is null
      and (v_is_admin or created_by = v_user_id);
  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

revoke all on function public.set_school_holidays(date[]) from public, anon;
revoke all on function public.record_automatic_alpa(text) from public, anon;
revoke all on function public.record_attendance(text, text, text, text) from public, anon;
revoke all on function public.get_public_attendance_summary(text) from public;
revoke all on function public.record_subject_attendance(text, text, text, jsonb) from public, anon;
revoke all on function public.create_online_attendance_session(text, text, timestamptz, timestamptz, text) from public, anon;
revoke all on function public.get_online_attendance_session(text) from public;
revoke all on function public.close_online_attendance_session(text) from public, anon;
grant execute on function public.set_school_holidays(date[]) to authenticated;
grant execute on function public.record_automatic_alpa(text) to authenticated, service_role;
grant execute on function public.record_attendance(text, text, text, text) to authenticated;
grant execute on function public.get_public_attendance_summary(text) to anon, authenticated;
grant execute on function public.record_subject_attendance(text, text, text, jsonb) to authenticated;
grant execute on function public.create_online_attendance_session(text, text, timestamptz, timestamptz, text) to authenticated;
grant execute on function public.get_online_attendance_session(text) to anon, authenticated;
grant execute on function public.close_online_attendance_session(text) to authenticated;
