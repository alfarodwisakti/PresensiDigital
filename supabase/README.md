# Supabase configuration

The migration includes student and attendance tables, but the application
currently sends attendance requests to Apps Script/Google Sheets. These
Supabase tables are not used by `src/services/api.ts`. Supabase authentication
and staff-role lookup remain separate.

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
4. Do not import the student roster or attendance history into the Supabase
   attendance tables for the current application flow; the app reads and writes
   those records through Apps Script/Google Sheets.
5. Keep the Apps Script Web App URL configured in the application settings for
   student management, attendance, and reports. Setting
   `VITE_ATTENDANCE_BACKEND=supabase` does not switch those requests to Supabase.

The Supabase role lookup requires an authenticated Google account with a row in
`presensi8g_staff_roles`. Never put a `service_role` key in a browser build.

Online attendance sessions, subject attendance, holidays, and other Apps Script
actions also remain on Apps Script. Historical attendance stays in the
spreadsheet; no records are copied into `public.presensi8g_attendance`.
