# Laporan Integritas & Kontrol Perubahan SHA-256 — Lampung Insight (Wave 4D)

**Dokumen:** `BPS_WAVE_4D_INTEGRITY_REPORT.md`  
**Fase:** Wave 4D — Bagian 21 (Integrity and Change Control)  
**Tanggal Audit:** 26 November 2026  
**Baseline Pembanding:** `wave4d_preflight_hashes.json` (`162` berkas terlindungi + `8` artefak data Wave 4C)  
**Status Integritas:** **LOLOS — `0` BERKAS TERLINDUNGI BERUBAH, `0` ARTEFAK WAVE 4C BERUBAH**

---

## 1. Hasil Audit 162 Berkas Terlindungi (di luar `web/` dan `.venv/`)

| Kategori | Jumlah Baseline | Berubah | Hilang | Status |
|---|---:|---:|---:|---|
| Seluruh berkas terlindungi (`data/`, `scripts/`, laporan `BPS_*.md` Wave 1–4C) | `162` | **`0`** | **`0`** | **UTUH 100%** |
| Artefak terkompilasi & publik Wave 4C di `web/` | `8` | **`0`** | **`0`** | **IDENTIK 100%** |

---

## 2. Verifikasi SHA-256 Sumber Utama & Artefak Wave 4C (Sebelum vs Sesudah Wave 4D)

| Berkas | SHA-256 Pra-Wave 4D | SHA-256 Pasca-Wave 4D | Status |
|---|---|---|---|
| `data/processed/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **IDENTIK** |
| `web/public/data/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **IDENTIK** |
| `web/public/geojson/lampung_indicators_2025.geojson` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | **IDENTIK** |
| `web/public/data/metadata-public.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **IDENTIK** |
| `web/public/data/sumber-dan-metodologi.md` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | **IDENTIK** |
| `web/lib/data/generated/dataset.generated.json` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | `52c675cff1e5431338d268944caed96d4f0928271b0e767b6e628f214890da00` | **IDENTIK** |
| `web/lib/data/generated/summary.generated.json` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | `2120ddc68c52bb0680d118bce49d26fd86930265ee24a5458e27b2e31cf2a246` | **IDENTIK** |
| `web/lib/data/generated/metadata.generated.json` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | **IDENTIK** |
| `web/lib/data/generated/geo-2025-summary.generated.json` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | `a7d48bcb4899a1d68bbfc6ae4b99cda57aebd23383e48ca19d929ac9ff79f6fd` | **IDENTIK** |

Seluruh berkas sumber di `data/raw/`, `data/processed/`, `data/analysis/`, `data/visualizations/`, `data/metadata.json`, `scripts/`, serta kode DAL & 8 gerbang validasi Wave 4C (`web/lib/data/*.ts`, `web/scripts/*.mjs`, `web/tests/*.mjs`) tetap tidak berubah.
