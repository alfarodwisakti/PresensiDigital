import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  checkAndApplySilentOtaUpdate,
  isNativeApk,
  notifyOtaAppReady
} from '../services/nativeBridge';

interface AppReleaseRecord {
  version_code: number;
  version_name: string;
  apk_url: string;
  changelog: string | null;
  force_update: boolean;
}

const CURRENT_APK_VERSION_CODE = Number(import.meta.env.VITE_APP_VERSION_CODE || '1') || 1;

export const AppUpdatePopup: React.FC = () => {
  const [release, setRelease] = useState<AppReleaseRecord | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [otaStatus, setOtaStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!isNativeApk()) return;
    let active = true;

    const runUpdates = async () => {
      // 1. Konfirmasi ke plugin OTA bahwa bundle saat ini sehat (mencegah rollback)
      await notifyOtaAppReady();

      // 2. Cek & terapkan OTA Live Update diam-diam (tanpa download APK)
      const appliedOta = await checkAndApplySilentOtaUpdate((msg) => {
        if (active) setOtaStatus(msg);
      });
      if (appliedOta || !active) return;

      // 3. Jika ada pembaruan APK native penuh di Supabase, tampilkan popup update APK
      if (!supabase) return;
      try {
        const { data, error } = await supabase
          .from('presensi8g_app_releases')
          .select('version_code, version_name, apk_url, changelog, force_update')
          .eq('active', true)
          .order('version_code', { ascending: false })
          .limit(1);

        if (!active || error || !data || data.length === 0) return;
        const latest = data[0] as AppReleaseRecord;
        if (latest.version_code > CURRENT_APK_VERSION_CODE && latest.apk_url) {
          setRelease(latest);
        }
      } catch {
        // Abaikan jika sedang offline saat memeriksa pembaruan
      }
    };

    void runUpdates();
    return () => {
      active = false;
    };
  }, []);

  if (otaStatus) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed right-4 bottom-20 left-4 z-[100] mx-auto flex max-w-sm items-center gap-2.5 rounded-2xl border border-sky-200 bg-white/95 px-4 py-3 text-xs font-semibold text-sky-900 shadow-lg backdrop-blur-xs"
      >
        <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-700" />
        <span className="truncate">{otaStatus}</span>
      </div>
    );
  }

  if (!release || dismissed) return null;

  const handleDownload = () => {
    window.open(release.apk_url, '_system');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-update-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="app-update-title" className="text-base font-bold text-slate-900">
                Pembaruan Tersedia (v{release.version_name})
              </h2>
              <p className="text-xs text-slate-500">
                Versi terbaru APK Presensi 8.G siap dipasang
              </p>
            </div>
          </div>
          {!release.force_update && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Tutup"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Yang Baru
          </p>
          <p className="whitespace-pre-line leading-relaxed">
            {release.changelog || 'Perbaikan performa, tampilan, dan kestabilan aplikasi.'}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          {!release.force_update && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Nanti Saja
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-800"
          >
            <Download className="h-4 w-4" />
            Unduh &amp; Pasang Update
          </button>
        </div>
      </div>
    </div>
  );
};
