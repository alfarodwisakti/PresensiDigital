import React from 'react';
import { ClipboardCheck, Globe, ScanFace } from 'lucide-react';
import { PresensiView } from './PresensiView';
import { PresensiDaringView } from './PresensiDaringView';
import { PresensiMapelView } from './PresensiMapelView';
import { isTeacherRole } from '../services/api';
import type { NavTab } from './Sidebar';

interface PresensiMenuViewProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  guruNama: string;
  userRole: string;
}

export const PresensiMenuView: React.FC<PresensiMenuViewProps> = ({
  activeTab,
  onSelectTab,
  guruNama,
  userRole
}) => {
  const isTeacher = isTeacherRole(userRole);
  const section = isTeacher
    ? 'subject'
    : activeTab === 'presensi-daring'
      ? 'online'
      : activeTab === 'presensi-mapel'
        ? 'subject'
        : 'daily';

  const sections = [
    {
      id: 'presensi' as const,
      key: 'daily' as const,
      label: 'Presensi Harian',
      sub: '3D Face Mesh, QR & Manual',
      icon: ScanFace
    },
    {
      id: 'presensi-daring' as const,
      key: 'online' as const,
      label: 'Sesi Kelas Daring',
      sub: 'Tautan verifikasi 3D jarak jauh',
      icon: Globe
    },
    {
      id: 'presensi-mapel' as const,
      key: 'subject' as const,
      label: 'Per Mata Pelajaran',
      sub: 'Jurnal kehadiran jadwal guru',
      icon: ClipboardCheck
    }
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {!isTeacher && (
        <nav
          aria-label="Mode pencatatan presensi"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {sections.map((item) => {
            const Icon = item.icon;
            const selected = item.key === section;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={selected ? 'page' : undefined}
                className={`group relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-4 py-3.5 text-left transition-all duration-200 ${
                  selected
                    ? 'bg-gradient-to-br from-cyan-500/18 via-sky-500/10 to-indigo-500/14 text-white shadow-[0_14px_34px_-10px_rgba(34,211,238,0.28)] ring-1 ring-inset ring-cyan-300/35'
                    : 'surface-card text-slate-300 hover:bg-slate-900/95 hover:text-white'
                }`}
              >
                <span
                  className={`icon-halo flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    selected
                      ? 'bg-cyan-400/20 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.28)]'
                      : 'bg-white/[0.05] text-slate-400 group-hover:text-cyan-300'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold tracking-tight">{item.label}</div>
                  <div
                    className={`mt-0.5 truncate text-xs ${
                      selected ? 'text-cyan-100/80' : 'text-slate-400'
                    }`}
                  >
                    {item.sub}
                  </div>
                </div>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-5 bottom-0 border-b-2 border-cyan-300"
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {section === 'daily' && <PresensiView />}
      {section === 'online' && !isTeacher && <PresensiDaringView />}
      {section === 'subject' && (
        <PresensiMapelView guruNama={guruNama} userRole={userRole} />
      )}
    </div>
  );
};
