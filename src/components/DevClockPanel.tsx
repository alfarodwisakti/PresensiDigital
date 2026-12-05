import React, { useState } from 'react';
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dev-clock-title"
        className="w-full max-w-md space-y-4 rounded-2xl border border-amber-300/40 bg-slate-900 p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="dev-clock-title" className="font-bold">Simulasi jadwal guru (DEV)</h2>
            <p className="mt-1 text-xs text-slate-300">Atur tanggal dan jam virtual dalam WIB.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup simulasi waktu" className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div role="alert" className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
          Mode ini memakai jadwal dan siswa contoh. Presensi layar maupun barcode tidak dikirim atau disimpan. Tidak tersedia pada build produksi.
        </div>

        <form onSubmit={applyClock} className="space-y-4">
          <label className="block space-y-1.5 text-sm font-semibold">
            <span>Tanggal simulasi</span>
            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white"
            />
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            <span>Jam simulasi (WIB)</span>
            <input
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white"
            />
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={useServerClock} className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold hover:bg-slate-600">
              Kembali ke backend
            </button>
            <button type="submit" className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400">
              Terapkan simulasi
            </button>
          </div>
        </form>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Contoh: pilih Senin, 08:00 untuk jadwal IPA demo. Absensi dibuka mulai 07:45.
        </p>
      </section>
    </div>
  );
};
