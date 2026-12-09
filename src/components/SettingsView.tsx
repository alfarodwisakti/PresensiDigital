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
      let message = 'Koneksi ke Google Apps Script berhasil terhubung.';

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
          `Server mengembalikan status HTTP ${res.status}. Pastikan URL Web App benar dan akses diatur ke Anyone.`;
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
        message: `Tidak dapat terhubung ke Google Apps Script. Periksa URL Web App dan setelan akses Anyone. Detail: ${err?.message || 'Unknown error'}`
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
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <SlidersHorizontal aria-hidden="true" className="h-7 w-7 text-sky-700" />
          Koneksi &amp; Panduan Sistem
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Pengaturan endpoint Google Apps Script Web App dan struktur tab Google Spreadsheet.
        </p>
      </header>

      {/* URL Endpoint Configuration */}
      <section className="surface-card space-y-4 p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5 text-sm font-extrabold text-slate-900">
          <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
            <Link2 aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>URL Web App Google Apps Script</span>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label
              htmlFor="gasEndpointInput"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              API Endpoint URL
            </label>
            <input
              id="gasEndpointInput"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="control-input min-h-[44px] w-full px-3.5 py-2.5 font-mono text-xs font-medium sm:text-sm"
              required
            />
            <p className="mt-1.5 text-xs text-slate-600">
              Salin URL dari menu <strong className="text-slate-900">Deploy &gt; Manage deployments</strong> pada Google Apps Script Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900"
            >
              Simpan URL
            </button>
            <button
              type="button"
              onClick={() => void handleTestConnection()}
              disabled={testing}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {testing ? 'Menguji Koneksi...' : 'Uji Koneksi'}
            </button>
            <button
              type="button"
              onClick={handleResetUrl}
              className="min-h-[42px] rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              Kembalikan Default
            </button>

            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" /> Tersimpan
              </span>
            )}
          </div>
        </form>

        {testResult && (
          <div
            role={testResult.success ? 'status' : 'alert'}
            className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs font-semibold ${
              testResult.success
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-700" />
            )}
            <div>{testResult.message}</div>
          </div>
        )}
      </section>

      {/* Google Sheets Structure Guide */}
      <section className="surface-card space-y-4 p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5 text-sm font-extrabold text-slate-900">
          <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
            <Database aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>Struktur Tab Google Spreadsheet</span>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-slate-700">
          <p>
            Pastikan file Google Spreadsheet Anda memiliki tab berikut (kolom{' '}
            <code className="rounded bg-sky-50 px-1.5 py-0.5 font-mono font-bold text-sky-900">
              Face Descriptor
            </code>{' '}
            &amp;{' '}
            <code className="rounded bg-sky-50 px-1.5 py-0.5 font-mono font-bold text-sky-900">
              Face Mesh 3D
            </code>{' '}
            dibuat otomatis saat merekam wajah):
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="surface-subcard p-4">
              <div className="mb-1 font-bold text-slate-900">Tab Admin</div>
              <div className="font-mono text-[11px] font-semibold text-sky-900">
                Username | Password | Nama | Role
              </div>
            </div>

            <div className="surface-subcard p-4">
              <div className="mb-1 font-bold text-slate-900">Tab Siswa</div>
              <div className="font-mono text-[11px] leading-relaxed font-semibold text-sky-900">
                Nomor QR | Nama | Kelas | No_Ortu | Face Descriptor | Face Mesh 3D
              </div>
            </div>

            <div className="surface-subcard p-4">
              <div className="mb-1 font-bold text-slate-900">Tab Presensi</div>
              <div className="font-mono text-[11px] leading-relaxed font-semibold text-sky-900">
                ID | Tanggal | Jam | Nomor QR | Nama | Kelas | Status | Metode | Keterangan
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reset & Maintenance */}
      <section className="surface-card space-y-4 p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5 text-sm font-extrabold text-slate-900">
          <span className="icon-halo flex h-8 w-8 items-center justify-center bg-rose-50 text-rose-700 ring-1 ring-rose-200">
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>Pemeliharaan Cache Lokal</span>
        </div>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold text-slate-900">Bersihkan Cache Perangkat Ini</div>
            <div className="mt-0.5 text-xs text-slate-600">
              Menghapus salinan cache daftar siswa lokal dan memuat ulang data segar dari server.
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetData}
            className="min-h-[42px] shrink-0 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 active:bg-rose-200"
          >
            Reset Cache Lokal
          </button>
        </div>
      </section>
    </div>
  );
};
