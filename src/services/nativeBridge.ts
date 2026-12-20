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

interface PluginListenerHandle {
  remove: () => Promise<void> | void;
}

interface AppPlugin {
  addListener: (
    eventName: 'appUrlOpen',
    listenerFunc: (event: { url: string }) => void
  ) => PluginListenerHandle | Promise<PluginListenerHandle>;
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
  reload?: () => Promise<void>;
  addListener?: (
    eventName: 'download',
    listenerFunc: (event: { percent?: number }) => void
  ) => PluginListenerHandle | Promise<PluginListenerHandle>;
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
  downloadAndInstallApk?: (url: string) => boolean;
  cancelApkDownload?: () => void;
}

export interface UpdateDownloadProgress {
  state: 'downloading' | 'installing' | 'cancelled' | 'error';
  downloadedBytes: number;
  totalBytes: number;
  percent: number;
  message?: string;
}

interface WindowWithNativeGlobals extends Window {
  Capacitor?: CapacitorGlobal;
  AndroidNativeBridge?: AndroidNativeBridgeGlobal;
  __handleNativeOAuthCallback?: (url: string) => void;
  __onNativeApkDownloadProgress?: (progress: UpdateDownloadProgress) => void;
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
  let capacitorHandle: PluginListenerHandle | null = null;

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

  // Jalur 2 (cadangan): listener resmi Capacitor App (native-bridge mengembalikan objek langsung, bukan Promise)
  const appPlugin = getCapacitorPlugin<AppPlugin>('App');
  if (appPlugin && typeof appPlugin.addListener === 'function') {
    try {
      void Promise.resolve(
        appPlugin.addListener('appUrlOpen', (event) => {
          dispatchIfValid(event?.url);
        })
      )
        .then((listenerHandle) => {
          if (!listenerHandle || typeof listenerHandle.remove !== 'function') return;
          if (removed) {
            void Promise.resolve(listenerHandle.remove()).catch(() => undefined);
          } else {
            capacitorHandle = listenerHandle;
          }
        })
        .catch(() => {
          // Abaikan jika plugin App tidak tersedia
        });
    } catch {
      // Abaikan jika plugin App gagal mendaftarkan listener
    }
  }

  return () => {
    removed = true;
    document.removeEventListener('visibilitychange', onResumeCheck);
    window.removeEventListener('focus', checkPendingFromAndroid);
    if (win.__handleNativeOAuthCallback) {
      delete win.__handleNativeOAuthCallback;
    }
    if (capacitorHandle) {
      void Promise.resolve(capacitorHandle.remove()).catch(() => undefined);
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
  onStatus?: (message: string | null) => void,
  onProgress?: (progress: UpdateDownloadProgress) => void,
  cancelSignal?: { cancelled: boolean }
): Promise<boolean> {
  if (!isNativeApk()) return false;
  const updater = getCapacitorPlugin<CapacitorUpdaterPlugin>('CapacitorUpdater');
  if (!updater) {
    const missingMsg =
      'Plugin OTA belum tertanam di APK ini. Instal APK rilis terbaru sekali agar OTA aktif otomatis.';
    onStatus?.(missingMsg);
    onProgress?.({
      state: 'error',
      downloadedBytes: 0,
      totalBytes: 0,
      percent: 0,
      message: missingMsg
    });
    return false;
  }

  let listenerHandle: PluginListenerHandle | null = null;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${OTA_GITHUB_REPO}/releases/tags/ota-latest`,
      { cache: 'no-store' }
    );
    if (!res.ok) return false;

    const release = (await res.json()) as {
      body?: string;
      assets?: Array<{ name?: string; size?: number; browser_download_url?: string }>;
    };

    const match = (release.body || '').match(/OTA_VERSION:([A-Za-z0-9._-]+)/);
    const remoteVersion = match?.[1]?.trim();
    const bundleAsset = (release.assets || []).find((a) => a.name === 'dist.zip');
    const bundleUrl = bundleAsset?.browser_download_url;
    const totalBytes = typeof bundleAsset?.size === 'number' ? bundleAsset.size : 0;

    if (!remoteVersion || !bundleUrl) return false;

    const currentInfo = await updater.current().catch(() => null);
    const nativeBundleVer = currentInfo?.bundle?.version?.trim();
    const isRunningBuiltin = !nativeBundleVer || nativeBundleVer === 'builtin';
    if (isRunningBuiltin) {
      try {
        localStorage.removeItem('presensi8g_ota_version');
      } catch {
        // Abaikan jika storage terbatas
      }
    }
    const activeVersion = isRunningBuiltin ? BUILTIN_OTA_VERSION : nativeBundleVer;

    if (remoteVersion === BUILTIN_OTA_VERSION || remoteVersion === activeVersion) {
      return false;
    }

    onStatus?.(`Mengunduh pembaruan OTA (${remoteVersion})...`);
    onProgress?.({
      state: 'downloading',
      downloadedBytes: 0,
      totalBytes,
      percent: 0
    });

    if (typeof updater.addListener === 'function') {
      try {
        listenerHandle = await updater.addListener('download', (evt) => {
          if (cancelSignal?.cancelled) return;
          const pct = Math.max(0, Math.min(100, Number(evt?.percent ?? 0)));
          const downloadedBytes = totalBytes > 0 ? Math.round((pct / 100) * totalBytes) : 0;
          onProgress?.({
            state: 'downloading',
            downloadedBytes,
            totalBytes,
            percent: pct
          });
        });
      } catch {
        // Lanjutkan walau event progress tidak tersedia
      }
    }

    let downloaded: { id?: string; version?: string } | undefined;
    let lastDownloadErr: unknown = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      if (cancelSignal?.cancelled) break;
      try {
        if (attempt > 1) {
          onStatus?.(`Mencoba ulang unduhan OTA (${attempt}/2)...`);
          await new Promise((r) => setTimeout(r, 1500));
        }
        downloaded = await updater.download({
          url: bundleUrl,
          version: remoteVersion
        });
        if (downloaded?.id) break;
      } catch (dlErr) {
        lastDownloadErr = dlErr;
      }
    }
    if (!downloaded?.id && lastDownloadErr) {
      throw lastDownloadErr;
    }

    if (cancelSignal?.cancelled) {
      onProgress?.({
        state: 'cancelled',
        downloadedBytes: 0,
        totalBytes,
        percent: 0
      });
      return false;
    }

    if (downloaded?.id) {
      onStatus?.(`Menerapkan paket OTA (${remoteVersion})...`);
      onProgress?.({
        state: 'installing',
        downloadedBytes: totalBytes,
        totalBytes,
        percent: 100
      });

      // Pastikan tidak ada Service Worker / cache PWA lama yang menahan bundle WebView
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(
            keys.filter((k) => k.startsWith('presensi-8g-pwa')).map((k) => caches.delete(k))
          );
        }
      } catch {
        // Lanjutkan menerapkan bundle meski pembersihan SW gagal
      }

      await updater.set({ id: downloaded.id });
      try {
        localStorage.setItem('presensi8g_ota_version', remoteVersion);
      } catch {
        // Abaikan jika storage terbatas
      }
      if (typeof updater.reload === 'function') {
        await updater.reload().catch(() => undefined);
      }
      return true;
    }
  } catch (err) {
    const errText = err instanceof Error ? err.message : 'Gagal mengunduh pembaruan OTA.';
    onStatus?.(`Gagal menerapkan OTA: ${errText}`);
    onProgress?.({
      state: 'error',
      downloadedBytes: 0,
      totalBytes: 0,
      percent: 0,
      message: errText
    });
  } finally {
    if (listenerHandle) {
      void Promise.resolve(listenerHandle.remove()).catch(() => undefined);
    }
    onStatus?.(null);
  }
  return false;
}

/**
 * Mengunduh file APK langsung di dalam aplikasi Android dengan progres real-time (MB),
 * lalu otomatis membuka pemasang APK bawaan Android begitu selesai.
 * Mengembalikan `true` jika menggunakan downloader native in-app, atau `false` jika fallback ke browser.
 */
export function startNativeApkDownload(
  apkUrl: string,
  onProgress: (progress: UpdateDownloadProgress) => void
): boolean {
  const win = getNativeWindow();
  const bridge = getAndroidBridge();
  if (win && typeof bridge?.downloadAndInstallApk === 'function') {
    win.__onNativeApkDownloadProgress = (progress) => {
      onProgress(progress);
    };
    const started = bridge.downloadAndInstallApk(apkUrl);
    if (started) return true;
  }

  // Fallback untuk APK lama yang belum memiliki AndroidNativeBridge.downloadAndInstallApk
  window.open(apkUrl, '_system');
  return false;
}

export function cancelNativeApkDownload(): void {
  const bridge = getAndroidBridge();
  try {
    bridge?.cancelApkDownload?.();
  } catch {
    // Abaikan jika bridge tidak tersedia
  }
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
  let activeVersion = BUILTIN_OTA_VERSION;

  if (native) {
    try {
      const updater = getCapacitorPlugin<CapacitorUpdaterPlugin>('CapacitorUpdater');
      const currentInfo = await updater?.current();
      const bundleVer = currentInfo?.bundle?.version?.trim();
      if (bundleVer && bundleVer !== 'builtin') {
        activeVersion = bundleVer;
      } else {
        activeVersion = BUILTIN_OTA_VERSION;
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('presensi8g_ota_version');
        }
      }
    } catch {
      activeVersion = BUILTIN_OTA_VERSION;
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
