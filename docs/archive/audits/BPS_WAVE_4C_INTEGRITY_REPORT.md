# Laporan Integritas & Kontrol Perubahan SHA-256 — Lampung Insight (Wave 4C)

**Dokumen:** `BPS_WAVE_4C_INTEGRITY_REPORT.md`  
**Fase:** Wave 4C — Bagian 18 (Integrity and Change Control)  
**Tanggal Audit Pasca-Implementasi:** 26 November 2026  
**Baseline Pembanding:** Snapshot pra-integrasi `wave4c_preflight_hashes.json` (`156` berkas terlindungi)  
**Status Integritas:** **LOLOS — `0` BERKAS TERLINDUNGI BERUBAH, `0` HILANG**

---

## 1. Ringkasan Audit Integritas 156 Berkas Terlindungi

| Metrik Audit | Hasil |
|---|---:|
| Total berkas terlindungi di luar `web/` dan `.venv/` (pra-Wave 4C) | `156` |
| Berkas terlindungi yang berubah SHA-256 | **`0`** |
| Berkas terlindungi yang hilang/terhapus | **`0`** |
| Berkas baru di akar proyek (seluruhnya laporan resmi Wave 4C `BPS_WAVE_4C_*.md`) | `6` |
| Total berkas di `web/` (di luar `node_modules/`, `.next/`, `out/`) pra-Wave 4C → pasca-Wave 4C (sebelum 6 `web/docs/` baru) | `74` → `99` (+`6` `web/docs/` = `105`) |

---

## 2. Perbandingan SHA-256 Berkas Sumber Kritis (Sebelum vs Sesudah)

| Berkas Otoritatif | SHA-256 Sebelum | SHA-256 Sesudah | Status |
|---|---|---|---|
| `data/processed/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **IDENTIK** |
| `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **IDENTIK** |
| `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **IDENTIK** |
| `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **IDENTIK** |
| `data/metadata.json` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | **IDENTIK** |
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **IDENTIK (= metadata)** |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **IDENTIK (= metadata)** |
| `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **IDENTIK (= metadata)** |
| `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **IDENTIK (= metadata)** |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **IDENTIK (= metadata)** |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **IDENTIK (= metadata)** |
| `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | **IDENTIK** |
| `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | **IDENTIK** |
| `data/processed/geospatial/region_name_mapping.csv` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` | **IDENTIK** |

---

## 3. Hash SHA-256 Keluaran Turunan Wave 4C (Reprodusibel 100%)

| Berkas Turunan | Ukuran (B) | SHA-256 Aktual |
|---|---:|---|
| `web/lib/data/generated/dataset.generated.json` | `82,694` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` |
| `web/lib/data/generated/summary.generated.json` | `1,335` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` |
| `web/lib/data/generated/metadata.generated.json` | `12,495` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` |
| `web/lib/data/generated/geo-2025-summary.generated.json` | `23,199` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` |
| `web/public/data/lampung_insight_dataset.csv` | `27,930` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` |
| `web/public/data/metadata-public.json` | `12,495` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` |
| `web/public/data/sumber-dan-metodologi.md` | `3,236` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` |
| `web/public/geojson/lampung_indicators_2025.geojson` | `1,692,979` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` |

Pengujian reprodusibilitas otomatis (Suite 14.5) membuktikan bahwa dua eksekusi independen `prepareData()` ke direktori terpisah menghasilkan kedelapan hash SHA-256 yang **100% identik byte-per-byte**.
