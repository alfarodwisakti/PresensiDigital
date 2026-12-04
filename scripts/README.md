# Otomasi Rekap Presensi Excel

Skrip ini mengambil data dari Web App PresensiDigital yang sudah ada dan
mengisi file template Excel yang dipilih dengan `openpyxl.load_workbook`.
Secara default, nilai ditulis langsung ke file template asli. Workbook yang
sudah ada dibuka, hanya sel rekap yang diperbarui, dan disimpan kembali secara
atomik; workbook tidak dibuat ulang dari nol. Nomor, nama, kelas, gaya sel,
ukuran baris/kolom, dan struktur tabel template tidak ditulis ulang.

## Persiapan

```powershell
py -m pip install -r scripts\requirements.txt
```

Jalankan dari folder repository. Skrip menggunakan URL Web App PresensiDigital
default; ubah dengan `--api-url` jika deployment Anda memakai URL lain. Login
admin diminta secara interaktif dan password tidak ditampilkan di layar.

## Contoh

```powershell
py scripts\isi_rekap_presensi.py harian --tanggal 2026-10-15
py scripts\isi_rekap_presensi.py mingguan --tanggal 2026-10-15
py scripts\isi_rekap_presensi.py bulanan --tanggal 2026-10-15
```

Perintah default memperbarui file template yang dipilih. Jika ingin menyimpan
hasil di file lain, tentukan `--output`. Gunakan `--template`, `--username`,
`--api-url`, dan `--kelas` untuk mengatur jalur template, akun, URL, atau kelas.
Sebaiknya buat salinan cadangan sendiri sebelum menjalankan skrip karena
template asli akan diperbarui secara langsung.

## Pengisian dan pencocokan

- Siswa dicocokkan berdasarkan nama yang dinormalisasi; kolom No, Nama Siswa,
  dan Kelas dari template tidak diubah.
- Status `Terlambat` dinormalisasi menjadi `Hadir`. Catatan presensi, bila ada,
  ditulis pada Status Evaluasi rekap harian.
- Rekap mingguan mengisi enam slot Senin–Sabtu pada kolom D, F, H, J, L, N.
- Rekap bulanan mengisi jumlah status Hadir/Terlambat per minggu kalender,
  persentase berdasarkan statistik periode dari server, dan evaluasi dengan
  ambang 75% yang sama dengan tampilan rekap aplikasi.
- Jika bulan memerlukan lebih dari empat minggu kalender, skrip berhenti tanpa
  menyimpan file keluaran karena template bulanan hanya menyediakan empat slot
  minggu dan kolom L/M sudah dipakai untuk persentase/evaluasi.
- Hari tanpa catatan presensi dibiarkan kosong pada rekap harian/mingguan.
- Conditional formatting memberi warna hijau untuk Hadir, biru untuk Izin,
  kuning untuk Sakit, dan merah untuk Alpa pada rekap harian/mingguan. Evaluasi
  bulanan di bawah 75% mendapat warna merah. Header dan format bawaan template
  tetap dipertahankan.

