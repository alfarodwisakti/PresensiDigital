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
  currentUsername?: string;
}

export const PresensiMenuView: React.FC<PresensiMenuViewProps> = ({
  activeTab,
  onSelectTab,
  guruNama,
  userRole,
  currentUsername
}) => {
  const isTeacher = isTeacherRole(userRole);
  const section =
    activeTab === 'presensi-daring'
      ? 'online'
      : isTeacher || activeTab === 'presensi-mapel'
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
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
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
                className={`group relative flex min-h-[68px] items-center gap-3.5 overflow-hidden rounded-[20px] px-4 py-3.5 text-left transition ${
                  selected
                    ? 'border-2 border-sky-700 bg-sky-50/90 text-slate-900 shadow-2xs'
                    : 'surface-card text-slate-700 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100'
                }`}
              >
                <span
                  className={`icon-halo flex h-10 w-10 shrink-0 items-center justify-center ${
                    selected
                      ? 'bg-sky-700 text-white'
                      : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 group-hover:text-sky-700'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-extrabold tracking-tight text-slate-900">
                    {item.label}
                  </div>
                  <div
                    className={`mt-0.5 truncate text-xs ${
                      selected ? 'font-medium text-sky-900' : 'text-slate-600'
                    }`}
                  >
                    {item.sub}
                  </div>
                </div>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-5 bottom-0 border-b-2 border-sky-700"
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {section === 'daily' && <PresensiView />}
      {section === 'online' && <PresensiDaringView userRole={userRole} currentUsername={currentUsername} />}
      {section === 'subject' && (
        <PresensiMapelView guruNama={guruNama} userRole={userRole} />
      )}
    </div>
  );
};
