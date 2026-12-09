import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Dices,
  Download,
  Edit3,
  RefreshCw,
  ScanFace,
  Search,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import { callAPI, DEFAULT_KELAS } from '../services/api';
import { Siswa } from '../types';
import { FaceEnrollmentCamera } from './FaceEnrollmentCamera';

export const SiswaView: React.FC = () => {
  const studentFormRef = useRef<HTMLDivElement | null>(null);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [nomorQr, setNomorQr] = useState('');
  const [nama, setNama] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [faceMesh3d, setFaceMesh3d] = useState<number[] | null>(null);
  const [faceRegistered, setFaceRegistered] = useState(false);
  const [faceMeshRegistered, setFaceMeshRegistered] = useState(false);
  const [faceDescriptorChanged, setFaceDescriptorChanged] = useState(false);
  const [faceConsent, setFaceConsent] = useState(false);
  const [showFaceCamera, setShowFaceCamera] = useState(false);
  const [quickEnrollmentTarget, setQuickEnrollmentTarget] = useState<Siswa | null>(null);
  const [quickEnrollmentConsent, setQuickEnrollmentConsent] = useState(false);
  const [quickEnrollmentSaving, setQuickEnrollmentSaving] = useState(false);
  const quickEnrollmentTargetRef = useRef<Siswa | null>(null);

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<Siswa | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Quick Random Caller
  const [randomPick, setRandomPick] = useState<Siswa | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const getFaceSaveVerificationError = (
    students: Siswa[] | null,
    studentQr: string
  ): string | null => {
    if (!students) {
      return 'Permintaan simpan berhasil, tetapi daftar siswa gagal dimuat ulang untuk memverifikasi data wajah.';
    }
    const savedStudent = students.find(
      (student) => student.nomorQr.toLowerCase() === studentQr.toLowerCase()
    );
    if (!savedStudent) {
      return 'Permintaan simpan berhasil, tetapi siswa tidak ditemukan saat verifikasi ulang.';
    }
    if (!savedStudent.faceRegistered) {
      return 'Siswa ditemukan, tetapi server belum mengembalikan status data wajah tersimpan. Pastikan deployment Apps Script terbaru aktif.';
    }
    return null;
  };

  const loadSiswa = async (): Promise<Siswa[] | null> => {
    setLoading(true);
    try {
      const res = await callAPI('getDaftarSiswa', { kelas: DEFAULT_KELAS });
      if (res.success && Array.isArray(res.data)) {
        const sorted = [...res.data].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        setSiswaList(sorted);
        return sorted;
      } else {
        showToast(res.message || 'Gagal memuat data siswa', 'error');
      }
    } catch {
      showToast('Terjadi kesalahan jaringan', 'error');
    } finally {
      setLoading(false);
    }
    return null;
  };

  useEffect(() => {
    void loadSiswa();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanQr = nomorQr.trim();
    const cleanNama = nama.trim();

    if (!cleanQr || !cleanNama) {
      setFormError('Nomor QR dan Nama Lengkap wajib diisi.');
      return;
    }

    if (faceDescriptorChanged && faceDescriptor && !faceConsent) {
      setFormError('Persetujuan siswa dan orang tua/wali diperlukan untuk menyimpan data wajah.');
      return;
    }

    if (/\s/.test(cleanQr)) {
      setFormError('Nomor QR tidak boleh mengandung spasi.');
      return;
    }

    if (!isEditing) {
      const exists = siswaList.some((s) => s.nomorQr.toLowerCase() === cleanQr.toLowerCase());
      if (exists) {
        setFormError('Nomor QR ini sudah terdaftar untuk siswa lain.');
        return;
      }
    }

    setSaving(true);
    try {
      const action = isEditing ? 'editSiswa' : 'tambahSiswa';
      const payload: Record<string, unknown> = {
        nomorQr: cleanQr,
        barcode: cleanQr,
        nama: cleanNama,
        kelas: DEFAULT_KELAS
      };
      if (faceDescriptorChanged) {
        payload.faceDescriptor = faceDescriptor;
        payload.faceMesh3d = faceMesh3d;
      }
      const res = await callAPI(action, payload);

      if (res.success) {
        if (faceDescriptorChanged && faceDescriptor) {
          const refreshedStudents = await loadSiswa();
          const verificationError = getFaceSaveVerificationError(refreshedStudents, cleanQr);
          if (verificationError) {
            setFormError(verificationError);
            return;
          }
        } else {
          void loadSiswa();
        }
        showToast(
          isEditing
            ? `Data ${cleanNama} berhasil diperbarui!`
            : `Siswa ${cleanNama} berhasil ditambahkan!`
        );
        resetForm();
      } else {
        setFormError(res.message || 'Gagal menyimpan data.');
      }
    } catch {
      setFormError('Terjadi kesalahan saat menghubungi server.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s: Siswa) => {
    setNomorQr(s.nomorQr);
    setNama(s.nama);
    setIsEditing(true);
    setFormError('');
    setFaceDescriptor(null);
    setFaceMesh3d(null);
    setFaceRegistered(Boolean(s.faceRegistered));
    setFaceMeshRegistered(Boolean(s.faceMeshRegistered));
    setFaceDescriptorChanged(false);
    setFaceConsent(false);
    requestAnimationFrame(() => {
      studentFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const resetForm = () => {
    setNomorQr('');
    setNama('');
    setIsEditing(false);
    setFormError('');
    setFaceDescriptor(null);
    setFaceMesh3d(null);
    setFaceRegistered(false);
    setFaceMeshRegistered(false);
    setFaceDescriptorChanged(false);
    setFaceConsent(false);
    setShowFaceCamera(false);
  };

  const handleFaceCapture = useCallback(async (descriptor: number[], mesh3d?: number[]) => {
    setShowFaceCamera(false);

    const student = quickEnrollmentTargetRef.current;
    if (!student) {
      setFaceDescriptor(descriptor);
      setFaceMesh3d(mesh3d ?? null);
      setFaceDescriptorChanged(true);
      return;
    }

    quickEnrollmentTargetRef.current = null;
    setQuickEnrollmentTarget(null);
    setQuickEnrollmentSaving(true);
    showToast(`3D Face Mesh ${student.nama} tertangkap. Menyimpan data...`);
    try {
      const response = await callAPI('editSiswa', {
        nomorQr: student.nomorQr,
        nama: student.nama,
        kelas: student.kelas || DEFAULT_KELAS,
        faceDescriptor: descriptor,
        faceMesh3d: mesh3d ?? null
      });
      if (!response.success) {
        showToast(response.message || `Gagal menyimpan data wajah ${student.nama}.`, 'error');
        return;
      }
      const refreshedStudents = await loadSiswa();
      const verificationError = getFaceSaveVerificationError(refreshedStudents, student.nomorQr);
      if (verificationError) {
        showToast(verificationError, 'error');
        return;
      }
      showToast(`3D Face Mesh ${student.nama} berhasil direkam.`);
    } catch {
      showToast(`Terjadi kesalahan saat menyimpan data wajah ${student.nama}.`, 'error');
    } finally {
      setQuickEnrollmentSaving(false);
    }
  }, []);

  const openQuickEnrollment = (student: Siswa) => {
    quickEnrollmentTargetRef.current = student;
    setQuickEnrollmentTarget(student);
    setQuickEnrollmentConsent(false);
  };

  const startQuickEnrollmentCamera = () => {
    if (!quickEnrollmentTarget || !quickEnrollmentConsent) return;
    setQuickEnrollmentTarget(null);
    setShowFaceCamera(true);
  };

  const cancelQuickEnrollment = () => {
    quickEnrollmentTargetRef.current = null;
    setQuickEnrollmentTarget(null);
    setQuickEnrollmentConsent(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await callAPI('hapusSiswa', {
        nomorQr: deleteTarget.nomorQr,
        kelas: DEFAULT_KELAS
      });

      if (res.success) {
        showToast(`Data ${deleteTarget.nama} berhasil dihapus.`);
        setDeleteTarget(null);
        void loadSiswa();
      } else {
        showToast(res.message || 'Gagal menghapus siswa.', 'error');
      }
    } catch {
      showToast('Terjadi kesalahan jaringan', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handlePanggilAcak = () => {
    if (siswaList.length === 0) {
      setRandomPick(null);
      showToast('Belum ada data siswa yang bisa dipanggil.', 'error');
      return;
    }

    const nextPick = siswaList[Math.floor(Math.random() * siswaList.length)];
    setRandomPick(nextPick);
    showToast(`Dipanggil: ${nextPick.nama}`, 'success');
  };

  const getTemplateImage = (student: Siswa) => {
    const indexInList = siswaList.findIndex((s) => s.nomorQr === student.nomorQr);
    const selectedNumber = ((indexInList >= 0 ? indexInList : 0) % 32) + 1;
    return `/brcode/${selectedNumber}.png`;
  };

  const handleDownloadBarcode = async (student: Siswa) => {
    const imageUrl = getTemplateImage(student);
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error('Gagal mengambil gambar barcode');
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${student.nama.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      showToast(`Kartu barcode ${student.nama} berhasil diunduh.`);
    } catch {
      showToast('Gagal mengunduh barcode.', 'error');
    }
  };

  const normalizeSearch = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

  const filtered = siswaList.filter((s) => {
    const q = normalizeSearch(searchQuery);
    if (!q) return true;
    return (
      normalizeSearch(s.nama).includes(q) ||
      normalizeSearch(s.nomorQr).includes(q) ||
      normalizeSearch(s.kelas).includes(q)
    );
  });

  const enrolledCount = siswaList.filter((s) => s.faceRegistered).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {toast && (
        <div
          role="status"
          className={`fixed right-4 bottom-20 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-xl sm:text-sm lg:bottom-6 ${
            toast.type === 'success'
              ? 'border-emerald-400/35 bg-emerald-950/90 text-emerald-100'
              : 'border-rose-400/35 bg-rose-950/90 text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle aria-hidden="true" className="h-4 w-4 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
            Registri Biometrik &amp; Identitas
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Data Siswa Kelas {DEFAULT_KELAS}
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            {siswaList.length} siswa terdaftar · {enrolledCount} memiliki template biometrik wajah
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSiswa()}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-slate-100 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12] sm:self-auto"
        >
          <RefreshCw aria-hidden="true" className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-cyan-300' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Subtle Architectural Quick-Pick Strip */}
      <div className="surface-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-indigo-300">
            <Dices aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-indigo-300">
              Pemilih Cepat Kelas
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-white">
              {randomPick ? randomPick.nama : 'Pilih satu siswa secara acak'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {randomPick
                ? `Nomor QR: ${randomPick.nomorQr} • Kelas ${randomPick.kelas}`
                : 'Gunakan untuk kuis cepat atau tunjuk siswa tanpa meninggalkan halaman ini.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handlePanggilAcak}
            className="rounded-xl bg-indigo-500/20 px-4 py-2.5 text-xs font-bold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 transition hover:bg-indigo-500/30 sm:text-sm"
          >
            {randomPick ? 'Acak Lagi' : 'Pilih Acak'}
          </button>
          {randomPick && (
            <button
              type="button"
              onClick={() => setRandomPick(null)}
              className="rounded-xl bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/10 hover:bg-white/[0.1]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Form Tambah / Edit Siswa */}
      <div ref={studentFormRef} className="surface-card scroll-mt-24 space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5 text-sm font-extrabold text-white">
            <span className="icon-halo flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
              {isEditing ? (
                <Edit3 aria-hidden="true" className="h-4 w-4" />
              ) : (
                <UserPlus aria-hidden="true" className="h-4 w-4" />
              )}
            </span>
            <span>{isEditing ? `Edit Siswa — ${nama}` : 'Tambah Siswa Baru'}</span>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" /> Batal Edit
            </button>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/12 p-3.5 text-xs font-semibold text-rose-200"
          >
            <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label htmlFor="siswaQrInput" className="mb-1.5 block text-xs font-bold text-slate-300">
                Nomor QR / NISN
              </label>
              <input
                id="siswaQrInput"
                type="text"
                placeholder="Contoh: 2408001"
                value={nomorQr}
                disabled={isEditing}
                onChange={(e) => setNomorQr(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 font-mono text-sm font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50 disabled:opacity-50"
                required
              />
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="siswaNamaInput" className="mb-1.5 block text-xs font-bold text-slate-300">
                Nama Lengkap Siswa
              </label>
              <input
                id="siswaNamaInput"
                type="text"
                placeholder="Nama sesuai rapor sekolah"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-slate-950/70 px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="siswaKelasInput" className="mb-1.5 block text-xs font-bold text-slate-300">
                Kelas
              </label>
              <input
                id="siswaKelasInput"
                type="text"
                value={DEFAULT_KELAS}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-sm font-bold text-slate-400"
              />
            </div>
          </div>

          <div className="surface-subcard rounded-2xl p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-white">
                  <ScanFace aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                  Biometrik 3D Face Mesh
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {faceDescriptorChanged
                    ? faceDescriptor
                      ? 'Template 3D Face Mesh (64D) & descriptor wajah (128D) siap disimpan.'
                      : 'Data biometrik wajah akan dihapus saat perubahan disimpan.'
                    : faceMeshRegistered
                      ? 'Topologi 3D Face Mesh (478 titik) & vektor wajah sudah terdaftar.'
                      : faceRegistered
                        ? 'Vektor wajah terdaftar (rekam ulang untuk menambahkan topologi 3D Mesh).'
                        : 'Opsional. Pemetaan 478 titik 3D diproses di perangkat tanpa menyimpan foto.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowFaceCamera(true)}
                  disabled={!faceConsent || saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400/18 px-3.5 py-2 text-xs font-bold text-cyan-100 ring-1 ring-inset ring-cyan-300/35 transition hover:bg-cyan-400/28 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Camera aria-hidden="true" className="h-4 w-4 text-cyan-300" />
                  <span>
                    {faceRegistered || faceDescriptor ? 'Rekam Ulang 3D Mesh' : 'Rekam 3D Mesh'}
                  </span>
                </button>
                {(faceRegistered || faceDescriptor) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFaceDescriptor(null);
                      setFaceMesh3d(null);
                      setFaceDescriptorChanged(true);
                    }}
                    className="rounded-xl bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/10 hover:bg-white/[0.1]"
                  >
                    Hapus Data Wajah
                  </button>
                )}
              </div>
            </div>

            <label className="mt-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={faceConsent}
                onChange={(event) => setFaceConsent(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
              />
              <span>
                Saya telah memperoleh persetujuan siswa dan orang tua/wali untuk merekam serta menyimpan vektor biometrik wajah.
              </span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_10px_24px_rgba(34,211,238,0.25)] transition hover:brightness-110 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Tambah Siswa'}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.12]"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table Card */}
      <div className="surface-card overflow-hidden rounded-3xl">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="icon-halo flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
              <Users aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-white">Daftar Siswa Terdaftar</h2>
              <p className="text-[11px] text-slate-400">Kelola profil, rekam 3D Mesh, &amp; kartu QR</p>
            </div>
            <span className="tabular-nums ml-1 rounded-full bg-cyan-400/12 px-2.5 py-0.5 text-xs font-bold text-cyan-200 ring-1 ring-inset ring-cyan-300/25">
              {filtered.length} Siswa
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari nama atau nomor QR..."
              aria-label="Cari siswa terdaftar"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/65 py-2 pr-3 pl-9 text-xs font-medium text-white placeholder:text-slate-500 outline-hidden focus:ring-2 focus:ring-cyan-400/50"
            />
            <Search aria-hidden="true" className="absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-slate-950/45 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th scope="col" className="px-5 py-3.5">
                  Nomor QR
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Nama Siswa &amp; Status 3D
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Kelas
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-400">
                    <RefreshCw
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 animate-spin text-cyan-300"
                    />
                    Memuat data siswa...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-400">
                    Tidak ada data siswa yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.nomorQr} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-cyan-300">
                      {s.nomorQr}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">
                      <div>{s.nama}</div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 text-[11px] font-semibold ${
                          s.faceMeshRegistered
                            ? 'text-cyan-300'
                            : s.faceRegistered
                              ? 'text-emerald-300'
                              : 'text-amber-300/90'
                        }`}
                      >
                        <ScanFace aria-hidden="true" className="h-3 w-3" />
                        {s.faceMeshRegistered
                          ? '3D Face Mesh terdaftar'
                          : s.faceRegistered
                            ? 'Wajah terdaftar'
                            : 'Belum direkam'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-white/[0.06] px-2.5 py-0.5 text-xs font-semibold text-slate-300 ring-1 ring-inset ring-white/10">
                        {s.kelas}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickEnrollment(s)}
                          disabled={quickEnrollmentSaving}
                          aria-label={
                            s.faceRegistered
                              ? `Rekam ulang 3D Mesh ${s.nama}`
                              : `Rekam 3D Mesh ${s.nama}`
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                            s.faceRegistered
                              ? 'bg-white/[0.06] text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-cyan-400/15 hover:text-cyan-200'
                              : 'bg-cyan-400/15 text-cyan-200 ring-1 ring-inset ring-cyan-300/30 hover:bg-cyan-400/25'
                          }`}
                        >
                          {quickEnrollmentSaving ? (
                            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Camera aria-hidden="true" className="h-3.5 w-3.5" />
                          )}
                          <span>{s.faceRegistered ? 'Rekam Ulang' : 'Rekam 3D'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(s)}
                          aria-label={`Edit data ${s.nama}`}
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-white/[0.08] hover:text-cyan-200"
                        >
                          <Edit3 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          aria-label={`Hapus data ${s.nama}`}
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDownloadBarcode(s)}
                          aria-label={`Unduh kartu barcode ${s.nama}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-400/12 px-2.5 py-1.5 text-xs font-bold text-emerald-200 ring-1 ring-inset ring-emerald-400/25 transition hover:bg-emerald-400/22"
                        >
                          <Download aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Kartu</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-student-title"
            className="surface-card w-full max-w-sm rounded-3xl p-6"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-300">
              <Trash2 aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 id="delete-student-title" className="text-base font-extrabold text-white">
              Hapus Data Siswa?
            </h3>
            <p className="mt-1.5 mb-5 text-xs leading-relaxed text-slate-300">
              Apakah Anda yakin ingin menghapus data siswa{' '}
              <strong className="text-white">{deleteTarget.nama}</strong> ({deleteTarget.nomorQr})?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.12]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteConfirm()}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Quick Enrollment Consent Modal */}
      {quickEnrollmentTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-face-consent-title"
            className="surface-card w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div>
              <h2 id="quick-face-consent-title" className="text-lg font-extrabold text-white">
                Rekam 3D Face Mesh {quickEnrollmentTarget.nama}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Kamera memetakan 478 titik topologi 3D wajah secara lokal di perangkat (mendukung mode Layar Penuh). Foto tidak disimpan; hanya vektor geometri 3D Face Mesh &amp; descriptor wajah yang disimpan.
              </p>
            </div>
            <label className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
              <input
                type="checkbox"
                checked={quickEnrollmentConsent}
                onChange={(event) => setQuickEnrollmentConsent(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
              />
              <span>
                Persetujuan siswa dan orang tua/wali sudah diperoleh untuk menyimpan data biometrik wajah.
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={cancelQuickEnrollment}
                className="rounded-xl bg-white/[0.06] px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/[0.12]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={startQuickEnrollmentCamera}
                disabled={!quickEnrollmentConsent}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-extrabold text-slate-950 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Camera aria-hidden="true" className="h-4 w-4" /> Buka Kamera 3D
              </button>
            </div>
          </section>
        </div>
      )}

      {showFaceCamera && (
        <FaceEnrollmentCamera
          onCapture={handleFaceCapture}
          onClose={() => {
            setShowFaceCamera(false);
            quickEnrollmentTargetRef.current = null;
          }}
        />
      )}
    </div>
  );
};
