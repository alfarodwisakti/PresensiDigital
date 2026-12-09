import React, { useEffect, useState } from 'react';
import { Check, Copy, Link2, Loader2, XCircle } from 'lucide-react';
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
    void getOnlineAttendanceSession(session.token).then((result) => {
      if (!active) return;
      if (!result.success || !result.attendanceSession?.active) {
        sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        setSession(null);
        setNotice({ message: result.message || 'Sesi tersimpan sudah tidak aktif.', error: true });
        return;
      }
      const refreshed = {
        ...session,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      };
      setSession(refreshed);
      sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(refreshed));
    }).catch(() => {
      if (active) setNotice({ message: 'Tidak dapat memeriksa sesi tersimpan. Periksa koneksi.', error: true });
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
      setNotice({ message: 'Sesi sudah kedaluwarsa. Buat sesi baru untuk melanjutkan.', error: true });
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
      setNotice({ message: 'Tautan sesi berhasil dibuat.', error: false });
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
      setNotice({ message: 'Tautan berhasil disalin.', error: false });
    } catch {
      setNotice({ message: 'Browser tidak mengizinkan penyalinan otomatis. Salin tautan dari kotak teks.', error: true });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-800">
          <Link2 className="h-6 w-6 text-blue-600" />
          Presensi Kelas Daring
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Buat tautan khusus untuk sesi kelas {DEFAULT_KELAS}. Tautan berakhir otomatis setelah 2 jam.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950">
          <h2 className="font-semibold">Pencocokan wajah 3D Face Mesh</h2>
          <ul className="mt-2 list-inside list-disc space-y-1 text-blue-900">
            <li>Kamera memetakan <strong>478 titik 3D Face Mesh</strong> beserta relief kedalaman Z dan pose 3D kepala siswa dalam tiga sampel stabil.</li>
            <li>Server mencocokkan kombinasi geometri kraniofasial 3D Face Mesh (64D) dan vektor wajah (128D) dengan data siswa di kelas sesi tanpa mengirim foto.</li>
            <li>Setelah topologi 3D cocok dan nama siswa ditampilkan, siswa mengonfirmasi agar presensi dicatat ke database.</li>
            <li>Validasi relief kedalaman permukaan 3D & blendshape mata/rahang membantu menolak kemiringan ekstrem atau permukaan datar tidak valid.</li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreate}
            disabled={busy || Boolean(session)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy && !session ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Buat tautan sesi
          </button>
          {session && (
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              Tutup sesi
            </button>
          )}
        </div>

        {session && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm text-slate-700">
              Sesi kelas <strong>{session.kelas}</strong> • Dibuat {formatTanggal()} • Berakhir{' '}
              {new Date(session.expiresAt).toLocaleString('id-ID')}.
            </div>
            <label htmlFor="online-attendance-link" className="block text-xs font-semibold text-slate-600">
              Tautan sesi
            </label>
            <input
              id="online-attendance-link"
              readOnly
              value={sessionUrl}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Tersalin' : 'Salin tautan'}
            </button>
          </div>
        )}

        {notice && (
          <p role={notice.error ? 'alert' : 'status'} className={`text-sm ${notice.error ? 'text-rose-700' : 'text-emerald-700'}`}>
            {notice.message}
          </p>
        )}
      </section>
    </div>
  );
};
