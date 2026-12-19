/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { GuruDashboardView } from './components/GuruDashboardView';
import { PresensiMenuView } from './components/PresensiMenuView';
import { RekapView } from './components/RekapView';
import { SiswaView } from './components/SiswaView';
import { RandomCallView } from './components/RandomCallView';
import { SettingsView } from './components/SettingsView';
import { RulesView } from './components/RulesView';
import { LoginView } from './components/LoginView';
import { PresensiDaringSiswaView } from './components/PresensiDaringSiswaView';
import { DevClockPanel } from './components/DevClockPanel';
import { AppUpdatePopup } from './components/AppUpdatePopup';
import { OfflineQueueBanner } from './components/OfflineQueueBanner';
import { registerNativeAuthCallbackListener } from './services/nativeBridge';
import { getSession, clearSession, saveSession, isTeacherRole, getEffectiveUiRole } from './services/api';
import { preloadFaceEngines } from './services/facePreload';
import { supabase } from './lib/supabase';
import { UserSession } from './types';
import { MotionPage } from './components/MotionPage';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface PresensiErrorBoundaryState {
  error: Error | null;
}

class PresensiErrorBoundary extends React.Component<React.PropsWithChildren, PresensiErrorBoundaryState> {
  state: PresensiErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PresensiErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('PresensiView gagal dirender:', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="surface-card mx-auto max-w-2xl border-rose-300 bg-rose-50 p-6 text-slate-900">
          <h1 className="text-lg font-bold text-rose-950">Tampilan presensi mengalami kendala</h1>
          <p className="mt-2 text-sm text-rose-800">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 min-h-[44px] rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-800 active:bg-sky-900"
          >
            Muat Ulang Aplikasi
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const ACTIVE_TAB_STORAGE_KEY = 'presensi_active_tab';
const VALID_TABS: readonly NavTab[] = [
  'dashboard',
  'presensi',
  'presensi-daring',
  'presensi-mapel',
  'rekap',
  'siswa',
  'random-call',
  'rules',
  'settings'
];

gsap.registerPlugin(ScrollTrigger);

function readSavedTab(): NavTab {
  try {
    const saved = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    if (saved && (VALID_TABS as readonly string[]).includes(saved)) {
      return saved as NavTab;
    }
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi
  }
  return 'dashboard';
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = getSession();
    if (saved && (saved.provider !== 'supabase' || !supabase)) {
      clearSession();
      return null;
    }
    return saved;
  });
  const [currentTab, setCurrentTab] = useState<NavTab>(() => readSavedTab());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [devClockPanelOpen, setDevClockPanelOpen] = useState(false);
  const brandClickCount = useRef(0);
  const brandClickTimer = useRef<number | null>(null);
  const readAttendanceTokenFromLocation = (): string | null => {
    const searchParams = new URLSearchParams(window.location.search);
    const fromQuery = searchParams.get('presensiDaring') || searchParams.get('token');
    if (fromQuery && fromQuery.trim()) return fromQuery.trim();
    const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('presensiDaring');
    return fromHash && fromHash.trim() ? fromHash.trim() : null;
  };

  const [attendanceToken, setAttendanceToken] = useState<string | null>(() =>
    readAttendanceTokenFromLocation()
  );

  useEffect(() => {
    const syncTokenFromLocation = () => {
      setAttendanceToken(readAttendanceTokenFromLocation());
    };
    window.addEventListener('hashchange', syncTokenFromLocation);
    window.addEventListener('popstate', syncTokenFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncTokenFromLocation);
      window.removeEventListener('popstate', syncTokenFromLocation);
    };
  }, []);

  const handleEnterOnlineAttendance = (token: string) => {
    setAttendanceToken(token);
    window.history.replaceState(null, '', `/daring?presensiDaring=${encodeURIComponent(token)}`);
  };

  const handleExitOnlineAttendance = () => {
    setAttendanceToken(null);
    window.history.replaceState(null, '', '/');
  };
  const effectiveRole = getEffectiveUiRole(user);
  const isTeacher = isTeacherRole(effectiveRole);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ autoRaf: false, smoothWheel: true });
    const updateScrollTrigger = () => ScrollTrigger.update();
    const updateLenis = (time: number) => lenis.raf(time * 1000);
    const unsubscribe = lenis.on('scroll', updateScrollTrigger);

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unsubscribe();
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, []);

  const handleSelectTab = (tab: NavTab) => {
    setCurrentTab(tab);
    try {
      localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, tab);
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi
    }
  };

  const handleDevClockTrigger = () => {
    if (!import.meta.env.DEV) return;
    brandClickCount.current += 1;
    if (brandClickTimer.current !== null) window.clearTimeout(brandClickTimer.current);
    brandClickTimer.current = window.setTimeout(() => {
      brandClickCount.current = 0;
      brandClickTimer.current = null;
    }, 1800);
    if (brandClickCount.current >= 5) {
      brandClickCount.current = 0;
      setDevClockPanelOpen(true);
    }
  };

  useEffect(() => {
    const savedUser = getSession();
    if (savedUser) {
      if (savedUser.provider !== 'supabase' || !supabase) {
        clearSession();
        setUser(null);
      } else {
        saveSession(savedUser);
        setUser(savedUser);
      }
    }

    if (supabase) {
      let authEventVersion = 0;
      let mounted = true;
      const hydrateSupabaseUser = async (session: any, requestVersion: number) => {
        if (!session?.user) {
          if (!mounted || authEventVersion !== requestVersion) return;
          const activeSaved = getSession();
          if (activeSaved?.provider === 'supabase') {
            clearSession();
            setUser(null);
          }
          return;
        }

        const savedOffline = getSession();
        let role =
          savedOffline?.provider === 'supabase' && savedOffline.role && savedOffline.role !== 'Pengunjung'
            ? savedOffline.role
            : 'Pengunjung';
        let data: { role?: string; username?: string; display_name?: string } | null = null;
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          try {
            const res = await supabase
              .from('presensi8g_staff_roles')
              .select('role, username, display_name')
              .eq('user_id', session.user.id)
              .maybeSingle();
            if (res.error) {
              console.warn('Gagal memuat peran petugas dari Supabase (mempertahankan peran cache):', res.error);
            } else {
              data = res.data;
              if (data?.role === 'admin') {
                role = 'Admin';
              } else if (data?.role === 'teacher') {
                role = 'Guru';
              } else {
                role = 'Pengunjung';
              }
            }
          } catch (err) {
            console.warn('Mode offline: mempertahankan peran petugas tersimpan.', err);
          }
        }

        if (!mounted || authEventVersion !== requestVersion) return;
        const expiresAt = typeof session.expires_at === 'number'
          ? session.expires_at * 1000
          : undefined;
        const resolvedUsername =
          data?.username ||
          (savedOffline?.provider === 'supabase' ? savedOffline.username : '') ||
          session.user.user_metadata?.username ||
          session.user.email ||
          'user';
        const resolvedName =
          data?.display_name ||
          (savedOffline?.provider === 'supabase' ? savedOffline.nama : '') ||
          session.user.user_metadata?.full_name ||
          data?.username ||
          session.user.email ||
          'User';
        const nextUser: UserSession = {
          username: resolvedUsername,
          nama: resolvedName,
          role,
          token: session.access_token,
          email: session.user.email || undefined,
          provider: 'supabase',
          expiresAt
        };

        saveSession(nextUser);
        setUser(nextUser);
      };

      const hydrate = async () => {
        const requestVersion = authEventVersion;
        try {
          const { data: { session } } = await supabase.auth.getSession();
          await hydrateSupabaseUser(session, requestVersion);
        } finally {
          if (mounted) setIsReady(true);
        }
      };

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        authEventVersion += 1;
        if (mounted) void hydrateSupabaseUser(session, authEventVersion);
      });

      const removeNativeAuthListener = registerNativeAuthCallbackListener((callbackUrl) => {
        void (async () => {
          try {
            const parsed = new URL(callbackUrl);
            const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
            const code = parsed.searchParams.get('code') || hashParams.get('code');

            let resolvedSession: any = null;
            if (code) {
              const { data, error } = await supabase.auth.exchangeCodeForSession(code);
              if (error) throw error;
              resolvedSession = data?.session ?? null;
            } else {
              const accessToken = hashParams.get('access_token') || parsed.searchParams.get('access_token');
              const refreshToken = hashParams.get('refresh_token') || parsed.searchParams.get('refresh_token');
              if (accessToken && refreshToken) {
                const { data, error } = await supabase.auth.setSession({
                  access_token: accessToken,
                  refresh_token: refreshToken
                });
                if (error) throw error;
                resolvedSession = data?.session ?? null;
              }
            }

            if (!resolvedSession) {
              const { data } = await supabase.auth.getSession();
              resolvedSession = data?.session ?? null;
            }

            if (resolvedSession && mounted) {
              authEventVersion += 1;
              await hydrateSupabaseUser(resolvedSession, authEventVersion);
              handleSelectTab('dashboard');
            }
          } catch (err) {
            console.error('Gagal menyelesaikan login Google di APK:', err);
          }
        })();
      });

      void hydrate();
      return () => {
        mounted = false;
        removeNativeAuthListener();
        subscription.unsubscribe();
      };
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    if (
      !isReady ||
      !user ||
      attendanceToken !== null ||
      !['presensi', 'presensi-daring', 'siswa'].includes(currentTab)
    ) return;
    preloadFaceEngines();
  }, [attendanceToken, currentTab, isReady, user]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }

    clearSession();
    try {
      localStorage.removeItem(ACTIVE_TAB_STORAGE_KEY);
      for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('presensi_online_active_session')) {
          sessionStorage.removeItem(key);
        }
      }
    } catch {
      // Abaikan
    }
    setUser(null);
    setCurrentTab('dashboard');
  };

  const handleLoginSuccess = (loggedInUser: UserSession) => {
    saveSession(loggedInUser);
    setUser(loggedInUser);
    handleSelectTab('dashboard');
  };

  if (!isReady) {
    return (
      <div role="status" aria-live="polite" className="min-h-screen bg-[#F4F7FB] flex items-center justify-center text-slate-600 text-sm font-medium">
        Memuat sesi aplikasi...
      </div>
    );
  }

  if (attendanceToken !== null) {
    return <PresensiDaringSiswaView token={attendanceToken} onBackToLogin={handleExitOnlineAttendance} />;
  }

  if (!user) {
    return (
      <>
        <LoginView onLoginSuccess={handleLoginSuccess} onEnterOnlineAttendance={handleEnterOnlineAttendance} />
        <AppUpdatePopup />
      </>
    );
  }

  return (
    <div className="digital-app-shell">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          user={user}
          onLogout={handleLogout}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          onBrandTrigger={import.meta.env.DEV ? handleDevClockTrigger : undefined}
        />

        <main id="main-content" tabIndex={-1} className="relative flex-1 px-3 pt-4 pb-24 sm:px-5 sm:pt-5 lg:px-6 lg:pb-12 outline-none">
          <div className="mx-auto max-w-7xl">
            <MotionPage key={currentTab}>
              <div className="page-enter">
                {currentTab === 'dashboard' && (isTeacher
                  ? <GuruDashboardView guruNama={user?.nama || user?.username || 'Guru'} onNavigate={handleSelectTab} />
                  : <DashboardView onNavigate={handleSelectTab} userRole={effectiveRole} />)}
                {(currentTab === 'presensi' || currentTab === 'presensi-daring' || currentTab === 'presensi-mapel') && (
                  <PresensiErrorBoundary>
                    <PresensiMenuView
                      activeTab={currentTab}
                      onSelectTab={handleSelectTab}
                      guruNama={user?.nama || user?.username || 'Guru'}
                      userRole={effectiveRole}
                      currentUsername={user?.username}
                    />
                  </PresensiErrorBoundary>
                )}
                {currentTab === 'rekap' && (
                  <RekapView
                    userRole={effectiveRole}
                    guruNama={user?.nama || user?.username || 'Guru'}
                  />
                )}
                {currentTab === 'rules' && <RulesView canManageHolidays={user.role === 'Admin'} />}
                {currentTab === 'siswa' && <SiswaView />}
                {currentTab === 'random-call' && <RandomCallView />}
                {currentTab === 'settings' && <SettingsView canManageStaff={user.role === 'Admin'} currentUsername={user.username} />}
              </div>
            </MotionPage>
          </div>
        </main>

        <footer className="hidden lg:block border-t border-slate-200/80 bg-white/60 py-4 px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Presensi Digital Kelas 8.G · SMP Negeri 18 Padang</span>
            <span>Tahun Ajaran 2026/2027 · Zona Waktu WIB (Asia/Jakarta)</span>
          </div>
        </footer>
      </div>
      {import.meta.env.DEV && devClockPanelOpen && (
        <DevClockPanel onClose={() => setDevClockPanelOpen(false)} />
      )}
      <OfflineQueueBanner />
      <AppUpdatePopup />
    </div>
  );
}
