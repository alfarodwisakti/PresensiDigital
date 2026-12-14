import React from 'react';
import { motion } from 'motion/react';
import {
  Atom,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  Dumbbell,
  Globe2,
  HeartHandshake,
  Landmark,
  Languages,
  Palette,
  Scale,
  Sparkles,
  type LucideIcon
} from 'lucide-react';

export type SubjectKey =
  | 'matematika'
  | 'bahasa_indonesia'
  | 'bahasa_inggris'
  | 'informatika'
  | 'bk'
  | 'mulok'
  | 'prakarya'
  | 'pabp'
  | 'ips'
  | 'ipa'
  | 'pjok'
  | 'pp'
  | 'umum';

export interface SubjectTheme {
  key: SubjectKey;
  label: string;
  tagline: string;
  icon: LucideIcon;
  heroGradient: string;
  borderTint: string;
  badgeBg: string;
  badgeText: string;
  accentText: string;
  accentBg: string;
  accentRing: string;
  buttonBg: string;
  buttonHover: string;
  watermarkColor: string;
  floatingTokens: string[];
}

export function resolveSubjectKey(mapel?: string): SubjectKey {
  const m = (mapel || '').toLowerCase();
  if (m.includes('matematika') || m.includes('mtk')) return 'matematika';
  if (m.includes('indonesia') || m.includes('b.ind')) return 'bahasa_indonesia';
  if (m.includes('inggris') || m.includes('b.ing') || m.includes('english')) return 'bahasa_inggris';
  if (m.includes('informatika') || m.includes('tik') || m.includes('(inf)')) return 'informatika';
  if (m.includes('konseling') || /\bbk\b/.test(m)) return 'bk';
  if (m.includes('muatan lokal') || m.includes('mulok')) return 'mulok';
  if (m.includes('prakarya') || m.includes('(pra)') || m.includes('seni')) return 'prakarya';
  if (m.includes('pabp') || m.includes('agama') || m.includes('pai')) return 'pabp';
  if (/\bips\b/.test(m) || m.includes('sosial')) return 'ips';
  if (/\bipa\b/.test(m) || m.includes('alam') || m.includes('biologi') || m.includes('fisika')) return 'ipa';
  if (m.includes('pjok') || m.includes('olahraga') || m.includes('jasmani')) return 'pjok';
  if (m.includes('pancasila') || m.includes('ppkn') || /\(pp\)/.test(m)) return 'pp';
  return 'umum';
}

const THEMES: Record<SubjectKey, SubjectTheme> = {
  matematika: {
    key: 'matematika',
    label: 'Matematika',
    tagline: 'Logika, pola bilangan, dan pemecahan masalah terstruktur',
    icon: Calculator,
    heroGradient: 'from-indigo-50 via-white to-sky-50',
    borderTint: 'border-indigo-200',
    badgeBg: 'bg-indigo-100/90',
    badgeText: 'text-indigo-900',
    accentText: 'text-indigo-700',
    accentBg: 'bg-indigo-50',
    accentRing: 'ring-indigo-200',
    buttonBg: 'bg-indigo-700',
    buttonHover: 'hover:bg-indigo-800',
    watermarkColor: 'text-indigo-600',
    floatingTokens: ['∑', 'π', '√x', 'Δ', '∞']
  },
  bahasa_indonesia: {
    key: 'bahasa_indonesia',
    label: 'Bahasa Indonesia',
    tagline: 'Literasi, tata bahasa, dan ekspresi sastra Nusantara',
    icon: BookOpen,
    heroGradient: 'from-rose-50 via-white to-amber-50/70',
    borderTint: 'border-rose-200',
    badgeBg: 'bg-rose-100/90',
    badgeText: 'text-rose-900',
    accentText: 'text-rose-700',
    accentBg: 'bg-rose-50',
    accentRing: 'ring-rose-200',
    buttonBg: 'bg-rose-700',
    buttonHover: 'hover:bg-rose-800',
    watermarkColor: 'text-rose-600',
    floatingTokens: ['“ ”', 'Aa', 'Puisi', 'EBI', '¶']
  },
  bahasa_inggris: {
    key: 'bahasa_inggris',
    label: 'Bahasa Inggris',
    tagline: 'Global communication, reading fluency & active speaking',
    icon: Languages,
    heroGradient: 'from-sky-50 via-white to-cyan-50',
    borderTint: 'border-sky-200',
    badgeBg: 'bg-sky-100/90',
    badgeText: 'text-sky-900',
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-50',
    accentRing: 'ring-sky-200',
    buttonBg: 'bg-sky-700',
    buttonHover: 'hover:bg-sky-800',
    watermarkColor: 'text-sky-600',
    floatingTokens: ['Hello!', 'A–Z', 'Speak', 'Read', 'World']
  },
  informatika: {
    key: 'informatika',
    label: 'Informatika',
    tagline: 'Berpikir komputasional, algoritma, dan literasi digital',
    icon: Cpu,
    heroGradient: 'from-emerald-50 via-white to-teal-50',
    borderTint: 'border-emerald-200',
    badgeBg: 'bg-emerald-100/90',
    badgeText: 'text-emerald-900',
    accentText: 'text-emerald-700',
    accentBg: 'bg-emerald-50',
    accentRing: 'ring-emerald-200',
    buttonBg: 'bg-emerald-700',
    buttonHover: 'hover:bg-emerald-800',
    watermarkColor: 'text-emerald-600',
    floatingTokens: ['</>', '{ }', '01', '>_', 'if()']
  },
  ipa: {
    key: 'ipa',
    label: 'Ilmu Pengetahuan Alam',
    tagline: 'Eksplorasi fenomena alam, eksperimen, dan metode ilmiah',
    icon: Atom,
    heroGradient: 'from-teal-50 via-white to-emerald-50/70',
    borderTint: 'border-teal-200',
    badgeBg: 'bg-teal-100/90',
    badgeText: 'text-teal-900',
    accentText: 'text-teal-700',
    accentBg: 'bg-teal-50',
    accentRing: 'ring-teal-200',
    buttonBg: 'bg-teal-700',
    buttonHover: 'hover:bg-teal-800',
    watermarkColor: 'text-teal-600',
    floatingTokens: ['H₂O', 'F=ma', 'DNA', 'O₂', '°C']
  },
  ips: {
    key: 'ips',
    label: 'Ilmu Pengetahuan Sosial',
    tagline: 'Dinamika masyarakat, geografi, ekonomi, dan sejarah bangsa',
    icon: Globe2,
    heroGradient: 'from-amber-50 via-white to-orange-50/70',
    borderTint: 'border-amber-200',
    badgeBg: 'bg-amber-100/90',
    badgeText: 'text-amber-950',
    accentText: 'text-amber-800',
    accentBg: 'bg-amber-50',
    accentRing: 'ring-amber-200',
    buttonBg: 'bg-amber-700',
    buttonHover: 'hover:bg-amber-800',
    watermarkColor: 'text-amber-600',
    floatingTokens: ['N', 'E', 'S', 'W', 'Rp']
  },
  pabp: {
    key: 'pabp',
    label: 'Pendidikan Agama & Budi Pekerti',
    tagline: 'Pembentukan akhlak mulia, ketakwaan, dan toleransi',
    icon: Sparkles,
    heroGradient: 'from-green-50 via-white to-emerald-50',
    borderTint: 'border-green-200',
    badgeBg: 'bg-green-100/90',
    badgeText: 'text-green-900',
    accentText: 'text-green-800',
    accentBg: 'bg-green-50',
    accentRing: 'ring-green-200',
    buttonBg: 'bg-green-700',
    buttonHover: 'hover:bg-green-800',
    watermarkColor: 'text-green-700',
    floatingTokens: ['✦', 'Akhlak', 'Ilmu', 'Adab', '☪']
  },
  pp: {
    key: 'pp',
    label: 'Pendidikan Pancasila',
    tagline: 'Nilai kebangsaan, konstitusi, dan karakter pelajar Pancasila',
    icon: Scale,
    heroGradient: 'from-red-50 via-white to-amber-50/60',
    borderTint: 'border-red-200',
    badgeBg: 'bg-red-100/90',
    badgeText: 'text-red-900',
    accentText: 'text-red-700',
    accentBg: 'bg-red-50',
    accentRing: 'ring-red-200',
    buttonBg: 'bg-red-700',
    buttonHover: 'hover:bg-red-800',
    watermarkColor: 'text-red-600',
    floatingTokens: ['★', 'UUD', 'NKRI', 'Adil', 'Sila']
  },
  pjok: {
    key: 'pjok',
    label: 'PJOK',
    tagline: 'Kebugaran jasmani, sportivitas, dan gaya hidup aktif',
    icon: Dumbbell,
    heroGradient: 'from-orange-50 via-white to-amber-50',
    borderTint: 'border-orange-200',
    badgeBg: 'bg-orange-100/90',
    badgeText: 'text-orange-950',
    accentText: 'text-orange-700',
    accentBg: 'bg-orange-50',
    accentRing: 'ring-orange-200',
    buttonBg: 'bg-orange-700',
    buttonHover: 'hover:bg-orange-800',
    watermarkColor: 'text-orange-600',
    floatingTokens: ['⏱', 'BPM', '100m', 'Fair', 'Go!']
  },
  prakarya: {
    key: 'prakarya',
    label: 'Prakarya',
    tagline: 'Kreativitas rekayasa, kerajinan tangan, dan karya inovatif',
    icon: Palette,
    heroGradient: 'from-purple-50 via-white to-fuchsia-50/70',
    borderTint: 'border-purple-200',
    badgeBg: 'bg-purple-100/90',
    badgeText: 'text-purple-900',
    accentText: 'text-purple-700',
    accentBg: 'bg-purple-50',
    accentRing: 'ring-purple-200',
    buttonBg: 'bg-purple-700',
    buttonHover: 'hover:bg-purple-800',
    watermarkColor: 'text-purple-600',
    floatingTokens: ['◈', 'Karya', 'Desain', 'Craft', '✦']
  },
  mulok: {
    key: 'mulok',
    label: 'Muatan Lokal Minangkabau',
    tagline: 'Kearifan lokal, adat basandi syarak, dan budaya Ranah Minang',
    icon: Landmark,
    heroGradient: 'from-yellow-50 via-white to-amber-50',
    borderTint: 'border-yellow-300',
    badgeBg: 'bg-yellow-100/90',
    badgeText: 'text-yellow-950',
    accentText: 'text-yellow-800',
    accentBg: 'bg-yellow-50',
    accentRing: 'ring-yellow-300',
    buttonBg: 'bg-yellow-700',
    buttonHover: 'hover:bg-yellow-800',
    watermarkColor: 'text-yellow-700',
    floatingTokens: ['Minang', 'Adat', 'Pituah', '◈', 'Sumbar']
  },
  bk: {
    key: 'bk',
    label: 'Bimbingan Konseling',
    tagline: 'Pendampingan karakter, minat bakat, dan kesejahteraan siswa',
    icon: HeartHandshake,
    heroGradient: 'from-pink-50 via-white to-rose-50',
    borderTint: 'border-pink-200',
    badgeBg: 'bg-pink-100/90',
    badgeText: 'text-pink-900',
    accentText: 'text-pink-700',
    accentBg: 'bg-pink-50',
    accentRing: 'ring-pink-200',
    buttonBg: 'bg-pink-700',
    buttonHover: 'hover:bg-pink-800',
    watermarkColor: 'text-pink-600',
    floatingTokens: ['Peduli', 'Tumbuh', 'Fokus', '♥', 'Bakat']
  },
  umum: {
    key: 'umum',
    label: 'Mata Pelajaran Kelas',
    tagline: 'Jadwal mengajar aktif dan akses cepat presensi mata pelajaran Anda',
    icon: Compass,
    heroGradient: 'from-sky-50 via-white to-slate-50',
    borderTint: 'border-slate-200',
    badgeBg: 'bg-sky-100/90',
    badgeText: 'text-sky-900',
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-50',
    accentRing: 'ring-sky-200',
    buttonBg: 'bg-sky-700',
    buttonHover: 'hover:bg-sky-800',
    watermarkColor: 'text-sky-600',
    floatingTokens: ['8.G', 'SMP 18', 'Hadir', '★']
  }
};

export function getSubjectTheme(mapel?: string): SubjectTheme {
  return THEMES[resolveSubjectKey(mapel)];
}

export const SubjectAnimatedEmblem: React.FC<{ subjectKey: SubjectKey }> = ({ subjectKey }) => {
  switch (subjectKey) {
    case 'matematika':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-indigo-600/80" aria-hidden="true">
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <polygon
              points="60,12 104,38 104,82 60,108 16,82 16,38"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
          </motion.g>
          <motion.polygon
            points="60,26 90,82 30,82"
            fill="rgba(99, 102, 241, 0.12)"
            stroke="currentColor"
            strokeWidth="2.5"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '62px' }}
          />
          <text x="60" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="currentColor">
            π
          </text>
        </svg>
      );

    case 'ipa':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-teal-600/85" aria-hidden="true">
          <circle cx="60" cy="60" r="8" fill="currentColor" />
          {[0, 60, 120].map((angle, idx) => (
            <motion.g
              key={angle}
              transform={`rotate(${angle} 60 60)`}
              animate={{ rotate: [angle, angle + 360] }}
              transition={{ duration: 10 + idx * 3, repeat: Infinity, ease: 'linear' }}
              style={{ originX: '60px', originY: '60px' }}
            >
              <ellipse cx="60" cy="60" rx="44" ry="16" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <circle cx="104" cy="60" r="4.5" fill="currentColor" />
            </motion.g>
          ))}
        </svg>
      );

    case 'informatika':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-emerald-700/85" aria-hidden="true">
          <rect
            x="16"
            y="24"
            width="88"
            height="72"
            rx="14"
            fill="rgba(16, 185, 129, 0.1)"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle cx="30" cy="36" r="3" fill="currentColor" />
          <circle cx="40" cy="36" r="3" fill="currentColor" />
          <circle cx="50" cy="36" r="3" fill="currentColor" />
          <path d="M36 56 L48 66 L36 76" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <motion.line
            x1="56"
            y1="76"
            x2="80"
            y2="76"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={{ opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      );

    case 'bahasa_indonesia':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-rose-700/85" aria-hidden="true">
          <motion.g
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M22 36 C38 30, 52 34, 60 42 C68 34, 82 30, 98 36 L98 86 C82 80, 68 84, 60 92 C52 84, 38 80, 22 86 Z"
              fill="rgba(225, 29, 72, 0.1)"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="60" y1="42" x2="60" y2="92" stroke="currentColor" strokeWidth="2.2" />
            <path d="M32 50 H50 M32 60 H48 M70 50 H88 M70 60 H84" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'bahasa_inggris':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-sky-700/85" aria-hidden="true">
          <circle cx="60" cy="60" r="38" fill="rgba(2, 132, 199, 0.08)" stroke="currentColor" strokeWidth="2.4" />
          <motion.g
            animate={{ scaleX: [1, 0.55, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <ellipse cx="60" cy="60" rx="18" ry="38" fill="none" stroke="currentColor" strokeWidth="2" />
          </motion.g>
          <line x1="22" y1="60" x2="98" y2="60" stroke="currentColor" strokeWidth="2" />
          <path d="M30 42 H90 M30 78 H90" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 3" />
        </svg>
      );

    case 'pabp':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-green-700/85" aria-hidden="true">
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <rect x="30" y="30" width="60" height="60" rx="4" fill="rgba(21, 128, 61, 0.08)" stroke="currentColor" strokeWidth="2.2" />
            <rect x="30" y="30" width="60" height="60" rx="4" transform="rotate(45 60 60)" fill="none" stroke="currentColor" strokeWidth="2.2" />
          </motion.g>
          <path d="M64 46 A14 14 0 1 0 74 70 A11 11 0 1 1 64 46 Z" fill="currentColor" />
        </svg>
      );

    case 'pp':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-red-700/85" aria-hidden="true">
          <path
            d="M60 16 L96 32 V58 C96 82 78 98 60 106 C42 98 24 82 24 58 V32 Z"
            fill="rgba(185, 28, 28, 0.1)"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <motion.polygon
            points="60,38 66,52 81,53 69,63 73,78 60,70 47,78 51,63 39,53 54,52"
            fill="currentColor"
            animate={{ scale: [1, 1.09, 1] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '60px' }}
          />
        </svg>
      );

    case 'ips':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-amber-700/85" aria-hidden="true">
          <circle cx="60" cy="60" r="38" fill="rgba(217, 119, 6, 0.08)" stroke="currentColor" strokeWidth="2.4" />
          <motion.g
            animate={{ rotate: [-14, 18, -14] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <polygon points="60,26 68,60 60,54 52,60" fill="currentColor" />
            <polygon points="60,94 68,60 60,66 52,60" fill="none" stroke="currentColor" strokeWidth="2" />
          </motion.g>
        </svg>
      );

    case 'pjok':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-orange-700/85" aria-hidden="true">
          <line x1="20" y1="96" x2="100" y2="96" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <motion.g
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="60" cy="54" r="24" fill="rgba(234, 88, 12, 0.14)" stroke="currentColor" strokeWidth="2.5" />
            <path d="M40 44 C52 54, 68 54, 80 44 M40 64 C52 54, 68 54, 80 64" fill="none" stroke="currentColor" strokeWidth="2" />
          </motion.g>
        </svg>
      );

    case 'prakarya':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-purple-700/85" aria-hidden="true">
          <motion.g
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '60px' }}
          >
            <path
              d="M60 22 C82 22, 98 36, 98 56 C98 70, 86 76, 76 76 C70 76, 68 82, 72 88 C76 94, 68 100, 56 98 C34 95, 22 78, 22 58 C22 36, 38 22, 60 22 Z"
              fill="rgba(147, 51, 234, 0.1)"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <circle cx="44" cy="48" r="4.5" fill="currentColor" />
            <circle cx="62" cy="40" r="4.5" fill="currentColor" />
            <circle cx="78" cy="50" r="4.5" fill="currentColor" />
          </motion.g>
        </svg>
      );

    case 'mulok':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-yellow-700/85" aria-hidden="true">
          {/* Siluet Gonjong Rumah Gadang */}
          <motion.path
            d="M16 48 Q38 62 46 30 Q54 58 60 22 Q66 58 74 30 Q82 62 104 48 L92 72 H28 Z"
            fill="rgba(202, 138, 4, 0.15)"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
            animate={{ y: [0, -2.5, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <rect x="34" y="72" width="52" height="24" rx="3" fill="rgba(202, 138, 4, 0.08)" stroke="currentColor" strokeWidth="2.2" />
          <line x1="48" y1="72" x2="48" y2="96" stroke="currentColor" strokeWidth="1.8" />
          <line x1="72" y1="72" x2="72" y2="96" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'bk':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-pink-700/85" aria-hidden="true">
          <motion.path
            d="M60 92 C32 74, 22 56, 22 42 C22 30, 32 22, 43 22 C51 22, 57 27, 60 33 C63 27, 69 22, 77 22 C88 22, 98 30, 98 42 C98 56, 88 74, 60 92 Z"
            fill="rgba(219, 39, 119, 0.12)"
            stroke="currentColor"
            strokeWidth="2.5"
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '58px' }}
          />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24 text-sky-700/80" aria-hidden="true">
          <motion.circle
            cx="60"
            cy="60"
            r="34"
            fill="rgba(3, 105, 161, 0.08)"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeDasharray="8 6"
            animate={{ rotate: 360 }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '60px', originY: '60px' }}
          />
          <polygon points="60,34 67,53 86,60 67,67 60,86 53,67 34,60 53,53" fill="currentColor" />
        </svg>
      );
  }
};
