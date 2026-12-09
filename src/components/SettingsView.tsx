import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Link2,
  RotateCcw,
  SlidersHorizontal
} from 'lucide-react';
import {
  getApiUrl,
  setApiUrl,
  resetApiUrl,
  resetDatabaseToDefault,
  DEFAULT_KELAS
} from '../services/api';

export const SettingsView: React.FC = () => {
  const [url, setUrl] = useState(getApiUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setApiUrl(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleResetUrl = () => {
    resetApiUrl();
    setUrl(getApiUrl());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', username: 'test', password: 'test' })
      });

      const contentType = res.headers.get('content-type') || '';
      let message = 'Koneksi ke Google Apps Script berhasil terhubung!';

      if (!res.ok) {
        const text = await res.text();
        let parsed: any = null;
        try {
          parsed = JSON.parse(text);
        } catch {
          // Gunakan teks mentah sebagai fallback
        }
        message =
          parsed?.message ||
          `Server mengembalikan status HTTP ${res.status}. Pastikan URL Web App benar dan akses diatur ke 'Anyone'.`;
        setTestResult({ success: false, message });
        return;
      }

      if (contentType.includes('application/json')) {
        const json = await res.json();
        if (!json.success) {
          message = json.message || message;
        }
      }

      setTestResult({ success: true, message });
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `Tidak dapat terhubung ke Google Apps Script. Periksa URL Web App dan setelan akses 'Anyone'. Detail: ${err?.message || 'Unknown error'}`
      });
    } finally {
      setTesting(false);
    }
  };

  const handleResetData = () => {
    if (
      confirm(
        `Reset seluruh cache presensi lokal dan kembalikan data lokal kelas ${DEFAULT_KELAS}?`
      )
    ) {
      resetDatabaseToDefault();
      alert(`Cache lokal kelas ${DEFAULT_KELAS} telah dibersihkan.`);
      window.location.reload();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
          Konfigurasi Infrastruktur
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-extrabold text-white sm:text-3xl">
          <SlidersHorizontal aria-hidden="true" className="h-7 w-7 text-cyan-300" />
          Koneksi &amp; Panduan Backend
        </h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Pengaturan endpoint Google Apps Script Web App dan struktur database Google Sheets.
        </p>
      </header>

      {/* URL Endpoint Configuration */}
      <section className="surface-card space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3.5 text-sm font-extrabold text-white">
          <span className="icon-halo flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
            <Link2 aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>URL Web App Google Apps Script</span>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label htmlFor="gasEndpointInput" className="mb-1.5 block text-xs font-bold text-slate-300">
              API Endpoint URL
            </label>
            <input
              id="gasEndpointInput"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 px-3.5 py-2.5 font-mono text-xs font-medium text-cyan-100 placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50 sm:text-sm"
              required
            />
            <p className="mt-1.5 text-[11px] text-slate-400">
              Salin URL dari menu <strong className="text-slate-200">Deploy &gt; Manage deployments</strong> pada Google Apps Script Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_6px_18px_rgba(34,211,238,0.25)] transition hover:brightness-110"
            >
              Simpan URL
            </button>
            <button
              type="button"
              onClick={() => void handleTestConnection()}
              disabled={testing}
              className="rounded-xl bg-white/[0.06] px-4 py-2 text-xs font-bold text-slate-200 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12] disabled:opacity-50"
            >
              {testing ? 'Menguji Koneksi...' : 'Uji Koneksi'}
            </button>
            <button
              type="button"
              onClick={handleResetUrl}
              className="px-2 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Kembalikan Default
            </button>

            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" /> Tersimpan!
              </span>
            )}
          </div>
        </form>

        {testResult && (
          <div
            role={testResult.success ? 'status' : 'alert'}
            className={`flex items-start gap-2.5 rounded-2xl border p-4 text-xs font-semibold ${
              testResult.success
                ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200'
                : 'border-amber-400/30 bg-amber-500/12 text-amber-200'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-400" />
            )}
            <div>{testResult.message}</div>
          </div>
        )}
      </section>

      {/* Google Sheets Structure Guide */}
      <section className="surface-card space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3.5 text-sm font-extrabold text-white">
          <span className="icon-halo flex h-8 w-8 items-center justify-center rounded-full bg-indigo-400/15 text-indigo-300">
            <Database aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>Struktur Tab Google Spreadsheet</span>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-slate-300">
          <p>
            Pastikan file Google Spreadsheet Anda memiliki tab berikut (kolom{' '}
            <code className="text-cyan-300">Face Descriptor</code> &amp;{' '}
            <code className="text-cyan-300">Face Mesh 3D</code> dibuat otomatis saat merekam wajah):
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="surface-subcard rounded-2xl p-4">
              <div className="mb-1 font-bold text-white">Sheet &quot;Admin&quot;</div>
              <div className="font-mono text-[11px] text-cyan-300">
                Username | Password | Nama | Role
              </div>
            </div>

            <div className="surface-subcard rounded-2xl p-4">
              <div className="mb-1 font-bold text-white">Sheet &quot;Siswa&quot;</div>
              <div className="font-mono text-[11px] leading-relaxed text-cyan-300">
                Nomor QR | Nama | Kelas | No_Ortu | Face Descriptor | Face Mesh 3D
              </div>
            </div>

            <div className="surface-subcard rounded-2xl p-4">
              <div className="mb-1 font-bold text-white">Sheet &quot;Presensi&quot;</div>
              <div className="font-mono text-[11px] leading-relaxed text-cyan-300">
                ID | Tanggal | Jam | Nomor QR | Nama | Kelas | Status | Metode | Keterangan
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reset & Maintenance */}
      <section className="surface-card space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3.5 text-sm font-extrabold text-white">
          <span className="icon-halo flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/15 text-rose-300">
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>Pemeliharaan Cache Lokal</span>
        </div>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold text-white">Bersihkan Cache Perangkat Ini</div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Menghapus salinan cache daftar siswa lokal dan memuat ulang data segar dari server.
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetData}
            className="shrink-0 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 ring-1 ring-inset ring-rose-400/30 transition hover:bg-rose-500/25"
          >
            Reset Cache Lokal
          </button>
        </div>
      </section>
    </div>
  );
};
