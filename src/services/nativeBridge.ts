export const PUBLIC_WEB_ORIGIN =
  ((import.meta.env.VITE_PUBLIC_WEB_URL as string | undefined) || 'https://ayopresensi.my.id')
    .trim()
    .replace(/\/+$/, '');

export const NATIVE_OAUTH_REDIRECT_URL = 'id.my.ayopresensi.app://auth-callback';

export const OTA_GITHUB_REPO =
  ((import.meta.env.VITE_OTA_GITHUB_REPO as string | undefined) || 'alfarodwisakti/PresensiDigital')
    .trim();

export const BUILTIN_OTA_VERSION =
  ((import.meta.env.VITE_OTA_VERSION as string | undefined) || 'builtin-1.0.1').trim();

interface BundleInfo {
  id: string;
  version: string;
}

interface CapacitorPluginMap {
  App?: {
    addListener: (
      eventName: 'appUrlOpen',
      listenerFunc: (event: { url: string }) => void
    ) => Promise<{ remove: () => Promise<void> }>;
  };
  Browser?: {
    open: (options: { url: string; presentationStyle?: string }) => Promise<void>;
    close: () => Promise<void>;
  };
  Filesystem?: {
    writeFile: (options: {
      path: string;
      data: string;
      directory: string;
      recursive?: boolean;
    }) => Promise<{ uri: string }>;
  };
  Share?: {
    share: (options: {
      title?: string;
      text?: string;
      url?: string;
      dialogTitle?: string;
    }) => Promise<void>;
  };
  CapacitorUpdater?: {
    notifyAppReady: () => Promise<BundleInfo>;
    current: () => Promise<{ bundle: BundleInfo; native: string }>;
    download: (options: { url: string; version: string }) => Promise<BundleInfo>;
    set: (options: { id: string }) => Promise<void>;
  };
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: CapacitorPluginMap;
}

function getCapacitor(): CapacitorGlobal | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

export function isNativeApk(): boolean {
  return Boolean(getCapacitor()?.isNativePlatform?.());
}

/**
 * Mengembalikan URL web publik (https://ayopresensi.my.id) saat berjalan di dalam APK
 * agar tautan Presensi Daring yang dibagikan ke siswa tidak pernah berisi https://localhost.
 */
export function getPublicWebOrigin(): string {
  if (isNativeApk()) {
    return PUBLIC_WEB_ORIGIN;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return PUBLIC_WEB_ORIGIN;
}

/**
 * Membuka halaman login Google di Chrome Custom Tab di dalam APK (bukan keluar ke browser web biasa).
 */
export async function openNativeOAuthUrl(url: string): Promise<boolean> {
  const browser = getCapacitor()?.Plugins?.Browser;
  if (!browser) return false;
  await browser.open({ url, presentationStyle: 'popover' });
  return true;
}

export async function closeNativeBrowser(): Promise<void> {
  try {
    await getCapacitor()?.Plugins?.Browser?.close();
  } catch {
    // Abaikan jika Chrome Custom Tab sudah tertutup
  }
}

/**
 * Mendengarkan deep link id.my.ayopresensi.app://auth-callback setelah login Google selesai.
 */
export function registerNativeAuthCallbackListener(
  onAuthUrl: (url: string) => void
): () => void {
  const appPlugin = getCapacitor()?.Plugins?.App;
  if (!isNativeApk() || !appPlugin) {
    return () => {};
  }

  let removed = false;
  let handle: { remove: () => Promise<void> } | null = null;

  void appPlugin
    .addListener('appUrlOpen', (event) => {
      if (event?.url && event.url.startsWith('id.my.ayopresensi.app://')) {
        void closeNativeBrowser();
        onAuthUrl(event.url);
      }
    })
    .then((listenerHandle) => {
      if (removed) {
        void listenerHandle.remove();
      } else {
        handle = listenerHandle;
      }
    })
    .catch(() => {
      // Abaikan jika plugin App tidak tersedia
    });

  return () => {
    removed = true;
    if (handle) {
      void handle.remove();
    }
  };
}

/**
 * Menyimpan file PDF/Excel (Base64) ke cache Android lalu membuka sheet Simpan/Buka/Bagikan native.
 */
export async function saveBase64FileNatively(
  filename: string,
  base64Data: string,
  title?: string
): Promise<boolean> {
  if (!isNativeApk()) return false;
  const plugins = getCapacitor()?.Plugins;
  if (!plugins?.Filesystem || !plugins?.Share) return false;

  const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]+/g, '_');

  const written = await plugins.Filesystem.writeFile({
    path: safeName,
    data: cleanBase64,
    directory: 'CACHE',
    recursive: true
  });

  await plugins.Share.share({
    title: title || safeName,
    url: written.uri,
    dialogTitle: 'Buka atau Simpan File'
  });

  return true;
}

/**
 * Memberi tahu plugin OTA bahwa versi aplikasi saat ini berjalan normal (mencegah rollback otomatis).
 */
export async function notifyOtaAppReady(): Promise<void> {
  if (!isNativeApk()) return;
  try {
    await getCapacitor()?.Plugins?.CapacitorUpdater?.notifyAppReady();
  } catch {
    // Abaikan jika plugin belum terpasang di APK versi sebelumnya
  }
}

/**
 * Memeriksa rilis OTA terbaru di GitHub Releases (tag ota-latest), mengunduh dist.zip secara native,
 * lalu langsung menerapkan pembaruan tanpa perlu mengunduh/menginstal ulang file APK.
 */
export async function checkAndApplySilentOtaUpdate(
  onStatus?: (message: string | null) => void
): Promise<boolean> {
  if (!isNativeApk()) return false;
  const updater = getCapacitor()?.Plugins?.CapacitorUpdater;
  if (!updater) return false;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${OTA_GITHUB_REPO}/releases/tags/ota-latest`,
      { cache: 'no-store' }
    );
    if (!res.ok) return false;

    const release = (await res.json()) as {
      body?: string;
      assets?: Array<{ name?: string; browser_download_url?: string }>;
    };

    const match = (release.body || '').match(/OTA_VERSION:([A-Za-z0-9._-]+)/);
    const remoteVersion = match?.[1]?.trim();
    const bundleAsset = (release.assets || []).find((a) => a.name === 'dist.zip');
    const bundleUrl = bundleAsset?.browser_download_url;

    if (!remoteVersion || !bundleUrl) return false;

    const currentInfo = await updater.current().catch(() => null);
    const activeVersion = currentInfo?.bundle?.version;
    const appliedStorageVersion = localStorage.getItem('presensi8g_ota_version') || BUILTIN_OTA_VERSION;

    if (
      remoteVersion === BUILTIN_OTA_VERSION ||
      remoteVersion === activeVersion ||
      remoteVersion === appliedStorageVersion
    ) {
      return false;
    }

    onStatus?.(`Memperbarui aplikasi otomatis (${remoteVersion})...`);
    const downloaded = await updater.download({
      url: bundleUrl,
      version: remoteVersion
    });

    if (downloaded?.id) {
      localStorage.setItem('presensi8g_ota_version', remoteVersion);
      await updater.set({ id: downloaded.id });
      return true;
    }
  } catch {
    // Abaikan jika offline atau gagal mengunduh, coba lagi pada pembukaan berikutnya
  } finally {
    onStatus?.(null);
  }
  return false;
}
