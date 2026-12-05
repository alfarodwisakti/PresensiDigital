import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Calendar, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  XCircle,
  Printer,
  WifiOff
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS, escapeHtml } from '../services/api';
import { RekapHarianData, RekapPeriodeData, SiswaRekapStat, StatusPresensi } from '../types';
import { CLASS_REALTIME_EVENT, CLASS_REALTIME_TOPIC, supabase } from '../lib/supabase';

interface RekapViewProps {
  userRole?: string;
}

const reportStatuses = ['Hadir', 'Izin', 'Sakit', 'Alpa'] as const;

type ReportStatus = (typeof reportStatuses)[number];

const reportStatusColors: Record<ReportStatus, string> = {
  Hadir: '#86efac',
  Izin: '#fde047',
  Sakit: '#93c5fd',
  Alpa: '#f87171'
};

function parseLocalDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getIsoWeek(date: Date): number {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const weekday = (utcDate.getUTCDay() + 6) % 7;
  utcDate.setUTCDate(utcDate.getUTCDate() - weekday + 3);
  const firstThursday = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 4));
  return 1 + Math.round((utcDate.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000));
}

function getEvaluation(persentase: number): string {
  return persentase < 75 ? 'Perlu Perhatian (<75%)' : 'Baik';
}

function isPresentStatus(status?: StatusPresensi): boolean {
  return status === 'Hadir' || status === 'Terlambat';
}

function renderStatusMark(status: StatusPresensi | undefined, target: ReportStatus): string {
  const matches = target === 'Hadir' ? isPresentStatus(status) : status === target;
  return matches ? '<span class="status-mark">&#10003;</span>' : '';
}

function renderStatusHeaders(): string {
  return reportStatuses
    .map((status) => `<th class="status-heading" style="background:${reportStatusColors[status]}">${status}</th>`)
    .join('');
}

function renderReportStyles(): string {
  return `
    @page { size: A4 landscape; margin: 8mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #111827; font: 9px Arial, sans-serif; }
    .report-page { page-break-after: always; break-after: page; }
    .report-page:last-child { page-break-after: auto; break-after: auto; }
    .report-title { margin: 0; text-align: center; font-size: 15px; font-weight: 700; text-transform: uppercase; }
    .report-subtitle { margin: 2px 0 0; text-align: center; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .report-school { margin: 2px 0 10px; text-align: center; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .report-meta { margin: 0 0 5px; font-size: 9px; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th, td { border: 1px solid #374151; padding: 3px 4px; vertical-align: middle; }
    th { background: #dbeafe; text-align: center; font-weight: 700; }
    thead { display: table-header-group; }
    tbody tr { break-inside: avoid; }
    .no { width: 4%; text-align: center; }
    .name { width: 24%; text-align: left; }
    .class { width: 6%; text-align: center; }
    .status-heading { font-size: 8px; }
    .status-cell { width: 6%; text-align: center; }
    .percent { width: 10%; text-align: center; }
    .evaluation { width: 18%; text-align: center; }
    .status-mark { font-size: 12px; font-weight: 700; }
    .week-table { font-size: 7px; }
    .week-table th, .week-table td { padding: 2px 1px; }
    .week-table .name { width: 16%; text-align: left; }
    .week-table .no { width: 3%; }
    .week-table .class { width: 4%; }
    .week-table .status-cell { width: 3%; }
    .week-table .percent { width: 5%; }
    .week-table .evaluation { width: 12%; }
    .week-table .status-heading { font-size: 6px; }
    @media screen {
      body { padding: 18px; background: #e5e7eb; }
      .report-page { max-width: 1120px; min-height: 780px; margin: 0 auto 18px; padding: 12mm; background: white; }
    }
  `;
}

export const RekapView: React.FC<RekapViewProps> = ({ userRole }) => {
  const formatDateInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 6);

  const [tglMulai, setTglMulai] = useState(formatDateInput(weekAgo));
  const [tglSelesai, setTglSelesai] = useState(formatDateInput(today));
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<RekapPeriodeData>({
    totalHadir: 0,
    totalIzin: 0,
    totalSakit: 0,
    totalAlpa: 0,
    perSiswa: []
  });

  const loadRekap = async () => {
    setLoading(true);
    try {
      const res = await callAPI("getRekapPeriode", {
        mulai: tglMulai,
        selesai: tglSelesai,
        kelas: DEFAULT_KELAS
      });

      if (res.success && res.data) {
        setData(res.data);
        setSyncError(null);
      } else {
        setSyncError(res.message || 'Gagal memuat data dari server.');
      }
    } catch (err) {
      console.error("Gagal memuat rekap:", err);
      setSyncError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRekap();

    const channel = supabase
      ?.channel(CLASS_REALTIME_TOPIC)
      .on('broadcast', { event: CLASS_REALTIME_EVENT }, () => {
        void loadRekap();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, () => {
        void loadRekap();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void loadRekap();
      });

    return () => {
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, [tglMulai, tglSelesai]);

  // Quick Date Presets
  const setPreset = (type: 'today' | '7days' | 'month') => {
    const now = new Date();
    if (type === 'today') {
      setTglMulai(formatDateInput(now));
      setTglSelesai(formatDateInput(now));
    } else if (type === '7days') {
      const past = new Date();
      past.setDate(now.getDate() - 6);
      setTglMulai(formatDateInput(past));
      setTglSelesai(formatDateInput(now));
    } else if (type === 'month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      setTglMulai(formatDateInput(startOfMonth));
      setTglSelesai(formatDateInput(now));
    }
  };

  const exportToPdf = async () => {
    if (syncError) {
      alert(`Rekap belum tersinkron dengan server: ${syncError}`);
      return;
    }

    if (reportRows.length === 0) {
      alert('Tidak ada data siswa untuk diekspor pada filter pencarian ini.');
      return;
    }

    setExportingPdf(true);
    let printWindow: Window | null = null;
    try {
      const startDate = parseLocalDate(tglMulai);
      const endDate = parseLocalDate(tglSelesai);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate > endDate) {
        alert('Rentang tanggal tidak valid. Pastikan tanggal awal tidak melewati tanggal akhir.');
        return;
      }

      const openedWindow = window.open('', '_blank');
      if (!openedWindow) {
        throw new Error('Jendela cetak diblokir browser. Izinkan pop-up lalu coba lagi.');
      }
      printWindow = openedWindow;
      openedWindow.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Menyiapkan rekap</title></head><body style="font:16px Arial,sans-serif;padding:32px">Menyiapkan rekap PDF...</body></html>');
      openedWindow.document.close();

      const pages: string[] = [];
      const renderStudentRows = (
        students: SiswaRekapStat[],
        statusByStudentAndDate?: Map<string, Map<string, StatusPresensi>>,
        weeklyDates?: Date[]
      ) =>
        students.map((student, index) => {
          const dateStatus = statusByStudentAndDate?.get(student.nomorQr.toLowerCase());
          const statusCells = weeklyDates
            ? weeklyDates.map((date) =>
              reportStatuses.map((status) =>
                `<td class="status-cell">${renderStatusMark(dateStatus?.get(toDateKey(date)), status)}</td>`
              ).join('')
            ).join('')
            : reportStatuses.map((status) => {
              const counts: Record<ReportStatus, number> = {
                Hadir: student.hadir,
                Izin: student.izin,
                Sakit: student.sakit,
                Alpa: student.alpa
              };
              const count = counts[status];
              return `<td class="status-cell">${count > 0 ? '<span class="status-mark">&#10003;</span>' : ''}</td>`;
            }).join('');

          return `<tr>
            <td class="no">${index + 1}</td>
            <td class="name">${escapeHtml(student.nama)}</td>
            <td class="class">${escapeHtml(DEFAULT_KELAS)}</td>
            ${statusCells}
            <td class="percent">${student.persenHadir}%</td>
            <td class="evaluation">${escapeHtml(getEvaluation(student.persenHadir))}</td>
          </tr>`;
        }).join('');

      const renderPage = (metadata: string, rows: string, weeklyDates?: Date[]) => {
        const title = tglMulai === tglSelesai ? 'REKAP PRESENSI (HARIAN)' : 'REKAP PRESENSI (MINGGUAN)';
        const weeklyHeader = weeklyDates
          ? `<tr>
              <th class="no" rowspan="2">No.</th>
              <th class="name" rowspan="2">Nama Siswa</th>
              <th class="class" rowspan="2">Kelas</th>
              ${weeklyDates.map((date) =>
                `<th colspan="4">${escapeHtml(date.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long' }))}</th>`
              ).join('')}
              <th class="percent" rowspan="2">% Kehadiran</th>
              <th class="evaluation" rowspan="2">Status Evaluasi</th>
            </tr>
            <tr>${weeklyDates.map(() => renderStatusHeaders()).join('')}</tr>`
          : `<tr>
              <th class="no" rowspan="2">No.</th>
              <th class="name" rowspan="2">Nama Siswa</th>
              <th class="class" rowspan="2">Kelas</th>
              <th colspan="4">Status Presensi</th>
              <th class="percent" rowspan="2">% Kehadiran</th>
              <th class="evaluation" rowspan="2">Status Evaluasi</th>
            </tr>
            <tr>${renderStatusHeaders()}</tr>`;
        const tableClass = weeklyDates ? 'report-table week-table' : 'report-table';

        return `<section class="report-page">
          <h1 class="report-title">${title}</h1>
          <p class="report-subtitle">KELAS ${escapeHtml(DEFAULT_KELAS)} TAHUN AJARAN ${academicYear}</p>
          <p class="report-school">SMP NEGERI 18 PADANG</p>
          <p class="report-meta">${metadata}</p>
          <table class="${tableClass}">
            <thead>${weeklyHeader}</thead>
            <tbody>${rows}</tbody>
          </table>
        </section>`;
      };

      const academicYearStart = startDate.getMonth() >= 6 ? startDate.getFullYear() : startDate.getFullYear() - 1;
      const academicYear = `${academicYearStart}/${academicYearStart + 1}`;

      if (tglMulai === tglSelesai) {
        const labelDate = startDate.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });
        pages.push(renderPage(`Hari/Tanggal: ${escapeHtml(labelDate)}`, renderStudentRows(reportRows)));
      } else {
        const dates: Date[] = [];
        const cursor = new Date(startDate);
        while (cursor <= endDate) {
          const weekday = cursor.getDay();
          if (weekday >= 1 && weekday <= 5) dates.push(new Date(cursor));
          cursor.setDate(cursor.getDate() + 1);
        }

        if (dates.length === 0) {
          alert('Rentang tanggal ini tidak memuat hari sekolah (Senin-Jumat).');
          return;
        }

        const weeks = new Map<string, Date[]>();
        dates.forEach((date) => {
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
          const key = toDateKey(weekStart);
          weeks.set(key, [...(weeks.get(key) || []), date]);
        });

        const selectedStudents = new Set(reportRows.map((student) => student.nomorQr.toLowerCase()));
        for (const weekDates of weeks.values()) {
          const firstDate = toDateKey(weekDates[0]);
          const lastDate = toDateKey(weekDates[weekDates.length - 1]);
          const [periodResponse, ...dailyResponses] = await Promise.all([
            callAPI('getRekapPeriode', { mulai: firstDate, selesai: lastDate, kelas: DEFAULT_KELAS }),
            ...weekDates.map((date) => callAPI('getRekapHarian', { tanggal: toDateKey(date), kelas: DEFAULT_KELAS }))
          ]);

          if (!periodResponse.success || !periodResponse.data || !Array.isArray(periodResponse.data.perSiswa)) {
            throw new Error(periodResponse.message || `Gagal memuat rekap minggu ${getIsoWeek(weekDates[0])}.`);
          }
          const weeklyStudents = (periodResponse.data as RekapPeriodeData).perSiswa
            .filter((student) => selectedStudents.has(student.nomorQr.toLowerCase()));
          if (weeklyStudents.length === 0) {
            throw new Error(`Tidak ada data siswa untuk minggu ${getIsoWeek(weekDates[0])}.`);
          }

          const statusByStudentAndDate = new Map<string, Map<string, StatusPresensi>>();
          for (let index = 0; index < weekDates.length; index += 1) {
            const response = dailyResponses[index];
            if (!response.success || !response.data || !Array.isArray(response.data.log)) {
              throw new Error(response.message || `Gagal memuat presensi harian ${toDateKey(weekDates[index])}.`);
            }
            const dateKey = toDateKey(weekDates[index]);
            (response.data as RekapHarianData).log.forEach((entry) => {
              statusByStudentAndDate.set(entry.nomorQr.toLowerCase(), new Map([
                ...(statusByStudentAndDate.get(entry.nomorQr.toLowerCase()) || []),
                [dateKey, entry.status]
              ]));
            });
          }

          const metadata = `Minggu Ke-: ${getIsoWeek(weekDates[0])} &nbsp; Bulan: ${weekDates[0].toLocaleDateString('id-ID', { month: 'long' })} &nbsp; Tahun: ${weekDates[0].getFullYear()}`;
          pages.push(renderPage(
            metadata,
            renderStudentRows(weeklyStudents, statusByStudentAndDate, weekDates),
            weekDates
          ));
        }
      }

      const reportType = tglMulai === tglSelesai ? 'Harian' : 'Mingguan';
      const fileName = `Rekap-Presensi-${reportType}_${tglMulai}${reportType === 'Mingguan' ? `-sd-${tglSelesai}` : ''}`;
      openedWindow.document.open();
      openedWindow.document.write(`<!doctype html>
        <html lang="id">
          <head>
            <meta charset="utf-8">
            <title>${escapeHtml(fileName)}</title>
            <style>${renderReportStyles()}</style>
          </head>
          <body>${pages.join('')}</body>
        </html>`);
      openedWindow.document.close();
      openedWindow.focus();
      window.setTimeout(() => openedWindow.print(), 400);
    } catch (error) {
      printWindow?.close();
      console.error('Gagal membuat rekap PDF:', error);
      alert(error instanceof Error ? `Gagal membuat rekap PDF: ${error.message}` : 'Gagal membuat rekap PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  // Pencarian toleran: abaikan besar/kecil huruf, spasi, dan tanda baca.
  const normalizeSearch = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, '');

  const filteredStudents = data.perSiswa.filter(s => {
    const q = normalizeSearch(searchQuery);
    if (!q) return true;
    return normalizeSearch(s.nama).includes(q) || normalizeSearch(s.nomorQr).includes(q);
  });

  const totalLogs = data.totalHadir + data.totalIzin + data.totalSakit + data.totalAlpa;
  const persenHadirOverall = totalLogs > 0 ? Math.round((data.totalHadir / totalLogs) * 100) : 0;
  const isVisitor = userRole === 'Pengunjung';

  const getStatusPill = (persen: number) => {
    if (persen < 75) {
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">Perlu Perhatian</span>;
    }
    if (persen < 90) {
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">Cukup Baik</span>;
    }
    return <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Sangat Baik</span>;
  };

  const isSingleDay = tglMulai === tglSelesai;

  const reportRows = filteredStudents;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {syncError && (
        <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-sm">
          <WifiOff className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Tidak terhubung ke server pusat</p>
            <p className="text-xs text-rose-700 mt-0.5">{syncError} Rekap yang tampil mungkin tidak sinkron dengan perangkat lain sampai koneksi pulih.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-slate-500 font-bold">Laporan Presensi</div>
            <h1 className="text-2xl font-black text-slate-800 mt-1">{isVisitor ? 'Rekap Kehadiran Publik' : 'REKAP PRESENSI DIGITAL 8.G'}</h1>
            <p className="text-xs text-slate-500 mt-1">{isVisitor ? 'Pantau perkembangan kehadiran kelas 8.G secara transparan dan mudah dibaca.' : 'Periode ' + tglMulai + ' sampai ' + tglSelesai}</p>
          </div>

          <button
            id="btnExportPdf"
            onClick={exportToPdf}
            disabled={loading || exportingPdf}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-md shadow-emerald-600/20 self-start lg:self-auto disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Printer className="w-4 h-4" />
            <span>{exportingPdf ? 'Menyiapkan PDF...' : 'Cetak / Simpan PDF'}</span>
          </button>
        </div>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Filter Periode Tanggal</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPreset('today')}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
            >
              Hari Ini
            </button>
            <button
              onClick={() => setPreset('7days')}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
            >
              7 Hari Terakhir
            </button>
            <button
              onClick={() => setPreset('month')}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
            >
              Bulan Ini
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-slate-600 mb-1">Dari Tanggal</label>
            <input
              id="inputTglMulai"
              type="date"
              value={tglMulai}
              onChange={(e) => setTglMulai(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-700 font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-slate-600 mb-1">Sampai Tanggal</label>
            <input
              id="inputTglSelesai"
              type="date"
              value={tglSelesai}
              onChange={(e) => setTglSelesai(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-700 font-medium focus:ring-2 focus:ring-blue-500 outline-hidden"
            />
          </div>

          <div className="sm:col-span-4 flex gap-2">
            <button
              id="btnFilterRekap"
              onClick={loadRekap}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition shadow-xs flex items-center justify-center gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              <span>{loading ? 'Memuat Data...' : 'Tampilkan Rekap'}</span>
            </button>
          </div>
        </div>
      </div>

      {isVisitor && (
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/20">
          <div className="text-xs uppercase tracking-[0.2em] text-emerald-100">Kondisi Hari Ini</div>
          <div className="mt-3 text-3xl font-black">{persenHadirOverall}%</div>
          <div className="mt-2 text-sm text-emerald-50">Rata-rata kehadiran siswa kelas {DEFAULT_KELAS}</div>
        </div>
      )}

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Hadir
          </div>
          <div className="text-3xl font-black text-slate-800">{data.totalHadir}</div>
          <div className="text-[11px] text-slate-500 mt-1">Kehadiran tercatat</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 mb-2 flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> Izin
          </div>
          <div className="text-3xl font-black text-slate-800">{data.totalIzin}</div>
          <div className="text-[11px] text-slate-500 mt-1">Izin terkonfirmasi</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-600 mb-2 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> Sakit
          </div>
          <div className="text-3xl font-black text-slate-800">{data.totalSakit}</div>
          <div className="text-[11px] text-slate-500 mt-1">Keterangan sakit</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-600 mb-2 flex items-center gap-1.5">
            <XCircle className="w-4 h-4" /> Alpa
          </div>
          <div className="text-3xl font-black text-slate-800">{data.totalAlpa}</div>
          <div className="text-[11px] text-slate-500 mt-1">Tanpa keterangan</div>
        </div>
      </div>

      {/* Visual Chart Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Distribusi Kehadiran Kelas {DEFAULT_KELAS}</h2>
            <p className="text-xs text-slate-500">Persentase rata-rata kehadiran: <span className="font-bold text-blue-600">{persenHadirOverall}%</span></p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {totalLogs} Total Catatan
          </span>
        </div>

        {/* Progress Bar Breakdown */}
        {totalLogs > 0 ? (
          <div className="space-y-3">
            <div className="h-6 w-full bg-slate-100 rounded-xl overflow-hidden flex shadow-inner">
              {data.totalHadir > 0 && (
                <div 
                  style={{ width: `${(data.totalHadir / totalLogs) * 100}%` }}
                  className="bg-emerald-500 h-full transition-all"
                  title={`Hadir: ${data.totalHadir}`}
                />
              )}
              {data.totalIzin > 0 && (
                <div 
                  style={{ width: `${(data.totalIzin / totalLogs) * 100}%` }}
                  className="bg-blue-500 h-full transition-all"
                  title={`Izin: ${data.totalIzin}`}
                />
              )}
              {data.totalSakit > 0 && (
                <div 
                  style={{ width: `${(data.totalSakit / totalLogs) * 100}%` }}
                  className="bg-purple-500 h-full transition-all"
                  title={`Sakit: ${data.totalSakit}`}
                />
              )}
              {data.totalAlpa > 0 && (
                <div 
                  style={{ width: `${(data.totalAlpa / totalLogs) * 100}%` }}
                  className="bg-rose-500 h-full transition-all"
                  title={`Alpa: ${data.totalAlpa}`}
                />
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Hadir ({Math.round((data.totalHadir / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span>Izin ({Math.round((data.totalIzin / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-purple-500" />
                <span>Sakit ({Math.round((data.totalSakit / totalLogs) * 100)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span>Alpa ({Math.round((data.totalAlpa / totalLogs) * 100)}%)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-400">
            Tidak ada catatan kehadiran pada periode tanggal yang dipilih.
          </div>
        )}
      </div>

      {/* Rekap per Siswa Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
          <div>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.12em]">Tabel Rekap Kehadiran</h2>
            <p className="text-xs text-slate-500">Siswa dengan kehadiran di bawah 75% ditandai khusus</p>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari siswa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-slate-800 border border-slate-200 rounded-xl px-3 py-1.5 pl-8 text-xs focus:ring-2 focus:ring-blue-500 outline-hidden font-medium"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-separate border-spacing-0">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200 text-[11px] uppercase tracking-[0.12em]">
                <th className="py-3 px-4 border-b border-slate-200 text-center">No</th>
                <th className="py-3 px-4 border-b border-slate-200">Nama Siswa</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Nomor QR</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Hadir</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Izin</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Sakit</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Alpa</th>
                <th className="py-3 px-4 border-b border-slate-200 text-right">% Kehadiran</th>
                <th className="py-3 px-4 border-b border-slate-200 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                    <HelpCircle className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    Tidak ada data siswa yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s, index) => {
                  const isLow = s.persenHadir < 75;
                  return (
                    <tr 
                      key={s.nomorQr} 
                      className={`hover:bg-slate-50/80 transition ${isLow ? 'bg-rose-50/40' : ''}`}
                    >
                      <td className="py-3 px-4 text-center text-slate-600 font-semibold border-b border-slate-100">{index + 1}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span>{s.nama}</span>
                          {isLow && (
                            <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">
                              &lt;75%
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-blue-600 border-b border-slate-100">{s.nomorQr}</td>
                      <td className="py-3 px-4 text-center font-bold text-emerald-600 border-b border-slate-100">{s.hadir}</td>
                      <td className="py-3 px-4 text-center text-slate-600 border-b border-slate-100">{s.izin}</td>
                      <td className="py-3 px-4 text-center text-slate-600 border-b border-slate-100">{s.sakit}</td>
                      <td className="py-3 px-4 text-center font-bold text-rose-600 border-b border-slate-100">{s.alpa}</td>
                      <td className="py-3 px-4 text-right border-b border-slate-100">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-black text-xs ${
                          isLow ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {s.persenHadir}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center border-b border-slate-100">{getStatusPill(s.persenHadir)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
