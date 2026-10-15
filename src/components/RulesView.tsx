import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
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

const ruleSections = [
  {
    title: 'Tanggal dan waktu pencatatan',
    icon: CalendarDays,
    points: [
      'Tanggal dan jam pencatatan presensi harian mengikuti waktu server WIB.',
      'Presensi berstatus Hadir setelah pukul 08.00 otomatis dicatat sebagai Terlambat.',
      'Setelah pukul 14.15 pada hari sekolah, siswa yang belum memiliki catatan presensi otomatis dicatat Alpa.'
    ]
  },
  {
    title: 'Presensi harian dengan QR',
    icon: QrCode,
    points: [
      `QR/barcode harus terdaftar pada data siswa kelas ${DEFAULT_KELAS}. Kode yang tidak dikenal tidak dapat dicatat.`,
      'Scan kamera, scan simulasi, dan upload foto QR mencatat Hadir sebelum pukul 08.00, atau Terlambat setelahnya.',
      'Satu siswa hanya dapat memiliki satu catatan presensi harian pada tanggal yang sama. Scan ulang tidak membuat catatan baru.'
    ]
  },
  {
    title: 'Input manual harian',
    icon: UserRoundCheck,
    points: [
      'Pilih siswa dari daftar yang tersedia; nama atau nomor QR harus cocok dengan data siswa.',
      'Status yang dapat dipilih adalah Hadir, Izin, Sakit, dan Alpa. Status Hadir yang dikirim setelah pukul 08.00 otomatis menjadi Terlambat. Petugas wajib mencentang konfirmasi sebelum menyimpan.',
      'Keterangan bersifat opsional, misalnya alasan izin atau sakit. Aturan satu catatan per siswa per tanggal tetap berlaku.'
    ]
  },
  {
    title: 'Presensi per mata pelajaran',
    icon: ClipboardCheck,
    points: [
      'Guru mencatat berdasarkan observasi langsung, memilih mata pelajaran, memeriksa status setiap siswa, lalu mengonfirmasi.',
      'Status yang tersedia adalah Hadir, Izin, Sakit, dan Alpa. Nama mata pelajaran dapat dipilih dari daftar atau diisi manual.',
      'Data siswa yang tidak terdaftar, status tidak valid, atau nomor QR yang tercantum lebih dari sekali dalam satu kiriman akan ditolak.'
    ]
  },
  {
    title: 'Makna status dan rekap',
    icon: ChartNoAxesCombined,
    points: [
      'Hadir: dicatat sebelum pukul 08.00; Terlambat: hadir setelah pukul 08.00, termasuk jika scan dilakukan setelah batas Alpa; Izin dan Sakit: ketidakhadiran dengan keterangan terkait; Alpa: belum tercatat hadir sampai batas pukul 14.15.',
      'Pada rekap periode, status Terlambat dihitung bersama Hadir. Izin, Sakit, dan Alpa dihitung pada kelompoknya masing-masing.'
    ]
  },
  {
    title: 'Notifikasi dan koneksi',
    icon: MessageCircle,
    points: [
      'Notifikasi WhatsApp wali dicoba jika nomor wali tersedia. Status notifikasi mengikuti hasil dari layanan pengiriman.',
      'Presensi harian yang terdeteksi sebagai duplikat tidak mengirim ulang notifikasi WhatsApp. Jika siswa yang sudah ditandai Alpa otomatis kemudian hadir, catatannya diperbarui menjadi Terlambat.',
      'Pencatatan memerlukan koneksi ke server pusat. Jika aplikasi menampilkan kegagalan koneksi, jangan menganggap data sudah tersimpan.'
    ]
  }
];

export const RulesView: React.FC<RulesViewProps> = ({ canManageHolidays }) => {
  const [holidayDates, setHolidayDates] = useState<string[]>([]);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [loadingHolidays, setLoadingHolidays] = useState(true);
  const [savingHolidays, setSavingHolidays] = useState(false);
  const [holidayMessage, setHolidayMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const loadHolidays = async () => {
    setLoadingHolidays(true);
    setHolidayMessage(null);
    const response = await callAPI('getSchoolHolidays');
    if (response.success && Array.isArray(response.data) && response.data.every((date) => typeof date === 'string')) {
      setHolidayDates(response.data);
    } else {
      setHolidayMessage({
        text: response.message || 'Gagal memuat daftar libur manual. Periksa koneksi dan deployment Apps Script.',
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
      setHolidayMessage({ text: response.message || 'Tanggal libur berhasil disimpan.', isError: false });
    } else {
      setHolidayMessage({
        text: response.message || 'Gagal menyimpan tanggal libur. Periksa koneksi dan hak akses admin.',
        isError: true
      });
    }
    setSavingHolidays(false);
  };

  return (
  <div className="mx-auto max-w-5xl space-y-6">
    <header>
      <h1 className="text-2xl font-bold text-slate-800">Aturan Kehadiran</h1>
      <p className="mt-1 text-sm text-slate-500">
        Ringkasan cara pencatatan, status, validasi, dan rekap presensi kelas {DEFAULT_KELAS}.
      </p>
    </header>

    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <p>
        <span className="font-bold">Jadwal otomatis:</span> batas waktu memakai WIB. Otomatisasi Alpa berlaku
        Senin–Jumat; pemicu Apps Script berjalan sekitar pukul 14.16–14.46. Admin dapat memasukkan tanggal libur
        manual pada halaman ini. Presensi mapel tetap
        merupakan observasi terpisah dan tidak mengubah presensi harian.
      </p>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-slate-800">
            <CalendarPlus className="h-5 w-5 text-cyan-600" />
            <h2 className="text-base font-bold">Libur Manual</h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Tanggal libur mendadak dapat ditambahkan kapan saja. Setelah disimpan, catatan Alpa yang dibuat otomatis
            untuk tanggal tersebut juga dihapus.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadHolidays()}
          disabled={loadingHolidays || savingHolidays}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingHolidays ? 'animate-spin' : ''}`} />
          Muat ulang
        </button>
      </div>

      {canManageHolidays ? (
        <>
          <form onSubmit={addHoliday} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="manual-holiday-date" className="sr-only">Pilih tanggal libur</label>
            <input
              id="manual-holiday-date"
              type="date"
              required
              value={newHolidayDate}
              onChange={(event) => setNewHolidayDate(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
            />
            <button
              type="submit"
              disabled={!newHolidayDate || holidayDates.includes(newHolidayDate) || loadingHolidays || savingHolidays}
              className="rounded-lg border border-cyan-700 bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:opacity-50"
            >
              Tambahkan tanggal
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {loadingHolidays ? (
              <p className="text-sm text-slate-400">Memuat daftar libur dari server...</p>
            ) : holidayDates.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 px-4 py-5 text-center text-sm text-slate-500">
                Belum ada tanggal libur manual.
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {holidayDates.map((date) => (
                  <li key={date} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <span className="text-sm font-medium text-slate-700">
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
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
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
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingHolidays ? 'Menyimpan...' : 'Simpan tanggal libur'}
          </button>
        </>
      ) : (
        <div className="mt-4 space-y-2">
          {loadingHolidays ? (
            <p className="text-sm text-slate-500">Memuat daftar libur dari server...</p>
          ) : holidayDates.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada tanggal libur manual yang didaftarkan.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {holidayDates.map((date) => (
                <li key={date} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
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
          <p className="text-xs text-slate-500">Hanya admin yang dapat mengubah daftar libur manual.</p>
        </div>
      )}

      {holidayMessage && (
        <p
          role={holidayMessage.isError ? 'alert' : 'status'}
          className={`mt-3 rounded-xl border px-3 py-2.5 text-sm ${
            holidayMessage.isError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {holidayMessage.text}
        </p>
      )}
    </section>

    <div className="grid gap-4 md:grid-cols-2">
      {ruleSections.map(({ title, icon: Icon, points }) => (
        <section key={title} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="text-sm font-bold text-slate-800">{title}</h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-slate-600">
            {points.map((point) => (
              <li key={point} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <div className="flex items-start gap-3 rounded-2xl border border-blue-300/15 bg-blue-300/5 p-4 text-xs leading-relaxed text-slate-300">
      <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
      <p>
        <Wifi className="mr-1 inline h-3.5 w-3.5 text-blue-300" />
        Libur mendadak dapat dimasukkan oleh admin pada bagian Libur Manual di atas. Jika Alpa otomatis sudah
        terlanjur dibuat, penyimpanan libur akan menghapus catatan Alpa otomatis tersebut.
      </p>
    </div>
  </div>
  );
};
