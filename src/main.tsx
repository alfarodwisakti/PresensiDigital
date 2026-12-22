import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {isNativeApk} from './services/nativeBridge';

function isAppMounted(rootEl: HTMLElement | null): boolean {
  return Boolean(rootEl && rootEl.childElementCount > 0 && !rootEl.querySelector('[data-boot-shell]'));
}

function renderBootFallback(errorMessage: string): void {
  const rootEl = document.getElementById('root');
  if (!rootEl || isAppMounted(rootEl)) return;
  const safeMsg = String(errorMessage || 'Terjadi kendala saat memuat aplikasi.')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  rootEl.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F4F7FB;font-family:system-ui,-apple-system,sans-serif;color:#0F172A;">
      <div style="max-width:440px;width:100%;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:16px;padding:24px;box-shadow:0 10px 30px rgba(15,23,42,0.08);">
        <h1 style="margin:0 0 8px;font-size:18px;font-weight:700;">Halaman gagal dimuat</h1>
        <p style="margin:0 0 12px;font-size:13px;color:#475569;line-height:1.5;">Aplikasi mengalami kendala saat inisialisasi awal. Tekan tombol di bawah untuk membersihkan cache lama dan memuat ulang.</p>
        <pre style="margin:0 0 16px;padding:10px;background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;font-size:11px;color:#991B1B;white-space:pre-wrap;word-break:break-word;">${safeMsg}</pre>
        <button id="presensi-hard-reset-btn" type="button" style="width:100%;padding:10px 14px;border:none;border-radius:10px;background:#0270B8;color:#FFFFFF;font-size:13px;font-weight:600;cursor:pointer;">
          Muat Ulang &amp; Bersihkan Cache
        </button>
      </div>
    </div>
  `;
  const btn = document.getElementById('presensi-hard-reset-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const cleanup = async () => {
        try {
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
        } catch {
          // Abaikan kegagalan pembersihan cache
        }
        window.location.reload();
      };
      void cleanup();
    });
  }
}

window.addEventListener('error', (event) => {
  const rootEl = document.getElementById('root');
  if (!isAppMounted(rootEl)) {
    renderBootFallback(event.error?.message || event.message || 'Kesalahan runtime saat boot.');
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const rootEl = document.getElementById('root');
  if (!isAppMounted(rootEl)) {
    const reason = event.reason;
    const msg = reason instanceof Error ? reason.message : String(reason || 'Promise gagal saat boot.');
    renderBootFallback(msg);
  }
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  if (isNativeApk()) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => undefined);
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith('presensi-8g-pwa'))
              .map((k) => caches.delete(k))
          )
        )
        .catch(() => undefined);
    }
  } else {
    // Tunda registrasi Service Worker hingga browser idle agar tidak bersaing dengan LCP/TTI awal
    window.addEventListener('load', () => {
      const registerSw = () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
          // Abaikan jika browser tidak mengizinkan registrasi SW
        });
      };
      const ric = (globalThis as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(registerSw, { timeout: 3500 });
      } else {
        globalThis.setTimeout(registerSw, 2500);
      }
    });
  }
}

try {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (err) {
  renderBootFallback(err instanceof Error ? err.message : String(err));
}
