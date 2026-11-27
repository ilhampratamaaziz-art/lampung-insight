# FRONTEND REDESIGN HANDOFF — LAMPUNG INSIGHT

**Dokumen Kanonik Serah Terima untuk Frontend Designer & Frontend Engineer**  
**Proyek:** Lampung Insight (*Independent Regional Data Visualization Platform — Provinsi Lampung 2021–2025*)  
**Versi Paket Handoff:** Wave 6B (27 November 2026)  
**Kompetisi Target:** AI & Coding Dashboard Challenge 2026 (*"Data for Better Future: From Data to Insight, From Insight to Solution"*)

---

## 1. Tujuan Dokumen Ini

Dokumen ini menjadi **sumber kebenaran tunggal (*single source of truth*)** saat proyek **Lampung Insight** diserahkan untuk tahap *frontend redesign*. Seluruh data BPS, statistik deskriptif, 8 gerbang validasi pra-build, peta koroplet Leaflet, 14 grafik Apache ECharts, SEO, error boundary, dan pengujian otomatis telah lengkap serta stabil.

Desainer frontend bebas menyempurnakan tampilan visual, tipografi, komposisi kartu, spasi, dan *polish* antarmuka — **selama seluruh Kontrak Terlindungi (*Protected Contracts*) pada Bagian 6 dipatuhi 100%** sehingga data, aksesibilitas WCAG 2.2 AA, performa Lighthouse, keamanan CSP, dan suite pengujian otomatis tetap lolos tanpa regresi.

---

## 2. Arsitektur Sistem & Alur Data

- **Stack Utama (`web/package.json`):**
  - Next.js `16.4.6` App Router (**Static Export** murni: `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`)
  - React `19.3.1`, TypeScript `5.9.3` (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS `4.3.5` (CSS-first `@theme inline` di [web/app/globals.css](web/app/globals.css))
  - Apache ECharts `6.1.0` (*tree-shaken* via [web/lib/charts/echarts-core.ts](web/lib/charts/echarts-core.ts))
  - Leaflet `1.9.4` (*client-only* via `next/dynamic(..., { ssr: false })`, SVG renderer, **nol basemap eksternal**)
  - Target hosting: **Cloudflare Pages** (monorepo root + `cd web && npm ci && npm run build` + output `web/out`, `NODE_VERSION=22`)

### Alur Data (*Read-Only Pipeline*)

```text
data/processed/lampung_insight_dataset.csv (225 obs, read-only)
data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson (15 MultiPolygon, read-only)
        │
        ▼  [1] npm.cmd run data:prepare  (web/scripts/prepare-data.mjs)
web/lib/data/generated/*.generated.json  (4 modul JSON DAL deterministik)
web/public/{data,geojson}/*              (4 aset unduhan publik tersanitasi)
        │
        ▼  [2] npm.cmd run data:validate (web/scripts/validate-data.mjs — 8 Fail-Closed Gates)
        │
        ▼  [3] Read-Only DAL (@/lib/data) + Server Builders (@/lib/charts, @/lib/maps)
web/app/**/page.tsx (React Server Components — serializable props)
        │
        ▼  [4] Client Islands (EChartsRenderer, LeafletMapCanvas, InteractiveMapExplorer,
               InteractiveDataTable, RegionalComparator, QuickRegionExplorer, CitationCopyBox)
        │
        ▼  [5] next build -> web/out/ (12 rute statis + _headers + og-image.png + 4 unduhan)
```

---

## 3. Struktur Halaman & Navigasi (`web/app/`)

| Rute | File | Tujuan Utama | Visualisasi / Interaksi |
|---|---|---|---|
| `/` | [web/app/page.tsx](web/app/page.tsx) | Beranda eksekutif: Hero + Scorecard 2025, 3 Insight & 3 Rekomendasi, 3 Kartu Indikator, `QuickRegionExplorer` (15 wilayah) | `0` ECharts, `0` Leaflet; deep-link ke `/peta-interaktif/?wilayah=` & `/analisis-data/?wilayah=#pembanding-wilayah` |
| `/kemiskinan/` | [web/app/kemiskinan/page.tsx](web/app/kemiskinan/page.tsx) | Indikator Kemiskinan (`var_id=36`, Seri Maret, `%`) via `IndicatorDetailTemplate` | 3 ECharts (`LineChart`, `BarChart` zero-baseline, `RegionalGapDumbbellChart`), `InteractiveDataTable` 15×5, unduhan CSV/JSON |
| `/pendidikan/` | [web/app/pendidikan/page.tsx](web/app/pendidikan/page.tsx) | Indikator Pendidikan — RLS Metode Baru (`var_id=243`, `Tahun`) via `IndicatorDetailTemplate` | 3 ECharts, `InteractiveDataTable` 15×5 (deep-link `&indikator=pendidikan`), unduhan CSV/JSON |
| `/kesehatan/` | [web/app/kesehatan/page.tsx](web/app/kesehatan/page.tsx) | Indikator Kesehatan — UHH LF SP2020 (`var_id=241`, `Tahun`) via `IndicatorDetailTemplate` | 3 ECharts (**Cleveland Dot Plot** `73,0–76,2 Tahun` dengan pengungkapan skala), `InteractiveDataTable` 15×5 (`&indikator=kesehatan`) |
| `/peta-interaktif/` | [web/app/peta-interaktif/page.tsx](web/app/peta-interaktif/page.tsx) | Peta koroplet interaktif 15 kabupaten/kota (terkunci 2025, BPS Wilkerstat 2025 Periode 1) | `LeafletMapCanvas` *above-the-fold*, `FisherJenksLegend` (`k=5`), `RegionDetailPanel` + `MiniSparkline`, tab `Tabel 15 Wilayah`, URL sync 2 arah + Back/Forward, tabel SSR 2025, unduhan GeoJSON |
| `/analisis-data/` | [web/app/analisis-data/page.tsx](web/app/analisis-data/page.tsx) | Sintesis lintas indikator: `RegionalComparator` (2–4 wilayah), Tren & Gap, Korelasi & Uji Sensitivitas IQR | `RegionalComparator` (multi-wilayah `?wilayah=1871,1872` + URL sync 2 arah + Back/Forward), 5 ECharts (Gap 3 indikator, 3 Scatter 75 titik tanpa regresi, `SensitivityDumbbellChart` toggle Pearson/Spearman) |
| `/metodologi/` | [web/app/metodologi/page.tsx](web/app/metodologi/page.tsx) | Transparansi sumber BPS, sitasi 1-klik, definisi 3 indikator, Wilkerstat, 8 gerbang, ECharts, Fisher–Jenks (`#klasifikasi-peta`), keterbatasan, 4 unduhan | **`0 KB` ECharts & `0 KB` Leaflet** (isolasi bundel wajib), `CitationCopyBox` (tanggal lokal Indonesia) |
| `/404.html` | [web/app/not-found.tsx](web/app/not-found.tsx) | Halaman 404 kustom (`noindex, nofollow`) | Pemulihan navigasi ke Beranda, Peta Interaktif, dan 5 halaman lain |
| *Error Boundaries* | [web/app/error.tsx](web/app/error.tsx), [web/app/global-error.tsx](web/app/global-error.tsx) | Penangkap galat render klien per rute & root layout | Tombol `Coba Muat Ulang` (`reset`), `Kembali ke Beranda`, detail dev hanya di non-produksi |
| *SEO Statis* | [web/app/robots.ts](web/app/robots.ts), [web/app/sitemap.ts](web/app/sitemap.ts) | `robots.txt` & `sitemap.xml` statis | Kondisional berbasis `NEXT_PUBLIC_SITE_URL` (`0` `localhost`) |
| `/ui-preview/` *(Dev)* | [web/app/ui-preview/page.dev.tsx](web/app/ui-preview/page.dev.tsx) | Katalog komponen lokal hanya di `next dev` | Otomatis dikecualikan dari `web/out/` oleh `next.config.ts` |

---

## 4. Peta Komponen & Token Desain

- **Token CSS & Tailwind v4:** Lihat referensi aktual di [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md) dan [web/app/globals.css](web/app/globals.css).
- **Layout (`web/components/layout/`):** `SiteHeader` (sticky header + mobile drawer dengan *focus trap*), `SiteFooter`, `SkipLink`, `BackToTopButton` (anti-overlap tabel/peta), `Container`, `Section`, `PageHeader`, `Divider`, `Stack` (`Grid`).
- **UI Primitif (`web/components/ui/`):** `Alert`, `AppLink`, `Badge`, `Breadcrumb`, `Button`, `Card`, `DownloadControl`, `EmptyState`, `ErrorState`, `FormControls` *(dev showcase)*, `KPICard`, `MiniSparkline`, `Skeleton`, `SourceAttribution`, `Tabs`, `Tooltip`.
- **Halaman (`web/components/pages/`):** `PageIntro`, `SectionJumpNav`, `YearLabel`, `IndicatorDetailTemplate`, `IndicatorOverview`, `IndicatorDefinition`, `AnalyticalStoryFrame`, `DataTable`, `InteractiveDataTable`, `QuickRegionExplorer`, `RegionalComparator`, `InsightsAndRecommendations`, `DataDownloadLinks`, `DataSourceNote`, `MethodologyNote`, `CitationCopyBox`, `RelatedIndicators`, `DeferredChartSlots`.
- **Visualisasi (`web/components/charts/` & `web/components/maps/`):** `ChartContainer`, `ChartHeader`, `ChartStates`, `EChartsRenderer`, `LineChart`, `BarChart`, `DumbbellChart`, `ScatterChart`; serta `InteractiveMapExplorer`, `LeafletMapCanvas`, `FisherJenksLegend`, `RegionDetailPanel`, `MapStates`.
- **Konfigurasi Konten & URL (`web/config/` & `web/lib/`):**
  - [web/config/site.config.ts](web/config/site.config.ts) — identitas independen, navigasi, tautan BPS, disclaimer Wilkerstat.
  - [web/config/approved-eda.config.ts](web/config/approved-eda.config.ts) — temuan EDA Wave 2E terverifikasi.
  - [web/config/insights-recommendations.config.ts](web/config/insights-recommendations.config.ts) — 3 insight, 3 rekomendasi, cerita 6 poin, cue spasial.
  - [web/lib/url/comparator-url.ts](web/lib/url/comparator-url.ts) — parser & serializer URL `?wilayah=` untuk `RegionalComparator`.
  - [web/lib/maps/map-config.ts](web/lib/maps/map-config.ts) — klasifikasi *Fisher–Jenks* `k = 5` & parser/serializer URL peta.

---

## 5. Cara Menjalankan & Memvalidasi Proyek Secara Lokal

Prasyarat: **Node.js `>= 20.9.0`** (target produksi **Node 22 LTS**, `.nvmrc = 22`). Di Windows PowerShell, gunakan `npm.cmd`.

```bash
cd web
npm.cmd install

# Server pengembangan (termasuk katalog komponen /ui-preview/)
npm.cmd run dev

# Gerbang validasi lengkap sebelum commit/serah terima
npm.cmd run typecheck       # TypeScript strict (harus 0 error)
npm.cmd run lint            # ESLint flat config (harus 0 error/warning)
npm.cmd run test:data       # 21 tes integrasi data & penolakan data rusak
npm.cmd run test:coverage   # Vitest unit & integration + coverage lib/ >= 80%
npm.cmd run build           # data:prepare -> data:validate (8 gates) -> next build ke web/out/
npm.cmd run test:e2e        # Playwright E2E (7 rute, 6 viewport, CSP _headers, deep-link, fallback)
npm.cmd run test:a11y       # Playwright WCAG 2.2 AA (axe-core, keyboard, focus trap, >=44px)
npm.cmd run audit:lighthouse # Google Lighthouse Desktop + Mobile Slow 4G atas web/out/
```

---

## 6. PROTECTED CONTRACTS (DILARANG DIRUSAK SAAT REDESIGN)

Daftar kontrak berikut **wajib dipertahankan 100%** selama proses redesign frontend:

### 6.1 Kontrak Data, Statistik & Integritas SHA-256
1. **Jangan menyentuh folder `data/` maupun `docs/archive/`:** `43` baseline SHA-256 historis Wave 4G, `91` snapshot terlindungi Wave 5, `225` observasi, `15` poligon GeoJSON, dan `8` gerbang `data:validate` bersifat *fail-closed*.
2. **Jangan menulis angka secara *hardcoded*:** Semua angka KPI, tabel, grafik, dan peta harus dibaca dari `@/lib/data` dan diformat menggunakan `formatIndicatorValue` / `formatIndicatorNumeric` / `formatIdNumber` / `formatIsoDateId` (koma desimal Indonesia, minus tipografis `−`, `%` melekat tanpa spasi, `Tahun`/`pp`, presisi raw terjaga mis. `10,10%`).
3. **Jangan melanggar pagar metodologi BPS:**
   - Wajib mempertahankan catatan *rata-rata aritmetika sederhana 15 kab/kota (bukan agregat provinsi berbobot penduduk)*.
   - Wajib mempertahankan peringatan *korelasi ≠ sebab-akibat*, **tanpa garis regresi** pada 3 scatter plot, dan **tanpa skor komposit** pada pembanding wilayah.
   - Jangan memodifikasi batas kelas *Fisher–Jenks* (`K1–K5`, GVF `0,9815` / `0,9932` / `0,9753`) maupun menyembunyikan disclaimer `BPS Wilkerstat 2025 Periode 1`.
   - Jangan memunculkan kembali jargon sprint internal (`Wave ...`, `DAL`, `data/analysis/*.csv`, `pemilik proyek`) pada UI publik.

### 6.2 Kontrak DOM, Anchor ID & Test Hook (E2E & WCAG)
Jangan menghapus atau mengganti ID/atribut berikut yang digunakan oleh navigasi, deep-link, dan suite Playwright:
- **Landmark & Skip Link:** `<html lang="id" data-scroll-behavior="smooth">`, `SkipLink` menuju `#konten-utama` (`<main id="konten-utama" tabIndex={-1}>`), tepat **1 `<h1>`** per halaman, urutan heading valid (`h1 → h2 → h3`).
- **Anchor Seksi:** `#ringkasan-kpi`, `#visualisasi-tren`, `#cerita-analisis`, `#tabel-data`, `#perbandingan-wilayah`, `#definisi-indikator`, `#unduhan-data`, `#kanvas-peta`, `#pembanding-wilayah`, `#ringkasan-tren`, `#ringkasan-gap`, `#visualisasi-analitik`, `#klasifikasi-peta`, `#insight-dan-solusi`.
- **Atribut Pengujian Peta & Grafik:** `data-testid="map-viewport"`, `path[data-region-code]` (`15` poligon), `aria-live="polite"` pada panel detail wilayah, `figure details table` (alternatif tabel aksesibel pada seluruh grafik indikator), dan tombol kontrol peta ber-`aria-label`: `"Perbesar peta"`, `"Perkecil peta"`, `"100% — Kembalikan tampilan penuh Provinsi Lampung"`.
- **Navigasi & Drawer:** Tombol menu mobile `aria-label="Buka menu navigasi"`, drawer `role="dialog"` + `aria-modal="true"` dengan **focus trap `Tab`/`Shift+Tab`** + `Escape` mengembalikan fokus ke tombol pembuka, serta `<Link prefetch={false}>` untuk semua rute internal.

### 6.3 Kontrak URL & Deep-Link
- `/peta-interaktif/`: Wajib tetap mendukung `?indikator=kemiskinan|pendidikan|kesehatan`, `?wilayah=<kodeBPS|nama|slug>`, `?tahun=2025|2021..2024`, sinkronisasi 2 arah (`pushState` + `popstate` Back/Forward), preservasi query tak terkait (`utm_*`), dan fallback aman parameter tak valid.
- `/analisis-data/`: Wajib tetap mendukung `?wilayah=1871` (single deep-link dari Beranda) dan `?wilayah=1871,1872` (multi-wilayah 2–4), sinkronisasi 2 arah (`pushState` + `popstate` Back/Forward), dan preservasi query/hash.
- Tautan baris tabel `/kemiskinan/`, `/pendidikan/`, `/kesehatan/` wajib meneruskan `&indikator=` ke `/peta-interaktif/`.

### 6.4 Kontrak Performa, Keamanan CSP & Aksesibilitas
- **Above-the-Fold `/peta-interaktif/`:** Kanvas peta koroplet harus tetap terlihat jelas *above the fold* pada Desktop `1440×900` & Tablet `768×1024`, sambil mempertahankan proyeksi tunggal (`computeCollectionBounds` sebelum `addData`) dan *single-feature yielding* di `LeafletMapCanvas.tsx`.
- **Isolasi Bundel `/metodologi/`:** Jangan pernah mengimpor `echarts` atau `leaflet` pada `/metodologi/` atau `RootLayout` (`0 KB` teruji di E2E).
- **Zero External Requests (CSP Strict):** Dilarang menambahkan CDN font, CDN ikon, basemap eksternal, atau skrip analitik pihak ketiga. Seluruh aset harus *self-hosted* di bawah `default-src 'self'`.
- **WCAG 2.2 AA & Responsif:** Seluruh kontrol interaktif minimum `44×44 px` (`min-h-11`), rasio kontras ≥ `4,5:1`, `0 px` *horizontal overflow* di `360px`–`1440px`, dan label kelas `K1–K5` tidak boleh ber-`aria-hidden="true"`.

---

## 7. Daftar Periksa Wajib Setelah Redesign Selesai

Sebelum hasil redesign dinyatakan selesai dan siap *deploy* ke Cloudflare Pages:
1. Jalankan seluruh rantai validasi di Bagian 5 hingga **100% PASS** (`0` error TS/ESLint, `21/21` `test:data`, `43+` Vitest PASS, `8/8` gates, `5/5` E2E, `3/3` WCAG `0` Critical/Serious, Lighthouse Desktop ≥ `98` & Mobile *Slow 4G* ≥ `90` dengan `CLS = 0`).
2. Verifikasi `91/91` snapshot terlindungi dan `43/43` SHA-256 baseline historis tidak berubah.
3. Jalankan 1× *Cloudflare Pages Preview Build* (`NODE_VERSION=22`) dan uji manual singkat (NVDA/VoiceOver + 1 perangkat sentuh fisik) sesuai [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md).
