export {};

interface DenoRuntime {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
}

interface StaffRoleRow {
  user_id: string;
  username: string | null;
  role: 'admin' | 'teacher';
  display_name?: string | null;
  created_at?: string;
}

interface BulkAccountInput {
  username?: unknown;
  password?: unknown;
  nama?: unknown;
  role?: unknown;
}

interface BulkAccountResult {
  username: string;
  nama: string;
  status: 'created' | 'skipped' | 'failed';
  message?: string;
}

const runtime = (globalThis as typeof globalThis & { Deno: DenoRuntime }).Deno;
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

const USERNAME_PATTERN = /^[a-z0-9._-]{3,64}$/;
const INTERNAL_EMAIL_DOMAIN = 'staff.presensi8g.local';

function respond(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function normalizeUsername(value: unknown): string {
  return String(value || '').trim().toLowerCase();
}

function normalizeRole(value: unknown): 'admin' | 'teacher' | null {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw || raw === 'teacher' || raw === 'guru') return 'teacher';
  if (raw === 'admin') return 'admin';
  return null;
}

function internalEmailForUsername(username: string): string {
  return `${username}@${INTERNAL_EMAIL_DOMAIN}`;
}

async function requireAdminCaller(
  request: Request,
  projectUrl: string,
  anonKey: string,
  serviceKey: string
): Promise<{ userId: string } | { error: Response }> {
  const authHeader = request.headers.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    return { error: respond(401, { success: false, message: 'Autentikasi admin diperlukan.' }) };
  }

  const accessToken = match[1].trim();
  const userRes = await fetch(`${projectUrl}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`
    }
  });
  if (!userRes.ok) {
    return { error: respond(401, { success: false, message: 'Sesi login tidak valid atau sudah berakhir.' }) };
  }

  const user = await userRes.json() as { id?: string };
  if (!user?.id) {
    return { error: respond(401, { success: false, message: 'Pengguna tidak dikenali.' }) };
  }

  const roleRes = await fetch(
    `${projectUrl}/rest/v1/presensi8g_staff_roles?select=role&user_id=eq.${encodeURIComponent(user.id)}&limit=1`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Accept: 'application/json'
      }
    }
  );
  if (!roleRes.ok) {
    return { error: respond(500, { success: false, message: 'Gagal memverifikasi peran admin.' }) };
  }

  const rows = await roleRes.json() as Array<{ role?: string }>;
  if (rows.length !== 1 || rows[0].role !== 'admin') {
    return { error: respond(403, { success: false, message: 'Hanya admin yang dapat mengelola akun petugas.' }) };
  }

  return { userId: user.id };
}

async function createSingleAccount(
  projectUrl: string,
  serviceHeaders: Record<string, string>,
  username: string,
  password: string,
  nama: string,
  role: 'admin' | 'teacher'
): Promise<{ ok: boolean; message?: string }> {
  const createAuthRes = await fetch(`${projectUrl}/auth/v1/admin/users`, {
    method: 'POST',
    headers: serviceHeaders,
    body: JSON.stringify({
      email: internalEmailForUsername(username),
      password,
      email_confirm: true,
      user_metadata: {
        full_name: nama,
        username
      }
    })
  });

  const createdUser = await createAuthRes.json() as { id?: string; msg?: string; message?: string };
  if (!createAuthRes.ok || !createdUser?.id) {
    return {
      ok: false,
      message: createdUser?.msg || createdUser?.message || 'Gagal membuat akun di Supabase Auth.'
    };
  }

  const insertRoleRes = await fetch(`${projectUrl}/rest/v1/presensi8g_staff_roles`, {
    method: 'POST',
    headers: {
      ...serviceHeaders,
      Prefer: 'return=representation'
    },
    body: JSON.stringify({
      user_id: createdUser.id,
      role,
      username,
      display_name: nama
    })
  });

  if (!insertRoleRes.ok) {
    await fetch(`${projectUrl}/auth/v1/admin/users/${encodeURIComponent(createdUser.id)}`, {
      method: 'DELETE',
      headers: serviceHeaders
    });
    return { ok: false, message: 'Gagal menyimpan role akun petugas.' };
  }

  return { ok: true };
}

runtime.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') {
    return respond(405, { success: false, message: 'Method not allowed.' });
  }

  const projectUrl = runtime.env.get('SUPABASE_URL')?.trim().replace(/\/+$/, '');
  const anonKey = runtime.env.get('SUPABASE_ANON_KEY')?.trim();
  const serviceKey = runtime.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();
  if (!projectUrl || !anonKey || !serviceKey) {
    return respond(500, { success: false, message: 'Layanan manajemen akun belum dikonfigurasi.' });
  }

  const caller = await requireAdminCaller(request, projectUrl, anonKey, serviceKey);
  if ('error' in caller) return caller.error;

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return respond(400, { success: false, message: 'Permintaan tidak valid.' });
  }

  const action = String(body.action || '').trim();
  const serviceHeaders = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };

  if (action === 'list') {
    const res = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=user_id,username,role,display_name,created_at&order=created_at.asc`,
      { headers: serviceHeaders }
    );
    if (!res.ok) {
      return respond(500, { success: false, message: 'Gagal memuat daftar akun petugas.' });
    }
    const rows = await res.json() as StaffRoleRow[];
    const accounts = rows
      .filter((row) => typeof row.username === 'string' && row.username.trim().length > 0)
      .map((row) => ({
        username: row.username as string,
        nama: (row.display_name || row.username || '').trim(),
        role: row.role,
        createdAt: row.created_at
      }));
    return respond(200, { success: true, data: accounts });
  }

  if (action === 'create') {
    const username = normalizeUsername(body.username);
    const password = typeof body.password === 'string' ? body.password : '';
    const nama = String(body.nama || '').trim();
    const role = normalizeRole(body.role);

    if (!USERNAME_PATTERN.test(username)) {
      return respond(400, {
        success: false,
        message: 'Username harus 3-64 karakter (huruf kecil, angka, titik, garis bawah, atau tanda hubung).'
      });
    }
    if (password.length < 6) {
      return respond(400, { success: false, message: 'Kata sandi minimal 6 karakter.' });
    }
    if (!nama) {
      return respond(400, { success: false, message: 'Nama lengkap wajib diisi.' });
    }
    if (!role) {
      return respond(400, { success: false, message: 'Peran harus berupa admin atau teacher.' });
    }

    const existingRes = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=username&username=eq.${encodeURIComponent(username)}&limit=1`,
      { headers: serviceHeaders }
    );
    if (!existingRes.ok) {
      return respond(500, { success: false, message: 'Gagal memeriksa ketersediaan username.' });
    }
    const existing = await existingRes.json() as Array<{ username: string }>;
    if (existing.length > 0) {
      return respond(409, { success: false, message: `Username "${username}" sudah digunakan.` });
    }

    const created = await createSingleAccount(projectUrl, serviceHeaders, username, password, nama, role);
    if (!created.ok) {
      return respond(400, { success: false, message: created.message });
    }

    return respond(200, {
      success: true,
      data: { username, nama, role }
    });
  }

  if (action === 'bulk_create') {
    const rawList = Array.isArray(body.accounts) ? (body.accounts as BulkAccountInput[]) : [];
    if (rawList.length === 0) {
      return respond(400, { success: false, message: 'Daftar akun untuk diimpor kosong.' });
    }
    if (rawList.length > 100) {
      return respond(400, { success: false, message: 'Maksimal 100 akun dalam sekali impor.' });
    }

    const existingRes = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=username`,
      { headers: serviceHeaders }
    );
    if (!existingRes.ok) {
      return respond(500, { success: false, message: 'Gagal memeriksa daftar username yang sudah ada.' });
    }
    const existingRows = await existingRes.json() as Array<{ username: string | null }>;
    const usedUsernames = new Set(
      existingRows
        .map((r) => (r.username || '').trim().toLowerCase())
        .filter(Boolean)
    );

    const results: BulkAccountResult[] = [];
    let createdCount = 0;
    let skippedCount = 0;
    let failedCount = 0;

    for (const item of rawList) {
      const username = normalizeUsername(item?.username);
      const password = typeof item?.password === 'string' ? item.password : '';
      const nama = String(item?.nama || '').trim();
      const role = normalizeRole(item?.role);

      if (!USERNAME_PATTERN.test(username)) {
        failedCount += 1;
        results.push({
          username: username || '(kosong)',
          nama: nama || '-',
          status: 'failed',
          message: 'Format username tidak valid (3-64 karakter huruf kecil/angka/._-).'
        });
        continue;
      }
      if (!nama) {
        failedCount += 1;
        results.push({ username, nama: '-', status: 'failed', message: 'Nama lengkap kosong.' });
        continue;
      }
      if (password.length < 6) {
        failedCount += 1;
        results.push({ username, nama, status: 'failed', message: 'Kata sandi kurang dari 6 karakter.' });
        continue;
      }
      if (!role) {
        failedCount += 1;
        results.push({ username, nama, status: 'failed', message: 'Peran harus teacher/guru atau admin.' });
        continue;
      }
      if (usedUsernames.has(username)) {
        skippedCount += 1;
        results.push({ username, nama, status: 'skipped', message: 'Username sudah terdaftar.' });
        continue;
      }

      const created = await createSingleAccount(projectUrl, serviceHeaders, username, password, nama, role);
      if (created.ok) {
        usedUsernames.add(username);
        createdCount += 1;
        results.push({ username, nama, status: 'created' });
      } else {
        failedCount += 1;
        results.push({ username, nama, status: 'failed', message: created.message });
      }
    }

    return respond(200, {
      success: true,
      data: {
        created: createdCount,
        skipped: skippedCount,
        failed: failedCount,
        results
      }
    });
  }

  if (action === 'update') {
    const username = normalizeUsername(body.username);
    if (!USERNAME_PATTERN.test(username)) {
      return respond(400, { success: false, message: 'Username tidak valid.' });
    }

    const lookupRes = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=user_id,role,display_name&username=eq.${encodeURIComponent(username)}&limit=1`,
      { headers: serviceHeaders }
    );
    if (!lookupRes.ok) {
      return respond(500, { success: false, message: 'Gagal mencari akun petugas.' });
    }
    const found = await lookupRes.json() as StaffRoleRow[];
    if (found.length !== 1) {
      return respond(404, { success: false, message: `Akun "${username}" tidak ditemukan.` });
    }

    const target = found[0];
    const nextNama = typeof body.nama === 'string' && body.nama.trim()
      ? body.nama.trim()
      : (target.display_name || username);
    const nextRole = body.role === 'admin' || body.role === 'teacher' ? body.role : target.role;
    const nextPassword = typeof body.password === 'string' ? body.password : '';

    if (target.user_id === caller.userId && nextRole !== 'admin') {
      return respond(400, {
        success: false,
        message: 'Tidak dapat menurunkan peran akun admin yang sedang dipakai login.'
      });
    }
    if (nextPassword && nextPassword.length < 6) {
      return respond(400, { success: false, message: 'Kata sandi baru minimal 6 karakter.' });
    }

    const authPatch: Record<string, unknown> = {
      user_metadata: {
        full_name: nextNama,
        username
      }
    };
    if (nextPassword) authPatch.password = nextPassword;

    const updateAuthRes = await fetch(
      `${projectUrl}/auth/v1/admin/users/${encodeURIComponent(target.user_id)}`,
      {
        method: 'PUT',
        headers: serviceHeaders,
        body: JSON.stringify(authPatch)
      }
    );
    if (!updateAuthRes.ok) {
      return respond(500, { success: false, message: 'Gagal memperbarui kredensial akun.' });
    }

    const updateRoleRes = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?user_id=eq.${encodeURIComponent(target.user_id)}`,
      {
        method: 'PATCH',
        headers: serviceHeaders,
        body: JSON.stringify({
          role: nextRole,
          display_name: nextNama
        })
      }
    );
    if (!updateRoleRes.ok) {
      return respond(500, { success: false, message: 'Gagal memperbarui peran atau nama akun.' });
    }

    return respond(200, {
      success: true,
      data: { username, nama: nextNama, role: nextRole }
    });
  }

  if (action === 'delete') {
    const username = normalizeUsername(body.username);
    if (!USERNAME_PATTERN.test(username)) {
      return respond(400, { success: false, message: 'Username tidak valid.' });
    }

    const lookupRes = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=user_id&username=eq.${encodeURIComponent(username)}&limit=1`,
      { headers: serviceHeaders }
    );
    if (!lookupRes.ok) {
      return respond(500, { success: false, message: 'Gagal mencari akun petugas.' });
    }
    const found = await lookupRes.json() as Array<{ user_id: string }>;
    if (found.length !== 1) {
      return respond(404, { success: false, message: `Akun "${username}" tidak ditemukan.` });
    }

    if (found[0].user_id === caller.userId) {
      return respond(400, {
        success: false,
        message: 'Tidak dapat menghapus akun yang sedang dipakai login.'
      });
    }

    const delRes = await fetch(
      `${projectUrl}/auth/v1/admin/users/${encodeURIComponent(found[0].user_id)}`,
      {
        method: 'DELETE',
        headers: serviceHeaders
      }
    );
    if (!delRes.ok) {
      return respond(500, { success: false, message: 'Gagal menghapus akun petugas.' });
    }

    return respond(200, { success: true });
  }

  return respond(400, { success: false, message: `Aksi "${action}" tidak dikenali.` });
});
