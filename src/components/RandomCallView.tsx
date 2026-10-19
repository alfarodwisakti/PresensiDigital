import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dice5, RefreshCw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { Siswa } from '../types';

const SOUND_ENABLED_KEY = 'presensi_random_call_sound';
const WHEEL_COLORS = ['#7c3aed', '#db2777', '#2563eb', '#0891b2', '#ea580c', '#16a34a', '#9333ea', '#e11d48'];
const WHEEL_LABEL_LIMIT = 12;
const WHEEL_SPIN_DURATION_MS = 4800;

export const RandomCallView: React.FC = () => {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [selected, setSelected] = useState<Siswa | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCalling, setIsCalling] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const raw = localStorage.getItem(SOUND_ENABLED_KEY);
    return raw === null ? true : raw === 'true';
  });

  const previousSelectedRef = useRef<string | null>(null);
  const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [wheelRotation, setWheelRotation] = useState(0);

  useEffect(() => () => {
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
  }, []);

  const activePool = useMemo(() => {
    if (!selected) return siswaList;
    return siswaList.filter((s) => s.nomorQr !== selected.nomorQr);
  }, [siswaList, selected]);

  const loadSiswa = async () => {
    setLoading(true);
    try {
      const res = await callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS });
      if (res.success && Array.isArray(res.data)) {
        const sorted = [...res.data].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        setSiswaList(sorted);
      }
    } catch (error) {
      console.error('Gagal memuat data siswa untuk pemanggilan acak:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSiswa();
  }, []);

  useEffect(() => {
    localStorage.setItem(SOUND_ENABLED_KEY, String(soundEnabled));
  }, [soundEnabled]);

  const playTone = (frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.04) => {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = volume;

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration / 1000);

    setTimeout(() => ctx.close(), duration + 50);
  };

  const normalizeForSpeech = (name: string) => {
    return name
      .trim()
      .replace(/[-_/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\./g, '')
      .replace(/\b([A-Z])\b/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const playCallSound = (student: Siswa | null) => {
    if (!soundEnabled) return;

    const tones = [660, 880, 990, 1180];
    tones.forEach((freq, index) => {
      setTimeout(() => playTone(freq, 180, index % 2 === 0 ? 'triangle' : 'sine', 0.06), index * 120);
    });

    const speech = window.speechSynthesis;
    if (student && speech && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(normalizeForSpeech(student.nama));
      utterance.lang = 'id-ID';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1;

      const voices = speech.getVoices();
      const preferredVoice = voices.find((voice) => /id-ID|indonesian|indonesia/i.test(voice.lang))
        || voices.find((voice) => /^id/i.test(voice.lang))
        || voices[0];

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      speech.cancel();
      setTimeout(() => speech.speak(utterance), 150);
    }
  };

  const handlePickRandom = () => {
    if (siswaList.length === 0) return;

    setIsCalling(true);
    const sourcePool = activePool.length > 0 ? activePool : siswaList;
    const randomIndex = Math.floor(Math.random() * sourcePool.length);
    const nextSelected = sourcePool[randomIndex];
    const studentIndex = siswaList.findIndex((student) => student.nomorQr === nextSelected.nomorQr);
    const sliceSize = 360 / siswaList.length;
    const selectedSliceCenter = studentIndex * sliceSize + sliceSize / 2;
    const currentRotation = wheelRotation % 360;
    const alignmentRotation = (360 - selectedSliceCenter - currentRotation + 360) % 360;
    const nextRotation = wheelRotation + 360 * 6 + alignmentRotation;

    setWheelRotation(nextRotation);
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    spinTimeoutRef.current = setTimeout(() => {
      setSelected(nextSelected);
      previousSelectedRef.current = nextSelected.nomorQr;
      setIsCalling(false);
      // Kirim langsung siswa yang baru terpilih, jangan andalkan state
      // `selected` di closure ini — closure-nya masih membawa nilai LAMA
      // (dari render sebelum klik ini), makanya suara sebelumnya selalu
      // telat 1 putaran / hening di klik pertama.
      playCallSound(nextSelected);
      spinTimeoutRef.current = null;
    }, WHEEL_SPIN_DURATION_MS);
  };

  const resetPick = () => {
    if (spinTimeoutRef.current) {
      clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    setIsCalling(false);
    setSelected(null);
    previousSelectedRef.current = null;
  };

  const wheelGradient = siswaList.length > 0
    ? `conic-gradient(${siswaList.map((_, index) => {
      const start = (index / siswaList.length) * 100;
      const end = ((index + 1) / siswaList.length) * 100;
      return `${WHEEL_COLORS[index % WHEEL_COLORS.length]} ${start}% ${end}%`;
    }).join(', ')})`
    : 'conic-gradient(#7c3aed 0% 100%)';
  const wheelLabels = siswaList.length <= WHEEL_LABEL_LIMIT
    ? siswaList.map((student, index) => ({ student, index }))
    : Array.from({ length: WHEEL_LABEL_LIMIT }, (_, labelIndex) => {
      const index = Math.floor((labelIndex * siswaList.length) / WHEEL_LABEL_LIMIT);
      return { student: siswaList[index], index };
    });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-3xl p-6 text-white shadow-xl shadow-fuchsia-600/20 overflow-hidden relative">
        <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 bottom-0 w-32 h-32 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-[6px] border-yellow-300 bg-gradient-to-br from-blue-700 to-blue-900 shadow-lg shadow-blue-950/20">
              <div className="absolute inset-2 rounded-full border-2 border-yellow-300/80" />
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[10px] font-black text-blue-900 shadow-inner">
                SMP
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.22em] text-fuchsia-100">
                <Sparkles className="w-3.5 h-3.5" />
                Pemanggilan Acak
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight">SMPN 18 PADANG</h1>
              <div className="mt-1 text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-blue-100">
                KELAS VIII.G
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/15 transition"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
            </button>
            <button
              type="button"
              onClick={loadSiswa}
              disabled={isCalling}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-fuchsia-700 hover:bg-fuchsia-50 disabled:cursor-not-allowed disabled:opacity-50 px-4 py-2.5 text-sm font-bold shadow-lg active:scale-98 transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-800">Layar Pemanggilan</h2>
            <span className="text-xs px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 font-semibold">
              {siswaList.length} siswa
            </span>
          </div>

          <div className="flex min-h-[480px] flex-col items-center justify-center gap-5 rounded-3xl border border-slate-200 bg-slate-100 px-4 py-8">
            <div className="relative w-full max-w-[390px]">
              <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1">
                <div className="h-0 w-0 border-x-[15px] border-t-[30px] border-x-transparent border-t-rose-600 drop-shadow-md" />
              </div>
              <div
                role="img"
                aria-label={`Papan putar berisi ${siswaList.length} siswa${isCalling ? ', sedang berputar' : ''}`}
                className="relative aspect-square overflow-hidden rounded-full border-[10px] border-amber-300 shadow-[0_12px_35px_rgba(15,23,42,0.3)] ring-4 ring-violet-800"
                style={{
                  background: wheelGradient,
                  transform: `rotate(${wheelRotation}deg)`,
                  transition: isCalling
                    ? `transform ${WHEEL_SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.72, 0.08, 1)`
                    : 'none'
                }}
              >
                {wheelLabels.map(({ student, index }) => {
                  const angle = (index + 0.5) * (360 / siswaList.length);
                  const radius = 36;
                  const radians = ((angle - 90) * Math.PI) / 180;
                  const left = 50 + Math.cos(radians) * radius;
                  const top = 50 + Math.sin(radians) * radius;
                  return (
                    <span
                      key={student.nomorQr}
                      className="absolute z-10 max-w-[28%] -translate-x-1/2 -translate-y-1/2 truncate rounded-full bg-slate-950/35 px-1.5 py-0.5 text-center text-[9px] font-bold text-white drop-shadow sm:text-[10px]"
                      style={{ left: `${left}%`, top: `${top}%` }}
                      title={student.nama}
                    >
                      {student.nama.split(/\s+/)[0]}
                    </span>
                  );
                })}
                <div
                  className="absolute left-1/2 top-1/2 z-10 flex h-[27%] w-[27%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-amber-200 bg-white text-center shadow-[0_3px_12px_rgba(15,23,42,0.3)]"
                  style={{ transform: `translate(-50%, -50%) rotate(${-wheelRotation}deg)` }}
                >
                  <span className="text-[9px] font-black uppercase tracking-widest text-violet-500">Kelas</span>
                  <span className="text-sm font-black text-violet-800 sm:text-base">VIII.G</span>
                  <Dice5 className={`mt-0.5 h-4 w-4 text-fuchsia-600 ${isCalling ? 'animate-pulse' : ''}`} />
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-blue-700">
                <span className={`inline-flex h-2.5 w-2.5 rounded-full bg-blue-600 ${isCalling ? 'animate-ping' : ''}`} />
                {isCalling ? 'Memutar papan...' : selected ? 'Siswa Terpilih' : 'Siap Memanggil'}
              </div>
              <h3 aria-live="polite" className="min-h-10 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                {isCalling ? 'Memilih siswa...' : selected ? selected.nama : 'Belum Dipilih'}
              </h3>
              {selected && !isCalling && (
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  <div className="font-mono font-bold text-violet-700">{selected.nomorQr}</div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 font-semibold text-violet-700">
                    <Dice5 className="h-4 w-4" />
                    {selected.kelas}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handlePickRandom}
              disabled={loading || isCalling || siswaList.length === 0}
              className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-50 text-white font-bold px-5 py-3.5 rounded-2xl shadow-lg shadow-violet-600/20 active:scale-98 transition"
            >
              {isCalling ? 'Sedang Memilih...' : selected ? 'Panggil Lagi' : 'Panggil Siswa'}
            </button>

            <button
              type="button"
              onClick={resetPick}
              disabled={isCalling}
              className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 text-slate-700 font-semibold transition"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Daftar Siswa</h2>

          {loading ? (
            <div className="flex items-center justify-center py-10 text-slate-500 text-sm">
              <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              Memuat siswa...
            </div>
          ) : siswaList.length === 0 ? (
            <div className="text-sm text-slate-500 py-10 text-center">
              Belum ada siswa yang terdaftar.
            </div>
          ) : (
            <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
              {siswaList.map((s) => {
                const isChosen = selected?.nomorQr === s.nomorQr;
                return (
                  <div
                    key={s.nomorQr}
                    className={[
                      'flex items-center justify-between rounded-2xl border px-3 py-3 transition',
                      isChosen
                        ? 'border-violet-200 bg-violet-50 shadow-sm'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50'
                    ].join(' ')}
                  >
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{s.nama}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{s.nomorQr}</div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-slate-200 text-slate-600">
                      {s.kelas}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
