# Peta Jalan Implementasi Wave 4 (*Implementation Roadmap*) — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md`  
**Fase:** Wave 3D.3 — Fase 14 (Implementation Roadmap for Wave 4)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PRODUCT_ROADMAP.md`, `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md`, Seluruh spesifikasi Wave 3D.3

> **Catatan Urutan Ketergantungan Teknis:** Peta jalan ini menyempurnakan usulan awal Wave 3D.1 dengan menempatkan **Integrasi Data & Gerbang Validasi (`Wave 4C`) SEBELUM perakitan halaman data (`Wave 4D–4F`)** agar seluruh halaman sejak hari pertama mengonsumsi *Data Access Layer* tervalidasi (nol angka *hardcoded*). Penyesuaian ini dicatat terbuka pada `BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md`. Seluruh fase Wave 4 menunggu persetujuan eksplisit pemilik proyek.

---

## 1. Diagram Ketergantungan Fase Wave 4 (*Dependency Graph*)

```mermaid
flowchart LR
    W4A["Wave 4A<br/>Project Init &<br/>Design Tokens"] --> W4B["Wave 4B<br/>Shared UI &<br/>Global Shell"]
    W4B --> W4C["Wave 4C<br/>Data Contract, DAL,<br/>8 Gates & Downloads"]
    W4C --> W4D["Wave 4D<br/>Beranda, 3 Indikator<br/>& Metodologi (Core)"]
    W4D --> W4E["Wave 4E<br/>ECharts, Perbandingan,<br/>Korelasi & URL State"]
    W4C --> W4F["Wave 4F<br/>Leaflet, Optimasi GeoJSON<br/>& Peta Interaktif"]
    W4D --> W4F
    W4E --> W4G["Wave 4G<br/>QA, WCAG 2.2 AA,<br/>Perf & Deploy Prep"]
    W4F --> W4G
```

---

## 2. Rincian 7 Fase Implementasi Terkendali (`Wave 4A` – `Wave 4G`)

---

### Wave 4A — Project Initialization
- **Tujuan:** Menyiapkan fondasi repositori aplikasi web `web/` (Next.js App Router `output: 'export'`, TypeScript `strict: true`, Tailwind CSS, token `--li-*`, `next/font`, dan kerangka lint/test).
- **Ruang Lingkup:** Inisialisasi `web/package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `app/globals.css`, struktur folder `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md`, dan `public/_headers`.
- **Ketergantungan:** Persetujuan eksplisit cetak biru Wave 3D.3.
- **Keluaran:** Proyek Next.js kosong yang dapat di-build statis (`out/`), konfigurasi Vitest & Playwright siap pakai, dokumentasi setup lokal (termasuk `npm.cmd` Windows).
- **Kriteria Penerimaan:** `tsc --noEmit`, `lint`, dan `next build` (static export) lolos tanpa galat; `0` berkas di `data/` atau laporan Wave 1–3D.3 berubah; `npm.cmd audit --omit=dev` nol *High/Critical*.
- **Risiko:** Konflik versi Node lokal (`v26`) vs target LTS (`20`/`22`) atau konfigurasi Tailwind v4 vs v3.
- **Kondisi Berhenti (*Stop Conditions*):** Berhenti bila `output: 'export'` gagal di build dasar atau ditemukan ketidakcocokan paket kritis yang membutuhkan perubahan arsitektur.

---

### Wave 4B — Shared UI Foundation
- **Tujuan:** Membangun seluruh komponen primitif sistem desain dan kerangka global (*App Shell*) responsif yang mematuhi WCAG 2.2 AA dan Keputusan Gate 1.
- **Ruang Lingkup:** `Header`, `PrimaryNav` (7 destinasi), `MobileMenuDrawer`, `GlobalDataContextStrip`, `Breadcrumb`, `Footer` (teks wajib Gate 1 #1 + nol analitik), `Button`, `Card`, `KPICard`, `AlertMessage`, `LoadingSkeleton`, `EmptyState`, `ErrorBoundary`, `SourceAttribution`, `Tabs`, `Combobox`, `Dialog/Drawer`.
- **Ketergantungan:** Penyelesaian Wave 4A.
- **Keluaran:** Pustaka komponen `components/ui/` & `components/layout/` beserta unit/integration test status interaksi & aksesibilitas dasar.
- **Kriteria Penerimaan:** Seluruh 8 status interaksi berfungsi; *focus trap* & *Skip Link* lolos uji keyboard; kontras warna Amber teks `#8A5A0A` lolos WCAG AA; `0 px` *horizontal overflow* di `375px`.
- **Risiko:** Celah aksesibilitas pada `Combobox` atau `MobileMenuDrawer`.
- **Kondisi Berhenti:** Berhenti bila `axe-core` menemukan pelanggaran *Critical/Serious* pada kerangka global sebelum membangun halaman.

---

### Wave 4C — Data Integration
- **Tujuan:** Mengimplementasikan kontrak data formal, 8 gerbang validasi pra-build *fail-closed*, kompilator JSON web, *Data Access Layer* (`lib/data/`), utilitas pemformatan `id-ID`, dan infrastruktur unduhan publik terkurasi.
- **Ruang Lingkup:** `types/*.types.ts`, `web/scripts/validate-data.ts`, `web/scripts/compile-web-data.ts`, `lib/data/` (11 fungsi DAL + `formatters.ts`), `config/downloads.config.ts`, `DownloadControl`, penyalinan terkurasi CSV terproses + 3 GeoJSON 2025 + `metadata-public.json` (bebas path lokal & bebas `data/raw/`).
- **Ketergantungan:** Penyelesaian Wave 4A & 4B.
- **Keluaran:** Pipeline `validate:data` & `compile:data` otomatis, DAL baca-saja teruji unit test (`≥ 80%`), dan aset unduhan terverifikasi di `public/data/` & `public/geojson/`.
- **Kriteria Penerimaan:** 8/8 gerbang validasi lolos (`225` observasi, `0` null, `0` duplikat, SHA-256 cocok 100%, `0` berkas `data/raw/` di `public/`); uji negatif membuktikan build gagal (`exit 1`) bila data dirusak; seluruh unit test DAL & formatter lolos.
- **Risiko:** Anomali parsing UTF-8 BOM CSV, format float `peringkat` (`"4.000"`), atau kode PUM Pringsewu (`"18.1"` → `"18.10"`).
- **Kondisi Berhenti:** **STOP KERAS** bila ada 1 saja diskrepansi nilai antara CSV sumber dan JSON kompilasi atau kebocoran berkas `data/raw/` ke `public/`.

---

### Wave 4D — Core Pages, Indicator Pages & Methodology
- **Tujuan:** Merakit 5 halaman berfondasi editorial-data secara utuh dari DAL: **Beranda (`/`)**, **Kemiskinan (`/kemiskinan`)**, **Pendidikan (`/pendidikan`)**, **Kesehatan (`/kesehatan`)**, dan **Metodologi & Sumber Data (`/metodologi`)** (dengan *slot* grafik & peta siap diisi Wave 4E/4F).
- **Ruang Lingkup:** Seluruh konten statis SSG, 3 KPI Beranda + sorotan Wave 2 + *Quick Region Explorer*, templat halaman indikator (`IndicatorPageTemplate`), definisi Seri Maret / RLS≠HLS / LF SP2020≠SP2010, `RegionalDataTable` (15 wilayah), 11 seksi `/metodologi` + diagram alur + crosswalk 15 wilayah + `CitationCopyBlock`, serta panel `DownloadControl` di setiap halaman.
- **Ketergantungan:** Penyelesaian Wave 4B & 4C.
- **Keluaran:** 5 rute statis fungsional lengkap dengan seluruh angka 100% bersumber dari DAL.
- **Kriteria Penerimaan:** Seluruh angka KPI, tabel 15 wilayah, dan metadata di 5 halaman cocok 100% dengan dataset utama; seluruh tautan jangkar `/metodologi#*` aktif; tombol unduhan & salin sitasi lolos uji integrasi.
- **Risiko:** Ketidaksinkronan teks metodologi antarhalaman (dimitigasi dengan sumber tunggal `config/indicators.config.ts`).
- **Kondisi Berhenti:** Berhenti bila ditemukan angka *hardcoded* atau ketidaksesuaian dengan `BPS_FINAL_EDA_REPORT.md`.

---

### Wave 4E — Interactive Data Exploration
- **Tujuan:** Membangun seluruh modul grafik **Apache ECharts** modular, halaman **Analisis Data (`/analisis-data`)**, filter interaktif, dan sinkronisasi URL *query string* berbasis *whitelist*.
- **Ruang Lingkup:** `EChartsBase`, `TrendLineChart`, `RegionalRankingChart` (Bar + UHH *Cleveland Dot Plot*), `ChangeLollipopChart`, `GapLineChart`, `ScatterPlotChart` (tanpa garis regresi + toggle IQR), `SensitivityDumbbellChart`, `ChartTableToggle`, `MultiRegionComparator` (2–4 wilayah, tanpa skor komposit), `CorrelationMatrixCards`, `PaginatedFullTable` (225 baris), dan `lib/url/query-params.ts` (dibungkus `<Suspense>`).
- **Ketergantungan:** Penyelesaian Wave 4C & 4D.
- **Keluaran:** Seluruh 8 grafik interaktif aktif di Beranda, 3 Halaman Indikator, dan Analisis Data beserta alternatif tabel aksesibel dan sinkronisasi URL.
- **Kriteria Penerimaan:** `next build` (`output: 'export'`) sukses dengan `<Suspense>` pada `useSearchParams()`; seluruh nilai korelasi & sensitivitas cocok 100% dengan CSV Wave 2D; `0` garis regresi di *scatter plot*; `0` skor komposit; seluruh grafik memiliki tombol tabel alternatif.
- **Risiko:** Ukuran bundel ECharts membengkak bila impor tidak modular (`echarts/core`) atau *hydration mismatch* pada URL state.
- **Kondisi Berhenti:** Berhenti bila *First Load JS* melanggar anggaran parah atau terdapat perbedaan angka antara grafik dan tabel sumber.

---

### Wave 4F — Geographic Exploration
- **Tujuan:** Menjalankan pipeline optimasi geometri 8 langkah secara non-destruktif dan mengimplementasikan **Leaflet** (tanpa *basemap* eksternal) pada **Peta Interaktif (`/peta-interaktif`)**, pratinjau Beranda, dan peta tertanam 3 halaman indikator.
- **Ruang Lingkup:** Optimasi & validasi `lampung-boundaries-2025.topojson` (diukur aktual terhadap target `≤ 200 KB`), `LeafletMapCanvas` (`ssr: false`), `FisherJenksLegend` (ambang eksak Wave 3C.3), seleksi 3 arah (poligon/combobox/tabel), `RegionDetailPanel`, `Tabel 15 Wilayah`, penguncian tahun `2025` (penolakan `?tahun=2021..2024`), 5 status kosong/galat, dan `WilkerstatDisclaimer`.
- **Ketergantungan:** Penyelesaian Wave 4C & 4D (dapat paralel sebagian dengan Wave 4E).
- **Keluaran:** Seluruh tampilan peta 2025 fungsional penuh di desktop, tablet, dan mobile + laporan validasi topologi & ukuran geometri pasca-optimasi.
- **Kriteria Penerimaan:** Geometri pasca-optimasi memiliki `15` MultiPolygon valid, `0` *self-intersection*, deviasi luas `< 0,5%`, dan `45/45` nilai 2025 cocok 100%; peralihan indikator `< 200ms`; `Kota Metro` & `Kota Bandar Lampung` mudah diseleksi di mobile `375px`; `0` permintaan *tile basemap* eksternal di tab *Network*.
- **Risiko:** Error SSR Leaflet (`window is not defined`), *double init* di React Strict Mode, atau degradasi bentuk pulau pesisir bila simplifikasi terlalu agresif.
- **Kondisi Berhenti:** Berhenti bila simplifikasi merusak topologi/batas wilayah (wajib melonggarkan toleransi & menjaga validitas geometri) atau bila tahun `2021–2024` sempat tampil sebagai peta aktif.

---

### Wave 4G — QA and Deployment Preparation
- **Tujuan:** Menjalankan pengujian menyeluruh (E2E, visual regression, WCAG 2.2 AA, Lighthouse CI, keamanan header & audit dependensi, responsivitas 4 perangkat) dan memverifikasi kesiapan *deployment* ke **Cloudflare Pages**.
- **Ruang Lingkup:** Eksekusi seluruh suite Vitest + Playwright + `@axe-core/playwright`, uji manual keyboard & screen reader, pengukuran nyata `LCP`/`INP`/`CLS` & ukuran bundel, verifikasi `public/_headers` dan CSP pada lingkungan *preview*, serta finalisasi `web/docs/` (panduan operasional & SOP update data tahunan BPS).
- **Ketergantungan:** Penyelesaian Wave 4E & 4F.
- **Keluaran:** Laporan QA Wave 4G terukur (bukan asumsi), artefak produksi `out/` tervalidasi, dan paket kesiapan rilis Cloudflare Pages.
- **Kriteria Penerimaan:** `100%` tes unit/integrasi/E2E lolos; `0` pelanggaran `axe-core` *Critical/Serious*; `LCP ≤ 2,5s`, `INP ≤ 200ms`, `CLS ≤ 0,10` terverifikasi; `0` kerentanan `npm.cmd audit` *High/Critical*; `0` berkas `data/raw/` di `out/`; `0` pelacakan analitik pengunjung.
- **Risiko:** Penyesuaian akhir CSP untuk skrip hidrasi inline Next.js atau temuan regresi mobile pada grafik padat.
- **Kondisi Berhenti:** **STOP sebelum rilis produksi** bila terdapat kegagalan integritas data, pelanggaran WCAG *Critical/Serious*, atau belum ada persetujuan akhir pemilik proyek untuk *go-live*.
