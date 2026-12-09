/**
 * Runtime Akselerasi WebML, Negosiasi Backend (WebGPU -> WebGL2 -> WASM),
 * Penjadwalan Frame Kamera Adaptif, dan Telemetri Performa Ringan.
 */

export type WebMlBackendTier = 'webgpu' | 'webgl2' | 'webgl' | 'wasm' | 'cpu';

export interface HardwareBackendCapabilities {
  preferredTier: WebMlBackendTier;
  webgpuAvailable: boolean;
  webgpuAdapterInfo?: string;
  webgl2Available: boolean;
  webglFloat32Available: boolean;
  wasmSimdAvailable: boolean;
  workerOffscreenAvailable: boolean;
}

export type InferenceStageName =
  | 'detect3d'
  | 'workerPreprocess'
  | 'embed128d'
  | 'yoloFallback';

interface StageRingBuffer {
  samples: Float64Array;
  cursor: number;
  count: number;
  totalRuns: number;
  lastMs: number;
}

export interface EngineBackendRegistry {
  hardwareTier: WebMlBackendTier;
  faceLandmarker3d: string;
  faceRecognition128d: string;
  yoloFallback: string;
  workerOffscreen: boolean;
}

export interface MemorySnapshot {
  numTensors: number;
  numBytes: number;
  numBytesInGPU?: number;
}

const RING_CAPACITY = 48;
const CONSOLE_REPORT_INTERVAL_MS = 5000;

let capabilitiesPromise: Promise<HardwareBackendCapabilities> | null = null;
let memoryProvider: (() => MemorySnapshot | null) | null = null;

const activeBackends: EngineBackendRegistry = {
  hardwareTier: 'wasm',
  faceLandmarker3d: 'belum-dimuat',
  faceRecognition128d: 'belum-dimuat',
  yoloFallback: 'lazy-standby',
  workerOffscreen: false
};

const stageBuffers: Record<InferenceStageName, StageRingBuffer> = {
  detect3d: createRingBuffer(),
  workerPreprocess: createRingBuffer(),
  embed128d: createRingBuffer(),
  yoloFallback: createRingBuffer()
};

let skippedInFlightFrames = 0;
let skippedDuplicateFrames = 0;
let lastPeriodicLogAt = 0;

function createRingBuffer(): StageRingBuffer {
  return {
    samples: new Float64Array(RING_CAPACITY),
    cursor: 0,
    count: 0,
    totalRuns: 0,
    lastMs: 0
  };
}

/**
 * Deteksi cepat dukungan instruksi WASM SIMD (128-bit) menggunakan modul biner valid terkecil.
 */
function detectWasmSimd(): boolean {
  try {
    if (typeof WebAssembly !== 'object' || typeof WebAssembly.validate !== 'function') {
      return false;
    }
    // Bytecode minimal validasi v128.const
    const simdProbe = new Uint8Array([
      0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0,
      253, 15, 253, 98, 11
    ]);
    return WebAssembly.validate(simdProbe);
  } catch {
    return false;
  }
}

/**
 * Memeriksa dukungan WebGL2 dan render tekstur float32, lalu segera melepaskan konteks uji
 * agar tidak menghabiskan batas slot konteks WebGL browser pada perangkat mobile.
 */
function probeWebGl2Support(): { webgl2: boolean; float32: boolean } {
  try {
    let gl: WebGL2RenderingContext | null = null;
    if (typeof OffscreenCanvas !== 'undefined') {
      const offscreen = new OffscreenCanvas(2, 2);
      gl = offscreen.getContext('webgl2', {
        powerPreference: 'high-performance',
        antialias: false,
        depth: false
      });
    } else if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 2;
      canvas.height = 2;
      gl = canvas.getContext('webgl2', {
        powerPreference: 'high-performance',
        antialias: false,
        depth: false
      });
    }
    if (!gl) {
      return { webgl2: false, float32: false };
    }
    const float32 = Boolean(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('OES_texture_float_linear')
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { webgl2: true, float32 };
  } catch {
    return { webgl2: false, float32: false };
  }
}

/**
 * Memeriksa ketersediaan adapter perangkat keras WebGPU dengan batas waktu aman
 * agar tidak pernah menggantung inisialisasi pada driver GPU yang bermasalah.
 */
async function probeWebGpuSupport(): Promise<{ available: boolean; adapterInfo?: string }> {
  try {
    const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
    if (!nav?.gpu || typeof nav.gpu.requestAdapter !== 'function') {
      return { available: false };
    }

    const adapterPromise = (async () => {
      const highPerf = await nav.gpu
        .requestAdapter({ powerPreference: 'high-performance' })
        .catch(() => null);
      return highPerf || (await nav.gpu.requestAdapter().catch(() => null));
    })();

    const timeoutPromise = new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), 1200);
    });

    const adapter: any = await Promise.race([adapterPromise, timeoutPromise]);
    if (!adapter) {
      return { available: false };
    }

    const info = adapter.info;
    const label = info
      ? [info.vendor, info.architecture, info.description].filter(Boolean).join(' ')
      : undefined;
    return { available: true, adapterInfo: label || 'WebGPU Adapter' };
  } catch {
    return { available: false };
  }
}

function detectWorkerOffscreenSupport(): boolean {
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
      return false;
    }
    if (typeof createImageBitmap !== 'function') {
      return false;
    }
    const probe = new OffscreenCanvas(2, 2);
    return Boolean(probe.getContext('2d'));
  } catch {
    return false;
  }
}

/**
 * Menegosiasikan prioritas backend perangkat keras: WebGPU -> WebGL2 -> WASM.
 */
export function probeHardwareBackends(): Promise<HardwareBackendCapabilities> {
  if (!capabilitiesPromise) {
    capabilitiesPromise = (async () => {
      const [webgpu, webgl] = await Promise.all([
        probeWebGpuSupport(),
        Promise.resolve(probeWebGl2Support())
      ]);
      const wasmSimd = detectWasmSimd();
      const workerOffscreen = detectWorkerOffscreenSupport();

      const preferredTier: WebMlBackendTier = webgpu.available
        ? 'webgpu'
        : webgl.webgl2
          ? 'webgl2'
          : 'wasm';

      activeBackends.hardwareTier = preferredTier;
      activeBackends.workerOffscreen = workerOffscreen;

      const capabilities: HardwareBackendCapabilities = {
        preferredTier,
        webgpuAvailable: webgpu.available,
        webgpuAdapterInfo: webgpu.adapterInfo,
        webgl2Available: webgl.webgl2,
        webglFloat32Available: webgl.float32,
        wasmSimdAvailable: wasmSimd,
        workerOffscreenAvailable: workerOffscreen
      };

      exposeGlobalTelemetry();
      console.info(
        `[WebML] Kapabilitas perangkat terdeteksi | Prioritas: ${preferredTier.toUpperCase()} | WebGPU: ${
          webgpu.available ? `Ya (${webgpu.adapterInfo})` : 'Tidak'
        } | WebGL2: ${webgl.webgl2 ? 'Ya' : 'Tidak'} | WASM SIMD: ${
          wasmSimd ? 'Ya' : 'Standar'
        } | Worker+OffscreenCanvas: ${workerOffscreen ? 'Aktif' : 'Fallback Main-Thread'}`
      );

      return capabilities;
    })();
  }
  return capabilitiesPromise;
}

export function registerMemorySnapshotProvider(provider: () => MemorySnapshot | null): void {
  memoryProvider = provider;
}

export function recordEngineBackend(
  engine: keyof Omit<EngineBackendRegistry, 'hardwareTier' | 'workerOffscreen'>,
  backendLabel: string,
  warmupMs?: number
): void {
  activeBackends[engine] = backendLabel;
  exposeGlobalTelemetry();
  if (typeof warmupMs === 'number') {
    const mem = memoryProvider?.();
    const memInfo = mem
      ? ` | Tensor aktif: ${mem.numTensors} (${(mem.numBytes / 1024).toFixed(1)} KB)`
      : '';
    console.info(
      `[WebML] ${engine} siap | Backend: ${backendLabel} | Warmup: ${warmupMs.toFixed(1)} ms${memInfo}`
    );
  }
}

export function getActiveEngineBackends(): Readonly<EngineBackendRegistry> {
  return { ...activeBackends };
}

export function recordInferenceLatency(stage: InferenceStageName, elapsedMs: number): void {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return;
  const buf = stageBuffers[stage];
  buf.samples[buf.cursor] = elapsedMs;
  buf.cursor = (buf.cursor + 1) % RING_CAPACITY;
  if (buf.count < RING_CAPACITY) buf.count += 1;
  buf.totalRuns += 1;
  buf.lastMs = elapsedMs;
}

export function recordSkippedFrame(reason: 'inflight' | 'duplicate'): void {
  if (reason === 'inflight') {
    skippedInFlightFrames += 1;
  } else {
    skippedDuplicateFrames += 1;
  }
}

function summarizeStage(stage: InferenceStageName): {
  count: number;
  avgMs: number;
  p95Ms: number;
  lastMs: number;
  totalRuns: number;
} {
  const buf = stageBuffers[stage];
  if (buf.count === 0) {
    return { count: 0, avgMs: 0, p95Ms: 0, lastMs: 0, totalRuns: 0 };
  }
  const slice = Array.from(buf.samples.subarray(0, buf.count));
  const sum = slice.reduce((acc, v) => acc + v, 0);
  slice.sort((a, b) => a - b);
  const p95Index = Math.min(slice.length - 1, Math.floor(slice.length * 0.95));
  return {
    count: buf.count,
    avgMs: sum / buf.count,
    p95Ms: slice[p95Index],
    lastMs: buf.lastMs,
    totalRuns: buf.totalRuns
  };
}

export function getFaceWebMlTelemetrySnapshot() {
  return {
    backends: getActiveEngineBackends(),
    stages: {
      detect3d: summarizeStage('detect3d'),
      workerPreprocess: summarizeStage('workerPreprocess'),
      embed128d: summarizeStage('embed128d'),
      yoloFallback: summarizeStage('yoloFallback')
    },
    skippedFrames: {
      inFlight: skippedInFlightFrames,
      duplicateMediaTime: skippedDuplicateFrames
    },
    memory: memoryProvider?.() ?? null
  };
}

function exposeGlobalTelemetry(): void {
  if (typeof window !== 'undefined') {
    (window as any).__FACE_WEBML_PERF__ = getFaceWebMlTelemetrySnapshot;
  }
}

/**
 * Mencetak ringkasan performa inferensi & penggunaan memori GPU secara terukur ke console
 * (maksimal sekali tiap 5 detik saat pemindaian berlangsung, atau segera jika `force = true`).
 */
export function logFaceWebMlPerfSummary(contextLabel: string, force: boolean = false): void {
  const now = performance.now();
  if (!force && now - lastPeriodicLogAt < CONSOLE_REPORT_INTERVAL_MS) {
    return;
  }
  lastPeriodicLogAt = now;

  const detectStats = summarizeStage('detect3d');
  if (detectStats.totalRuns === 0 && !force) return;

  const workerStats = summarizeStage('workerPreprocess');
  const embedStats = summarizeStage('embed128d');
  const mem = memoryProvider?.();

  const parts = [
    `[WebML Perf · ${contextLabel}]`,
    `Tier=${activeBackends.hardwareTier.toUpperCase()}`,
    `Mesh3D(${activeBackends.faceLandmarker3d}): avg ${detectStats.avgMs.toFixed(1)}ms / p95 ${detectStats.p95Ms.toFixed(1)}ms`
  ];

  if (workerStats.totalRuns > 0) {
    parts.push(
      `Align+Quality(${activeBackends.workerOffscreen ? 'Worker+Offscreen' : 'Main'}): avg ${workerStats.avgMs.toFixed(1)}ms`
    );
  }
  if (embedStats.totalRuns > 0) {
    parts.push(
      `Embed128D(${activeBackends.faceRecognition128d}): avg ${embedStats.avgMs.toFixed(1)}ms / last ${embedStats.lastMs.toFixed(1)}ms`
    );
  }
  parts.push(`Skip(dup=${skippedDuplicateFrames}, busy=${skippedInFlightFrames})`);
  if (mem) {
    const gpuKb =
      typeof mem.numBytesInGPU === 'number'
        ? `, VRAM=${(mem.numBytesInGPU / 1024).toFixed(0)}KB`
        : '';
    parts.push(`Tensors=${mem.numTensors} (${(mem.numBytes / 1024).toFixed(0)}KB${gpuKb})`);
  }

  console.info(parts.join(' | '));
}

export type CameraActivityHint = 'locked' | 'tracking' | 'idle';

export interface AdaptiveCameraLoopOptions {
  video: HTMLVideoElement;
  /** Interval minimum saat wajah sedang dikunci / ekstraksi vektor (default 55 ms ~18 FPS) */
  lockedIntervalMs?: number;
  /** Interval saat wajah terdeteksi namun sedang diposisikan (default 78 ms ~13 FPS) */
  trackingIntervalMs?: number;
  /** Interval hemat daya saat tidak ada wajah di depan kamera > 2.2 detik (default 155 ms ~6.5 FPS) */
  idleIntervalMs?: number;
  /** Callback pemrosesan satu frame. Kembalikan status aktivitas untuk menyesuaikan throttle frame berikutnya */
  onFrame: () => Promise<CameraActivityHint>;
}

export interface AdaptiveCameraLoopHandle {
  stop: () => void;
}

/**
 * Penjadwal frame kamera non-blocking berbasis `requestVideoFrameCallback` (dengan fallback `requestAnimationFrame`):
 * - Melewati frame video duplikat (`mediaTime` belum berubah) sehingga GPU tidak memproses gambar yang sama dua kali.
 * - Menerapkan in-flight frame skipping (tidak pernah menumpuk antrean promise inferensi di main thread).
 * - Menyesuaikan laju inferensi secara adaptif antara mode `locked`, `tracking`, dan `idle`.
 */
export function startAdaptiveCameraLoop(
  options: AdaptiveCameraLoopOptions
): AdaptiveCameraLoopHandle {
  const {
    video,
    lockedIntervalMs = 55,
    trackingIntervalMs = 78,
    idleIntervalMs = 155,
    onFrame
  } = options;

  let active = true;
  let inFlight = false;
  let rafId: number | null = null;
  let rvfcId: number | null = null;
  let lastRunTimestamp = 0;
  let lastProcessedMediaTime = -1;
  let lastFaceSeenAt = performance.now();
  let currentHint: CameraActivityHint = 'tracking';

  const supportsRvfc =
    typeof (video as any).requestVideoFrameCallback === 'function' &&
    typeof (video as any).cancelVideoFrameCallback === 'function';

  const targetInterval = (now: number): number => {
    if (currentHint === 'locked') return lockedIntervalMs;
    if (currentHint === 'tracking') return trackingIntervalMs;
    return now - lastFaceSeenAt > 2200 ? idleIntervalMs : trackingIntervalMs;
  };

  const scheduleNext = () => {
    if (!active) return;
    if (supportsRvfc) {
      rvfcId = (video as any).requestVideoFrameCallback(
        (now: number, metadata: { mediaTime?: number }) => {
          void tick(now, metadata?.mediaTime);
        }
      );
    } else {
      rafId = window.requestAnimationFrame((now) => {
        void tick(now, video.currentTime);
      });
    }
  };

  const tick = async (now: number, mediaTime?: number) => {
    if (!active) return;

    if (inFlight) {
      recordSkippedFrame('inflight');
      scheduleNext();
      return;
    }

    if (now - lastRunTimestamp < targetInterval(now)) {
      scheduleNext();
      return;
    }

    if (
      typeof mediaTime === 'number' &&
      mediaTime > 0 &&
      Math.abs(mediaTime - lastProcessedMediaTime) < 1e-5
    ) {
      recordSkippedFrame('duplicate');
      scheduleNext();
      return;
    }

    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || video.paused) {
      scheduleNext();
      return;
    }

    inFlight = true;
    lastRunTimestamp = now;
    if (typeof mediaTime === 'number') {
      lastProcessedMediaTime = mediaTime;
    }

    try {
      const nextHint = await onFrame();
      currentHint = nextHint;
      if (nextHint !== 'idle') {
        lastFaceSeenAt = performance.now();
      }
    } catch (err) {
      console.warn('[WebML] Frame loop menangkap kesalahan:', err);
    } finally {
      inFlight = false;
      if (active) {
        scheduleNext();
      }
    }
  };

  scheduleNext();

  return {
    stop: () => {
      active = false;
      if (supportsRvfc && rvfcId !== null) {
        try {
          (video as any).cancelVideoFrameCallback(rvfcId);
        } catch {
          // Abaikan
        }
        rvfcId = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
}
