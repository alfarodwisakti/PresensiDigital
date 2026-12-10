import { loadFaceMesh3dLandmarker } from './faceMesh3d';
import { loadFaceRecognitionModel } from './faceRecognition';
import { loadFaceGallery } from './faceGalleryMatcher';
import { warmupStudioVoiceBuffer } from './voiceService';
import { DEFAULT_KELAS } from './api';

let preloadStarted = false;

function shouldSkipPreload(): boolean {
  try {
    const nav: any = navigator;
    if (nav.connection?.saveData) return true;
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  } catch {
    // Abaikan
  }
  return false;
}

/**
 * Memanaskan seluruh mesin wajah SEBELUM kamera dibuka: model 3D Face Mesh, ResNet-34, galeri wajah kelas,
 * dan rekaman suara. Saat tombol kamera ditekan, semuanya sudah siap sehingga kamera langsung memindai.
 * Aman dipanggil berkali-kali (hanya berjalan sekali).
 */
export function preloadFaceEngines(options: { force?: boolean } = {}): void {
  if (preloadStarted) return;
  if (!options.force && shouldSkipPreload()) return;
  preloadStarted = true;

  const run = () => {
    void Promise.allSettled([
      loadFaceMesh3dLandmarker(),
      loadFaceRecognitionModel(),
      loadFaceGallery(DEFAULT_KELAS),
      warmupStudioVoiceBuffer()
    ]).then((results) => {
      for (const result of results) {
        if (result.status === 'rejected') {
          console.warn('[WebML] Preload wajah gagal; mesin akan dimuat saat kamera dimulai.', result.reason);
        }
      }
    });
  };

  const idle = (window as any).requestIdleCallback as
    | ((cb: () => void, opts?: { timeout: number }) => number)
    | undefined;
  if (typeof idle === 'function') {
    idle(run, { timeout: 800 });
  } else {
    window.setTimeout(run, 250);
  }
}
