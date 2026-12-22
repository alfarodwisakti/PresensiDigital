const MODEL_CACHE_NAME = 'presensi-ai-models-v2';

/**
 * Mengunduh berkas model ONNX sekali lalu menyimpannya secara permanen di Cache API browser/WebView.
 * Pada kunjungan berikutnya, model dibaca langsung dari penyimpanan lokal (<50 ms) tanpa unduh ulang.
 */
export async function fetchCachedOnnxModel(url: string): Promise<Uint8Array> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        return new Uint8Array(await cached.arrayBuffer());
      }

      const response = await fetch(url, { cache: 'force-cache' });
      if (!response.ok) {
        throw new Error(`Gagal mengunduh model AI (${response.status}): ${url}`);
      }
      // Simpan salinan ke Cache API di latar belakang agar kunjungan berikutnya instan
      if (!(response.headers.get('content-type') || '').includes('text/html')) void cache.put(url, response.clone()).catch(() => undefined);
      return new Uint8Array(await response.arrayBuffer());
    } catch {
      // Fallback ke fetch standar bila Cache API diblokir (mis. mode privat)
    }
  }

  const response = await fetch(url, { cache: 'force-cache' });
  if (!response.ok) {
    throw new Error(`Gagal mengunduh model AI (${response.status}): ${url}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}
