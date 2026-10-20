import React, { useEffect, useState } from 'react';
import { Check, GraduationCap, Loader2, Send } from 'lucide-react';
import { getOnlineAttendanceSession, submitOnlineAttendance } from '../services/api';
import type { OnlineAttendanceSession } from '../services/api';

interface PresensiDaringSiswaViewProps {
  token: string;
}

export const PresensiDaringSiswaView: React.FC<PresensiDaringSiswaViewProps> = ({ token }) => {
  const [session, setSession] = useState<OnlineAttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nomorQr, setNomorQr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<{ message: string; error: boolean } | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadSession = async () => {
      try {
        const response = await getOnlineAttendanceSession(token);
        if (!mounted) return;
        if (response.success && response.attendanceSession?.active) {
          setSession(response.attendanceSession);
        } else {
          setError(response.message || 'Tautan sesi tidak valid atau sudah kedaluwarsa.');
        }
      } catch {
        if (mounted) setError('Tidak dapat memeriksa tautan sesi. Periksa koneksi internet lalu coba lagi.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void loadSession();
    return () => {
      mounted = false;
    };
  }, [token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanNomorQr = nomorQr.trim();
    if (!cleanNomorQr || !session || submitting) return;

    setSubmitting(true);
    setSubmission(null);
    try {
      const response = await submitOnlineAttendance(token, cleanNomorQr);
      if (!response.success) {
        setSubmission({ message: response.message || 'Presensi gagal disimpan. Silakan coba lagi.', error: true });
        return;
      }
      setSubmission({
        message: response.duplicate
          ? response.message || 'Presensi siswa ini sudah tercatat hari ini.'
          : `Presensi ${response.nama || 'siswa'} berhasil dicatat dengan status ${response.status || 'Hadir'}.`,
        error: false
      });
    } catch {
      setSubmission({ message: 'Tidak dapat menghubungi server presensi. Periksa koneksi lalu coba lagi.', error: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <section className="w-full max-w-lg space-y-5 rounded-2xl border border-cyan-300/20 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Presensi Kelas Daring</h1>
            <p className="text-sm text-slate-400">Presensi Digital 8.G</p>
          </div>
        </div>

        {loading ? (
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa tautan sesi...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-xl border border-rose-300/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : session ? (
          <>
            <p className="text-sm text-slate-300">
              Tautan sesi kelas <strong>{session.kelas}</strong> aktif sampai{' '}
              {new Date(session.expiresAt).toLocaleString('id-ID')}.
            </p>
            <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-300/30 bg-emerald-950/40 p-4 text-sm text-emerald-100">
              <Check className="mt-0.5 h-5 w-5 shrink-0" />
              <p>Tautan presensi valid. Isi nomor QR milik Anda untuk mencatat kehadiran.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <label htmlFor="online-attendance-student-id" className="block text-sm font-medium text-slate-200">
                Nomor QR siswa
              </label>
              <input
                id="online-attendance-student-id"
                type="text"
                autoComplete="off"
                required
                maxLength={64}
                value={nomorQr}
                onChange={(event) => setNomorQr(event.target.value)}
                placeholder="Masukkan nomor QR pada kartu siswa"
                disabled={submitting}
                className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-400 disabled:opacity-60"
              />
              <p className="text-xs text-slate-400">
                Pastikan nomor QR benar. Jangan mengisi atas nama siswa lain; tautan bersama tidak memverifikasi identitas pengisi.
              </p>
              <button
                type="submit"
                disabled={submitting || !nomorQr.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? 'Menyimpan presensi...' : 'Kirim presensi'}
              </button>
              {submission && (
                <p
                  role={submission.error ? 'alert' : 'status'}
                  className={`text-sm ${submission.error ? 'text-rose-300' : 'text-emerald-300'}`}
                >
                  {submission.message}
                </p>
              )}
            </form>
          </>
        ) : null}
      </section>
    </main>
  );
};
