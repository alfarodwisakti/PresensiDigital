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
import { speakStudentSpinCall } from '../services/voiceService';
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
  const [facePoseGallery, setFacePoseGallery] = useState<number[][] | null>(null);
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

  // R-32 Close dialogs via Escape
  useEffect(() => {
    if (!deleteTarget && !quickEnrollmentTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !deleting) setDeleteTarget(null);
        if (quickEnrollmentTarget) {
          quickEnrollmentTargetRef.current = null;
          setQuickEnrollmentTarget(null);
          setQuickEnrollmentConsent(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteTarget, deleting, quickEnrollmentTarget]);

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
        payload.facePoseGallery = facePoseGallery;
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
            ? `Data ${cleanNama} berhasil diperbarui.`
            : `Siswa ${cleanNama} berhasil ditambahkan.`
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
    setFacePoseGallery(null);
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
    setFacePoseGallery(null);
    setFaceRegistered(false);
    setFaceMeshRegistered(false);
    setFaceDescriptorChanged(false);
    setFaceConsent(false);
    setShowFaceCamera(false);
  };

  const handleFaceCapture = useCallback(
    async (descriptor: number[], mesh3d?: number[], poseGallery?: number[][]) => {
      setShowFaceCamera(false);

      const student = quickEnrollmentTargetRef.current;
      if (!student) {
        setFaceDescriptor(descriptor);
        setFaceMesh3d(mesh3d ?? null);
        setFacePoseGallery(poseGallery ?? null);
        setFaceDescriptorChanged(true);
        return;
      }

      quickEnrollmentTargetRef.current = null;
      setQuickEnrollmentTarget(null);
      setQuickEnrollmentSaving(true);
      showToast(`Pemindaian liveness 3D ${student.nama} selesai. Menyimpan data...`);
      try {
        const response = await callAPI('editSiswa', {
          nomorQr: student.nomorQr,
          nama: student.nama,
          kelas: student.kelas || DEFAULT_KELAS,
          faceDescriptor: descriptor,
          faceMesh3d: mesh3d ?? null,
          facePoseGallery: poseGallery ?? null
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
    void speakStudentSpinCall(nextPick.nama);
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
          aria-live="polite"
          className={`fixed right-4 bottom-20 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-bold shadow-lg sm:text-sm lg:bottom-6 ${
            toast.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-700" />
          ) : (
            <AlertCircle aria-hidden="true" className="h-4 w-4 text-rose-700" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Data Siswa Kelas {DEFAULT_KELAS}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {siswaList.length} siswa terdaftar · {enrolledCount} memiliki template biometrik wajah
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSiswa()}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100 sm:self-auto"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-sky-700' : 'text-slate-700'}`}
          />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Quick-Pick Strip */}
      <div className="surface-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="icon-halo flex h-11 w-11 shrink-0 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
            <Dices aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              {randomPick ? randomPick.nama : 'Pilih satu siswa secara acak'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {randomPick
                ? `Nomor QR: ${randomPick.nomorQr} · Kelas ${randomPick.kelas}`
                : 'Gunakan untuk kuis cepat atau tunjuk siswa tanpa meninggalkan halaman ini.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handlePanggilAcak}
            className="min-h-[44px] rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100 active:bg-sky-200 sm:text-sm"
          >
            {randomPick ? 'Acak Lagi' : 'Pilih Acak'}
          </button>
          {randomPick && (
            <button
              type="button"
              onClick={() => setRandomPick(null)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Form Tambah / Edit Siswa */}
      <div ref={studentFormRef} className="surface-card scroll-mt-24 space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
          <div className="flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
            <span className="icon-halo flex h-8 w-8 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
              {isEditing ? (
                <Edit3 aria-hidden="true" className="h-4 w-4" />
              ) : (
                <UserPlus aria-hidden="true" className="h-4 w-4" />
              )}
            </span>
            <span>{isEditing ? `Edit Siswa: ${nama}` : 'Tambah Siswa Baru'}</span>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" /> Batal Edit
            </button>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs font-semibold text-rose-900"
          >
            <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-700" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label htmlFor="siswaQrInput" className="mb-1.5 block text-xs font-bold text-slate-800">
                Nomor QR / NISN
              </label>
              <input
                id="siswaQrInput"
                type="text"
                placeholder="Contoh: 2408001"
                value={nomorQr}
                disabled={isEditing}
                onChange={(e) => setNomorQr(e.target.value)}
                className="control-input min-h-[44px] w-full px-3.5 py-2.5 font-mono text-sm font-medium disabled:bg-slate-100 disabled:opacity-70"
                required
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="siswaNamaInput"
                className="mb-1.5 block text-xs font-bold text-slate-800"
              >
                Nama Lengkap Siswa
              </label>
              <input
                id="siswaNamaInput"
                type="text"
                placeholder="Nama sesuai rapor sekolah"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="control-input min-h-[44px] w-full px-3.5 py-2.5 text-sm font-medium"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="siswaKelasInput"
                className="mb-1.5 block text-xs font-bold text-slate-800"
              >
                Kelas
              </label>
              <input
                id="siswaKelasInput"
                type="text"
                value={DEFAULT_KELAS}
                readOnly
                className="min-h-[44px] w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-bold text-slate-600"
              />
            </div>
          </div>

          <div className="surface-subcard p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ScanFace aria-hidden="true" className="h-4 w-4 text-sky-700" />
                  Biometrik 3D Face Mesh
                </p>
                <p className="mt-1 text-xs text-slate-600">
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
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-45"
                >
                  <Camera aria-hidden="true" className="h-4 w-4 text-sky-700" />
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
                      setFacePoseGallery(null);
                      setFaceDescriptorChanged(true);
                    }}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Hapus Data Wajah
                  </button>
                )}
              </div>
            </div>

            <label className="mt-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
              <input
                type="checkbox"
                checked={faceConsent}
                onChange={(event) => setFaceConsent(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700"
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
              className="min-h-[44px] rounded-xl bg-sky-700 px-6 py-2.5 text-sm font-bold text-white shadow-2xs transition hover:bg-sky-800 active:bg-sky-900 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Tambah Siswa'}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table Card */}
      <div className="surface-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="icon-halo flex h-9 w-9 items-center justify-center bg-sky-50 text-sky-700 ring-1 ring-sky-200">
              <Users aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Daftar Siswa Terdaftar</h2>
              <p className="text-[11px] text-slate-600">
                Kelola profil, rekam 3D Mesh, &amp; kartu QR
              </p>
            </div>
            <span className="tabular-nums ml-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-800">
              {filtered.length} Siswa
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="siswaSearchInput" className="sr-only">
              Cari siswa terdaftar
            </label>
            <input
              id="siswaSearchInput"
              type="text"
              placeholder="Cari nama atau nomor QR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="control-input min-h-[40px] w-full py-2 pr-3 pl-9 text-xs font-medium"
            />
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 text-slate-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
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
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs font-medium text-slate-600">
                    <RefreshCw
                      aria-hidden="true"
                      className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-700"
                    />
                    Memuat data siswa...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-600">
                    <p className="font-bold text-slate-800">
                      {searchQuery
                        ? 'Tidak ada data siswa yang cocok dengan pencarian.'
                        : 'Belum ada siswa terdaftar.'}
                    </p>
                    <p className="mt-1 text-slate-600">
                      {searchQuery
                        ? 'Ubah kata kunci pencarian atau tambahkan siswa baru pada formulir di atas.'
                        : 'Tambahkan data siswa menggunakan formulir di atas.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.nomorQr} className="transition hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-sky-800">
                      {s.nomorQr}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      <div>{s.nama}</div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 text-[11px] font-bold ${
                          s.faceMeshRegistered
                            ? 'text-sky-800'
                            : s.faceRegistered
                              ? 'text-emerald-800'
                              : 'text-amber-800'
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
                      <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {s.kelas}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickEnrollment(s)}
                          disabled={quickEnrollmentSaving}
                          aria-label={
                            s.faceRegistered
                              ? `Rekam ulang 3D Mesh ${s.nama}`
                              : `Rekam 3D Mesh ${s.nama}`
                          }
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                            s.faceRegistered
                              ? 'border-slate-300 bg-white text-slate-800 hover:border-sky-600 hover:bg-sky-50 hover:text-sky-900'
                              : 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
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
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                        >
                          <Edit3 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          aria-label={`Hapus data ${s.nama}`}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-rose-700 transition hover:border-rose-300 hover:bg-rose-50"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDownloadBarcode(s)}
                          aria-label={`Unduh kartu barcode ${s.nama}`}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-student-title"
            className="surface-card w-full max-w-sm p-6 shadow-xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <Trash2 aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 id="delete-student-title" className="text-base font-extrabold text-slate-900">
              Hapus Data Siswa?
            </h3>
            <p className="mt-1.5 mb-5 text-xs leading-relaxed text-slate-600">
              Apakah Anda yakin ingin menghapus data siswa{' '}
              <strong className="text-slate-900">{deleteTarget.nama}</strong> (
              {deleteTarget.nomorQr})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteConfirm()}
                disabled={deleting}
                className="min-h-[42px] rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Quick Enrollment Consent Modal */}
      {quickEnrollmentTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-face-consent-title"
            className="surface-card w-full max-w-md space-y-4 p-6 shadow-xl"
          >
            <div>
              <h2 id="quick-face-consent-title" className="text-lg font-extrabold text-slate-900">
                Rekam 3D Face Mesh {quickEnrollmentTarget.nama}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Perekaman memakai verifikasi keaktifan 3D (putar wajah melingkar seperti Face ID) secara lokal di perangkat. Saat presensi harian maupun daring nantinya siswa cukup menatap kamera tanpa perlu liveness. Foto tidak pernah disimpan.
              </p>
            </div>
            <label className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-800">
              <input
                type="checkbox"
                checked={quickEnrollmentConsent}
                onChange={(event) => setQuickEnrollmentConsent(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-400 text-sky-700 focus:ring-sky-700"
              />
              <span>
                Persetujuan siswa dan orang tua/wali sudah diperoleh untuk menyimpan data biometrik wajah.
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={cancelQuickEnrollment}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={startQuickEnrollmentCamera}
                disabled={!quickEnrollmentConsent}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-45"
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
