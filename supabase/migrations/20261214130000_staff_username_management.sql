alter table public.presensi8g_staff_roles
  add column if not exists display_name text;

create or replace function public.upsert_teacher_schedule_by_username(
  p_username text,
  p_mapel text,
  p_kelas text,
  p_weekday smallint,
  p_starts_at text,
  p_ends_at text,
  p_teacher_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text := lower(trim(coalesce(p_username, '')));
  v_mapel text := trim(coalesce(p_mapel, ''));
  v_kelas text := trim(coalesce(p_kelas, ''));
  v_starts_at text := trim(coalesce(p_starts_at, ''));
  v_ends_at text := trim(coalesce(p_ends_at, ''));
  v_teacher_id uuid;
  v_display_name text;
  v_teacher_label text;
  v_schedule_id uuid;
begin
  if auth.uid() is not null and not (select private.presensi8g_has_staff_role('admin')) then
    raise exception 'Hanya admin yang dapat mengelola jadwal guru.';
  end if;

  if v_username = '' then
    raise exception 'Username guru wajib diisi.';
  end if;

  if v_mapel = '' or v_kelas = '' or p_weekday not between 1 and 7 then
    raise exception 'Data jadwal tidak valid.';
  end if;

  select user_id, display_name
  into v_teacher_id, v_display_name
  from public.presensi8g_staff_roles
  where username = v_username
    and role in ('teacher', 'admin')
  limit 1;

  if v_teacher_id is null then
    raise exception 'Akun petugas dengan username "%" tidak ditemukan.', v_username;
  end if;

  v_teacher_label := coalesce(
    nullif(trim(coalesce(p_teacher_name, '')), ''),
    nullif(trim(coalesce(v_display_name, '')), ''),
    v_username
  );

  insert into public.presensi8g_teacher_schedules (
    teacher_user_id,
    teacher,
    mapel,
    kelas,
    weekday,
    starts_at,
    ends_at,
    active
  )
  values (
    v_teacher_id,
    v_teacher_label,
    v_mapel,
    v_kelas,
    p_weekday,
    v_starts_at,
    v_ends_at,
    true
  )
  on conflict (teacher_user_id, mapel, kelas, weekday, starts_at) do update
    set teacher = excluded.teacher,
        ends_at = excluded.ends_at,
        active = true,
        updated_at = now()
  returning id into v_schedule_id;

  return v_schedule_id;
end;
$$;

revoke all on function public.upsert_teacher_schedule_by_username(text, text, text, smallint, text, text, text) from public, anon;
grant execute on function public.upsert_teacher_schedule_by_username(text, text, text, smallint, text, text, text) to authenticated;
