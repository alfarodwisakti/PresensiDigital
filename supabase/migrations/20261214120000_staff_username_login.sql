alter table public.presensi8g_staff_roles
  add column if not exists username text;

alter table public.presensi8g_staff_roles
  drop constraint if exists presensi8g_staff_roles_username_check;

alter table public.presensi8g_staff_roles
  add constraint presensi8g_staff_roles_username_check
  check (
    username is null
    or (
      username = lower(trim(username))
      and username ~ '^[a-z0-9._-]{3,64}$'
    )
  );

create unique index if not exists presensi8g_staff_roles_username_uidx
  on public.presensi8g_staff_roles (username)
  where username is not null;
