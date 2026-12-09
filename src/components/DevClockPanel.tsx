import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { clearDemoClock, getDemoClock, setDemoClock } from '../services/attendanceDemo';

interface DevClockPanelProps {
  onClose: () => void;
}

function getLocalDateTime(): { date: string; time: string } {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`
  };
}

export const DevClockPanel: React.FC<DevClockPanelProps> = ({ onClose }) => {
  const initialValue = getDemoClock() || getLocalDateTime();
  const [date, setDate] = useState(initialValue.date);
  const [time, setTime] = useState(initialValue.time);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const applyClock = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!date || !time) return;
    setDemoClock({ date, time });
    onClose();
  };

  const useServerClock = () => {
    clearDemoClock();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dev-clock-title"
        className="surface-card w-full max-w-md space-y-4 p-5 text-slate-900 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="dev-clock-title" className="font-extrabold text-slate-900">
              Simulasi Jadwal Guru (DEV)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">Atur tanggal dan jam virtual dalam WIB.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup simulasi waktu"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed font-medium text-amber-950"
        >
          Mode ini memakai jadwal dan siswa contoh. Presensi layar maupun barcode tidak dikirim atau disimpan. Tidak tersedia pada build produksi.
        </div>

        <form onSubmit={applyClock} className="space-y-4">
          <label className="block space-y-1.5 text-xs font-bold text-slate-800">
            <span>Tanggal Simulasi</span>
            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="control-input min-h-[44px] w-full px-3 py-2 text-sm font-medium"
            />
          </label>
          <label className="block space-y-1.5 text-xs font-bold text-slate-800">
            <span>Jam Simulasi (WIB)</span>
            <input
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="control-input min-h-[44px] w-full px-3 py-2 text-sm font-medium"
            />
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={useServerClock}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              Kembali ke Server
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-800"
            >
              Terapkan Simulasi
            </button>
          </div>
        </form>
        <p className="text-[11px] leading-relaxed text-slate-600">
          Contoh: pilih Senin, 08:00 untuk jadwal IPA contoh. Absensi dibuka mulai 07:45.
        </p>
      </section>
    </div>
  );
};
