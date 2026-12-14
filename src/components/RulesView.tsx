import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  ChartNoAxesCombined,
  ClipboardCheck,
  Clock3,
  MessageCircle,
  QrCode,
  RefreshCw,
  Save,
  Trash2,
  UserRoundCheck,
  Wifi
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';

interface RulesViewProps {
  canManageHolidays: boolean;
}

const primaryRuleBlocks = [
  {
    title: 'Jadwal & Batas Waktu WIB',
    icon: CalendarDays,
    points: [
      'Tanggal dan jam pencatatan presensi harian mengikuti waktu server WIB.',
      'Presensi berstatus Hadir setelah pukul 08.00 otomatis dicatat sebagai Terlambat.',
      'Setelah pukul 14.15 pada hari sekolah, siswa yang belum memiliki catatan presensi otomatis dicatat Alpa.'
    ]
  },
  {
    title: 'Makna Status & Perhitungan Rekap',
    icon: ChartNoAxesCombined,
    points: [
      'Hadir: dicatat sebelum pukul 08.00. Terlambat: hadir setelah pukul 08.00 (termasuk setelah batas Alpa). Izin dan Sakit: ketidakhadiran dengan keterangan. Alpa: belum tercatat sampai pukul 14.15.',
      'Pada rekap periode, status Terlambat dihitung bersama Hadir. Izin, Sakit, dan Alpa dihitung pada kelompoknya masing-masing.'
    ]
  }
];

const operationalProcedures = [
  {
    title: 'Presensi harian wajah 3D & QR',
    icon: QrCode,
    points: [
      `Wajah 3D Face Mesh dan kode QR harus terdaftar pada data siswa kelas ${DEFAULT_KELAS}. Data yang belum terdaftar tidak dapat dicatat.`,
      'Satu siswa hanya dapat memiliki satu catatan presensi harian pada tanggal yang sama. Pemindaian ulang tidak membuat catatan ganda.'
    ]
  },
  {
    title: 'Input manual harian petugas',
    icon: UserRoundCheck,
    points: [
      'Pilih siswa dari daftar pencarian; status yang dapat dipilih adalah Hadir, Izin, Sakit, dan Alpa dengan centang konfirmasi petugas.',
      'Keterangan bersifat opsional, misalnya alasan izin atau surat dokter.'
    ]
  },
  {
    title: 'Presensi per mata pelajaran guru',
    icon: ClipboardCheck,
    points: [
      'Akun Guru hanya membuka mata pelajaran dan kelas yang ditugaskan pada jadwal mengajarnya, mulai 15 menit sebelum pelajaran hingga jam selesai (WIB).',
      'Guru dapat mencatat melalui tabel layar atau pindai barcode siswa tanpa mengubah rekap presensi harian.'
    ]
  },
  {
    title: 'Notifikasi WhatsApp & koneksi',
    icon: MessageCircle,
    points: [
      'Notifikasi WhatsApp orang tua/wali dikirim sekali per hari bila nomor wali tersedia. Jika catatan Alpa otomatis diperbarui menjadi Terlambat saat siswa hadir, status disesuaikan.',
      'Pencatatan membutuhkan koneksi ke server pusat. Jika muncul peringatan gangguan jaringan, ulangi penyimpanan saat koneksi pulih.'
    ]
  }
];

export const RulesView: React.FC<RulesViewProps> = ({ canManageHolidays }) => {
  const [holidayDates, setHolidayDates] = useState<string[]>([]);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [loadingHolidays, setLoadingHolidays] = useState(true);
  const [savingHolidays, setSavingHolidays] = useState(false);
  const [holidayMessage, setHolidayMessage] = useState<{ text: string; isError: boolean } | null>(
    null
  );

  const loadHolidays = async () => {
    setLoadingHolidays(true);
    setHolidayMessage(null);
    const response = await callAPI('getSchoolHolidays');
    if (
      response.success &&
      Array.isArray(response.data) &&
      response.data.every((date) => typeof date === 'string')
    ) {
      setHolidayDates(response.data);
    } else {
      setHolidayMessage({
        text:
          response.message ||
          'Gagal memuat daftar libur manual dari Supabase. Periksa koneksi dan hak akses.',
        isError: true
      });
    }
    setLoadingHolidays(false);
  };

  useEffect(() => {
    void loadHolidays();
  }, []);

  const addHoliday = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newHolidayDate || holidayDates.includes(newHolidayDate)) return;
    setHolidayDates((current) => [...current, newHolidayDate].sort());
    setNewHolidayDate('');
    setHolidayMessage(null);
  };

  const saveHolidays = async () => {
    setSavingHolidays(true);
    setHolidayMessage(null);
    const response = await callAPI('setSchoolHolidays', { dates: holidayDates });
    if (response.success && Array.isArray(response.data)) {
      setHolidayDates(response.data);
      setHolidayMessage({
        text: response.message || 'Tanggal libur berhasil disimpan.',
        isError: false
      });
    } else {
      setHolidayMessage({
        text:
          response.message ||
          'Gagal menyimpan tanggal libur. Periksa koneksi dan hak akses admin.',
        isError: true
      });
    }
    setSavingHolidays(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Aturan Kehadiran Kelas {DEFAULT_KELAS}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ketentuan jam pencatatan WIB, perhitungan status kehadiran, dan pengelolaan hari libur sekolah.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <span className="font-bold">Jadwal otomatis WIB:</span> otomatisasi status Alpa berjalan
          pada hari Senin sampai Jumat sekitar pukul 14.16 s.d. 14.46 WIB. Admin dapat mendaftarkan
          tanggal libur sekolah pada bagian di bawah ini.
        </p>
      </div>

      {/* Holiday Management Card */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <CalendarPlus aria-hidden="true" className="h-5 w-5 text-sky-700" />
              <h2 className="text-base font-extrabold">Daftar Hari Libur Manual</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Tanggal libur mendadak dapat ditambahkan kapan saja. Setelah disimpan, catatan Alpa otomatis pada tanggal tersebut akan dibersihkan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadHolidays()}
            disabled={loadingHolidays || savingHolidays}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-3.5 w-3.5 ${loadingHolidays ? 'animate-spin text-sky-700' : ''}`}
            />
            Muat Ulang
          </button>
        </div>

        {canManageHolidays ? (
          <>
            <form onSubmit={addHoliday} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="manual-holiday-date" className="sr-only">
                Pilih tanggal libur
              </label>
              <input
                id="manual-holiday-date"
                type="date"
                required
                value={newHolidayDate}
                onChange={(event) => setNewHolidayDate(event.target.value)}
                className="control-input min-h-[44px] min-w-0 flex-1 px-3.5 py-2.5 text-sm font-medium"
              />
              <button
                type="submit"
                disabled={
                  !newHolidayDate ||
                  holidayDates.includes(newHolidayDate) ||
                  loadingHolidays ||
                  savingHolidays
                }
                className="min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-sm font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50"
              >
                Tambahkan Tanggal
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {loadingHolidays ? (
                <p className="text-sm text-slate-600">Memuat daftar libur dari server...</p>
              ) : holidayDates.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-sm text-slate-600">
                  Belum ada tanggal libur manual yang terdaftar.
                </p>
              ) : (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {holidayDates.map((date) => (
                    <li
                      key={date}
                      className="surface-subcard flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <span className="text-sm font-semibold text-slate-900">
                        {new Date(`${date}T12:00:00`).toLocaleDateString('id-ID', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setHolidayDates((current) => current.filter((item) => item !== date));
                          setHolidayMessage(null);
                        }}
                        aria-label={`Hapus libur ${date}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-rose-700 transition hover:bg-rose-50"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={() => void saveHolidays()}
              disabled={loadingHolidays || savingHolidays}
              className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              {savingHolidays ? 'Menyimpan...' : 'Simpan Daftar Tanggal Libur'}
            </button>
          </>
        ) : (
          <div className="mt-4 space-y-2">
            {loadingHolidays ? (
              <p className="text-sm text-slate-600">Memuat daftar libur dari server...</p>
            ) : holidayDates.length === 0 ? (
              <p className="text-sm text-slate-600">
                Belum ada tanggal libur manual yang didaftarkan.
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {holidayDates.map((date) => (
                  <li
                    key={date}
                    className="surface-subcard px-3.5 py-2.5 text-sm font-semibold text-slate-900"
                  >
                    {new Date(`${date}T12:00:00`).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-slate-600">
              Hanya Admin yang dapat mengubah daftar tanggal libur manual.
            </p>
          </div>
        )}

        {holidayMessage && (
          <p
            role={holidayMessage.isError ? 'alert' : 'status'}
            className={`mt-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
              holidayMessage.isError
                ? 'border-rose-300 bg-rose-50 text-rose-900'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
            }`}
          >
            {holidayMessage.text}
          </p>
        )}
      </section>

      {/* Featured Core Policy Cards (2 Key Pillars) */}
      <div className="grid gap-4 md:grid-cols-2">
        {primaryRuleBlocks.map(({ title, icon: Icon, points }) => (
          <section key={title} className="surface-card p-5 sm:p-6">
            <div className="mb-3.5 flex items-center gap-3">
              <span className="icon-halo flex h-10 w-10 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700">
              {points.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Consolidated Operational Reference (Varied Rhythm vs Card Grid per R-14) */}
      <section className="surface-card divide-y divide-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4">
          <h2 className="text-sm font-extrabold text-slate-900">Prosedur Operasional Pencatatan</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Aturan teknis metode harian, mata pelajaran guru, dan pengiriman pesan wali siswa
          </p>
        </div>
        {operationalProcedures.map(({ title, icon: Icon, points }) => (
          <div key={title} className="grid gap-3 px-6 py-5 md:grid-cols-12">
            <div className="flex items-start gap-2.5 md:col-span-4">
              <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm md:col-span-8">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-xs leading-relaxed text-slate-700">
        <Clock3 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
        <p>
          <Wifi aria-hidden="true" className="mr-1 inline h-3.5 w-3.5 text-sky-700" />
          Libur mendadak dapat ditambahkan oleh Admin pada bagian Daftar Hari Libur Manual di atas. Jika status Alpa otomatis sudah terlanjur tercatat pada tanggal tersebut, penyimpanan daftar libur akan menghapus catatan Alpa otomatis itu.
        </p>
      </div>
    </div>
  );
};
