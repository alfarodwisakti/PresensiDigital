/**
 * Mesin Suara Lokal Kelas 8.G (Sample-Accurate Web Audio Sprite Engine).
 * Menggunakan rekaman suara asli yang diunggah pengguna (`public/voices/voice-8g.mp3`)
 * berisi seluruh 32 nama siswa Kelas 8.G serta frasa "Presensi berhasil!", "Terima kasih!", dan "Hebat!".
 * Tanpa API key eksternal, 0 kuota, 100% instan & siap luring di semua perangkat.
 */

export interface VoiceClipSegment {
  id: string;
  label: string;
  start: number;
  end: number;
}

export interface PlayVoiceOptions {
  delayMs?: number;
  includeThankYou?: boolean;
  rate?: number;
}

const STORAGE_VOICE_ENABLED = 'presensi_studio_voice_enabled';
const STORAGE_INCLUDE_THANK_YOU = 'presensi_studio_voice_thank_you';
const VOICE_MODEL_URL = `${import.meta.env.BASE_URL}voices/voice-8g.mp3?v=2`;

/**
 * Daftar 32 klip nama resmi siswa Kelas 8.G dengan titik potong keheningan (-50 dB) presisi milidetik.
 * Catatan: segmen 0.004s..2.014s ("Gunakan suara saya sebagai model") dilewati secara otomatis.
 */
export const STUDENT_VOICE_CLIPS: ReadonlyArray<VoiceClipSegment> = [
  { id: 's01', label: 'AFIFAH SYAHIRA FITRI', start: 2.22, end: 3.916 },
  { id: 's02', label: 'AFIQAH KHAIRUNNISA RIZALOV', start: 3.946, end: 6.006 },
  { id: 's03', label: 'ALFARIS ADRIAN AKBAR', start: 6.036, end: 7.939 },
  { id: 's04', label: 'ALFARO DWI SAKTI', start: 7.969, end: 9.572 },
  { id: 's05', label: 'ALTA LATHIFA AMINI', start: 9.602, end: 11.335 },
  { id: 's06', label: 'AQILA KIRANA SYAFRI', start: 11.365, end: 13.138 },
  { id: 's07', label: 'ARRAHMAH WAZNA', start: 13.168, end: 14.457 },
  { id: 's08', label: 'ARZIKI GILBI EL SURYA', start: 14.487, end: 16.403 },
  { id: 's09', label: 'BINTANY NAURA ALJANNAH', start: 16.433, end: 18.375 },
  { id: 's10', label: 'DANISH EDILLA KENZY', start: 18.405, end: 20.021 },
  { id: 's11', label: 'DZAKIA TALITA DELSKI', start: 20.051, end: 21.954 },
  { id: 's12', label: 'FAIZ PUTRA RINALFI', start: 21.984, end: 23.73 },
  { id: 's13', label: 'HADISYA RUFLIANZA', start: 23.76, end: 25.311 },
  { id: 's14', label: 'HAKIM BAWAZIR', start: 25.341, end: 26.63 },
  { id: 's15', label: 'HUSNATHUL CHADLI', start: 26.66, end: 27.975 },
  { id: 's16', label: 'IQBAL AR RASYID', start: 28.005, end: 29.268 },
  { id: 's17', label: 'KAILYLA PUTRI INDO', start: 29.298, end: 30.836 },
  { id: 's18', label: 'KEKIRA ATHALETA IRAWAN', start: 30.866, end: 32.729 },
  { id: 's19', label: 'MALAIKA KEISHA APRIADI', start: 32.759, end: 34.663 },
  { id: 's20', label: 'MAULANA ALIF NUGROHO', start: 34.693, end: 36.452 },
  { id: 's21', label: 'MUTIA MELINRA PUTRI', start: 36.482, end: 38.176 },
  { id: 's22', label: 'NAFISA AZIZAH', start: 38.206, end: 39.534 },
  { id: 's23', label: 'NANANG PRAYOGA', start: 39.564, end: 40.867 },
  { id: 's24', label: 'NAYLA MUAZARA ULFA', start: 40.897, end: 42.591 },
  { id: 's25', label: 'PADUKA ALISHA SAFARANI', start: 42.621, end: 44.472 },
  { id: 's26', label: 'RAUDAH RAHAYU FIRDAUS', start: 44.502, end: 46.329 },
  { id: 's27', label: 'REVAN FIYATRA NADIFATUNNAGARA', start: 46.352, end: 48.638 },
  { id: 's28', label: 'SANI RUMAISHA VISANO', start: 48.668, end: 50.454 },
  { id: 's29', label: 'SHAZIA AFARYN ARIVIE', start: 50.484, end: 52.347 },
  { id: 's30', label: 'SYAKIRA PUTRI NEYANDRA', start: 52.377, end: 54.189 },
  { id: 's31', label: 'ZAHRA PUTRI ZANI', start: 54.219, end: 55.717 },
  { id: 's32', label: 'ZIVAN ANDESTA', start: 55.747, end: 57.089 },
  { id: 's33', label: 'WELNA KARMILA SARI', start: 60.66, end: 62.195 },
  { id: 's34', label: 'QUINSYA ZAHLIA ASKA', start: 62.38, end: 64.065 },
  { id: 's35', label: 'BENING FERISA', start: 64.28, end: 65.45 },
  { id: 's36', label: 'ASIHA OKSAWEMA', start: 65.68, end: 67.15 }
];

export const PHRASE_VOICE_CLIPS = {
  PRESENSI_BERHASIL: {
    id: 'p_berhasil',
    label: 'Presensi berhasil!',
    start: 57.118,
    end: 58.578
  },
  TERIMA_KASIH: {
    id: 'p_terima_kasih',
    label: 'Terima kasih!',
    start: 58.604,
    end: 59.494
  },
  HEBAT: {
    id: 'p_hebat',
    label: 'Hebat!',
    start: 59.519,
    end: 60.495
  }
} as const;

let sharedAudioContext: AudioContext | null = null;
let decodedAudioBufferPromise: Promise<AudioBuffer | null> | null = null;
let activeNodes: AudioBufferSourceNode[] = [];
let pendingTimers: Array<ReturnType<typeof setTimeout>> = [];
let fallbackHtmlAudio: HTMLAudioElement | null = null;
let playbackGeneration = 0;

export function isStudioVoiceEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_VOICE_ENABLED);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setStudioVoiceEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_VOICE_ENABLED, String(enabled));
  } catch {
    // Abaikan
  }
}

export function isThankYouPhraseEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_INCLUDE_THANK_YOU);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setThankYouPhraseEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_INCLUDE_THANK_YOU, String(enabled));
  } catch {
    // Abaikan
  }
}

function normalizeAlnum(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalisasi fonetik ejaan nama Indonesia/Arab (mis. Afiqah/Afikah, Dzakiyah/Dzakia/Zakia,
 * Syazia/Shazia, Husnathul/Husnatul, Kailyla/Kailila, Revan Fiyatra/Viatra) agar tetap cocok 100%.
 */
function normalizeIndonesianPhonetic(input: string): string {
  return normalizeAlnum(input)
    .replace(/sy|sh/g, 's')
    .replace(/kh|ch/g, 'h')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/dz/g, 'z')
    .replace(/q/g, 'k')
    .replace(/v/g, 'f')
    .replace(/y/g, 'i')
    .replace(/z/g, 's')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, '');
}

function diceBigramSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;

  const bigramsA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i += 1) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) ?? 0) + 1);
  }

  let intersection = 0;
  for (let i = 0; i < b.length - 1; i += 1) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) ?? 0;
    if (count > 0) {
      bigramsA.set(bg, count - 1);
      intersection += 1;
    }
  }

  return (2 * intersection) / (a.length - 1 + (b.length - 1));
}

const INDEXED_STUDENT_CLIPS = STUDENT_VOICE_CLIPS.map((clip) => {
  const norm = normalizeAlnum(clip.label);
  const words = norm.split(' ');
  return {
    clip,
    norm,
    compact: norm.replace(/\s+/g, ''),
    phonetic: normalizeIndonesianPhonetic(clip.label),
    firstWordPhonetic: normalizeIndonesianPhonetic(words[0] || ''),
    firstTwoPhonetic: normalizeIndonesianPhonetic(words.slice(0, 2).join(' '))
  };
});

export function findStudentVoiceClip(studentName: string): VoiceClipSegment | null {
  const clean = normalizeAlnum(studentName);
  if (!clean) return null;

  const compact = clean.replace(/\s+/g, '');
  const phonetic = normalizeIndonesianPhonetic(clean);
  const queryWords = clean.split(' ');
  const queryFirstTwoPhonetic = normalizeIndonesianPhonetic(queryWords.slice(0, 2).join(' '));

  // 1. Kecocokan eksak atau fonetik penuh
  for (const item of INDEXED_STUDENT_CLIPS) {
    if (item.norm === clean || item.compact === compact || item.phonetic === phonetic) {
      return item.clip;
    }
  }

  // 2. Kecocokan 2 kata pertama (mis. nama di sheet disingkat)
  if (queryWords.length >= 2 && queryFirstTwoPhonetic.length >= 6) {
    for (const item of INDEXED_STUDENT_CLIPS) {
      if (
        item.firstTwoPhonetic === queryFirstTwoPhonetic ||
        item.phonetic.startsWith(queryFirstTwoPhonetic) ||
        phonetic.startsWith(item.firstTwoPhonetic)
      ) {
        return item.clip;
      }
    }
  }

  // 3. Kemiripan bigram fonetik >= 0.78 untuk toleransi salah ketik ringan
  let bestMatch: VoiceClipSegment | null = null;
  let bestScore = 0;
  for (const item of INDEXED_STUDENT_CLIPS) {
    const score = diceBigramSimilarity(phonetic, item.phonetic);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item.clip;
    }
  }
  if (bestMatch && bestScore >= 0.78) {
    return bestMatch;
  }

  // 4. Nama panggilan 1 kata unik
  if (queryWords.length === 1 && phonetic.length >= 4) {
    const firstMatches = INDEXED_STUDENT_CLIPS.filter((item) => item.firstWordPhonetic === phonetic);
    if (firstMatches.length === 1) {
      return firstMatches[0].clip;
    }
  }

  return null;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new AudioCtor();
  }
  return sharedAudioContext;
}

/**
 * Memuat dan mendekode `public/voices/voice-8g.mp3` satu kali ke memori `AudioBuffer`.
 */
export function warmupStudioVoiceBuffer(): Promise<AudioBuffer | null> {
  if (!decodedAudioBufferPromise) {
    decodedAudioBufferPromise = (async () => {
      try {
        const ctx = getOrCreateAudioContext();
        if (!ctx) return null;
        const response = await fetch(VOICE_MODEL_URL);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} saat memuat ${VOICE_MODEL_URL}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        return await ctx.decodeAudioData(arrayBuffer);
      } catch (err) {
        console.warn('[Voice8G] Gagal mendekode buffer audio utama:', err);
        decodedAudioBufferPromise = null;
        return null;
      }
    })();
  }
  return decodedAudioBufferPromise;
}

export function stopVoiceAnnouncement(): void {
  playbackGeneration += 1;
  for (const timer of pendingTimers) {
    clearTimeout(timer);
  }
  pendingTimers = [];

  for (const node of activeNodes) {
    try {
      node.stop();
      node.disconnect();
    } catch {
      // Abaikan bila node sudah berhenti
    }
  }
  activeNodes = [];

  if (fallbackHtmlAudio) {
    try {
      fallbackHtmlAudio.pause();
    } catch {
      // Abaikan
    }
    fallbackHtmlAudio = null;
  }

  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Abaikan
  }
}

async function playSegmentsSampleAccurate(
  segments: ReadonlyArray<VoiceClipSegment>,
  interGapSec: number = 0.055
): Promise<boolean> {
  if (segments.length === 0) return false;
  const ctx = getOrCreateAudioContext();
  const buffer = await warmupStudioVoiceBuffer();
  if (!ctx || !buffer) return false;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  let cursorTime = ctx.currentTime + 0.015;
  for (const seg of segments) {
    const startSec = Math.max(0, Math.min(seg.start, buffer.duration - 0.02));
    const endSec = Math.max(startSec + 0.02, Math.min(seg.end, buffer.duration));
    const durationSec = endSec - startSec;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Amplop halus 10ms di awal & akhir klip agar sambungan antar segmen mulus tanpa bunyi klik
    const gain = ctx.createGain();
    const fade = Math.min(0.012, durationSec * 0.15);
    gain.gain.setValueAtTime(0.0001, cursorTime);
    gain.gain.linearRampToValueAtTime(1.0, cursorTime + fade);
    gain.gain.setValueAtTime(1.0, Math.max(cursorTime + fade, cursorTime + durationSec - fade));
    gain.gain.linearRampToValueAtTime(0.0001, cursorTime + durationSec);

    source.connect(gain);
    gain.connect(ctx.destination);

    source.onended = () => {
      activeNodes = activeNodes.filter((n) => n !== source);
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Abaikan
      }
    };

    activeNodes.push(source);
    source.start(cursorTime, startSec, durationSec);
    cursorTime += durationSec + interGapSec;
  }

  return true;
}

function playSingleSegmentHtmlFallback(seg: VoiceClipSegment): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(VOICE_MODEL_URL);
      fallbackHtmlAudio = audio;
      const durationMs = Math.max(120, (seg.end - seg.start) * 1000);

      const startPlayback = () => {
        try {
          audio.currentTime = seg.start;
        } catch {
          // Abaikan
        }
        void audio
          .play()
          .then(() => {
            const stopTimer = setTimeout(() => {
              try {
                audio.pause();
              } catch {
                // Abaikan
              }
              resolve(true);
            }, durationMs);
            pendingTimers.push(stopTimer);
          })
          .catch(() => resolve(false));
      };

      if (audio.readyState >= 1) {
        startPlayback();
      } else {
        audio.addEventListener('loadedmetadata', startPlayback, { once: true });
        audio.addEventListener('error', () => resolve(false), { once: true });
      }
    } catch {
      resolve(false);
    }
  });
}

function speakBrowserFallback(text: string, rate: number = 1.02): Promise<void> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      const speech = window.speechSynthesis;
      speech.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = rate;
      const voices = speech.getVoices();
      const preferred =
        voices.find((v) => /id-ID|indonesian|indonesia/i.test(v.lang)) ||
        voices.find((v) => /^id/i.test(v.lang)) ||
        voices[0];
      if (preferred) utterance.voice = preferred;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      speech.speak(utterance);
    } catch {
      resolve();
    }
  });
}

async function waitDelayIfNeeded(delayMs: number | undefined, generation: number): Promise<boolean> {
  if (!delayMs || delayMs <= 0) return generation === playbackGeneration;
  await new Promise<void>((resolve) => {
    const t = setTimeout(resolve, delayMs);
    pendingTimers.push(t);
  });
  return generation === playbackGeneration;
}

/**
 * Memanaskan buffer audio di latar belakang (mis. saat roda Spin mulai berputar atau kamera dibuka).
 */
export async function prefetchVoiceAnnouncement(_hintText?: string): Promise<void> {
  if (!isStudioVoiceEnabled()) return;
  await warmupStudioVoiceBuffer();
}

/**
 * Mengucapkan konfirmasi Presensi Berhasil menggunakan rekaman suara asli:
 * "[Nama Siswa] + Presensi berhasil! (+ Terima kasih!)"
 */
export async function speakAttendanceSuccess(
  studentName: string,
  options: PlayVoiceOptions = {}
): Promise<void> {
  if (!isStudioVoiceEnabled()) return;
  stopVoiceAnnouncement();
  const gen = playbackGeneration;
  if (!(await waitDelayIfNeeded(options.delayMs, gen))) return;

  const studentClip = findStudentVoiceClip(studentName);
  const includeThanks = options.includeThankYou ?? isThankYouPhraseEnabled();
  const phraseTail: VoiceClipSegment[] = includeThanks
    ? [PHRASE_VOICE_CLIPS.PRESENSI_BERHASIL, PHRASE_VOICE_CLIPS.TERIMA_KASIH]
    : [PHRASE_VOICE_CLIPS.PRESENSI_BERHASIL];

  if (studentClip) {
    const ok = await playSegmentsSampleAccurate([studentClip, ...phraseTail], 0.055);
    if (ok) return;
    const htmlOk = await playSingleSegmentHtmlFallback(studentClip);
    if (htmlOk) return;
  }

  // Bila ada siswa ke-33 baru yang belum ada di rekaman 32 siswa, ucapkan namanya lalu sambung rekaman "Presensi berhasil!"
  if (studentName.trim()) {
    await speakBrowserFallback(studentName, options.rate ?? 1.05);
    if (gen !== playbackGeneration) return;
  }
  await playSegmentsSampleAccurate(phraseTail, 0.05);
}

/**
 * Mengucapkan respons saat siswa sudah presensi hari ini (scan ulang):
 * "[Nama Siswa] + Hebat!"
 */
export async function speakAttendanceDuplicate(
  studentName?: string,
  options: PlayVoiceOptions = {}
): Promise<void> {
  if (!isStudioVoiceEnabled()) return;
  stopVoiceAnnouncement();
  const gen = playbackGeneration;
  if (!(await waitDelayIfNeeded(options.delayMs, gen))) return;

  const studentClip = studentName ? findStudentVoiceClip(studentName) : null;
  const segments: VoiceClipSegment[] = studentClip
    ? [studentClip, PHRASE_VOICE_CLIPS.HEBAT]
    : [PHRASE_VOICE_CLIPS.HEBAT];

  const ok = await playSegmentsSampleAccurate(segments, 0.055);
  if (!ok) {
    await playSingleSegmentHtmlFallback(PHRASE_VOICE_CLIPS.HEBAT);
  }
}

/**
 * Mengucapkan nama siswa terpilih pada Roda Spin / Panggil Acak menggunakan rekaman suara asli.
 */
export async function speakStudentSpinCall(
  studentName: string,
  options: PlayVoiceOptions = {}
): Promise<void> {
  if (!isStudioVoiceEnabled()) return;
  stopVoiceAnnouncement();
  const gen = playbackGeneration;
  if (!(await waitDelayIfNeeded(options.delayMs, gen))) return;

  const studentClip = findStudentVoiceClip(studentName);
  if (studentClip) {
    const ok = await playSegmentsSampleAccurate([studentClip], 0.05);
    if (ok) return;
    const htmlOk = await playSingleSegmentHtmlFallback(studentClip);
    if (htmlOk) return;
  }

  await speakBrowserFallback(studentName, options.rate ?? 0.96);
}

/**
 * Fungsi kompatibilitas umum bila dipanggil dengan teks bebas.
 */
export async function speakVoiceAnnouncement(
  rawText: string,
  options: PlayVoiceOptions = {}
): Promise<void> {
  const lower = String(rawText || '').toLowerCase();
  const namePart = String(rawText || '').split(',')[0]?.trim() || '';

  if (lower.includes('sudah presensi') || lower === 'hebat!' || lower === 'hebat') {
    await speakAttendanceDuplicate(namePart !== rawText ? namePart : undefined, options);
    return;
  }
  if (lower.includes('presensi berhasil') || lower.includes(', hadir')) {
    await speakAttendanceSuccess(namePart, options);
    return;
  }
  await speakStudentSpinCall(rawText, options);
}
