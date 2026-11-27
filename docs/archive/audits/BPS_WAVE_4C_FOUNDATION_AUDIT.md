# Laporan Audit Fondasi Pra-Integrasi — Lampung Insight (Wave 4C)

**Dokumen:** `BPS_WAVE_4C_FOUNDATION_AUDIT.md`  
**Fase:** Wave 4C — Fase 1 (Pre-Integration Audit)  
**Tanggal Audit:** 26 November 2026  
**Status Audit:** **LOLOS — SIAP INTEGRASI**  
**Workspace Proyek:** `lampung-insight/` (aplikasi web: `lampung-insight/web/`)

---

## 1. Tujuan dan Metode Audit

Audit pra-integrasi dilaksanakan sebelum perubahan atau penambahan berkas apa pun pada direktori aplikasi `web/` guna memastikan seluruh sumber data otoritatif BPS Lampung, arsip respons mentah, metadata, aset geospasial Wilkerstat 2025 Periode 1, dan laporan validasi sebelumnya berada dalam kondisi utuh, terbaca, dan identik dengan *baseline* SHA-256 yang telah disetujui.

Seluruh pemeriksaan dilakukan secara **baca-saja (*read-only*)** melalui skrip snapshot SHA-256 terhadap seluruh **156 berkas terlindungi** di luar `web/` dan `.venv/`, serta pencocokan isi aktual berkas CSV, JSON, dan GeoJSON.

---

## 2. Status Lingkungan & Repositori

| Parameter Lingkungan | Hasil Pemeriksaan Aktual |
|---|---|
| Sistem Operasi | Windows (PowerShell 5.1; `npm.cmd` digunakan karena *ExecutionPolicy* memblokir `npm.ps1`) |
| Versi Node.js | `v26.13.0` (target `.nvmrc` Cloudflare Pages V3: `22`) |
| Versi npm (`npm.cmd`) | `11.20.0` |
| Versi Python | `3.12.10` |
| Status Git (`git status`) | Bukan repositori Git (`fatal: not a git repository`). Kontrol perubahan menggunakan snapshot SHA-256 terverifikasi (`wave4c_preflight_hashes.json`). |
| Total Berkas Terlindungi (di luar `web/` & `.venv/`) | **156 berkas** (151 berkas dari akhir Wave 4B + 5 laporan akar Wave 4B) |
| Total Berkas Sumber `web/` Pra-Wave 4C (di luar `node_modules/`, `.next/`, `out/`) | **74 berkas** |

---

## 3. Verifikasi Integritas Berkas Otoritatif & Hash SHA-256

### 3.1 Dataset Terpadu & Dataset Validasi Individual (`data/processed/`)

| Berkas | Ukuran (B) | SHA-256 Aktual | Baseline / Referensi | Status |
|---|---:|---|---|---|
| `data/processed/lampung_insight_dataset.csv` | `27,930` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **COCOK (EXACT)** |
| `data/processed/kemiskinan_validation.csv` | `7,565` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **COCOK (EXACT)** |
| `data/processed/rls_validation.csv` | `7,906` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **COCOK (EXACT)** |
| `data/processed/ahh_validation.csv` | `10,146` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **COCOK (EXACT)** |

### 3.2 Arsip Respons Mentah BPS (`data/raw/`) — *Immutable*

| Berkas Raw | Ukuran (B) | SHA-256 Aktual | Cocok dengan `data/metadata.json` |
|---|---:|---|---|
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `2,077` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **Ya (EXACT)** |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `1,728` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **Ya (EXACT)** |
| `data/raw/rls/rls_2021_2023_raw.json` | `2,057` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **Ya (EXACT)** |
| `data/raw/rls/rls_2024_2025_raw.json` | `1,708` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **Ya (EXACT)** |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `2,248` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **Ya (EXACT)** |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `1,882` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **Ya (EXACT)** |

### 3.3 Metadata & Aset Geospasial Otoritatif

| Berkas | Ukuran (B) | SHA-256 Aktual | Status Verifikasi |
|---|---:|---|---|
| `data/metadata.json` | `10,775` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | **Ada, valid JSON, utuh** |
| `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `2,007,605` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | **COCOK (EXACT vs Wave 3C.2/3C.3)** |
| `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `1,675,630` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | **COCOK (EXACT vs Wave 3C.2/3C.3)** *(lihat Catatan 7.1)* |
| `data/processed/geospatial/region_name_mapping.csv` | `2,998` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | **Ada, 15 pemetaan terverifikasi** |
| `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `15,525` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` | **Ada, 45 baris tergabung 2025** |
| `data/processed/geospatial/lampung_poverty_2025.geojson` | `1,691,072` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` | **Ada, 15 fitur MultiPolygon** |
| `data/processed/geospatial/lampung_education_2025.geojson` | `1,691,182` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` | **Ada, 15 fitur MultiPolygon** |
| `data/processed/geospatial/lampung_health_2025.geojson` | `1,691,924` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` | **Ada, 15 fitur MultiPolygon** |

### 3.4 Laporan Validasi & Aset Peta Statis Terdahulu

Seluruh laporan yang disyaratkan pada Bagian 4.5 dan aset visualisasi geospasial Bagian 12.3 telah diverifikasi keberadaannya:

- `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` (status: **LOLOS**, 225 observasi)
- `BPS_POVERTY_EXTRACTION_REPORT.md` (`4,087` B), `BPS_RLS_EXTRACTION_REPORT.md` (`3,853` B), `BPS_AHH_EXTRACTION_REPORT.md` (`4,449` B)
- `BPS_AHH_CROSSCHECK_INVESTIGATION.md` (status: **VERIFIED**, 3 sampel cocok 0,00 selisih terhadap publikasi IPM Lampung 2025)
- `BPS_FINAL_EDA_REPORT.md` (sintesis EDA Wave 2A–2E)
- 6 aset peta koroplet statis 2025 di `data/visualizations/geographic/`: `poverty_choropleth_2025.{png,svg}`, `education_choropleth_2025.{png,svg}`, `health_choropleth_2025.{png,svg}`.

---

## 4. Pemeriksaan Skema & Struktur Aktual Dataset

### 4.1 Header & Pengodean CSV (`data/processed/lampung_insight_dataset.csv`)

- **Pengodean:** UTF-8 dengan BOM (`\xef\xbb\xbf`).
- **Header Aktual (6 kolom):** `kabupaten_kota`, `tahun`, `indikator`, `nilai`, `satuan`, `sumber`.
- **Total Baris Observasi:** **225** (`15` wilayah × `5` tahun × `3` indikator).
- **Wilayah (15 kanonik):** Bandar Lampung, Lampung Barat, Lampung Selatan, Lampung Tengah, Lampung Timur, Lampung Utara, Mesuji, Metro, Pesawaran, Pesisir Barat, Pringsewu, Tanggamus, Tulang Bawang, Tulang Bawang Barat, Way Kanan.
- **Tahun (5 integer):** `2021`, `2022`, `2023`, `2024`, `2025`.
- **Indikator, Satuan, dan Rentang Nilai Aktual:**

| Indikator Resmi BPS | Jumlah Observasi | Satuan Sumber | Nilai Min | Nilai Maks | Sumber Baris Aktual |
|---|---:|---|---:|---:|---|
| `Persentase Penduduk Miskin` | `75` | `persen` | `5.92` | `19.63` | `BPS Web API (domain_id=1800, var_id=36)` |
| `Rata-rata Lama Sekolah (Metode Baru)` | `75` | `tahun` | `7.08` | `11.19` | `BPS Web API, domain 1800, var_id 243` |
| `Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)` | `75` | `tahun` | `73.40` | `75.86` | `BPS Web API, domain 1800, var_id 241, metode LF SP2020` |

- **Ketiga CSV Validasi Individual:** `kemiskinan_validation.csv` (75 baris), `rls_validation.csv` (75 baris), dan `ahh_validation.csv` (75 baris) memiliki 6 kolom identik.

### 4.2 Struktur Aktual `data/metadata.json`

`data/metadata.json` (`278` baris) memuat kunci tingkat atas:
- Identitas & cakupan: `project`, `application_name`, `description`, `api_usage_purpose`, `region`, `study_area`, `data_source_organizations`, `collection_date` (`2026-11-25`), `sources`.
- Blok ekstraksi per indikator: `poverty_indicator_extraction` (`var_id: 36`, periode referensi Maret), `rls_indicator_extraction` (`var_id: 243`, Metode Baru, 3 sampel cross-check cocok), dan `ahh_indicator_extraction` (`var_id: 241`, LF SP2020, 3 sampel cross-check `verified`, `overall_status: "LOLOS"`).
- **Temuan sanitasi publik:** `data/metadata.json` mengandung daftar `raw_files`, `raw_sha256`, dan `endpoint_templates_without_credentials` internal. Oleh karena itu, berkas ini **tidak disalin mentah** ke `web/public/data/`; sebagai gantinya, pipeline menurunkan `web/public/data/metadata-public.json` yang tersanitasi tanpa path internal mentah dan tanpa `data/raw/`.

---

## 5. Audit Arsitektur Aplikasi Existing (`web/`) & Penyelarasan Wave 3D.3

Hasil pemeriksaan aplikasi Wave 4A/4B pada `web/`:

- **Stack Terpasang:** `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.5`, `typescript@5.9.3` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`), `eslint@9.39.5`, `eslint-config-next@16.4.6`.
- **Konfigurasi Static Export (`web/next.config.ts`):** `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`, dan `pageExtensions` mengeksklusikan `*.dev.tsx` dari hasil produksi `out/`.
- **Struktur Direktori Existing:** Aplikasi `web/` mengikuti struktur Wave 3D.3 tanpa subdirektori `src/` (yakni `app/`, `components/`, `config/`, `docs/`, `lib/`, `public/`, `tests/`, `types/` langsung di bawah `web/`).
- **Penempatan Data Terkompilasi:** Selaras dengan `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md` (dan diizinkan oleh Wave 4C Bagian 9.2), keluaran JSON aplikasi terkompilasi ditempatkan di **`web/lib/data/generated/`**, sedangkan aset publik terkurasi ditempatkan di **`web/public/data/`** dan **`web/public/geojson/`**.

---

## 6. Daftar Berkas Terlindungi (*Read-Only*)

Seluruh **156 berkas** di luar `web/` dan `.venv/` berstatus terlindungi (termasuk seluruh `data/raw/**`, `data/processed/**`, `data/analysis/**`, `data/visualizations/**`, `data/metadata.json`, `scripts/**`, dan seluruh laporan `BPS_*.md` Wave 1–4B). Baseline hash telah disimpan pada `wave4c_preflight_hashes.json` untuk diverifikasi ulang pasca-implementasi.

---

## 7. Inkonsistensi / Catatan Teknis yang Ditemukan

1. **Panjang Karakter Hash pada Instruksi Bagian 12.1 vs Baseline Wave 3C.2/3C.3:**  
   Hash SHA-256 aktual berkas `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` adalah `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` (**64 karakter heksadesimal**, identik 100% dengan `BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md` baris 202 dan `BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md` baris 38). Pada teks spesifikasi Wave 4C Bagian 12.1 tertulis `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8a6eea344abff3b1d6` (63 karakter heksadesimal — 1 huruf `c` terlewat saat transkripsi, sedangkan SHA-256 selalu tepat 64 karakter). Berkas geometri perbaikan tidak pernah berubah sejak Wave 3C.2; baseline validasi mengunci hash 64 karakter resmi dari laporan Wave 3C.2/3C.3.
2. **Tanda Koma pada Kolom `sumber` & UTF-8 BOM:**  
   `lampung_insight_dataset.csv` menggunakan UTF-8 BOM dan memuat koma di dalam kolom `sumber` yang diapit tanda kutip ganda (mis. `"BPS Web API, domain 1800, var_id 243"`). Parser pipeline wajib menerapkan parser RFC 4180 penuh (bukan `split(",")`) dan menghapus BOM secara bersih saat pembacaan sambil mempertahankan byte asli pada salinan CSV publik.
3. **Kode PUM Pringsewu di `region_name_mapping.csv`:**  
   Kolom `kemendagri_pum_code` untuk Pringsewu tercatat `"18.1"` akibat konversi numerik CSV terdahulu, sedangkan kode resmi PUM Kemendagri 2025 adalah `"18.10"`. Pipeline **tidak mengubah** berkas sumber `region_name_mapping.csv` dan menormalisasi representasi tampilan string PUM menjadi `"18.10"` pada keluaran aplikasi serta mencatat aturan normalisasinya.
4. **Penyelarasan Batas Numerik Gate 5 (Wave 3D.3 vs Wave 4C):**  
   Wave 3D.3 mencantumkan rentang ilustratif `RLS: 0..25` dan `UHH: 40..100`, sedangkan Wave 4C Bagian 11 secara eksplisit memerintahkan: *"Do not impose unsupported arbitrary numerical limits on RLS or UHH"*. Oleh karena itu, Gate 5 menerapkan batas `0–100` khusus untuk persentase kemiskinan serta memeriksa keterhinggaan numerik (`Number.isFinite`) dan kepositifan dasar tanpa batas sewenang-wenang untuk RLS maupun UHH, selaras dengan `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` baris 92.

---

## 8. Rekomendasi Integrasi Wave 4C

1. Gunakan `data/processed/lampung_insight_dataset.csv` sebagai *Single Source of Truth* statistik, diperkuat pemeriksaan paritas silang terhadap tiga CSV validasi individual dan 6 hash file raw di Gate 1 & Gate 4.
2. Terapkan kontrak TypeScript ketat bebas `any` di `web/types/data.types.ts` dan `web/types/metadata.types.ts` dengan pemisahan tegas antara nilai numerik mentah, presisi string asli (`rawValuePrecision`), status ketersediaan (`valueState`), dan pemformatan tampilan `id-ID`.
3. Bangun skrip pipeline deterministik `web/scripts/prepare-data.mjs` + mesin validasi 8 gerbang `web/lib/data/validate-data.ts` (dan runner CLI *fail-closed* yang terhubung ke `npm run build`) tanpa menambah dependensi runtime baru, kompatibel dengan Node `20.9+` / `22 LTS` / `26`.
4. Hasilkan satu berkas GeoJSON publik gabungan 2025 (`web/public/geojson/lampung_indicators_2025.geojson`) yang menyatukan geometri perbaikan Wilkerstat 2025 Periode 1 (tanpa simplifikasi) dengan 45 nilai indikator 2025 melalui *crosswalk* kode 4 digit BPS (`1801`–`1872`), lengkap dengan satuan, atribusi BPS, dan penyangkalan batas statistik Wilkerstat.
5. Gunakan `node:test` bawaan Node.js untuk suite pengujian integrasi data deterministik di `web/tests/` agar tidak menginstal tumpukan *testing* berat sebelum Wave 4G.
