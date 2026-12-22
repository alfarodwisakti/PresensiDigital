export const PUBLIC_WEB_ORIGIN =
  ((import.meta.env.VITE_PUBLIC_WEB_URL as string | undefined) || 'https://ayopresensi.my.id')
    .trim()
    .replace(/\/+$/, '');

export const NATIVE_OAUTH_REDIRECT_URL = 'id.my.ayopresensi.app://auth-callback';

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

interface CapacitorPluginMap {
  App?: AppPlugin;
  Browser?: BrowserPlugin;
  Filesystem?: FilesystemPlugin;
  Share?: SharePlugin;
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
