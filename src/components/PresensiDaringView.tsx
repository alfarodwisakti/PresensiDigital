import React, { useEffect, useState } from 'react';
import { Check, Copy, Globe, Link2, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import {
  closeOnlineAttendanceSession,
  createOnlineAttendanceSession,
  DEFAULT_KELAS,
  formatTanggal,
  getOnlineAttendanceSession
} from '../services/api';

interface ActiveSession {
  token: string;
  kelas: string;
  expiresAt: number;
}

const ACTIVE_SESSION_STORAGE_KEY = 'presensi_online_active_session';

function readStoredSession(): ActiveSession | null {
  try {
    const raw = sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw);
    if (
      typeof stored?.token !== 'string' ||
      typeof stored?.kelas !== 'string' ||
      typeof stored?.expiresAt !== 'number'
    ) {
      sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      return null;
    }
    return stored;
  } catch {
    sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    return null;
  }
}

export const PresensiDaringView: React.FC = () => {
  const [session, setSession] = useState<ActiveSession | null>(readStoredSession);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!session) return;
    let active = true;
    void getOnlineAttendanceSession(session.token)
      .then((result) => {
        if (!active) return;
        if (!result.success || !result.attendanceSession?.active) {
          sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          setSession(null);
          setNotice({
            message: result.message || 'Sesi tersimpan sudah tidak aktif.',
            error: true
          });
          return;
        }
        const refreshed = {
          ...session,
          kelas: result.attendanceSession.kelas,
          expiresAt: result.attendanceSession.expiresAt
        };
        setSession(refreshed);
        sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(refreshed));
      })
      .catch(() => {
        if (active)
          setNotice({
            message: 'Tidak dapat memeriksa sesi tersimpan. Periksa koneksi.',
            error: true
          });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      setSession(null);
      setNotice({
        message: 'Sesi sudah kedaluwarsa. Buat sesi baru untuk melanjutkan.',
        error: true
      });
    }, Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [session?.token, session?.expiresAt]);

  const sessionUrl = session
    ? `${window.location.origin}${window.location.pathname}#presensiDaring=${encodeURIComponent(session.token)}`
    : '';

  const handleCreate = async () => {
    setBusy(true);
    setNotice(null);
    setCopied(false);
    try {
      const result = await createOnlineAttendanceSession(DEFAULT_KELAS);
      if (!result.success || !result.attendanceSession?.token) {
        setNotice({ message: result.message || 'Gagal membuat tautan sesi.', error: true });
        return;
      }
      const nextSession = {
        token: result.attendanceSession.token,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      };
      setSession(nextSession);
      sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      setNotice({ message: 'Tautan sesi 3D Face Mesh berhasil dibuat.', error: false });
    } catch {
      setNotice({ message: 'Tidak dapat menghubungi server presensi.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleClose = async () => {
    if (!session) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await closeOnlineAttendanceSession(session.token);
      if (!result.success) {
        setNotice({ message: result.message || 'Gagal menutup sesi.', error: true });
        return;
      }
      setSession(null);
      sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      setNotice({ message: 'Tautan sesi sudah ditutup.', error: false });
    } catch {
      setNotice({ message: 'Tidak dapat menghubungi server untuk menutup sesi.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sessionUrl);
      setCopied(true);
      setNotice({ message: 'Tautan berhasil disalin ke papan klip.', error: false });
    } catch {
      setNotice({
        message: 'Browser membatasi salin otomatis. Salin tautan secara manual dari kolom teks.',
        error: true
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
          Verifikasi Jarak Jauh
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-extrabold text-white sm:text-3xl">
          <Globe aria-hidden="true" className="h-7 w-7 text-cyan-300" />
          Presensi Kelas Daring
        </h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Buat tautan sesi khusus kelas {DEFAULT_KELAS} dengan pemindaian biometrik 3D Face Mesh (berlaku 2 jam).
        </p>
      </header>

      <section className="surface-card space-y-5 rounded-3xl p-6">
        <div className="surface-subcard rounded-2xl p-4 text-sm text-slate-200">
          <h2 className="flex items-center gap-2 font-bold text-cyan-200">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-cyan-300" />
            Alur Verifikasi 3D Face Mesh Daring
          </h2>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <li className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              <span>
                Kamera perangkat siswa (tersedia mode <strong className="text-white">Layar Penuh</strong> untuk HP &amp; laptop) memetakan <strong>478 titik 3D Face Mesh</strong> dalam tiga sampel beruntun.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              <span>
                Server mencocokkan kombinasi geometri kraniofasial 3D (64D) dan vektor wajah (128D) tanpa mengirim foto wajah siswa.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
              <span>
                Setelah identitas cocok, siswa mengonfirmasi nama mereka sebelum kehadiran dicatat resmi.
              </span>
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreate}
            disabled={busy || Boolean(session)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_10px_26px_rgba(34,211,238,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy && !session ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Link2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span>Buat Tautan Sesi</span>
          </button>

          {session && (
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/15 px-4 py-2.5 text-sm font-bold text-rose-200 ring-1 ring-inset ring-rose-400/30 transition hover:bg-rose-500/25 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle aria-hidden="true" className="h-4 w-4" />
              )}
              <span>Tutup Sesi</span>
            </button>
          )}
        </div>

        {session && (
          <div className="surface-subcard space-y-3 rounded-2xl p-4">
            <div className="text-xs text-slate-300 sm:text-sm">
              Sesi kelas <strong className="text-white">{session.kelas}</strong> • Dibuat{' '}
              {formatTanggal()} • Berakhir{' '}
              <span className="font-mono text-cyan-200">
                {new Date(session.expiresAt).toLocaleString('id-ID')}
              </span>
            </div>
            <label
              htmlFor="online-attendance-link"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Tautan Sesi Aktif
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="online-attendance-link"
                readOnly
                value={sessionUrl}
                className="min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-950/80 px-3.5 py-2.5 font-mono text-xs text-cyan-100"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white/[0.08] px-4 py-2.5 text-xs font-bold text-white ring-1 ring-inset ring-white/15 transition hover:bg-white/[0.15]"
              >
                {copied ? (
                  <Check aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Copy aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                )}
                <span>{copied ? 'Tersalin' : 'Salin Tautan'}</span>
              </button>
            </div>
          </div>
        )}

        {notice && (
          <p
            role={notice.error ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold sm:text-sm ${
              notice.error
                ? 'border-rose-400/30 bg-rose-500/12 text-rose-200'
                : 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200'
            }`}
          >
            {notice.message}
          </p>
        )}
      </section>
    </div>
  );
};
