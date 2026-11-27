# BPS WAVE 3C.3 — PROTECTED FILE INTEGRITY AUDIT REPORT

**Proyek:** Lampung Insight — BPS-Based Regional Socioeconomic Data Visualization  
**Tahap:** Wave 3C.3 (Phase 10: Audit Integritas Berkas yang Dilindungi & Keamanan Kredensial)  
**Tanggal Audit:** 26 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Status Integritas:** **LOLOS (100% Terjaga)**

---

## 1. Ringkasan Eksekutif

Audit integritas kriptografis (SHA-256) dijalankan sebelum pengerjaan (*pre-flight snapshot* atas seluruh `80` berkas proyek eksisting) dan dihitung ulang setelah seluruh proses integrasi data, ekspor visualisasi, serta pelaporan selesai:

- **Jumlah berkas dilindungi yang diaudit:** **`80` berkas** (mencakup dataset utama, 3 CSV validasi indikator, 6 JSON raw BPS, `data/metadata.json`, 21 CSV analisis Wave 2A–2D, 13 berkas aset visualisasi Wave 3B, seluruh laporan Wave 1–3C.2, serta seluruh 12 berkas geospasial raw dan processed dari Wave 3C.2).
- **Jumlah berkas dilindungi yang berubah:** **`0` berkas**.
- **Jumlah berkas dilindungi yang hilang/tertimpa:** **`0` berkas**.
- **Pemindaian kebocoran kredensial / API key pada seluruh berkas baru:** **`0` temuan**.
- **Perubahan environment Python (`.venv`):** **`0` paket diinstal atau diubah**.

---

## 2. Verifikasi SHA-256 Berkas Utama yang Dilindungi

| Kategori | Path Berkas (Relatif terhadap `lampung-insight/`) | SHA-256 Sebelum (Baseline) | SHA-256 Sesudah Wave 3C.3 | Status |
|---|---|---|---|---|
| **Dataset Utama** | [lampung_insight_dataset.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/lampung_insight_dataset.csv) | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **TETAP / COCOK** |
| **CSV Indikator** | [kemiskinan_validation.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/kemiskinan_validation.csv) | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **TETAP / COCOK** |
| **CSV Indikator** | [rls_validation.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/rls_validation.csv) | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **TETAP / COCOK** |
| **CSV Indikator** | [ahh_validation.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/ahh_validation.csv) | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **TETAP / COCOK** |
| **Raw JSON BPS** | `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **TETAP / COCOK** |
| **Metadata BPS** | [metadata.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/metadata.json) | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | **TETAP / COCOK** |
| **Raw GeoJSON** | [wilkerstat_kabupaten_2025_1_18.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson) | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | **TETAP / COCOK** |
| **Repaired GeoJSON** | [wilkerstat_kabupaten_2025_1_18_repaired.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson) | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | **TETAP / COCOK** |
| **Crosswalk Wilayah** | [region_name_mapping.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/region_name_mapping.csv) | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | **TETAP / COCOK** |
| **Manifest Geospasial** | [geospatial_source_manifest.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/geospatial_source_manifest.json) | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | **TETAP / COCOK** |
| **Laporan Wave 3A** | [BPS_WAVE_3A_VISUALIZATION_SPEC.md](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/BPS_WAVE_3A_VISUALIZATION_SPEC.md) | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | **TETAP / COCOK** |
| **Laporan Wave 3B** | [BPS_WAVE_3B_VISUALIZATION_REPORT.md](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/BPS_WAVE_3B_VISUALIZATION_REPORT.md) | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | **TETAP / COCOK** |
| **Laporan Wave 3C.2** | [BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md) | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | **TETAP / COCOK** |
| **Wave 2A–2E & 3B** | Seluruh `21` CSV analisis Wave 2, `13` aset statis Wave 3B (`PNG`/`SVG`/`README`), skrip Wave 3B, dan seluruh laporan terdahulu (`62` berkas lainnya) | *Cocok 100% dengan baseline pre-flight* | *Cocok 100% (`0` perbedaan)* | **TETAP / COCOK (`62/62`)** |

---

## 3. Daftar Seluruh Berkas Baru yang Dibuat pada Wave 3C.3

Tidak ada berkas sementara yang disimpan di dalam `data/raw/`. Seluruh keluaran baru berada pada direktori kerja yang sesuai spesifikasi:

| Path Berkas Baru | Ukuran (Bytes) | SHA-256 |
|---|---:|---|
| `data/analysis/wave3c3_input_structure_audit.csv` | `3.804` | `7424a4331ba688994f83fef43e84bd3b343424e7b18217634fbd152ec5d22e32` |
| `data/analysis/wave3c3_indicator_2025_audit.csv` | `6.445` | `f6554e04c6fe903d349e251299249bdba4ec13b7a131955216773fc267aae26d` |
| `data/processed/geospatial/lampung_poverty_2025.geojson` | `1.691.072` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` |
| `data/processed/geospatial/lampung_education_2025.geojson` | `1.691.182` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` |
| `data/processed/geospatial/lampung_health_2025.geojson` | `1.691.924` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` |
| `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `15.525` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` |
| `data/visualizations/geographic/poverty_choropleth_2025.png` | `375.530` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` |
| `data/visualizations/geographic/poverty_choropleth_2025.svg` | `3.092.722` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` |
| `data/visualizations/geographic/education_choropleth_2025.png` | `371.350` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` |
| `data/visualizations/geographic/education_choropleth_2025.svg` | `3.092.632` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` |
| `data/visualizations/geographic/health_choropleth_2025.png` | `366.939` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` |
| `data/visualizations/geographic/health_choropleth_2025.svg` | `3.092.656` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` |
| `data/visualizations/geographic/README.md` | `5.618` | `35a5e5fcc97d181bea66468dd798c760b7578737d350d13582b742401504076b` |
| `scripts/generate_wave3c3_choropleths.py` | `34.489` | `aced09a6a62ba2b4e99e9e4f8024ecc8d0b47677ef3607185fa752a28dc3a37c` |
| `scripts/render_wave3c3_png.ps1` | `7.251` | `2c197e6743b6fc99009609bfe6a2b8c1ca2b71a035c47487e9b77d84c385fe31` |
| `BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md` | `10.226` | `cda6c57bfac0d8ab84f3c38b38d9b4648b5dbc8ea5ed5d40ed6d009672d5bd12` |
| `BPS_WAVE_3C3_VISUAL_QA_REPORT.md` | *(berkas laporan QA visual ini)* | *(tercatat pada ringkasan akhir)* |
| `BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md` | *(berkas laporan audit ini)* | *(tercatat pada ringkasan akhir)* |

---

## 4. Kesimpulan Akhir Integritas & Penerimaan Wave 3C.3

Seluruh kriteria penerimaan bagian A (Integrasi Data), B (Integritas Geospasial), C (Visualisasi), dan D (Integritas Berkas Dilindungi) telah diverifikasi berbasis bukti.

**FINAL STATUS: WAVE 3C.3 — LOLOS**
