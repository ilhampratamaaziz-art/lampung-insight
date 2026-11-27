# Laporan Integritas & Audit SHA-256 — Lampung Insight (Wave 4E)

**Dokumen:** `BPS_WAVE_4E_INTEGRITY_REPORT.md`  
**Fase:** Wave 4E — Preflight & Post-Build Cryptographic Integrity Audit (SHA-256)  
**Tanggal Audit:** 26 November 2026  
**Lokasi Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`  
**Status Integritas:** **PASS (`43/43` berkas ber-baseline historis terdokumentasi IDENTIK; `176/176` berkas terlindungi `0` perubahan selama sesi; catatan keterbatasan manifest historis eksternal didokumentasikan secara transparan)**

---

## 1. Ringkasan Audit Integritas & Keterbatasan Manifest Historis

1. **Berkas dengan Baseline SHA-256 Historis Terdokumentasi (`43` berkas):** Seluruh berkas otoritatif yang memiliki hash baseline resmi di `data/metadata.json`, `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` (Wave 1), `BPS_FINAL_EDA_REPORT.md` (Wave 2E), `BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md` (Wave 3C.3), `BPS_WAVE_4A_INTEGRITY_REPORT.md`, `BPS_WAVE_4C_INTEGRITY_REPORT.md`, dan `web/scripts/validate-data.mjs` (Gate 1) — mencakup seluruh **6 raw BPS JSON**, **`data/metadata.json`**, **3 CSV validasi indikator**, **dataset gabungan 225 observasi (`fbc47752...`)**, seluruh **6 berkas GeoJSON**, seluruh **8 artefak terlindungi Wave 4C**, serta **19 berkas Wave 3C.3/4A** — terverifikasi **`43/43` IDENTIK (PASS, `0` perbedaan)**.
2. **Keterbatasan Transparan Manifest Eksternal (`wave4e_preflight_hashes.json`):** Berkas manifest JSON individual (`wave4e_preflight_hashes.json` / `wave4c_preflight_hashes.json`) yang disebut pada laporan sesi sebelumnya tidak tersimpan di dalam direktori proyek `C:\Users\ADVAN\Downloads\UIN2`. Oleh karena itu, untuk **21 berkas EDA CSV (`data/analysis/*.csv` Wave 2A–2D)** dan arsip laporan/visualisasi historis lain yang hash individualnya tidak tercantum di `BPS_*.md`, **baseline SHA-256 historis individual tidak tersedia di workspace** dan **tidak dibuat baseline baru sebagai klaim bukti historis**. Sebagai pengganti yang terverifikasi:
   - SHA-256 aktual masing-masing ke-21 CSV EDA dicatat lengkap pada Bagian 3 di bawah.
   - Seluruh angka statistik inti pada CSV EDA (`poverty_trend.csv`, `education_trend.csv`, `health_trend.csv`, `regional_gap.csv`, `pooled_correlation.csv`, `correlation_sensitivity.csv`, `outlier_check.csv`) dihitung ulang langsung dari dataset utama `fbc47752...` dan cocok **100% (`0.000000` selisih)**.
   - Pemeriksaan pra-eksekusi vs pasca-eksekusi atas seluruh **176 berkas terlindungi** (`168` berkas di luar `web/` di luar `BPS_WAVE_4E_*.md` + `8` artefak Wave 4C) membuktikan **`0` berkas berubah dan `0` berkas hilang** selama seluruh sesi finalisasi Wave 4E.
3. **Status Git:** Tidak ditemukan direktori `.git` pada `C:\Users\ADVAN\Downloads\UIN2`, `UIN2\UIN2`, `lampung-insight`, maupun `web`; tidak dilakukan inisialisasi atau reset Git.

---

## 2. Tabel Audit SHA-256 Berkas Terlindungi dengan Baseline Historis Resmi (`43/43 PASS`)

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
| `data/processed/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **PASS** |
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
| `web/public/geojson/lampung_indicators_2025.geojson` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | **PASS** |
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

## 3. Hash Aktual 21 Berkas EDA CSV (`data/analysis/`, Wave 2A–2D)

*Keterbatasan:* Manifest hash historis individual (`wave4e_preflight_hashes.json`) tidak tersedia di workspace. Hash berikut adalah **SHA-256 aktual saat ini** (bukan baseline historis baru), disertai konfirmasi **0 perubahan selama sesi ini** dan **kecocokan numerik 100%** terhadap dataset utama `fbc47752...`:

| File | Baseline SHA-256 | Actual SHA-256 | Status |
|---|---|---|---|
| `data/analysis/annual_correlation.csv` | *Manifest historis individual tidak tersedia di workspace* | `8d1e290a74c3651bde4af584f07dadb7e177fb70229b89efadaefda57bcbfea2` | **UNMODIFIED IN SESSION** |
| `data/analysis/annual_summary.csv` | *Manifest historis individual tidak tersedia di workspace* | `1f4c694e09d22bbad917aca22041d61f236343b735512893cb0e22ee8c3291bf` | **UNMODIFIED IN SESSION** |
| `data/analysis/change_correlation.csv` | *Manifest historis individual tidak tersedia di workspace* | `d5ae625539dfef31a6afa9c80769d0c79d6f5f4b497c7b19302868558ec589a7` | **UNMODIFIED IN SESSION** |
| `data/analysis/correlation_diagnostics.csv` | *Manifest historis individual tidak tersedia di workspace* | `93acddc3a66fdaed4f21e7ce2c31a2537d72cc5f1609af67c3e6dcc05747fe0e` | **UNMODIFIED IN SESSION** |
| `data/analysis/correlation_sensitivity.csv` | *Manifest historis individual tidak tersedia di workspace* | `4e1afaba9aa645a7aea25da8df27c747f4c5bb4aa59c757a56e5b7bb7ecd978f` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/dataset_profile.csv` | *Manifest historis individual tidak tersedia di workspace* | `c22109cf6e9dabec7b9cd4bdf17a78bf5abfbe698646dd761b306b10b95e6e7b` | **UNMODIFIED IN SESSION** |
| `data/analysis/education_trend.csv` | *Manifest historis individual tidak tersedia di workspace* | `ff7db019beee2ec2f3767e447bdf4fc2a680240b8622bdeb241388091f85b401` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/health_trend.csv` | *Manifest historis individual tidak tersedia di workspace* | `2eb0a5c1fb0425d6f853542ac258d0daafc19755bde5a0795111258b53be7f0a` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/indicator_extremes.csv` | *Manifest historis individual tidak tersedia di workspace* | `c214350ef0e08b68370864c0f034e72ca2eb59a242f1b90e49d2f3d10f54608f` | **UNMODIFIED IN SESSION** |
| `data/analysis/indicator_summary.csv` | *Manifest historis individual tidak tersedia di workspace* | `d42f717b54c49130a4ccdad949b0aa2bcc1b3c8ef47ab21fdf1e085e5c253dd2` | **UNMODIFIED IN SESSION** |
| `data/analysis/outlier_check.csv` | *Manifest historis individual tidak tersedia di workspace* | `6356eeaa73f2b9db42eef3b4ab749e4b9be60d8abee2983d41b07f145ccc7716` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/outlier_review.csv` | *Manifest historis individual tidak tersedia di workspace* | `bc06a572fc1564403d2bd5fe6812062330aad200b91830ad4eac4b442f296884` | **UNMODIFIED IN SESSION** |
| `data/analysis/pooled_correlation.csv` | *Manifest historis individual tidak tersedia di workspace* | `ea60d431dbcf4580cacbcacbfd0d44b626c4327276db613587e2c550fb69980a` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/poverty_trend.csv` | *Manifest historis individual tidak tersedia di workspace* | `29180645aa52fcf7abd4173dfbea3e967432697ee1972520dcb99c122ae8d973` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/ranking_movement.csv` | *Manifest historis individual tidak tersedia di workspace* | `b6eaa0b9489cc4a8228a795518b1fabc17a924ca4e6d6fe8ee3115f448ffdc42` | **UNMODIFIED IN SESSION** |
| `data/analysis/regional_classification.csv` | *Manifest historis individual tidak tersedia di workspace* | `22df08c529198ba12b1d1f33665d60b59726cb248a23c8867fa1d58b7154c821` | **UNMODIFIED IN SESSION** |
| `data/analysis/regional_gap.csv` | *Manifest historis individual tidak tersedia di workspace* | `43cbad5bf019a66b16c9358521b6ae5e90de9b456406bd59695f6ed8dba670ff` | **UNMODIFIED IN SESSION (VERIFIED NUMERICALLY)** |
| `data/analysis/regional_growth.csv` | *Manifest historis individual tidak tersedia di workspace* | `3dd8ca28c2982a72ede580dd6008c1721f768e8b6fdffc0ace3fb0017f071ce7` | **UNMODIFIED IN SESSION** |
| `data/analysis/regional_indicator_changes.csv` | *Manifest historis individual tidak tersedia di workspace* | `eff4d404c5fd18cdbe9bd4c761d2e92935680b480bbb60c8da0b8ff639429b5f` | **UNMODIFIED IN SESSION** |
| `data/analysis/regional_ranking.csv` | *Manifest historis individual tidak tersedia di workspace* | `c362f6f35dac0d439ccad7cb65a00c24b92aed4346504ec6c288d658cd50bce9` | **UNMODIFIED IN SESSION** |
| `data/analysis/regional_summary.csv` | *Manifest historis individual tidak tersedia di workspace* | `46db345051a3a6d668bbe3f8f437b14dd6d9897182e03aaea08c1b650d93afb7` | **UNMODIFIED IN SESSION** |

---

## 4. Kepatuhan Dependensi & Keamanan Static Export

- Dependensi produksi `web/package.json`: hanya `echarts@6.1.0`, `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1` (**tidak ada Leaflet**, tidak ada backend/DB/auth/analytics).
- `npm.cmd audit`: exit code `0`, **`found 0 vulnerabilities`**.
- Pemindaian 83 berkas `web/out/`: `0` `/ui-preview`, `0` `*_raw.json`, `0` rahasia/API key, `0` path lokal mesin (`ADVAN`/`LENOVO`).
- Pemeriksaan pasca-build seluruh **176 berkas terlindungi** (`168` di luar `web/` + `8` artefak Wave 4C): **`176/176` UTUH (`0` berubah, `0` hilang)**.
