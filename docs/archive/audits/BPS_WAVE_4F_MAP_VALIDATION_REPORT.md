# Laporan Validasi Peta, GeoJSON & Klasifikasi 15 Wilayah — Lampung Insight (Wave 4F)

**Dokumen:** `BPS_WAVE_4F_MAP_VALIDATION_REPORT.md`  
**Fase:** Wave 4F — Validasi Integrasi GeoJSON 2025, Paritas 15 Wilayah (45 Nilai), dan Klasifikasi Fisher–Jenks  
**Tanggal Validasi:** 26 November 2026  
**Sumber Geospasial:** `web/public/geojson/lampung_indicators_2025.geojson` (identik SHA-256 `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184`, `1,692,979 B`, BPS Wilkerstat 2025 Periode 1, CRS `EPSG:4326`)  
**Sumber Dataset Terverifikasi:** `data/processed/lampung_insight_dataset.csv` (`225` observasi, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`) & Wave 4C DAL (`web/lib/data/generated/*`)  
**Status Validasi Peta:** **`PASS` (`15/15` wilayah, `45/45` paritas nilai GeoJSON–CSV, `45/45` warna hex Fisher–Jenks cocok pada DOM browser aktual, `0` wilayah hilang, `0` data fiktif)**

---

## 1. Validasi Geometri & Integrasi GeoJSON 2025

Pengujian otomatis melalui Gate 7 (`npm.cmd run data:validate`), `verify_wave4f_integrity.mjs`, dan Browser QA langsung terhadap DOM SVG Leaflet (`path[data-region-code]`) memverifikasi:

| Kriteria Validasi Geospasial | Target Resmi (Wave 3C.3 / 3D.3) | Hasil Aktual Wave 4F | Status |
|---|---|---|---|
| Jumlah fitur GeoJSON | Tepat `15` kabupaten/kota Provinsi Lampung | **`15`** fitur unik (`1801`–`1872`) | **PASS** |
| Tipe geometri seluruh fitur | `MultiPolygon` (Wilkerstat 2025 Periode 1, `EPSG:4326`) | **`15/15` `MultiPolygon`** | **PASS** |
| Jumlah poligon SVG terender di DOM Leaflet | `15` (`data-region-code` unik di semua viewport) | **`15/15`** pada `1440px`, `1280px`, `768px`, `375px` | **PASS** |
| Paritas nilai 2025 GeoJSON vs CSV utama (`225` obs) | `45/45` nilai cocok (`0` selisih, `0` unmatched) | **`45/45` cocok (`0.000000` selisih)** | **PASS** |
| Jumlah *fetch* GeoJSON saat muat & ganti 3 indikator | Maksimal `1` *fetch* awal, `0` *re-fetch* | **`1` *fetch* awal, `0` *re-fetch*** (`zeroReFetchOnSwitch: true`) | **PASS** |
| Permintaan *tile* basemap eksternal | `0` permintaan eksternal | **`0` permintaan eksternal** (`0` elemen `.leaflet-tile-pane img`) | **PASS** |
| Penguncian tahun geospasial | Hanya `2025` aktif; `2021–2024` ditolak eksplisit | **`2025` aktif; klik `2024` tampilkan pemberitahuan resmi** | **PASS** |
| Penyangkalan batas statistik Wilkerstat | Tampil permanen & identik naskah resmi | **Tampil permanen pada kanvas peta & metadata** | **PASS** |

---

## 2. Bukti Paritas Lengkap Seluruh 15 Kabupaten/Kota & Verifikasi 45 Warna Fisher–Jenks

Tabel berikut memverifikasi bahwa **seluruh 15 kabupaten/kota Provinsi Lampung** hadir dengan nilai 2025 yang **100% identik** antara CSV utama (`225` observasi), GeoJSON 2025 (`45` atribut), DAL Wave 4C, serta warna isian (`computedStyle.fill`) yang dirender nyata oleh Leaflet di Headless Chrome (`45/45` cocok persis terhadap `BPS_WAVE_3C3_VISUAL_QA_REPORT.md`):

| # | Kode BPS | PUM | Kabupaten/Kota | Kemiskinan 2025 (%) | Kelas & Hex DOM (Kemiskinan) | RLS 2025 (Tahun) | Kelas & Hex DOM (RLS) | UHH 2025 (Tahun) | Kelas & Hex DOM (UHH) | Paritas & DOM |
|---:|---|---|---|---:|---|---:|---|---:|---|---|
| 1 | `1801` | `18.04` | Lampung Barat | `9,93%` | `K3` `#5fa2d3` | `8,57` | `K4` `#16865a` | `74,24` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 2 | `1802` | `18.06` | Tanggamus | `10,10%` | `K3` `#5fa2d3` | `7,63` | `K2` `#a6dbc5` | `74,39` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 3 | `1803` | `18.01` | Lampung Selatan | `12,05%` | `K4` `#2875b8` | `7,98` | `K3` `#52b38c` | `74,84` | `K3` `#da9f39` | **PASS (3/3)** |
| 4 | `1804` | `18.07` | Lampung Timur | `12,15%` | `K4` `#2875b8` | `8,46` | `K4` `#16865a` | `74,54` | `K2` `#f1cf8a` | **PASS (3/3)** |
| 5 | `1805` | `18.02` | Lampung Tengah | `9,59%` | `K3` `#5fa2d3` | `8,17` | `K3` `#52b38c` | `74,70` | `K2` `#f1cf8a` | **PASS (3/3)** |
| 6 | `1806` | `18.03` | Lampung Utara | `15,78%` | `K5` `#0f385e` | `8,63` | `K4` `#16865a` | `74,41` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 7 | `1807` | `18.08` | Way Kanan | `9,36%` | `K3` `#5fa2d3` | `7,91` | `K3` `#52b38c` | `74,61` | `K2` `#f1cf8a` | **PASS (3/3)** |
| 8 | `1808` | `18.05` | Tulang Bawang | `7,54%` | `K2` `#abd0eb` | `7,90` | `K3` `#52b38c` | `74,32` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 9 | `1809` | `18.09` | Pesawaran | `10,93%` | `K4` `#2875b8` | `8,01` | `K3` `#52b38c` | `74,30` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 10 | `1810` | `18.10` | Pringsewu | `7,60%` | `K2` `#abd0eb` | `8,72` | `K4` `#16865a` | `74,92` | `K3` `#da9f39` | **PASS (3/3)** |
| 11 | `1811` | `18.11` | Mesuji | `5,92%` | `K1` `#e3eff8` | `7,30` | `K1` `#e2f3ec` | `74,16` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 12 | `1812` | `18.12` | Tulang Bawang Barat | `6,72%` | `K1` `#e3eff8` | `7,81` | `K2` `#a6dbc5` | `74,55` | `K2` `#f1cf8a` | **PASS (3/3)** |
| 13 | `1813` | `18.13` | Pesisir Barat | `12,13%` | `K4` `#2875b8` | `8,76` | `K4` `#16865a` | `74,21` | `K1` `#fbf0d9` | **PASS (3/3)** |
| 14 | `1871` | `18.71` | Bandar Lampung | `6,95%` | `K2` `#abd0eb` | `11,11` | `K5` `#0a472f` | `75,21` | `K4` `#ac6d11` | **PASS (3/3)** |
| 15 | `1872` | `18.72` | Metro | `6,44%` | `K1` `#e3eff8` | `11,19` | `K5` `#0a472f` | `75,86` | `K5` `#683d05` | **PASS (3/3)** |

**Ringkasan Warna & Klasifikasi:** **`45/45` cocok persis (`0` ketidakcocokan)** — Kemiskinan `15/15`, RLS `15/15`, UHH `15/15`.

---

## 3. Validasi Definisi Statistik & Ringkasan 2025 pada Panel Peta

Seluruh ringkasan yang ditampilkan pada Panel Detail Wilayah dan Legenda Fisher–Jenks cocok 100% terhadap hasil Wave 2B, Wave 2C, dan Wave 3C.3 tanpa perubahan definisi statistik:

| Indikator (2025) | Mean Aritmetika 15 Wilayah (Wave 2B) | Terendah (Min) | Tertinggi (Maks) | Gap Wave 2C (`Maks − Min`) | Distribusi Kelas Fisher–Jenks (`K1–K5`) | GVF | Status |
|---|---:|---|---|---:|---|---|---|
| **Kemiskinan (`%`)** | `9,55%` (`9.546000`) | `5,92%` (Mesuji) | `15,78%` (Lampung Utara) | `9,86 pp` | `3 / 3 / 4 / 4 / 1` (`15` wil.) | `0,9815` | **PASS** |
| **Pendidikan — RLS (`Tahun`)** | `8,54 Tahun` (`8.543333`) | `7,30 Tahun` (Mesuji) | `11,19 Tahun` (Metro) | `3,89 Tahun` | `1 / 2 / 5 / 5 / 2` (`15` wil.) | `0,9932` | **PASS** |
| **Kesehatan — UHH (`Tahun`)** | `74,62 Tahun` (`74.617333`) | `74,16 Tahun` (Mesuji) | `75,86 Tahun` (Metro) | `1,70 Tahun` | `7 / 4 / 2 / 1 / 1` (`15` wil.) | `0,9753` | **PASS** |

- Catatan eksplisit pada UI: rata-rata dinyatakan sebagai **rata-rata aritmetika sederhana 15 kabupaten/kota** (bukan agregat provinsi berbobot penduduk).
- Seluruh 15 observasi 2025 tetap disajikan lengkap bersama tren historis 2021–2025 (225 observasi utuh, `0` penghapusan outlier IQR Bandar Lampung/Metro).
- Pemetaan kode PUM (Permendagri) yang berbeda dari kode BPS pada beberapa kabupaten (mis. Lampung Barat BPS `1801` / PUM `18.04`, Lampung Selatan BPS `1803` / PUM `18.01`) ditampilkan transparan pada Panel Detail Wilayah dan tabel referensi.
