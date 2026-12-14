-- Realtime copy: Supabase -> Google Sheets (Apps Script webhook)
-- Aktifkan Realtime untuk tabel siswa agar Database Webhooks mengirim event
-- INSERT/UPDATE/DELETE ke doPost() di apps-script/SupabaseToSheets.gs.

create or replace function public.enable_realtime_for_table(target_table regclass)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from pg_publication p
    join pg_publication_tables t on t.pubname = p.pubname
    where p.pubname = 'supabase_realtime' and t.tablename = target_table::regclass::text
  ) then
    return; -- sudah aktif
  end if;

  execute 'alter publication supabase_realtime add table ' || target_table::regclass::text;
end;
$$;

select public.enable_realtime_for_table('public.presensi8g_students');
