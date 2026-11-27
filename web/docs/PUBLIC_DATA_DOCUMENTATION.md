# Dokumentasi Data Publik dan Unduhan — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/PUBLIC_DATA_DOCUMENTATION.md`  
**Direktori Publik:** `web/public/data/` dan `web/public/geojson/`  
**Ekspor Statis Terverifikasi:** `web/out/data/` dan `web/out/geojson/`

---

## 1. Inventaris Aset Publik yang Disetujui

Hanya **empat berkas daftar putih** yang dihasilkan oleh `web/scripts/prepare-data.mjs` ke direktori publik dan diekspor ke `web/out/`:

| # | URL Publik | Berkas Lokal | Format | Ukuran (B) | SHA-256 | Keterangan |
|---:|---|---|---|---:|---|---|
| 1 | `/data/lampung_insight_dataset.csv` | `web/public/data/lampung_insight_dataset.csv` | CSV (UTF-8 BOM) | `27,930` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | Salinan identik byte-per-byte dari dataset terpadu 225 observasi (6 kolom baku) |
| 2 | `/geojson/lampung_indicators_2025.geojson` | `web/public/geojson/lampung_indicators_2025.geojson` | GeoJSON (`EPSG:4326`) | `1,692,979` | `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184` | Peta Wilkerstat 2025 Periode 1 (15 fitur MultiPolygon) + 45 nilai indikator 2025 |
| 3 | `/data/metadata-public.json` | `web/public/data/metadata-public.json` | JSON (UTF-8) | `12,495` | `be312484156fd1e08fece8a18467221c58810f7219f12c66081e286b7c31e2c4` | Metadata publik tersanitasi berisi definisi indikator, metodologi, cross-check, keterbatasan, atribusi, dan katalog unduhan |
| 4 | `/data/sumber-dan-metodologi.md` | `web/public/data/sumber-dan-metodologi.md` | Markdown (UTF-8) | `3,236` | `1c4d45082708452acf202735c65ebf569b4ba58b0986af744595b4d4f4182ad8` | Dokumentasi sumber BPS, metodologi indikator, penyangkalan Wilkerstat, dan panduan sitasi bagi pengguna publik |

---

## 2. Kebijakan Sanitasi dan Keamanan Publik

Seluruh berkas publik melewati pemindaian otomatis **Gate 8** sebelum `next build`:

- **Tidak diekspos ke publik:**
  - Enam respons mentah BPS API (`data/raw/{kemiskinan,rls,ahh}/*_raw.json`)
  - Geometri mentah sebelum perbaikan (`data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`)
  - Tiga CSV validasi internal (`kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv`)
  - Laporan audit internal pengembangan (`BPS_WAVE_*.md`) dan log debugging
  - Kredensial, kunci API (`BPS_API_KEY`), token, atau variabel lingkungan
  - Path absolut mesin lokal (`C:\Users\...`, `/Users/...`)
- **Keamanan CSV:** Seluruh 225 baris dan header dipindai terhadap injeksi formula spreadsheet (`=`, `+`, `-`, `@`, `\t`, `\r`); hasil pemindaian: **0 temuan**.
- **Kebijakan Pembaruan:** Metadata dan dokumentasi publik secara eksplisit menyatakan bahwa rilis ini adalah snapshot statis tervalidasi (`2021–2025`), bukan data *real-time*, dan tidak diperbarui secara otomatis.

---

## 3. Data Aplikasi Terkompilasi (Non-Publik)

Berkas JSON terkompilasi di `web/lib/data/generated/` (`dataset.generated.json`, `summary.generated.json`, `metadata.generated.json`, `geo-2025-summary.generated.json`) **tidak** diletakkan di `web/public/` dan hanya dikonsumsi saat kompilasi Next.js melalui DAL (`web/lib/data/`). Dengan demikian tidak ada berkas JSON unduhan kedua yang tidak disetujui pada direktori publik.
