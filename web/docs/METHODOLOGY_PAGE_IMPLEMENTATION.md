# Implementasi Halaman Metodologi (`/metodologi/`) — Lampung Insight (Wave 4D)

**Dokumen:** `web/docs/METHODOLOGY_PAGE_IMPLEMENTATION.md`  
**Berkas Rute:** `web/app/metodologi/page.tsx` (React Server Component)  
**Ekspor Statis:** `web/out/metodologi/index.html` (`110,305` B)

---

## 1. Cakupan Transparansi Metodologi

Seluruh konten metadata pada `/metodologi/` ditarik langsung dari lapisan metadata tervalidasi (`getPublicMetadata`, `getDataProvenance`, `getAllIndicatorProvenance`, `getGeographicProvenance`, `getKnownLimitations`, dan `getPublicDownloadCatalog`) tanpa mengarang URL ataupun mengekspos berkas mentah internal:

1. **Sumber Data Resmi:** Menyatakan peran BPS RI dan BPS Provinsi Lampung (`domain 1800`), status validasi `LOLOS`, tanggal ekstraksi (`2026-11-25`), status independen non-afiliasi, serta daftar rujukan tabel/publikasi pembanding resmi dan dokumentasi BPS Web API yang terverifikasi.
2. **Definisi Tiga Indikator Resmi:** Menggunakan `IndicatorDefinition` untuk Kemiskinan (`kemiskinan`, `var_id=36`, `%`, seri Maret), RLS (`rls`, `var_id=243`, `Tahun`, Metode Baru), dan UHH (`uhh`, `var_id=241`, `Tahun`, LF SP2020).
3. **Cakupan Geografis:** Menjelaskan 15 kabupaten/kota Provinsi Lampung, aset BPS Wilkerstat 2025 Periode 1 (`EPSG:4326`), aturan crosswalk kode 4 digit BPS (`1801`–`1872`), tautan resmi Peta Wilkerstat BPS RI, serta penyangkalan batas administratif hukum.
4. **Metodologi Validasi (8 Gerbang Pra-Build):** Menyajikan ringkasan transparan Gate 1 hingga Gate 8 (integritas berkas/SHA-256, skema 6 kolom, observasi 225, keunikan/kelengkapan, domain numerik, metadata/provenance, geospasial 2025, serta integritas aset publik & build) tanpa memaparkan rahasia maupun log debugging internal.
5. **Metodologi Visualisasi Statistik (Apache ECharts) & Klasifikasi Peta Fisher–Jenks (`#mesin-visualisasi`, `#klasifikasi-peta`):** Menjelaskan keterlacakan 225 observasi, rata-rata sederhana 15 wilayah, integritas skala sumbu, serta metode klasifikasi koroplet *Fisher–Jenks* (`k = 5`, kelas `K1–K5`, GVF, penyesuaian batas kelas per indikator, contoh data 2025, serta batasan non-normatif dan non-kausal) yang ditarik langsung dari `MAP_INDICATOR_CONFIGS` dan `buildInteractiveMap2025Data()` di sisi server tanpa memuat bundel Leaflet pada klien.
6. **Keterbatasan Data & Kebijakan Pembaruan:** Menjelaskan periode Maret kemiskinan, Metode Baru RLS, LF SP2020 UHH, penguncian batas peta 2025 (ketiadaan batas historis 2021–2024), sifat deskriptif non-kausal, dan sifat snapshot statis non-*real-time*.
7. **Unduhan Publik Terverifikasi:** Menghubungkan `DataDownloadLinks` ke seluruh 4 berkas publik tervalidasi (`/data/lampung_insight_dataset.csv`, `/geojson/lampung_indicators_2025.geojson`, `/data/metadata-public.json`, `/data/sumber-dan-metodologi.md`) — seluruhnya terverifikasi HTTP `200`.
