import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dice5, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { Siswa } from '../types';

const SOUND_ENABLED_KEY = 'presensi_random_call_sound';
const WHEEL_COLORS = [
  '#0284c7',
  '#4f46e5',
  '#0891b2',
  '#2563eb',
  '#0d9488',
  '#6366f1',
  '#0369a1',
  '#4338ca'
];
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

  useEffect(
    () => () => {
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    },
    []
  );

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
    void loadSiswa();
  }, []);

  useEffect(() => {
    localStorage.setItem(SOUND_ENABLED_KEY, String(soundEnabled));
  }, [soundEnabled]);

  const playTone = (
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.04
  ) => {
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

    setTimeout(() => void ctx.close(), duration + 50);
  };

  const normalizeForSpeech = (name: string) =>
    name
      .trim()
      .replace(/[-_/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\./g, '')
      .replace(/\b([A-Z])\b/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

  const playCallSound = (student: Siswa | null) => {
    if (!soundEnabled) return;

    const tones = [660, 880, 990, 1180];
    tones.forEach((freq, index) => {
      setTimeout(
        () => playTone(freq, 180, index % 2 === 0 ? 'triangle' : 'sine', 0.06),
        index * 120
      );
    });

    const speech = window.speechSynthesis;
    if (student && speech && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(normalizeForSpeech(student.nama));
      utterance.lang = 'id-ID';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1;

      const voices = speech.getVoices();
      const preferredVoice =
        voices.find((voice) => /id-ID|indonesian|indonesia/i.test(voice.lang)) ||
        voices.find((voice) => /^id/i.test(voice.lang)) ||
        voices[0];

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
    const studentIndex = siswaList.findIndex(
      (student) => student.nomorQr === nextSelected.nomorQr
    );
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

  const wheelGradient =
    siswaList.length > 0
      ? `conic-gradient(${siswaList
          .map((_, index) => {
            const start = (index / siswaList.length) * 100;
            const end = ((index + 1) / siswaList.length) * 100;
            return `${WHEEL_COLORS[index % WHEEL_COLORS.length]} ${start}% ${end}%`;
          })
          .join(', ')})`
      : 'conic-gradient(#0284c7 0% 100%)';

  const wheelLabels =
    siswaList.length <= WHEEL_LABEL_LIMIT
      ? siswaList.map((student, index) => ({ student, index }))
      : Array.from({ length: WHEEL_LABEL_LIMIT }, (_, labelIndex) => {
          const index = Math.floor((labelIndex * siswaList.length) / WHEEL_LABEL_LIMIT);
          return { student: siswaList[index], index };
        });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-[#0c1a36] to-indigo-950 p-6 shadow-2xl">
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
              Interaksi Kelas Aktif
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Panggil Acak Siswa · Kelas {DEFAULT_KELAS}
            </h1>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              Roda pemilihan interaktif dengan pengucapan suara otomatis Bahasa Indonesia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-pressed={soundEnabled}
              className="inline-flex items-center gap-2 rounded-xl bg-white/[0.07] px-3.5 py-2.5 text-xs font-bold text-slate-100 ring-1 ring-inset ring-white/15 transition hover:bg-white/[0.14]"
            >
              {soundEnabled ? (
                <Volume2 aria-hidden="true" className="h-4 w-4 text-cyan-300" />
              ) : (
                <VolumeX aria-hidden="true" className="h-4 w-4 text-slate-400" />
              )}
              <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadSiswa()}
              disabled={isCalling}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400/15 px-4 py-2.5 text-xs font-bold text-cyan-100 ring-1 ring-inset ring-cyan-300/30 transition hover:bg-cyan-400/25 disabled:opacity-50"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-300' : ''}`}
              />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="surface-card rounded-3xl p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-white">Arena Roda Pemilih</h2>
            <span className="tabular-nums rounded-full bg-cyan-400/12 px-3 py-1 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
              {siswaList.length} Siswa
            </span>
          </div>

          <div className="surface-subcard flex min-h-[460px] flex-col items-center justify-center gap-6 rounded-3xl px-4 py-8">
            <div className="relative w-full max-w-[360px]">
              <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2 -translate-y-1.5">
                <div className="h-0 w-0 border-x-[14px] border-t-[26px] border-x-transparent border-t-cyan-300 drop-shadow-[0_4px_10px_rgba(34,211,238,0.6)]" />
              </div>
              <div
                role="img"
                aria-label={`Papan putar berisi ${siswaList.length} siswa${isCalling ? ', sedang berputar' : ''}`}
                className="relative aspect-square overflow-hidden rounded-full border-[6px] border-slate-900 shadow-[0_20px_50px_rgba(2,6,23,0.75)] ring-2 ring-cyan-400/40"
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
                      className="absolute z-10 max-w-[28%] -translate-x-1/2 -translate-y-1/2 truncate rounded-full bg-slate-950/55 px-2 py-0.5 text-center text-[9px] font-bold text-white backdrop-blur-[2px] sm:text-[10px]"
                      style={{ left: `${left}%`, top: `${top}%` }}
                      title={student.nama}
                    >
                      {student.nama.split(/\s+/)[0]}
                    </span>
                  );
                })}
                <div
                  className="absolute top-1/2 left-1/2 z-10 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-cyan-300/40 bg-slate-950 text-center shadow-xl"
                  style={{ transform: `translate(-50%, -50%) rotate(${-wheelRotation}deg)` }}
                >
                  <span className="text-[9px] font-bold uppercase tracking-widest text-cyan-300">
                    Kelas
                  </span>
                  <span className="text-sm font-black text-white sm:text-base">8.G</span>
                  <Dice5
                    aria-hidden="true"
                    className={`mt-0.5 h-4 w-4 text-cyan-300 ${isCalling ? 'animate-pulse' : ''}`}
                  />
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-400/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
                <span
                  className={`inline-flex h-2 w-2 rounded-full bg-cyan-300 ${
                    isCalling ? 'animate-ping' : ''
                  }`}
                />
                {isCalling ? 'Memutar Roda...' : selected ? 'Siswa Terpilih' : 'Siap Memanggil'}
              </div>
              <h3
                aria-live="polite"
                className="min-h-10 text-2xl font-black tracking-tight text-white sm:text-3xl"
              >
                {isCalling ? 'Memilih siswa...' : selected ? selected.nama : 'Belum Dipilih'}
              </h3>
              {selected && !isCalling && (
                <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-slate-300">
                  <span className="font-mono font-bold text-cyan-300">{selected.nomorQr}</span>
                  <span>•</span>
                  <span>Kelas {selected.kelas}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handlePickRandom}
              disabled={loading || isCalling || siswaList.length === 0}
              className="flex-1 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-[0_12px_28px_rgba(34,211,238,0.28)] transition hover:brightness-110 disabled:opacity-45"
            >
              {isCalling ? 'Sedang Memutar...' : selected ? 'Putar Lagi' : 'Putar & Panggil Siswa'}
            </button>

            <button
              type="button"
              onClick={resetPick}
              disabled={isCalling}
              className="rounded-2xl bg-white/[0.06] px-5 py-3.5 text-sm font-semibold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12] disabled:opacity-45"
            >
              Reset
            </button>
          </div>
        </section>

        <aside className="surface-card flex flex-col rounded-3xl p-6">
          <h2 className="mb-4 text-base font-extrabold text-white">Antrean Siswa Kelas</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-400">
              <RefreshCw aria-hidden="true" className="mr-2 h-5 w-5 animate-spin text-cyan-300" />
              Memuat siswa...
            </div>
          ) : siswaList.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Belum ada siswa yang terdaftar.
            </div>
          ) : (
            <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
              {siswaList.map((s) => {
                const isChosen = selected?.nomorQr === s.nomorQr;
                return (
                  <div
                    key={s.nomorQr}
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-3 transition ${
                      isChosen
                        ? 'bg-cyan-400/16 ring-1 ring-inset ring-cyan-300/40'
                        : 'surface-subcard hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">{s.nama}</div>
                      <div className="font-mono text-[11px] text-cyan-300/90">{s.nomorQr}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      {s.kelas}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
