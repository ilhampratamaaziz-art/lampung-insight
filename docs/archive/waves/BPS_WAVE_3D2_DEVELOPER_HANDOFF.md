# Spesifikasi Serah Terima Pengembang (*Developer Handoff*) — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md`  
**Fase:** Wave 3D.2 — Fase 16 (Design Handoff Specification)  
**Tanggal Penyusunan:** 26 November 2026  
**Target Pembaca:** Tim pengembang teknis Wave 3D.3 & Wave 4 (Frontend Next.js/TypeScript, Data Pipeline Python/Node, QA Automation)  
**Batasan Ruang Lingkup:** Dokumen spesifikasi serah terima saja; tidak ada kode produksi atau instalasi paket pada Wave 3D.2.

---

## 1. Inventaris Halaman (*Page Inventory*)

| No. | Rute URL | Judul Halaman (`H1`) | Kontainer Maks | Tema Aksen | Bundel Data Utama |
|---:|---|---|---|---|---|
| 1 | `/` | Memahami Pembangunan Lampung Melalui Data. | `1280px` | Navy `#102B46` + 3 Indikator | `manifest.json`, `overview.json`, `map-2025-attributes.json`, `lampung-boundaries-2025.topojson` *(lazy)* |
| 2 | `/kemiskinan` | Data Kemiskinan Provinsi Lampung | `1280px` | Biru `#2875B8` / `#1E5D94` | `indicators.json` (filter Kemiskinan), `map-2025-attributes.json`, TopoJSON *(lazy)* |
| 3 | `/pendidikan` | Data Pendidikan Provinsi Lampung | `1280px` | Hijau `#16865A` / `#0F6B47` | `indicators.json` (filter RLS), `map-2025-attributes.json`, TopoJSON *(lazy)* |
| 4 | `/kesehatan` | Data Kesehatan Provinsi Lampung | `1280px` | Amber `#D99A35` / teks `#8A5A0A` | `indicators.json` (filter UHH), `map-2025-attributes.json`, TopoJSON *(lazy)* |
| 5 | `/peta-interaktif` | Peta Interaktif Pembangunan Provinsi Lampung | `1440px` | Dinamis sesuai indikator aktif | `map-2025-attributes.json`, `lampung-boundaries-2025.topojson`, `indicators.json` (sparkline) |
| 6 | `/analisis-data` | Analisis Data Pembangunan Lampung | `1280px` | Navy `#102B46` | `indicators.json`, `correlations.json` |
| 7 | `/metodologi` | Metodologi, Sumber Data, dan Transparansi | `1280px` (prosa `740px`) | Navy `#102B46` | `manifest.json`, `methodology.json` |

---

## 2. Inventaris Token Desain (*Design Token Reference*)

Pengembang Wave 4A memetakan seluruh token berikut ke variabel CSS (`:root`) dan tema Tailwind CSS 1:1 sesuai `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`:
- **Warna Utama:** `--li-navy-900: #102B46`, `--li-blue-600: #2875B8`, `--li-blue-700: #1E5D94`, `--li-green-600: #16865A`, `--li-green-700: #0F6B47`, `--li-amber-500: #D99A35` *(grafis saja)*, `--li-amber-700: #8A5A0A` *(teks AA)*, `--li-amber-800: #683D05` *(teks AAA)*.
- **Permukaan & Teks:** `--li-bg-canvas: #F4F7FA`, `--li-bg-surface: #FFFFFF`, `--li-bg-subtle: #EDF2F7`, `--li-bg-map-sea: #EAF2F8`, `--li-text-primary: #263746`, `--li-text-secondary: #526575`, `--li-border-default: #D7E0E8`.
- **Palet Peta 5 Kelas (Wave 3C.3):** Kemiskinan `['#E3EFF8','#ABD0EB','#5FA2D3','#2875B8','#0F385E']`, Pendidikan `['#E2F3EC','#A6DBC5','#52B38C','#16865A','#0A472F']`, Kesehatan `['#FBF0D9','#F1CF8A','#DA9F39','#AC6D11','#683D05']`.
- **Tipografi:** `Plus Jakarta Sans` (`--li-font-heading`, *self-hosted* `next/font`), `Inter` (`--li-font-body`), `Segoe UI` (*fallback*), `tabular-nums` wajib untuk angka.
- **Spasi & Breakpoints:** Basis `4px` (`4` s.d. `80px`); radius `4/8/12/9999px`; breakpoints `sm:640, md:768, lg:1024, xl:1280, 2xl:1440`.

---

## 3. Matriks Inventaris & Pemetaan Komponen (*Component Matrix*)

| Komponen | Kategori | Halaman Penggunaan | Prioritas v1 | Status Interaksi Wajib |
|---|---|---|---|---|
| `Header` & `PrimaryNav` | Layout | Semua 7 halaman | **Must Have** | Default, Hover, Focus, Active (`aria-current`) |
| `MobileMenuDrawer` | Layout | Semua 7 halaman (`< 1024px`) | **Must Have** | Default, Focus Trap, Open/Close (`Escape`) |
| `GlobalDataContextStrip` | Layout | Semua 7 halaman | **Must Have** | Statis (non-*real-time*) |
| `Breadcrumb` | Navigasi | 6 halaman selain Beranda | **Must Have** | Default, Hover, Focus, Active |
| `Footer` *(teks wajib Gate 1 #1)* | Layout | Semua 7 halaman | **Must Have** | Default, Hover, Focus |
| `SourceAttribution` | Tata Kelola | Semua halaman data & peta | **Must Have** | Default, External Link Focus |
| `AlertMessage` *(Info/Warning/Error)* | Feedback | Kesehatan (LF SP2020), Peta (2025), Analisis (Non-Kausal), Metodologi | **Must Have** | Statis / `role="alert"` |
| `KPICard` | Data UI | Beranda, Kemiskinan, Pendidikan, Kesehatan | **Must Have** | Default, Hover/Focus (klikable di Beranda), Loading |
| `LineTrendChart` (`ECharts`) | Grafik | Beranda (pratinjau), Kemiskinan, Pendidikan, Kesehatan, Analisis (small multiples) | **Must Have** | Loading, Hover, Selected, Filtered, Error, TableToggle |
| `RegionalRankingChart` (`ECharts` Bar / Dot) | Grafik | Kemiskinan (Bar), Pendidikan (Bar), Kesehatan (Cleveland Dot Plot) | **Must Have** | Loading, Hover, Filtered (`2021–2025`), Error, TableToggle |
| `ChangeLollipopChart` (`ECharts`) | Grafik | Kemiskinan, Pendidikan, Kesehatan, Analisis Data | **Must Have** | Loading, Hover, Error, TableToggle |
| `RegionalGapChart` (`ECharts`) | Grafik | Analisis Data | **Must Have** | Loading, Hover, Error, TableToggle |
| `ChoroplethMap` (`Leaflet`, tanpa basemap) | Peta | Beranda (pratinjau), Kemiskinan, Pendidikan, Kesehatan, Peta Interaktif | **Must Have** | Loading, Hover, Selected, ClassFilter, Error+Fallback |
| `FisherJenksLegend` (`K1–K5`) | Peta | Beranda (ringkas), 3 Indikator, Peta Interaktif | **Must Have** | Default, Hover, Active Filter, Focus |
| `RegionDetailPanel` | Peta | Peta Interaktif | **Must Have** | Empty (No Selection), Populated, Loading, `aria-live` |
| `CorrelationMatrix` & `SensitivityDumbbell` | Analitik | Analisis Data | **Must Have** | Mode Tabs (`Pooled`/`Tahunan`/`Perubahan`), Hover, Error |
| `ScatterPlotChart` (`ECharts`, no regline) | Analitik | Analisis Data | **Must Have** | Pair Select, IQR Toggle, Hover, Error, TableToggle |
| `DataTable` (`Sortable` + `Pagination`) | Data UI | 3 Indikator (15 baris), Peta (15 baris), Analisis (225 baris), Metodologi (crosswalk) | **Must Have** | Sort (`aria-sort`), Search, Empty, Selected, Scroll-X |
| `RegionCombobox` & `MultiRegionSelector` | Filter | Beranda, 3 Indikator, Peta Interaktif, Analisis Data | **Must Have** | Default, Focus, Typing, Empty, Disabled, Chip Remove |
| `DownloadControl` *(Keputusan Gate 1 #2)* | Aksi Data | Kemiskinan, Pendidikan, Kesehatan, Peta Interaktif, Analisis Data, Metodologi | **Must Have** | Default, Hover, Focus, Loading, Success (`aria-live`) |
| `CitationCopyBlock` | Transparansi | Metodologi & Sumber Data | **Must Have** | Default, Success (*"Sitasi tersalin"*), Fallback Manual |
| `LoadingSkeleton` & `EmptyState` & `ErrorBoundary` | Utilitas | Semua halaman data | **Must Have** | Reduced-motion aware, Recovery CTA |

---

## 4. Kontrak Data, Konfigurasi Grafik & Peta, dan Kepatuhan Teknis

### 4.1 Kontrak Sumber Data & Unduhan Publik (Selaras Wave 3D.1 & Gate 1)
- **Sumber Kebenaran (*Read-Only*):** `data/processed/lampung_insight_dataset.csv` (`225` baris, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`), 3 CSV validasi individual, `21` CSV `data/analysis/`, `wilkerstat_kabupaten_2025_1_18_repaired.geojson`, 3 GeoJSON indikator 2025, `lampung_indicator_2025_joined.csv`, `region_name_mapping.csv`, dan `data/metadata.json`.
- **Berkas Publik untuk Tombol Unduh (`public/downloads/` saat Wave 4A):** Hanya salinan tervalidasi dari CSV terproses, 3 GeoJSON 2025 terproses, dan `metadata-public.json` yang telah dibersihkan dari *path* lokal internal. **Dilarang keras** menyalin berkas `data/raw/`, `.env*`, atau skrip privat ke folder publik.
- **Gerbang Build:** 8 gerbang validasi pra-build wajib berjalan otomatis sebelum `next build` (static export untuk **Cloudflare Pages**).

### 4.2 Persyaratan Konfigurasi ECharts & Leaflet
- **Apache ECharts:** Impor modular via `echarts/core` (`LineChart`, `BarChart`, `ScatterChart`, `CustomChart` untuk lollipop/dumbbell) + `CanvasRenderer` + `AriaComponent`; dimuat secara *dynamic import* (`ssr: false`). Formatter angka wajib memakai utilitas tunggal `formatIdNumber()` (koma desimal, minus tipografis `−`, presisi 2 desimal asli).
- **Leaflet:** Renderer SVG/Canvas tanpa *tile layer* eksternal (*no external basemap*, Keputusan Gate 1 #4), latar `#EAF2F8`, mengonsumsi 1 berkas TopoJSON teroptimasi (`≤ 200 KB` Brotli/Gzip) digabung di klien via `kode_wilayah` (`1801`–`1872`), dengan ambang *Fisher–Jenks* 5 kelas pra-komputasi identik Wave 3C.3.
- **Parameter URL (`Whitelist`):** `indikator ∈ {kemiskinan, pendidikan, kesehatan}`, `wilayah ∈ {1801..1813, 1871, 1872}`, `bandingkan` (2–4 kode valid), `pasangan ∈ {kemiskinan-uhh, rls-uhh, kemiskinan-rls}`. Nilai tak valid otomatis jatuh balik aman.
- **Zero Analytics (Keputusan Gate 1 #5):** Tidak memasang skrip pelacakan apa pun (GA, Plausible, Cloudflare Web Analytics, dll.) pada rilis v1.

### 4.3 Daftar Periksa Responsif & Aksesibilitas Serah Terima
- Verifikasi wajib pada 4 viewport (`1440×900`, `1280×800`, `768×1024`, `375×812`) dengan `0 px` *horizontal page overflow* dan target sentuh `≥ 44×44 px`.
- Verifikasi wajib WCAG 2.2 AA: `0` pelanggaran `axe-core` *Critical/Serious*, navigasi keyboard 100%, kontras teks Kesehatan `#8A5A0A` (`≥ 5,9:1`), `prefers-reduced-motion`, dan tabel alternatif pada setiap grafik & peta.

---

## 5. Inventaris Aset & Pertanyaan Terbuka Serah Terima

- **Aset Eksisting yang Digunakan Langsung:** Seluruh data di `data/processed/`, `data/analysis/`, dan `data/metadata.json` (baca-saja); font `Plus Jakarta Sans` & `Inter` via `next/font/google` (diunduh saat build menjadi *self-hosted*).
- **Catatan Lingkungan Windows Host:** Gunakan `npm.cmd` saat bekerja di PowerShell lokal bila kebijakan eksekusi memblokir `npm.ps1`.
- **Pertanyaan Terbuka Non-Pemblokir untuk Wave 3D.3 / Pra-Peluncuran:**
  1. Saluran kontak resmi pengelola untuk menggantikan *placeholder* netral di Footer sebelum rilis publik.
  2. Nama domain final untuk Cloudflare Pages.
  3. Pilihan kemasan unduhan dokumentasi sumber (berkas `metadata-public.json` + teks sitasi terpisah vs bundel ZIP tambahan).
