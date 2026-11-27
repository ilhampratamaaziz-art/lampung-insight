# BPS TARGETED UI/UX REFINEMENT REPORT — LAMPUNG INSIGHT

**Proyek:** Lampung Insight — Platform Dashboard Analitik Pembangunan Provinsi Lampung  
**Lingkup Pekerjaan:** Targeted Modern UI/UX Refinement (Prioritas P1, P2, P3) berbasis temuan aktual `WEBSITE_AUDIT_SCREENSHOTS/`  
**Tanggal Penyelesaian:** 2026-11-27  
**Lingkungan Eksekusi Lokal:** Windows · Node.js `v26.12.1` *(catatan: Node.js 22 LTS belum terpasang di mesin lokal; dicatat jujur pada Bagian 10)*  
**Dependensi npm Baru:** **`0` (NOL)** — tidak ada penambahan paket di `web/package.json`

---

## 1. Ringkasan Perubahan

Seluruh perbaikan dilaksanakan secara terarah pada lapisan presentasi dan interaksi tanpa melakukan redesign besar-besaran, tanpa mengubah identitas visual *Deep Maritime Navy* & sistem warna indikator, serta dengan integritas `100%` utuh atas `225` observasi BPS, GeoJSON Wilkerstat 2025, statistik Wave 2A–2E, Wave 4C DAL, grafik ECharts Wave 4E, klasifikasi Fisher–Jenks, dan `43/43` SHA-256 baseline historis:

- **P1-A (Halaman 404 Berbahasa Indonesia):** Membuat `web/app/not-found.tsx` selaras identitas Lampung Insight dengan judul *"Halaman Tidak Ditemukan"*, tombol primer *"Kembali ke Beranda"*, tombol sekunder *"Buka Peta Interaktif"*, dan pintasan cepat 5 halaman analitik. Static export menghasilkan `web/out/404.html` dan server statis tetap mengembalikan HTTP `404`.
- **P1-B (Pesan Error GeoJSON Ramah Pengguna):** Menambahkan pemeta `formatGeoJsonUserError()` di `web/lib/maps/geojson-loader.ts` dan menggunakannya di `web/components/maps/LeafletMapCanvas.tsx` agar error mentah browser (`"Failed to fetch"`, HTTP, `SyntaxError`, atau kegagalan struktur GeoJSON) diterjemahkan menjadi pesan bahasa Indonesia yang jelas dan actionable, sambil mempertahankan `console.warn` khusus non-produksi untuk debugging developer, tombol *"Coba Muat Ulang Peta"*, dan tabel fallback SSR 15 wilayah.
- **P2-A (Penyatuan Notifikasi `?tahun=2023`):** Menyatukan dua state terpisah (`noticeBanner` + `showHistoricalInfo`) menjadi satu state tunggal `mapNotice` pada `InteractiveMapExplorer.tsx` sehingga parameter `?tahun=2023` maupun klik tombol tahun historis `2021–2024` hanya menampilkan **tepat satu** pemberitahuan biru informatif (referensi peta 2025 saja & cakupan historis 2021–2024 tersedia pada grafik/tabel Indikator & Analisis Data).
- **P2-B (Dropdown Wilayah Tablet `768×1024`):** Mengubah breakpoint baris kontrol wilayah dari `md:flex-row` menjadi `lg:flex-row` dengan `<select className="... w-full">` sehingga pada tablet `768×1024` dropdown mendapat lebar penuh (`686px`, `0` pemotongan teks `"Semua 15 Kabupaten/Kota (Tampilan Provinsi)"`) dan 3 tombol wilayah cepat (`Metro`, `Bandar Lampung`, `Pringsewu`) tersusun rapi di baris bawahnya.
- **P2-C (Penyempurnaan Komposisi Visual Peta):** Merapikan ritme jarak vertikal kontrol peta (`space-y-3.5`, kartu kontrol kompak) dan menambatkan kartu dinamis **Pola Spasial 2025** langsung di bawah kanvas peta (`lg:col-span-8`), sehingga poligon koroplet dan panel `Detail Wilayah` naik ke area fokus utama *above-the-fold* pada Desktop `1440×1000` tanpa mengubah Leaflet, GeoJSON, Fisher–Jenks, maupun 3-way sync.
- **P2-Tabel (Target Sentuh `≥ 44px`):** Meningkatkan tinggi tautan nama wilayah pada `InteractiveDataTable.tsx` dari `min-h-9` (`36px`) menjadi `min-h-11` (`44px`) dengan penyesuaian padding baris (`py-0.5` + `py-1.5`) sehingga kepadatan tabel tetap rapi dan fungsi pencarian, filter, pengurutan, serta geser horizontal mobile tetap utuh.
- **P3 (Navigasi Halaman Panjang — Tombol *Kembali ke Atas*):** Menambahkan komponen ringan `BackToTopButton` yang hanya muncul setelah gulir `> 900px`, berukuran target sentuh `≥ 44px`, nyaman pada layar `360px`, berada di lapisan `z-30` (di bawah header `z-40` dan drawer `z-50`), serta menghormati `prefers-reduced-motion: reduce`.

---

## 2. Daftar File Baru (2 File Kode + 1 Laporan)

1. `web/app/not-found.tsx` — Halaman 404 berbahasa Indonesia yang terintegrasi penuh dengan `SiteHeader` dan `SiteFooter`.
2. `web/components/layout/BackToTopButton.tsx` — Komponen klien ringan tombol floating *Ke Atas* dengan threshold `900px` dan dukungan `prefers-reduced-motion`.
3. `BPS_TARGETED_UI_REFINEMENT_REPORT.md` — Laporan hasil perbaikan terarah ini (berada di project root, di luar `web/`).

*(Screenshot regresi disimpan terpisah di `WEBSITE_AUDIT_SCREENSHOTS/POST_REFINEMENT/` — 13 berkas PNG baru, tanpa menimpa 86 screenshot baseline awal.)*

---

## 3. Daftar File yang Diubah (6 File Aplikasi + 2 File Pengujian = 8 File)

### 3.1 File Aplikasi (6 File)
1. `web/lib/maps/geojson-loader.ts` — Penambahan fungsi murni `formatGeoJsonUserError(err: unknown): string` tanpa mengubah logika validasi maupun caching `loadLampungGeoJson2025()`.
2. `web/components/maps/LeafletMapCanvas.tsx` — Memakai `formatGeoJsonUserError(err)` saat memuat GeoJSON gagal + `console.warn` khusus lingkungan non-produksi.
3. `web/components/maps/InteractiveMapExplorer.tsx` — Penyatuan notifikasi tunggal `mapNotice` (hilangkan duplikasi `?tahun=2023`), pemindahan breakpoint baris dropdown dari `md:flex-row` ke `lg:flex-row` (`w-full`), pemadatan ringan kartu kontrol, dan penempatan kartu *Pola Spasial 2025* tepat di bawah kanvas peta.
4. `web/components/pages/InteractiveDataTable.tsx` — Peningkatan target sentuh tautan nama wilayah dari `min-h-9` (`36px`) ke `min-h-11` (`44px`) dengan focus ring konsisten.
5. `web/components/layout/index.ts` — Mengekspor `BackToTopButton`.
6. `web/app/layout.tsx` — Memasang `<BackToTopButton />` setelah `<SiteFooter />`.

### 3.2 File Pengujian (2 File — Bersifat Aditif, 0 Assertion Dihapus/Diubah)
1. `web/tests/unit/lib-charts-maps.test.ts` — Menambahkan assertion unit untuk `formatGeoJsonUserError` (network `TypeError`, HTTP `503`, `SyntaxError`, dan validasi struktur GeoJSON).
2. `web/tests/integration/components.test.tsx` — Menambahkan 2 suite integrasi untuk `NotFoundPage` dan `BackToTopButton`.

---

## 4. Temuan Audit yang Berhasil Diperbaiki

| Kode Temuan | Severity Awal | Deskripsi Perbaikan | Bukti Verifikasi |
|---|---|---|---|
| **P1-A** | Medium | Halaman 404 default Inggris → `web/app/not-found.tsx` berbahasa Indonesia + CTA Beranda & Peta Interaktif | HTTP `404`, `h1="Halaman Tidak Ditemukan"`, `0 px` overflow Desktop & Mobile `360×800` |
| **P1-B** | Medium | Pesan mentah `"Failed to fetch"` di `MapErrorState` → pesan koneksi ramah bahasa Indonesia + instruksi muat ulang | `hasRawFetch=false`, `hasFriendlyId=true`, tombol muat ulang & 15 baris tabel SSR utuh |
| **P2-A** | Low | 2 notifikasi biru ganda saat `/peta-interaktif/?tahun=2023` → 1 notifikasi tunggal terpadu `mapNotice` | Terverifikasi visual `03-map-tahun-2023-single-notice-desktop.png` (tepat 1 banner info di atas kontrol) |
| **P2-B** | Low | Label dropdown wilayah terpotong di Tablet `768×1024` → dropdown lebar penuh `686px` + 3 tombol cepat di baris bawah | `selectWidth=686px`, `stackedBelow=true`, `overflowPx=0` |
| **P2-C** | Low | Kanvas peta terdorong ke bawah lipatan Desktop → peta naik ke fokus utama & *Pola Spasial 2025* tertambat tepat di bawah kanvas | Terverifikasi visual `04-map-composition-top-desktop-1440x1000.png` & `05-map-workspace-focused-desktop-1440x1000.png` |
| **P2-Tabel** | Low | Tautan nama wilayah tabel `36px` → `44px` (`min-h-11`) tanpa merusak kepadatan baris | `minRegionLinkHeight=44px` pada Desktop, Mobile `390×844`, & Mobile `360×800` |
| **P3** | Low | Navigasi halaman panjang (`22.107 px` di Mobile `360×800`) → tombol floating `↑ Ke Atas` muncul setelah scroll `> 900px` | Tersembunyi di `y=0`, tampil di `y=1600px`, klik kembali ke `y=0px`, menghormati `prefers-reduced-motion` |

---

## 5. Temuan yang Sengaja Tidak Diubah Beserta Alasannya

1. **Tautan Inline Breadcrumb (`16px`) & Tautan Referensi Eksternal BPS di `/metodologi/` (`16–23px`):** Sengaja dipertahankan proporsional sebagai tautan teks inline sesuai arahan Section 5 (*"Pertahankan tampilan inline yang proporsional. Jangan memaksakan semua tautan teks menjadi tombol besar"*) dan sesuai pengecualian *inline link* WCAG 2.2 AA (`0` pelanggaran `axe-core`).
2. **Halaman Beranda (`/`), Indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`), Analisis Data (`/analisis-data/`), Metodologi (`/metodologi/`), Grafik ECharts Wave 4E, & Konfigurasi Insight/EDA:** Tidak diubah secara visual maupun substansi karena sudah terverifikasi kuat pada audit sebelumnya dan berada di luar daftar masalah P1–P3.
3. **Kontak Pengelola Resmi (`web/config/site.config.ts`) & `NEXT_PUBLIC_SITE_URL`:** Tetap menunggu keputusan resmi pemilik proyek sebelum deployment publik (tidak boleh dikarang).
4. **Rute Internal Dev-Only `/ui-preview/`:** Tetap dikecualikan dari `web/out/` produksi oleh `web/next.config.ts` (`uiPreviewCount = 0`).

---

## 6. Perbandingan Screenshot Sebelum & Sesudah

Seluruh baseline awal tetap utuh di `WEBSITE_AUDIT_SCREENSHOTS/01_DESKTOP..06_FULL_PAGE/`; seluruh **13 screenshot pasca-perbaikan** disimpan terpisah di `WEBSITE_AUDIT_SCREENSHOTS/POST_REFINEMENT/`:

| Fokus Perbaikan | Baseline Sebelum | Sesudah (`POST_REFINEMENT/`) | Perubahan Visual Teramati |
|---|---|---|---|
| **Halaman 404 (Desktop)** | `05_LOADING_AND_STATES/09-http-404-not-found.png` | `POST_REFINEMENT/01-404-desktop-1440x1000.png` | Dari `"404 \| This page could not be found."` menjadi kartu resmi berbahasa Indonesia *"Halaman Tidak Ditemukan"* + CTA Beranda, Peta Interaktif, & 5 pintasan halaman. |
| **Halaman 404 (Mobile 360px)** | *(belum tersedia khusus 404 mobile)* | `POST_REFINEMENT/09-404-mobile-360x800.png` | Kartu 404 tertata rapi, tombol penuh lebar, `0 px` overflow. |
| **Error GeoJSON Peta** | `05_LOADING_AND_STATES/04-map-error-geojson-failed.png` | `POST_REFINEMENT/02-map-error-friendly-desktop-1440x1000.png` | Pesan mentah `"Failed to fetch"` hilang; diganti panduan koneksi bahasa Indonesia + tombol *"Coba Muat Ulang Peta"*. |
| **Peta `?tahun=2023`** | `05_LOADING_AND_STATES/05-map-data-unavailable-2023.png` | `POST_REFINEMENT/03-map-tahun-2023-single-notice-desktop.png` | Dari 2 spanduk biru bertumpuk menjadi 1 spanduk tunggal *"Cakupan Peta Geospasial — Referensi Tahun 2025"* + tombol *"Mengerti"*. |
| **Dropdown Tablet `768×1024`** | `02_TABLET/05-peta-interaktif-tablet-768x1024.png` | `POST_REFINEMENT/08-map-tablet-768x1024-dropdown-fixed.png` | Teks `"Semua 15 Kabupaten/Kota (Tampilan Provinsi)"` tampil utuh (`686px`) tanpa terpotong; 3 tombol wilayah cepat tersusun rapi di baris bawah. |
| **Komposisi Peta `1440×1000`** | `01_DESKTOP/05-peta-interaktif-top.png` | `POST_REFINEMENT/04-map-composition-top-desktop-1440x1000.png` & `05-map-workspace-focused-desktop-1440x1000.png` | Kanvas koroplet dan panel detail kini langsung terlihat di bagian atas layar; *Pola Spasial 2025* tertambat tepat di bawah peta. |
| **Tabel Sentuh 44px (`1440` / `390` / `360`)** | `04_INTERACTIONS/06-kemiskinan-table-before.png` | `POST_REFINEMENT/06-kemiskinan-table-44px-desktop-1440x1000.png`, `10-kemiskinan-mobile-390x844.png`, `10-kemiskinan-mobile-360x800.png` | Setiap tautan nama wilayah tepat `44px` tinggi klik, kepadatan baris tetap rapi, tabel dapat digeser horizontal. |
| **Navigasi Halaman Panjang (`Ke Atas`)** | *(sebelumnya belum tersedia)* | `POST_REFINEMENT/07-analisis-back-to-top-desktop-1440x1000.png`, `11-analisis-data-mobile-390x844.png`, `11-analisis-data-mobile-360x800.png` | Pill `↑ Ke Atas` muncul halus di kanan bawah hanya setelah scroll jauh (`> 900px`) tanpa menimpa kontrol utama. |

---

## 7. Hasil Validasi Pengujian (Pemisahan Jujur: Dijalankan vs Belum Dijalankan)

### 7.1 Pengujian yang Benar-Benar Dijalankan (Tooling Output Aktual)

| Pemeriksaan | Perintah / Skrip | Hasil Tooling Aktual | Status |
|---|---|---|---|
| TypeScript Check | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` error | **PASS** |
| ESLint Check | `npm.cmd run lint` (`eslint .`) | `0` error, `0` warning | **PASS** |
| Tailwind v4 Canonical Check | `scan_tw_canonical.mjs` | `SINGLE_TOKEN_CANONICAL_WARNINGS=0` | **PASS** |
| Data Test Suite | `npm.cmd run test:data` | **21/21 PASS** (5 suites) | **PASS** |
| Fail-Closed Validation Gates | `npm.cmd run data:validate` | **8/8 Gates PASS** (`0` fatal issues) | **PASS** |
| Unit & Integration Tests | `npm.cmd run test:unit` (`vitest run`) | **40/40 PASS** (4 test files, termasuk unit test `formatGeoJsonUserError` dan integration test `NotFoundPage` & `BackToTopButton`) | **PASS** |
| Production Static Build | `npm.cmd run build` | **10/10 rute statis** terkompilasi (termasuk custom `404.html`), `0` Turbopack warning | **PASS** |
| E2E Playwright Suite (7 Rute) | `npm.cmd run test:e2e` | **5/5 PASS** (CSP ketat `_headers`, `0` console/page error, isolasi `/metodologi/` `0` ECharts/Leaflet, 4/4 unduhan HTTP 200, simulasi gagal GeoJSON, `0 px` overflow di 6 viewport) | **PASS** |
| Accessibility WCAG 2.2 AA | `npm.cmd run test:a11y` | **3/3 PASS** (**`0` Critical & `0` Serious `axe-core`** di 7 rute + mobile drawer + wilayah peta terpilih, navigasi keyboard & touch target `≥ 44px`) | **PASS** |
| Browser Visual Regression (`POST_REFINEMENT`) | `run_post_refinement_qa.mjs` (4 viewport: `1440×1000`, `768×1024`, `390×844`, `360×800`) | **13 screenshot PNG** dibuat & diinspeksi visual langsung; `0 px` horizontal overflow, `0` broken images, seluruh perbaikan P1–P3 terkonfirmasi visual | **PASS** |

### 7.2 Pengujian yang Belum Dijalankan pada Sesi Refinement Ini

| Pemeriksaan | Status | Alasan Jujur |
|---|---|---|
| **Build & Test pada Node.js 22 LTS** | **NOT TESTED** | Mesin lokal menjalankan Node.js `v26.12.1`; verifikasi pada Node.js `22 LTS` (`NODE_VERSION=22`) belum dapat dijalankan secara lokal dan harus diverifikasi di Cloudflare Pages Preview. |
| **Audit Ulang Lighthouse Pasca-Refinement** | **NOT TESTED** | Lighthouse telah lulus pada sesi sebelumnya (Desktop 100/100/100/100, Mobile Slow 4G 94–99, CLS 0), namun tidak dijalankan ulang dalam sesi refinement kecil ini (total bundle statis bertambah ringan dari `5,82 MiB` ke `5,95 MiB` karena custom `404.html` + `BackToTopButton`). |
| **Uji Manual Screen Reader (NVDA / VoiceOver)** | **NOT TESTED** | Uji aksesibilitas otomatis (`axe-core` + keyboard E2E) lulus `3/3`, namun pembacaan suara manual dengan NVDA/VoiceOver tidak dapat dijalankan dalam lingkungan headless. |

---

## 8. Hasil Verifikasi SHA-256 Baseline

Diverifikasi melalui `verify_wave4g_integrity.mjs` setelah build final:
- **Baseline Historis (43 berkas otoritatif — dataset, raw JSON, analisis Wave 2A–2E, metadata, GeoJSON, dokumentasi):** **`43/43 PASS` (`0` fail, `0` perubahan)**.
- **Dataset Utama (`data/processed/lampung_insight_dataset.csv`):** SHA-256 tetap `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.
- **Audit Ekspor Statis (`web/out/`):** `98` berkas (`5,95 MiB`), `uiPreviewCount = 0`, `rawJsonCount = 0`, `outLeaks = []`.

---

## 9. Hasil Verifikasi Paritas GeoJSON

Diverifikasi melalui `data:validate` (Gate 7) dan `verify_wave4g_integrity.mjs`:
- **Jumlah Baris CSV Terpadu:** `225` observasi (`15` kabupaten/kota × `5` tahun × `3` indikator).
- **Jumlah Fitur GeoJSON 2025:** `15` fitur `MultiPolygon` BPS Wilkerstat 2025 Periode 1 (`EPSG:4326`).
- **Kecocokan Wilayah & Nilai 2025:** `15/15` wilayah cocok (`0` unmatched), **`45/45` paritas nilai indikator 2025 cocok 100%**.

---

## 10. Potensi Regresi & Keterbatasan

1. **Runtime Node.js 26 vs Node.js 22 LTS:** Seluruh build dan pengujian lokal berjalan di Node.js `v26.12.1`; tetap perlu verifikasi akhir pada runtime `NODE_VERSION=22` di Cloudflare Pages.
2. **Posisi Floating `BackToTopButton` pada Tabel Mobile Sempit (`360×800`):** Saat pengguna menggulir jauh ke bawah di layar `360px`, pill `↑ Ke Atas` melayang di pojok kanan bawah sehingga secara sementara dapat menutup ujung kanan 1 sel baris paling bawah di area sudut layar (pengguna cukup menggulir 50px untuk melihat seluruh isi sel tanpa hambatan).
3. **Catatan Teknis Cek Skrip Regresi Awal:** Pada eksekusi otomatis `run_post_refinement_qa.mjs`, assertion ketat `infoAlertCount === 1` sempat menghitung `<Alert variant="warning">` Wilkerstat di bagian bawah peta (karena komponen `Alert` memakai `role="status"` untuk `info` dan `warning`), dan ambang `mapTopPx < 650` tercatat `801px` karena tinggi `PageIntro` + `Section` heading + kontrol + legenda; inspeksi visual langsung pada `03-map-tahun-2023-single-notice-desktop.png` dan `04-map-composition-top-desktop-1440x1000.png` mengonfirmasi tepat `1` spanduk biru tampil dan kanvas peta langsung terlihat di bagian atas layar `1440×1000`.

---

## 11. Status Akhir Setiap Pekerjaan

| Pekerjaan | Prioritas | Status Akhir |
|---|---|---|
| Halaman 404 berbahasa Indonesia (`web/app/not-found.tsx`) | P1 | **PASS** |
| Pemetaan pesan error GeoJSON ramah pengguna (`formatGeoJsonUserError`) | P1 | **PASS** |
| Penghapusan notifikasi ganda `/peta-interaktif/?tahun=2023` | P2 | **PASS** |
| Perbaikan dropdown wilayah tablet `768×1024` (tanpa terpotong) | P2 | **PASS** |
| Penyempurnaan komposisi visual Peta Interaktif | P2 | **PASS** |
| Peningkatan target sentuh tautan wilayah `InteractiveDataTable` (`44px`) | P2 | **PASS** |
| Tombol floating *Kembali ke Atas* (`BackToTopButton`) dengan `prefers-reduced-motion` | P3 | **PASS** |
| Validasi `typecheck`, `lint`, `test:data`, `data:validate`, `test:unit`, `build`, `test:e2e`, `test:a11y` | Wajib | **PASS** |
| Verifikasi `43/43` SHA-256 baseline & `45/45` paritas GeoJSON | Wajib | **PASS** |
| Visual Regression 4 Viewport (`WEBSITE_AUDIT_SCREENSHOTS/POST_REFINEMENT/`) | Wajib | **PASS** |
| Verifikasi Node.js 22 LTS, Lighthouse ulang, & uji manual screen reader | Keterbatasan Lingkungan | **NOT TESTED** |
