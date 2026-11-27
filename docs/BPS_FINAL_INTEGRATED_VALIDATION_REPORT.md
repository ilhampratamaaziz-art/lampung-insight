# Laporan Validasi Terpadu Akhir — Lampung Insight

**Tanggal validasi:** 26 November 2026  
**Status akhir:** **LOLOS**  
**Dataset gabungan:** `data/processed/lampung_insight_dataset.csv`

## 1. Ringkasan

Tiga dataset indikator BPS digabungkan sesuai urutan baris sumber dengan kolom wajib yang sama. Dataset terpadu berisi **225 observasi**, mencakup **15 kabupaten/kota**, lima tahun berturut-turut (**2021–2025**), dan tiga indikator. Tidak ada nilai yang diubah, diisi, atau dihapus. Kolom sumber setiap observasi dipertahankan dari CSV indikatornya.

Pemeriksaan atas ketiga dataset individual sebelum dan sesudah penggabungan menunjukkan hash yang sama. Keenam file raw tersedia dan SHA-256 setiap file cocok dengan nilai yang tercatat di `data/metadata.json`.

## 2. Sumber yang diperiksa

Laporan dan metadata berikut dibaca serta dibandingkan dengan data aktual:

- [Laporan ekstraksi kemiskinan](archive/historical-reports/BPS_POVERTY_EXTRACTION_REPORT.md)
- [Laporan ekstraksi RLS](archive/historical-reports/BPS_RLS_EXTRACTION_REPORT.md)
- [Laporan ekstraksi UHH](archive/historical-reports/BPS_AHH_EXTRACTION_REPORT.md)
- [Investigasi cross-check UHH](archive/historical-reports/BPS_AHH_CROSSCHECK_INVESTIGATION.md)
- `data/metadata.json`

CSV indikator yang diperiksa:

- `data/processed/kemiskinan_validation.csv`
- `data/processed/rls_validation.csv`
- `data/processed/ahh_validation.csv`

## 3. Indikator dan jumlah observasi

| Indikator | ID variabel BPS | Metode/periode | Satuan | Observasi | Cross-check resmi |
|---|---:|---|---|---:|---|
| Persentase Penduduk Miskin | 36 | Seri tahunan API; pembanding BPS mencatat periode **Maret** | persen | 75 | 3 nilai cocok |
| Rata-rata Lama Sekolah (Metode Baru) | 243 | Metode Baru, tahunan | tahun | 75 | 3 nilai cocok |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | 241 | LF SP2020 (Metode Baru), tahunan | tahun | 75 | 3 nilai cocok; status VERIFIED pada investigasi lanjutan |

Jumlah total: **225 observasi**.

## 4. Cakupan wilayah dan waktu

Kelima belas nama wilayah konsisten persis di ketiga CSV dan di dataset gabungan:

1. Bandar Lampung
2. Lampung Barat
3. Lampung Selatan
4. Lampung Tengah
5. Lampung Timur
6. Lampung Utara
7. Mesuji
8. Metro
9. Pesawaran
10. Pesisir Barat
11. Pringsewu
12. Tanggamus
13. Tulang Bawang
14. Tulang Bawang Barat
15. Way Kanan

Tahun data: **2021, 2022, 2023, 2024, 2025**. Masing-masing indikator memiliki satu observasi untuk setiap kombinasi kabupaten/kota dan tahun: **15 × 5 = 75**.

## 5. Hasil validasi terpadu

| Pemeriksaan | Hasil |
|---|---|
| Kolom dan urutan | Tepat: `kabupaten_kota, tahun, indikator, nilai, satuan, sumber`; tidak ada kolom tambahan atau hilang |
| Total observasi | 225 dari target 225 |
| Jumlah per indikator | 75 kemiskinan, 75 RLS, 75 UHH |
| Wilayah | 15; sama pada tiap indikator |
| Tahun | Lima tahun berturut-turut 2021–2025 pada tiap indikator |
| Kombinasi wilayah–tahun–indikator yang hilang | 0 |
| Duplikasi kombinasi wilayah–tahun–indikator | 0 |
| Nilai kosong | 0 |
| Nilai tidak numerik | 0 |
| Tahun tidak valid atau lebih dari 2026 | 0 |
| Sumber kosong | 0 |
| Nilai kemiskinan di luar 0–100 persen | 0 |
| Satuan kemiskinan | Konsisten: `persen` |
| Satuan RLS dan UHH | Konsisten: `tahun` |
| Seri UHH SP2010 | Tidak ditemukan; indikator dan sumber mencatat LF SP2020 |
| Perubahan nilai/nama indikator/satuan/sumber saat penggabungan | 0; setiap field dibandingkan dengan CSV asal |

CSV menyimpan nilai tahun sebagai bilangan bulat tanpa bagian desimal, sedangkan nilai indikator dapat diparse sebagai angka desimal. CSV tidak membawa tipe data intrinsik; pemeriksaan tipe dilakukan saat membaca setiap nilai.

Rentang nilai yang ditemukan:

| Indikator | Minimum | Maksimum |
|---|---:|---:|
| Persentase Penduduk Miskin | 5,92 | 19,63 |
| Rata-rata Lama Sekolah (Metode Baru) | 7,08 | 11,19 |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | 73,40 | 75,86 |

Batas 0–100 diterapkan hanya pada persentase kemiskinan.

## 6. Verifikasi cross-check

- **Kemiskinan:** laporan ekstraksi mencatat tiga pembandingan terhadap tabel resmi BPS Provinsi Lampung pada kolom “Persentase Penduduk Miskin — Maret”; semuanya cocok. Contoh 2025: Lampung Barat 9,93; Tanggamus 10,10; Lampung Selatan 12,05 persen.
- **RLS:** laporan ekstraksi dan metadata mencatat tiga pembandingan 2025 terhadap tabel resmi BPS, semuanya cocok. Contoh: Lampung Barat 8,57; Tanggamus 7,63; Bandar Lampung 11,11 tahun.
- **UHH:** laporan investigasi resmi membandingkan tiga nilai 2025 dengan publikasi BPS Lampung dan tabel statistik resmi; semuanya cocok: Lampung Barat 74,24; Tanggamus 74,39; Bandar Lampung 75,21 tahun. Status **VERIFIED** ini telah disinkronkan ke metadata dan laporan ekstraksi UHH pada Wave 1.6.

Periode referensi yang tercatat untuk seri kemiskinan adalah Maret; RLS dan UHH menggunakan periode tahunan pada metadata API. Perbedaan referensi periode ini didokumentasikan, dan sumber setiap baris tetap dipertahankan.

## 7. Integritas file raw dan CSV indikator

SHA-256 aktual file raw dibandingkan dengan metadata:

| File raw | SHA-256 aktual | Sesuai metadata |
|---|---|---|
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | Ya |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | Ya |
| `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | Ya |
| `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | Ya |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | Ya |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | Ya |

Hash SHA-256 dataset gabungan: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.

Hash SHA-256 CSV indikator sebelum penggabungan dibandingkan kembali setelahnya; semuanya identik:

| CSV indikator | SHA-256 sebelum dan sesudah |
|---|---|
| `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` |
| `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` |
| `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` |

## 8. Catatan dan masalah

1. Sinkronisasi dokumentasi Wave 1.6 menyelaraskan metadata dan laporan ekstraksi UHH dengan tiga pembanding resmi berstatus **VERIFIED**. Rincian perubahan dan pemeriksaan integritas tercatat di [laporan sinkronisasi Wave 1.6](archive/waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md).
2. Tidak ditemukan masalah kelengkapan, duplikasi, nilai, satuan, metode, sumber per baris, atau integritas raw.

## 9. Kesimpulan akhir

# LOLOS

Dataset memenuhi kriteria validasi terpadu: tiga indikator lengkap untuk 15 kabupaten/kota selama 2021–2025, total 225 observasi, tanpa duplikasi atau nilai kosong/tidak valid, semua baris memiliki sumber, seri UHH menggunakan LF SP2020, dan integritas enam file raw cocok dengan metadata. Ketiga indikator memiliki bukti cross-check resmi; tiga pembanding UHH berstatus VERIFIED dan telah disinkronkan ke dokumentasi Wave 1.6.

