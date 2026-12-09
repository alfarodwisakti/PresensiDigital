/// <reference lib="webworker" />

/**
 * Dedicated WebML Pre-processing & 3D Craniofacial Geometry Worker.
 * Menjalankan operasi berat di luar Main Thread UI menggunakan OffscreenCanvas:
 * 1. Alignment perspektif 3D chip wajah 150x150 dari ImageBitmap ROI (zero-copy transfer) + bitmap.close().
 * 2. Evaluasi kualitas pencahayaan, kontras, dan ketajaman konvolusi Laplacian 2D.
 * 3. Ekstraksi deskriptor geometri kraniofasial 3D Face Mesh 64D (478 titik).
 * 4. Pengemasan buffer RGB Int32Array (transferable ArrayBuffer) siap masuk ke tensor GPU ResNet-34.
 */

export interface WorkerKeypoints {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  mouth: { x: number; y: number };
}

export interface WorkerProcessRequest {
  type: 'PROCESS_ALIGNED_FACE';
  id: number;
  roiBitmap: ImageBitmap;
  roiX: number;
  roiY: number;
  roiW: number;
  roiH: number;
  videoWidth: number;
  videoHeight: number;
  faceBox: { x: number; y: number; width: number; height: number };
  keypoints?: WorkerKeypoints;
  pose?: { yawDeg: number; pitchDeg: number; rollDeg: number };
  jawOpen?: number;
  normalizedLandmarks?: ReadonlyArray<{ x: number; y: number; z: number }>;
}

export interface WorkerReleaseRequest {
  type: 'RELEASE_BUFFERS';
}

export type WorkerIncomingMessage = WorkerProcessRequest | WorkerReleaseRequest;

export interface WorkerProcessResponse {
  id: number;
  ok: boolean;
  status?: string;
  chipSize: number;
  rgbBuffer?: ArrayBuffer;
  mesh3d?: number[];
  error?: string;
}

const DLIB_CHIP_SIZE = 150;
const DLIB_REL_X = 0.5;
const DLIB_REL_Y = 0.43;
const DLIB_REL_SCALE = 0.43;

const RIGID_3D_ANCHOR_INDICES = [
  168, 6, 197, 4, 1, 2, 98, 327, 10, 151, 234, 454
] as const;

const RIGID_3D_PAIR_INDICES: ReadonlyArray<readonly [number, number]> = [
  [33, 133], [362, 263], [133, 362], [33, 263], [127, 356], [234, 454],
  [93, 323], [58, 288], [172, 397], [98, 327], [48, 278], [10, 168],
  [151, 168], [168, 4], [168, 2], [4, 2], [2, 152], [168, 152],
  [33, 4], [263, 4], [133, 4], [362, 4], [33, 98], [263, 327],
  [234, 4], [454, 4], [172, 152], [397, 152]
];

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

let offscreenChip: OffscreenCanvas | null = null;
let offscreenCtx: OffscreenCanvasRenderingContext2D | null = null;
let pooledLuminanceBuffer: Float32Array | null = null;

function getChipContext(): OffscreenCanvasRenderingContext2D {
  if (!offscreenChip) {
    offscreenChip = new OffscreenCanvas(DLIB_CHIP_SIZE, DLIB_CHIP_SIZE);
    offscreenCtx = offscreenChip.getContext('2d', { willReadFrequently: true });
  }
  if (!offscreenCtx) {
    throw new Error('OffscreenCanvas 2D context tidak tersedia di Web Worker.');
  }
  return offscreenCtx;
}

function drawAlignedChipFromRoi(req: WorkerProcessRequest): Uint8ClampedArray {
  const ctx = getChipContext();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, DLIB_CHIP_SIZE, DLIB_CHIP_SIZE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const { roiBitmap, roiX, roiY, roiW, roiH, keypoints, pose, faceBox } = req;

  if (keypoints) {
    const localLeft = { x: keypoints.leftEye.x - roiX, y: keypoints.leftEye.y - roiY };
    const localRight = { x: keypoints.rightEye.x - roiX, y: keypoints.rightEye.y - roiY };
    const [leftEye, rightEye] =
      localLeft.x <= localRight.x ? [localLeft, localRight] : [localRight, localLeft];
    const mouth = { x: keypoints.mouth.x - roiX, y: keypoints.mouth.y - roiY };

    const deltaX = rightEye.x - leftEye.x;
    const deltaY = rightEye.y - leftEye.y;
    const eyeDist2d = Math.hypot(deltaX, deltaY);
    const leftToMouth = Math.hypot(mouth.x - leftEye.x, mouth.y - leftEye.y);
    const rightToMouth = Math.hypot(mouth.x - rightEye.x, mouth.y - rightEye.y);
    const eyeToMouthDist = (leftToMouth + rightToMouth) / 2;

    if (eyeDist2d > 8 && eyeToMouthDist > 10) {
      const angle = Math.atan2(deltaY, deltaX);
      const yawRad = ((pose?.yawDeg ?? 0) * Math.PI) / 180;
      const pitchRad = ((pose?.pitchDeg ?? 0) * Math.PI) / 180;
      const unforeshortenX = Math.min(1.1, 1 / Math.max(0.88, Math.cos(yawRad)));
      const unforeshortenY = Math.min(1.1, 1 / Math.max(0.88, Math.cos(pitchRad)));

      const trueEyeToMouth = eyeToMouthDist * unforeshortenY;
      const baseScale = (DLIB_CHIP_SIZE * DLIB_REL_SCALE) / trueEyeToMouth;
      const sx = baseScale * unforeshortenX;
      const sy = baseScale * unforeshortenY;

      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const a = sx * cosine;
      const b = -sy * sine;
      const c = sx * sine;
      const d = sy * cosine;
      const refX = (leftEye.x + rightEye.x + mouth.x) / 3;
      const refY = (leftEye.y + rightEye.y + mouth.y) / 3;
      const e = DLIB_CHIP_SIZE * DLIB_REL_X - a * refX - c * refY;
      const f = DLIB_CHIP_SIZE * DLIB_REL_Y - b * refX - d * refY;

      ctx.setTransform(a, b, c, d, e, f);
      ctx.drawImage(roiBitmap, 0, 0, roiW, roiH);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return ctx.getImageData(0, 0, DLIB_CHIP_SIZE, DLIB_CHIP_SIZE).data;
    }
  }

  const localBoxX = faceBox.x - roiX;
  const localBoxY = faceBox.y - roiY;
  const size = Math.max(faceBox.width, faceBox.height) * 1.18;
  const sourceSize = Math.min(size, roiW, roiH);
  const sourceX = Math.max(
    0,
    Math.min(localBoxX + faceBox.width / 2 - sourceSize / 2, roiW - sourceSize)
  );
  const sourceY = Math.max(
    0,
    Math.min(localBoxY + faceBox.height * 0.53 - sourceSize / 2, roiH - sourceSize)
  );
  ctx.drawImage(
    roiBitmap,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    DLIB_CHIP_SIZE,
    DLIB_CHIP_SIZE
  );
  return ctx.getImageData(0, 0, DLIB_CHIP_SIZE, DLIB_CHIP_SIZE).data;
}

function assessChipQualityFromRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): { ok: boolean; status?: string } {
  const x0 = Math.floor(width * 0.16);
  const y0 = Math.floor(height * 0.14);
  const roiW = Math.floor(width * 0.68);
  const roiH = Math.floor(height * 0.74);
  if (roiW < 16 || roiH < 16) return { ok: true };

  const pixelCount = roiW * roiH;
  if (!pooledLuminanceBuffer || pooledLuminanceBuffer.length < pixelCount) {
    pooledLuminanceBuffer = new Float32Array(pixelCount);
  }
  const lum = pooledLuminanceBuffer;
  let sum = 0;
  let cursor = 0;

  for (let row = 0; row < roiH; row += 1) {
    const srcRowStart = ((y0 + row) * width + x0) * 4;
    for (let col = 0; col < roiW; col += 1) {
      const offset = srcRowStart + col * 4;
      const y = 0.299 * rgba[offset] + 0.587 * rgba[offset + 1] + 0.114 * rgba[offset + 2];
      lum[cursor] = y;
      sum += y;
      cursor += 1;
    }
  }

  const meanY = sum / pixelCount;
  if (meanY < 42) {
    return {
      ok: false,
      status: 'Pencahayaan wajah terlalu gelap. Hadapkan wajah ke arah cahaya.'
    };
  }
  if (meanY > 235) {
    return {
      ok: false,
      status: 'Cahaya pada wajah terlalu silau. Kurangi cahaya berlebih.'
    };
  }

  let varianceSum = 0;
  for (let i = 0; i < pixelCount; i += 1) {
    const diff = lum[i] - meanY;
    varianceSum += diff * diff;
  }
  const stdY = Math.sqrt(varianceSum / pixelCount);
  if (stdY < 14) {
    return {
      ok: false,
      status: 'Wajah kurang terlihat jelas. Pastikan kamera bersih dan pencahayaan cukup.'
    };
  }

  let laplacianAbsSum = 0;
  let innerCount = 0;
  for (let row = 1; row < roiH - 1; row += 1) {
    const rowOffset = row * roiW;
    for (let col = 1; col < roiW - 1; col += 1) {
      const idx = rowOffset + col;
      const lap = 4 * lum[idx] - lum[idx - 1] - lum[idx + 1] - lum[idx - roiW] - lum[idx + roiW];
      laplacianAbsSum += Math.abs(lap);
      innerCount += 1;
    }
  }
  const meanAbsLaplacian = innerCount > 0 ? laplacianAbsSum / innerCount : 10;
  if (meanAbsLaplacian < 1.1) {
    return { ok: false, status: 'Gambar wajah buram. Tahan posisi wajah agar kamera fokus.' };
  }

  return { ok: true };
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function computeWorkerMesh3dDescriptor(
  normalizedLandmarks: ReadonlyArray<{ x: number; y: number; z: number }>,
  frameWidth: number,
  frameHeight: number,
  jawOpen: number = 0
): number[] | undefined {
  if (normalizedLandmarks.length < 468 || frameWidth <= 0 || frameHeight <= 0) {
    return undefined;
  }

  const points: Vec3[] = normalizedLandmarks.map((pt) => ({
    x: pt.x * frameWidth,
    y: pt.y * frameHeight,
    z: pt.z * frameWidth
  }));

  const avg = (indices: readonly number[]): Vec3 => {
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (const idx of indices) {
      sx += points[idx].x;
      sy += points[idx].y;
      sz += points[idx].z;
    }
    return { x: sx / indices.length, y: sy / indices.length, z: sz / indices.length };
  };

  const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const mul = (a: Vec3, s: number): Vec3 => ({ x: a.x * s, y: a.y * s, z: a.z * s });
  const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
  const norm = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);

  const rightEye = avg([33, 133]);
  const leftEye = avg([263, 362]);
  const origin = avg([33, 133, 362, 263, 168]);

  const vx = sub(leftEye, rightEye);
  const scale = norm(vx);
  if (!Number.isFinite(scale) || scale < 1e-3) return undefined;
  const ex = mul(vx, 1 / scale);

  const upperMid = avg([10, 151, 168]);
  const lowerMid = avg([2, 164, 197]);
  const vyRaw = sub(lowerMid, upperMid);
  const vyOrtho = sub(vyRaw, mul(ex, dot(vyRaw, ex)));
  const vyNorm = norm(vyOrtho);
  if (!Number.isFinite(vyNorm) || vyNorm < 1e-3) return undefined;
  const ey = mul(vyOrtho, 1 / vyNorm);

  const ez: Vec3 = {
    x: ex.y * ey.z - ex.z * ey.y,
    y: ex.z * ey.x - ex.x * ey.z,
    z: ex.x * ey.y - ex.y * ey.x
  };

  const jawOffset = jawOpen * 0.18 * scale;
  if (jawOffset > 0) {
    points[152] = sub(points[152], mul(ey, jawOffset));
  }

  const raw: number[] = [];
  for (const idx of RIGID_3D_ANCHOR_INDICES) {
    const rel = sub(points[idx], origin);
    raw.push(dot(rel, ex) / scale, dot(rel, ey) / scale, dot(rel, ez) / scale);
  }
  for (const [a, b] of RIGID_3D_PAIR_INDICES) {
    raw.push(norm(sub(points[a], points[b])) / scale);
  }
  if (raw.length !== 64) return undefined;

  const weighted = raw.map((val, index) => {
    const delta = val - CANONICAL_MESH3D_BASELINE[index];
    const isPureZ = index < 36 && index % 3 === 2;
    const weight = isPureZ ? 3.2 : index < 36 ? 5.5 : 4.6;
    return Math.tanh((delta * weight) / 2.2);
  });

  const l2 = Math.hypot(...weighted);
  if (!Number.isFinite(l2) || l2 < 1e-6) return undefined;
  return weighted.map((v) => Number((v / l2).toFixed(6)));
}

const workerScope: DedicatedWorkerGlobalScope = self as unknown as DedicatedWorkerGlobalScope;

workerScope.onmessage = (event: MessageEvent<WorkerIncomingMessage>) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'RELEASE_BUFFERS') {
    pooledLuminanceBuffer = null;
    if (offscreenChip) {
      offscreenChip.width = 1;
      offscreenChip.height = 1;
      offscreenChip = null;
      offscreenCtx = null;
    }
    return;
  }

  if (msg.type === 'PROCESS_ALIGNED_FACE') {
    const { id, roiBitmap } = msg;
    try {
      const rgba = drawAlignedChipFromRoi(msg);
      const quality = assessChipQualityFromRgba(rgba, DLIB_CHIP_SIZE, DLIB_CHIP_SIZE);
      if (!quality.ok) {
        const failRes: WorkerProcessResponse = {
          id,
          ok: false,
          status: quality.status,
          chipSize: DLIB_CHIP_SIZE
        };
        workerScope.postMessage(failRes);
        return;
      }

      const pixelCount = DLIB_CHIP_SIZE * DLIB_CHIP_SIZE;
      const rgbInt32 = new Int32Array(pixelCount * 3);
      for (let i = 0; i < pixelCount; i += 1) {
        const src = i * 4;
        const dst = i * 3;
        rgbInt32[dst] = rgba[src];
        rgbInt32[dst + 1] = rgba[src + 1];
        rgbInt32[dst + 2] = rgba[src + 2];
      }

      const mesh3d = msg.normalizedLandmarks
        ? computeWorkerMesh3dDescriptor(
            msg.normalizedLandmarks,
            msg.videoWidth,
            msg.videoHeight,
            msg.jawOpen ?? 0
          )
        : undefined;

      const okRes: WorkerProcessResponse = {
        id,
        ok: true,
        chipSize: DLIB_CHIP_SIZE,
        rgbBuffer: rgbInt32.buffer,
        mesh3d
      };
      workerScope.postMessage(okRes, [rgbInt32.buffer]);
    } catch (err) {
      const errRes: WorkerProcessResponse = {
        id,
        ok: false,
        chipSize: DLIB_CHIP_SIZE,
        error: err instanceof Error ? err.message : String(err)
      };
      workerScope.postMessage(errRes);
    } finally {
      // PENTING: Selalu tutup ImageBitmap di dalam Worker agar tekstur GPU segera dilepaskan!
      try {
        roiBitmap.close();
      } catch {
        // Abaikan jika sudah tertutup
      }
    }
  }
};
