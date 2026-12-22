import { sendFonnteWhatsApp } from '../_shared/fonnte.ts';

const runtime = (globalThis as typeof globalThis & {
  Deno: {
    env: { get(name: string): string | undefined };
    serve(handler: (request: Request) => Response | Promise<Response>): void;
  };
}).Deno;

const supabaseUrl = (runtime.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
const anonKey = runtime.env.get('SUPABASE_ANON_KEY') || '';
const serviceKey = runtime.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

function respond(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

async function verifyAuthenticatedStaff(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ') || !supabaseUrl || !anonKey || !serviceKey) {
    return false;
  }

  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: authHeader
    }
  });
  if (!userRes.ok) return false;
  const user = (await userRes.json()) as { id?: string };
  if (!user?.id) return false;

  const roleRes = await fetch(
    `${supabaseUrl}/rest/v1/presensi8g_staff_roles?select=role&user_id=eq.${encodeURIComponent(user.id)}&limit=1`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`
      }
    }
  );
  if (!roleRes.ok) return false;
  const roles = (await roleRes.json()) as Array<{ role?: string }>;
  return roles.length > 0 && (roles[0].role === 'admin' || roles[0].role === 'teacher');
}

runtime.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return respond(405, { success: false, message: 'Metode tidak diizinkan.' });
  }

  try {
    const isStaff = await verifyAuthenticatedStaff(request.headers.get('Authorization'));
    if (!isStaff) {
      return respond(401, {
        success: false,
        message: 'Hanya petugas/guru yang login yang dapat mengirim notifikasi WhatsApp.'
      });
    }

    const body = (await request.json().catch(() => ({}))) as {
      nomorQr?: string;
      nama?: string;
      status?: string;
      jam?: string;
      tanggal?: string;
    };

    const nomorQr = String(body.nomorQr || '').trim().replace(/[^\w.\- ]/g, '');
    const status = String(body.status || 'Hadir').trim();
    if (!nomorQr) {
      return respond(400, { success: false, message: 'nomorQr wajib diisi.' });
    }

    const studentRes = await fetch(
      `${supabaseUrl}/rest/v1/presensi8g_students?select=nama,no_ortu&or=(nomor_qr.ilike.${encodeURIComponent(nomorQr)},barcode.ilike.${encodeURIComponent(nomorQr)})&limit=1`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`
        }
      }
    );

    if (!studentRes.ok) {
      return respond(500, { success: false, message: 'Gagal membaca nomor wali murid dari Supabase.' });
    }

    const students = (await studentRes.json()) as Array<{ nama?: string; no_ortu?: string | null }>;
    const student = students[0];
    if (!student) {
      return respond(404, { success: false, message: 'Data siswa tidak ditemukan di Supabase.' });
    }

    const result = await sendFonnteWhatsApp({
      nama: String(body.nama || student.nama || 'Siswa'),
      status,
      noHp: student.no_ortu,
      jam: body.jam,
      tanggal: body.tanggal
    });

    return respond(200, { ...result });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return respond(500, { success: false, message: `Gagal memproses pengiriman WhatsApp: ${detail}` });
  }
});
