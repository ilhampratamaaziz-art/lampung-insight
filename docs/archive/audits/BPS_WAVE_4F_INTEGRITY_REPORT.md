# Laporan Integritas & Audit SHA-256 — Lampung Insight (Wave 4F)

**Dokumen:** `BPS_WAVE_4F_INTEGRITY_REPORT.md`  
**Fase:** Wave 4F — Preflight & Post-Build Cryptographic Integrity Audit (SHA-256)  
**Tanggal Audit:** 26 November 2026  
**Lokasi Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`  
**Status Integritas:** **`PASS` (`43/43` berkas ber-baseline historis resmi IDENTIK; `320/320` berkas terlindungi pra-Wave 4F `0` perubahan / `0` hilang; `225/225` observasi & `45/45` paritas GeoJSON–CSV terverifikasi)**

---

## 1. Ringkasan Audit Integritas & Transparansi

1. **Baseline Historis Resmi (`43/43 PASS`):** Seluruh 43 berkas otoritatif yang memiliki baseline SHA-256 terdokumentasi di `data/metadata.json`, laporan Wave 1–4E, dan `web/scripts/validate-data.mjs` (Gate 1) — termasuk **6 raw BPS JSON**, **`data/metadata.json`**, **3 CSV validasi indikator**, **dataset gabungan 225 observasi (`fbc47752...`)**, seluruh **6 GeoJSON sumber/hasil join**, serta seluruh **8 artefak terlindungi Wave 4C** — terverifikasi **`43/43` IDENTIK (`0` selisih)**.
2. **Audit Snapshot Pra-Wave 4F vs Pasca-Wave 4F (`320/320` Berkas Terlindungi Utuh):** Sebelum memulai implementasi Wave 4F, SHA-256 dari seluruh `326` berkas proyek (seluruh berkas di luar `web/` + berkas sumber/data/chart di dalam `web/`) direkam sebagai pembanding sesi. Setelah seluruh build, static export, dan Browser QA selesai:
   - **`320/320` berkas terlindungi** (termasuk seluruh laporan Wave 1–4E, seluruh **21 CSV EDA Wave 2A–2D**, seluruh skrip Python/PowerShell historis, seluruh **8 artefak Wave 4C**, seluruh modul DAL `web/lib/data/*`, dan seluruh pustaka & komponen grafik Wave 4E `web/lib/charts/*` dan `web/components/charts/*`) mencatat **`0` perubahan dan `0` berkas hilang**.
   - Hanya **6 berkas ruang lingkup Wave 4F** yang berubah sesuai rencana: `web/package.json`, `web/package-lock.json`, `web/app/globals.css`, `web/app/peta-interaktif/page.tsx`, `web/app/page.tsx`, serta cache kompilasi `web/tsconfig.tsbuildinfo`.
3. **Keterbatasan Manifest Eksternal Historis:** Konsisten dengan catatan transparan Wave 4E, berkas manifest eksternal sesi laptop terdahulu (`wave4c_preflight_hashes.json` / `wave4e_preflight_hashes.json`) tidak tersimpan di direktori proyek. Untuk 21 berkas EDA CSV (`data/analysis/*.csv`), hash aktualnya identik 100% dengan rekaman aktual Wave 4E (`BPS_WAVE_4E_INTEGRITY_REPORT.md`) dan `0` berubah selama Wave 4F, tanpa mengklaim pembuatan baseline historis baru.
4. **Status Git:** Tidak terdapat direktori `.git` pada workspace; tidak dilakukan `git init` maupun reset.

---

## 2. Tabel Audit SHA-256 Berkas Terlindungi Utama (`43/43 PASS`)

| File | Baseline SHA-256 | Actual SHA-256 | Status |
|---|---|---|---|
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **PASS** |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **PASS** |
| `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **PASS** |
| `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **PASS** |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **PASS** |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **PASS** |
| `data/metadata.json` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | **PASS** |
| `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **PASS** |
| `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **PASS** |
| `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **PASS** |
| **`data/processed/lampung_insight_dataset.csv`** | **`fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`** | **`fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`** | **PASS** |
| `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | **PASS** |
| `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | **PASS** |
| `data/processed/geospatial/region_name_mapping.csv` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | **PASS** |
| `data/raw/geospatial/geospatial_source_manifest.json` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | **PASS** |
| `data/processed/geospatial/lampung_poverty_2025.geojson` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` | **PASS** |
| `data/processed/geospatial/lampung_education_2025.geojson` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` | **PASS** |
| `data/processed/geospatial/lampung_health_2025.geojson` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` | **PASS** |
| `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` | **PASS** |
| `data/analysis/wave3c3_input_structure_audit.csv` | `7424a4331ba688994f83fef43e84bd3b343424e7b18217634fbd152ec5d22e32` | `7424a4331ba688994f83fef43e84bd3b343424e7b18217634fbd152ec5d22e32` | **PASS** |
| `data/analysis/wave3c3_indicator_2025_audit.csv` | `f6554e04c6fe903d349e251299249bdba4ec13b7a131955216773fc267aae26d` | `f6554e04c6fe903d349e251299249bdba4ec13b7a131955216773fc267aae26d` | **PASS** |
| `web/lib/data/generated/dataset.generated.json` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | **PASS** |
| `web/lib/data/generated/summary.generated.json` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | **PASS** |
| `web/lib/data/generated/metadata.generated.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **PASS** |
| `web/lib/data/generated/geo-2025-summary.generated.json` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | **PASS** |
| `web/public/data/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **PASS** |
| `web/public/data/metadata-public.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **PASS** |
| `web/public/data/sumber-dan-metodologi.md` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | **PASS** |
| **`web/public/geojson/lampung_indicators_2025.geojson`** | **`3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184`** | **`3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184`** | **PASS** |
| `data/visualizations/geographic/poverty_choropleth_2025.png` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` | **PASS** |
| `data/visualizations/geographic/poverty_choropleth_2025.svg` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` | **PASS** |
| `data/visualizations/geographic/education_choropleth_2025.png` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` | **PASS** |
| `data/visualizations/geographic/education_choropleth_2025.svg` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` | **PASS** |
| `data/visualizations/geographic/health_choropleth_2025.png` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` | **PASS** |
| `data/visualizations/geographic/health_choropleth_2025.svg` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` | **PASS** |
| `data/visualizations/geographic/README.md` | `35a5e5fcc97d181bea66468dd798c760b7578737d350d13582b742401504076b` | `35a5e5fcc97d181bea66468dd798c760b7578737d350d13582b742401504076b` | **PASS** |
| `scripts/generate_wave3c3_choropleths.py` | `aced09a6a62ba2b4e99e9e4f8024ecc8d0b47677ef3607185fa752a28dc3a37c` | `aced09a6a62ba2b4e99e9e4f8024ecc8d0b47677ef3607185fa752a28dc3a37c` | **PASS** |
| `scripts/render_wave3c3_png.ps1` | `2c197e6743b6fc99009609bfe6a2b8c1ca2b71a035c47487e9b77d84c385fe31` | `2c197e6743b6fc99009609bfe6a2b8c1ca2b71a035c47487e9b77d84c385fe31` | **PASS** |
| `BPS_WAVE_3A_VISUALIZATION_SPEC.md` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | **PASS** |
| `BPS_WAVE_3B_VISUALIZATION_REPORT.md` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | **PASS** |
| `BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md` | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | **PASS** |
| `BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md` | `cda6c57bfac0d8ab84f3c38b38d9b4648b5dbc8ea5ed5d40ed6d009672d5bd12` | `cda6c57bfac0d8ab84f3c38b38d9b4648b5dbc8ea5ed5d40ed6d009672d5bd12` | **PASS** |
| `requirements.txt` | `3e052fb9e6949a8cc5cb00ae3bf226d34191a12b140c4e9cfce9684e6c9c1149` | `3e052fb9e6949a8cc5cb00ae3bf226d34191a12b140c4e9cfce9684e6c9c1149` | **PASS** |

---

## 3. Perlindungan Artefak Wave 4E & Kebersihan Static Export

- **Implementasi Chart Wave 4E:** Seluruh berkas `web/lib/charts/*` dan `web/components/charts/*` serta halaman `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/analisis-data/`, dan `/metodologi/` mencatat **`0` perubahan hash** selama Wave 4F, dan seluruh `14` grafik ECharts lulus uji regresi Browser QA (`3/3`, `3/3`, `3/3`, `5/5` di keempat viewport).
- **Keamanan Dependensi & Static Export:** `npm.cmd audit` = `0 vulnerabilities`; pemindaian `92` berkas `web/out/` menemukan `0` `/ui-preview`, `0` `*_raw.json`, `0` rahasia/API key, `0` path lokal mesin (`ADVAN`/`LENOVO`), dan `0` permintaan basemap eksternal.
