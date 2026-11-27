# Laporan Keamanan, Privasi & Integritas Data Wave 4G — Lampung Insight

**Dokumen:** `BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md`  
**Cakupan:** AC-4G-05 (Security & Privacy) & AC-4G-06 (Data Integrity, 43 Historical SHA-256 Baselines & 45/45 GeoJSON Parity)  
**Tanggal Audit:** 26 November 2026

---

## 1. Audit Kerentanan Dependensi (`npm audit`)

| Perintah Dijalankan | Cakupan Paket | Critical | High | Moderate | Low | Total | Status |
|---|---|---:|---:|---:|---:|---:|---|
| `npm.cmd audit --omit=dev` | Dependensi produksi (`next`, `react`, `react-dom`, `echarts`, `leaflet`) | `0` | `0` | `0` | `0` | **`0`** | **PASS** |
| `npm.cmd audit` | Seluruh dependensi termasuk `devDependencies` QA Wave 4G | `0` | `0` | `0` | `0` | **`0`** | **PASS** |

---

## 2. Pengerasan Header Keamanan & Cache Produksi (`web/public/_headers` → `web/out/_headers`)

Berkas `web/public/_headers` telah dilengkapi sesuai `BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md` dan `BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md`, lalu disalin utuh oleh `next build` ke `web/out/_headers`:

```text
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/data/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/geojson/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/
  Cache-Control: public, max-age=0, must-revalidate
```

### Rasional Teknis CSP (`AR-05`) & Pengujian Langsung pada Browser
- **Pengukuran Skrip Inline Next.js 16 Static Export:** Pada 7 halaman HTML hasil `output: "export"`, Next.js menyisipkan `21–31` skrip inline hidrasi RSC per rute (**`139` hash SHA-256 unik** lintas 7 rute) tanpa server runtime untuk menghasilkan *nonce* per permintaan.
- **Keputusan Keamanan:** `script-src` mempertahankan `'self' 'unsafe-inline'` agar hidrasi React/Next.js tidak rusak, sambil **tetap mengunci ketat**:
  - **0 `'unsafe-eval'`**
  - **0 domain eksternal** (`default-src 'self'`, `connect-src 'self'`, `font-src 'self'`)
  - **`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`**
  - **0 penggunaan `dangerouslySetInnerHTML`** di seluruh komponen aplikasi (tooltip peta Leaflet dibangun dengan DOM API `document.createElement` + `textContent`).
- **Hasil Uji CSP Aktual (`tests/e2e/app.spec.ts`):** Seluruh 7 rute diuji melalui server statis dengan injeksi `_headers` produksi nyata → **`0` pelanggaran CSP**, **`0` console error**, **`0` page error**, hidrasi Next.js, 14 grafik ECharts, dan peta Leaflet 15 poligon berfungsi 100%.

---

## 3. Audit Artefak Static Export (`web/out/`) & Privasi

Hasil pemindaian otomatis `verify_wave4g_integrity.mjs` atas direktori `web/out/`:

| Parameter Audit `web/out/` | Hasil Aktual | Target | Status |
|---|---|---|---|
| Jumlah berkas & ukuran total | `96` berkas (`5.815.617 B` / `5,55 MiB`) | Lengkap & ringan | **PASS** |
| 7 rute utama + `404.html` + `_headers` + 4 aset publik | **`13/13` hadir (`missingOut: []`)** | `0` berkas hilang | **PASS** |
| Berkas `ui-preview` internal | **`0` berkas** (`page.dev.tsx` dikecualikan) | `0` | **PASS** |
| Berkas mentah `data/raw/*_raw.json` | **`0` berkas** | `0` | **PASS** |
| Kebocoran rahasia (`BPS_API_KEY`), `.env*`, atau path lokal (`C:\Users\ADVAN`, `Lenovo`) | **`0` kebocoran (`outLeaks: []`)** | `0` | **PASS** |
| Permintaan jaringan eksternal & pelacakan analitik pengunjung v1 | **`0` permintaan eksternal**, **`0` skrip analitik/cookie pelacak** | `0` di v1 | **PASS** |

---

## 4. Audit Integritas Data & 43 Historical SHA-256 Baselines

### 4.1 Ringkasan Verifikasi Integritas Menyeluruh (`verify_wave4g_integrity.mjs` — `EXIT=0`)
- **43 Historical SHA-256 Baselines:** **`43/43` PASS (`0` gagal)**
- **Snapshot 332 Berkas Terlindungi (Pra-Wave 4G vs Pasca-Wave 4G):** **`332/332` cocok (`0` berubah, `0` hilang)**
- **Berkas Grafik Wave 4E (`web/lib/charts/*` & `web/components/charts/*`):** **`0` perubahan**
- **Paritas Dataset Utama vs GeoJSON 2025:** **`225` observasi CSV** (`15` wilayah × `5` tahun × `3` indikator) & **`45/45` nilai 2025 cocok eksak** di `15/15` fitur `MultiPolygon`.

### 4.2 Tabel Perbandingan Lengkap 43 Historical SHA-256 Baselines

| # | Berkas Terlindungi | Baseline SHA-256 | Actual SHA-256 | Status |
|---|---|---|---|---|
| 1 | `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **PASS** |
| 2 | `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **PASS** |
| 3 | `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **PASS** |
| 4 | `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **PASS** |
| 5 | `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **PASS** |
| 6 | `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **PASS** |
| 7 | `data/metadata.json` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | **PASS** |
| 8 | `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **PASS** |
| 9 | `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **PASS** |
| 10 | `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **PASS** |
| 11 | `data/processed/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **PASS** |
| 12 | `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | **PASS** |
| 13 | `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | **PASS** |
| 14 | `data/processed/geospatial/region_name_mapping.csv` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | **PASS** |
| 15 | `data/raw/geospatial/geospatial_source_manifest.json` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` | **PASS** |
| 16 | `data/processed/geospatial/lampung_poverty_2025.geojson` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` | `862026ae2874c91758e7cfa941b02b72d41655d1b7b94aefbc18efdad2ad1dd3` | **PASS** |
| 17 | `data/processed/geospatial/lampung_education_2025.geojson` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` | `8abbef9e282fcbb2b780dae8ff72d0dfceb8f4d5cce335964f4b4e5d5e29c149` | **PASS** |
| 18 | `data/processed/geospatial/lampung_health_2025.geojson` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` | `b3b280503d17d27c9ae0687483814b899427c59922a033b07c16425fa2b91423` | **PASS** |
| 19 | `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` | `21705df782a90ba39679fef2aee830a09004b056c67691fdce898247ec58f1f9` | **PASS** |
| 20 | `data/analysis/wave3c3_input_structure_audit.csv` | `7424a4331ba688994f83fef43e84bd3b343424e7b18217634fbd152ec5d22e32` | `7424a4331ba688994f83fef43e84bd3b343424e7b18217634fbd152ec5d22e32` | **PASS** |
| 21 | `data/analysis/wave3c3_indicator_2025_audit.csv` | `f6554e04c6fe903d349e251299249bdba4ec13b7a131955216773fc267aae26d` | `f6554e04c6fe903d349e251299249bdba4ec13b7a131955216773fc267aae26d` | **PASS** |
| 22 | `web/lib/data/generated/dataset.generated.json` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | **PASS** |
| 23 | `web/lib/data/generated/summary.generated.json` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | **PASS** |
| 24 | `web/lib/data/generated/metadata.generated.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **PASS** |
| 25 | `web/lib/data/generated/geo-2025-summary.generated.json` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | **PASS** |
| 26 | `web/public/data/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **PASS** |
| 27 | `web/public/data/metadata-public.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **PASS** |
| 28 | `web/public/data/sumber-dan-metodologi.md` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | **PASS** |
| 29 | `web/public/geojson/lampung_indicators_2025.geojson` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | **PASS** |
| 30 | `data/visualizations/geographic/poverty_choropleth_2025.png` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` | **PASS** |
| 31 | `data/visualizations/geographic/poverty_choropleth_2025.svg` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` | **PASS** |
| 32 | `data/visualizations/geographic/education_choropleth_2025.png` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` | **PASS** |
| 33 | `data/visualizations/geographic/education_choropleth_2025.svg` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` | **PASS** |
| 34 | `data/visualizations/geographic/health_choropleth_2025.png` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` | **PASS** |
| 35 | `data/visualizations/geographic/health_choropleth_2025.svg` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` | **PASS** |
| 36 | `data/visualizations/geographic/README.md` | `35a5e5fcc97d181bea66468dd798c760b7578737d350d13582b742401504076b` | `35a5e5fcc97d181bea66468dd798c760b7578737d350d13582b742401504076b` | **PASS** |
| 37 | `scripts/generate_wave3c3_choropleths.py` | `aced09a6a62ba2b4e99e9e4f8024ecc8d0b47677ef3607185fa752a28dc3a37c` | `aced09a6a62ba2b4e99e9e4f8024ecc8d0b47677ef3607185fa752a28dc3a37c` | **PASS** |
| 38 | `scripts/render_wave3c3_png.ps1` | `2c197e6743b6fc99009609bfe6a2b8c1ca2b71a035c47487e9b77d84c385fe31` | `2c197e6743b6fc99009609bfe6a2b8c1ca2b71a035c47487e9b77d84c385fe31` | **PASS** |
| 39 | `BPS_WAVE_3A_VISUALIZATION_SPEC.md` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | **PASS** |
| 40 | `BPS_WAVE_3B_VISUALIZATION_REPORT.md` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | **PASS** |
| 41 | `BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md` | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | `7b62adbedc681981fd2340ba2fb1abeb42733e43f50319d3a4b5287755c324a2` | **PASS** |
| 42 | `BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md` | `cda6c57bfac0d8ab84f3c38b38d9b4648b5dbc8ea5ed5d40ed6d009672d5bd12` | `cda6c57bfac0d8ab84f3c38b38d9b4648b5dbc8ea5ed5d40ed6d009672d5bd12` | **PASS** |
| 43 | `requirements.txt` | `3e052fb9e6949a8cc5cb00ae3bf226d34191a12b140c4e9cfce9684e6c9c1149` | `3e052fb9e6949a8cc5cb00ae3bf226d34191a12b140c4e9cfce9684e6c9c1149` | **PASS** |

---

## 5. Ringkasan PASS / FAIL / BLOCKED & Risiko Keamanan Tersisa

| Kontrol Keamanan & Integritas | Status | Catatan |
|---|---|---|
| `npm.cmd audit --omit=dev` & `npm.cmd audit` (`0` vulnerabilities) | **PASS** | `0` Critical, `0` High, `0` Moderate, `0` Low |
| `web/public/_headers` (`HSTS`, `CSP`, `Cache-Control`, `XFO`, `nosniff`, `Permissions-Policy`) | **PASS** | Teruji langsung pada 7 rute Next.js 16 static export (`0` CSP error) |
| Audit `web/out/` (`0` raw JSON, `0` `ui-preview`, `0` secrets/paths, `0` analytics) | **PASS** | `96` berkas bersih, `5,55 MiB` |
| `43/43` Historical SHA-256 Baselines & `332/332` Snapshot Terlindungi | **PASS** | `0` modifikasi pada data, EDA, GeoJSON, Wave 4C DAL, dan Wave 4E charts |
| Paritas `225` observasi & `45/45` nilai GeoJSON 2025 | **PASS** | `15/15` fitur `MultiPolygon` Wilkerstat 2025 Periode 1 utuh *lossless* |
| Risiko Residual CSP `'unsafe-inline'` pada `script-src` (`AR-05`) | **TERDOKUMENTASI (Diterima untuk Static Export)** | Konsekuensi teknis arsitektur static export Next.js 16 (`139` skrip RSC inline tanpa server nonce); dimitigasi keras oleh zero `'unsafe-eval'`, zero input pengguna/backend, zero `dangerouslySetInnerHTML`, dan zero domain eksternal. |
| Validasi Header Live HTTPS Cloudflare Pages | **TERTUNDA (Gate 4)** | Akan diverifikasi pada URL *Preview* Cloudflare Pages setelah Gate 4 disetujui. |
