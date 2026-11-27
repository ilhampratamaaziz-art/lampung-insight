# Peta Rute dan Komponen — Lampung Insight

**Dokumen:** `web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md`  
**Versi Disinkronkan:** Wave 6B (selaras Wave 4D–6B)  
**Arsitektur Rendering:** Next.js `16.4.6` App Router · Static Export (`output: "export"`, `trailingSlash: true`)

---

## 1. Peta Rute & Artefak Ekspor Statis (`web/app/` → `web/out/`)

| # | Rute URL | Berkas Sumber | Berkas Ekspor Statis | Jenis | Konsumsi Data & Visualisasi |
|---:|---|---|---|---|---|
| 1 | `/` | `web/app/page.tsx` | `web/out/index.html` | RSC + Client Explorer | DAL (`@/lib/data`) + `InsightsAndRecommendations` + `QuickRegionExplorer` |
| 2 | `/kemiskinan/` | `web/app/kemiskinan/page.tsx` | `web/out/kemiskinan/index.html` | RSC + Client Charts/Table | `IndicatorDetailTemplate` (`kemiskinan`, 3 grafik ECharts, tabel 15×5) |
| 3 | `/pendidikan/` | `web/app/pendidikan/page.tsx` | `web/out/pendidikan/index.html` | RSC + Client Charts/Table | `IndicatorDetailTemplate` (`rls`, 3 grafik ECharts, tabel 15×5) |
| 4 | `/kesehatan/` | `web/app/kesehatan/page.tsx` | `web/out/kesehatan/index.html` | RSC + Client Charts/Table | `IndicatorDetailTemplate` (`uhh`, 3 grafik ECharts + Cleveland Dot Plot, tabel 15×5) |
| 5 | `/peta-interaktif/` | `web/app/peta-interaktif/page.tsx` | `web/out/peta-interaktif/index.html` | RSC + Dynamic Leaflet | `InteractiveMapExplorer` + `LeafletMapCanvas` (`ssr: false`, 15 poligon 2025) + tabel SSR |
| 6 | `/analisis-data/` | `web/app/analisis-data/page.tsx` | `web/out/analisis-data/index.html` | RSC + Client Comparator/Charts | `RegionalComparator` (multi-wilayah URL 2 arah), 5 grafik ECharts, korelasi & sensitivitas IQR |
| 7 | `/metodologi/` | `web/app/metodologi/page.tsx` | `web/out/metodologi/index.html` | RSC + `CitationCopyBox` | Sumber BPS, 8 gerbang, ECharts, Fisher–Jenks (`#klasifikasi-peta`), 4 unduhan (`0 KB` ECharts/Leaflet) |
| 8 | `/404.html` | `web/app/not-found.tsx` | `web/out/404.html` | RSC (`noindex`) | Pemulihan 404 berbahasa Indonesia |
| 9 | Error Boundaries | `web/app/error.tsx`, `web/app/global-error.tsx` | Client Boundary | Client Component | Pemulihan runtime error per rute & root layout (`W6A-02`) |
| 10 | SEO Statis | `web/app/robots.ts`, `web/app/sitemap.ts` | `web/out/robots.txt`, `sitemap.xml` | `force-static` | SEO kondisional aman berbasis `NEXT_PUBLIC_SITE_URL` |

---

## 2. Komponen Arsitektur Halaman Bersama (`web/components/pages/`)

- **Server Components:** `YearLabel.tsx`, `PageIntro.tsx`, `SectionJumpNav.tsx`, `IndicatorOverview.tsx`, `IndicatorDefinition.tsx`, `DataTable.tsx`, `DataSourceNote.tsx`, `MethodologyNote.tsx`, `AnalyticalStoryFrame.tsx`, `InsightsAndRecommendations.tsx`, `RelatedIndicators.tsx` (kurasi lintas halaman termasuk `/analisis-data/` & `/metodologi/`), `DataDownloadLinks.tsx` (`MB`/`KB`), `IndicatorDetailTemplate.tsx`.
- **Client Components:** `QuickRegionExplorer.tsx`, `InteractiveDataTable.tsx`, `RegionalComparator.tsx` (dengan URL helper di `web/lib/url/comparator-url.ts`), `CitationCopyBox.tsx` (tanggal lokal Indonesia), `DeferredChartSlots.tsx`.
- **Komponen UI & Visualisasi Bersama:** `web/components/ui/MiniSparkline.tsx` (dipakai bersama oleh `RegionalComparator` & `RegionDetailPanel`), `web/components/ui/ErrorState.tsx` (dipakai oleh `app/error.tsx`), `web/components/charts/*`, dan `web/components/maps/*`.
- *(Catatan kebersihan Wave 5C: `VisualizationPlaceholder.tsx` telah dihapus permanen setelah seluruh 14 grafik ECharts dan peta Leaflet aktif.)*

---

## 3. Catatan Optimasi Navigasi Static Export (`prefetch={false}`)

Pada Next.js `16.4.6` dengan `output: "export"` dan `trailingSlash: true`, `<Link>` internal mempertahankan `prefetch={false}` agar static hosting tidak memunculkan 404 segmen RSC.
