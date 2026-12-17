import React, { useEffect, useState } from 'react';
import { CheckCircle2, CloudOff, RefreshCw, Wifi } from 'lucide-react';
import {
  getOfflineQueueSnapshot,
  isDeviceOnline,
  subscribeOfflineQueue,
  type OfflineQueueSnapshot
} from '../services/offlineAttendanceQueue';
import { DEFAULT_KELAS } from '../services/api';
import { loadFaceGallery, syncFaceGalleryNow } from '../services/faceGalleryMatcher';
import { syncOfflineAttendanceQueue } from '../services/supabaseAttendance';

export const OfflineQueueBanner: React.FC = () => {
  const [online, setOnline] = useState<boolean>(isDeviceOnline());
  const [snapshot, setSnapshot] = useState<OfflineQueueSnapshot>(() => getOfflineQueueSnapshot());
  const [justSyncedCount, setJustSyncedCount] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = subscribeOfflineQueue((next) => {
      setSnapshot(next);
    });

    const triggerSync = async () => {
      if (!isDeviceOnline()) return;
      const result = await syncOfflineAttendanceQueue();
      if (result.synced > 0) {
        setJustSyncedCount(result.synced);
      }
    };

    const handleOnline = () => {
      setOnline(true);
      void triggerSync();
      // Perbarui salinan lokal data wajah di HP otomatis saat kembali online
      void syncFaceGalleryNow(DEFAULT_KELAS).catch(() => undefined);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isDeviceOnline()) {
        void loadFaceGallery(DEFAULT_KELAS).catch(() => undefined);
        if (getOfflineQueueSnapshot().items.length > 0) {
          void triggerSync();
        }
      }
    };

    const handleOffline = () => {
      setOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (isDeviceOnline()) {
      void loadFaceGallery(DEFAULT_KELAS).catch(() => undefined);
    }

    // Sinkronkan antrean tersisa saat aplikasi dibuka dalam kondisi online
    if (isDeviceOnline() && getOfflineQueueSnapshot().items.length > 0) {
      void triggerSync();
    }

    // Coba sinkronisasi berkala setiap 25 detik jika masih ada antrean tertunda saat online
    const intervalId = window.setInterval(() => {
      if (isDeviceOnline() && getOfflineQueueSnapshot().items.length > 0) {
        void triggerSync();
      }
    }, 25000);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (justSyncedCount <= 0) return;
    const timer = window.setTimeout(() => setJustSyncedCount(0), 4500);
    return () => window.clearTimeout(timer);
  }, [justSyncedCount]);

  const pendingCount = snapshot.items.length;

  // Sembunyikan jika online, antrean kosong, dan tidak ada notifikasi baru saja tersinkron
  if (online && pendingCount === 0 && !snapshot.syncing && justSyncedCount === 0) {
    return null;
  }

  const handleManualSync = async () => {
    if (!online || snapshot.syncing) return;
    const result = await syncOfflineAttendanceQueue();
    if (result.synced > 0) {
      setJustSyncedCount(result.synced);
    }
  };

  // Notifikasi sukses singkat setelah antrean offline berhasil terkirim semua
  if (online && pendingCount === 0 && !snapshot.syncing && justSyncedCount > 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed right-4 bottom-20 left-4 z-[90] mx-auto flex max-w-md items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/95 px-4 py-3 text-xs font-semibold text-emerald-900 shadow-lg backdrop-blur-xs lg:bottom-5"
      >
        <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          {justSyncedCount} presensi offline berhasil disinkronkan ke server &amp; WhatsApp.
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 bottom-20 left-4 z-[90] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs shadow-lg backdrop-blur-xs lg:bottom-5 ${
        !online
          ? 'border-amber-300 bg-amber-50/95 text-amber-950'
          : 'border-sky-200 bg-white/95 text-sky-950'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {!online ? (
          <CloudOff aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-700" />
        ) : snapshot.syncing ? (
          <RefreshCw aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin text-sky-700" />
        ) : (
          <Wifi aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-700" />
        )}
        <div className="min-w-0">
          <div className="truncate font-bold">
            {!online
              ? pendingCount > 0
                ? `Mode Offline · ${pendingCount} presensi di antrean`
                : 'Mode Offline · Presensi disimpan lokal otomatis'
              : snapshot.syncing
                ? `Menyinkronkan ${pendingCount} presensi offline...`
                : `${pendingCount} presensi offline menunggu sinkronisasi`}
          </div>
          {!online && (
            <div className="truncate text-[11px] text-amber-800/90">
              Scan wajah/QR tetap berjalan &amp; otomatis terkirim saat sinyal kembali.
            </div>
          )}
        </div>
      </div>

      {online && pendingCount > 0 && (
        <button
          type="button"
          disabled={snapshot.syncing}
          onClick={() => void handleManualSync()}
          className="shrink-0 rounded-xl bg-sky-700 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-sky-800 disabled:opacity-50"
        >
          {snapshot.syncing ? 'Mengirim...' : 'Sinkronkan'}
        </button>
      )}
    </div>
  );
};
