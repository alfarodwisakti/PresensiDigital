-- Guru jam pertama (jadwal mulai <= 08:00 WIB) dapat membuka & menyimpan presensi mulai pukul 07:00 WIB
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
      and v_local_time >= case
        when s.starts_at <= time '08:00:00' then least(s.starts_at - interval '15 minutes', time '07:00:00')
        else s.starts_at - interval '15 minutes'
      end
      and v_local_time < s.ends_at
    order by s.starts_at
    limit 1;
  if not found then
    raise exception 'Presensi hanya tersedia pada jadwal mengajar aktif (mulai pukul 07:00 WIB untuk jam pertama, atau 15 menit sebelum pelajaran berikutnya).';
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
