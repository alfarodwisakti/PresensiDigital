export const PUBLIC_WEB_ORIGIN =
  ((import.meta.env.VITE_PUBLIC_WEB_URL as string | undefined) || 'https://ayopresensi.my.id')
    .trim()
    .replace(/\/+$/, '');

export const NATIVE_OAUTH_REDIRECT_URL = 'id.my.ayopresensi.app://auth-callback';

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
 * Mengembalikan false jika sedang berjalan di browser web biasa.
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
