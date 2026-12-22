import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, LogOut, Users, Clock, CheckCircle2 } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { supabase, CLASS_REALTIME_TOPIC } from '../lib/supabase';
import { PresensiWajahHarian } from './PresensiWajahHarian';
import { Siswa } from '../types';

type AttendanceHandler = React.ComponentProps<typeof PresensiWajahHarian>['onAttendance'];

interface KioskPintuKelasProps {
  onAttendance: AttendanceHandler;
  onExit: () => void;
}

const PIN_KEY = 'presensi8g_kiosk_pin_hash_v1';
const CUTOFF_HOUR = 8;

async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`presensi8g:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getJakartaParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0) % (t === 'hour' ? 24 : 100000);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second')
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export const KioskPintuKelas: React.FC<KioskPintuKelasProps> = ({ onAttendance, onExit }) => {
  const [siswa, setSiswa] = useState<Siswa[]>([]);
  const [hadirSet, setHadirSet] = useState<Map<string, string>>(new Map());
  const [now, setNow] = useState(() => new Date());
  const [pinHash, setPinHash] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PIN_KEY);
    } catch {
      return null;
    }
  });
  const [showPin, setShowPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Cegah scroll halaman di belakang kios
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const loadData = useCallback(async () => {
    try {
      const j = getJakartaParts(new Date());
      const tanggal = `${pad(j.day)}/${pad(j.month)}/${j.year}`;
      const [listRes, rekapRes] = await Promise.all([
        callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS }),
        callAPI('getRekapHarian', { tanggal, kelas: DEFAULT_KELAS })
      ]);
      if (listRes?.success && Array.isArray(listRes.data)) {
        setSiswa(listRes.data as Siswa[]);
      }
      const log = rekapRes?.data?.log;
      if (rekapRes?.success && Array.isArray(log)) {
        const next = new Map<string, string>();
        for (const item of log) {
          if (['Hadir', 'Terlambat'].includes(String(item.status))) {
            next.set(String(item.nomorQr), String(item.jam ?? ''));
          }
        }
        setHadirSet(next);
      }
    } catch {
      /* abaikan; coba lagi pada refresh berikutnya */
    }
  }, []);

  useEffect(() => {
    void loadData();
    const poll = window.setInterval(() => void loadData(), 30000);
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
    if (supabase) {
      channel = supabase
        .channel(`${CLASS_REALTIME_TOPIC}-kios`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'presensi8g_attendance' }, () =>
          void loadData()
        )
        .subscribe();
    }
    return () => {
      window.clearInterval(poll);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, [loadData]);

  const handleAttendance: AttendanceHandler = useCallback(
    async (...args) => {
      const res = await onAttendance(...args);
      void loadData();
      return res;
    },
    [onAttendance, loadData]
  );

  const j = getJakartaParts(now);
  const nowSec = j.hour * 3600 + j.minute * 60 + j.second;
  const cutoffSec = CUTOFF_HOUR * 3600;
  const diff = cutoffSec - nowSec;
  const beforeCutoff = diff > 0;
  const abs = Math.abs(diff);
  const countdown = `${pad(Math.floor(abs / 3600))}:${pad(Math.floor((abs % 3600) / 60))}:${pad(abs % 60)}`;

  const belum = useMemo(() => siswa.filter((s) => !hadirSet.has(s.nomorQr)), [siswa, hadirSet]);

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (!/^\d{4,8}$/.test(pinInput)) {
      setPinError('PIN harus 4–8 digit angka.');
      return;
    }
    const h = await hashPin(pinInput);
    if (!pinHash) {
      localStorage.setItem(PIN_KEY, h);
      setPinHash(h);
      setPinInput('');
      setShowPin(false);
      return;
    }
    if (h === pinHash) {
      onExit();
    } else {
      setPinError('PIN salah.');
      setPinInput('');
    }
  };

  const content = (
    <div
      className="fixed inset-0 z-[200] flex flex-col overflow-hidden bg-slate-950 text-white"
      role="dialog"
      aria-label="Mode Kios Pintu Kelas"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg font-extrabold sm:text-2xl">Presensi Pintu Kelas {DEFAULT_KELAS}</h1>
          <p className="text-xs text-slate-400">Hadapkan wajah ke kamera untuk presensi</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {beforeCutoff ? 'Menuju 08.00 WIB' : 'Lewat 08.00 WIB'}
            </div>
            <div
              className={`font-mono text-2xl font-bold tabular-nums sm:text-3xl ${
                beforeCutoff ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {beforeCutoff ? '' : '+'}
              {countdown}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPinInput('');
              setPinError('');
              setShowPin(true);
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 px-3 text-sm font-semibold hover:bg-white/10"
          >
            <Lock className="h-4 w-4" /> Keluar
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2 lg:overflow-hidden">
        <div className="min-h-0 overflow-y-auto rounded-2xl bg-white p-2 text-slate-900">
          <PresensiWajahHarian onAttendance={handleAttendance} />
        </div>

        <div className="flex min-h-0 flex-col gap-3 lg:overflow-y-auto">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-emerald-500/15 p-3">
              <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-400" />
              <div className="text-2xl font-extrabold text-emerald-300">{hadirSet.size}</div>
              <div className="text-xs text-slate-300">Hadir</div>
            </div>
            <div className="rounded-xl bg-amber-500/15 p-3">
              <Users className="mx-auto h-5 w-5 text-amber-400" />
              <div className="text-2xl font-extrabold text-amber-300">{belum.length}</div>
              <div className="text-xs text-slate-300">Belum hadir</div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <Users className="mx-auto h-5 w-5 text-slate-300" />
              <div className="text-2xl font-extrabold">{siswa.length}</div>
              <div className="text-xs text-slate-300">Total siswa</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {siswa.map((s, i) => {
              const jam = hadirSet.get(s.nomorQr);
              return (
                <div
                  key={s.nomorQr}
                  className={`rounded-xl border p-2 text-xs transition-colors duration-500 ${
                    jam !== undefined
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  <div className="font-mono text-[10px] opacity-70">#{i + 1}</div>
                  <div className="truncate font-semibold" title={s.nama}>
                    {s.nama}
                  </div>
                  <div className="font-mono text-[10px]">{jam !== undefined ? jam || 'Hadir' : '—'}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showPin && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={submitPin} className="w-full max-w-xs space-y-3 rounded-2xl bg-white p-5 text-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <LogOut className="h-4 w-4" />
              {pinHash ? 'Masukkan PIN untuk keluar' : 'Buat PIN Kios (4–8 digit)'}
            </h2>
            {!pinHash && (
              <p className="text-xs text-slate-600">
                PIN pertama ini akan dipakai untuk keluar dari mode kios di perangkat ini.
              </p>
            )}
            <input
              autoFocus
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              className="control-input w-full text-center font-mono text-lg tracking-widest"
              aria-label="PIN kios"
            />
            {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPin(false)}
                className="min-h-[40px] flex-1 rounded-lg border border-slate-300 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] flex-1 rounded-lg bg-slate-900 text-sm font-semibold text-white"
              >
                {pinHash ? 'Keluar' : 'Simpan PIN'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  return createPortal(content, document.body);
};
