export interface WhatsAppSendResult {
  success: boolean;
  message: string;
}

export interface SendAttendanceWhatsAppParams {
  nama: string;
  status: string;
  noHp: string | null | undefined;
  jam?: string;
  tanggal?: string;
}

const runtime = (globalThis as typeof globalThis & {
  Deno: { env: { get(name: string): string | undefined } };
}).Deno;

const FONNTE_API_URL = 'https://api.fonnte.com/send';

export function normalizeWhatsAppNumber(
  noHp: string | null | undefined
): { success: true; target: string; countryCode?: string } | { success: false; message: string } {
  const raw = String(noHp ?? '').trim();
  const hasPlusPrefix = /^\s*\+/.test(raw);
  const has00Prefix = /^\s*00/.test(raw);
  let digits = raw.replace(/\D/g, '');

  if (!digits) {
    return { success: false, message: 'Nomor WhatsApp wali murid kosong atau tidak valid.' };
  }
  if (has00Prefix) digits = digits.slice(2);

  const validIndonesianMobile = (nationalNumber: string) =>
    nationalNumber.charAt(0) === '8' && nationalNumber.length >= 9 && nationalNumber.length <= 12;

  if (digits.startsWith('62')) {
    if (!validIndonesianMobile(digits.slice(2))) {
      return { success: false, message: 'Nomor Indonesia tidak valid. Gunakan format 08... atau 628....' };
    }
    return { success: true, target: digits };
  }

  if (hasPlusPrefix || has00Prefix) {
    if (digits.startsWith('1') && digits.length === 11) {
      return { success: true, target: digits, countryCode: '1' };
    }
    return {
      success: false,
      message: 'Format internasional tidak didukung. Gunakan nomor Indonesia 08.../628....'
    };
  }

  if (digits.startsWith('0')) {
    const nationalNumber = digits.slice(1);
    if (!validIndonesianMobile(nationalNumber)) {
      return { success: false, message: 'Nomor Indonesia tidak valid. Gunakan format 08... atau 628....' };
    }
    return { success: true, target: `62${nationalNumber}` };
  }

  if (validIndonesianMobile(digits)) {
    return { success: true, target: `62${digits}` };
  }

  if (digits.startsWith('1') && digits.length === 11) {
    return { success: true, target: digits, countryCode: '1' };
  }

  return {
    success: false,
    message: 'Format nomor tidak valid. Gunakan nomor Indonesia 08... atau 628....'
  };
}

export function getWibTimeStrings(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(new Date());
  const read = (type: string) => parts.find((p) => p.type === type)?.value || '00';
  return {
    date: `${read('day')}-${read('month')}-${read('year')}`,
    time: `${read('hour')}:${read('minute')}`
  };
}

function buildAttendanceMessage(params: SendAttendanceWhatsAppParams): string {
  const wib = getWibTimeStrings();
  const jam = (params.jam || wib.time).slice(0, 5);
  const tanggal = params.tanggal || wib.date;
  const customTemplate = (runtime.env.get('WA_TEMPLATE') || '').trim();

  if (customTemplate) {
    return customTemplate
      .replace(/\{nama\}/g, params.nama)
      .replace(/\{status\}/g, params.status)
      .replace(/\{jam\}/g, jam)
      .replace(/\{tanggal\}/g, tanggal);
  }

  return (
    `Yth. Wali Murid,\n\n` +
    `Anak Anda *${params.nama}* telah presensi *${params.status}* pada jam ${jam} WIB (${tanggal}).\n\n` +
    `Terima kasih.\n- Presensi Digital Kelas 8.G SMPN 18 Padang`
  );
}

export async function sendFonnteWhatsApp(
  params: SendAttendanceWhatsAppParams
): Promise<WhatsAppSendResult> {
  const token = (runtime.env.get('FONNTE_TOKEN') || runtime.env.get('WA_TOKEN') || '').trim();
  if (!token) {
    return {
      success: false,
      message: 'Secret FONNTE_TOKEN belum diatur di Supabase Edge Functions.'
    };
  }

  const normalized = normalizeWhatsAppNumber(params.noHp);
  if (normalized.success === false) {
    return { success: false, message: normalized.message };
  }

  const message = buildAttendanceMessage(params);
  const form = new FormData();
  form.append('target', normalized.target);
  form.append('message', message);
  if (normalized.countryCode) {
    form.append('countryCode', normalized.countryCode);
  }

  try {
    const response = await fetch(FONNTE_API_URL, {
      method: 'POST',
      headers: { Authorization: token },
      body: form
    });

    const text = await response.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = null;
    }

    const accepted =
      response.ok &&
      parsed !== null &&
      (parsed.status === true || parsed.status === 'true' || parsed.success === true);

    if (accepted) {
      return { success: true, message: 'Permintaan pesan diterima Fonnte dan masuk antrean.' };
    }

    const apiMessage = parsed && (parsed.reason || parsed.message || parsed.error);
    return {
      success: false,
      message: apiMessage
        ? `Fonnte menolak permintaan: ${String(apiMessage)}`
        : `Fonnte gagal memproses permintaan (HTTP ${response.status}).`
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      message: `Gagal menghubungi server Fonnte: ${detail}`
    };
  }
}
