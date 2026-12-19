-- Memberi hak prioritas kepada Guru dengan tugas khusus (Wali Kelas: Ade Irma,
-- Pembimbing Akademik: Desi Saputri) agar dapat membuka dan menutup sesi
-- Presensi Daring Harian maupun Per Mapel seperti Admin, tanpa mengubah peran DB mereka dari 'teacher'.

create or replace function private.presensi8g_is_priority_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.presensi8g_staff_roles sr
    where sr.user_id = (select auth.uid())
      and sr.role = 'teacher'
      and (
        regexp_replace(lower(coalesce(sr.display_name, '') || ' ' || coalesce(sr.username, '')), '[.,_-]+', ' ', 'g') like '%ade irma%'
        or regexp_replace(lower(coalesce(sr.display_name, '') || ' ' || coalesce(sr.username, '')), '[.,_-]+', ' ', 'g') like '%desi saputri%'
      )
  );
$$;

grant execute on function private.presensi8g_is_priority_teacher() to authenticated;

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
  v_can_open_daily boolean := v_is_admin or (select private.presensi8g_is_priority_teacher());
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

  if not v_can_open_daily or v_mapel <> '' then
    select *
      into v_schedule
      from public.presensi8g_teacher_schedules s
      where s.active
        and lower(s.mapel) = lower(v_mapel)
        and lower(s.kelas) = lower(v_kelas)
        and (v_can_open_daily or s.teacher_user_id = v_user_id)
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

create or replace function public.close_online_attendance_session(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_can_manage boolean := (select private.presensi8g_has_staff_role('admin'))
    or (select private.presensi8g_is_priority_teacher());
  v_rows integer;
begin
  update public.presensi8g_online_sessions
    set closed_at = now()
    where token_hash = p_token_hash
      and closed_at is null
      and (v_can_manage or created_by = v_user_id);
  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

revoke all on function public.create_online_attendance_session(text, text, timestamptz, timestamptz, text) from public, anon;
revoke all on function public.close_online_attendance_session(text) from public, anon;
grant execute on function public.create_online_attendance_session(text, text, timestamptz, timestamptz, text) to authenticated;
grant execute on function public.close_online_attendance_session(text) to authenticated;
