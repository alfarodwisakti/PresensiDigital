import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  HelpCircle,
  Loader2,
  Search,
  UserCheck,
  WifiOff,
  XCircle
} from 'lucide-react';
import {
  DEFAULT_KELAS,
  getSubjectAttendanceRecap,
  isTeacherRole
} from '../services/api';
import { downloadSubjectAttendancePdf } from '../services/attendanceReportPdf';
import {
  getDemoClock,
  getDemoRekapMapel,
  subscribeToDemoClock,
  type DemoClockValue
} from '../services/attendanceDemo';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';
import type { RekapMapelData } from '../types';

interface RekapMapelSectionProps {
  userRole?: string;
  guruNama: string;
}

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const RekapMapelSection: React.FC<RekapMapelSectionProps> = ({ userRole, guruNama }) => {
  const isTeacher = isTeacherRole(userRole);
  const isAdmin = (userRole || '').toLowerCase() === 'admin';

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [tglMulai, setTglMulai] = useState(formatDateInput(monthStart));
  const [tglSelesai, setTglSelesai] = useState(formatDateInput(today));
  const [selectedGuru, setSelectedGuru] = useState('');
  const [selectedCourseKey, setSelectedCourseKey] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [demoClock, setDemoClock] = useState<DemoClockValue | null>(getDemoClock());
  const [data, setData] = useState<RekapMapelData>({
    courses: [],
    selectedCourse: null,
    totalPertemuan: 0,
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    perSiswa: [],
    riwayatPertemuan: []
  });

  const makeCourseKey = (guru: string, mapel: string, kelas: string) =>
    `${guru.toLowerCase()}|${mapel.toLowerCase()}|${kelas.toLowerCase()}`;

  const parseCourseKey = (key: string): { guru: string; mapel: string; kelas: string } | null => {
    const found = data.courses.find((c) => makeCourseKey(c.guru, c.mapel, c.kelas) === key);
    return found || null;
  };

  const loadMapelRekap = async (overrideCourse?: {
    guru?: string;
    mapel?: string;
    kelas?: string;
  }) => {
    setLoading(true);
    const activeTarget = overrideCourse ?? parseCourseKey(selectedCourseKey) ?? undefined;

    if (demoClock) {
      const demoData = getDemoRekapMapel(
        guruNama,
        isAdmin,
        activeTarget?.guru || selectedGuru || undefined,
        activeTarget?.mapel
      );
      setData(demoData);
      if (demoData.selectedCourse) {
        setSelectedGuru(demoData.selectedCourse.guru);
        setSelectedCourseKey(
          makeCourseKey(
            demoData.selectedCourse.guru,
            demoData.selectedCourse.mapel,
            demoData.selectedCourse.kelas
          )
        );
      }
      setSyncError(null);
      setLoading(false);
      return;
    }

    try {
      const res = await getSubjectAttendanceRecap({
        mulai: tglMulai,
        selesai: tglSelesai,
        guru: activeTarget?.guru || (isAdmin && selectedGuru ? selectedGuru : undefined),
        mapel: activeTarget?.mapel,
        kelas: activeTarget?.kelas
      });

      if (res.success && res.data) {
        setData(res.data);
        if (res.data.selectedCourse) {
          setSelectedGuru(res.data.selectedCourse.guru);
          setSelectedCourseKey(
            makeCourseKey(
              res.data.selectedCourse.guru,
              res.data.selectedCourse.mapel,
              res.data.selectedCourse.kelas
            )
          );
        }
        setSyncError(null);
      } else {
        setSyncError(res.message || 'Gagal memuat rekap mata pelajaran dari server.');
      }
    } catch (err) {
      console.error('Gagal memuat rekap mapel:', err);
      setSyncError('Tidak dapat terhubung ke server presensi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToDemoClock(() => setDemoClock(getDemoClock()));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    void loadMapelRekap();

    const channel = supabase
      ?.channel(`${CLASS_REALTIME_TOPIC}-mapel`)
      .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
        void loadMapelRekap();
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'presensi8g_subject_attendance' },
        () => {
          void loadMapelRekap();
        }
      )
      .subscribe();

    return () => {
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, [tglMulai, tglSelesai, demoClock]);

  // Daftar guru unik (khusus filter Admin)
  const teacherOptions = useMemo(() => {
    const map = new Map<string, string>();
    data.courses.forEach((course) => {
      const key = course.guru.toLowerCase();
      if (!map.has(key)) map.set(key, course.guru);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'id'));
  }, [data.courses]);

  // Daftar mata pelajaran yang diajar oleh guru terpilih
  const filteredCoursesForGuru = useMemo(() => {
    if (!isAdmin || !selectedGuru) return data.courses;
    return data.courses.filter((c) => c.guru.toLowerCase() === selectedGuru.toLowerCase());
  }, [data.courses, isAdmin, selectedGuru]);

  const handleSelectGuru = (nextGuru: string) => {
    setSelectedGuru(nextGuru);
    const firstCourse = data.courses.find((c) => c.guru.toLowerCase() === nextGuru.toLowerCase());
    if (firstCourse) {
      const nextKey = makeCourseKey(firstCourse.guru, firstCourse.mapel, firstCourse.kelas);
      setSelectedCourseKey(nextKey);
      void loadMapelRekap(firstCourse);
    }
  };

  const handleSelectCourseKey = (nextKey: string) => {
    setSelectedCourseKey(nextKey);
    const target = data.courses.find((c) => makeCourseKey(c.guru, c.mapel, c.kelas) === nextKey);
    if (target) {
      setSelectedGuru(target.guru);
      void loadMapelRekap(target);
    }
  };

  const setPreset = (type: 'today' | '7days' | 'month' | 'semester') => {
    const now = new Date();
    if (type === 'today') {
      const d = formatDateInput(now);
      setTglMulai(d);
      setTglSelesai(d);
    } else if (type === '7days') {
      const past = new Date();
      past.setDate(now.getDate() - 6);
      setTglMulai(formatDateInput(past));
      setTglSelesai(formatDateInput(now));
    } else if (type === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      setTglMulai(formatDateInput(start));
      setTglSelesai(formatDateInput(now));
    } else if (type === 'semester') {
      const semStartMonth = now.getMonth() >= 6 ? 6 : 0;
      const start = new Date(now.getFullYear(), semStartMonth, 1);
      setTglMulai(formatDateInput(start));
      setTglSelesai(formatDateInput(now));
    }
  };

  const normalizeSearch = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

  const filteredStudents = data.perSiswa.filter((s) => {
    const q = normalizeSearch(searchQuery);
    if (!q) return true;
    return normalizeSearch(s.nama).includes(q) || normalizeSearch(s.nomorQr).includes(q);
  });

  const totalLogs = data.totalHadir + data.totalIzin + data.totalSakit + data.totalAlpa;
  const persenHadirOverall = totalLogs > 0 ? Math.round((data.totalHadir / totalLogs) * 100) : 0;

  const handleExportSubjectPdf = () => {
    if (syncError) {
      alert(`Rekap belum tersinkron dengan server: ${syncError}`);
      return;
    }
    if (!data.selectedCourse || filteredStudents.length === 0) {
      alert('Belum ada data siswa pada mata pelajaran ini untuk diekspor.');
      return;
    }

    setExportingPdf(true);
    try {
      const startDate = new Date(`${tglMulai}T00:00:00`);
      const academicYearStart =
        startDate.getMonth() >= 6 ? startDate.getFullYear() : startDate.getFullYear() - 1;
      const academicYear = `${academicYearStart}/${academicYearStart + 1}`;

      downloadSubjectAttendancePdf({
        startDate: tglMulai,
        endDate: tglSelesai,
        className: data.selectedCourse.kelas || DEFAULT_KELAS,
        academicYear,
        subjectName: data.selectedCourse.mapel,
        teacherName: data.selectedCourse.guru,
        totalMeetings: data.totalPertemuan,
        students: filteredStudents
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const getStatusPill = (persen: number, totalPertemuanSiswa: number) => {
    if (data.totalPertemuan === 0 || totalPertemuanSiswa === 0) {
      return (
        <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
          Belum Ada Pertemuan
        </span>
      );
    }
    if (persen < 75) {
      return (
        <span className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
          Perlu Perhatian
        </span>
      );
    }
    if (persen < 90) {
      return (
        <span className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          Cukup Baik
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
        Sangat Baik
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {demoClock && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          Mode simulasi aktif: menampilkan contoh rekap mata pelajaran untuk {demoClock.date}.
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950"
        >
          <div className="flex items-start gap-3">
            <WifiOff aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <div>
              <p className="font-bold">Gagal memuat rekap mata pelajaran</p>
              <p className="mt-0.5 text-xs text-rose-800">{syncError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadMapelRekap()}
            className="min-h-[38px] rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Header & PDF Export */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {isTeacher ? 'Rekap Mata Pelajaran Saya' : 'Rekap Kehadiran Per Mata Pelajaran'}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {data.selectedCourse
              ? `${data.selectedCourse.mapel} · Kelas ${data.selectedCourse.kelas} · Pengampu: ${data.selectedCourse.guru}`
              : isTeacher
                ? `Rekap kehadiran pertemuan mata pelajaran yang diampu oleh ${guruNama}`
                : 'Pilih guru pengampu dan mata pelajaran untuk meninjau rekap per pertemuan'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportSubjectPdf}
          disabled={loading || exportingPdf || !data.selectedCourse || filteredStudents.length === 0}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-50 sm:self-auto sm:text-sm"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          <span>{exportingPdf ? 'Menyiapkan PDF...' : 'Unduh PDF Mapel'}</span>
        </button>
      </div>

      {/* Filter Guru, Mata Pelajaran, & Periode */}
      <section className="surface-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <BookOpenCheck aria-hidden="true" className="h-4 w-4 text-sky-700" />
            <span>
              {isAdmin ? 'Filter Guru Pengampu & Mata Pelajaran' : 'Mata Pelajaran yang Diampu'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['today', 'Hari Ini'],
                ['7days', '7 Hari'],
                ['month', 'Bulan Ini'],
                ['semester', 'Semester Ini']
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-sky-600 hover:bg-sky-50 hover:text-sky-900"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {data.courses.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {isAdmin && (
              <div className="sm:col-span-5">
                <label
                  htmlFor="selectRekapGuru"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800"
                >
                  <UserCheck aria-hidden="true" className="h-3.5 w-3.5 text-sky-700" />
                  <span>Guru Pengampu</span>
                </label>
                <select
                  id="selectRekapGuru"
                  value={selectedGuru}
                  onChange={(e) => handleSelectGuru(e.target.value)}
                  className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-semibold"
                >
                  {teacherOptions.map((teacher) => (
                    <option key={teacher} value={teacher}>
                      {teacher}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={isAdmin ? 'sm:col-span-7' : 'sm:col-span-12'}>
              <label
                htmlFor="selectRekapMapelCourse"
                className="mb-1.5 block text-xs font-bold text-slate-800"
              >
                Mata Pelajaran &amp; Kelas
              </label>
              <select
                id="selectRekapMapelCourse"
                value={selectedCourseKey}
                onChange={(e) => handleSelectCourseKey(e.target.value)}
                className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-semibold"
              >
                {filteredCoursesForGuru.map((course) => {
                  const key = makeCourseKey(course.guru, course.mapel, course.kelas);
                  return (
                    <option key={key} value={key}>
                      {course.mapel} · Kelas {course.kelas}
                      {!isAdmin ? ` (${course.guru})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        ) : !loading ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed font-medium text-amber-950 sm:text-sm">
            {isTeacher
              ? `Belum ada jadwal mengajar atau catatan presensi mata pelajaran yang ditautkan ke akun ${guruNama}. Hubungi Admin kelas untuk memastikan nama guru pada tab Jadwal Mengajar sesuai.`
              : 'Belum ada data jadwal mengajar maupun catatan pada tab Presensi Mapel.'}
          </div>
        ) : null}

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label
              htmlFor="inputMapelMulai"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800"
            >
              <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-sky-700" />
              <span>Dari Tanggal</span>
            </label>
            <input
              id="inputMapelMulai"
              type="date"
              value={tglMulai}
              onChange={(e) => setTglMulai(e.target.value)}
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="inputMapelSelesai"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Sampai Tanggal
            </label>
            <input
              id="inputMapelSelesai"
              type="date"
              value={tglSelesai}
              onChange={(e) => setTglSelesai(e.target.value)}
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="sm:col-span-4">
            <button
              type="button"
              onClick={() => void loadMapelRekap()}
              disabled={loading}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
            >
              <BarChart3 aria-hidden="true" className="h-4 w-4" />
              <span>{loading ? 'Memuat Rekap...' : 'Tampilkan Rekap Mapel'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Asymmetric Summary Metrics */}
      <section aria-label="Ringkasan kehadiran mata pelajaran" className="grid grid-cols-2 gap-3.5 sm:grid-cols-12">
        <div className="surface-card col-span-2 p-5 sm:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-sky-800">Pertemuan Tercatat</span>
            <BookOpenCheck aria-hidden="true" className="h-4 w-4 text-sky-700" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="tabular-nums text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {data.totalPertemuan}
            </span>
            <span className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-800">
              {persenHadirOverall}% rata-rata hadir
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {data.selectedCourse
              ? `${data.selectedCourse.mapel} (${data.selectedCourse.guru})`
              : 'Pilih mata pelajaran'}
          </div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">Hadir</span>
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalHadir}
          </div>
          <div className="mt-1 text-xs text-slate-600">Tercatat</div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-sky-800">Izin</span>
            <Clock aria-hidden="true" className="h-4 w-4 text-sky-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalIzin}
          </div>
          <div className="mt-1 text-xs text-slate-600">Terkonfirmasi</div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-purple-800">Sakit</span>
            <AlertCircle aria-hidden="true" className="h-4 w-4 text-purple-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalSakit}
          </div>
          <div className="mt-1 text-xs text-slate-600">Surat / wali</div>
        </div>

        <div className="surface-card p-5 sm:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800">Alpa</span>
            <XCircle aria-hidden="true" className="h-4 w-4 text-rose-700" />
          </div>
          <div className="tabular-nums text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {data.totalAlpa}
          </div>
          <div className="mt-1 text-xs text-slate-600">Tanpa kabar</div>
        </div>
      </section>

      {/* Riwayat Pertemuan Mata Pelajaran */}
      {data.selectedCourse && (
        <section className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Riwayat Pertemuan {data.selectedCourse.mapel}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Rekaman setiap sesi tatap muka oleh {data.selectedCourse.guru} pada periode ini
              </p>
            </div>
            <span className="tabular-nums rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
              {data.riwayatPertemuan.length} Pertemuan
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs font-medium text-slate-600">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-sky-700" />
              Memuat riwayat pertemuan...
            </div>
          ) : data.riwayatPertemuan.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-600">
              Belum ada sesi pertemuan {data.selectedCourse.mapel} yang tercatat pada rentang tanggal ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                    <th scope="col" className="px-5 py-3">
                      Tanggal Pertemuan
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Mata Pelajaran
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Guru Pengampu
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      Hadir
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      Izin
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      Sakit
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      Alpa
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.riwayatPertemuan.map((item) => (
                    <tr key={`${item.tanggal}-${item.mapel}`} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                        {new Date(`${item.tanggal}T12:00:00`).toLocaleDateString('id-ID', {
                          weekday: 'short',
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{item.mapel}</td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{item.guru}</td>
                      <td className="tabular-nums px-4 py-3 text-center font-bold text-emerald-800">
                        {item.hadir}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-center text-slate-700">
                        {item.izin}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-center text-slate-700">
                        {item.sakit}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-center font-bold text-rose-800">
                        {item.alpa}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tabel Rekap Per Siswa pada Mata Pelajaran Terpilih */}
      <section className="surface-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Rincian Kehadiran Siswa{' '}
              {data.selectedCourse ? `· ${data.selectedCourse.mapel}` : ''}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {data.selectedCourse
                ? `Pengampu: ${data.selectedCourse.guru} · Kelas ${data.selectedCourse.kelas}`
                : 'Akumulasi kehadiran per siswa berdasarkan pertemuan mata pelajaran'}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="rekapMapelSearchSiswa" className="sr-only">
              Cari siswa pada rekap mata pelajaran
            </label>
            <input
              id="rekapMapelSearchSiswa"
              type="text"
              placeholder="Cari nama atau nomor QR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="control-input min-h-[40px] w-full py-2 pr-3 pl-9 text-xs font-medium"
            />
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 text-slate-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                <th scope="col" className="px-4 py-3.5 text-center">
                  No
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Nama Siswa
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Nomor QR
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Pertemuan
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Hadir
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Izin
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Sakit
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Alpa
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  % Hadir
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Evaluasi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && data.perSiswa.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-xs font-medium text-slate-600">
                    <Loader2
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-700"
                    />
                    Memuat rincian kehadiran mata pelajaran...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-xs text-slate-600">
                    <HelpCircle
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 text-slate-400"
                    />
                    <p className="font-bold text-slate-800">
                      {searchQuery
                        ? 'Tidak ada siswa yang cocok dengan pencarian.'
                        : 'Belum ada rincian siswa untuk ditampilkan.'}
                    </p>
                    <p className="mt-1 text-slate-600">
                      {searchQuery
                        ? 'Kosongkan kata kunci pencarian untuk melihat seluruh siswa.'
                        : 'Pastikan mata pelajaran sudah dipilih dan siswa kelas terdaftar.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s, index) => {
                  const hasMeetings = data.totalPertemuan > 0 && s.totalPertemuan > 0;
                  const isLow = hasMeetings && s.persenHadir < 75;
                  return (
                    <tr
                      key={s.nomorQr}
                      className={`transition hover:bg-slate-50 ${isLow ? 'bg-rose-50/60' : ''}`}
                    >
                      <td className="tabular-nums px-4 py-3.5 text-center text-xs font-semibold text-slate-600">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{s.nama}</span>
                          {isLow && (
                            <span className="rounded border border-rose-200 bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                              &lt;75%
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-xs font-bold text-sky-800">
                        {s.nomorQr}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center text-xs font-semibold text-slate-700">
                        {s.totalPertemuan}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center font-bold text-emerald-800">
                        {s.hadir}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center text-slate-700">
                        {s.izin}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center text-slate-700">
                        {s.sakit}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-center font-bold text-rose-800">
                        {s.alpa}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`tabular-nums inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${
                            !hasMeetings
                              ? 'border-slate-200 bg-slate-100 text-slate-700'
                              : isLow
                                ? 'border-rose-200 bg-rose-50 text-rose-800'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {hasMeetings ? `${s.persenHadir}%` : '0%'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {getStatusPill(s.persenHadir, s.totalPertemuan)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
