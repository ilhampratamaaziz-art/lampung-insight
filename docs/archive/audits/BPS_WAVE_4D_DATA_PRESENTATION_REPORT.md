# Laporan Verifikasi Penyajian Data — Lampung Insight (Wave 4D)

**Dokumen:** `BPS_WAVE_4D_DATA_PRESENTATION_REPORT.md`  
**Fase:** Wave 4D — Audit Akurasi Penyajian Data & Paritas DAL-ke-HTML  
**Tanggal Verifikasi:** 26 November 2026  
**Status:** **LOLOS (`100%` paritas terhadap Wave 4C DAL dan `BPS_FINAL_EDA_REPORT.md`)**

---

## 1. Metode Verifikasi Programatis

Selain pemeriksaan visual peramban, skrip `wave4d_verify.py` membandingkan secara programatis seluruh angka yang dirender pada berkas HTML statis (`web/out/**/index.html`) terhadap payload otoritatif `web/lib/data/generated/dataset.generated.json` (225 observasi).

---

## 2. Hasil Paritas Angka DAL-ke-HTML per Halaman

| Halaman | Sumber Data | Metrik Paritas Aktual | Status |
|---|---|---|---:|
| `/` (Beranda) | `getObservationsByIndicatorAndYear` + `summarizeObservations` (`2025` ditentukan programatis) | Rata-rata sederhana 15 kab/kota 2025: Kemiskinan `9,55%`, RLS `8,54 Tahun`, UHH `74,62 Tahun`; rentang min–maks & perubahan 2021–2025 cocok 100% | **PASS** |
| `/kemiskinan/` | `getObservation` + `summarizeObservations` + `compareYears` (`kemiskinan`, `var_id=36`) | **`75/75` observasi** (15 kab/kota × 5 tahun) cocok eksak di HTML termasuk presisi 2 desimal asli (mis. Tanggamus 2025 `10,10%`, Mesuji `5,92%`, Lampung Utara `15,78%`) | **PASS** |
| `/pendidikan/` | `getObservation` + `summarizeObservations` + `compareYears` (`rls`, `var_id=243`) | **`75/75` observasi** cocok eksak di HTML (mis. Mesuji 2025 `7,30 Tahun`, Metro 2025 `11,19 Tahun`, Bandar Lampung `11,11 Tahun`) | **PASS** |
| `/kesehatan/` | `getObservation` + `summarizeObservations` + `compareYears` (`uhh`, `var_id=241`) | **`75/75` observasi** cocok eksak di HTML (mis. Mesuji 2025 `74,16 Tahun`, Metro 2025 `75,86 Tahun`, Bandar Lampung `75,21 Tahun`) | **PASS** |
| `/peta-interaktif/` | `getGeographic2025Summary()` + `getGeographicProvenance()` | **`45/45` nilai indikator 2025** (`15 × 3`) dan 15 kode BPS (`1801`–`1872`) + kode PUM Pringsewu `"18.10"` cocok eksak di HTML | **PASS** |
| `/analisis-data/` | DAL (tren & gap 2021–2025) + `approved-eda.config.ts` (korelasi & sensitivitas Wave 2D) | Tren `−2,601333 pp`, `+0,360000 tahun`, `+0,898666 tahun`; gap `−2,23 pp`, tetap `3,89`, `+0,37`; Pearson Kemiskinan–UHH `−0,436`, RLS–UHH `+0,677`; sensitivitas Kemiskinan–RLS `−0,2223 → +0,4273` cocok 100% | **PASS** |
| `/metodologi/` | `getPublicMetadata()`, `getDataProvenance()`, `getAllIndicatorProvenance()`, `getPublicDownloadCatalog()` | Seluruh `var_id` (`36`, `243`, `241`), satuan, metodologi, 8 gerbang validasi, keterbatasan, dan 4 URL unduhan publik terverifikasi | **PASS** |

---

## 3. Verifikasi Kepatuhan Aturan Statistik & Bahasa

- **Tahun terbaru programatis:** Diperoleh dari `getAvailableYears()` (`2025`), bukan teks *hardcode*.
- **Pembedaan rata-rata wilayah vs agregat provinsi:** Setiap tampilan rata-rata 15 kabupaten/kota mencantumkan keterangan eksplisit *"Rata-rata sederhana 15 kab/kota (bukan agregat resmi provinsi berbobot penduduk)"*.
- **Larangan pencampuran metodologi:** Kemiskinan dikunci pada seri **Maret** (`var_id=36`), RLS pada **Metode Baru** (`var_id=243`), dan UHH pada **LF SP2020** (`var_id=241`).
- **Format lokal Indonesia (`id-ID`):** Koma sebagai pemisah desimal (`9,55%`, `10,10%`), tanda minus tipografis `−` (`U+2212`) untuk angka negatif (`−4,18 pp`), dan label eksplisit `"Tidak tersedia"` bila ada nilai kosong (tidak pernah dikonversi ke `0`).
- **Non-kausalitas & sensitivitas:** Korelasi tidak disajikan sebagai bukti sebab-akibat, sifat nominal *p-value* dijelaskan eksplisit, dan temuan sensitivitas IQR disajikan terbuka tanpa menyembunyikan perubahan tanda.
