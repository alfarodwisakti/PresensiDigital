export {};

interface DenoRuntime {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
}

const runtime = (globalThis as typeof globalThis & { Deno: DenoRuntime }).Deno;
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

function respond(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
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
    return respond(500, { success: false, message: 'Login service is not configured.' });
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json() as { username?: unknown; password?: unknown };
  } catch {
    return respond(400, { success: false, message: 'Invalid request.' });
  }

  const username = String(body.username || '').trim().toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!/^[a-z0-9._-]{3,64}$/.test(username) || !password) {
    return respond(400, { success: false, message: 'Username atau password tidak valid.' });
  }

  let roleRows: Array<{ user_id: string }>;
  try {
    const rolesResponse = await fetch(
      `${projectUrl}/rest/v1/presensi8g_staff_roles?select=user_id&username=eq.${encodeURIComponent(username)}&limit=1`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          Accept: 'application/json'
        }
      }
    );
    if (!rolesResponse.ok) {
      console.error('Username lookup failed with HTTP', rolesResponse.status);
      return respond(500, { success: false, message: 'Login tidak dapat diproses.' });
    }
    roleRows = await rolesResponse.json() as Array<{ user_id: string }>;
  } catch (error) {
    console.error('Username lookup failed:', error);
    return respond(500, { success: false, message: 'Login tidak dapat diproses.' });
  }

  if (roleRows.length !== 1 || !roleRows[0].user_id) {
    return respond(401, { success: false, message: 'Username atau password salah.' });
  }

  let email: string;
  try {
    const userResponse = await fetch(
      `${projectUrl}/auth/v1/admin/users/${encodeURIComponent(roleRows[0].user_id)}`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          Accept: 'application/json'
        }
      }
    );
    if (!userResponse.ok) {
      console.error('Supabase Auth user lookup failed with HTTP', userResponse.status);
      return respond(500, { success: false, message: 'Login tidak dapat diproses.' });
    }
    const user = await userResponse.json() as { email?: unknown };
    if (typeof user.email !== 'string' || !user.email) {
      return respond(401, { success: false, message: 'Username atau password salah.' });
    }
    email = user.email;
  } catch (error) {
    console.error('Supabase Auth user lookup failed:', error);
    return respond(500, { success: false, message: 'Login tidak dapat diproses.' });
  }

  try {
    const authResponse = await fetch(`${projectUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    const authResult = await authResponse.json() as Record<string, unknown>;
    if (!authResponse.ok) {
      console.error('Supabase Auth token error:', authResponse.status, authResult);
      const errCode = String(authResult.error_code || authResult.error || '');
      if (errCode.includes('email_provider_disabled')) {
        return respond(400, {
          success: false,
          message: 'Provider Email di Supabase Authentication belum diaktifkan.'
        });
      }
      return respond(401, { success: false, message: 'Username atau password salah.' });
    }
    return respond(200, authResult);
  } catch (error) {
    console.error('Supabase Auth password verification failed:', error);
    return respond(502, { success: false, message: 'Login Supabase tidak dapat dijangkau.' });
  }
});