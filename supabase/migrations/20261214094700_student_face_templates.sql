alter table public.presensi8g_students
  add column if not exists face_descriptor jsonb,
  add column if not exists face_mesh3d jsonb,
  add column if not exists face_pose_gallery jsonb;

alter table public.presensi8g_students
  add column if not exists face_registered boolean
    generated always as (
      case
        when jsonb_typeof(face_descriptor) = 'array'
          then jsonb_array_length(face_descriptor) = 128
        else false
      end
    ) stored,
  add column if not exists face_mesh_registered boolean
    generated always as (
      case
        when jsonb_typeof(face_mesh3d) = 'array'
          then jsonb_array_length(face_mesh3d) = 64
        else false
      end
    ) stored,
  add column if not exists face_pose_registered boolean
    generated always as (
      case
        when jsonb_typeof(face_pose_gallery) = 'array'
          then jsonb_array_length(face_pose_gallery) > 0
        else false
      end
    ) stored;
