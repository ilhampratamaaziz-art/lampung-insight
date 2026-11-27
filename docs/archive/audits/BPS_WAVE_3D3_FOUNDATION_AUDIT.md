# Audit Fondasi Teknis dan Dokumen — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_FOUNDATION_AUDIT.md`  
**Fase:** Wave 3D.3 — Audit Wajib Pra-Perancangan Teknis  
**Tanggal Audit:** 26 November 2026  
**Ruang Lingkup:** Verifikasi langsung seluruh `12` dokumen Wave 3D.1, `18` dokumen Wave 3D.2, `98` berkas data/skrip/laporan Wave 1–3C.3 (total `128` berkas di luar `.venv`), perekaman *snapshot* SHA-256 pra-eksekusi, serta pengukuran metrik ukuran dasar aset secara *read-only* tanpa mengubah satu pun berkas proyek.

---

## 1. Status Verifikasi Dokumen Wajib (Wave 3D.1 & Wave 3D.2)

Verifikasi langsung sistem berkas pada `C:\Users\LENOVO\Downloads\UIN2\lampung-insight` mengonfirmasi:

| Kelompok Dokumen | Jumlah Wajib | Terverifikasi Ada | Hilang | Status |
|---|---:|---:|---:|---|
| **Wave 3D.1** (`BPS_WAVE_3D1_*.md`) | `12` | `12` | `0` | **LENGKAP** |
| **Wave 3D.2** (`BPS_WAVE_3D2_*.md`) | `18` | `18` | `0` | **LENGKAP** |
| **Laporan Wave 1 – Wave 3C.3** (`BPS_*.md`) | `24` | `24` | `0` | **LENGKAP** |
| **Total Berkas Proyek Aktif (di luar `.venv`)** | `128` | `128` | `0` | **TEREKAM SHA-256** |

*Snapshot* integritas pra-Wave 3D.3 tersimpan pada berkas sementara `wave3d3_preflight_hashes.json` (`128` entri dengan ukuran byte dan hash SHA-256 eksak).

---

## 2. Inventaris Berkas Dilindungi (*Protected Baselines*) & Pengukuran Ukuran Dasar

Seluruh berkas berikut berstatus **DILINDUNGI (*Read-Only*)** dan tidak boleh diubah selama Wave 3D.3 maupun oleh aplikasi web Wave 4:

| Berkas Dilindungi | Ukuran Mentah (Byte) | Ukuran Gzip-9 *(Read-Only In-Memory)* | SHA-256 Terverifikasi | Peran Teknis |
|---|---:|---:|---|---|
| `data/processed/lampung_insight_dataset.csv` | `27.930` | `1.838` (`1,8 KB`) | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | Sumber kebenaran tabular utama (`225` baris, `6` kolom) |
| `data/processed/kemiskinan_validation.csv` | `7.565` | — | Terekam di snapshot | Validasi silang Kemiskinan (`75` baris) + kandidat unduhan CSV |
| `data/processed/rls_validation.csv` | `7.906` | — | Terekam di snapshot | Validasi silang RLS (`75` baris) + kandidat unduhan CSV |
| `data/processed/ahh_validation.csv` | `10.146` | — | Terekam di snapshot | Validasi silang UHH (`75` baris) + kandidat unduhan CSV |
| `data/metadata.json` | `10.775` | `2.370` (`2,3 KB`) | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` | Metadata ekstraksi API BPS (`domain 1800`, `var_id 36/243/241`) |
| `data/analysis/*.csv` (`23` berkas) | `138.933` (`135,7 KB`) | — | Terekam di snapshot | `21` keluaran EDA Wave 2A–2D + `2` audit Wave 3C.3 |
| `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `2.007.605` | — | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` | Arsip mentah *immutable* BPS Wilkerstat 2025 Periode 1 (internal, **tidak diekspos ke web**) |
| `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `1.675.630` | `332.961` (`325,2 KB`) | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` | Geometri dasar tervalidasi RFC 7946 (`15` MultiPolygon, `101` poligon, `89.010` simpul) |
| `data/processed/geospatial/lampung_poverty_2025.geojson` | `1.691.072` | `342.856` (`334,8 KB`) | Terekam di snapshot | GeoJSON tergabung Kemiskinan 2025 (unduhan publik v1) |
| `data/processed/geospatial/lampung_education_2025.geojson` | `1.691.182` | `342.904` (`334,9 KB`) | Terekam di snapshot | GeoJSON tergabung Pendidikan 2025 (unduhan publik v1) |
| `data/processed/geospatial/lampung_health_2025.geojson` | `1.691.924` | `343.287` (`335,2 KB`) | Terekam di snapshot | GeoJSON tergabung Kesehatan 2025 (unduhan publik v1) |
| `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `15.525` | `1.066` (`1,0 KB`) | Terekam di snapshot | Atribut spasial 2025 (`45` baris, kode BPS + PUM) |
| `data/processed/geospatial/region_name_mapping.csv` | `2.998` | — | Terekam di snapshot | Crosswalk deterministik `15` wilayah (`1801`–`1872`) |
| `data/raw/geospatial/geospatial_source_manifest.json` | `5.183` | — | Terekam di snapshot | Manifes *provenance* geospasial & bukti ketentuan BPS/BIG |
| `data/visualizations/static/` (`13` berkas) & `geographic/` (`7` berkas) | `~10,9 MB` | — | Terekam di snapshot | Aset visualisasi statis Wave 3B & 3C.3 |
| `requirements.txt` & `scripts/` (`3` skrip) | `74.334` | — | Terekam di snapshot | `pandas`, `numpy`; skrip Wave 3B & 3C.3 |

---

## 3. Kondisi Lingkungan Teknis Aktual (Fakta Terverifikasi vs Belum Terverifikasi)

### Fakta Teknis Terverifikasi
1. **Struktur proyek saat ini:** Belum ada aplikasi web (`0` berkas `package.json`, `0` direktori `app/`/`src/`, `config/` dan `tests/` masih kosong).
2. **Lingkungan Python:** `.venv` menggunakan Python `3.12.10` dengan `pandas 3.1.1` dan `numpy 2.5.5` (`requirements.txt` hanya berisi `pandas` dan `numpy`).
3. **Alat pengembangan host Windows:** `Node.js v26.13.0`, `npm.cmd 11.20.0` (catatan: `npm.ps1` diblokir oleh PowerShell `ExecutionPolicy` lokal), dan `Git 2.56.1.windows.1`.
4. **Fakta ukuran dasar kompresi geospasial:** Tanpa penyederhanaan apa pun, 1 berkas geometri terperbaiki berukuran `1,68 MB` mentah dan **`325,2 KB` gzip-9**; sementara memuat 3 GeoJSON tergabung terpisah menghabiskan `~5,07 MB` mentah (`~1.005 KB` gzip-9). Fakta ini menjadi dasar evaluasi objektif target `≤ 200 KB` pada `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md`.

### Asumsi / Hal Belum Terverifikasi (Wajib Diverifikasi pada Wave 4)
1. Versi Node.js LTS yang tersedia secara default pada *build image* **Cloudflare Pages** (umumnya Node `20` atau `22` LTS; harus ditetapkan eksplisit lewat `NODE_VERSION` saat konfigurasi Wave 4G, karena host lokal memakai Node `v26.13.0` yang lebih baru dari LTS).
2. Ukuran akhir geometri setelah optimasi TopoJSON/simplifikasi dan skor aktual Core Web Vitals (`LCP`, `INP`, `CLS`) belum dapat diklaim lolos sebelum diukur nyata di Wave 4C/4F/4G.
3. Ketersediaan paket pustaka web (`next`, `react`, `echarts`, `leaflet`, `tailwindcss`, `vitest`, `playwright`) di jaringan saat instalasi Wave 4A.

---

## 4. Kesimpulan Audit Fondasi

Seluruh prasyarat dokumentasi (`30` dokumen Wave 3D.1–3D.2), aset data tervalidasi (`225` observasi + `15` poligon 2025), serta `6` keputusan *Approval Gate 1* lengkap dan konsisten. Proyek berada pada kondisi **SIAP** untuk penyusunan cetak biru teknis Wave 3D.3.
