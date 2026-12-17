import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {isNativeApk, notifyOtaAppReady} from './services/nativeBridge';

// Konfirmasi segera ke plugin OTA sejak awal boot agar bundle baru tidak pernah di-rollback
void notifyOtaAppReady();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  if (isNativeApk()) {
    // Di dalam APK Capacitor, Service Worker dapat mengunci cache lama dan menghalangi OTA Live Update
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
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Abaikan jika browser tidak mengizinkan registrasi SW
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
