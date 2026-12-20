import {
  checkAndApplySilentOtaUpdate,
  getOtaUpdateDetails,
  saveBase64FileNatively,
  type OtaUpdateDetails
} from '../services/nativeBridge';
import React, { useEffect, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  KeyRound,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Trash2,
  Upload,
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
import {
  getFaceGallerySyncStatus,
  subscribeFaceGallery,
  syncFaceGalleryNow,
  type FaceGallerySyncStatus
} from '../services/faceGalleryMatcher';
import type { StaffAccount } from '../types';

interface SettingsViewProps {
  canManageStaff?: boolean;
  currentUsername?: string;
}

interface ParsedImportRow {
  nama: string;
  username: string;
  password: string;
  role: 'teacher' | 'admin';
  error?: string;
}

interface BulkImportSummary {
  created: number;
  skipped: number;
  failed: number;
  results: Array<{
    username: string;
    nama: string;
    status: 'created' | 'skipped' | 'failed';
    message?: string;
  }>;
}

const USERNAME_REGEX = /^[a-z0-9._-]{3,64}$/;

function pickCellValue(row: Record<string, unknown>, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const found = entries.find(
      ([key]) => key.trim().toLowerCase().replace(/[^a-z0-9]/g, '') === candidate
    );
    if (found && found[1] !== undefined && found[1] !== null) {
      const value = String(found[1]).trim();
      if (value) return value;
    }
  }
  return '';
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

  // Import Massal Data Guru (Excel / CSV)
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [importRows, setImportRows] = useState<ParsedImportRow[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [importing, setImporting] = useState<boolean>(false);
  const [importSummary, setImportSummary] = useState<BulkImportSummary | null>(null);

  // Status Salinan Data Wajah Lokal di HP
  const [faceSyncStatus, setFaceSyncStatus] = useState<FaceGallerySyncStatus>(() =>
    getFaceGallerySyncStatus(DEFAULT_KELAS)
  );
  const [faceSyncing, setFaceSyncing] = useState<boolean>(false);

  useEffect(() => {
    return subscribeFaceGallery(DEFAULT_KELAS, (next) => setFaceSyncStatus(next));
  }, []);

  const handleManualFaceSync = async () => {
    if (faceSyncing) return;
    setFaceSyncing(true);
    try {
      const next = await syncFaceGalleryNow(DEFAULT_KELAS);
      setFaceSyncStatus(next);
    } finally {
      setFaceSyncing(false);
    }
  };

  // Rincian Pembaruan OTA Live Update
  const [otaDetails, setOtaDetails] = useState<OtaUpdateDetails | null>(null);
  const [otaLoading, setOtaLoading] = useState<boolean>(false);
  const [otaApplying, setOtaApplying] = useState<boolean>(false);
  const [otaApplyMessage, setOtaApplyMessage] = useState<string | null>(null);

  const loadOtaDetails = async () => {
    setOtaLoading(true);
    try {
      const details = await getOtaUpdateDetails();
      setOtaDetails(details);
    } finally {
      setOtaLoading(false);
    }
  };

  useEffect(() => {
    void loadOtaDetails();
  }, []);

  const handleApplyOtaNow = async () => {
    if (otaApplying) return;
    setOtaApplying(true);
    setOtaApplyMessage('Memeriksa & mengunduh paket OTA terbaru...');
    let lastError: string | null = null;
    try {
      const applied = await checkAndApplySilentOtaUpdate(
        (msg) => {
          if (msg) setOtaApplyMessage(msg);
        },
        (progress) => {
          if (progress.state === 'downloading' && progress.totalBytes > 0) {
            const dlMb = (progress.downloadedBytes / (1024 * 1024)).toFixed(1).replace('.', ',');
            const totMb = (progress.totalBytes / (1024 * 1024)).toFixed(1).replace('.', ',');
            setOtaApplyMessage(`Mengunduh OTA: ${dlMb} dari ${totMb} MB (${progress.percent}%)...`);
          } else if (progress.state === 'installing') {
            setOtaApplyMessage('Menerapkan paket OTA & memuat ulang aplikasi...');
          } else if (progress.state === 'error') {
            lastError = progress.message || 'Gagal mengunduh atau menerapkan paket OTA.';
          }
        }
      );
      if (applied) {
        setOtaApplyMessage('Pembaruan OTA berhasil diterapkan. Memuat ulang aplikasi...');
      } else if (lastError) {
        setOtaApplyMessage(`Pembaruan OTA gagal: ${lastError}`);
        await loadOtaDetails();
      } else {
        setOtaApplyMessage('Aplikasi sudah menggunakan versi OTA terbaru.');
        await loadOtaDetails();
      }
    } finally {
      setOtaApplying(false);
    }
  };

  const formatOtaDate = (iso: string | null): string => {
    if (!iso) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const formatOtaSize = (bytes: number | null): string => {
    if (!bytes || bytes <= 0) return '-';
    return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
  };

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

  const handleDownloadTeacherTemplate = () => {
    const sampleRows = [
      {
        Nama: 'Riska Maharani, S.Pd.',
        Username: 'riska.maharani',
        Password: 'Riska@8G41',
        Role: 'teacher'
      },
      {
        Nama: 'Idal, M.Pd.',
        Username: 'idal',
        Password: 'Idal@8G27',
        Role: 'teacher'
      }
    ];
    const worksheet = XLSX.utils.json_to_sheet(sampleRows);
    worksheet['!cols'] = [{ wch: 28 }, { wch: 20 }, { wch: 16 }, { wch: 12 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Guru');
    const base64Workbook = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' }) as string;
    void saveBase64FileNatively('template-import-guru.xlsx', base64Workbook, 'Template Import Guru', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .then((handled) => {
        if (!handled) {
          XLSX.writeFile(workbook, 'template-import-guru.xlsx');
        }
      })
      .catch(() => {
        XLSX.writeFile(workbook, 'template-import-guru.xlsx');
      });
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStaffError('');
    setStaffSuccess('');
    setImportSummary(null);
    setImportFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setStaffError('File tidak memiliki lembar kerja (sheet).');
        setImportRows([]);
        return;
      }
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[firstSheetName],
        { defval: '' }
      );
      if (rawRows.length === 0) {
        setStaffError('File kosong. Pastikan ada kolom Nama, Username, Password, dan Role.');
        setImportRows([]);
        return;
      }

      const parsed: ParsedImportRow[] = rawRows
        .map((row) => {
          const nama = pickCellValue(row, ['nama', 'namalengkap', 'namaguru', 'guru', 'name']);
          const username = pickCellValue(row, ['username', 'user', 'akun', 'namapengguna']).toLowerCase();
          const password = pickCellValue(row, ['password', 'katasandi', 'sandi', 'katasandiawal', 'pass']);
          const rawRole = pickCellValue(row, ['role', 'peran']).toLowerCase();
          const role: 'teacher' | 'admin' = rawRole === 'admin' ? 'admin' : 'teacher';

          let error: string | undefined;
          if (!nama) error = 'Nama kosong';
          else if (!USERNAME_REGEX.test(username)) error = 'Username tidak valid';
          else if (password.length < 6) error = 'Password < 6 karakter';
          else if (rawRole && !['teacher', 'guru', 'admin'].includes(rawRole)) {
            error = 'Role harus teacher/guru/admin';
          }

          return { nama, username, password, role, error };
        })
        .filter((row) => row.nama || row.username || row.password);

      if (parsed.length === 0) {
        setStaffError('Tidak ada baris data guru yang terbaca dari file.');
      }
      setImportRows(parsed);
    } catch {
      setStaffError('Gagal membaca file Excel/CSV. Pastikan format file valid.');
      setImportRows([]);
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleRunBulkImport = async () => {
    const validRows = importRows.filter((row) => !row.error);
    if (validRows.length === 0) {
      setStaffError('Tidak ada baris valid untuk diimpor.');
      return;
    }

    setImporting(true);
    setStaffError('');
    setStaffSuccess('');
    setImportSummary(null);
    try {
      const res = await callAPI('bulkCreateStaffAccounts', {
        accounts: validRows.map(({ nama, username, password, role }) => ({
          nama,
          username,
          password,
          role
        }))
      });
      if (res.success && res.data) {
        const summary = res.data as BulkImportSummary;
        setImportSummary(summary);
        setStaffSuccess(
          `Impor selesai: ${summary.created} berhasil dibuat, ${summary.skipped} dilewati (sudah ada), ${summary.failed} gagal.`
        );
        setImportRows([]);
        setImportFileName('');
        await loadStaffAccounts();
      } else {
        setStaffError(res.message || 'Gagal mengimpor data guru.');
      }
    } catch {
      setStaffError('Terjadi kesalahan saat mengimpor data guru ke Supabase.');
    } finally {
      setImporting(false);
    }
  };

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

  const validImportCount = importRows.filter((row) => !row.error).length;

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
            Tambahkan akun Guru dan Admin satu per satu atau impor massal lewat Excel/CSV cukup dengan username dan kata sandi tanpa perlu menyalin UID.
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

          {/* Import Massal Data Guru (Excel / CSV) */}
          <div className="surface-subcard space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                <FileSpreadsheet aria-hidden="true" className="h-4 w-4 text-emerald-700" />
                <span>Import Massal Data Guru (Excel / CSV)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTeacherTemplate}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Unduh Template (.xlsx)</span>
                </button>
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Pilih File Excel / CSV</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => void handleImportFileChange(e)}
                  className="hidden"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-600">
              Format kolom: <code className="font-mono font-bold">Nama</code>,{' '}
              <code className="font-mono font-bold">Username</code>,{' '}
              <code className="font-mono font-bold">Password</code>, dan{' '}
              <code className="font-mono font-bold">Role</code> (opsional, default{' '}
              <code className="font-mono">teacher</code>).
            </p>

            {importRows.length > 0 && (
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Pratinjau {importFileName} ({validImportCount}/{importRows.length} baris valid)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setImportRows([]);
                        setImportFileName('');
                      }}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={importing || validImportCount === 0}
                      onClick={() => void handleRunBulkImport()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{importing ? 'Mengimpor...' : `Import ${validImportCount} Akun`}</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-56 overflow-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-bold text-slate-600">
                      <tr>
                        <th className="px-3 py-2">Nama</th>
                        <th className="px-3 py-2">Username</th>
                        <th className="px-3 py-2">Peran</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importRows.map((row, idx) => (
                        <tr key={`${row.username}-${idx}`}>
                          <td className="px-3 py-1.5 font-semibold text-slate-900">{row.nama || '-'}</td>
                          <td className="px-3 py-1.5 font-mono text-slate-700">{row.username || '-'}</td>
                          <td className="px-3 py-1.5">{row.role === 'admin' ? 'Admin' : 'Guru'}</td>
                          <td className="px-3 py-1.5">
                            {row.error ? (
                              <span className="font-bold text-rose-700">{row.error}</span>
                            ) : (
                              <span className="font-bold text-emerald-700">Siap impor</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {importSummary && importSummary.results.some((r) => r.status !== 'created') && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 space-y-1">
                <div className="font-bold">Catatan baris yang dilewati / gagal:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {importSummary.results
                    .filter((r) => r.status !== 'created')
                    .map((r, i) => (
                      <li key={`${r.username}-${i}`}>
                        <span className="font-mono font-bold">{r.username}</span>: {r.message || r.status}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>

          {/* Tambah Satuan */}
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

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold text-slate-900">
              Data Wajah Lokal di Perangkat ({faceSyncStatus.count} siswa tersimpan)
            </div>
            <div className="mt-0.5 text-xs text-slate-600">
              Otomatis diperbarui dari Supabase setiap perangkat online. Terakhir sinkron:{' '}
              <span className="font-semibold text-slate-800">
                {faceSyncStatus.loadedAt
                  ? formatOtaDate(new Date(faceSyncStatus.loadedAt).toISOString())
                  : 'Belum tersinkron'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={faceSyncing}
            onClick={() => void handleManualFaceSync()}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-800 disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`h-3.5 w-3.5 ${faceSyncing ? 'animate-spin' : ''}`} />
            <span>{faceSyncing ? 'Menyinkronkan...' : 'Sinkronkan Wajah'}</span>
          </button>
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

      {/* Rincian Pembaruan OTA Live Update */}
      <section className="surface-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
            <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${otaLoading || otaApplying ? 'animate-spin' : ''}`}
              />
            </span>
            <span>Rincian Pembaruan OTA Live Update</span>
          </div>

          {otaDetails && (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${
                otaDetails.hasUpdate
                  ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                  : otaDetails.platform === 'web'
                    ? 'bg-sky-50 text-sky-800 ring-1 ring-sky-200'
                    : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              }`}
            >
              {otaDetails.hasUpdate
                ? 'Pembaruan Tersedia'
                : otaDetails.platform === 'web'
                  ? 'Mode Web (Otomatis Terkini)'
                  : 'Sudah Versi Terbaru'}
            </span>
          )}
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          OTA Live Update memperbarui tampilan dan logika aplikasi secara otomatis dari rilis{' '}
          <span className="font-semibold text-slate-800">ota-latest</span> tanpa perlu menginstal ulang file APK.
        </p>

        {otaDetails?.error && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{otaDetails.error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Platform Berjalan
            </div>
            <div className="mt-1 text-xs font-bold text-slate-900">
              {otaDetails?.platform === 'apk'
                ? 'Aplikasi Android (APK)'
                : 'Browser Web (Cloudflare Pages)'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Versi Aktif di Perangkat
            </div>
            <div className="mt-1 break-all font-mono text-xs font-bold text-slate-900">
              {otaDetails?.activeVersion || (otaLoading ? 'Memeriksa...' : '-')}
            </div>
            {otaDetails && otaDetails.activeVersion !== otaDetails.builtinVersion && (
              <div className="mt-0.5 text-[11px] text-slate-500">
                Bawaan APK: <span className="font-mono">{otaDetails.builtinVersion}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Versi OTA Terbaru (Server)
            </div>
            <div className="mt-1 break-all font-mono text-xs font-bold text-sky-900">
              {otaDetails?.remoteVersion || (otaLoading ? 'Memeriksa...' : '-')}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Waktu Rilis &amp; Ukuran Paket
            </div>
            <div className="mt-1 text-xs font-bold text-slate-900">
              {formatOtaDate(otaDetails?.remotePublishedAt ?? null)}
              {otaDetails?.bundleSizeBytes ? ` · ${formatOtaSize(otaDetails.bundleSizeBytes)}` : ''}
            </div>
          </div>
        </div>

        {otaDetails?.remoteNotes && (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Catatan Rilis OTA Terbaru
            </div>
            <div className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
              {otaDetails.remoteNotes}
            </div>
          </div>
        )}

        {otaApplyMessage && (() => {
          const isOtaErr = /gagal|failed|error/i.test(otaApplyMessage);
          return (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                isOtaErr
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : 'border-sky-200 bg-sky-50 text-sky-900'
              }`}
            >
              {isOtaErr ? (
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
              )}
              <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{otaApplyMessage}</span>
            </div>
          );
        })()}

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="text-[11px] text-slate-500">
            Terakhir diperiksa: {formatOtaDate(otaDetails?.checkedAt ?? null)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={otaLoading || otaApplying}
              onClick={() => void loadOtaDetails()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw aria-hidden="true" className={`h-3.5 w-3.5 ${otaLoading ? 'animate-spin' : ''}`} />
              <span>{otaLoading ? 'Memeriksa...' : 'Periksa Pembaruan'}</span>
            </button>
            {otaDetails?.platform === 'apk' && otaDetails.hasUpdate && (
              <button
                type="button"
                disabled={otaApplying}
                onClick={() => void handleApplyOtaNow()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{otaApplying ? 'Menerapkan OTA...' : 'Terapkan OTA Sekarang'}</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
