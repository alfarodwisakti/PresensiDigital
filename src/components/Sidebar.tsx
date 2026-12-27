import React, { useEffect, useRef } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Dices,
  Flame,
  Globe,
  LayoutGrid,
  LogOut,
  ScanFace,
  SlidersHorizontal,
  Users,
  X
} from 'lucide-react';
import { UserSession } from '../types';
import { getDisplayRoleLabel, getEffectiveUiRole, getTeacherAdminViewOverride, isTeacherRole } from '../services/api';

export type NavTab =
  | 'dashboard'
  | 'presensi'
  | 'presensi-daring'
  | 'presensi-mapel'
  | 'rekap'
  | 'siswa'
  | 'random-call'
  | 'streak'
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
  const mobileDialogRef = useRef<HTMLElement | null>(null);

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
      id: 'presensi-daring',
      label: 'Presensi Daring',
      shortLabel: 'Daring',
      icon: Globe,
      desc: 'Buat tautan sesi kapan pun'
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
      id: 'streak',
      label: 'Peringkat Streak',
      shortLabel: 'Streak',
      icon: Flame,
      desc: 'Lencana hadir tepat waktu'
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
      desc: 'Supabase & salinan Spreadsheet'
    }
  ];

  const effectiveRole = getEffectiveUiRole(user);
  const isTeacher = isTeacherRole(effectiveRole);
  const isPriorityTeacher = Boolean(getTeacherAdminViewOverride(user));
  const displayRoleLabel = getDisplayRoleLabel(user);

  const visibleNavItems =
    user?.role === 'Pengunjung'
      ? navItems.filter(
          (item) => item.id === 'dashboard' || item.id === 'rekap' || item.id === 'streak' || item.id === 'rules'
        )
      : isTeacher
        ? navItems.filter(
            (item) =>
              item.id === 'dashboard' ||
              item.id === 'presensi' ||
              item.id === 'presensi-daring' ||
              item.id === 'rekap' ||
              item.id === 'streak' ||
              item.id === 'rules'
          )
        : navItems;

  const displayedNavItems = isTeacher
    ? visibleNavItems.map((item) =>
        item.id === 'dashboard'
          ? { ...item, label: 'Ruang Guru', shortLabel: 'Guru', desc: 'Jadwal mengajar aktif' }
          : item.id === 'presensi'
            ? { ...item, label: 'Presensi Mapel', shortLabel: 'Mapel', desc: 'Absensi per jadwal' }
            : item.id === 'rekap'
              ? { ...item, label: 'Rekap Mapel', shortLabel: 'Rekap', desc: 'Rekap mapel Anda' }
              : item
      )
    : isPriorityTeacher
      ? visibleNavItems.map((item) =>
          item.id === 'dashboard'
            ? { ...item, label: 'Ruang Guru', shortLabel: 'Guru', desc: 'Jadwal mengajar aktif' }
            : item
        )
      : visibleNavItems;

  const isItemActive = (id: NavTab) => {
    if (id === 'presensi') {
      return (
        currentTab === 'presensi' ||
        currentTab === 'presensi-mapel' ||
        (!isTeacher && currentTab === 'presensi-daring')
      );
    }
    return currentTab === id;
  };

  useEffect(() => {
    activeTabButtonRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest'
    });
  }, [currentTab]);

  // R-32 Modal focus trap & Escape handler for Mobile Navigation Sheet
  useEffect(() => {
    if (!mobileOpen) return;
    const dialog = mobileDialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable?.[0];
    const last = focusable?.[focusable.length - 1];
    first?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (event.key === 'Tab' && first && last) {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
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
      {/* Top Floating Liquid Glass Command Deck (R-10 Element #1) */}
      <header className="sticky top-0 z-40 w-full px-3 pt-2.5 sm:px-5 sm:pt-3.5 lg:px-6">
        <div className="liquid-glass mx-auto max-w-7xl rounded-[22px] px-3.5 py-2 sm:px-4">
          <div className="flex items-center justify-between gap-3">
            {/* Brand Identity */}
            {onBrandTrigger ? (
              <button
                type="button"
                onClick={onBrandTrigger}
                className="flex min-h-[44px] shrink-0 items-center gap-3 rounded-xl px-1 text-left select-none"
                aria-label="Identitas Presensi 8.G SMPN 18 Padang"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0A264E] shadow-xs ring-1 ring-slate-200/80">
                  <img
                    src="/icons/icon-192.png?v=2"
                    alt="Logo Presensi Digital 8.G"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="leading-tight">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                      Presensi 8.G
                    </span>
                    <span className="inline-flex items-center rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-sky-800">
                      SMPN 18
                    </span>
                  </span>
                  <span className="block text-[11px] font-medium text-slate-600">
                    Kelas Digital &amp; Biometrik 3D
                  </span>
                </span>
              </button>
            ) : (
              <div className="flex min-h-[44px] shrink-0 items-center gap-3 px-1">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0A264E] shadow-xs ring-1 ring-slate-200/80">
                  <img
                    src="/icons/icon-192.png?v=2"
                    alt="Logo Presensi Digital 8.G"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                      Presensi 8.G
                    </span>
                    <span className="inline-flex items-center rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-sky-800">
                      SMPN 18
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-600">
                    Kelas Digital &amp; Biometrik 3D
                  </p>
                </div>
              </div>
            )}

            {/* Desktop Horizontal Sculpted Tab Track */}
            <nav
              aria-label="Navigasi utama"
              className="tab-scroller hidden lg:flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/70 p-1"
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
                    className={`group relative flex min-h-[40px] flex-none items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150 xl:px-4 xl:text-[13px] ${
                      isActive
                        ? 'bg-sky-100/95 font-bold text-sky-900 ring-1 ring-inset ring-sky-300'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 active:bg-slate-200/70'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                        isActive
                          ? 'text-sky-700'
                          : 'text-slate-600 group-hover:text-sky-700'
                      }`}
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 bottom-0 border-b-2 border-sky-700"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right User Identity & Quick Actions */}
            <div className="flex shrink-0 items-center gap-2">
              {user && (
                <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white/80 py-1 pl-1.5 pr-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-700 text-xs font-extrabold text-white">
                    {user.nama ? user.nama.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="max-w-[172px] leading-none">
                    <div className="truncate text-xs font-bold text-slate-900">{user.nama}</div>
                    <div className="mt-0.5 truncate text-[10px] font-semibold text-sky-800">
                      {displayRoleLabel}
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
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 active:bg-rose-200"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span className="hidden xl:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Liquid Glass Dock (R-10 Element #1 on Mobile) */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="mobile-dock-safe fixed inset-x-3 bottom-2 z-40 lg:hidden"
      >
        <div className="liquid-glass mx-auto flex max-w-md items-center justify-around gap-1.5 rounded-[22px] px-2 py-1.5">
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
                className={`group relative flex min-h-[46px] min-w-[44px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] transition-colors ${
                  isActive
                    ? 'bg-sky-100/95 font-bold text-sky-900 ring-1 ring-inset ring-sky-300'
                    : 'font-semibold text-slate-600 hover:bg-white/70 hover:text-slate-900 active:bg-slate-200/60'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-[18px] w-[18px] ${
                    isActive ? 'text-sky-700' : 'text-slate-600'
                  }`}
                />
                <span className="max-w-full truncate leading-none">{item.shortLabel}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 top-0 border-t-2 border-sky-700"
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
              className={`relative flex min-h-[46px] min-w-[44px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] transition-colors ${
                mobileOpen || activeSecondaryMobile
                  ? 'bg-sky-100/95 font-bold text-sky-900 ring-1 ring-inset ring-sky-300'
                  : 'font-semibold text-slate-600 hover:bg-white/70 hover:text-slate-900 active:bg-slate-200/60'
              }`}
            >
              {mobileOpen ? (
                <X aria-hidden="true" className="h-[18px] w-[18px] text-sky-700" />
              ) : (
                <Compass
                  aria-hidden="true"
                  className={`h-[18px] w-[18px] ${
                    activeSecondaryMobile ? 'text-sky-700' : 'text-slate-600'
                  }`}
                />
              )}
              <span className="leading-none">Menu</span>
              {activeSecondaryMobile && !mobileOpen && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3.5 top-0 border-t-2 border-sky-700"
                />
              )}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Full Navigation Sheet (Solid Crisp White Dialog per R-10) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <section
            ref={mobileDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-sheet-title"
            className="mobile-dock-safe relative z-10 mx-3 mb-3 rounded-[22px] border border-slate-200 bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="mobile-nav-sheet-title" className="text-base font-extrabold text-slate-900">
                Pilih Modul Kelas 8.G
              </h2>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 active:bg-slate-200"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                    className={`group flex min-h-[56px] items-center gap-3 rounded-xl p-3 text-left transition ${
                      isActive
                        ? 'border-2 border-sky-700 bg-sky-50 text-slate-900'
                        : 'border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 active:bg-slate-200/70'
                    }`}
                  >
                    <span
                      className={`icon-halo h-9 w-9 shrink-0 ${
                        isActive
                          ? 'bg-sky-700 text-white'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200'
                      }`}
                    >
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">{item.label}</div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-600">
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
