# Struktur Aplikasi dan Desain Modul — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md`  
**Fase:** Wave 3D.3 — Fase 2 (Application Structure and Module Design)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md`, `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md`  
**Batasan Ruang Lingkup:** Dokumen ini merancang struktur folder, batas kepemilikan modul, dan konvensi penamaan untuk Wave 4A. Tidak ada direktori atau berkas aplikasi produksi yang dibuat pada Wave 3D.3.

---

## 1. Keputusan Penempatan Workspace Aplikasi (`web/`)

Untuk menjaga kebersihan arsip riset Python (`data/`, `scripts/`, `.venv/`, `requirements.txt`, dan dokumen `BPS_*.md`), aplikasi Next.js direkomendasikan ditempatkan pada subdirektori mandiri **`web/`** di dalam repositori `lampung-insight/` (sehingga `data/` tetap menjadi *Single Source of Truth* baca-saja di `../data/`).

---

## 2. Pohon Direktori Aplikasi yang Diusulkan (*Proposed Next.js Directory Tree*)

```text
lampung-insight/
├── data/                              # [READ-ONLY] Sumber kebenaran Wave 1–3C.3 (tidak diubah app)
├── scripts/                           # [READ-ONLY] Skrip riset & visualisasi Wave 3B–3C.3
├── BPS_*.md                           # Laporan & cetak biru Wave 1–3D.3
└── web/                               # [USULAN WAVE 4A] Workspace aplikasi Next.js (Static Export)
    ├── next.config.ts                 # output: 'export', images: { unoptimized: true }
    ├── tailwind.config.ts             # Pemetaan token warna, tipografi, spasi Wave 3D.2
    ├── tsconfig.json                  # strict: true, path alias @/*
    ├── package.json                   # Dependensi minimal terverifikasi
    ├── scripts/
    │   ├── validate-data.ts           # Gerbang validasi pra-build (8 Gates, fail-closed)
    │   └── compile-web-data.ts        # Kompilator JSON web + salin unduhan publik terkurasi
    ├── app/                           # Next.js App Router (7 rute statis + layout global)
    │   ├── layout.tsx                 # RootLayout: next/font, AppShell, metadata SEO
    │   ├── globals.css                # Token CSS :root (--li-*) & @tailwind directives
    │   ├── not-found.tsx              # Halaman 404 statis ramah pengguna
    │   ├── page.tsx                   # Rute 1: / (Beranda)
    │   ├── kemiskinan/page.tsx        # Rute 2: /kemiskinan
    │   ├── pendidikan/page.tsx        # Rute 3: /pendidikan
    │   ├── kesehatan/page.tsx         # Rute 4: /kesehatan
    │   ├── peta-interaktif/page.tsx   # Rute 5: /peta-interaktif
    │   ├── analisis-data/page.tsx     # Rute 6: /analisis-data
    │   └── metodologi/page.tsx        # Rute 7: /metodologi
    ├── components/
    │   ├── ui/                        # Primitif sistem desain (Button, Card, Tabs, Alert, Badge, Skeleton, EmptyState, ErrorBoundary, Combobox, Dialog, Drawer)
    │   ├── layout/                    # Kerangka global (Header, PrimaryNav, MobileMenuDrawer, GlobalDataContextStrip, Breadcrumb, Footer)
    │   ├── charts/                    # Pembungkus modular ECharts (EChartsBase, TrendLineChart, RegionalBarChart, RegionalDotPlot, ChangeLollipopChart, GapLineChart, ScatterPlotChart, SensitivityDumbbellChart, ChartTableToggle)
    │   ├── maps/                      # Modul Leaflet klien (LeafletMapCanvas, ChoroplethLayer, FisherJenksLegend, RegionDetailPanel, MapControlBar, WilkerstatDisclaimer)
    │   └── data/                      # Komponen domain data (KPICard, IndicatorPageTemplate, RegionalDataTable, PaginatedFullTable, CorrelationMatrixCards, MultiRegionComparator, DownloadControl, SourceAttribution, CitationCopyBlock)
    ├── lib/
    │   ├── data/                      # Data Access Layer (DAL) baca-saja + generated JSON build-time
    │   │   ├── generated/             # [GITIGNORED / BUILD OUTPUT] overview.json, indicators.json, correlations.json, map-2025.json, methodology.json, manifest.json
    │   │   ├── dataset-loader.ts      # Fungsi baca-saja dataset utama & validasi runtime guard
    │   │   ├── indicator-queries.ts   # Query tren, peringkat, perubahan, gap, ekstrem
    │   │   ├── correlation-queries.ts # Query korelasi pooled/tahunan/perubahan & sensitivitas
    │   │   ├── metadata-queries.ts    # Query metadata, atribusi, definisi, crosswalk 15 wilayah
    │   │   └── formatters.ts          # Format angka id-ID, satuan, tanda minus tipografis
    │   ├── charts/                    # Builder konfigurasi opsi ECharts murni (pure functions)
    │   │   ├── chart-theme.ts         # Palet Wave 3A, gridline, tipografi, reduced-motion
    │   │   ├── trend-options.ts       # Opsi grafik garis + pita min-maks
    │   │   ├── ranking-options.ts     # Opsi batang horizontal & Cleveland dot plot
    │   │   ├── change-options.ts      # Opsi diverging lollipop & gap
    │   │   └── correlation-options.ts # Opsi scatter (tanpa regline) & dumbbell sensitivitas
    │   ├── maps/                      # Utilitas geospasial & klasifikasi peta
    │   │   ├── map-config.ts          # Palet Wave 3C.3, ambang eksak Fisher-Jenks, bounding box
    │   │   ├── geojson-loader.ts      # Pemuat + validator klien geometri & atribut 2025
    │   │   └── region-crosswalk.ts    # Utilitas lookup kode_wilayah <-> nama kanonik <-> PUM
    │   └── url/                       # Whitelist parser & serializer query parameter URL
    │       └── query-params.ts
    ├── types/                         # Definisi tipe TypeScript bersama (strict, nol implicit any)
    │   ├── dataset.types.ts           # Observation, IndicatorSlug, RegionCode, Year2021To2025
    │   ├── analytics.types.ts         # TrendPoint, RankingRow, CorrelationRow, SensitivityRow
    │   ├── geospatial.types.ts        # RegionGeoFeature, FisherJenksBin, MapMetadata
    │   └── ui.types.ts                # DownloadAsset, SourceCitation, TableSortState
    ├── config/                        # Konfigurasi deklaratif situs & konstanta terpusat
    │   ├── site.config.ts             # Identitas produk, teks footer wajib Gate 1, navigasi 7 rute
    │   ├── indicators.config.ts       # Metadata 3 indikator, satuan, warna aksen, catatan seri
    │   └── downloads.config.ts        # Katalog berkas unduhan publik v1 (tanpa data/raw)
    ├── public/
    │   ├── _headers                   # Header keamanan CSP/HSTS & cache Cloudflare Pages
    │   ├── data/                      # [GENERATED SAAT BUILD] CSV terproses & metadata-public.json
    │   ├── geojson/                   # [GENERATED SAAT BUILD] TopoJSON web + 3 GeoJSON 2025 unduhan
    │   └── assets/                    # Ikon SVG ringan (wordmark minimalis, favicon, arah utara)
    ├── tests/
    │   ├── unit/                      # Vitest: DAL, formatters, URL whitelist, validasi data
    │   ├── integration/               # Vitest + RTL: integrasi halaman, chart config, tabel
    │   ├── e2e/                       # Playwright: 7 rute, interaksi peta, unduhan, responsif
    │   └── a11y/                      # Playwright + axe-core: audit WCAG 2.2 AA
    └── docs/                          # Dokumentasi operasional developer Wave 4 (setup, update data)
```

---

## 3. Tanggung Jawab, Tipe Berkas, Ketergantungan, dan Batas Kepemilikan per Direktori

| Direktori | Tujuan & Tanggung Jawab | Tipe Berkas | Ketergantungan Diizinkan | Batas Kepemilikan (*Ownership Boundary*) |
|---|---|---|---|---|
| `app/` | Mendefinisikan 7 rute URL, metadata SEO per halaman, dan merakit komponen halaman (SSG) | `page.tsx`, `layout.tsx`, `not-found.tsx`, `globals.css` | `components/`, `lib/data/`, `config/`, `types/` | **Dilarang** menulis logika parsing CSV, perhitungan statistik, atau konfigurasi mentah ECharts/Leaflet langsung di dalam `page.tsx`. |
| `components/ui/` | Primitif antarmuka generik bebas logika bisnis statistik (sistem desain Wave 3D.2) | `*.tsx` | `types/ui.types.ts` | Tidak boleh mengimpor data BPS langsung agar 100% dapat digunakan ulang. |
| `components/layout/` | Kerangka global situs (Header, Nav, Mobile Drawer, Context Strip, Breadcrumb, Footer) | `*.tsx` | `components/ui/`, `config/site.config.ts` | Satu-satunya tempat definisi teks identitas & footer Gate 1 agar konsisten di 7 halaman. |
| `components/charts/` | Pembungkus React klien untuk Apache ECharts + tombol aksesibilitas tabel alternatif | `*.tsx` | `lib/charts/`, `components/ui/`, `types/` | Menerima data numerik mentah terketik (*typed*), bukan string terformat; tidak memanggil *fetch* CSV sendiri. |
| `components/maps/` | Kanvas Leaflet klien tanpa *basemap*, legenda *Fisher–Jenks*, panel detail & penyangkalan | `*.tsx` | `lib/maps/`, `components/ui/`, `types/` | Wajib dimuat secara dinamis (`ssr: false`); selalu menyertakan `WilkerstatDisclaimer`. |
| `components/data/` | Komponen domain statistik (KPI Card, Tabel Wilayah, Matriks Korelasi, Unduhan, Atribusi) | `*.tsx` | `components/ui/`, `lib/data/formatters.ts`, `config/` | Mengatur presentasi angka `id-ID` dan kepatuhan atribusi BPS. |
| `lib/data/` | *Data Access Layer* (DAL) baca-saja terpusat dan utilitas pemformatan angka | `*.ts`, `generated/*.json` | `types/`, `config/` | Satu-satunya lapisan yang membaca data kompilasi; halaman tidak boleh mem-parse CSV langsung. |
| `lib/charts/` | Fungsi murni (*pure functions*) pembuat objek opsi Apache ECharts | `*.ts` | `types/`, `lib/data/formatters.ts` | Tidak bergantung pada React DOM sehingga mudah diuji dengan unit test Vitest. |
| `lib/maps/` | Ambang eksak Wave 3C.3, pemuat/validator GeoJSON/TopoJSON klien, *crosswalk* kode wilayah | `*.ts` | `types/` | Memegang kebenaran pemetaan `kode_wilayah` 4-digit BPS (`1801`–`1872`). |
| `types/` | Kontrak tipe TypeScript kanonik seluruh aplikasi | `*.types.ts` | Tidak bergantung pada modul lain (*leaf module*) | Mencegah *circular dependency* antar lapisan. |
| `config/` | Konfigurasi statis situs, definisi 3 indikator, dan daftar putih berkas unduhan | `*.config.ts` | `types/` | Sumber tunggal konfigurasi deklaratif (tidak berisi rahasia/kredensial). |
| `public/` | Aset akar statis siap saji (`_headers` untuk Cloudflare Pages) | `_headers` | Tidak ada | **Dilarang** menyimpan berkas `data/raw/`, `.env`, atau file kerja internal. |
| `public/data/` | Berkas unduhan publik tabular & metadata terkurasi (hasil `compile-web-data.ts`) | `.csv`, `.json` | Dibuat oleh `web/scripts/compile-web-data.ts` | Hanya salinan terproses daftar putih (bebas path lokal & bebas `data/raw/`). |
| `public/geojson/` | Geometri web teroptimasi (`TopoJSON`) & 3 GeoJSON 2025 penuh untuk unduhan publik | `.topojson`, `.geojson` | Dibuat oleh pipeline geospasial | Hanya cakupan tahun `2025`; tidak pernah menimpa `../data/processed/geospatial/`. |
| `public/assets/` | Aset grafis statis ringan (wordmark SVG, favicon, ikon panah utara peta) | `.svg`, `.ico` | Tidak ada | Dilarang menyertakan logo resmi BPS atau raster besar yang membebani LCP. |
| `tests/` | Pengujian unit, integrasi, E2E, dan aksesibilitas otomatis | `*.test.ts(x)`, `*.spec.ts` | Seluruh modul aplikasi | Memverifikasi kontrak data, UI, dan WCAG 2.2 AA sebelum rilis. |
| `docs/` | Panduan teknis pengembang lokal (termasuk catatan `npm.cmd` Windows) & SOP pembaruan data | `*.md` | Tidak ada | Melengkapi cetak biru Wave 3D.3 untuk operasional harian pengembang. |

---

## 4. Konvensi Penamaan (*Naming Conventions*)

| Entitas | Konvensi Penamaan | Contoh Benar |
|---|---|---|
| **Komponen React** | `PascalCase.tsx` (1 komponen utama per berkas) | `KPICard.tsx`, `FisherJenksLegend.tsx`, `DownloadControl.tsx` |
| **Custom Hooks** | `useCamelCase.ts` (berawal `use`) | `useUrlFilterState.ts`, `useReducedMotion.ts`, `useMapSelection.ts` |
| **Tipe & Interface** | `PascalCase` dalam berkas `kebab-case.types.ts` | `IndicatorObservation`, `FisherJenksClass` di `dataset.types.ts` |
| **Konstanta** | `UPPER_SNAKE_CASE` (nilai tetap) dalam `*.config.ts` / `*.constants.ts` | `VALID_REGION_CODES`, `WILKERSTAT_DISCLAIMER_TEXT` |
| **Utilitas & DAL** | `camelCase` untuk fungsi dalam berkas `kebab-case.ts` | `formatIdPercent()`, `getRegionalRankings()` di `indicator-queries.ts` |
| **Berkas Data Statis** | `kebab-case` (web JSON) atau mempertahankan nama tervalidasi BPS (unduhan) | `map-2025-attributes.json`; unduhan: `lampung_insight_dataset.csv` |
| **Berkas Pengujian** | `*.test.ts(x)` (Vitest unit/integrasi), `*.spec.ts` (Playwright E2E/A11y) | `formatters.test.ts`, `interactive-map.spec.ts`, `wcag-audit.spec.ts` |
| **Rute URL** | `kebab-case` Bahasa Indonesia sesuai Wave 3D.1/3D.2 | `/kemiskinan`, `/peta-interaktif`, `/analisis-data`, `/metodologi` |

---

## 5. Prinsip Anti-Over-Abstraction

Struktur modul ini secara sadar **menghindari**:
- *Global state manager* berat (`Redux`, `MobX`, `Zustand`) — URL *query params* + React local state / Context ringan per halaman sudah cukup.
- Lapisan abstraksi *Repository/Service/Controller* bergaya backend enterprise — proyek tidak memiliki basis data runtime.
- Abstraksi grafik super-generik yang menyembunyikan aturan domain statistik (seperti larangan garis tren di *scatter plot* atau *Cleveland Dot Plot* khusus UHH).
