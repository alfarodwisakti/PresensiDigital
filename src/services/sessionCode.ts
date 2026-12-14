const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const SESSION_CODE_LENGTH = 6;
const TOKEN_REGEX = /^pds_[a-f0-9]{64}$/i;

export function generateSessionCode(): string {
  const bytes = new Uint8Array(SESSION_CODE_LENGTH);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < SESSION_CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export function normalizeSessionCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function formatSessionCode(code: string): string {
  const clean = normalizeSessionCode(code);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)} ${clean.slice(3, 6)}`;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function deriveTokenFromSessionCode(code: string): Promise<string> {
  const clean = normalizeSessionCode(code);
  const hex = await sha256Hex(`presensi8g-session-code:${clean}`);
  return `pds_${hex}`;
}

/**
 * Menerima input berupa:
 * - Kode sesi 6 karakter (contoh: "8G4K9P" atau "8G4 K9P")
 * - Token mentah ("pds_...")
 * - Tautan lengkap ("https://ayopresensi.my.id/#presensiDaring=pds_...")
 */
export async function resolveSessionInputToToken(rawInput: string): Promise<string | null> {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/presensiDaring=(pds_[a-f0-9]{64})/i);
  if (urlMatch) {
    return urlMatch[1].toLowerCase();
  }

  if (TOKEN_REGEX.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  const normalized = normalizeSessionCode(trimmed);
  if (/^[A-Z0-9]{6}$/.test(normalized)) {
    return deriveTokenFromSessionCode(normalized);
  }

  return null;
}
