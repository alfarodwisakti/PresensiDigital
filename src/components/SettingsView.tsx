import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  SlidersHorizontal,
  Volume2
} from 'lucide-react';
import {
  resetDatabaseToDefault,
  DEFAULT_KELAS
} from '../services/api';
import {
  isStudioVoiceEnabled,
  isThankYouPhraseEnabled,
  setStudioVoiceEnabled,
  setThankYouPhraseEnabled,
  speakAttendanceDuplicate,
  speakAttendanceSuccess,
  speakStudentSpinCall,
  STUDENT_VOICE_CLIPS
} from '../services/voiceService';

export const SettingsView: React.FC = () => {
  // Studio Voice 8.G State (Offline MP3 Model)
  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(isStudioVoiceEnabled());
  const [includeThanks, setIncludeThanksState] = useState<boolean>(isThankYouPhraseEnabled());
  const [previewStudent, setPreviewStudent] = useState<string>(
    STUDENT_VOICE_CLIPS[3]?.label || STUDENT_VOICE_CLIPS[0].label
  );

  const handleToggleVoice = (checked: boolean) => {
    setVoiceEnabledState(checked);
    setStudioVoiceEnabled(checked);
  };

  const handleToggleThanks = (checked: boolean) => {
    setIncludeThanksState(checked);
    setThankYouPhraseEnabled(checked);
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
          Koneksi &amp; Pengaturan Sistem
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Data operasional tersimpan di Supabase. Google Spreadsheet hanya menerima salinan sinkronisasi.
        </p>
      </header>

      {/* Studio Voice Model Kelas 8.G (Zero API Key) */}
      <section className="surface-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
            <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
              <Volume2 aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>Model Suara Kelas {DEFAULT_KELAS} (Presensi &amp; Roda Spin)</span>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
              voiceEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-slate-300 bg-slate-100 text-slate-700'
            }`}
          >
            {voiceEnabled ? 'Aktif · Lokal Tanpa API Key (32 Siswa)' : 'Nonaktif'}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="studioVoiceStudentSelect"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Pilih Nama Siswa untuk Uji Suara
            </label>
            <select
              id="studioVoiceStudentSelect"
              value={previewStudent}
              onChange={(e) => setPreviewStudent(e.target.value)}
              className="control-input min-h-11 w-full px-3.5 py-2.5 text-xs font-bold text-slate-900 sm:text-sm"
            >
              {STUDENT_VOICE_CLIPS.map((clip, index) => (
                <option key={clip.id} value={clip.label}>
                  {String(index + 1).padStart(2, '0')}. {clip.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-600">
              Rekaman suara asli ke-32 siswa Kelas 8.G beserta kalimat konfirmasi presensi tertanam langsung di aplikasi sehingga berbunyi instan tanpa membutuhkan API Key maupun kuota internet tambahan.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => handleToggleVoice(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700"
              />
              <span>Aktifkan suara pada seluruh Presensi (Wajah, QR, Manual, Daring, Mapel) &amp; Roda Spin</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
              <input
                type="checkbox"
                checked={includeThanks}
                disabled={!voiceEnabled}
                onChange={(e) => handleToggleThanks(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700 disabled:opacity-50"
              />
              <span>Sertakan ucapan &quot;Terima kasih!&quot; setelah &quot;Presensi berhasil!&quot;</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!voiceEnabled}
              onClick={() => void speakAttendanceSuccess(previewStudent)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-45"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Uji Suara Presensi</span>
            </button>
            <button
              type="button"
              disabled={!voiceEnabled}
              onClick={() => void speakStudentSpinCall(previewStudent)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-900 transition hover:bg-sky-100 disabled:opacity-45"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5 text-sky-700" />
              <span>Uji Suara Spin</span>
            </button>
            <button
              type="button"
              disabled={!voiceEnabled}
              onClick={() => void speakAttendanceDuplicate(previewStudent)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-45"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5 text-slate-700" />
              <span>Uji Scan Ulang (&quot;Hebat!&quot;)</span>
            </button>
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
            className="min-h-11 shrink-0 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 active:bg-rose-200"
          >
            Reset Cache Lokal
          </button>
        </div>
      </section>
    </div>
  );
};
