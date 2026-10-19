import React, { useState } from 'react';
import { AlertTriangle, Check, Copy, Link2, Loader2, XCircle } from 'lucide-react';
import {
  closeOnlineAttendanceSession,
  createOnlineAttendanceSession,
  DEFAULT_KELAS,
  formatTanggal
} from '../services/api';

interface ActiveSession {
  token: string;
  kelas: string;
  expiresAt: number;
}

export const PresensiDaringView: React.FC = () => {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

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
      setSession({
        token: result.attendanceSession.token,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      });
      setNotice({ message: 'Tautan sesi dibuat. Siswa belum dapat menyelesaikan presensi wajah karena layanan pencocokan belum tersedia.', error: false });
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
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Pencocokan wajah mandiri belum dikonfigurasi. Tautan yang dibuat saat ini hanya menyiapkan sesi;
            sistem tidak akan meminta foto, memeriksa tanggal lahir, atau mencatat kehadiran siswa.
          </p>
        </div>

        <section aria-labelledby="face-enrollment-title" className="space-y-3 rounded-xl border border-slate-200 p-4">
          <div>
            <h2 id="face-enrollment-title" className="font-semibold text-slate-800">
              Pendaftaran data wajah
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Belum aktif. Form ini dinonaktifkan; aplikasi tidak mengambil atau mengirim foto wajah.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-slate-600">
              Nomor QR siswa
              <input
                type="text"
                disabled
                placeholder="Tersedia setelah backend siap"
                className="w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-600">
              Foto wajah
              <input
                type="file"
                accept="image/*"
                capture="user"
                disabled
                className="w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm disabled:cursor-not-allowed"
              />
            </label>
          </div>
          <button
            type="button"
            disabled
            className="rounded-lg bg-slate-300 px-3 py-2 text-sm font-semibold text-slate-600"
          >
            Daftarkan wajah (belum aktif)
          </button>
        </section>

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
              {new Date(session.expiresAt).toLocaleString('id-ID')}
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
