# Supabase attendance setup

This migration adds the student roster and daily attendance tables. The existing
Apps Script remains the active backend unless `VITE_ATTENDANCE_BACKEND=supabase`
is explicitly set.

## Configure the project

1. In Supabase Dashboard, open **SQL Editor** and run
   `migrations/20261020201500_attendance_foundation.sql`.
2. In **Authentication > Users**, sign in to the app with Google and copy the
   account's user UUID.
3. In SQL Editor, grant that account the appropriate staff role:

   ```sql
   insert into public.presensi8g_staff_roles (user_id, role)
   values ('AUTH_USER_UUID', 'admin');
   ```

   Use `teacher` for a teacher who should record attendance but not manage
   student data. Only run this statement for accounts authorized by the school.
4. Export the student roster from the current spreadsheet as CSV, then import it
   into `public.presensi8g_students`. Map the columns to `nomor_qr`, `barcode`, `nama`,
   `kelas`, and optional `no_ortu`. If there is no separate barcode, use the QR
   value for both `nomor_qr` and `barcode`. Do not include photographs or face
   templates. QR numbers must be unique, ignoring case; non-empty barcodes
   must also be unique, ignoring case.
5. Keep the current Apps Script backend active and test the Supabase tables,
   staff role, and imported class data first.
6. To switch only student management, daily attendance, and daily/period
   reports to Supabase, set these build-time variables:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   VITE_ATTENDANCE_BACKEND=supabase
   ```

   Rebuild and deploy the web app after changing them. Never put a
   `service_role` key in a browser build.

The Supabase path requires an authenticated Google account with a row in
`presensi8g_staff_roles`. Row Level Security blocks anonymous users and non-staff. Student
creation, edits, and deactivation require the `admin` role; attendance is
recorded by the `record_attendance` database function using Jakarta server time
and a unique student/date constraint.

This is a staged migration: online attendance sessions, subject attendance,
holidays, and other Apps Script actions remain on Apps Script. WhatsApp
notifications are not sent for records written through Supabase until a secure
server-side integration is added. Automatic end-of-day Alpa scheduling is not
included in this foundation. Existing historical attendance is not copied
automatically; import it into `public.presensi8g_attendance` before switching
if old reports must remain available. Do not enable the Supabase flag in
production until those behavior differences and the roster import have been
reviewed.
