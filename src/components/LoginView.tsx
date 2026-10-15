import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Lock,
  User,
  AlertCircle,
  Chrome
} from 'lucide-react';
import { callAPI, saveSession } from '../services/api';
import { supabase } from '../lib/supabase';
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

  const visitorLabel = 'Masuk sebagai Pengunjung';
  const adminLabel = 'Masuk sebagai Admin';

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
      const res = await callAPI("login", {
        username: username.trim(),
        password: password.trim()
      });

      if (res.success && res.token) {
        const user: UserSession = {
          username: res.username || username.trim(),
          nama: res.nama || "Admin",
          role: res.role || "Admin",
          token: res.token
        };
        saveSession(user);
        onLoginSuccess(user);
      } else {
        setErrorMsg(res.message || "Username atau password salah.");
      }
    } catch {
      setErrorMsg("Gagal menghubungi server. Periksa koneksi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const syncAdminUsers = async () => {
      try {
        const res = await callAPI('getAdminUsers');
        if (!res.success || !Array.isArray(res.data)) {
          return;
        }
      } catch {
        // Ignore sync errors
      }
    };

    syncAdminUsers();
  }, []);

  const handleSupabaseGoogleLogin = async () => {
    if (!supabase) {
      setErrorMsg('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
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
            access_type: 'offline',
            prompt: 'consent'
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

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6">

      <div className="w-full max-w-5xl relative z-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="hidden lg:flex flex-col gap-6 pl-8 py-3">
          <div className="text-sm font-semibold text-cyan-300">
            SMP Negeri 18 Padang
          </div>
          <div className="space-y-3">
            <h2 className="text-4xl font-bold leading-tight text-white">
              Presensi digital<br />
              Kelas 8.G
            </h2>
            <p className="text-sm font-medium text-slate-300">Tahun ajaran 2026/2027</p>
            <p className="max-w-md text-sm leading-6 text-slate-300">
              Kelola pencatatan kehadiran harian, presensi mata pelajaran, dan rekap siswa dalam satu tempat.
            </p>
          </div>

          <div className="mt-2 space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              Pemindaian QR dan pencatatan manual
            </div>
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              Rekap kehadiran untuk guru dan pengunjung
            </div>
          </div>
        </div>

        <div className="w-full max-w-md justify-self-center relative z-10">
          <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-700 space-y-6">
            <div className="text-left space-y-3">
              <div className="flex justify-center">
                <img
                  src={logoUrl}
                  alt="Logo sekolah"
                  className="w-32 h-32 sm:w-40 sm:h-40 lg:w-48 lg:h-48 object-contain"
                />
              </div>
              <div>
                <div className="text-sm font-semibold text-cyan-300">
                  SMP Negeri 18 Padang, Tahun Ajaran 2026/2027
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight">Presensi Digital Kelas 8.G</h1>
              </div>
              <p className="text-sm text-slate-300 font-medium">
                SMP NEGERI 18 PADANG
              </p>
              <p className="text-sm font-bold text-cyan-100">
                2026/2027
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-100 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-4">
              <button
                type="button"
                onClick={handleSupabaseGoogleLogin}
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2"
              >
                <Chrome className="w-4 h-4 text-white" />
                <span>{visitorLabel}</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-slate-900 px-3 text-xs font-medium text-slate-400">Atau</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pt-1">
                <div className="text-left">
                  <div className="text-sm font-semibold text-cyan-200 mb-2">{adminLabel}</div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <input
                      id="inputLoginUsername"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-3 pl-11 text-sm focus:ring-2 focus:ring-cyan-400/50 outline-none font-medium text-white placeholder:text-slate-400"
                      required
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="inputLoginPassword"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-3 pl-11 text-sm focus:ring-2 focus:ring-cyan-400/50 outline-none font-medium text-white placeholder:text-slate-400"
                      required
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  id="btnLoginSubmit"
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.99] disabled:opacity-50 text-white font-semibold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span>Memproses Masuk...</span>
                  ) : (
                    <>
                      <span>{adminLabel}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="text-center mt-6 text-xs text-slate-500">
            Sistem presensi kelas 8.G, SMP Negeri 18 Padang.
          </div>
        </div>
      </div>
    </div>
  );
};