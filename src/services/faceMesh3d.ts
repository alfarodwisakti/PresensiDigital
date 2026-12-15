import type {
  Classifications,
  FaceLandmarker,
  Matrix,
  NormalizedLandmark
} from '@mediapipe/tasks-vision';
import visionWasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import visionWasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import {
  probeHardwareBackends,
  recordEngineBackend
} from './faceWebMlRuntime';

export const FACE_MESH_3D_DESCRIPTOR_LENGTH = 64;

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface HeadPose3D {
  /** Rotasi menoleh kiri/kanan dalam derajat (positif = kanan gambar, negatif = kiri gambar) */
  yawDeg: number;
  /** Rotasi mendongak/menunduk dalam derajat (positif = mendongak, negatif = menunduk) */
  pitchDeg: number;
  /** Kemiringan kepala kiri/kanan dalam derajat */
  rollDeg: number;
}

export interface FaceBlendshapeSummary {
  eyeBlinkLeft: number;
  eyeBlinkRight: number;
  jawOpen: number;
  mouthSmile: number;
}

export interface FaceMesh3dAnalysis {
  pose: HeadPose3D;
  /** Jarak antar-mata 3D sesungguhnya dalam satuan piksel isotropik */
  interOcular3dPx: number;
  /** Rasio kedalaman hidung-ke-pipi dalam ruang kanonik 3D (~0.9 - 1.9 untuk wajah 3D nyata) */
  depthRelief: number;
  /** Validasi bahwa permukaan memiliki relief kedalaman 3D wajah nyata (bukan bidang datar/kolaps) */
  is3dSurfaceValid: boolean;
  /** Ringkasan ekspresi 3D dari 52 ARKit blendshapes (jika tersedia) */
  blendshapes?: FaceBlendshapeSummary;
  /** Matriks transformasi kaku 4x4 dari pipeline geometri 3D MediaPipe (jika tersedia) */
  transformationMatrix?: number[];
}

interface ConnectionEdge {
  start: number;
  end: number;
}

interface CachedConnections {
  tesselation: ConnectionEdge[];
  contours: ConnectionEdge[];
  faceOval: ConnectionEdge[];
  leftIris: ConnectionEdge[];
  rightIris: ConnectionEdge[];
}

/**
 * 12 titik jangkar kraniofasial kaku (tulang tengkorak/hidung/pipi/dahi yang minim pengaruh ekspresi mulut)
 * menghasilkan 12 x 3 = 36 koordinat kanonik 3D (x, y, z).
 */
const RIGID_3D_ANCHOR_INDICES = [
  168, // Glabella / Nasion
  6,   // Pangkal batang hidung atas
  197, // Batang hidung tengah (rhinion)
  4,   // Puncak ujung hidung (pronasale atas)
  1,   // Ujung hidung (pronasale)
  2,   // Dasar septum hidung (subnasale)
  98,  // Sayap cuping hidung kanan (alar kanan)
  327, // Sayap cuping hidung kiri (alar kiri)
  10,  // Dahi atas tengah (trichion-glabella)
  151, // Dahi tengah (ophryon)
  234, // Tulang pipi / lengkung zigomatik luar kanan
  454  // Tulang pipi / lengkung zigomatik luar kiri
] as const;

/**
 * 28 jarak berpasangan 3D invarian antar-titik tulang kraniofasial, dinormalisasi terhadap skala
 * jarak antar-mata 3D (S). Total: 36 + 28 = 64 fitur biometrik 3D Face Mesh.
 */
const RIGID_3D_PAIR_INDICES: ReadonlyArray<readonly [number, number]> = [
  [33, 133],
  [362, 263],
  [133, 362],
  [33, 263],
  [127, 356],
  [234, 454],
  [93, 323],
  [58, 288],
  [172, 397],
  [98, 327],
  [48, 278],
  [10, 168],
  [151, 168],
  [168, 4],
  [168, 2],
  [4, 2],
  [2, 152],
  [168, 152],
  [33, 4],
  [263, 4],
  [133, 4],
  [362, 4],
  [33, 98],
  [263, 327],
  [234, 4],
  [454, 4],
  [172, 152],
  [397, 152]
];

/**
 * Baseline rata-rata kanonik 64D yang diekstrak dari model prototipe `canonical_mesh` resmi MediaPipe.
 */
const CANONICAL_MESH3D_BASELINE: readonly number[] = [
  0.0, -0.04324, -0.2353,
  0.0, 0.09625, -0.30053,
  0.0, 0.22681, -0.36334,
  0.0, 0.60339, -0.50372,
  0.0, 0.70426, -0.46871,
  0.0, 0.81709, -0.22142,
  -0.22303, 0.73673, -0.10355,
  0.22303, 0.73673, -0.10355,
  0.0, -0.844, -0.24996,
  0.0, -0.561, -0.2897,
  -1.21609, 0.15918, 1.03388,
  1.21609, 0.15918, 1.03388,
  0.42139, 0.42139, 0.58913, 1.41087, 2.45723, 2.43219, 2.39349,
  2.13246, 1.8852, 0.44607, 0.51049, 0.80089, 0.52061, 0.70013,
  0.86044, 0.35406, 1.19498, 2.01698, 1.11094, 1.11094, 0.83054,
  0.83054, 0.90717, 0.90717, 2.01008, 2.01008, 1.32157, 1.32157
];

let sharedLandmarkerPromise: Promise<FaceLandmarker> | null = null;
let activeLandmarkerDelegate: 'GPU' | 'CPU' | null = null;
let cpuFallbackPromise: Promise<FaceLandmarker> | null = null;
let cachedConnections: CachedConnections | null = null;

// Buffer proyeksi terpakai-ulang untuk overlay 2D/3D (mencegah alokasi Float32Array di tiap frame render)
let pooledProjectedX = new Float32Array(478);
let pooledProjectedY = new Float32Array(478);
let pooledProjectedDepth = new Float32Array(478);

function cacheStaticConnections(FaceLandmarkerClass: typeof FaceLandmarker): void {
  if (cachedConnections) return;
  cachedConnections = {
    tesselation: FaceLandmarkerClass.FACE_LANDMARKS_TESSELATION ?? [],
    contours: FaceLandmarkerClass.FACE_LANDMARKS_CONTOURS ?? [],
    faceOval: FaceLandmarkerClass.FACE_LANDMARKS_FACE_OVAL ?? [],
    leftIris: FaceLandmarkerClass.FACE_LANDMARKS_LEFT_IRIS ?? [],
    rightIris: FaceLandmarkerClass.FACE_LANDMARKS_RIGHT_IRIS ?? []
  };
}

function getCommonLandmarkerOptions() {
  return {
    runningMode: 'VIDEO' as const,
    numFaces: 2,
    minFaceDetectionConfidence: 0.24,
    minFacePresenceConfidence: 0.24,
    minTrackingConfidence: 0.24,
    outputFacialTransformationMatrixes: false,
    outputFaceBlendshapes: true
  };
}

/**
 * Memuat instance bersama MediaPipe FaceLandmarker 3D (478 landmark 3D + blendshapes)
 * dengan negosiasi akselerasi GPU (WebGL2 shader delegate) -> fallback otomatis WASM SIMD CPU.
 */
export function loadFaceMesh3dLandmarker(): Promise<FaceLandmarker> {
  if (!sharedLandmarkerPromise) {
    sharedLandmarkerPromise = (async () => {
      const t0 = performance.now();
      const [capabilities, vision] = await Promise.all([
        probeHardwareBackends(),
        import('@mediapipe/tasks-vision')
      ]);

      cacheStaticConnections(vision.FaceLandmarker);
      const wasmFiles = {
        wasmLoaderPath: visionWasmLoaderPath,
        wasmBinaryPath: visionWasmBinaryPath
      };
      const modelAssetPath = `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task`;
      const commonOptions = getCommonLandmarkerOptions();

      let landmarker: FaceLandmarker;
      let activeDelegateLabel: string;

      if (capabilities.webgpuAvailable || capabilities.webgl2Available) {
        try {
          landmarker = await vision.FaceLandmarker.createFromOptions(wasmFiles, {
            ...commonOptions,
            baseOptions: { modelAssetPath, delegate: 'GPU' }
          });
          activeLandmarkerDelegate = 'GPU';
          activeDelegateLabel = capabilities.webgl2Available
            ? 'WebGL2-GPU'
            : 'WebGL-GPU';
        } catch (gpuError) {
          console.warn(
            '[WebML] Delegate GPU untuk 3D Face Mesh gagal diinisialisasi, beralih ke WASM.',
            gpuError
          );
          landmarker = await vision.FaceLandmarker.createFromOptions(wasmFiles, {
            ...commonOptions,
            baseOptions: { modelAssetPath, delegate: 'CPU' }
          });
          activeLandmarkerDelegate = 'CPU';
          activeDelegateLabel = capabilities.wasmSimdAvailable ? 'WASM-SIMD' : 'WASM';
        }
      } else {
        landmarker = await vision.FaceLandmarker.createFromOptions(wasmFiles, {
          ...commonOptions,
          baseOptions: { modelAssetPath, delegate: 'CPU' }
        });
        activeLandmarkerDelegate = 'CPU';
        activeDelegateLabel = capabilities.wasmSimdAvailable ? 'WASM-SIMD' : 'WASM';
      }

      recordEngineBackend('faceLandmarker3d', activeDelegateLabel, performance.now() - t0);
      return landmarker;
    })().catch((error: unknown) => {
      sharedLandmarkerPromise = null;
      activeLandmarkerDelegate = null;
      throw error;
    });
  }
  return sharedLandmarkerPromise;
}

export function isFaceMesh3dUsingGpuDelegate(): boolean {
  return activeLandmarkerDelegate === 'GPU';
}

/**
 * Fallback runtime otomatis GPU -> CPU (WASM-SIMD) bila driver WebGL2 laptop
 * gagal mengeksekusi detectForVideo secara normal.
 */
export function fallbackFaceMesh3dToCpu(): Promise<FaceLandmarker> {
  if (activeLandmarkerDelegate === 'CPU' && sharedLandmarkerPromise) {
    return sharedLandmarkerPromise;
  }
  if (!cpuFallbackPromise) {
    cpuFallbackPromise = (async () => {
      const t0 = performance.now();
      const [capabilities, vision] = await Promise.all([
        probeHardwareBackends(),
        import('@mediapipe/tasks-vision')
      ]);
      cacheStaticConnections(vision.FaceLandmarker);
      const wasmFiles = {
        wasmLoaderPath: visionWasmLoaderPath,
        wasmBinaryPath: visionWasmBinaryPath
      };
      const modelAssetPath = `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task`;
      const landmarker = await vision.FaceLandmarker.createFromOptions(wasmFiles, {
        ...getCommonLandmarkerOptions(),
        baseOptions: { modelAssetPath, delegate: 'CPU' }
      });
      activeLandmarkerDelegate = 'CPU';
      sharedLandmarkerPromise = Promise.resolve(landmarker);
      const label = capabilities.wasmSimdAvailable ? 'WASM-SIMD (Fallback)' : 'WASM (Fallback)';
      recordEngineBackend('faceLandmarker3d', label, performance.now() - t0);
      return landmarker;
    })().catch((err) => {
      cpuFallbackPromise = null;
      throw err;
    });
  }
  return cpuFallbackPromise;
}

function sub3(a: Point3D, b: Point3D): Point3D {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function scale3(a: Point3D, scalar: number): Point3D {
  return { x: a.x * scalar, y: a.y * scalar, z: a.z * scalar };
}

function dot3(a: Point3D, b: Point3D): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross3(a: Point3D, b: Point3D): Point3D {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}

function norm3(a: Point3D): number {
  return Math.hypot(a.x, a.y, a.z);
}

function average3(points: readonly Point3D[]): Point3D {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const pt of points) {
    sx += pt.x;
    sy += pt.y;
    sz += pt.z;
  }
  const n = points.length || 1;
  return { x: sx / n, y: sy / n, z: sz / n };
}

function toMetricImagePoints(
  normalizedLandmarks: readonly NormalizedLandmark[],
  frameWidth: number,
  frameHeight: number
): Point3D[] {
  return normalizedLandmarks.map((pt) => ({
    x: pt.x * frameWidth,
    y: pt.y * frameHeight,
    z: pt.z * frameWidth
  }));
}

interface CranialFrame3D {
  origin: Point3D;
  ex: Point3D;
  ey: Point3D;
  ez: Point3D;
  scale: number;
}

function buildCranialFrame3d(points: readonly Point3D[]): CranialFrame3D | null {
  if (points.length < 468) return null;

  const rightEye = average3([points[33], points[133]]);
  const leftEye = average3([points[263], points[362]]);
  const origin = average3([points[33], points[133], points[362], points[263], points[168]]);

  const vx = sub3(leftEye, rightEye);
  const scale = norm3(vx);
  if (!Number.isFinite(scale) || scale < 1e-3) return null;
  const ex = scale3(vx, 1 / scale);

  const upperMidface = average3([points[10], points[151], points[168]]);
  const lowerMidface = average3([points[2], points[164], points[197]]);
  const vyRaw = sub3(lowerMidface, upperMidface);
  const vyOrtho = sub3(vyRaw, scale3(ex, dot3(vyRaw, ex)));
  const vyNorm = norm3(vyOrtho);
  if (!Number.isFinite(vyNorm) || vyNorm < 1e-3) return null;
  const ey = scale3(vyOrtho, 1 / vyNorm);

  const ez = cross3(ex, ey);
  return { origin, ex, ey, ez, scale };
}

export function summarizeBlendshapes(
  blendshapeClassification?: Classifications
): FaceBlendshapeSummary | undefined {
  if (!blendshapeClassification?.categories?.length) return undefined;
  const scores = new Map<string, number>();
  for (const cat of blendshapeClassification.categories) {
    scores.set(cat.categoryName, cat.score);
  }
  const smileLeft = scores.get('mouthSmileLeft') ?? 0;
  const smileRight = scores.get('mouthSmileRight') ?? 0;
  return {
    eyeBlinkLeft: scores.get('eyeBlinkLeft') ?? 0,
    eyeBlinkRight: scores.get('eyeBlinkRight') ?? 0,
    jawOpen: scores.get('jawOpen') ?? 0,
    mouthSmile: (smileLeft + smileRight) / 2
  };
}

/**
 * Menganalisis geometri 3D penuh dari 478 landmark wajah: sudut rotasi 3D kepala (Yaw, Pitch, Roll),
 * jarak antar-mata 3D sesungguhnya, relief kedalaman Z permukaan 3D, serta blendshape.
 */
export function analyzeFaceMesh3d(
  normalizedLandmarks: readonly NormalizedLandmark[],
  frameWidth: number,
  frameHeight: number,
  blendshapeClassification?: Classifications,
  transformationMatrix?: Matrix
): FaceMesh3dAnalysis | undefined {
  if (normalizedLandmarks.length < 468 || frameWidth <= 0 || frameHeight <= 0) {
    return undefined;
  }

  const metricPoints = toMetricImagePoints(normalizedLandmarks, frameWidth, frameHeight);
  const frame = buildCranialFrame3d(metricPoints);
  if (!frame) return undefined;

  const { origin, ex, ey, ez, scale } = frame;
  const radToDeg = 180 / Math.PI;

  const clampedEzX = Math.max(-1, Math.min(1, ez.x));
  const yawDeg = Math.asin(clampedEzX) * radToDeg;
  const pitchDeg = Math.atan2(-ez.y, Math.max(1e-5, ez.z)) * radToDeg;
  const rollDeg = Math.atan2(ex.y, Math.max(1e-5, ex.x)) * radToDeg;

  const projectZ = (pt: Point3D) => dot3(sub3(pt, origin), ez) / scale;
  const noseTipZ = Math.min(projectZ(metricPoints[1]), projectZ(metricPoints[4]));
  const cheekMeanZ = (projectZ(metricPoints[234]) + projectZ(metricPoints[454])) / 2;
  const eyeOuterMeanZ = (projectZ(metricPoints[33]) + projectZ(metricPoints[263])) / 2;

  const depthRelief = cheekMeanZ - noseTipZ;
  const noseToEyeRelief = eyeOuterMeanZ - noseTipZ;
  const is3dSurfaceValid =
    Number.isFinite(depthRelief) &&
    depthRelief >= 0.28 &&
    depthRelief <= 3.25 &&
    noseToEyeRelief >= 0.09 &&
    dot3(ey, { x: 0, y: 1, z: 0 }) > 0.22;

  return {
    pose: {
      yawDeg: Number(yawDeg.toFixed(1)),
      pitchDeg: Number(pitchDeg.toFixed(1)),
      rollDeg: Number(rollDeg.toFixed(1))
    },
    interOcular3dPx: scale,
    depthRelief: Number(depthRelief.toFixed(3)),
    is3dSurfaceValid,
    blendshapes: summarizeBlendshapes(blendshapeClassification),
    transformationMatrix: transformationMatrix?.data ? [...transformationMatrix.data] : undefined
  };
}

/**
 * Mengekstrak vektor biometrik 64-dimensi berbasis Geometri 3D Face Mesh Kanonik (invarian terhadap
 * translasi, skala jarak kamera, serta rotasi 3D kepala Yaw/Pitch/Roll).
 * Aman dipanggil baik di Main Thread maupun di dalam Web Worker.
 */
export function computeFaceMesh3dDescriptor(
  normalizedLandmarks: ReadonlyArray<{ x: number; y: number; z: number }>,
  frameWidth: number,
  frameHeight: number,
  blendshapes?: FaceBlendshapeSummary
): number[] {
  if (normalizedLandmarks.length < 468 || frameWidth <= 0 || frameHeight <= 0) {
    throw new Error('Titik 3D Face Mesh belum lengkap (minimal 468 titik diperlukan).');
  }

  const points: Point3D[] = normalizedLandmarks.map((pt) => ({
    x: pt.x * frameWidth,
    y: pt.y * frameHeight,
    z: pt.z * frameWidth
  }));
  const frame = buildCranialFrame3d(points);
  if (!frame) {
    throw new Error('Basis koordinat 3D wajah tidak dapat dibentuk dari frame ini.');
  }

  const { origin, ex, ey, ez, scale } = frame;

  const jawOpenOffset = (blendshapes?.jawOpen ?? 0) * 0.18 * scale;
  if (jawOpenOffset > 0) {
    points[152] = sub3(points[152], scale3(ey, jawOpenOffset));
  }

  const rawFeatures: number[] = [];
  for (const idx of RIGID_3D_ANCHOR_INDICES) {
    const rel = sub3(points[idx], origin);
    rawFeatures.push(
      dot3(rel, ex) / scale,
      dot3(rel, ey) / scale,
      dot3(rel, ez) / scale
    );
  }

  for (const [idxA, idxB] of RIGID_3D_PAIR_INDICES) {
    rawFeatures.push(norm3(sub3(points[idxA], points[idxB])) / scale);
  }

  if (rawFeatures.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH) {
    throw new Error('Dimensi fitur 3D Face Mesh tidak valid.');
  }

  const weightedDeviations = rawFeatures.map((val, index) => {
    const delta = val - CANONICAL_MESH3D_BASELINE[index];
    const isPureZCoord = index < 36 && index % 3 === 2;
    const weight = isPureZCoord ? 3.2 : index < 36 ? 5.5 : 4.6;
    return Math.tanh((delta * weight) / 2.2);
  });

  const l2Norm = Math.hypot(...weightedDeviations);
  if (!Number.isFinite(l2Norm) || l2Norm < 1e-6) {
    throw new Error('Vektor geometri 3D Face Mesh tidak valid.');
  }

  return weightedDeviations.map((v) => Number((v / l2Norm).toFixed(6)));
}

export function faceMesh3dDistance(left: readonly number[], right: readonly number[]): number {
  if (
    left.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH ||
    right.length !== FACE_MESH_3D_DESCRIPTOR_LENGTH
  ) {
    return Infinity;
  }
  let sumSq = 0;
  for (let i = 0; i < FACE_MESH_3D_DESCRIPTOR_LENGTH; i += 1) {
    const diff = left[i] - right[i];
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
}

export function averageFaceMesh3dDescriptors(samples: readonly number[][]): number[] {
  const valid = samples.filter(
    (s) =>
      Array.isArray(s) &&
      s.length === FACE_MESH_3D_DESCRIPTOR_LENGTH &&
      s.every((v) => Number.isFinite(v))
  );
  if (valid.length === 0) {
    throw new Error('Sampel 3D Face Mesh tidak tersedia.');
  }

  let inliers = valid;
  if (valid.length >= 4) {
    const meanDists = valid.map((sample, i) => {
      let total = 0;
      for (let j = 0; j < valid.length; j += 1) {
        if (i !== j) total += faceMesh3dDistance(sample, valid[j]);
      }
      return total / (valid.length - 1);
    });
    const sorted = [...meanDists].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const cutoff = Math.max(median * 1.5, 0.36);
    const filtered = valid.filter((_, i) => meanDists[i] <= cutoff);
    if (filtered.length >= 3) inliers = filtered;
  }

  const summed = new Array<number>(FACE_MESH_3D_DESCRIPTOR_LENGTH).fill(0);
  for (const sample of inliers) {
    for (let i = 0; i < FACE_MESH_3D_DESCRIPTOR_LENGTH; i += 1) {
      summed[i] += sample[i];
    }
  }

  const norm = Math.hypot(...summed);
  if (!Number.isFinite(norm) || norm < 1e-6) {
    throw new Error('Rata-rata vektor 3D Face Mesh tidak valid.');
  }

  return summed.map((v) => Number((v / norm).toFixed(6)));
}

export interface RenderFaceMesh3dOptions {
  mirrored?: boolean;
  aligned?: boolean;
  showPoseAxes?: boolean;
  analysis?: FaceMesh3dAnalysis;
  fallbackBox?: { x: number; y: number; width: number; height: number } | null;
}

/**
 * Merender jaring 3D Face Mesh (478 titik tesselation, kontur anatomis, iris mata, & gradasi kedalaman Z)
 * tepat di atas elemen `<video class="object-cover">` tanpa alokasi array baru per frame.
 */
export function renderFaceMesh3dOverlay(
  canvas: HTMLCanvasElement | null,
  video: HTMLVideoElement | null,
  normalizedLandmarks: readonly NormalizedLandmark[] | null | undefined,
  options: RenderFaceMesh3dOptions = {}
): void {
  if (!canvas || !video) return;

  const cssWidth = canvas.clientWidth || video.clientWidth;
  const cssHeight = canvas.clientHeight || video.clientHeight;
  if (cssWidth <= 0 || cssHeight <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.round(cssWidth * dpr);
  const targetHeight = Math.round(cssHeight * dpr);
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (vw <= 0 || vh <= 0) return;

  if (!normalizedLandmarks || normalizedLandmarks.length < 468) {
    const fb = options.fallbackBox;
    if (!fb || fb.width <= 0 || fb.height <= 0) return;
    const coverScale = Math.max(cssWidth / vw, cssHeight / vh);
    const drawnW = vw * coverScale;
    const drawnH = vh * coverScale;
    const offsetX = (cssWidth - drawnW) / 2;
    const offsetY = (cssHeight - drawnH) / 2;
    const mirrored = Boolean(options.mirrored);
    const aligned = Boolean(options.aligned);
    const rawLeft = offsetX + (fb.x / vw) * drawnW;
    const rawRight = offsetX + ((fb.x + fb.width) / vw) * drawnW;
    const boxLeft = mirrored ? cssWidth - rawRight : rawLeft;
    const boxW = Math.abs(rawRight - rawLeft);
    const boxTop = offsetY + (fb.y / vh) * drawnH;
    const boxH = (fb.height / vh) * drawnH;
    const corner = Math.max(14, Math.min(28, Math.min(boxW, boxH) * 0.22));
    ctx.strokeStyle = aligned ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(boxLeft, boxTop + corner);
    ctx.lineTo(boxLeft, boxTop);
    ctx.lineTo(boxLeft + corner, boxTop);
    ctx.moveTo(boxLeft + boxW - corner, boxTop);
    ctx.lineTo(boxLeft + boxW, boxTop);
    ctx.lineTo(boxLeft + boxW, boxTop + corner);
    ctx.moveTo(boxLeft + boxW, boxTop + boxH - corner);
    ctx.lineTo(boxLeft + boxW, boxTop + boxH);
    ctx.lineTo(boxLeft + boxW - corner, boxTop + boxH);
    ctx.moveTo(boxLeft + corner, boxTop + boxH);
    ctx.lineTo(boxLeft, boxTop + boxH);
    ctx.lineTo(boxLeft, boxTop + boxH - corner);
    ctx.stroke();
    return;
  }

  const coverScale = Math.max(cssWidth / vw, cssHeight / vh);
  const drawnW = vw * coverScale;
  const drawnH = vh * coverScale;
  const offsetX = (cssWidth - drawnW) / 2;
  const offsetY = (cssHeight - drawnH) / 2;
  const mirrored = Boolean(options.mirrored);
  const aligned = Boolean(options.aligned);

  const mapX = (nx: number) => {
    const rawX = offsetX + nx * drawnW;
    return mirrored ? cssWidth - rawX : rawX;
  };
  const mapY = (ny: number) => offsetY + ny * drawnH;

  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < 468; i += 1) {
    const z = normalizedLandmarks[i].z;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zSpan = Math.max(1e-4, maxZ - minZ);
  const depthFactor = (z: number) => 1 - Math.max(0, Math.min(1, (z - minZ) / zSpan));

  const landmarkCount = normalizedLandmarks.length;
  if (pooledProjectedX.length < landmarkCount) {
    pooledProjectedX = new Float32Array(landmarkCount);
    pooledProjectedY = new Float32Array(landmarkCount);
    pooledProjectedDepth = new Float32Array(landmarkCount);
  }
  for (let i = 0; i < landmarkCount; i += 1) {
    pooledProjectedX[i] = mapX(normalizedLandmarks[i].x);
    pooledProjectedY[i] = mapY(normalizedLandmarks[i].y);
    pooledProjectedDepth[i] = depthFactor(normalizedLandmarks[i].z);
  }

  const tesselation = cachedConnections?.tesselation ?? [];
  if (tesselation.length > 0) {
    const bands = aligned
      ? [
          { min: 0.0, max: 0.38, stroke: 'rgba(16, 185, 129, 0.16)', width: 0.55 },
          { min: 0.38, max: 0.68, stroke: 'rgba(52, 211, 153, 0.30)', width: 0.75 },
          { min: 0.68, max: 1.01, stroke: 'rgba(110, 231, 183, 0.52)', width: 0.95 }
        ]
      : [
          { min: 0.0, max: 0.38, stroke: 'rgba(56, 189, 248, 0.15)', width: 0.55 },
          { min: 0.38, max: 0.68, stroke: 'rgba(34, 211, 238, 0.28)', width: 0.75 },
          { min: 0.68, max: 1.01, stroke: 'rgba(103, 232, 249, 0.48)', width: 0.95 }
        ];

    for (const band of bands) {
      ctx.beginPath();
      for (let i = 0; i < tesselation.length; i += 1) {
        const edge = tesselation[i];
        if (edge.start >= landmarkCount || edge.end >= landmarkCount) continue;
        const meanDepth = (pooledProjectedDepth[edge.start] + pooledProjectedDepth[edge.end]) * 0.5;
        if (meanDepth >= band.min && meanDepth < band.max) {
          ctx.moveTo(pooledProjectedX[edge.start], pooledProjectedY[edge.start]);
          ctx.lineTo(pooledProjectedX[edge.end], pooledProjectedY[edge.end]);
        }
      }
      ctx.strokeStyle = band.stroke;
      ctx.lineWidth = band.width;
      ctx.stroke();
    }
  }

  const drawEdgeGroup = (edges: readonly ConnectionEdge[], stroke: string, lineWidth: number) => {
    if (!edges.length) return;
    ctx.beginPath();
    for (let i = 0; i < edges.length; i += 1) {
      const { start, end } = edges[i];
      if (start >= landmarkCount || end >= landmarkCount) continue;
      ctx.moveTo(pooledProjectedX[start], pooledProjectedY[start]);
      ctx.lineTo(pooledProjectedX[end], pooledProjectedY[end]);
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  drawEdgeGroup(
    cachedConnections?.faceOval ?? [],
    aligned ? 'rgba(52, 211, 153, 0.72)' : 'rgba(56, 189, 248, 0.68)',
    1.35
  );
  drawEdgeGroup(
    cachedConnections?.contours ?? [],
    aligned ? 'rgba(167, 243, 208, 0.78)' : 'rgba(165, 243, 252, 0.74)',
    1.1
  );
  drawEdgeGroup(
    cachedConnections?.leftIris ?? [],
    aligned ? 'rgba(110, 231, 183, 0.92)' : 'rgba(34, 211, 238, 0.92)',
    1.3
  );
  drawEdgeGroup(
    cachedConnections?.rightIris ?? [],
    aligned ? 'rgba(110, 231, 183, 0.92)' : 'rgba(34, 211, 238, 0.92)',
    1.3
  );

  const keyNodes = [1, 4, 10, 33, 98, 133, 152, 168, 234, 263, 327, 362, 454];
  ctx.fillStyle = aligned ? 'rgba(167, 243, 208, 0.95)' : 'rgba(165, 243, 252, 0.95)';
  for (const idx of keyNodes) {
    if (idx >= landmarkCount) continue;
    const radius = 1.4 + pooledProjectedDepth[idx] * 1.3;
    ctx.beginPath();
    ctx.arc(pooledProjectedX[idx], pooledProjectedY[idx], radius, 0, Math.PI * 2);
    ctx.fill();
  }

  if (options.showPoseAxes !== false && options.analysis) {
    const noseX = pooledProjectedX[4];
    const noseY = pooledProjectedY[4];
    const yawRad = (options.analysis.pose.yawDeg * Math.PI) / 180;
    const pitchRad = (options.analysis.pose.pitchDeg * Math.PI) / 180;
    const axisLen = Math.max(18, Math.min(36, drawnW * 0.045));
    // ez mengarah ke belakang kepala, sehingga normal depan wajah di citra mentah adalah -sin(yawRad)
    // dan pada tampilan cermin (mirrored) adalah +sin(yawRad)
    const dirX = (mirrored ? 1 : -1) * Math.sin(yawRad) * axisLen;
    const dirY = Math.sin(pitchRad) * axisLen;

    ctx.beginPath();
    ctx.moveTo(noseX, noseY);
    ctx.lineTo(noseX + dirX, noseY + dirY);
    ctx.strokeStyle = aligned ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(noseX + dirX, noseY + dirY, 3, 0, Math.PI * 2);
    ctx.fillStyle = aligned ? '#6ee7b7' : '#7dd3fc';
    ctx.fill();
  }
}

export function clearFaceMesh3dOverlay(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}
