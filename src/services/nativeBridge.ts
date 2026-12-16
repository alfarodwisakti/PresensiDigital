export const PUBLIC_WEB_ORIGIN =
  ((import.meta.env.VITE_PUBLIC_WEB_URL as string | undefined) || 'https://ayopresensi.my.id')
    .trim()
    .replace(/\/+$/, '');

export const NATIVE_OAUTH_REDIRECT_URL = 'id.my.ayopresensi.app://auth-callback';

export const OTA_GITHUB_REPO =
  ((import.meta.env.VITE_OTA_GITHUB_REPO as string | undefined) || 'alfarodwisakti/PresensiDigital')
    .trim();

export const BUILTIN_OTA_VERSION =
  ((import.meta.env.VITE_OTA_VERSION as string | undefined) || 'builtin-1.0.3').trim();

interface BundleInfo {
  id: string;
  version: string;
}

interface AppPlugin {
  addListener: (
    eventName: 'appUrlOpen',
    listenerFunc: (event: { url: string }) => void
  ) => Promise<{ remove: () => Promise<void> }>;
}

interface BrowserPlugin {
  open: (options: { url: string; presentationStyle?: string }) => Promise<void>;
  close: () => Promise<void>;
}

interface FilesystemPlugin {
  writeFile: (options: {
    path: string;
    data: string;
    directory: string;
    recursive?: boolean;
  }) => Promise<{ uri: string }>;
}

interface SharePlugin {
  share: (options: {
    title?: string;
    text?: string;
    url?: string;
    files?: string[];
    dialogTitle?: string;
  }) => Promise<void>;
}

interface CapacitorUpdaterPlugin {
  notifyAppReady: () => Promise<BundleInfo>;
  current: () => Promise<{ bundle: BundleInfo; native: string }>;
  download: (options: { url: string; version: string }) => Promise<BundleInfo>;
  set: (options: { id: string }) => Promise<void>;
}

interface CapacitorPluginMap {
  App?: AppPlugin;
  Browser?: BrowserPlugin;
  Filesystem?: FilesystemPlugin;
  Share?: SharePlugin;
  CapacitorUpdater?: CapacitorUpdaterPlugin;
  [key: string]: unknown;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: CapacitorPluginMap;
  registerPlugin?: <T = unknown>(pluginName: string) => T;
}

interface AndroidNativeBridgeGlobal {
  saveFileToDownloads?: (filename: string, mimeType: string, base64Data: string) => boolean;
  consumePendingOAuthUrl?: () => string;
  openExternalUrl?: (url: string) => boolean;
}

interface WindowWithNativeGlobals extends Window {
  Capacitor?: CapacitorGlobal;
  AndroidNativeBridge?: AndroidNativeBridgeGlobal;
  __handleNativeOAuthCallback?: (url: string) => void;
}

const registeredPluginCache = new Map<string, unknown>();

function getNativeWindow(): WindowWithNativeGlobals | undefined {
  if (typeof window === 'undefined') return undefined;
  return window as unknown as WindowWithNativeGlobals;
}

function getCapacitor(): CapacitorGlobal | undefined {
  return getNativeWindow()?.Capacitor;
}

function getAndroidBridge(): AndroidNativeBridgeGlobal | undefined {
  return getNativeWindow()?.AndroidNativeBridge;
}

function getCapacitorPlugin<T>(pluginName: string): T | undefined {
  const cap = getCapacitor();
  if (!cap) return undefined;

  const existing = cap.Plugins?.[pluginName];
  if (existing) {
    return existing as T;
  }

  if (registeredPluginCache.has(pluginName)) {
    return registeredPluginCache.get(pluginName) as T;
  }

  if (typeof cap.registerPlugin === 'function') {
    try {
      const proxy = cap.registerPlugin<T>(pluginName);
      if (proxy) {
        registeredPluginCache.set(pluginName, proxy);
        return proxy;
      }
    } catch {
      // Abaikan jika plugin belum tersedia di runtime ini
    }
  }

  return undefined;
}

export function isNativeApk(): boolean {
  return Boolean(getCapacitor()?.isNativePlatform?.() || getAndroidBridge());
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
 * Membuka halaman login Google di Chrome Custom Tab (atau browser eksternal Android) di dalam APK.
 */
export async function openNativeOAuthUrl(url: string): Promise<boolean> {
  const browser = getCapacitorPlugin<BrowserPlugin>('Browser');
  if (browser && typeof browser.open === 'function') {
    try {
      await browser.open({ url, presentationStyle: 'popover' });
      return true;
    } catch {
      // Lanjut ke fallback AndroidNativeBridge
    }
  }

  const androidBridge = getAndroidBridge();
  if (androidBridge && typeof androidBridge.openExternalUrl === 'function') {
    try {
      return Boolean(androidBridge.openExternalUrl(url));
    } catch {
      return false;
    }
  }

  return false;
}

export async function closeNativeBrowser(): Promise<void> {
  try {
    const browser = getCapacitorPlugin<BrowserPlugin>('Browser');
    if (browser && typeof browser.close === 'function') {
      await browser.close();
    }
  } catch {
    // Abaikan jika Chrome Custom Tab sudah tertutup
  }
}

/**
 * Mendengarkan deep link id.my.ayopresensi.app://auth-callback setelah login Google selesai.
 * Menggunakan jalur ganda: AndroidNativeBridge (onCreate/onNewIntent) + plugin Capacitor App.
 */
export function registerNativeAuthCallbackListener(
  onAuthUrl: (url: string) => void
): () => void {
  const win = getNativeWindow();
  if (!win || !isNativeApk()) {
    return () => {};
  }

  let removed = false;
  let lastHandledUrl = '';
  let lastHandledAt = 0;
  let capacitorHandle: { remove: () => Promise<void> } | null = null;

  const dispatchIfValid = (rawUrl: string | null | undefined) => {
    if (removed || !rawUrl || !rawUrl.startsWith('id.my.ayopresensi.app://')) {
      return;
    }
    const now = Date.now();
    if (rawUrl === lastHandledUrl && now - lastHandledAt < 5000) {
      return;
    }
    lastHandledUrl = rawUrl;
    lastHandledAt = now;
    void closeNativeBrowser();
    onAuthUrl(rawUrl);
  };

  // Jalur 1 (utama & paling andal): callback langsung dari MainActivity.java
  win.__handleNativeOAuthCallback = (url: string) => {
    dispatchIfValid(url);
  };

  const checkPendingFromAndroid = () => {
    try {
      const pending = getAndroidBridge()?.consumePendingOAuthUrl?.();
      if (pending) {
        dispatchIfValid(pending);
      }
    } catch {
      // Abaikan jika bridge belum tersedia
    }
  };

  checkPendingFromAndroid();

  const onResumeCheck = () => {
    if (document.visibilityState === 'visible') {
      checkPendingFromAndroid();
    }
  };
  document.addEventListener('visibilitychange', onResumeCheck);
  window.addEventListener('focus', checkPendingFromAndroid);

  // Jalur 2 (cadangan): listener resmi Capacitor App
  const appPlugin = getCapacitorPlugin<AppPlugin>('App');
  if (appPlugin && typeof appPlugin.addListener === 'function') {
    void appPlugin
      .addListener('appUrlOpen', (event) => {
        dispatchIfValid(event?.url);
      })
      .then((listenerHandle) => {
        if (removed) {
          void listenerHandle.remove();
        } else {
          capacitorHandle = listenerHandle;
        }
      })
      .catch(() => {
        // Abaikan jika plugin App tidak tersedia
      });
  }

  return () => {
    removed = true;
    document.removeEventListener('visibilitychange', onResumeCheck);
    window.removeEventListener('focus', checkPendingFromAndroid);
    if (win.__handleNativeOAuthCallback) {
      delete win.__handleNativeOAuthCallback;
    }
    if (capacitorHandle) {
      void capacitorHandle.remove();
    }
  };
}

function guessMimeType(filename: string, explicitMimeType?: string): string {
  if (explicitMimeType) return explicitMimeType;
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.xlsx')) {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }
  if (lower.endsWith('.csv')) return 'text/csv';
  return 'application/octet-stream';
}

/**
 * Menyimpan file PDF/Excel (Base64) langsung ke folder Download Android dan membukanya secara native.
 */
export async function saveBase64FileNatively(
  filename: string,
  base64Data: string,
  title?: string,
  mimeType?: string
): Promise<boolean> {
  if (!isNativeApk()) return false;

  const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]+/g, '_');
  const resolvedMime = guessMimeType(safeName, mimeType);

  // Jalur 1 (utama): simpan langsung ke folder Download HP lewat AndroidNativeBridge
  const androidBridge = getAndroidBridge();
  if (androidBridge && typeof androidBridge.saveFileToDownloads === 'function') {
    try {
      const saved = androidBridge.saveFileToDownloads(safeName, resolvedMime, cleanBase64);
      if (saved) {
        return true;
      }
    } catch {
      // Lanjut ke fallback Filesystem + Share
    }
  }

  // Jalur 2 (cadangan): Capacitor Filesystem + Share (menggunakan `files: [uri]` untuk Android)
  const filesystem = getCapacitorPlugin<FilesystemPlugin>('Filesystem');
  const share = getCapacitorPlugin<SharePlugin>('Share');
  if (!filesystem || !share) return false;

  const written = await filesystem.writeFile({
    path: safeName,
    data: cleanBase64,
    directory: 'CACHE',
    recursive: true
  });

  await share.share({
    title: title || safeName,
    files: [written.uri],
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
    const updater = getCapacitorPlugin<CapacitorUpdaterPlugin>('CapacitorUpdater');
    await updater?.notifyAppReady();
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
  const updater = getCapacitorPlugin<CapacitorUpdaterPlugin>('CapacitorUpdater');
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

export interface OtaUpdateDetails {
  platform: 'apk' | 'web';
  builtinVersion: string;
  activeVersion: string;
  remoteVersion: string | null;
  remotePublishedAt: string | null;
  remoteNotes: string | null;
  bundleSizeBytes: number | null;
  hasUpdate: boolean;
  checkedAt: string;
  error?: string;
}

/**
 * Mengambil rincian lengkap status OTA Live Update (versi aktif di perangkat vs rilis ota-latest di GitHub).
 * Aman dipanggil dari APK maupun browser web untuk ditampilkan pada menu Sistem.
 */
export async function getOtaUpdateDetails(): Promise<OtaUpdateDetails> {
  const native = isNativeApk();
  const checkedAt = new Date().toISOString();
  let activeVersion =
    (typeof localStorage !== 'undefined' && localStorage.getItem('presensi8g_ota_version')) ||
    BUILTIN_OTA_VERSION;

  if (native) {
    try {
      const updater = getCapacitorPlugin<CapacitorUpdaterPlugin>('CapacitorUpdater');
      const currentInfo = await updater?.current();
      if (currentInfo?.bundle?.version && currentInfo.bundle.version !== 'builtin') {
        activeVersion = currentInfo.bundle.version;
      }
    } catch {
      // Gunakan fallback localStorage / BUILTIN_OTA_VERSION
    }
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${OTA_GITHUB_REPO}/releases/tags/ota-latest`,
      { cache: 'no-store' }
    );
    if (!res.ok) {
      return {
        platform: native ? 'apk' : 'web',
        builtinVersion: BUILTIN_OTA_VERSION,
        activeVersion,
        remoteVersion: null,
        remotePublishedAt: null,
        remoteNotes: null,
        bundleSizeBytes: null,
        hasUpdate: false,
        checkedAt,
        error: `Belum dapat membaca rilis OTA (HTTP ${res.status}).`
      };
    }

    const release = (await res.json()) as {
      name?: string;
      body?: string;
      published_at?: string;
      assets?: Array<{ name?: string; size?: number; browser_download_url?: string }>;
    };

    const rawBody = release.body || '';
    const match = rawBody.match(/OTA_VERSION:([A-Za-z0-9._-]+)/);
    const remoteVersion = match?.[1]?.trim() || release.name?.trim() || null;
    const bundleAsset = (release.assets || []).find((a) => a.name === 'dist.zip');
    const cleanedNotes = rawBody
      .split(/\r?\n/)
      .filter((line) => !line.includes('OTA_VERSION:'))
      .join('\n')
      .trim();

    const hasUpdate = Boolean(
      native &&
        remoteVersion &&
        remoteVersion !== BUILTIN_OTA_VERSION &&
        remoteVersion !== activeVersion
    );

    return {
      platform: native ? 'apk' : 'web',
      builtinVersion: BUILTIN_OTA_VERSION,
      activeVersion,
      remoteVersion,
      remotePublishedAt: release.published_at || null,
      remoteNotes: cleanedNotes || null,
      bundleSizeBytes: typeof bundleAsset?.size === 'number' ? bundleAsset.size : null,
      hasUpdate,
      checkedAt
    };
  } catch {
    return {
      platform: native ? 'apk' : 'web',
      builtinVersion: BUILTIN_OTA_VERSION,
      activeVersion,
      remoteVersion: null,
      remotePublishedAt: null,
      remoteNotes: null,
      bundleSizeBytes: null,
      hasUpdate: false,
      checkedAt,
      error: 'Gagal terhubung ke server rilis OTA. Periksa koneksi internet perangkat.'
    };
  }
}
