import { isNativeApk, NATIVE_OAUTH_REDIRECT_URL, openNativeOAuthUrl } from '../services/nativeBridge';
import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Chrome,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  X,
  ScanFace,
  ShieldCheck,
  User
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS, getOnlineAttendanceSession, saveSession } from '../services/api';
import { formatSessionCode, resolveSessionInputToToken } from '../services/sessionCode';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';
import { UserSession } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: UserSession) => void;
  onEnterOnlineAttendance?: (token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, onEnterOnlineAttendance }) => {
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [sessionCodeInput, setSessionCodeInput] = useState('');
  const [joiningSession, setJoiningSession] = useState(false);
  const [joinError, setJoinError] = useState('');

  const submitOnlineSessionCode = async () => {
    if (joiningSession) return;
    setJoinError('');
    setJoiningSession(true);
    try {
      const token = await resolveSessionInputToToken(sessionCodeInput);
      if (!token) {
        setJoinError('Masukkan kode sesi 6 karakter dari guru (contoh: 8G4 K9P) atau tempel tautan sesi.');
        return;
      }

      const response = await getOnlineAttendanceSession(token);
      if (!response.success || !response.attendanceSession?.active) {
        setJoinError(response.message || 'Kode sesi tidak ditemukan, kedaluwarsa, atau sudah ditutup guru.');
        return;
      }
      setJoinModalOpen(false);
      setSessionCodeInput('');
      if (onEnterOnlineAttendance) {
        onEnterOnlineAttendance(token);
      } else {
        window.location.hash = `presensiDaring=${encodeURIComponent(token)}`;
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setJoinError(
        detail
          ? `Gagal memeriksa kode sesi: ${detail}`
          : 'Gagal memeriksa kode sesi ke server. Periksa koneksi internet Anda.'
      );
    } finally {
      setJoiningSession(false);
    }
  };

  const handleJoinOnlineSession = (e: React.FormEvent) => {
    e.preventDefault();
    void submitOnlineSessionCode();
  };
  const logoUrl = '/icons/logo-brand.webp';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [liveStats, setLiveStats] = useState<{ students: number; present: number } | null>(null);
  const [realtimeState, setRealtimeState] = useState<'connecting' | 'live' | 'setup' | 'offline'>('connecting');

  useEffect(() => {
    // Panel ringkasan kiri hanya tampil di layar desktop (>= 1024px).
    // Di perangkat mobile, lewati fetch & WebSocket Realtime agar FCP/LCP/TBT jauh lebih cepat.
    if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 1024px)').matches) {
      setStatsLoading(false);
      return;
    }

    let mounted = true;
    let backendConfigured = false;
    let socketConnected = false;
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;

    const updateRealtimeState = () => {
      if (!supabase || !backendConfigured) {
        setRealtimeState('setup');
      } else if (socketConnected) {
        setRealtimeState('live');
      } else {
        setRealtimeState('offline');
      }
    };

    const loadLiveStats = async () => {
      try {
        const [summaryRes, realtimeRes] = await Promise.all([
          callAPI('getPublicAttendanceSummary', { kelas: DEFAULT_KELAS }),
          callAPI('getRealtimeStatus')
        ]);

        if (!mounted) return;
        if (
          !summaryRes.success ||
          typeof summaryRes.data?.students !== 'number' ||
          typeof summaryRes.data?.present !== 'number' ||
          !realtimeRes.success
        ) {
          setRealtimeState('offline');
          return;
        }

        setLiveStats({
          students: summaryRes.data.students,
          present: summaryRes.data.present
        });
        backendConfigured = Boolean(realtimeRes.data?.configured);
        updateRealtimeState();
      } catch {
        if (mounted) setRealtimeState('offline');
      } finally {
        if (mounted) setStatsLoading(false);
      }
    };

    // Tunda sedikit hingga render awal selesai agar tidak membebani Total Blocking Time
    const startTimer = window.setTimeout(() => {
      if (!mounted) return;
      channel = supabase
        ?.channel(CLASS_REALTIME_TOPIC)
        .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
          void loadLiveStats();
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'presensi8g_attendance'
        }, () => {
          void loadLiveStats();
        })
        .subscribe((status) => {
          if (!mounted) return;
          socketConnected = status === 'SUBSCRIBED';
          updateRealtimeState();
        }) ?? null;

      void loadLiveStats();
    }, 900);

    return () => {
      mounted = false;
      window.clearTimeout(startTimer);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const queryParams = url.searchParams;
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
    const oauthError =
      queryParams.get('error_description') ||
      hashParams.get('error_description') ||
      queryParams.get('error') ||
      hashParams.get('error');

    if (!oauthError) return;

    setErrorMsg(`Login Google gagal: ${oauthError}`);
    ['error', 'error_description', 'error_code'].forEach((key) => {
      queryParams.delete(key);
      hashParams.delete(key);
    });
    url.search = queryParams.toString();
    url.hash = hashParams.toString();
    window.history.replaceState({}, document.title, url.toString());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await callAPI('login', {
        username: username.trim(),
        password
      });

      if (res.success && res.token) {
        const user: UserSession = {
          username: res.username || username.trim(),
          nama: res.nama || 'Admin',
          role: res.role || 'Admin',
          token: res.token,
          provider: 'supabase',
          expiresAt: res.expiresAt
        };
        saveSession(user);
        onLoginSuccess(user);
      } else {
        setErrorMsg(res.message || 'Username atau kata sandi salah. Periksa kembali akun petugas Anda.');
      }
    } catch {
      setErrorMsg('Gagal menghubungi server presensi. Periksa koneksi internet lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSupabaseGoogleLogin = async () => {
    if (!supabase) {
      setErrorMsg('Login Google belum dikonfigurasi pada lingkungan ini. Masuk menggunakan akun petugas.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const nativeMode = isNativeApk();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: nativeMode ? NATIVE_OAUTH_REDIRECT_URL : new URL('/', window.location.origin).href,
          skipBrowserRedirect: nativeMode,
          queryParams: {
            access_type: 'offline'
          }
        }
      });

      if (error) {
        throw error;
      }

      if (nativeMode && data?.url) {
        const opened = await openNativeOAuthUrl(data.url);
        if (!opened) {
          window.location.href = data.url;
        }
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Login Google via Supabase gagal.');
      setLoading(false);
    }
  };

  const realtimeLabel =
    realtimeState === 'live'
      ? 'Aktif'
      : realtimeState === 'connecting'
        ? 'Memuat'
        : realtimeState === 'setup'
          ? 'Standar'
          : 'Luring';

  return (
    <main className="digital-app-shell flex min-h-[100dvh] flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr] items-stretch">
        {/* Left Institutional Brief (Crisp Solid White Panel) */}
        <section className="surface-card hidden lg:flex flex-col justify-between p-8">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-sm font-bold text-slate-900">SMP Negeri 18 Padang</p>
                <p className="text-xs font-medium text-slate-600">Tahun Ajaran 2026/2027 · Zona Waktu WIB</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    realtimeState === 'live' ? 'bg-emerald-600' : 'bg-sky-700'
                  }`}
                />
                Sinkronisasi: {realtimeLabel}
              </span>
            </div>

            <div className="space-y-3 pt-1">
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900">
                Sistem Presensi Digital Kelas {DEFAULT_KELAS}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-600">
                Pencatatan kehadiran harian berbasis pemetaan wajah 3D Face Mesh (478 titik), pemindaian kartu QR siswa, serta jurnal mata pelajaran guru dalam satu portal kelas.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <div className="surface-subcard flex items-start gap-3 p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
                  <ScanFace aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">Verifikasi Wajah 3D</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Diproses lokal di perangkat tanpa mengunggah foto wajah siswa.
                  </p>
                </div>
              </div>
              <div className="surface-subcard flex items-start gap-3 p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">Akses Terpilah</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Mode Pengunjung publik, ruang jadwal Guru, dan kendali Admin.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Real Data Summary Only (R-17: no fabricated numbers, honest loading/offline fallback) */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            {statsLoading ? (
              <p role="status" className="text-xs font-medium text-slate-600">
                Memuat ringkasan kehadiran kelas hari ini...
              </p>
            ) : liveStats ? (
              <div className="grid grid-cols-3 gap-3">
                <div className="surface-subcard p-3.5">
                  <div className="tabular-nums text-2xl font-extrabold text-slate-900">
                    {liveStats.students}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-600">Siswa Terdaftar</div>
                </div>
                <div className="surface-subcard p-3.5">
                  <div className="tabular-nums text-2xl font-extrabold text-emerald-800">
                    {liveStats.students > 0
                      ? `${Math.round((liveStats.present / liveStats.students) * 100)}%`
                      : '0%'}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-600">Hadir Hari Ini</div>
                </div>
                <div className="surface-subcard p-3.5">
                  <div className="text-lg font-extrabold text-sky-800">{realtimeLabel}</div>
                  <div className="mt-1 text-xs font-medium text-slate-600">Status Server</div>
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-slate-600">
                Ringkasan harian akan tampil setelah perangkat terhubung ke server presensi.
              </p>
            )}
          </div>
        </section>

        {/* Right Authentication Portal (Optical Liquid Glass Chrome - R-10 Element #1) */}
        <section className="liquid-glass w-full max-w-md justify-self-center rounded-[22px] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="text-center space-y-2.5">
            <div className="flex justify-center">
              <img
                src={logoUrl}
                alt="Logo SMP Negeri 18 Padang dan Kelas 8.G"
                width={144}
                height={144}
                decoding="sync"
                fetchPriority="high"
                className="h-28 w-28 sm:h-36 sm:w-36 rounded-2xl object-cover shadow-md ring-1 ring-slate-200/80"
              />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Presensi Digital Kelas {DEFAULT_KELAS}
            </h1>
            <p className="text-xs font-semibold text-slate-600">
              SMP Negeri 18 Padang · Tahun Ajaran 2026/2027
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs font-semibold text-rose-900"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setJoinError('');
                setJoinModalOpen(true);
              }}
              className="group flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#0A264E] via-sky-800 to-teal-700 px-4 py-3 text-left text-white shadow-sm transition hover:brightness-110 active:scale-[0.99]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <ScanFace aria-hidden="true" className="h-5 w-5 text-emerald-300" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-extrabold">Presensi Daring Siswa</span>
                  <span className="block text-xs font-medium text-sky-100">
                    Tanpa login · cukup masukkan kode sesi dari guru
                  </span>
                </span>
              </span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-200 transition group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={handleSupabaseGoogleLogin}
              disabled={loading}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-400 bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-2xs transition hover:border-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50"
            >
              <Chrome aria-hidden="true" className="h-4 w-4 text-sky-700" />
              <span>Masuk sebagai Pengunjung (Google)</span>
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300" />
              </div>
              <div className="relative flex justify-center">
                <span className="rounded-md bg-white/90 px-3 py-0.5 text-xs font-semibold text-slate-600">
                  Atau akun Admin &amp; Guru
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="inputLoginUsername"
                  className="mb-1.5 block text-xs font-bold text-slate-800"
                >
                  Username Akun Petugas
                </label>
                <div className="relative">
                  <input
                    id="inputLoginUsername"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="control-input min-h-[44px] w-full py-2.5 pr-3.5 pl-10 text-sm font-medium"
                    required
                  />
                  <User
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inputLoginPassword"
                  className="mb-1.5 block text-xs font-bold text-slate-800"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="inputLoginPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="control-input min-h-[44px] w-full py-2.5 pr-11 pl-10 text-sm font-medium"
                    required
                  />
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600/30"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <Eye aria-hidden="true" className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                id="btnLoginSubmit"
                type="submit"
                disabled={loading}
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
              >
                {loading ? 'Memverifikasi Akun...' : 'Masuk ke Portal Petugas'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs font-medium text-slate-500">
            Website by Alfaro
          </p>
        </section>
      </div>

      {joinModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!joiningSession) setJoinModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-session-modal-title"
            className="relative w-full max-w-md rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setJoinModalOpen(false)}
              disabled={joiningSession}
              aria-label="Tutup popup kode sesi"
              className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>

            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-800">
                <KeyRound aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2
                id="join-session-modal-title"
                className="text-xl font-extrabold tracking-tight text-slate-900"
              >
                Masukkan Kode Sesi
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Ketik 6 karakter kode sesi dari guru untuk langsung melakukan presensi wajah tanpa perlu login.
              </p>
            </div>

            <form onSubmit={handleJoinOnlineSession} className="mt-5 space-y-4">
              <div>
                <label htmlFor="inputSessionCode" className="sr-only">
                  Kode Sesi Presensi Daring
                </label>
                <input
                  id="inputSessionCode"
                  type="text"
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  value={sessionCodeInput}
                  enterKeyHint="go"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void submitOnlineSessionCode();
                    }
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw.includes('pds_') || raw.includes('http') || raw.includes('presensiDaring=')) {
                      setSessionCodeInput(raw);
                    } else {
                      setSessionCodeInput(formatSessionCode(raw));
                    }
                    if (joinError) setJoinError('');
                  }}
                  placeholder="8G4 K9P"
                  className="control-input min-h-[56px] w-full rounded-2xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.22em] text-slate-900 uppercase placeholder:text-slate-400 focus:border-sky-600 focus:bg-white"
                  required
                />
              </div>

              {joinError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900"
                >
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                  <span>{joinError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={joiningSession || !sessionCodeInput.trim()}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-extrabold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
              >
                {joiningSession ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    <span>Memeriksa Kode Sesi...</span>
                  </>
                ) : (
                  <>
                    <ScanFace aria-hidden="true" className="h-4 w-4" />
                    <span>Masuk &amp; Pindai Wajah</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
};
