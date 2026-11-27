# Laporan Sinkronisasi Dokumentasi Wave 1.6 — Lampung Insight

**Tanggal:** 26 November 2026  
**Kesimpulan:** **LOLOS**

## 1. Tujuan

Menyelaraskan status cross-check UHH LF SP2020 pada metadata dan laporan ekstraksi dengan bukti resmi terbaru. Sinkronisasi ini hanya memperbarui dokumentasi; tidak ada dataset atau file raw yang diubah.

## 2. Dokumen dan data yang diperiksa

Dokumen sumber yang dibaca:

- `BPS_AHH_EXTRACTION_REPORT.md`
- `BPS_AHH_CROSSCHECK_INVESTIGATION.md`
- `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md`
- `data/metadata.json`

Pemeriksaan integritas tambahan:

- Dataset utama: `data/processed/lampung_insight_dataset.csv`
- CSV indikator: `data/processed/kemiskinan_validation.csv`, `data/processed/rls_validation.csv`, `data/processed/ahh_validation.csv`
- Enam file raw di `data/raw/kemiskinan/`, `data/raw/rls/`, dan `data/raw/ahh/`

## 3. Bukti resmi UHH

Sumber pembanding adalah [Indeks Pembangunan Manusia Provinsi Lampung 2025 — BPS Provinsi Lampung](https://lampung.bps.go.id/id/publication/2026/04/24/b10b8dce41a081d3ca0e3dea/indeks-pembangunan-manusia-provinsi-lampung-2025.html), terbit 24 April 2026.

- Observasi yang dibandingkan: **tahun 2025**.
- Metode LF SP2020 dijelaskan pada halaman tercetak 9.
- Gambar 3.2, halaman tercetak 33, menyajikan UHH kabupaten/kota Lampung untuk 2025.
- Satuan: tahun.

| Kabupaten/kota | Tahun | Nilai API | Nilai publikasi BPS | Selisih | Status |
|---|---:|---:|---:|---:|---|
| Lampung Barat | 2025 | 74,24 | 74,24 | 0,00 | Cocok |
| Tanggamus | 2025 | 74,39 | 74,39 | 0,00 | Cocok |
| Bandar Lampung | 2025 | 75,21 | 75,21 | 0,00 | Cocok |

Publikasi memakai label “Kota Bandar Lampung”; nilai dipadankan dengan label “Bandar Lampung” pada CSV API tanpa perubahan angka.

## 4. Status sebelum dan sesudah

| Dokumen/field | Sebelum | Sesudah |
|---|---|---|
| `data/metadata.json` — `ahh_indicator_extraction.cross_check.status` | `not_verified`; 0 nilai diperiksa; `all_match=null` | `verified`; 3 nilai diperiksa; `all_match=true`; tiga nilai dicatat |
| `data/metadata.json` — `ahh_indicator_extraction.overall_status` | `BELUM LOLOS` | `LOLOS` |
| `BPS_AHH_EXTRACTION_REPORT.md` | Cross-check belum terverifikasi; kesimpulan BELUM LOLOS | Tiga nilai cocok; cross-check **VERIFIED**; kesimpulan LOLOS |
| `BPS_AHH_CROSSCHECK_INVESTIGATION.md` | **VERIFIED** dengan tiga nilai cocok | Dipertahankan tanpa perubahan |
| `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` | Masih mencatat ketidaksinkronan dokumentasi | Menyatakan sinkronisasi selesai dan merujuk laporan ini |

Struktur metadata dipertahankan. Tidak ada field metadata baru. URL pembanding dan daftar sumber menggunakan URL publikasi yang menjadi bukti; struktur objek cross-check dan daftar nilainya mengikuti bentuk yang sudah ada pada metadata.

## 5. File yang diperbarui dan dibuat

Diperbarui:

- `data/metadata.json`
- `BPS_AHH_EXTRACTION_REPORT.md`
- `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` — diperbarui agar tidak lagi menyatakan status dokumentasi lama.

Dibuat:

- `BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md` — laporan ini.

`BPS_AHH_CROSSCHECK_INVESTIGATION.md` tidak dihapus, ditimpa, atau diubah.

## 6. Integritas dataset dan sumber

Dataset utama memiliki **225 baris** dengan skema yang sama sebelum dan sesudah sinkronisasi. SHA-256 sebelum dan sesudah:

`fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`

Ketiga CSV indikator tidak berubah; hash sebelum dan sesudah tetap identik:

| CSV | SHA-256 |
|---|---|
| `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` |
| `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` |
| `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` |

Enam file raw tetap tersedia dan SHA-256-nya tetap cocok dengan metadata:

| File raw | SHA-256 |
|---|---|
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` |
| `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` |
| `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` |

Tidak ada API key atau nilai kredensial yang dicantumkan dalam dokumentasi yang diperbarui. Tidak ada data baru yang diambil.

## 7. Konsistensi antarfile

- Laporan investigasi, metadata, laporan ekstraksi UHH, dan laporan validasi akhir menyatakan tiga pembanding UHH tahun 2025 cocok.
- Metode pada semua referensi UHH tetap LF SP2020; tidak ada seri SP2010 yang dicampurkan.
- Metadata menyimpan URL publikasi, tahun observasi, status cross-check, tiga nilai, satuan, dan hasil cocok.
- Kesimpulan sinkronisasi tidak mengubah nilai maupun hash dataset.

## 8. Kesimpulan

# LOLOS

Status UHH telah disinkronkan sebagai **VERIFIED** berdasarkan tiga pembanding resmi. Metadata, laporan ekstraksi UHH, dan laporan validasi akhir kini konsisten; dataset utama, CSV indikator, serta file raw tetap utuh.

