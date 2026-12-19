import { getPublicWebOrigin } from '../services/nativeBridge';
import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Globe, KeyRound, Link2, Loader2, MessageCircle, QrCode, ShieldCheck, XCircle } from 'lucide-react';
import { formatSessionCode } from '../services/sessionCode';
import { resolveSubjectKey } from '../services/subjectThemes';
import {
  closeOnlineAttendanceSession,
  createOnlineAttendanceSession,
  DEFAULT_KELAS,
  getTeacherSchedule,
  isTeacherRole,
  getOnlineAttendanceSession
} from '../services/api';
import type { TeachingSchedule } from '../types';

interface ActiveSession {
  token: string;
  sessionCode?: string;
  kelas: string;
  startsAt: number;
  expiresAt: number;
  attendanceMode: 'perMapel' | 'harian';
  mapel?: string;
  guru?: string;
}

interface PresensiDaringViewProps {
  userRole: string;
  currentUsername?: string;
}

const ACTIVE_SESSION_STORAGE_PREFIX = 'presensi_online_active_session';

function getSessionStorageKey(username?: string): string {
  const clean = (username || '').trim().toLowerCase();
  return clean ? `${ACTIVE_SESSION_STORAGE_PREFIX}:${clean}` : ACTIVE_SESSION_STORAGE_PREFIX;
}

function getScheduleKey(schedule: TeachingSchedule): string {
  return `${schedule.mapel.trim().toLowerCase()}|${schedule.kelas.trim().toLowerCase()}`;
}

function toWibDateTimeInput(timestamp: number): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date(timestamp));
  const value = (type: string) => parts.find((part) => part.type === type)?.value || '';
  return `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`;
}

function parseWibDateTimeInput(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}:00+07:00`);
  return Number.isFinite(timestamp) && toWibDateTimeInput(timestamp) === value ? timestamp : null;
}

function formatWibDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(new Date(timestamp));
}

function readStoredSession(storageKey: string): ActiveSession | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const stored = JSON.parse(raw);
    if (
      typeof stored?.token !== 'string' ||
      typeof stored?.kelas !== 'string' ||
      typeof stored?.expiresAt !== 'number'
    ) {
      sessionStorage.removeItem(storageKey);
      return null;
    }
    return {
      ...stored,
      startsAt: typeof stored.startsAt === 'number' ? stored.startsAt : Date.now(),
      attendanceMode: stored.attendanceMode === 'perMapel' ? 'perMapel' : 'harian'
    };
  } catch {
    sessionStorage.removeItem(storageKey);
    return null;
  }
}

export const PresensiDaringView: React.FC<PresensiDaringViewProps> = ({ userRole, currentUsername }) => {
  const isTeacher = isTeacherRole(userRole);
  const storageKey = getSessionStorageKey(currentUsername);
  const [session, setSession] = useState<ActiveSession | null>(() => readStoredSession(storageKey));

  useEffect(() => {
    setSession(readStoredSession(storageKey));
  }, [storageKey]);
  const [teacherSchedules, setTeacherSchedules] = useState<TeachingSchedule[]>([]);
  const [selectedScheduleKey, setSelectedScheduleKey] = useState('');
  const [loadingSchedules, setLoadingSchedules] = useState(isTeacher);
  const [scheduleError, setScheduleError] = useState('');
  const [startsAtInput, setStartsAtInput] = useState(() =>
    toWibDateTimeInput(Date.now() + 5 * 60 * 1000)
  );
  const [expiresAtInput, setExpiresAtInput] = useState(() =>
    toWibDateTimeInput(Date.now() + 2 * 60 * 60 * 1000)
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [qrCodeError, setQrCodeError] = useState('');
  const selectedSchedule =
    teacherSchedules.find((schedule) => getScheduleKey(schedule) === selectedScheduleKey) || null;

  useEffect(() => {
    if (!isTeacher) return;
    let active = true;
    void getTeacherSchedule()
      .then((result) => {
        if (!active) return;
        if (!result.success || !Array.isArray(result.data)) {
          setTeacherSchedules([]);
          setScheduleError(result.message || 'Jadwal mengajar Guru tidak dapat dimuat.');
          return;
        }
        const uniqueSchedules = result.data.filter(
          (schedule, index, schedules) =>
            schedules.findIndex((candidate) => getScheduleKey(candidate) === getScheduleKey(schedule)) ===
            index
        );
        setTeacherSchedules(uniqueSchedules);
        setSelectedScheduleKey((current) =>
          uniqueSchedules.some((schedule) => getScheduleKey(schedule) === current)
            ? current
            : uniqueSchedules[0]
              ? getScheduleKey(uniqueSchedules[0])
              : ''
        );
        setScheduleError('');
      })
      .catch(() => {
        if (active) {
          setTeacherSchedules([]);
          setScheduleError('Tidak dapat menghubungi server untuk memuat jadwal Guru.');
        }
      })
      .finally(() => {
        if (active) setLoadingSchedules(false);
      });
    return () => {
      active = false;
    };
  }, [isTeacher]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    void getOnlineAttendanceSession(session.token)
      .then((result) => {
        if (!active) return;
        if (!result.success || !result.attendanceSession?.active) {
          sessionStorage.removeItem(storageKey);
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
          startsAt: result.attendanceSession.startsAt,
          expiresAt: result.attendanceSession.expiresAt,
          attendanceMode:
            result.attendanceSession.attendanceMode ||
            (result.attendanceSession.mapel ? 'perMapel' : 'harian'),
          mapel: result.attendanceSession.mapel,
          guru: result.attendanceSession.guru
        };
        setSession(refreshed);
        sessionStorage.setItem(storageKey, JSON.stringify(refreshed));
      })
      .catch(() => {
        if (active)
          setNotice({
            message: 'Tidak dapat memeriksa sesi tersimpan. Periksa koneksi internet.',
            error: true
          });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let timer: number | undefined;
    let active = true;
    const checkExpiration = () => {
      const remaining = session.expiresAt - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(checkExpiration, Math.min(remaining, 2_147_000_000));
        return;
      }
      if (!active) return;
      sessionStorage.removeItem(storageKey);
      setSession(null);
      setNotice({
        message: 'Sesi sudah kedaluwarsa. Buat sesi baru untuk melanjutkan.',
        error: true
      });
    };
    checkExpiration();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [session?.token, session?.expiresAt]);

  const publicOrigin = getPublicWebOrigin();
  const sessionMapelKey =
    session?.attendanceMode === 'perMapel' && session.mapel
      ? resolveSubjectKey(session.mapel)
      : null;
  const sessionUrl = session
    ? `${publicOrigin}/daring?presensiDaring=${encodeURIComponent(session.sessionCode || session.token)}${
        sessionMapelKey && sessionMapelKey !== 'umum'
          ? `&mapel=${encodeURIComponent(sessionMapelKey)}`
          : ''
      }`
    : '';
  const shareSubject = session?.attendanceMode === 'perMapel'
    ? `Mapel ${session.mapel || 'yang dijadwalkan'}`
    : `kelas ${session?.kelas || DEFAULT_KELAS}`;
  const shareMessage = session
    ? [
        sessionUrl,
        '',
        `Ananda semua silakan lakukan Presensi kehadiran ${shareSubject} melalui scan wajah.`,
        `Tenggat waktu: ${formatWibDateTime(session.expiresAt)} WIB`,
        ...(session.sessionCode
          ? [`Kode Sesi: *${formatSessionCode(session.sessionCode)}*`]
          : [])
      ].join('\n')
    : '';
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  useEffect(() => {
    let active = true;
    setQrCodeDataUrl('');
    setQrCodeError('');
    if (!sessionUrl) return () => {
      active = false;
    };

    void QRCode.toDataURL(sessionUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: { dark: '#0f172a', light: '#ffffff' }
    })
      .then((dataUrl) => {
        if (active) setQrCodeDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrCodeError('QR tidak dapat dibuat. Tautan tetap bisa dibagikan atau disalin.');
      });

    return () => {
      active = false;
    };
  }, [sessionUrl]);

  const handleCreate = async () => {
    if (isTeacher && !selectedSchedule) {
      setNotice({
        message: 'Tidak ada jadwal mapel dan kelas yang ditugaskan ke akun Guru ini.',
        error: true
      });
      return;
    }

    const startsAt = parseWibDateTimeInput(startsAtInput);
    const expiresAt = parseWibDateTimeInput(expiresAtInput);
    if (startsAt === null || expiresAt === null) {
      setNotice({ message: 'Tanggal dan jam mulai/tenggat belum valid.', error: true });
      return;
    }
    if (expiresAt <= startsAt) {
      setNotice({ message: 'Tenggat harus setelah waktu mulai.', error: true });
      return;
    }
    if (expiresAt <= Date.now()) {
      setNotice({ message: 'Tenggat presensi harus berada di masa mendatang.', error: true });
      return;
    }

    setBusy(true);
    setNotice(null);
    setCopied(false);
    try {
      const result = await createOnlineAttendanceSession(
        selectedSchedule?.kelas || DEFAULT_KELAS,
        startsAt,
        expiresAt,
        selectedSchedule?.mapel
      );
      if (!result.success || !result.attendanceSession?.token) {
        setNotice({ message: result.message || 'Gagal membuat tautan sesi.', error: true });
        return;
      }
      if (!Number.isFinite(result.attendanceSession.startsAt)) {
        setNotice({
          message: 'Supabase mengirim jadwal sesi yang tidak valid. Coba buat sesi baru.',
          error: true
        });
        return;
      }
      if (isTeacher && result.attendanceSession.attendanceMode !== 'perMapel') {
        setNotice({
          message: 'Supabase tidak mengembalikan sesi mata pelajaran yang ditugaskan.',
          error: true
        });
        return;
      }
      const nextSession = {
        token: result.attendanceSession.token,
        sessionCode: result.attendanceSession.sessionCode,
        kelas: result.attendanceSession.kelas,
        startsAt: result.attendanceSession.startsAt,
        expiresAt: result.attendanceSession.expiresAt,
        attendanceMode:
          result.attendanceSession.attendanceMode ||
          (result.attendanceSession.mapel ? 'perMapel' : 'harian'),
        mapel: result.attendanceSession.mapel,
        guru: result.attendanceSession.guru
      };
      setSession(nextSession);
      sessionStorage.setItem(storageKey, JSON.stringify(nextSession));
      setNotice({
        message:
          startsAt > Date.now()
            ? `Tautan ${selectedSchedule ? `${selectedSchedule.mapel} · ${selectedSchedule.kelas}` : `kelas ${DEFAULT_KELAS}`} berhasil dibuat. Dibuka ${formatWibDateTime(startsAt)} WIB.`
            : `Tautan ${selectedSchedule ? `${selectedSchedule.mapel} · ${selectedSchedule.kelas}` : `kelas ${DEFAULT_KELAS}`} berhasil dibuat dan dapat digunakan sekarang.`,
        error: false
      });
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
      sessionStorage.removeItem(storageKey);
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

  const handleCopyCode = async () => {
    if (!session?.sessionCode) return;
    try {
      await navigator.clipboard.writeText(session.sessionCode);
      setCodeCopied(true);
      setNotice({ message: `Kode sesi ${formatSessionCode(session.sessionCode)} berhasil disalin.`, error: false });
      window.setTimeout(() => setCodeCopied(false), 2500);
    } catch {
      setNotice({
        message: 'Browser membatasi salin otomatis. Catat kode sesi secara manual.',
        error: true
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Globe aria-hidden="true" className="h-7 w-7 text-sky-700" />
          Presensi Kelas Daring
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {isTeacher
            ? 'Pilih jadwal mapel dan kelas yang ditugaskan, lalu atur waktu sesi (WIB).'
            : `Atur tanggal dan jam mulai serta tenggat presensi daring kelas ${DEFAULT_KELAS} (WIB).`}
        </p>
      </header>

      <section className="surface-card space-y-5 p-6">
        <div className="surface-subcard p-4 text-sm text-slate-800">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-sky-700" />
            Alur Verifikasi 3D Face Mesh Daring
          </h2>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700" />
              <span>
                Kamera perangkat siswa (mendukung mode <strong className="text-slate-900">Layar Penuh</strong> di smartphone &amp; laptop) memetakan <strong>478 titik 3D Face Mesh</strong> dalam tiga sampel beruntun.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700" />
              <span>
                Server mencocokkan kombinasi geometri kraniofasial 3D (64D) dan vektor wajah (128D) tanpa mengirim foto wajah siswa.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700" />
              <span>
                Setelah identitas cocok, siswa mengonfirmasi nama mereka sebelum kehadiran dicatat resmi.
              </span>
            </li>
          </ul>
        </div>

        {!session && isTeacher && (
          <div className="space-y-2">
            <label
              htmlFor="online-attendance-schedule"
              className="block text-xs font-bold text-slate-800"
            >
              Jadwal mapel dan kelas Guru
            </label>
            <select
              id="online-attendance-schedule"
              value={selectedScheduleKey}
              onChange={(event) => setSelectedScheduleKey(event.target.value)}
              disabled={loadingSchedules || teacherSchedules.length === 0}
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
            >
              {teacherSchedules.length === 0 && (
                <option value="">
                  {loadingSchedules ? 'Memuat jadwal...' : 'Tidak ada jadwal Guru'}
                </option>
              )}
              {teacherSchedules.map((schedule) => (
                <option key={getScheduleKey(schedule)} value={getScheduleKey(schedule)}>
                  {schedule.mapel} · Kelas {schedule.kelas}
                </option>
              ))}
            </select>
            {scheduleError && (
              <p role="alert" className="text-xs font-semibold text-rose-800">
                {scheduleError}
              </p>
            )}
            {!loadingSchedules && !scheduleError && teacherSchedules.length === 0 && (
              <p role="alert" className="text-xs font-semibold text-amber-800">
                Belum ada jadwal mapel/kelas untuk Guru ini. Hubungi Admin untuk memperbarui jadwal.
              </p>
            )}
          </div>
        )}

        {!session && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-800">
              Mulai presensi (WIB)
              <input
                type="datetime-local"
                required
                value={startsAtInput}
                onChange={(event) => setStartsAtInput(event.target.value)}
                className="control-input mt-1.5 min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
              />
            </label>
            <label className="text-xs font-bold text-slate-800">
              Tenggat presensi (WIB)
              <input
                type="datetime-local"
                required
                value={expiresAtInput}
                onChange={(event) => setExpiresAtInput(event.target.value)}
                className="control-input mt-1.5 min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
              />
            </label>
            <p className="text-xs text-slate-600 sm:col-span-2">
              Rentang dapat melewati tengah malam. Tautan hanya bisa digunakan di antara waktu mulai dan tenggat.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreate}
            disabled={
              busy ||
              Boolean(session) ||
              (isTeacher && (loadingSchedules || !selectedSchedule))
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-45"
          >
            {busy && !session ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Link2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span>{isTeacher ? 'Buat Tautan Presensi Mapel' : 'Buat Tautan Sesi'}</span>
          </button>

          {session && (
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-800 transition hover:bg-rose-100 active:bg-rose-200 disabled:opacity-50"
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
          <div className="surface-subcard space-y-3 p-4">
            <div className="text-xs text-slate-700 sm:text-sm">
              {session.attendanceMode === 'perMapel' && (
                <>
                  Mapel <strong className="text-slate-900">{session.mapel}</strong> · Guru{' '}
                  <strong className="text-slate-900">{session.guru}</strong> ·{' '}
                </>
              )}
              Kelas <strong className="text-slate-900">{session.kelas}</strong> · Mulai{' '}
              <span className="font-mono font-bold text-sky-800">
                {formatWibDateTime(session.startsAt)} WIB
              </span>{' '}
              · Tenggat{' '}
              <span className="font-mono font-bold text-sky-800">
                {formatWibDateTime(session.expiresAt)} WIB
              </span>
            </div>
            {session.sessionCode && (
              <div className="rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-800">
                      <KeyRound aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Kode Sesi Siswa (Tanpa Login)</span>
                    </div>
                    <div className="mt-1 font-mono text-3xl font-extrabold tracking-[0.22em] text-slate-900 sm:text-4xl">
                      {formatSessionCode(session.sessionCode)}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Siswa cukup buka situs web, klik <strong>Presensi Daring Siswa</strong> di halaman login, lalu masukkan kode ini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900"
                  >
                    {codeCopied ? (
                      <Check aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                    ) : (
                      <Copy aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>{codeCopied ? 'Kode Tersalin' : 'Salin Kode Sesi'}</span>
                  </button>
                </div>
              </div>
            )}
            <label
              htmlFor="online-attendance-link"
              className="block text-xs font-bold text-slate-800"
            >
              {session.attendanceMode === 'perMapel'
                ? 'Tautan Presensi Mapel'
                : 'Tautan Presensi Harian'}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="online-attendance-link"
                readOnly
                value={sessionUrl}
                className="control-input min-h-[44px] min-w-0 flex-1 px-3.5 py-2.5 font-mono text-xs font-medium"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100"
              >
                {copied ? (
                  <Check aria-hidden="true" className="h-4 w-4 text-emerald-700" />
                ) : (
                  <Copy aria-hidden="true" className="h-4 w-4 text-sky-700" />
                )}
                <span>{copied ? 'Tersalin' : 'Salin Tautan'}</span>
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 active:bg-emerald-900"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                <span>Bagikan via WhatsApp</span>
              </a>
            </div>
            <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-start">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt={`QR tautan presensi ${shareSubject}`}
                  className="h-48 w-48 rounded-lg border border-slate-200 p-2"
                />
              ) : (
                <div
                  role={qrCodeError ? 'alert' : 'status'}
                  className="flex h-48 w-48 shrink-0 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs font-medium text-slate-600"
                >
                  {qrCodeError ? (
                    <span>{qrCodeError}</span>
                  ) : (
                    <>
                      <QrCode aria-hidden="true" className="h-7 w-7 text-sky-700" />
                      <span>Membuat QR tautan...</span>
                    </>
                  )}
                </div>
              )}
              <p className="text-center text-xs leading-relaxed text-slate-600 sm:pt-2 sm:text-left">
                Siswa dapat memindai QR ini untuk membuka tautan presensi {shareSubject.toLowerCase()}.
              </p>
            </div>
          </div>
        )}

        {notice && (
          <p
            role={notice.error ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold sm:text-sm ${
              notice.error
                ? 'border-rose-300 bg-rose-50 text-rose-900'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
            }`}
          >
            {notice.message}
          </p>
        )}
      </section>
    </div>
  );
};
