import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Chrome,
  Lock,
  ScanFace,
  ShieldCheck,
  User
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS, formatTanggal, saveSession } from '../services/api';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';
import { UserSession } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: UserSession) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const logoUrl = new URL('../../LOGO SMP 18 X KELAS 8G.png', import.meta.url).href;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [liveStats, setLiveStats] = useState<{ students: number; present: number } | null>(null);
  const [realtimeState, setRealtimeState] = useState<'connecting' | 'live' | 'setup' | 'offline'>('connecting');

  useEffect(() => {
    let mounted = true;
    let backendConfigured = false;
    let socketConnected = false;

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
        const [studentsRes, attendanceRes, realtimeRes] = await Promise.all([
          callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS }),
          callAPI('getRekapHarian', { tanggal: formatTanggal(), kelas: DEFAULT_KELAS }),
          callAPI('getRealtimeStatus')
        ]);

        if (!mounted) return;
        if (
          !studentsRes.success ||
          !Array.isArray(studentsRes.data) ||
          !attendanceRes.success ||
          !attendanceRes.data ||
          !realtimeRes.success
        ) {
          setRealtimeState('offline');
          return;
        }

        setLiveStats({
          students: studentsRes.data.length,
          present: attendanceRes.data.hadir
        });
        backendConfigured = Boolean(realtimeRes.data?.configured);
        updateRealtimeState();
      } catch {
        if (mounted) setRealtimeState('offline');
      } finally {
        if (mounted) setStatsLoading(false);
      }
    };

    const channel = supabase
      ?.channel(CLASS_REALTIME_TOPIC)
      .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
        void loadLiveStats();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, () => {
        void loadLiveStats();
      })
      .subscribe((status) => {
        if (!mounted) return;
        socketConnected = status === 'SUBSCRIBED';
        updateRealtimeState();
      });

    void loadLiveStats();

    return () => {
      mounted = false;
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
        password: password.trim()
      });

      if (res.success && res.token) {
        const user: UserSession = {
          username: res.username || username.trim(),
          nama: res.nama || 'Admin',
          role: res.role || 'Admin',
          token: res.token,
          provider: 'local',
          expiresAt: res.expiresAt
        };
        saveSession(user);
        onLoginSuccess(user);
      } else {
        setErrorMsg(res.message || 'Username atau password salah. Periksa kembali akun petugas Anda.');
      }
    } catch {
      setErrorMsg('Gagal menghubungi server presensi. Periksa koneksi internet lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const syncAdminUsers = async () => {
      try {
        await callAPI('getAdminUsers');
      } catch {
        // Abaikan jika sinkronisasi awal gagal
      }
    };

    void syncAdminUsers();
  }, []);

  const handleSupabaseGoogleLogin = async () => {
    if (!supabase) {
      setErrorMsg('Login Google belum dikonfigurasi pada lingkungan ini. Masuk menggunakan akun petugas.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: new URL('/', window.location.origin).href,
          queryParams: {
            access_type: 'offline'
          }
        }
      });

      if (error) {
        throw error;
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
                width={160}
                height={160}
                fetchPriority="high"
                className="h-28 w-28 sm:h-36 sm:w-36 object-contain"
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
                  Username Petugas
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
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="control-input min-h-[44px] w-full py-2.5 pr-3.5 pl-10 text-sm font-medium"
                    required
                  />
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-600"
                  />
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

          <p className="text-center text-[11px] font-medium text-slate-500">
            Website by Alfaro
          </p>
        </section>
      </div>
    </main>
  );
};
