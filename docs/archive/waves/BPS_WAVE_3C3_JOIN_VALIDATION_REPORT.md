# BPS WAVE 3C.3 — JOIN VALIDATION AND DATA RECONCILIATION REPORT

**Proyek:** Lampung Insight — BPS-Based Regional Socioeconomic Data Visualization  
**Tahap:** Wave 3C.3 (Phase 1–6: Pre-Flight, Struktur Input, Validasi Kunci Wilayah, Ekstraksi 2025, Integrasi Geospasial, dan Rekonsiliasi Data)  
**Tanggal Pemeriksaan:** 26 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Status Tahap Integrasi:** **LOLOS**

---

## 1. Ringkasan Eksekutif

Seluruh tahapan pra-pemetaan (Phase 1 hingga Phase 6) telah dilaksanakan secara berurutan, non-destruktif, dan diverifikasi secara independen dari berkas keluaran pada disk:

- **Pre-Flight & Struktur Input (Phase 1–2):** Seluruh 80 berkas eksisting proyek diperiksa hash SHA-256-nya; dataset utama (`data/processed/lampung_insight_dataset.csv`) tetap identik pada baseline `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` (`225` observasi, `15` wilayah × `5` tahun × `3` indikator), dan raw GeoJSON (`data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`) tetap utuh pada `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d`. Audit struktur lengkap disimpan pada [wave3c3_input_structure_audit.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/analysis/wave3c3_input_structure_audit.csv).
- **Validasi Kunci Wilayah & Ekstraksi 2025 (Phase 3–4):** Integrasi menggunakan `kode_wilayah` 4 digit BPS (`1801`–`1813`, `1871`, `1872`) sebagai kunci utama berdasarkan crosswalk terverifikasi [region_name_mapping.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/region_name_mapping.csv) tanpa fuzzy matching. Sebanyak `45` observasi tahun `2025` diekstraksi dan dicocokkan terhadap dataset utama maupun tiga CSV validasi individual (`kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv`), lalu disimpan pada [wave3c3_indicator_2025_audit.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/analysis/wave3c3_indicator_2025_audit.csv).
- **Join Geospasial & Rekonsiliasi Independen (Phase 5–6):** Geometri hasil perbaikan [wilkerstat_kabupaten_2025_1_18_repaired.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson) digabungkan tanpa modifikasi koordinat ke tiga berkas GeoJSON indikator 2025 dan satu tabel gabungan CSV. Pemeriksaan ulang independen memastikan **45 dari 45 nilai cocok 100%**, **0 unmatched**, **0 duplikasi**, **0 missing value**, dan **0 cacat topologi geometri**.

> [!IMPORTANT]
> **Catatan Metodologi Wajib:** BPS Wilkerstat 2025 Periode 1 (`wilkerstat:kabupaten_2025_1`) merupakan batas pemetaan statistik BPS yang memiliki relasi kode wilayah dengan kode administrasi Kemendagri 2025 (`kode_pum`). Sumber ini bukan pengganti penetapan batas wilayah administratif hukum definitif oleh instansi yang berwenang.

---

## 2. Rekapitulasi Kuantitatif Sebelum dan Sesudah Join

| Metrik Pemeriksaan | Nilai / Hasil | Kriteria Penerimaan | Status |
|---|---:|---|---|
| Jumlah baris dataset utama sebelum filter (`2021–2025`) | `225` | `225` observasi | **LOLOS** |
| Jumlah observasi tahun `2025` sebelum join (`3 × 15`) | `45` | `45` observasi | **LOLOS** |
| Jumlah fitur geometri input (`wilkerstat_kabupaten_2025_1_18_repaired.geojson`) | `15` | `15` fitur (`kdprov="18"`) | **LOLOS** |
| Jumlah kode wilayah unik (`1801`–`1813`, `1871`, `1872`) | `15` | `15` kode unik | **LOLOS** |
| Jumlah fitur setelah join — `lampung_poverty_2025.geojson` | `15` | `15` fitur | **LOLOS** |
| Jumlah fitur setelah join — `lampung_education_2025.geojson` | `15` | `15` fitur | **LOLOS** |
| Jumlah fitur setelah join — `lampung_health_2025.geojson` | `15` | `15` fitur | **LOLOS** |
| Jumlah baris gabungan — `lampung_indicator_2025_joined.csv` | `45` | `45` pasangan wilayah–indikator | **LOLOS** |
| Jumlah wilayah tidak berpasangan (*unmatched*) | `0` | `0` | **LOLOS** |
| Jumlah wilayah/kombinasi ganda (*duplicate*) | `0` | `0` | **LOLOS** |
| Jumlah nilai indikator kosong (*missing*) | `0` | `0` | **LOLOS** |
| Jumlah wilayah luar Provinsi Lampung | `0` | `0` | **LOLOS** |
| Jumlah nilai yang cocok presisi penuh (`Decimal` & string asli) | `45 / 45` | `45 / 45` cocok | **LOLOS** |
| Jumlah nilai cocok terhadap 3 CSV validasi individual Wave 1 | `45 / 45` | `45 / 45` cocok | **LOLOS** |

---

## 3. Rekonsiliasi Nilai Indikator Tahun 2025 per Wilayah

Seluruh angka dipertahankan presisi aslinya tanpa pembulatan pada berkas hasil integrasi (`nilai` numerik dan `nilai_presisi_asli` teks dua desimal). Perbedaan penulisan nama sumber pada geometri (`TULANGBAWANG`, `BANDAR LAMPUNG`, `METRO`) dipertahankan utuh pada properti `nmkab` dan `nama_wilayah_asli`, sedangkan nama resmi dataset BPS disimpan pada `kabupaten_kota`:

| `kode_wilayah` | Kode Kemendagri | `nama_wilayah_asli` (`nmkab`) | `kabupaten_kota` (BPS) | Kemiskinan 2025 (`%`) | RLS Metode Baru 2025 (`Tahun`) | UHH LF SP2020 2025 (`Tahun`) | Status Rekonsiliasi |
|---|---|---|---|---:|---:|---:|---|
| `1801` | `18.04` | `LAMPUNG BARAT` | `Lampung Barat` | `9.93` | `8.57` | `74.24` | **COCOK (`3/3`)** |
| `1802` | `18.06` | `TANGGAMUS` | `Tanggamus` | `10.10` | `7.63` | `74.39` | **COCOK (`3/3`)** |
| `1803` | `18.01` | `LAMPUNG SELATAN` | `Lampung Selatan` | `12.05` | `7.98` | `74.84` | **COCOK (`3/3`)** |
| `1804` | `18.07` | `LAMPUNG TIMUR` | `Lampung Timur` | `12.15` | `8.46` | `74.54` | **COCOK (`3/3`)** |
| `1805` | `18.02` | `LAMPUNG TENGAH` | `Lampung Tengah` | `9.59` | `8.17` | `74.70` | **COCOK (`3/3`)** |
| `1806` | `18.03` | `LAMPUNG UTARA` | `Lampung Utara` | `15.78` | `8.63` | `74.41` | **COCOK (`3/3`)** |
| `1807` | `18.08` | `WAY KANAN` | `Way Kanan` | `9.36` | `7.91` | `74.61` | **COCOK (`3/3`)** |
| `1808` | `18.05` | `TULANGBAWANG` | `Tulang Bawang` | `7.54` | `7.90` | `74.32` | **COCOK (`3/3`)** |
| `1809` | `18.09` | `PESAWARAN` | `Pesawaran` | `10.93` | `8.01` | `74.30` | **COCOK (`3/3`)** |
| `1810` | `18.10` | `PRINGSEWU` | `Pringsewu` | `7.60` | `8.72` | `74.92` | **COCOK (`3/3`)** |
| `1811` | `18.11` | `MESUJI` | `Mesuji` | `5.92` | `7.30` | `74.16` | **COCOK (`3/3`)** |
| `1812` | `18.12` | `TULANG BAWANG BARAT` | `Tulang Bawang Barat` | `6.72` | `7.81` | `74.55` | **COCOK (`3/3`)** |
| `1813` | `18.13` | `PESISIR BARAT` | `Pesisir Barat` | `12.13` | `8.76` | `74.21` | **COCOK (`3/3`)** |
| `1871` | `18.71` | `BANDAR LAMPUNG` | `Bandar Lampung` | `6.95` | `11.11` | `75.21` | **COCOK (`3/3`)** |
| `1872` | `18.72` | `METRO` | `Metro` | `6.44` | `11.19` | `75.86` | **COCOK (`3/3`)** |

---

## 4. Pemeriksaan Satuan, Rentang, dan Sumber Data

| Indikator | Nilai `satuan` Dataset Asli | Label Satuan Standar Peta | Rentang Aktual 2025 (`Min – Maks`) | Validasi Rentang | Nilai `sumber` Dataset Asli | Status |
|---|---|---|---|---|---|---|
| `Persentase Penduduk Miskin` | `persen` | `%` (`Persen (%)`) | `5.92 – 15.78` | Valid (`0–100%`) | `BPS Web API (domain_id=1800, var_id=36)` | **LOLOS** |
| `Rata-rata Lama Sekolah (Metode Baru)` | `tahun` | `Tahun` | `7.30 – 11.19` | Valid (`> 0`, konsisten BPS) | `BPS Web API, domain 1800, var_id 243` | **LOLOS** |
| `Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)` | `tahun` | `Tahun` | `74.16 – 75.86` | Valid (`> 0`, seri LF SP2020) | `BPS Web API, domain 1800, var_id 241, metode LF SP2020` | **LOLOS** |

*(Catatan transparansi: Kolom `satuan` pada dataset utama bernilai teks `"persen"` dan `"tahun"`. Sesuai aturan non-silent-correction, nilai asli tersebut dipertahankan apa adanya pada field `satuan`, sementara notasi tampilan peta `"%"` dan `"Tahun"` ditambahkan secara eksplisit pada field terpisah `satuan_tampilan`.)*

---

## 5. Hasil Validasi Geometri Pasca-Join

Pemeriksaan topologi dan kesamaan hash koordinat dijalankan secara independen terhadap ketiga berkas GeoJSON hasil join:

- **CRS:** `urn:ogc:def:crs:EPSG::4326` (`EPSG:4326` / WGS 84) pada ketiga berkas.
- **Tipe Geometri:** `MultiPolygon` pada seluruh `15 × 3 = 45` fitur (`101` poligon komponen, `108` ring linier, `89.010` titik koordinat per berkas).
- **Geometri Kosong / Null:** `0`.
- **Ring Tidak Tertutup:** `0`.
- **Titik Duplikat Berurutan:** `0`.
- **Self-Intersection / Improper Touch:** `0`.
- **Kesamaan Koordinat dengan Repaired GeoJSON:** **100% identik byte-demi-byte** (diverifikasi melalui SHA-256 objek `geometry` per `kode_wilayah`). Seluruh pulau kecil dan garis pantai pesisir (termasuk kepulauan di Pesawaran, Lampung Selatan, Tanggamus, dan Pesisir Barat) tetap utuh tanpa pengurangan.

---

## 6. Inventaris Berkas Keluaran Integrasi & SHA-256

| Berkas Keluaran | Ukuran (Bytes) | SHA-256 |
|---|---:|---|
| [wave3c3_input_structure_audit.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/analysis/wave3c3_input_structure_audit.csv) | `2,598` | *(lihat audit integritas akhir)* |
| [wave3c3_indicator_2025_audit.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/analysis/wave3c3_indicator_2025_audit.csv) | `5,498` | *(lihat audit integritas akhir)* |
| [lampung_poverty_2025.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/lampung_poverty_2025.geojson) | `1,691,072` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` |
| [lampung_education_2025.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/lampung_education_2025.geojson) | `1,691,182` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` |
| [lampung_health_2025.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/lampung_health_2025.geojson) | `1,691,924` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` |
| [lampung_indicator_2025_joined.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/lampung_indicator_2025_joined.csv) | `15,525` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` |

---

## 7. Keputusan Gerbang Tahap Integrasi (Phase 6 Gate)

**STATUS AKHIR INTEGRASI: LOLOS**

Seluruh syarat penerimaan Phase 1–6 terpenuhi tanpa pengecualian. Pembuatan peta tematik statis (Phase 7–8) diizinkan untuk dilanjutkan.
