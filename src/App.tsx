/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { GuruDashboardView } from './components/GuruDashboardView';
import { PresensiView } from './components/PresensiView';
import { PresensiMapelView } from './components/PresensiMapelView';
import { RekapView } from './components/RekapView';
import { SiswaView } from './components/SiswaView';
import { RandomCallView } from './components/RandomCallView';
import { SettingsView } from './components/SettingsView';
import { RulesView } from './components/RulesView';
import { LoginView } from './components/LoginView';
import { PresensiDaringView } from './components/PresensiDaringView';
import { PresensiDaringSiswaView } from './components/PresensiDaringSiswaView';
import { DevClockPanel } from './components/DevClockPanel';
import { getSession, clearSession, saveSession, isTeacherRole } from './services/api';
import { supabase } from './lib/supabase';
import { UserSession } from './types';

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
        <div role="alert" className="mx-auto max-w-2xl rounded-lg border border-rose-300 bg-white p-6 text-slate-800">
          <h1 className="text-lg font-bold">Tampilan presensi mengalami kendala</h1>
          <p className="mt-2 text-sm text-rose-700">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Muat ulang aplikasi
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

function readSavedTab(): NavTab {
  try {
    const saved = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    if (saved && (VALID_TABS as readonly string[]).includes(saved)) {
      return saved as NavTab;
    }
  } catch {
    // Abaikan
  }
  return 'dashboard';
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = getSession();
    if (saved && saved.provider === 'supabase' && !supabase) {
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
  const attendanceToken = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('presensiDaring');
  const isTeacher = isTeacherRole(user?.role);

  const handleSelectTab = (tab: NavTab) => {
    setCurrentTab(tab);
    try {
      localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, tab);
    } catch {
      // Abaikan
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
      if (savedUser.provider === 'supabase' && !supabase) {
        clearSession();
        setUser(null);
      } else {
        // Sinkronkan kembali ke cookie & localStorage agar sesi Admin/Guru tetap bertahan saat refresh / buka ulang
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
          // PENTING: Hanya hapus sesi jika sesi yang tersimpan memang milik Supabase.
          // Jangan pernah menghapus sesi login Admin/Guru (provider === 'local') ketika Supabase tidak memiliki sesi OAuth!
          const activeSaved = getSession();
          if (activeSaved?.provider === 'supabase') {
            clearSession();
            setUser(null);
          }
          return;
        }

        let role = 'Pengunjung';
        if (import.meta.env.VITE_ATTENDANCE_BACKEND === 'supabase') {
          const { data, error } = await supabase
            .from('presensi8g_staff_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .maybeSingle();
          if (error) {
            console.error('Gagal memuat peran petugas dari Supabase:', error);
          } else if (data?.role === 'admin') {
            role = 'Admin';
          } else if (data?.role === 'teacher') {
            role = 'Guru';
          }
        }

        if (!mounted || authEventVersion !== requestVersion) return;
        const expiresAt = typeof session.expires_at === 'number'
          ? session.expires_at * 1000
          : undefined;
        const nextUser: UserSession = {
          username: session.user.email || session.user.user_metadata?.full_name || 'user',
          nama: session.user.user_metadata?.full_name || session.user.email || 'User',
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

      void hydrate();
      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    setIsReady(true);
  }, []);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }

    clearSession();
    try {
      localStorage.removeItem(ACTIVE_TAB_STORAGE_KEY);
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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Memuat aplikasi...
      </div>
    );
  }

  if (attendanceToken !== null) {
    return <PresensiDaringSiswaView token={attendanceToken} />;
  }

  // If not logged in, show login page
  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="digital-app-shell text-slate-100">
      <div className="digital-grid" />
      <div className="digital-noise" />

      <div className="relative flex min-h-screen flex-col lg:flex-row">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          user={user}
          onLogout={handleLogout}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        <main className="relative flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto max-h-screen z-10">
          <div className="mx-auto max-w-7xl">
            <div className="digital-topbar">
              <div
                className="digital-topbar-badge"
                onClick={import.meta.env.DEV ? handleDevClockTrigger : undefined}
              >
                Digital Class
              </div>
              <div className="digital-topbar-info">
                <span className="digital-topbar-dot" />
                <span>Kelas 8.G • Sistem Presensi</span>
              </div>
            </div>

            <div key={currentTab} className="page-enter">
              {currentTab === 'dashboard' && (isTeacher
                ? <GuruDashboardView guruNama={user?.nama || user?.username || 'Guru'} onNavigate={handleSelectTab} />
                : <DashboardView onNavigate={handleSelectTab} userRole={user?.role} />)}
              {currentTab === 'presensi' && (
                <PresensiErrorBoundary>
                  <PresensiView />
                </PresensiErrorBoundary>
              )}
              {currentTab === 'presensi-daring' && <PresensiDaringView />}
              {currentTab === 'presensi-mapel' && (
                <PresensiMapelView
                  guruNama={user?.nama || user?.username || 'Guru'}
                  userRole={user?.role || ''}
                />
              )}
              {currentTab === 'rekap' && <RekapView userRole={user?.role} />}
              {currentTab === 'rules' && <RulesView canManageHolidays={user.role === 'Admin'} />}
              {currentTab === 'siswa' && <SiswaView />}
              {currentTab === 'random-call' && <RandomCallView />}
              {currentTab === 'settings' && <SettingsView />}
            </div>
          </div>
        </main>
      </div>
      {import.meta.env.DEV && devClockPanelOpen && (
        <DevClockPanel onClose={() => setDevClockPanelOpen(false)} />
      )}
    </div>
  );
}
