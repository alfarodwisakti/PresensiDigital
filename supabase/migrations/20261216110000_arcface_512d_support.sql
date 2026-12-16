-- Mendukung penyimpanan vektor wajah 512-D (ArcFace MobileFaceNet) sekaligus tetap kompatibel dengan 128-D lama
alter table public.presensi8g_students
  drop column if exists face_registered;

alter table public.presensi8g_students
  add column face_registered boolean
    generated always as (
      case
        when jsonb_typeof(face_descriptor) = 'array'
          then jsonb_array_length(face_descriptor) in (128, 512)
        else false
      end
    ) stored;
