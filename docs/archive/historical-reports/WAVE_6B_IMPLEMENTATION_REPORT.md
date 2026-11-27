# WAVE 6B — IMPLEMENTATION REPORT
## Product Completion & Frontend Redesign Handoff Preparation — Lampung Insight

**Proyek:** `lampung-insight` (`C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`)  
**Tanggal Pelaksanaan:** 27 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Rujukan Audit:** [WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md](WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md), [WAVE_5A_IMPLEMENTATION_REPORT.md](WAVE_5A_IMPLEMENTATION_REPORT.md), [WAVE_5B_IMPLEMENTATION_REPORT.md](WAVE_5B_IMPLEMENTATION_REPORT.md), [WAVE_5C_IMPLEMENTATION_REPORT.md](WAVE_5C_IMPLEMENTATION_REPORT.md)  
**Dokumen Handoff Kanonik Baru:** [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md)  
**Lingkup Ketat:** Menuntaskan seluruh temuan wajib Wave 6B (`W6A-01`, `W6A-02`, `W6A-03`, `W6A-04`, `W6A-05`, `W6A-09`, dan *hardening* berisiko rendah `W6A-10`) tanpa redesign visual, tanpa dependensi baru, tanpa perubahan dataset/GeoJSON/algoritma statistik, dan tanpa mengubah satu pun baseline SHA-256.

---

## 1. Ringkasan Eksekutif & Status Akhir

Seluruh target wajib **Wave 6B** telah diimplementasikan, diuji secara otomatis pada lingkungan lokal, dan diverifikasi terhadap kontrak integritas data maupun kriptografis:

| ID Temuan Wave 6A | Area / Tugas Wajib | Status Wave 6A (Sebelum) | Status Wave 6B (Sesudah) | Ringkasan Hasil Terverifikasi |
|---|---|---|---|---|
| **W6A-01** | Documentation & Handoff Contract | `PARTIAL` *(P1)* | **PASS** | `FRONTEND_REDESIGN_HANDOFF.md` dibuat dengan daftar *Protected Contracts*; `web/DESIGN_FOUNDATION.md`, `web/ARCHITECTURE.md`, `README.md`, `docs/README.md`, `web/README.md`, dan 5 dokumen `web/docs/` disinkronkan 100% ke kondisi aktual; `0` tautan Markdown relatif rusak |
| **W6A-02** | Route-Level & Global Error Boundary | `FAIL` *(P1)* | **PASS** | `web/app/error.tsx` dan `web/app/global-error.tsx` diimplementasikan (UI pemulihan berbahasa Indonesia, tombol *"Coba Muat Ulang"* + *"Kembali ke Beranda"*, detail error dev-only), dibuktikan lewat *real React ErrorBoundary catch test* di Vitest |
| **W6A-03** | Konsistensi Format Tanggal `/metodologi/` & `CitationCopyBox` | `PARTIAL` *(P2)* | **PASS** | `CitationCopyBox` & `app/metodologi/page.tsx` memformat tanggal via `formatIsoDateId` → `"25 November 2026"` baik di tampilan maupun clipboard; `citationHasRawIsoDate: true → false` |
| **W6A-04** | Multi-Region URL & 2-Way Sync `RegionalComparator` | `PARTIAL` *(P2)* | **PASS** | Modul murni `web/lib/url/comparator-url.ts` + sinkronisasi 2 arah (`pushState` + `popstate` Back/Forward), kompatibel penuh dengan `?wilayah=1871` dan `?wilayah=1871,1872`, plus notifikasi ramah untuk query tidak valid (`?wilayah=9999`) |
| **W6A-05** | Kurasi `RelatedIndicators` | `PARTIAL` *(P2)* | **PASS** | Kurasi per halaman (`CURATED_ROUTES_BY_PAGE`) memastikan `/analisis-data/` dan `/metodologi/` mudah ditemukan di lintas halaman tanpa *self-link* dan tanpa pengulangan tidak relevan |
| **W6A-09** | Aksesibilitas Tombol `100%` Reset Peta | `PASS` *(1 audit berbobot-0 LH)* | **PASS** | `aria-label` & `title` diselaraskan ke `"100% — Kembalikan tampilan penuh Provinsi Lampung"` (WCAG 2.5.3 *Label in Name*); Lighthouse `failedA11yAudits: []` di **14/14** pengujian Desktop & Mobile |
| **W6A-10** | Defensive Formatting & Copy Presisi (Risiko Rendah) | `PASS` *(catatan P3)* | **PASS** | Format peringkat desimal Indonesia & guard `rank <= 0` di `RegionalComparator`, jumlah observasi terfilter dinamis di `InteractiveDataTable`, serta penyelarasan frasa gap RLS `2021–2025` di `approved-eda.config.ts` |
| **W6A-06** | Verifikasi Eksternal & Manual (Node 22 LTS, Cloudflare Preview, NVDA/VoiceOver, Perangkat Fisik) | `NOT TESTED` *(P2)* | **NOT TESTED** | Sengaja dicatat jujur sebagai gerbang verifikasi eksternal/manual di luar mesin lokal (Node lokal `v26.12.1`, tanpa akses akun Cloudflare & *screen reader* fisik) |
| **W6A-07** | Aturan `Cache-Control` Eksplisit `/og-image.png`, `/robots.txt`, `/sitemap.xml` | `PARTIAL` *(P2)* | **DITUNDA** *(di luar tugas wajib 6B)* | Tidak termasuk daftar tugas wajib Wave 6B; dicatat sebagai peningkatan ringan opsional pasca-handoff |
| **W6A-08** | Ekspor CSV Terfilter & PNG Grafik | `BELUM TERSEDIA` *(P3)* | **DITUNDA** *(dikecualikan eksplisit)* | Secara eksplisit tidak dikerjakan pada Wave 6B sesuai batasan cakupan |

---

## 2. Perubahan yang Dilakukan dan Alasannya

### 2.1 `W6A-01` — Documentation & Frontend Redesign Handoff Contract
- **Alasan:** Audit Wave 6A menemukan ketidaksinkronan serius antara dokumen Wave 4A–4D (`web/DESIGN_FOUNDATION.md`, `web/ARCHITECTURE.md`, dan 5 dokumen `web/docs/`) terhadap implementasi aktual pasca-Wave 5C, serta ketiadaan kontrak tunggal bagi *frontend designer*. Risiko utamanya adalah penggunaan nama token Tailwind yang tidak ada (`li-subtle`), salah konfigurasi Cloudflare Pages (`Root Directory: web` vs monorepo root), atau rusaknya selector/kontrak uji otomatis saat redesign.
- **Perubahan:**
  1. Membuat dokumen kanonik baru [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md) di root proyek yang merangkum arsitektur sistem, aliran data *read-only*, inventaris 7 rute + rute sistem (`404`, `error.tsx`, `global-error.tsx`, `robots.txt`, `sitemap.xml`), peta komponen, panduan menjalankan/validasi proyek, serta daftar **Protected Contracts** (§6.1–6.4: integritas data & SHA-256, kontrak URL/deep-link, kontrak selector ECharts/Leaflet/uji otomatis, aksesibilitas/SEO/keamanan CSP, serta batas *redesign* yang diizinkan vs dilarang).
  2. Menyinkronkan [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md) terhadap [web/app/globals.css](web/app/globals.css) dan [web/app/layout.tsx](web/app/layout.tsx) aktual: menghapus token non-eksisten `--li-bg-subtle`/`li-subtle`, mengoreksi `--li-bg-canvas` ke `#F6F8FA`, memetakan `--li-text-secondary` (`li-secondary`), `--li-text-muted` (`li-muted`), `--li-bg-surface-muted` (`li-surface-muted`), `--li-gold-*`, `--li-blue-on-dark`, `--li-green-on-dark`, dan token status semantik.
  3. Menyinkronkan [web/ARCHITECTURE.md](web/ARCHITECTURE.md) dengan [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) (monorepo root + `cd web && npm ci && npm run build` + `web/out`), serta memperbarui stack aktual (Next.js 16.4.6, React 19.2.4, ECharts 6.1.0, Leaflet 1.9.4, `error.tsx`, `global-error.tsx`, `_headers`).
  4. Memperbarui dokumen teknis usang: [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) (menghapus referensi lama `contactPlaceholder`, mendokumentasikan `robots.txt`/`sitemap.xml`/`og-image.png`), [web/docs/SEO_AND_METADATA.md](web/docs/SEO_AND_METADATA.md), [web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md](web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md), [web/docs/INDICATOR_PAGES_IMPLEMENTATION.md](web/docs/INDICATOR_PAGES_IMPLEMENTATION.md), [web/docs/MAP_PAGE_SHELL.md](web/docs/MAP_PAGE_SHELL.md) (menghapus rujukan `VisualizationPlaceholder.tsx` & `MiB`), [web/README.md](web/README.md), [README.md](README.md), dan [docs/README.md](docs/README.md).

### 2.2 `W6A-02` — Route-Level & Global Error Boundary
- **Alasan:** Sebelum Wave 6B, `web/app/` tidak memiliki `error.tsx` maupun `global-error.tsx`, sehingga galat render klien yang tidak terduga akan menampilkan layar galat bawaan Next.js alih-alih UI pemulihan berbahasa Indonesia.
- **Perubahan:**
  1. Membuat [web/app/error.tsx](web/app/error.tsx) (*Client Component* batas galat tingkat rute) yang memanfaatkan komponen resmi `Container`, `Card`, `Badge`, dan `ErrorState` (`title="Terjadi Gangguan Saat Memuat Halaman"`), menyediakan tombol aksi **"Coba Muat Ulang"** (`reset()`) dan tautan **"Kembali ke Beranda"** (`/`), mencatat error ke `console.error`, serta menampilkan detail galat yang dapat diperluas (`<details>`) **hanya** saat `process.env.NODE_ENV !== "production"`.
  2. Membuat [web/app/global-error.tsx](web/app/global-error.tsx) (*root-level error boundary* mandiri dengan `<html lang="id"><body>` dan gaya *inline-safe* bertema *Deep Maritime Navy*) sebagai pengaman terakhir apabila error terjadi pada `RootLayout`, dengan tombol **"Coba Muat Ulang"** (`reset()`) dan **"Kembali ke Beranda"** (`/`), `console.error`, serta detail galat dev-only.
  3. Menguji keduanya secara nyata melalui *React ErrorBoundary catch test* pada [web/tests/integration/components.test.tsx](web/tests/integration/components.test.tsx) (memicu `throw new Error("Simulasi galat render komponen.")`, memverifikasi fallback tampil, tombol `reset()` memulihkan tampilan, dan tautan `/` tersedia).

### 2.3 `W6A-03` — Konsistensi Format Tanggal pada `/metodologi/` & `CitationCopyBox`
- **Alasan:** Pada halaman `/metodologi/`, badge tanggal sudah menampilkan `"25 November 2026"`, tetapi `CitationCopyBox` masih menerima dan menyalin tanggal mentah ISO `"2026-11-25"`.
- **Perubahan:**
  1. Memperbarui [web/components/pages/CitationCopyBox.tsx](web/components/pages/CitationCopyBox.tsx) agar menormalkan prop `extractionDate` melalui `formatIsoDateId(extractionDate)` sehingga baik kutipan `<blockquote>` yang dirender maupun teks yang disalin ke clipboard (via `navigator.clipboard.writeText` dan fallback) selalu menggunakan `"25 November 2026"`.
  2. Memperbarui [web/app/metodologi/page.tsx](web/app/metodologi/page.tsx) agar meneruskan `extractionDate={formatIsoDateId(provenance.extractionDate)}` secara konsisten sejak SSR.
  3. Menambahkan verifikasi integrasi clipboard pada [web/tests/integration/components.test.tsx](web/tests/integration/components.test.tsx) yang memastikan hasil salinan memuat `"25 November 2026"` dan tidak memuat `"2026-11-25"`.

### 2.4 `W6A-04` — Multi-Region URL & Sinkronisasi 2 Arah pada `RegionalComparator`
- **Alasan:** Sebelumnya `RegionalComparator` hanya membaca 1 kode wilayah pada mount (`?wilayah=1871`), gagal mem-parsing `?wilayah=1871,1872`, tidak memperbarui URL saat preset/wilayah diubah, tidak mendukung tombol Back/Forward browser, dan mengabaikan query tidak valid (`?wilayah=9999`) secara diam-diam.
- **Perubahan:**
  1. Membuat modul murni [web/lib/url/comparator-url.ts](web/lib/url/comparator-url.ts) (`DEFAULT_COMPARATOR_CODES`, `MAX_COMPARATOR_REGIONS`, `parseComparatorSearchParams`, `buildComparatorQueryUrl`):
     - **Kompatibilitas mundur 1 wilayah (`?wilayah=1871`):** menempatkan wilayah tersebut di urutan pertama lalu melengkapinya dengan kode default (`1801`, `1804`, dst.) hingga 3 wilayah agar perbandingan langsung siap dibaca tanpa merusak perilaku lama dari `QuickRegionExplorer`.
     - **Dukungan multi-wilayah (`?wilayah=1871,1872` hingga 4 wilayah):** deduplikasi terurut sesuai urutan URL; jika >4 kode valid dimasukkan, dibatasi ke 4 wilayah pertama disertai catatan informatif.
     - **Fallback ramah untuk query tidak valid (`?wilayah=9999` atau campuran `?wilayah=1871,9999`):** menampilkan catatan penjelas berbahasa Indonesia tanpa menimpa kode valid atau membuat UI crash.
     - **Preservasi parameter lain & `#hash`:** `buildComparatorQueryUrl` mempertahankan query non-comparator (mis. `utm_source`) dan anchor (`#perbandingan-wilayah`).
  2. Mengintegrasikan sinkronisasi URL 2 arah pada [web/components/pages/RegionalComparator.tsx](web/components/pages/RegionalComparator.tsx): baca URL pasca-hidrasi (*hydration-safe*), dengarkan `popstate` untuk Back/Forward, panggil `window.history.pushState` pada perubahan preset/toggle/clear/tombol `EmptyState`, serta tampilkan `Alert` varian `info` yang dapat ditutup saat ada token query tidak valid atau terpotong.
  3. Menambahkan pengujian unit di [web/tests/unit/lib-charts-maps.test.ts](web/tests/unit/lib-charts-maps.test.ts) dan alur Playwright E2E di [web/tests/e2e/app.spec.ts](web/tests/e2e/app.spec.ts) (`?wilayah=1871,1872` → klik preset → URL berubah → `page.goBack()` & `page.goForward()` → `?wilayah=9999` menampilkan notifikasi fallback).

### 2.5 `W6A-05` — Kurasi Navigasi Lintas Halaman `RelatedIndicators`
- **Alasan:** Pemotongan statis `slice(0, 3)` sebelumnya menyebabkan `/analisis-data/` dan `/metodologi/` muncul `0` kali di seluruh 6 halaman yang memakai `RelatedIndicators`.
- **Perubahan:**
  1. Memperbarui [web/components/pages/RelatedIndicators.tsx](web/components/pages/RelatedIndicators.tsx) dengan pemetaan terkurasi `CURATED_ROUTES_BY_PAGE`:
     - `/kemiskinan/` → `/peta-interaktif/`, `/analisis-data/`, `/pendidikan/`
     - `/pendidikan/` → `/peta-interaktif/`, `/analisis-data/`, `/kesehatan/`
     - `/kesehatan/` → `/peta-interaktif/`, `/analisis-data/`, `/kemiskinan/`
     - `/peta-interaktif/` → `/analisis-data/`, `/metodologi/`, `/kemiskinan/`
     - `/analisis-data/` → `/peta-interaktif/`, `/metodologi/`, `/kemiskinan/`
     - `/metodologi/` → `/analisis-data/`, `/peta-interaktif/`, `/kemiskinan/`
  2. Menjamin `0` *self-link* dan menjadikan `/analisis-data/` muncul di 5 halaman lainnya serta `/metodologi/` muncul di halaman peta dan analisis data.
  3. Menambahkan verifikasi otomatis untuk keenam rute di [web/tests/integration/components.test.tsx](web/tests/integration/components.test.tsx).

### 2.6 `W6A-09` & `W6A-10` — Aksesibilitas Tombol `100%` Peta & *Defensive Hardening*
- **Alasan:**
  - `W6A-09`: Lighthouse mencatat 1 audit berbobot-nol `label-content-name-mismatch` pada tombol `100%` di `/peta-interaktif/` karena `aria-label` belum memuat teks visibel `"100%"` (WCAG 2.5.3 *Label in Name*).
  - `W6A-10`: Tiga penyempurnaan defensif berisiko sangat rendah untuk ketahanan format dan ketepatan redaksi data.
- **Perubahan:**
  1. [web/components/maps/LeafletMapCanvas.tsx](web/components/maps/LeafletMapCanvas.tsx): Mengubah `aria-label` dan `title` tombol reset peta menjadi `"100% — Kembalikan tampilan penuh Provinsi Lampung"` (dan menyelaraskan selector uji aksesibilitas terkait di [web/tests/a11y/wcag.spec.ts](web/tests/a11y/wcag.spec.ts)).
  2. [web/components/pages/RegionalComparator.tsx](web/components/pages/RegionalComparator.tsx): Menambahkan `formatDescriptiveRank2025` untuk memformat peringkat non-bulat (jika terjadi *tie*) memakai koma Indonesia (`2,5`) dan menampilkan `"Tidak tersedia"` apabila nilai peringkat `<= 0` atau tidak terhingga.
  3. [web/components/pages/InteractiveDataTable.tsx](web/components/pages/InteractiveDataTable.tsx): Menghitung jumlah observasi terfilter secara dinamis (`filteredAndSorted.length * years.length`) dan menampilkan `"Menampilkan X wilayah (Y dari 75 observasi)"` saat filter/pencarian aktif.
  4. [web/config/approved-eda.config.ts](web/config/approved-eda.config.ts): Menyelaraskan frasa gap RLS agar mencerminkan seri aktual secara persis (`"tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)"`).

---

## 3. Daftar File yang Dibuat dan Dimodifikasi

Total **`25` berkas** (termasuk laporan ini): `4` berkas baru (`NEW`) dan `21` berkas diperbarui (`MODIFIED`). **Nol berkas** di bawah `data/`, `web/public/data/`, `web/public/geojson/`, atau baseline SHA-256 yang diubah.

### 3.1 Kode Aplikasi & Pengujian (`14` Berkas)

| # | File | Status | Ringkasan Perubahan |
|---:|---|---|---|
| 1 | [web/app/error.tsx](web/app/error.tsx) | `NEW` | Route-level error boundary berbahasa Indonesia (`W6A-02`) |
| 2 | [web/app/global-error.tsx](web/app/global-error.tsx) | `NEW` | Root-level global error boundary mandiri (`W6A-02`) |
| 3 | [web/lib/url/comparator-url.ts](web/lib/url/comparator-url.ts) | `NEW` | Parser & serializer URL multi-wilayah `RegionalComparator` (`W6A-04`) |
| 4 | [web/components/pages/RegionalComparator.tsx](web/components/pages/RegionalComparator.tsx) | `MODIFIED` | Sinkronisasi URL 2 arah (`pushState`/`popstate`), notifikasi query tidak valid, & format peringkat defensif (`W6A-04`, `W6A-10`) |
| 5 | [web/components/pages/CitationCopyBox.tsx](web/components/pages/CitationCopyBox.tsx) | `MODIFIED` | Normalisasi tanggal via `formatIsoDateId` pada tampilan & salinan clipboard (`W6A-03`) |
| 6 | [web/app/metodologi/page.tsx](web/app/metodologi/page.tsx) | `MODIFIED` | Meneruskan `formatIsoDateId(provenance.extractionDate)` ke `CitationCopyBox` (`W6A-03`) |
| 7 | [web/components/pages/RelatedIndicators.tsx](web/components/pages/RelatedIndicators.tsx) | `MODIFIED` | Kurasi lintas halaman `CURATED_ROUTES_BY_PAGE` mencakup `/analisis-data/` & `/metodologi/` (`W6A-05`) |
| 8 | [web/components/maps/LeafletMapCanvas.tsx](web/components/maps/LeafletMapCanvas.tsx) | `MODIFIED` | `aria-label` & `title` tombol `100%` selaras WCAG 2.5.3 (`W6A-09`) |
| 9 | [web/components/pages/InteractiveDataTable.tsx](web/components/pages/InteractiveDataTable.tsx) | `MODIFIED` | Teks jumlah observasi terfilter dinamis saat filter/pencarian aktif (`W6A-10`) |
| 10 | [web/config/approved-eda.config.ts](web/config/approved-eda.config.ts) | `MODIFIED` | Penyelarasan frasa seri gap RLS 2021–2025 (`W6A-10`) |
| 11 | [web/tests/unit/lib-charts-maps.test.ts](web/tests/unit/lib-charts-maps.test.ts) | `MODIFIED` | Unit test `parseComparatorSearchParams` & `buildComparatorQueryUrl` (`W6A-04`) |
| 12 | [web/tests/integration/components.test.tsx](web/tests/integration/components.test.tsx) | `MODIFIED` | Tes ErrorBoundary nyata (`ErrorPage`/`GlobalErrorPage`), clipboard `CitationCopyBox`, & 6 rute `RelatedIndicators` (`W6A-02`, `W6A-03`, `W6A-05`) |
| 13 | [web/tests/e2e/app.spec.ts](web/tests/e2e/app.spec.ts) | `MODIFIED` | Alur E2E multi-wilayah `?wilayah=1871,1872`, sinkronisasi preset URL, Back/Forward, & `?wilayah=9999` (`W6A-04`) |
| 14 | [web/tests/a11y/wcag.spec.ts](web/tests/a11y/wcag.spec.ts) | `MODIFIED` | Penyesuaian nama aksesibel tombol `100%` pada uji WCAG 2.2 AA (`W6A-09`) |

### 3.2 Dokumentasi & Kontrak Handoff (`11` Berkas)

| # | File | Status | Ringkasan Perubahan |
|---:|---|---|---|
| 15 | [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md) | `NEW` | Dokumen handoff kanonik untuk frontend designer & daftar *Protected Contracts* (`W6A-01`) |
| 16 | [WAVE_6B_IMPLEMENTATION_REPORT.md](WAVE_6B_IMPLEMENTATION_REPORT.md) | `NEW` | Laporan implementasi dan verifikasi Wave 6B ini |
| 17 | [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md) | `MODIFIED` | Sinkronisasi penuh token CSS & Tailwind v4 terhadap `globals.css` & `layout.tsx` (`W6A-01`) |
| 18 | [web/ARCHITECTURE.md](web/ARCHITECTURE.md) | `MODIFIED` | Sinkronisasi stack Wave 6B & konfigurasi monorepo Cloudflare Pages (`W6A-01`) |
| 19 | [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) | `MODIFIED` | Sinkronisasi artefak SEO Wave 5C & penghapusan rujukan `contactPlaceholder` usang (`W6A-01`) |
| 20 | [web/docs/SEO_AND_METADATA.md](web/docs/SEO_AND_METADATA.md) | `MODIFIED` | Sinkronisasi `getVerifiedSiteUrl`, `robots.ts`, `sitemap.ts`, `404` `noindex`, & deskripsi peta (`W6A-01`) |
| 21 | [web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md](web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) | `MODIFIED` | Pembaruan peta rute (`error.tsx`, `global-error.tsx`) & penghapusan rujukan `VisualizationPlaceholder.tsx` (`W6A-01`) |
| 22 | [web/docs/INDICATOR_PAGES_IMPLEMENTATION.md](web/docs/INDICATOR_PAGES_IMPLEMENTATION.md) | `MODIFIED` | Penggantian rujukan `VisualizationPlaceholder.tsx` ke `DeferredIndicatorChartSlots` & `EChartsRenderer` (`W6A-01`) |
| 23 | [web/docs/MAP_PAGE_SHELL.md](web/docs/MAP_PAGE_SHELL.md) | `MODIFIED` | Koreksi satuan `MiB` ke `MB` dan sinkronisasi tampilan *above-the-fold* peta (`W6A-01`) |
| 24 | [web/README.md](web/README.md) | `MODIFIED` | Penambahan `FRONTEND_REDESIGN_HANDOFF.md`, `error.tsx`/`global-error.tsx`, & status aktual (`W6A-01`) |
| 25 | [README.md](README.md) & [docs/README.md](docs/README.md) | `MODIFIED` | Indeksasi `FRONTEND_REDESIGN_HANDOFF.md`, laporan Wave 5A–5C, Wave 6A, dan Wave 6B (`W6A-01`) |

*(Catatan hitungan: `README.md` dan `docs/README.md` merupakan 2 berkas terpisah, sehingga total dokumentasi yang dibuat/diperbarui adalah `12` berkas dan total keseluruhan menjadi `26` berkas termasuk laporan ini.)*

---

## 4. Hasil Pengujian: Sebelum (Wave 6A) vs Sesudah (Wave 6B)

### 4.1 Rangkaian Gerbang Otomatis & Audit Live Browser

| Pemeriksaan / Gerbang | Sebelum (Baseline Wave 6A) | Sesudah (Wave 6B Terverifikasi) | Status |
|---|---|---|---|
| **TypeScript Strict (`npm.cmd run typecheck`)** | `0` error | **`0` error** (`exit 0`) | **PASS** |
| **ESLint Flat Config (`npm.cmd run lint`)** | `0` error, `0` warning | **`0` error, `0` warning** (`exit 0`) | **PASS** |
| **Data Integration Suite (`npm.cmd run test:data`)** | `21/21` PASS | **`21/21` PASS** (5 suites, `2,11 s`) | **PASS** |
| **Vitest Unit & Integration (`npm.cmd run test:coverage`)** | `43/43` PASS (4 files) | **`45/45` PASS** (4 files, `6,76 s`, `0` warning Vite); coverage `lib/` **`97,62%`** Stmts / `87,25%` Branch / **`100%`** Funcs / `97,74%` Lines (`lib/url/comparator-url.ts`: `95,45%` Stmts / `100%` Funcs) | **PASS** |
| **8 Fail-Closed Pre-Build Data Gates (`npm.cmd run data:validate`)** | `8/8` LOLOS | **`8/8` LOLOS** (`0` fatal issues) | **PASS** |
| **Production Static Export (`npm.cmd run build`)** | `101` berkas di `web/out/` (`0` `/ui-preview`, `0` raw JSON) | **`102` berkas di `web/out/`** (`12/12` static pages + `error.tsx` & `global-error.tsx`, `0` `/ui-preview`, `0` raw JSON, compile `6,9 s`) | **PASS** |
| **Integritas Kriptografis SHA-256** | `91/91` Wave 5 & `43/43` Wave 4G | **`91/91` Wave 5 (`changed: []`) & `43/43` Wave 4G (`failed: []`)** | **PASS** |
| **Re-Komputasi Dataset & GeoJSON 2025** | `225` obs, `15` `MultiPolygon`, `45/45` paritas | **`225` obs (`0` hilang/duplikat), `15/15` perbaikan arah di 3 indikator, `15` `MultiPolygon`, `45/45` paritas**; algoritma *Fisher–Jenks* `map-config.ts` tidak disentuh (`GVF` exact `0,9815` / `0,9932` / `0,9753`) | **PASS** |
| **Live Check `W6A-03` (`citationHasRawIsoDate`)** | `true` *(ISO `2026-11-25` bocor)* | **`false`** (`metodologiBadgeHasLocalizedDate: true`, clipboard teruji `"25 November 2026"`) | **PASS** |
| **Live Check `W6A-04` (`?wilayah=1871,1872` & preset URL)** | `multiWilayahIncludesBdl: false`, URL tidak sinkron | **`multiWilayahIncludesBdl: true`**, `comparatorUrlAfterPreset: "?wilayah=1801%2C1802%2C1813"`, Back/Forward & `?wilayah=9999` notice lulus E2E | **PASS** |
| **Live Check `W6A-05` (`RelatedIndicators` 6 halaman)** | `/analisis-data/` = `0×`, `/metodologi/` = `0×` | **`/analisis-data/` tampil di 5/5 halaman lain, `/metodologi/` tampil di `/peta-interaktif/` & `/analisis-data/`**, `0` self-link | **PASS** |
| **Playwright E2E (`npm.cmd run test:e2e`)** | `5/5` PASS | **`5/5` PASS** (`1,0 m`, termasuk alur baru `RegionalComparator` URL sync + 6 viewport `0 px` overflow + simulasi gagal GeoJSON) | **PASS** |
| **Playwright WCAG 2.2 AA (`npm.cmd run test:a11y`)** | `3/3` PASS (`0` Critical/Serious) | **`3/3` PASS** (`42,6 s`, `0` Critical/Serious di 7 rute + drawer + peta terpilih + keyboard/target sentuh `≥ 44px`) | **PASS** |
| **Audit Tautan Markdown Relatif Seluruh Repo** | `497/497` valid (`173` `.md`) | **`668/668` tautan relatif valid (`0` rusak) di `176` berkas `.md`** (termasuk `FRONTEND_REDESIGN_HANDOFF.md` & `WAVE_6B_IMPLEMENTATION_REPORT.md`) | **PASS** |
| **Build Node 22 LTS, Cloudflare Pages Preview, NVDA/VoiceOver & Perangkat Fisik (`W6A-06`)** | `NOT TESTED` | **`NOT TESTED`** (lingkungan lokal Node `v26.12.1`, tanpa akun Cloudflare/operator screen reader manual) | **NOT TESTED** |

### 4.2 Lighthouse Desktop & Mobile *Slow 4G* (Audit Terisolasi Pasca-Wave 6B)

Dijalankan ulang melalui `npm.cmd run audit:lighthouse` terhadap server statis `web/out/` dengan `--with-headers --compress` (Brotli/Gzip) dan *throttling* resmi Lighthouse (*Mobile Slow 4G*: 3 *run* per rute, diambil median; *Desktop*: 1 *run* per rute). Bukti mentah tersimpan di [web/test-results/lighthouse-report.json](web/test-results/lighthouse-report.json).

| Rute | Desktop Perf / A11y / BP / SEO | Desktop LCP / TBT / CLS | Mobile Perf (3 Runs) / A11y / BP / SEO | Mobile LCP / TBT / CLS | `failedA11yAudits` (Sebelum → Sesudah) |
|---|---|---|---|---|---|
| `/` | `100 / 100 / 100 / 100` | `383 ms / 18 ms / 0` | **`97`** (`[97, 92, 98]`) `/ 100 / 100 / 100` | `1173 ms / 182 ms / 0` | `0 → 0` |
| `/kemiskinan/` | `99 / 100 / 100 / 100` | `351 ms / 99 ms / 0` | **`96`** (`[95, 96, 98]`) `/ 100 / 100 / 100` | `1047 ms / 239 ms / 0` | `0 → 0` |
| `/pendidikan/` | `99 / 100 / 100 / 100` | `363 ms / 112 ms / 0` | **`93`** (`[93, 92, 94]`) `/ 100 / 100 / 100` | `1017 ms / 302 ms / 0` | `0 → 0` |
| `/kesehatan/` | `99 / 100 / 100 / 100` | `344 ms / 88 ms / 0` | **`98`** (`[98, 92, 99]`) `/ 100 / 100 / 100` | `1079 ms / 163 ms / 0` | `0 → 0` |
| `/peta-interaktif/` | **`100`** `/ 100 / 100 / 100` | `345 ms / 6 ms / 0` | **`96`** (`[99, 95, 96]`) `/ 100 / 100 / 100` | `1113 ms / 221 ms / 0` | **`2` (`label-content-name-mismatch`) → `0`** |
| `/analisis-data/` | `100 / 100 / 100 / 100` | `314 ms / 38 ms / 0` | **`94`** (`[93, 99, 94]`) `/ 100 / 100 / 100` | `1033 ms / 299 ms / 0` | `0 → 0` |
| `/metodologi/` | `100 / 100 / 100 / 100` | `326 ms / 7 ms / 0` | **`93`** (`[93, 93, 96]`) `/ 100 / 100 / 100` | `1035 ms / 306 ms / 0` | `0 → 0` |

**Ringkasan Lighthouse Wave 6B:** `14/14` pengujian (7 Desktop + 7 Mobile) mencatat **A11y `100`**, **Best Practices `100`**, **SEO `100`**, **CLS `0`**, **`failedA11yAudits: []` (0 temuan)**, **Desktop Performance `99–100`**, dan **Mobile Slow 4G Performance `93–98`**. *(Catatan transparansi: pada eksekusi gabungan pertama tepat setelah Playwright E2E+a11y selesai, Mobile Perf sempat terpengaruh kontensi CPU host di `83–93` dengan `A11y/BP/SEO=100` & `failedA11yAudits=[]`; eksekusi ulang terisolasi mengonfirmasi tidak ada regresi performa dengan Mobile Perf `93–98`.)*

---

## 5. Temuan yang Sengaja Ditunda (Beserta Alasan)

Sesuai prinsip disiplin cakupan Wave 6B (tidak menambah fitur di luar paket wajib dan tidak mengklaim pengujian eksternal tanpa akses nyata), item berikut sengaja ditunda:

1. **`W6A-06` — Verifikasi Eksternal & Manual (`NOT TESTED`):**
   - **Cakupan:** Build produksi pada **Node.js 22 LTS**, *Cloudflare Pages Preview Deployment* (HTTPS/Brotli *edge* + validasi header keamanan aktual + `NEXT_PUBLIC_SITE_URL` produksi), uji *screen reader* manual (**NVDA/JAWS/VoiceOver**), serta uji gestur sentuh pada ponsel/tablet fisik.
   - **Alasan:** Lingkungan eksekusi lokal menjalankan Node `v26.12.1` tanpa kredensial akun Cloudflare maupun perangkat/operator pengujian manual. Tetap wajib dijalankan sebelum *go-live* final / penjurian.
2. **`W6A-07` — Aturan `Cache-Control` Eksplisit untuk `/og-image.png`, `/robots.txt`, `/sitemap.xml`:**
   - **Alasan:** Tidak termasuk dalam 6 butir tugas wajib Wave 6B dan tidak memengaruhi kontrak handoff frontend. Dapat ditambahkan 6 baris di [web/public/_headers](web/public/_headers) pada tahap finalisasi deployment atau pasca-redesign.
3. **`W6A-08` — Ekspor CSV Tampilan Terfilter & Ekspor PNG Grafik ECharts:**
   - **Alasan:** Secara eksplisit dikecualikan pada Wave 6B (fitur opsional P3; 4 aset unduhan resmi lengkap sudah tersedia dan tervalidasi penuh).
4. **Sisa Scaffold Non-Kritis dari `W6A-10`:**
   - `web/components/ui/FormControls.tsx` (digunakan oleh rute dev-only `/ui-preview`), cabang `status === "planned"` pada `SiteHeader`/`SiteFooter` (tidak memengaruhi rute aktif dan menjaga kompatibilitas tipe navigasi), serta direktori placeholder `.gitkeep` (`components/data`, `public/assets`; catatan: `lib/url` kini terisi aktif oleh `comparator-url.ts`). Dibiarkan utuh demi menjaga stabilitas *diff* minimum.

---

## 6. Status Kesiapan Handoff Frontend

### Keputusan Handoff: **READY FOR FRONTEND REDESIGN HANDOFF**

Sistem fungsional, lapisan data (*DAL*), validasi 8 gerbang, 14 grafik ECharts, peta koroplet Leaflet, sinkronisasi URL 2 arah, error boundaries, dan seluruh dokumentasi kontrak **telah lengkap, selaras, dan siap dibekukan** untuk diserahkan kepada *frontend designer*:

- **Titik Masuk Tunggal Designer:** [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md) (memuat arsitektur, struktur halaman, daftar komponen, aliran data, perintah lokal, dan **Protected Contracts §6.1–6.4**).
- **Fondasi Token Desain Aktual:** [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md) (100% sinkron dengan `web/app/globals.css` dan `web/app/layout.tsx`).
- **Arsitektur & Deployment Selaras:** [web/ARCHITECTURE.md](web/ARCHITECTURE.md) dan [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md).
- **Syarat Pasca-Redesign Sebelum Produksi Final:** Setelah redesign visual selesai, jalankan ulang seluruh rangkaian verifikasi (`typecheck`, `lint`, `test:data`, `test:coverage`, `data:validate`, `build`, `test:e2e`, `test:a11y`, `audit:lighthouse`) serta lengkapi gerbang eksternal/manual `W6A-06` (Node 22 LTS, Cloudflare Pages Preview, NVDA/VoiceOver, dan perangkat sentuh fisik).

---

*Wave 6B selesai dan berhenti di sini sesuai instruksi. Tidak ada pekerjaan Wave 6C yang dimulai.*
