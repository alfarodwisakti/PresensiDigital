import React from 'react';
import { ClipboardCheck, Link2, ScanFace } from 'lucide-react';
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
  const sections = isTeacher
    ? [{ id: 'presensi-mapel' as const, label: 'Presensi Mapel', icon: ClipboardCheck }]
    : [
      { id: 'presensi' as const, label: 'Harian (Wajah / Manual)', icon: ScanFace },
      { id: 'presensi-daring' as const, label: 'Presensi Daring', icon: Link2 },
      { id: 'presensi-mapel' as const, label: 'Presensi Mapel', icon: ClipboardCheck }
    ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {!isTeacher && (
        <nav aria-label="Jenis presensi" className="flex flex-wrap gap-2 rounded-2xl border border-cyan-300/15 bg-slate-900/70 p-2">
          {sections.map((item) => {
            const Icon = item.icon;
            const selected = (item.id === 'presensi' && section === 'daily')
              || (item.id === 'presensi-daring' && section === 'online')
              || (item.id === 'presensi-mapel' && section === 'subject');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={selected ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  selected
                    ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-300/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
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
