import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Pencil,
  Play,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  X
} from 'lucide-react';
import {
  callAPI,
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
import type { StaffAccount } from '../types';

interface SettingsViewProps {
  canManageStaff?: boolean;
  currentUsername?: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  canManageStaff = false,
  currentUsername = ''
}) => {
  // Studio Voice 8.G State (Offline MP3 Model)
  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(isStudioVoiceEnabled());
  const [includeThanks, setIncludeThanksState] = useState<boolean>(isThankYouPhraseEnabled());
  const [previewStudent, setPreviewStudent] = useState<string>(
    STUDENT_VOICE_CLIPS[3]?.label || STUDENT_VOICE_CLIPS[0].label
  );

  // Manajemen Akun Petugas (Username & Password tanpa UID)
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [staffLoading, setStaffLoading] = useState<boolean>(false);
  const [staffSubmitting, setStaffSubmitting] = useState<boolean>(false);
  const [staffError, setStaffError] = useState<string>('');
  const [staffSuccess, setStaffSuccess] = useState<string>('');

  const [newNama, setNewNama] = useState<string>('');
  const [newUsername, setNewUsername] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [newRole, setNewRole] = useState<'teacher' | 'admin'>('teacher');

  const [editingUsername, setEditingUsername] = useState<string | null>(null);
  const [editNama, setEditNama] = useState<string>('');
  const [editRole, setEditRole] = useState<'teacher' | 'admin'>('teacher');
  const [editPassword, setEditPassword] = useState<string>('');

  const normalizedCurrentUsername = currentUsername.trim().toLowerCase();

  const loadStaffAccounts = async () => {
    if (!canManageStaff) return;
    setStaffLoading(true);
    setStaffError('');
    try {
      const res = await callAPI('getStaffAccounts');
      if (res.success && Array.isArray(res.data)) {
        setStaffAccounts(res.data as StaffAccount[]);
      } else {
        setStaffError(res.message || 'Gagal memuat daftar akun petugas.');
      }
    } catch {
      setStaffError('Tidak dapat terhubung ke layanan manajemen akun Supabase.');
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
    if (canManageStaff) {
      void loadStaffAccounts();
    }
  }, [canManageStaff]);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffError('');
    setStaffSuccess('');
    setStaffSubmitting(true);
    try {
      const cleanUsername = newUsername.trim().toLowerCase();
      const res = await callAPI('createStaffAccount', {
        nama: newNama.trim(),
        username: cleanUsername,
        password: newPassword,
        role: newRole
      });
      if (res.success) {
        setStaffSuccess(`Akun "${cleanUsername}" (${newRole === 'admin' ? 'Admin' : 'Guru'}) berhasil dibuat.`);
        setNewNama('');
        setNewUsername('');
        setNewPassword('');
        setNewRole('teacher');
        await loadStaffAccounts();
      } else {
        setStaffError(res.message || 'Gagal membuat akun petugas.');
      }
    } catch {
      setStaffError('Terjadi kesalahan saat membuat akun petugas.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const startEditStaff = (account: StaffAccount) => {
    setEditingUsername(account.username);
    setEditNama(account.nama);
    setEditRole(account.role);
    setEditPassword('');
    setStaffError('');
    setStaffSuccess('');
  };

  const cancelEditStaff = () => {
    setEditingUsername(null);
    setEditNama('');
    setEditPassword('');
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUsername) return;
    setStaffError('');
    setStaffSuccess('');
    setStaffSubmitting(true);
    try {
      const res = await callAPI('updateStaffAccount', {
        username: editingUsername,
        nama: editNama.trim(),
        role: editRole,
        ...(editPassword ? { password: editPassword } : {})
      });
      if (res.success) {
        setStaffSuccess(`Akun "${editingUsername}" berhasil diperbarui.`);
        cancelEditStaff();
        await loadStaffAccounts();
      } else {
        setStaffError(res.message || 'Gagal memperbarui akun petugas.');
      }
    } catch {
      setStaffError('Terjadi kesalahan saat memperbarui akun petugas.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleDeleteStaff = async (account: StaffAccount) => {
    if (!confirm(`Hapus akun "${account.username}" (${account.nama}) secara permanen?`)) return;
    setStaffError('');
    setStaffSuccess('');
    setStaffSubmitting(true);
    try {
      const res = await callAPI('deleteStaffAccount', { username: account.username });
      if (res.success) {
        setStaffSuccess(`Akun "${account.username}" berhasil dihapus.`);
        if (editingUsername === account.username) cancelEditStaff();
        await loadStaffAccounts();
      } else {
        setStaffError(res.message || 'Gagal menghapus akun petugas.');
      }
    } catch {
      setStaffError('Terjadi kesalahan saat menghapus akun petugas.');
    } finally {
      setStaffSubmitting(false);
    }
  };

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

      {/* Manajemen Akun Petugas Tanpa UID (Khusus Admin) */}
      {canManageStaff && (
        <section className="surface-card space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 pb-3.5">
            <div className="flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
              <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                <Users aria-hidden="true" className="h-4 w-4" />
              </span>
              <span>Manajemen Akun Petugas (Admin &amp; Guru)</span>
            </div>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-800">
              Username &amp; Kata Sandi Otomatis Tanpa UID
            </span>
          </div>

          <p className="text-xs text-slate-600">
            Tambahkan atau perbarui akun Guru dan Admin cukup menggunakan username dan kata sandi. Sistem secara otomatis membuat kredensial di Supabase Auth tanpa perlu menyalin UID.
          </p>

          {staffError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-900"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{staffError}</span>
            </div>
          )}

          {staffSuccess && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900"
            >
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{staffSuccess}</span>
            </div>
          )}

          <form onSubmit={handleCreateStaff} className="surface-subcard grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="staffNewNama" className="mb-1 block text-xs font-bold text-slate-800">
                Nama Lengkap
              </label>
              <input
                id="staffNewNama"
                type="text"
                value={newNama}
                onChange={(e) => setNewNama(e.target.value)}
                placeholder="Contoh: Ibu Siti Rahma"
                className="control-input min-h-10 w-full px-3 py-2 text-xs font-medium text-slate-900 sm:text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="staffNewUsername" className="mb-1 block text-xs font-bold text-slate-800">
                Username Login
              </label>
              <input
                id="staffNewUsername"
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Contoh: guru.matematika"
                className="control-input min-h-10 w-full px-3 py-2 text-xs font-medium text-slate-900 sm:text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="staffNewPassword" className="mb-1 block text-xs font-bold text-slate-800">
                Kata Sandi (min. 6 karakter)
              </label>
              <input
                id="staffNewPassword"
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="control-input min-h-10 w-full px-3 py-2 text-xs font-medium text-slate-900 sm:text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="staffNewRole" className="mb-1 block text-xs font-bold text-slate-800">
                Peran Akun
              </label>
              <select
                id="staffNewRole"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'teacher' | 'admin')}
                className="control-input min-h-10 w-full px-3 py-2 text-xs font-bold text-slate-900 sm:text-sm"
              >
                <option value="teacher">Guru (teacher)</option>
                <option value="admin">Admin (admin)</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex justify-end pt-1">
              <button
                type="submit"
                disabled={staffSubmitting}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
              >
                <UserPlus aria-hidden="true" className="h-4 w-4" />
                <span>{staffSubmitting ? 'Menyimpan...' : 'Tambah Akun Petugas'}</span>
              </button>
            </div>
          </form>

          {editingUsername && (
            <form
              onSubmit={handleUpdateStaff}
              className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-950">
                  <KeyRound aria-hidden="true" className="h-4 w-4 text-amber-700" />
                  <span>Ubah Akun &quot;{editingUsername}&quot;</span>
                </div>
                <button
                  type="button"
                  onClick={cancelEditStaff}
                  className="rounded-lg p-1 text-amber-800 hover:bg-amber-100"
                  aria-label="Batal ubah akun"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="staffEditNama" className="mb-1 block text-xs font-bold text-slate-800">
                    Nama Lengkap
                  </label>
                  <input
                    id="staffEditNama"
                    type="text"
                    value={editNama}
                    onChange={(e) => setEditNama(e.target.value)}
                    className="control-input min-h-10 w-full px-3 py-2 text-xs font-medium text-slate-900"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="staffEditRole" className="mb-1 block text-xs font-bold text-slate-800">
                    Peran
                  </label>
                  <select
                    id="staffEditRole"
                    value={editRole}
                    disabled={editingUsername === normalizedCurrentUsername}
                    onChange={(e) => setEditRole(e.target.value as 'teacher' | 'admin')}
                    className="control-input min-h-10 w-full px-3 py-2 text-xs font-bold text-slate-900 disabled:opacity-60"
                  >
                    <option value="teacher">Guru (teacher)</option>
                    <option value="admin">Admin (admin)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="staffEditPassword" className="mb-1 block text-xs font-bold text-slate-800">
                    Kata Sandi Baru (opsional)
                  </label>
                  <input
                    id="staffEditPassword"
                    type="password"
                    minLength={6}
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Kosongkan jika tetap"
                    className="control-input min-h-10 w-full px-3 py-2 text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={cancelEditStaff}
                  className="min-h-9 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={staffSubmitting}
                  className="min-h-9 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {staffSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Daftar Akun Terdaftar ({staffAccounts.length})
              </h2>
              <button
                type="button"
                onClick={() => void loadStaffAccounts()}
                disabled={staffLoading}
                className="text-xs font-bold text-sky-700 hover:text-sky-900 disabled:opacity-50"
              >
                {staffLoading ? 'Memuat...' : 'Muat Ulang'}
              </button>
            </div>

            {staffLoading && staffAccounts.length === 0 ? (
              <p className="text-xs text-slate-500">Memuat daftar akun petugas...</p>
            ) : staffAccounts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                Belum ada akun petugas terdaftar atau fungsi <code className="font-mono">staff-accounts</code> belum di-deploy di Supabase.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {staffAccounts.map((account) => {
                  const isSelf = account.username.toLowerCase() === normalizedCurrentUsername;
                  return (
                    <div
                      key={account.username}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-slate-900">
                            {account.nama}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              account.role === 'admin'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            <Shield aria-hidden="true" className="h-3 w-3" />
                            {account.role === 'admin' ? 'Admin' : 'Guru'}
                          </span>
                          {isSelf && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              Akun Anda
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-slate-600">
                          @{account.username}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditStaff(account)}
                          disabled={staffSubmitting}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteStaff(account)}
                          disabled={staffSubmitting || isSelf}
                          title={isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus akun'}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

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
