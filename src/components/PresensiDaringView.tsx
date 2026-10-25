import React, { useEffect, useState } from 'react';
import { Check, Copy, Link2, Loader2, UserCheck, XCircle } from 'lucide-react';
import {
  approveOnlineAttendanceRequest,
  closeOnlineAttendanceSession,
  createOnlineAttendanceSession,
  DEFAULT_KELAS,
  formatTanggal,
  getOnlineAttendanceSession,
  getPendingOnlineAttendanceRequests,
  rejectOnlineAttendanceRequest
} from '../services/api';
import type { PendingOnlineAttendanceRequest } from '../services/api';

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
  const [pendingRequests, setPendingRequests] = useState<PendingOnlineAttendanceRequest[]>([]);
  const [queueError, setQueueError] = useState('');
  const [busyRequestId, setBusyRequestId] = useState('');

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
      const restoredSession = {
        ...session,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      };
      setSession(restoredSession);
      sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(restoredSession));
    }).catch(() => {
      if (active) {
        setQueueError('Tidak dapat memeriksa sesi tersimpan. Periksa koneksi.');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setPendingRequests([]);
      return;
    }
    let active = true;
    let timer: number | undefined;
    const refreshRequests = async () => {
      try {
        const response = await getPendingOnlineAttendanceRequests(session.token);
        if (!active) return;
        if (!response.success || !Array.isArray(response.data)) {
          setQueueError(response.message || 'Gagal memuat antrean pengajuan.');
          return;
        }
        setPendingRequests(response.data);
        setQueueError('');
      } catch {
        if (active) setQueueError('Tidak dapat menghubungi server untuk memuat antrean.');
      } finally {
        if (active) timer = window.setTimeout(() => void refreshRequests(), 5000);
      }
    };
    void refreshRequests();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [session?.token]);

  useEffect(() => {
    if (!session) return;
    const timeout = Math.max(0, session.expiresAt - Date.now());
    const timer = window.setTimeout(() => {
      sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      setSession(null);
      setPendingRequests([]);
      setNotice({ message: 'Sesi sudah kedaluwarsa. Buat sesi baru untuk melanjutkan.', error: true });
    }, timeout);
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
      setSession({
        token: result.attendanceSession.token,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      });
      sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify({
        token: result.attendanceSession.token,
        kelas: result.attendanceSession.kelas,
        expiresAt: result.attendanceSession.expiresAt
      }));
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
      setPendingRequests([]);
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

  const handleRequest = async (request: PendingOnlineAttendanceRequest, approve: boolean) => {
    if (!session || busyRequestId) return;
    if (approve && !window.confirm(`Konfirmasi presensi ${request.nama} (${request.nomorQr})?`)) return;
    setBusyRequestId(request.requestId);
    try {
      const result = approve
        ? await approveOnlineAttendanceRequest(session.token, request.requestId)
        : await rejectOnlineAttendanceRequest(session.token, request.requestId);
      if (!result.success) {
        setNotice({ message: result.message || 'Pengajuan tidak dapat diproses.', error: true });
        return;
      }
      setNotice({
        message: result.message || (approve ? 'Pengajuan dikonfirmasi.' : 'Pengajuan ditolak.'),
        error: false
      });
      const refreshed = await getPendingOnlineAttendanceRequests(session.token);
      if (refreshed.success && Array.isArray(refreshed.data)) {
        setPendingRequests(refreshed.data);
        setQueueError('');
      } else {
        setQueueError(refreshed.message || 'Gagal memperbarui antrean.');
      }
    } catch {
      setNotice({ message: 'Tidak dapat menghubungi server untuk memproses pengajuan.', error: true });
    } finally {
      setBusyRequestId('');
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
          <h2 className="font-semibold">Cara kerja presensi</h2>
          <ul className="mt-2 list-inside list-disc space-y-1 text-blue-900">
            <li>Siswa memasukkan QR/barcode, lalu kamera hanya memeriksa satu wajah berada pada posisi yang sesuai.</li>
            <li>Pengajuan masuk ke antrean; presensi baru dicatat setelah guru pembuat sesi memeriksa dan mengonfirmasi.</li>
            <li>Gambar tidak dikirim. Deteksi kamera bukan verifikasi identitas dan tidak mencegah pemalsuan; guru tetap harus mengawasi siswa.</li>
            <li>QR/barcode dan satu catatan per siswa per hari divalidasi server. Tautan sesi tetap dapat dibagikan.</li>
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

        {session && (
          <section aria-labelledby="pending-online-attendance-title" className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="pending-online-attendance-title" className="font-semibold text-slate-800">
                Pengajuan menunggu konfirmasi ({pendingRequests.length})
              </h2>
              <span className="text-xs text-slate-500">Diperbarui otomatis tiap 5 detik</span>
            </div>
            {queueError && <p role="alert" className="text-sm text-rose-700">{queueError}</p>}
            {pendingRequests.length === 0 ? (
              <p className="text-sm text-slate-600">Belum ada pengajuan untuk sesi ini.</p>
            ) : (
              <ul className="space-y-2">
                {pendingRequests.map((request) => (
                  <li key={request.requestId} className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">{request.nama}</p>
                      <p className="text-xs text-slate-500">
                        QR {request.nomorQr} • {new Date(request.submittedAt).toLocaleTimeString('id-ID')}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => void handleRequest(request, false)}
                        disabled={Boolean(busyRequestId)}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRequest(request, true)}
                        disabled={Boolean(busyRequestId)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busyRequestId === request.requestId
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : <UserCheck className="h-3.5 w-3.5" />}
                        Konfirmasi & catat
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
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
