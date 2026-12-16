import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  cancelNativeApkDownload,
  checkAndApplySilentOtaUpdate,
  isNativeApk,
  notifyOtaAppReady,
  startNativeApkDownload,
  type UpdateDownloadProgress
} from '../services/nativeBridge';

interface AppReleaseRecord {
  version_code: number;
  version_name: string;
  apk_url: string;
  changelog: string | null;
  force_update: boolean;
}

const CURRENT_APK_VERSION_CODE = Number(import.meta.env.VITE_APP_VERSION_CODE || '1') || 1;

function formatMbIndonesian(bytes: number): string {
  const mb = Math.max(0, bytes) / (1024 * 1024);
  return mb.toFixed(1).replace('.', ',');
}

export const AppUpdatePopup: React.FC = () => {
  const [release, setRelease] = useState<AppReleaseRecord | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<UpdateDownloadProgress | null>(null);
  const [downloadMode, setDownloadMode] = useState<'ota' | 'apk' | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const otaCancelRef = useRef<{ cancelled: boolean }>({ cancelled: false });

  useEffect(() => {
    if (!isNativeApk()) return;
    let active = true;

    const runUpdates = async () => {
      // 1. Konfirmasi ke plugin OTA bahwa bundle saat ini sehat (mencegah rollback)
      await notifyOtaAppReady();

      // 2. Cek & terapkan OTA Live Update dengan dialog progres langsung di aplikasi
      otaCancelRef.current = { cancelled: false };
      const appliedOta = await checkAndApplySilentOtaUpdate(
        undefined,
        (progress) => {
          if (!active) return;
          if (progress.state === 'cancelled') {
            setDownloadProgress(null);
            setDownloadMode(null);
            return;
          }
          setDownloadMode('ota');
          setDownloadProgress(progress);
          if (progress.state === 'error') {
            setDownloadProgress(null);
            setDownloadMode(null);
          }
        },
        otaCancelRef.current
      );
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

  const handleCancelDownload = () => {
    if (downloadMode === 'apk') {
      cancelNativeApkDownload();
    } else if (downloadMode === 'ota') {
      otaCancelRef.current.cancelled = true;
    }
    setDownloadProgress(null);
    setDownloadMode(null);
  };

  const handleDownloadApk = () => {
    if (!release?.apk_url) return;
    setDownloadError(null);
    const startedNative = startNativeApkDownload(release.apk_url, (progress) => {
      if (progress.state === 'cancelled') {
        setDownloadProgress(null);
        setDownloadMode(null);
        return;
      }
      if (progress.state === 'error') {
        setDownloadProgress(null);
        setDownloadMode(null);
        setDownloadError(progress.message || 'Gagal mengunduh pembaruan. Coba lagi.');
        return;
      }
      setDownloadMode('apk');
      setDownloadProgress(progress);
      if (progress.state === 'installing') {
        window.setTimeout(() => {
          setDownloadProgress(null);
          setDownloadMode(null);
        }, 2500);
      }
    });

    if (startedNative) {
      setDownloadMode('apk');
      setDownloadProgress({
        state: 'downloading',
        downloadedBytes: 0,
        totalBytes: 0,
        percent: 0
      });
    }
  };

  // Modal progres mengunduh pembaruan langsung (tampilan ringkas di tengah layar)
  if (downloadProgress) {
    const pct = Math.max(0, Math.min(100, Math.round(downloadProgress.percent)));
    const hasTotal = downloadProgress.totalBytes > 0;
    const progressText =
      downloadProgress.state === 'installing'
        ? downloadMode === 'ota'
          ? 'Menerapkan pembaruan...'
          : 'Membuka pemasang APK...'
        : hasTotal
          ? `${formatMbIndonesian(downloadProgress.downloadedBytes)} dari ${formatMbIndonesian(downloadProgress.totalBytes)} MB`
          : downloadProgress.downloadedBytes > 0
            ? `${formatMbIndonesian(downloadProgress.downloadedBytes)} MB terunduh...`
            : 'Menghubungkan ke server...';

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="downloading-update-title"
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-6 backdrop-blur-xs"
      >
        <div className="w-full max-w-[300px] overflow-hidden rounded-2xl border border-white/12 bg-[#23252a]/95 text-white shadow-2xl">
          <div className="px-5 pt-5 pb-4 text-center">
            <h2
              id="downloading-update-title"
              className="text-[15px] font-semibold tracking-tight text-white"
            >
              Mengunduh pembaruan
            </h2>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-200 ease-out"
                style={{ width: `${hasTotal || pct > 0 ? Math.max(2, pct) : 12}%` }}
              />
            </div>

            <p className="mt-3 text-xs font-medium text-white/80 tabular-nums">
              {progressText}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCancelDownload}
            className="w-full border-t border-white/10 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-white/10 active:bg-white/15"
          >
            Batal
          </button>
        </div>
      </div>
    );
  }

  if (!release || dismissed) return null;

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

        {downloadError && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {downloadError}
          </p>
        )}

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
            onClick={handleDownloadApk}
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
