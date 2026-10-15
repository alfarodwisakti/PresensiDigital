import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, Dice5, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { Siswa } from '../types';

const SOUND_ENABLED_KEY = 'presensi_random_call_sound';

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

    setTimeout(() => {
      setSelected(nextSelected);
      previousSelectedRef.current = nextSelected.nomorQr;
      setIsCalling(false);
      // Kirim langsung siswa yang baru terpilih, jangan andalkan state
      // `selected` di closure ini — closure-nya masih membawa nilai LAMA
      // (dari render sebelum klik ini), makanya suara sebelumnya selalu
      // telat 1 putaran / hening di klik pertama.
      playCallSound(nextSelected);
    }, 1200);
  };

  const resetPick = () => {
    setSelected(null);
    previousSelectedRef.current = null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-violet-700 rounded-xl p-6 text-white overflow-hidden relative">
        <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-violet-300 bg-violet-800">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-[10px] font-bold text-violet-900">
                SMP
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold text-violet-100">
                Pemanggilan Acak
              </div>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">SMPN 18 Padang</h1>
              <div className="mt-1 text-sm font-medium text-violet-100">
                Kelas VIII.G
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
              className="inline-flex items-center gap-2 rounded-lg bg-white text-violet-800 hover:bg-violet-50 px-4 py-2.5 text-sm font-semibold active:scale-98 transition"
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

          <div className="relative flex items-center justify-center min-h-[360px] rounded-3xl bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className={[
                'absolute inset-8 rounded-full border-[10px] border-violet-200/80',
                isCalling ? 'animate-spin [animation-duration:1.2s]' : ''
              ].join(' ')}
            />
            <div className="absolute inset-16 rounded-full border-4 border-dashed border-violet-300/80" />

            <div className="relative z-10 w-full max-w-md text-center px-6 py-8">
              <div className="mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-100 text-violet-700 shadow-inner">
                <BellRing className="w-8 h-8" />
              </div>

              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-600" />
                {isCalling ? 'Memanggil...' : selected ? 'Siswa Terpilih' : 'Siap Memanggil'}
              </div>

              <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
              <div className="text-xs font-semibold text-blue-800">Kelas</div>
                <div className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-violet-700">VIII.G</div>
              </div>

              <h3 className={`font-black tracking-tight text-slate-900 transition-all duration-500 ${isCalling ? 'text-3xl sm:text-4xl animate-pulse' : 'text-4xl sm:text-5xl'}`}>
                {isCalling ? '...' : selected ? selected.nama : 'Belum Dipilih'}
              </h3>

              {selected && (
                <div className="mt-6 space-y-2 text-sm text-slate-600">
                  <div className="font-mono text-base font-bold text-violet-700">{selected.nomorQr}</div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-violet-700 font-semibold">
                    <Dice5 className="w-4 h-4" />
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
              className="flex-1 bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white font-semibold px-5 py-3.5 rounded-lg active:scale-98 transition"
            >
              {isCalling ? 'Sedang Memilih...' : selected ? 'Panggil Lagi' : 'Panggil Siswa'}
            </button>

            <button
              type="button"
              onClick={resetPick}
              className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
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
