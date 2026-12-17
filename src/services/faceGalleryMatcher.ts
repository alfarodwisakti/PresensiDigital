import { callAPI } from './api';
import {
  faceDescriptorDistance,
  type Face3dBiometricSample
} from './faceRecognition';
import { faceMesh3dDistance, FACE_MESH_3D_DESCRIPTOR_LENGTH } from './faceMesh3d';

/**
 * Pencocokan wajah 1:N lokal. Galeri wajah kelas diunduh SEKALI (dan di-cache di memori),
 * sehingga pencocokan berlangsung lokal setelah galeri dari Supabase dimuat.
 * Rumus & ambang dibuat identik dengan `verifyFaceAttendanceCandidate` di PresensiDigital.gs.
 */

export interface FaceGalleryEntry {
  nomorQr: string;
  nama: string;
  kelas: string;
  faceDescriptor: number[];
  faceMesh3d?: number[] | null;
  facePoseGallery?: number[][] | null;
}

export interface FaceGalleryThresholds {
  match: number;
  minMargin: number;
  maxRatio: number;
  hybridMaxAppearance: number;
  mesh3dMax: number;
}

export interface FaceGallerySnapshot {
  kelas: string;
  entries: FaceGalleryEntry[];
  thresholds: FaceGalleryThresholds;
  loadedAt: number;
}

export interface FaceMatchResult {
  ok: boolean;
  entry?: FaceGalleryEntry;
  distance?: number;
  /** 'none' = tidak ada yang cukup dekat, 'ambiguous' = terlalu mirip dengan lebih dari satu siswa */
  reason?: 'none' | 'ambiguous' | 'empty';
}

const DEFAULT_THRESHOLDS: FaceGalleryThresholds = {
  match: 0.42,
  minMargin: 0.08,
  maxRatio: 0.82,
  hybridMaxAppearance: 0.45,
  mesh3dMax: 1.05
};

/** Setelah umur ini galeri disegarkan diam-diam di latar belakang (siswa baru direkam tetap muncul). */
const GALLERY_REFRESH_AFTER_MS = 3 * 60 * 1000;
const GALLERY_STORAGE_KEY_PREFIX = 'presensi8g_face_gallery_v1_';

let snapshot: FaceGallerySnapshot | null = null;
let inflight: Promise<FaceGallerySnapshot | null> | null = null;

function readPersistedGallery(kelas: string): FaceGallerySnapshot | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`${GALLERY_STORAGE_KEY_PREFIX}${kelas}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FaceGallerySnapshot;
    if (!parsed || parsed.kelas !== kelas || !Array.isArray(parsed.entries) || parsed.entries.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function persistGallery(data: FaceGallerySnapshot): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(`${GALLERY_STORAGE_KEY_PREFIX}${data.kelas}`, JSON.stringify(data));
  } catch {
    // Abaikan bila kuota penyimpanan penuh
  }
}

function unitNormalize(vec: number[]): number[] {
  const norm = Math.hypot(...vec);
  if (!Number.isFinite(norm) || norm < 1e-6) return vec;
  return vec.map((v) => v / norm);
}

function sanitizeEntry(raw: any): FaceGalleryEntry | null {
  if (!raw || !Array.isArray(raw.faceDescriptor) || (raw.faceDescriptor.length !== 512 && raw.faceDescriptor.length !== 128)) return null;
  const mesh =
    Array.isArray(raw.faceMesh3d) && raw.faceMesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH
      ? unitNormalize(raw.faceMesh3d)
      : null;
  const pose = Array.isArray(raw.facePoseGallery)
    ? raw.facePoseGallery.filter((v: unknown) => Array.isArray(v) && (v.length === 512 || v.length === 128))
    : null;
  return {
    nomorQr: String(raw.nomorQr ?? '').trim(),
    nama: String(raw.nama ?? '').trim(),
    kelas: String(raw.kelas ?? '').trim(),
    faceDescriptor: raw.faceDescriptor,
    faceMesh3d: mesh,
    facePoseGallery: pose && pose.length > 0 ? pose : null
  };
}

async function fetchGallery(kelas: string): Promise<FaceGallerySnapshot | null> {
  const res: any = await callAPI('getGaleriWajahKelas', { kelas });
  if (!res?.success || !Array.isArray(res.data)) return null;

  const entries = (res.data as unknown[])
    .map(sanitizeEntry)
    .filter((e): e is FaceGalleryEntry => Boolean(e && e.nomorQr));
  const t = res.thresholds || {};
  const thresholds: FaceGalleryThresholds = {
    match: Number(t.match) > 0 ? Number(t.match) : DEFAULT_THRESHOLDS.match,
    minMargin: Number(t.minMargin) >= 0 ? Number(t.minMargin) : DEFAULT_THRESHOLDS.minMargin,
    maxRatio: Number(t.maxRatio) > 0 ? Number(t.maxRatio) : DEFAULT_THRESHOLDS.maxRatio,
    hybridMaxAppearance:
      Number(t.hybridMaxAppearance) > 0
        ? Number(t.hybridMaxAppearance)
        : DEFAULT_THRESHOLDS.hybridMaxAppearance,
    mesh3dMax: Number(t.mesh3dMax) > 0 ? Number(t.mesh3dMax) : DEFAULT_THRESHOLDS.mesh3dMax
  };
  return { kelas, entries, thresholds, loadedAt: Date.now() };
}

/**
 * Mengembalikan galeri dari cache seketika bila ada. Jika sudah usang, galeri disegarkan di latar belakang.
 * Mengembalikan null bila server belum mendukung aksi galeri (pakai jalur pencocokan server sebagai cadangan).
 */
export function loadFaceGallery(kelas: string, force = false): Promise<FaceGallerySnapshot | null> {
  if (!snapshot || snapshot.kelas !== kelas) {
    const persisted = readPersistedGallery(kelas);
    if (persisted) snapshot = persisted;
  }
  const cached = snapshot && snapshot.kelas === kelas ? snapshot : null;

  if (cached && !force) {
    if (Date.now() - cached.loadedAt > GALLERY_REFRESH_AFTER_MS && !inflight) {
      inflight = fetchGallery(kelas)
        .then((fresh) => {
          if (fresh) {
            snapshot = fresh;
            persistGallery(fresh);
          }
          notifyGalleryListeners(kelas);
          return snapshot;
        })
        .catch(() => snapshot)
        .finally(() => {
          inflight = null;
        });
    }
    return Promise.resolve(cached);
  }

  if (inflight) return inflight;
  inflight = fetchGallery(kelas)
    .then((fresh) => {
      if (fresh) {
        snapshot = fresh;
        persistGallery(fresh);
      }
      notifyGalleryListeners(kelas);
      return fresh;
    })
    .catch(() => cached)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function getCachedFaceGallery(kelas: string): FaceGallerySnapshot | null {
  return snapshot && snapshot.kelas === kelas ? snapshot : null;
}

export function clearFaceGalleryCache(): void {
  snapshot = null;
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(GALLERY_STORAGE_KEY_PREFIX)) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch {
    // Abaikan
  }
}

function effectiveAppearanceDistance(
  probe: number[],
  entry: FaceGalleryEntry
): number {
  const master = faceDescriptorDistance(probe, entry.faceDescriptor);
  if (!Number.isFinite(master)) return Infinity;
  if (entry.facePoseGallery && entry.facePoseGallery.length > 0) {
    let best = Infinity;
    for (const poseVec of entry.facePoseGallery) {
      const d = faceDescriptorDistance(probe, poseVec);
      if (d < best) best = d;
    }
    if (Number.isFinite(best)) {
      return Math.min(master, 0.35 * master + 0.65 * best);
    }
  }
  return master;
}

export function matchSampleToGallery(
  sample: Face3dBiometricSample,
  entries: FaceGalleryEntry[],
  thresholds: FaceGalleryThresholds = DEFAULT_THRESHOLDS
): FaceMatchResult {
  if (entries.length === 0) return { ok: false, reason: 'empty' };

  const probeMesh =
    sample.mesh3d && sample.mesh3d.length === FACE_MESH_3D_DESCRIPTOR_LENGTH
      ? unitNormalize(sample.mesh3d)
      : null;

  const ranked = entries
    .map((entry) => {
      const appearance = effectiveAppearanceDistance(sample.descriptor, entry);
      let combined = appearance;
      if (appearance > thresholds.hybridMaxAppearance) {
        combined = Infinity;
      } else if (probeMesh && entry.faceMesh3d) {
        const meshDist = faceMesh3dDistance(probeMesh, entry.faceMesh3d);
        if (meshDist > thresholds.mesh3dMax) {
          combined = Infinity;
        } else {
          // Koreksi geometri 3D lembut agar perbedaan lensa HP vs webcam laptop tidak menjatuhkan skor siswa asli
          const delta = Math.max(-0.02, Math.min(0.025, (meshDist - 0.42) * 0.06));
          combined = Math.max(0, appearance + delta);
        }
      }
      return { entry, distance: combined };
    })
    .sort((a, b) => a.distance - b.distance);

  const best = ranked[0];
  if (!best || !Number.isFinite(best.distance) || best.distance > thresholds.match) {
    return { ok: false, reason: 'none' };
  }

  const second = ranked[1];
  if (second && Number.isFinite(second.distance)) {
    const ratio = second.distance > 0 ? best.distance / second.distance : 0;
    if (second.distance - best.distance < thresholds.minMargin || ratio > thresholds.maxRatio) {
      return { ok: false, reason: 'ambiguous' };
    }
  }

  return { ok: true, entry: best.entry, distance: best.distance };
}

export interface FaceGallerySyncStatus {
  kelas: string;
  count: number;
  loadedAt: number | null;
  syncing: boolean;
}

type GallerySyncListener = (status: FaceGallerySyncStatus) => void;
const galleryListeners = new Set<GallerySyncListener>();

function notifyGalleryListeners(kelas = '8.G'): void {
  const status = getFaceGallerySyncStatus(kelas);
  for (const listener of galleryListeners) {
    try {
      listener(status);
    } catch {
      // Abaikan error listener UI
    }
  }
}

export function getFaceGallerySyncStatus(kelas = '8.G'): FaceGallerySyncStatus {
  if (!snapshot || snapshot.kelas !== kelas) {
    const persisted = readPersistedGallery(kelas);
    if (persisted) snapshot = persisted;
  }
  const active = snapshot && snapshot.kelas === kelas ? snapshot : null;
  return {
    kelas,
    count: active ? active.entries.length : 0,
    loadedAt: active ? active.loadedAt : null,
    syncing: Boolean(inflight)
  };
}

export function subscribeFaceGallery(
  kelas: string,
  listener: GallerySyncListener
): () => void {
  galleryListeners.add(listener);
  listener(getFaceGallerySyncStatus(kelas));
  return () => {
    galleryListeners.delete(listener);
  };
}

export async function syncFaceGalleryNow(kelas = '8.G'): Promise<FaceGallerySyncStatus> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return getFaceGallerySyncStatus(kelas);
  }
  notifyGalleryListeners(kelas);
  try {
    await loadFaceGallery(kelas, true);
  } finally {
    notifyGalleryListeners(kelas);
  }
  return getFaceGallerySyncStatus(kelas);
}
