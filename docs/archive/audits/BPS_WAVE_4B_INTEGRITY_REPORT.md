# Laporan Audit Integritas dan Kepatuhan Ruang Lingkup — Lampung Insight (Wave 4B)

**Dokumen:** `BPS_WAVE_4B_INTEGRITY_REPORT.md`  
**Fase:** Wave 4B — Verifikasi Integritas Berkas Dilindungi & Kontrol Perubahan  
**Tanggal Audit:** 26 November 2026  
**Baseline Perbandingan:** `wave4b_preflight_hashes.json` (`151` berkas dilindungi di luar `web/` dan `.venv`)

---

## 1. Hasil Verifikasi SHA-256 Berkas Dilindungi (`151/151` Utuh)

| Metrik Integritas | Hasil Aktual | Target Wajib | Status |
|---|---:|---:|---|
| Berkas dilindungi diperiksa (Wave 1–3D.3 + Wave 4A root) | `151` | `151` | **LOLOS** |
| Berkas dilindungi yang berubah (*Changed*) | **`0`** | `0` | **LOLOS** |
| Berkas dilindungi yang hilang (*Missing*) | **`0`** | `0` | **LOLOS** |
| Modifikasi tak berizin (*Unapproved modifications*) | **`0`** | `0` | **LOLOS** |

### Verifikasi Hash Baseline Kritis
- `data/processed/lampung_insight_dataset.csv`: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` (**IDENTIK**)
- `data/metadata.json`: `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` (**IDENTIK**)
- `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`: `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` (**IDENTIK**)
- `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson`: `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` (**IDENTIK**)

---

## 2. Verifikasi Kepatuhan Ruang Lingkup Wave 4B & Keamanan

- **Komponen / Fitur Dilarang pada Wave 4B:**
  - `web/components/charts/`, `web/components/maps/`, `web/components/data/`, `web/lib/data/`, `web/lib/charts/`, `web/lib/maps/`, `web/lib/url/`, `web/public/data/`, `web/public/geojson/` seluruhnya tetap bersih (hanya `.gitkeep`).
  - `0` halaman publik akhir (7 halaman Wave 4D–4F) dibuat.
  - `0` pemasangan `echarts` atau `leaflet`, `0` dataset CSV/GeoJSON disalin, `0` DAL/API/database, `0` analitik pengunjung, `0` *deployment*.
- **Eksklusi `/ui-preview` dari Produksi:** Terverifikasi `0` berkas rute dan `0` referensi teks pratinjau di dalam `web/out/`.
- **Status Lockfile & Dependensi:** `web/package.json` dan `web/package-lock.json` tetap tidak berubah dari Wave 4A (`368` paket diaudit, `0 vulnerabilities`).
- **Status Git:** Belum ada repositori `.git`; `web/.gitignore` melindungi seluruh artefak build (`node_modules/`, `.next/`, `out/`, `.env*`). Tidak ada commit atau push dilakukan.
