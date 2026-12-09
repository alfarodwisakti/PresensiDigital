import React, { useEffect, useRef } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Dices,
  GraduationCap,
  LayoutGrid,
  LogOut,
  ScanFace,
  SlidersHorizontal,
  Users,
  X
} from 'lucide-react';
import { UserSession } from '../types';
import { isTeacherRole } from '../services/api';

export type NavTab =
  | 'dashboard'
  | 'presensi'
  | 'presensi-daring'
  | 'presensi-mapel'
  | 'rekap'
  | 'siswa'
  | 'random-call'
  | 'rules'
  | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: UserSession | null;
  onLogout: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onBrandTrigger?: () => void;
}

interface NavDefinition {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  mobilePrimary?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  user,
  onLogout,
  mobileOpen,
  setMobileOpen,
  onBrandTrigger
}) => {
  const activeTabButtonRef = useRef<HTMLButtonElement | null>(null);

  const navItems: NavDefinition[] = [
    {
      id: 'dashboard',
      label: 'Beranda',
      shortLabel: 'Beranda',
      icon: LayoutGrid,
      desc: 'Pantauan langsung kehadiran',
      mobilePrimary: true
    },
    {
      id: 'presensi',
      label: 'Presensi 3D',
      shortLabel: 'Presensi',
      icon: ScanFace,
      desc: '3D Face Mesh, QR & mapel',
      mobilePrimary: true
    },
    {
      id: 'rekap',
      label: 'Analitik & Rekap',
      shortLabel: 'Rekap',
      icon: BarChart3,
      desc: 'Statistik periode & PDF',
      mobilePrimary: true
    },
    {
      id: 'siswa',
      label: 'Data Siswa',
      shortLabel: 'Siswa',
      icon: Users,
      desc: 'Biometrik 3D & kartu QR',
      mobilePrimary: true
    },
    {
      id: 'random-call',
      label: 'Panggil Acak',
      shortLabel: 'Acak',
      icon: Dices,
      desc: 'Roda interaktif & suara'
    },
    {
      id: 'rules',
      label: 'Aturan',
      shortLabel: 'Aturan',
      icon: BookOpen,
      desc: 'Jadwal WIB & hari libur'
    },
    {
      id: 'settings',
      label: 'Sistem',
      shortLabel: 'Sistem',
      icon: SlidersHorizontal,
      desc: 'Koneksi Apps Script'
    }
  ];

  const isTeacher = isTeacherRole(user?.role);
  const isPresensiTab =
    currentTab === 'presensi' ||
    currentTab === 'presensi-daring' ||
    currentTab === 'presensi-mapel';

  const visibleNavItems =
    user?.role === 'Pengunjung'
      ? navItems.filter(
          (item) => item.id === 'dashboard' || item.id === 'rekap' || item.id === 'rules'
        )
      : isTeacher
        ? navItems.filter(
            (item) => item.id === 'dashboard' || item.id === 'presensi' || item.id === 'rules'
          )
        : navItems;

  const displayedNavItems = isTeacher
    ? visibleNavItems.map((item) =>
        item.id === 'dashboard'
          ? { ...item, label: 'Ruang Guru', shortLabel: 'Guru', desc: 'Jadwal mengajar aktif' }
          : item.id === 'presensi'
            ? { ...item, label: 'Presensi Mapel', shortLabel: 'Mapel', desc: 'Absensi per jadwal' }
            : item
      )
    : visibleNavItems;

  const isItemActive = (id: NavTab) => (id === 'presensi' ? isPresensiTab : currentTab === id);

  useEffect(() => {
    activeTabButtonRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest'
    });
  }, [currentTab]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, setMobileOpen]);

  const primaryMobileTabs =
    displayedNavItems.length <= 4
      ? displayedNavItems
      : displayedNavItems.filter((item) => item.mobilePrimary).slice(0, 4);
  const hasSecondaryMobileItems = displayedNavItems.length > primaryMobileTabs.length;
  const activeSecondaryMobile =
    hasSecondaryMobileItems &&
    displayedNavItems.some(
      (item) =>
        !primaryMobileTabs.some((primary) => primary.id === item.id) && isItemActive(item.id)
    );

  return (
    <>
      {/* Top Floating Command Deck (Desktop & Mobile Slim Header) */}
      <header className="sticky top-0 z-40 w-full px-3 pt-2.5 sm:px-5 sm:pt-3.5 lg:px-6">
        <div className="mx-auto max-w-7xl rounded-[22px] border border-white/[0.09] bg-slate-950/80 px-3.5 py-2.5 shadow-[0_20px_50px_-15px_rgba(2,6,23,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:px-4">
          <div className="flex items-center justify-between gap-3">
            {/* Brand Identity Capsule */}
            <div
              onClick={onBrandTrigger}
              className={`flex shrink-0 items-center gap-3 ${
                onBrandTrigger ? 'cursor-pointer select-none' : ''
              }`}
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-400/25 via-sky-500/20 to-indigo-500/25 text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-cyan-300/30"
                />
                <GraduationCap aria-hidden="true" className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                    Presensi 8.G
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 ring-1 ring-inset ring-emerald-400/25">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    SMPN 18
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Digital Class &amp; 3D Biometric System
                </p>
              </div>
            </div>

            {/* Desktop Horizontal Sculpted Tab Track */}
            <nav
              aria-label="Navigasi utama"
              className="tab-scroller hidden lg:flex items-center gap-1 rounded-2xl bg-slate-900/75 p-1 ring-1 ring-inset ring-white/[0.06]"
            >
              {displayedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    ref={isActive ? activeTabButtonRef : undefined}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group relative flex flex-none items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 xl:px-4 xl:text-[13px] ${
                      isActive
                        ? 'bg-gradient-to-b from-cyan-400/18 to-blue-500/10 text-white shadow-[0_8px_20px_-6px_rgba(34,211,238,0.28)] ring-1 ring-inset ring-cyan-300/30'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'scale-105 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                          : 'text-slate-400 group-hover:-translate-y-0.5 group-hover:text-cyan-200'
                      }`}
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 bottom-0 border-b-2 border-cyan-300"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right User Identity & Quick Actions */}
            <div className="flex shrink-0 items-center gap-2">
              {user && (
                <div className="hidden sm:flex items-center gap-2.5 rounded-full bg-white/[0.04] py-1 pl-1.5 pr-3 ring-1 ring-inset ring-white/[0.08]">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 to-indigo-500/30 text-xs font-extrabold text-cyan-100 ring-1 ring-cyan-300/30">
                    {user.nama ? user.nama.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="max-w-[120px] leading-none">
                    <div className="truncate text-xs font-bold text-slate-100">{user.nama}</div>
                    <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300/90">
                      {user.role || 'Admin'}
                    </div>
                  </div>
                </div>
              )}

              <button
                id="btnLogout"
                type="button"
                onClick={onLogout}
                title="Keluar dari sesi"
                aria-label="Keluar dari akun"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 ring-1 ring-inset ring-rose-400/20 transition hover:bg-rose-500/20 hover:text-rose-100"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Glass Dock */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="mobile-dock-safe fixed inset-x-3 bottom-2 z-40 lg:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around gap-1 rounded-2xl border border-white/[0.11] bg-slate-950/88 px-2 py-1.5 shadow-[0_20px_50px_rgba(2,6,23,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
          {primaryMobileTabs.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-all ${
                  isActive
                    ? 'bg-cyan-400/14 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-[18px] w-[18px] transition-transform duration-200 ${
                    isActive
                      ? 'scale-110 text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                      : 'text-slate-400 group-active:scale-95'
                  }`}
                />
                <span className="max-w-full truncate leading-none">{item.shortLabel}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 border-t-2 border-cyan-300"
                  />
                )}
              </button>
            );
          })}

          {hasSecondaryMobileItems && (
            <button
              id="btnToggleMobileMenu"
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label="Menu navigasi lainnya"
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-all ${
                mobileOpen || activeSecondaryMobile
                  ? 'bg-indigo-400/16 text-indigo-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mobileOpen ? (
                <X aria-hidden="true" className="h-[18px] w-[18px] text-indigo-300" />
              ) : (
                <Compass
                  aria-hidden="true"
                  className={`h-[18px] w-[18px] ${
                    activeSecondaryMobile ? 'text-indigo-300' : 'text-slate-400'
                  }`}
                />
              )}
              <span className="leading-none">Menu</span>
              {activeSecondaryMobile && !mobileOpen && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 border-t-2 border-indigo-300"
                />
              )}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Full Navigation Sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi lengkap"
            className="mobile-dock-safe relative z-10 mx-3 mb-3 rounded-3xl border border-white/[0.12] bg-slate-900/95 p-5 shadow-2xl backdrop-blur-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Pusat Navigasi
                </p>
                <h2 className="text-base font-extrabold text-white">Pilih Modul Kelas 8.G</h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="rounded-full bg-white/[0.06] p-2 text-slate-300 hover:bg-white/[0.12]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {displayedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group flex items-start gap-3 rounded-2xl p-3 text-left transition ${
                      isActive
                        ? 'bg-cyan-400/15 text-white ring-1 ring-cyan-300/35'
                        : 'bg-white/[0.03] text-slate-300 ring-1 ring-white/[0.06] hover:bg-white/[0.07]'
                    }`}
                  >
                    <span
                      className={`icon-halo mt-0.5 h-9 w-9 shrink-0 rounded-full ${
                        isActive
                          ? 'bg-cyan-400/20 text-cyan-200'
                          : 'bg-white/[0.06] text-slate-300'
                      }`}
                    >
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.label}</div>
                      <div className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </>
  );
};
