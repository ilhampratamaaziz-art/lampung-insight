# Sumber Data dan Metodologi — Lampung Insight

**Identitas Platform:** Lampung Insight — Independent Regional Data Visualization Platform  
**Versi Dataset:** `v1.0.0-bps2021_2025-geo2025_1`  
**Cakupan Wilayah:** 15 Kabupaten/Kota di Provinsi Lampung (13 Kabupaten dan 2 Kota)  
**Cakupan Tahun:** 2021–2025 (225 observasi)  
**Tanggal Ekstraksi Sumber:** 2026-11-25

> **Status Independen:** Platform ini bukan situs web resmi dan tidak berafiliasi maupun mendapat dukungan kelembagaan dari Badan Pusat Statistik (BPS) atau instansi pemerintah.

---

## 1. Sumber Data Resmi

Seluruh indikator statistik pada **Lampung Insight** bersumber dari **Badan Pusat Statistik (BPS)** melalui BPS Web API (domain `1800` — Provinsi Lampung) dan diverifikasi silang terhadap tabel serta publikasi resmi BPS Provinsi Lampung.

## 2. Definisi Indikator yang Disetujui

| Indikator Resmi BPS | ID Variabel BPS | Satuan | Periode / Metodologi | Observasi |
|---|---:|---|---|---:|
| Persentase Penduduk Miskin | `36` | Persen (`%`) | Seri tahunan API; pembanding resmi BPS mengacu pada periode **Maret** (tidak dicampur dengan periode September) | 75 |
| Rata-rata Lama Sekolah (Metode Baru) | `243` | Tahun | **Metode Baru** penghitungan IPM BPS usia 25+ (tidak menggunakan seri metode lama `var_id=44`) | 75 |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | `241` | Tahun | Metode Baru berbasis **Long Form SP2020 (LF SP2020)** (tidak menggunakan seri SP2010 `var_id=43`) | 75 |

## 3. Batas Geografis Peta 2025

Aset geospasial `lampung_indicators_2025.geojson` menggunakan **Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1** dari Badan Pusat Statistik RI (sistem koordinat `EPSG:4326`, `15` fitur `MultiPolygon`, tanpa simplifikasi geometri), digabungkan secara deterministik dengan 45 nilai indikator tahun 2025 melalui kode wilayah 4 digit BPS (`1801`–`1813`, `1871`, `1872`).

> **Penyangkalan Batas Geografis:** BPS Wilkerstat 2025 Periode 1 merupakan batas pemetaan statistik BPS yang memiliki relasi kode wilayah dengan kode administrasi Kemendagri 2025. Sumber ini bukan pengganti penetapan batas wilayah administratif hukum definitif oleh instansi yang berwenang.

## 4. Keterbatasan dan Tata Kelola Data

- Dataset pada rilis ini bersifat statis (snapshot tervalidasi 2021–2025) dan bukan data real-time. Tidak ada pembaruan otomatis; pembaruan dataset hanya dilakukan melalui siklus validasi ulang manual setelah rilis resmi BPS terbaru.
- Nilai asli BPS dipertahankan tanpa pembulatan ulang, tanpa normalisasi, dan tanpa pengisian nilai hilang menjadi nol.
- Rata-rata lintas 15 kabupaten/kota pada analisis deskriptif merupakan rata-rata sederhana (tidak otomatis berbobot jumlah penduduk provinsi).
- Pengamatan korelasi antarindikator bersifat deskriptif dan tidak membuktikan hubungan sebab-akibat.

## 5. Rujukan Sitasi

> Badan Pusat Statistik Provinsi Lampung. Data indikator Persentase Penduduk Miskin (`var_id=36`), Rata-rata Lama Sekolah Metode Baru (`var_id=243`), dan Umur Harapan Hidup Saat Lahir LF SP2020 (`var_id=241`) Tahun 2021–2025 serta Peta Wilkerstat Kabupaten/Kota 2025 Periode 1. Diakses dan disusun melalui Lampung Insight (`v1.0.0-bps2021_2025-geo2025_1`).
