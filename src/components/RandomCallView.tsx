import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dice5, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { Siswa } from '../types';

const SOUND_ENABLED_KEY = 'presensi_random_call_sound';
const WHEEL_COLORS = [
  '#0369a1',
  '#075985',
  '#0f766e',
  '#1d4ed8',
  '#0e7490',
  '#0c4a6e'
];
const WHEEL_LABEL_LIMIT = 12;
const WHEEL_SPIN_DURATION_MS = 4000;

export const RandomCallView: React.FC = () => {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [selected, setSelected] = useState<Siswa | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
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
    setLoadError('');
    try {
      const res = await callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS });
      if (res.success && Array.isArray(res.data)) {
        const sorted = [...res.data].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        setSiswaList(sorted);
      } else {
        setLoadError(res.message || 'Gagal memuat daftar siswa.');
      }
    } catch (error) {
      console.error('Gagal memuat data siswa untuk pemanggilan acak:', error);
      setLoadError('Tidak dapat terhubung ke server presensi.');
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
    const nextRotation = wheelRotation + 360 * 5 + alignmentRotation;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setWheelRotation(nextRotation);
      setSelected(nextSelected);
      previousSelectedRef.current = nextSelected.nomorQr;
      playCallSound(nextSelected);
      return;
    }

    setIsCalling(true);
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
      : 'conic-gradient(#0369a1 0% 100%)';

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
      <header className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Panggil Acak Siswa · Kelas {DEFAULT_KELAS}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Roda pemilihan siswa dengan pengucapan suara otomatis Bahasa Indonesia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
          >
            {soundEnabled ? (
              <Volume2 aria-hidden="true" className="h-4 w-4 text-sky-700" />
            ) : (
              <VolumeX aria-hidden="true" className="h-4 w-4 text-slate-500" />
            )}
            <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadSiswa()}
            disabled={isCalling}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? 'animate-spin text-sky-700' : ''}`}
            />
            <span>Muat Ulang</span>
          </button>
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-900"
        >
          {loadError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="surface-card p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-slate-900">Arena Roda Pemilih</h2>
            <span className="tabular-nums rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
              {siswaList.length} Siswa
            </span>
          </div>

          <div className="surface-subcard flex min-h-[440px] flex-col items-center justify-center gap-6 px-4 py-8">
            <div className="relative w-full max-w-[340px]">
              <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2 -translate-y-1.5">
                <div className="h-0 w-0 border-x-[13px] border-t-[24px] border-x-transparent border-t-slate-900" />
              </div>
              <div
                role="img"
                aria-label={`Papan putar berisi ${siswaList.length} siswa${
                  isCalling ? ', sedang berputar' : ''
                }`}
                className="relative aspect-square overflow-hidden rounded-full border-[6px] border-white shadow-md ring-1 ring-slate-300"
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
                      className="absolute z-10 max-w-[28%] -translate-x-1/2 -translate-y-1/2 truncate rounded-md bg-slate-950/75 px-2 py-0.5 text-center text-[9px] font-bold text-white sm:text-[10px]"
                      style={{ left: `${left}%`, top: `${top}%` }}
                      title={student.nama}
                    >
                      {student.nama.split(/\s+/)[0]}
                    </span>
                  );
                })}
                <div
                  className="absolute top-1/2 left-1/2 z-10 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-sky-200 bg-white text-center shadow-md"
                  style={{ transform: `translate(-50%, -50%) rotate(${-wheelRotation}deg)` }}
                >
                  <span className="text-[9px] font-bold text-slate-600">Kelas</span>
                  <span className="text-sm font-extrabold text-slate-900 sm:text-base">
                    {DEFAULT_KELAS}
                  </span>
                  <Dice5 aria-hidden="true" className="mt-0.5 h-4 w-4 text-sky-700" />
                </div>
              </div>
            </div>

            <div className="text-center">
              <span className="mb-2 inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-2 w-2 rounded-full ${
                    isCalling ? 'bg-amber-600' : selected ? 'bg-emerald-600' : 'bg-sky-700'
                  }`}
                />
                {isCalling ? 'Memutar Roda...' : selected ? 'Siswa Terpilih' : 'Siap Memanggil'}
              </span>
              <h3
                aria-live="polite"
                className="min-h-10 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              >
                {isCalling ? 'Memilih siswa...' : selected ? selected.nama : 'Belum Dipilih'}
              </h3>
              {selected && !isCalling && (
                <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-bold text-sky-800">{selected.nomorQr}</span>
                  <span>·</span>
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
              className="min-h-[46px] flex-1 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-45"
            >
              {isCalling ? 'Sedang Memutar...' : selected ? 'Putar Lagi' : 'Putar & Panggil Siswa'}
            </button>

            <button
              type="button"
              onClick={resetPick}
              className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 active:bg-slate-100"
            >
              {isCalling ? 'Hentikan' : 'Reset'}
            </button>
          </div>
        </section>

        <aside className="surface-card flex flex-col p-6">
          <h2 className="mb-4 text-base font-extrabold text-slate-900">Antrean Siswa Kelas</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm font-medium text-slate-600">
              <RefreshCw aria-hidden="true" className="mr-2 h-5 w-5 animate-spin text-sky-700" />
              Memuat siswa...
            </div>
          ) : siswaList.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-600">
              Belum ada siswa yang terdaftar pada kelas ini.
            </div>
          ) : (
            <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
              {siswaList.map((s) => {
                const isChosen = selected?.nomorQr === s.nomorQr;
                return (
                  <div
                    key={s.nomorQr}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 transition ${
                      isChosen
                        ? 'border-2 border-sky-700 bg-sky-50'
                        : 'surface-subcard hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">{s.nama}</div>
                      <div className="font-mono text-xs font-semibold text-sky-800">
                        {s.nomorQr}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700">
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
