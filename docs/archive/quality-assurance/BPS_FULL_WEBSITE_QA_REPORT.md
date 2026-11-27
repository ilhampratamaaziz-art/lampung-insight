# Laporan Full Website QA, Live Testing & Safe Auto-Fix — Lampung Insight

**Dokumen:** `BPS_FULL_WEBSITE_QA_REPORT.md`  
**Proyek:** Lampung Insight (`C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`, frontend di `web/`)  
**Tanggal Pengujian:** 26 November 2026  
**Metode:** Pengujian browser nyata (*live* Chrome + Playwright + `@axe-core/playwright` + inspeksi visual 18 screenshot Desktop & Mobile) terhadap *development server* `npm.cmd run dev` di `http://localhost:3000` serta validasi regresi lengkap terhadap *static export* `web/out/` dan integritas SHA-256.  
**Status Akhir:** **`PASS`** *(seluruh rute, fitur interaktif, responsivitas 7 viewport, inspeksi visual, `0` console/hydration/network error, dan integritas `43/43` SHA-256 lulus; 2 temuan visual Kategori A berstatus **`FIXED`**; 1 item lingkungan Node 22 LTS **`BLOCKED`**; 3 item Kategori B **`NEEDS APPROVAL`**; 1 uji *screen reader* manual **`NOT TESTED`** — tanpa deployment).*

---

## 1. Executive Summary

Website **Lampung Insight** telah dijalankan secara langsung melalui `npm.cmd run dev` pada `http://localhost:3000` (port bebas, `0` konflik port, **`0` warning Turbopack root**) dan diaudit secara menyeluruh melalui browser Chrome nyata melintasi **8 rute App Router** (7 rute produksi publik + 1 rute *dev-only* `/ui-preview/` + 1 uji `404`), seluruh interaksi fungsional (navbar, 14 grafik ECharts, peta koroplet Leaflet 15 kabupaten/kota, tabel/sortir/filter, 4 unduhan publik, simulasi gagal jaringan), **7 ukuran viewport responsif** (`1920×1080` s.d. `360×800`), inspeksi visual **18 tangkapan layar penuh**, audit aksesibilitas & keamanan, serta verifikasi integritas data SHA-256.

- **Kondisi Fungsional & Teknis:** Seluruh `8/8` rute mengembalikan `HTTP 200`, `0` console error, `0` console warning, `0` page error, `0` React hydration error, `0` broken image, `0` failed network request, `0` horizontal overflow pada seluruh `51/51` kombinasi viewport × rute, `0` pelanggaran `axe-core` WCAG 2.2 AA lintas semua tingkat keparahan (`0` Critical, `0` Serious, `0` Moderate, `0` Minor).
- **Safe Auto-Fix (Kategori A — `2` Perbaikan Visual Ringan):** Inspeksi visual screenshot mobile `390×844` menemukan 2 isu minor tata letak/keterbacaan: (1) lencana `Gate 6` pada `/metodologi/` terpecah menjadi 2 baris vertikal, dan (2) dua tabel lebar pada `/analisis-data/` belum memiliki petunjuk gulir horizontal mobile (`md:hidden`) sebagaimana halaman indikator dan peta. Keduanya diperbaiki secara aman tanpa menyentuh komponen bersama, data, grafik, maupun peta, lalu diverifikasi ulang secara visual dan terotomasi (`FIXED`).
- **Integritas Penelitian & Data:** `43/43` baseline historis SHA-256 utuh (`100%`), `225` observasi CSV, `15` kabupaten/kota, `45/45` paritas GeoJSON 2025, `0` perubahan pada dataset/EDA/GeoJSON/DAL Wave 4C/grafik Wave 4E, dan `0` kebocoran data sensitif/mentah di `web/out/`.

---

## 2. Environment & Versi Runtime

| Komponen Lingkungan | Versi / Nilai Aktual | Status |
|---|---|---|
| **Sistem Operasi** | Windows (PowerShell) | Aktif |
| **Node.js Lokal** | `v26.12.1` (`C:\Program Files\nodejs\node.exe`) | Aktif lokal |
| **Node.js 22 LTS Lokal** | Tidak terpasang (`nvm`/`fnm`/`volta` absen; `.nvmrc = 22` siap untuk Cloudflare Pages) | **BLOCKED** |
| **Package Manager** | `npm.cmd 11.20.0` | Aktif |
| **Framework & UI** | Next.js `16.4.6` (App Router, Turbopack, `output: "export"`), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5` | Aktif |
| **Visualisasi & GIS** | Apache ECharts `6.1.0`, Leaflet `1.9.4` (`0` external tiles) | Aktif |
| **Browser & QA Runner** | Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`), Playwright `1.65.1`, `@axe-core/playwright` `4.14.1`, Vitest `5.1.2` | Aktif |

---

## 3. Status Development Server (`npm.cmd run dev`)

- **Pemeriksaan Pre-Flight Port 3000:** `Get-NetTCPConnection -LocalPort 3000` mengonfirmasi **Port 3000 bebas** (tidak ada proses lama maupun konflik port).
- **Startup Log Aktual (`npm.cmd run dev` di `lampung-insight\web`):**
  ```text
  > lampung-insight-web@0.1.0 dev
  > next dev

  ▲ Next.js 16.4.6 (Turbopack)
  - Local:         http://localhost:3000
  - Network:       http://192.168.56.1:3000
  ✓ Ready in 1395ms
  ✓ Running next.config.ts took 141ms
  ```
- **Warning Turbopack Root (`C:\Users\ADVAN`):** **Tidak muncul (`0` warning)** baik sebelum maupun sesudah perbaikan Kategori A.
- **Status Development Server:** **`PASS`** (diuji ulang kembali pada Phase 9 pasca perbaikan — `devReady: true`, `hasTurbopackWarning: false`, `consoleErrors: []`).

---

## 4. Daftar Seluruh Route & Hasil Pengujian (Phase 3)

Ditemukan **8 rute aktif** pada App Router `web/app/` (7 rute produksi + 1 rute *dev-only* `page.dev.tsx`) ditambah 1 rute uji 404:

| Route | Tipe | HTTP | `lang` | `<h1>` | Grafik / Peta | Overflow `1440` | Console Err / Warn | Page / Hydr Err | Failed Req / Broken Img | Status |
|---|---|---:|---|---:|---|---:|---:|---:|---:|---|
| `/` | Produksi | `200` | `id` | `1` | `0/0` | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/kemiskinan/` | Produksi | `200` | `id` | `1` | `3/3` ECharts | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/pendidikan/` | Produksi | `200` | `id` | `1` | `3/3` ECharts | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/kesehatan/` | Produksi | `200` | `id` | `1` | `3/3` ECharts | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/peta-interaktif/` | Produksi | `200` | `id` | `1` | `15/15` poligon (`0` tile) | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/analisis-data/` | Produksi | `200` | `id` | `1` | `5/5` ECharts | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/metodologi/` | Produksi | `200` | `id` | `1` | `0/0` (terisolasi) | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/ui-preview/` | *Dev-only* (`page.dev.tsx`) | `200` | `id` | `1` | Showcase UI | `0 px` | `0 / 0` | `0 / false` | `0 / 0` | **PASS** |
| `/rute-tidak-ada-404/` | Uji `404` | `404` | `id` | — | Halaman 404 Next.js | — | — | — | — | **PASS** *(catatan B-01)* |

- **Audit Tautan Internal & Anchor:** `11/11` tautan internal unik + `#hash` tervalidasi HTTP `200` dan target ID ditemukan (`0` broken link).
- **Audit Tautan Eksternal:** `54/54` tautan `https://` memiliki `target="_blank"` dan `rel` mengandung `noopener` (`0` celah).

---

## 5. Daftar Fitur & Hasil Functional Testing (Phase 4)

| # | Fitur yang Diuji Nyata di Browser | Skenario Interaksi yang Dijalankan | Hasil Aktual | Status |
|---:|---|---|---|---|
| 1 | **Navbar & Navigasi Client-Side** | Klik 7 tautan utama (`Kemiskinan`, `Pendidikan`, `Kesehatan`, `Peta Interaktif`, `Analisis Data`, `Metodologi`, `Beranda`) | URL berubah sesuai rute, `aria-current="page"` aktif pada 7/7 rute, `0` error | **PASS** |
| 2 | **Grafik ECharts & Filter Indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`)** | Render `9` grafik (3/halaman), hover pada kanvas (`1147×340 px`), ganti tahun `<select>` ke `2021`, buka `<details>` tabel aksesibel | Tahun berubah ke `2021`, `<details>` terbuka menampilkan tabel data tervalidasi (`5` baris tren), hover bebas error | **PASS** |
| 3 | **Peta Koroplet Leaflet (`/peta-interaktif/`)** | Klik langsung poligon `1806` (Lampung Utara), ganti indikator (`Kemiskinan` → `RLS` → `UHH`), filter legenda Fisher–Jenks `K5`, tombol cepat `Metro`, tab `Tabel 15 Wilayah`, sortir `Nama`/`Nilai`/`Peringkat`, klik baris tabel kembali ke `Detail Wilayah`, kontrol zoom (`+`/`−`/`100%`), tombol `Escape`, tahun `2024` (`aria-disabled`), fallback URL tidak valid (`?wilayah=9999&indikator=bad`), simulasi gagal jaringan GeoJSON (`route.abort`) | Klik poligon memilih `BPS 1806` (`15,78%`); warna poligon Metro berubah nyata di 3 indikator (`#E3EFF8` → `#0A472F` → `#683D05`); filter `K5` `aria-pressed="true"`; Metro UHH `75,86 Tahun` sinkron; sortir `Nama` baris #1 = `Bandar Lampung`; klik baris sinkron ke Detail; `Escape` mereset; `2024` memunculkan info *"tahun 2025 saja"*; URL tidak valid tampilkan peringatan + `15` poligon; `route.abort` tampilkan `MapErrorState` (`Muat Ulang Peta`) sambil mempertahankan tabel fallback utuh | **PASS** |
| 4 | **Analisis Data & Uji Sensitivitas (`/analisis-data/`)** | Render `5/5` grafik ECharts (Gap Dumbbell, 3 Scatter tanpa garis regresi, IQR Sensitivity Dumbbell), klik toggle `Spearman (ρ)`, buka `<details>` tabel aksesibel | `aria-pressed="true"` pada `Spearman`, `5/5` grafik & `5` tabel `<details>` bekerja penuh | **PASS** |
| 5 | **Unduhan Publik (4 Berkas)** | HTTP GET nyata terhadap seluruh 4 berkas di `public/data/` & `public/geojson/` | `lampung_insight_dataset.csv` (`200`, `27.930 B`), `metadata-public.json` (`200`, `12.495 B`), `sumber-dan-metodologi.md` (`200`, `3.236 B`), `lampung_indicators_2025.geojson` (`200`, `1.692.979 B`) | **PASS** |
| 6 | **Responsive Mobile Navigation Drawer** | Uji tombol `Menu` (`92×44 px`), buka dialog navigasi, audit `axe-core` saat terbuka, tutup dengan `Escape` pada `390×844` dan `360×800` | Dialog terbuka & tertutup bersih di kedua ukuran, `0` pelanggaran `axe-core` Critical/Serious | **PASS** |
| 7 | **Navigasi Keyboard & Visibilitas Fokus** | `Tab` #1 & #2 di Beranda, periksa computed style `outline` | Fokus #1: `Skip Link` (`#konten-utama`, `2px solid` + bayangan); Fokus #2: brand link (`/`, `2px solid`) | **PASS** |

---

## 6. Hasil Responsive Testing (Phase 5 — 7 Viewport Resmi)

Total **`51` render penuh** diuji (`7` rute publik × `7` viewport = `49`, ditambah `/ui-preview/` pada `1440×900` & `390×844`):

| Viewport | Kategori | Rute Diuji | Horizontal Overflow (`>1 px`) | Navbar Overlap | Grafik Keluar Container | Peta Terender Benar | Tombol `<36 px` | Status |
|---|---|---:|---:|---:|---:|---|---:|---|
| `1920 × 1080` | Desktop Besar | `7` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `1440 × 900` | Desktop Standar | `8` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `1366 × 768` | Laptop Umum | `7` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `1024 × 768` | Tablet Landscape | `7` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `768 × 1024` | Tablet Portrait | `7` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `390 × 844` | Mobile Standar | `8` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |
| `360 × 800` | Mobile Kecil | `7` | `0` | `0` | `0` | Ya (`15` poligon) | `0` | **PASS** |

---

## 7. Hasil Visual QA & Bukti Screenshot

Sebanyak **18 tangkapan layar penuh (*full-page screenshots*)** diambil langsung dari Chrome nyata dan **diinspeksi secara visual** (16 tangkapan layar awal Desktop `1440×900` & Mobile `390×844`/`360×800`, ditambah 2 tangkapan layar verifikasi pasca-perbaikan Kategori A):

- **Lokasi Arsip Screenshot Bukti QA:** `C:\Users\ADVAN\.gemini\antigravity\brain\a77dadd3-f470-424d-8c44-e33c08d5315b\scratch\qa_screenshots\`
  - Desktop `1440×900`: `home-desktop-1440.png`, `kemiskinan-desktop-1440.png`, `pendidikan-desktop-1440.png`, `kesehatan-desktop-1440.png`, `peta-interaktif-desktop-1440.png`, `analisis-data-desktop-1440.png`, `metodologi-desktop-1440.png`, `ui-preview-desktop-1440.png`.
  - Mobile `390×844` & `360×800`: `home-mobile-390.png`, `kemiskinan-mobile-390.png`, `pendidikan-mobile-390.png`, `kesehatan-mobile-390.png`, `peta-interaktif-mobile-390.png`, `peta-interaktif-mobile-360.png`, `analisis-data-mobile-390.png`, `metodologi-mobile-390.png`.
  - Verifikasi Pasca-Fix Mobile `390×844`: `metodologi-mobile-390-after-fix.png`, `analisis-data-mobile-390-after-fix.png`.

**Hasil Inspeksi Visual:**
1. **Desktop (`1440×900`):** Tipografi editorial, hierarki kartu KPI, 14 grafik ECharts (garis tren, batang horizontal, *Cleveland Dot Plot* UHH, dumbbell gap & sensitivitas IQR, 3 *scatter plot* tanpa garis regresi), peta koroplet Leaflet 15 kabupaten/kota dengan latar laut editorial `#EAF2F8` + kompas utara + bar skala + kontrol zoom + legenda 5 kelas, serta footer non-afiliasi BPS tampil bersih, proporsional, dan bebas tumpang tindih.
2. **Mobile (`390×844` & `360×800`):** Seluruh kartu, kontrol peta, dan grafik tersusun vertikal tanpa kepotong. Inspeksi visual menemukan 2 isu ringan pada screenshot awal (`Gate 6` terpecah 2 baris di `/metodologi/` dan ketiadaan petunjuk gulir horizontal di atas 2 tabel lebar `/analisis-data/`); keduanya telah diperbaiki dan dikonfirmasi bersih pada 2 screenshot `*-after-fix.png`. *(Catatan: ikon lingkaran hitam `"N"` kecil di kiri bawah screenshot adalah indikator dev bawaan Next.js `next dev` dan tidak ada pada static export produksi `web/out/`.)*

---

## 8. Daftar Console Errors & Network Failures

| Kategori | Jumlah pada `next dev` (`8` Rute) | Jumlah pada `web/out/` E2E (`7` Rute + `_headers`) | Status |
|---|---:|---:|---|
| Browser Console Errors | `0` | `0` | **PASS** |
| Browser Console Warnings | `0` | `0` | **PASS** |
| Uncaught Page / JS Exceptions | `0` | `0` | **PASS** |
| React Hydration Mismatches | `0` | `0` | **PASS** |
| Failed Network Requests (`>=400` / aborted tak terduga) | `0` | `0` | **PASS** |
| External Third-Party Requests | `0` | `0` | **PASS** |

---

## 9. Hasil Accessibility & Security (Phase 7)

### 9.1 Aksesibilitas
- **Audit Otomatis `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`):** **`0` pelanggaran total** (`0` Critical, `0` Serious, `0` Moderate, `0` Minor) di seluruh 8 rute `next dev` maupun seluruh `3/3` suite `npm.cmd run test:a11y` pada `web/out/` (termasuk Mobile Drawer terbuka & Wilayah Peta Terpilih).
- **Struktur Semantik & Keyboard:** `0` lompatan level heading (*skipped headings*), `0` gambar tanpa atribut `alt`, landmark lengkap (`header`, `nav`, `main`, `footer`), fokus keyboard `2px solid` terlihat jelas, target sentuh `≥ 44×44 px`, `prefers-reduced-motion` aktif, dan `0` data *hover-only*.
- **Batasan Kejujuran WCAG:** Pengujian pembaca layar manual (*screen reader* NVDA / VoiceOver) berstatus **`NOT TESTED`**; karena itu laporan ini **tidak mengklaim** sertifikasi WCAG 2.2 AA penuh semata dari audit otomatis `axe-core`.

### 9.2 Keamanan
- **Development Server vs Production Headers:** `next dev` lokal tidak membaca berkas Cloudflare Pages `_headers` (perilaku normal Next.js `output: "export"`). Seluruh 6 header keamanan (`Strict-Transport-Security`, `Content-Security-Policy` tanpa `'unsafe-eval'` & tanpa domain eksternal, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) dan aturan `Cache-Control` telah diverifikasi aktif dan lulus `0` error CSP melalui `npm.cmd run test:e2e` pada `web/out/` (`serve-static-out.mjs --with-headers`).
- **Audit Kebocoran `web/out/`:** `96` berkas (`5.818.222 B` / `5,55 MiB`), **`0` `data/raw/`**, **`0` `ui-preview`**, **`0` `BPS_API_KEY`/`.env`**, **`0` path lokal Windows**, **`0` skrip analitik pengunjung v1**.

---

## 10. Hasil Data Integrity & SHA-256 (Phase 6)

| Pemeriksaan Integritas Data | Hasil Aktual | Status |
|---|---|---|
| **Dataset Utama (`data/processed/lampung_insight_dataset.csv`)** | `225` observasi (`15` kab/kota × `5` tahun × `3` indikator), SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **PASS** |
| **43 Historical SHA-256 Baselines** | **`43/43` cocok 100%** (`0` berubah, `0` hilang) | **PASS** |
| **Paritas GeoJSON 2025 vs CSV** | `15/15` fitur `MultiPolygon` Wilkerstat 2025 Periode 1 *lossless*, **`45/45` kecocokan nilai 2025** | **PASS** |
| **Verifikasi Angka Live DOM vs `annual_summary.csv` & Wave 2D** | Beranda: `9,55%` (`9,546000`), `8,54 Tahun` (`8,543333`), `74,62 Tahun` (`74,617333`); Kemiskinan: `15,78%` (Lampung Utara), `5,92%` (Mesuji), *Seri Maret*; Pendidikan: `11,19 Tahun` (Metro), `7,30 Tahun` (Mesuji), *Metode Baru*; Kesehatan: `75,86 Tahun` (Metro), `74,16 Tahun` (Mesuji), *LF SP2020*; Analisis Data: `−0,222` → `+0,427` (sensitivitas IQR, `225` obs utuh) | **PASS** |
| **Berkas Grafik Wave 4E (`web/lib/charts/*`, `web/components/charts/*`)** | **`0` perubahan** | **PASS** |

---

## 11. Semua Masalah yang Ditemukan

| ID | Kategori | Lokasi | Deskripsi Masalah | Status |
|---|---|---|---|---|
| **QA-A01** | **Kategori A (Aman Otomatis)** | `web/app/metodologi/page.tsx:272` | Pada viewport mobile `390×844` (terlihat di screenshot `metodologi-mobile-390.png`), lencana `Gate 6` terpecah ke 2 baris (`Gate` / `6`) di samping judul `"Integritas Metadata & Provenance"` karena belum memakai `shrink-0 whitespace-nowrap`. | **FIXED** |
| **QA-A02** | **Kategori A (Aman Otomatis)** | `web/app/analisis-data/page.tsx:251 & 339` | Pada viewport mobile `390×844`, dua tabel lebar (`min-w-[50rem]` & `min-w-[44rem]`) tidak menampilkan petunjuk gulir horizontal (`md:hidden`) sebagaimana halaman indikator & peta. | **FIXED** |
| **QA-B01** | **Kategori B (Butuh Persetujuan)** | `web/app/not-found.tsx` *(belum ada)* | Rute tak dikenal (`/rute-tidak-ada-404/`) mengembalikan HTTP `404` valid, tetapi konten 404 masih memakai templat default Next.js berbahasa Inggris. | **NEEDS APPROVAL** |
| **QA-B02** | **Kategori B (Butuh Persetujuan)** | `web/config/site.config.ts:14-15` | Masih terdapat 1 placeholder kontak netral (*"Saluran kontak pengelola resmi akan dicantumkan sebelum peluncuran publik."*) sebelum peluncuran produksi. | **NEEDS APPROVAL** |
| **QA-B03** | **Kategori B (Butuh Persetujuan)** | `web/lib/seo.ts` & `web/public/` | `NEXT_PUBLIC_SITE_URL`, `canonical`, `og:image`, `robots.txt`, dan `sitemap.xml` belum dipasang karena menunggu penetapan domain produksi resmi. | **NEEDS APPROVAL** |
| **QA-E01** | **Lingkungan Lokal** | Runtime lokal Windows | Node.js 22 LTS belum terpasang di mesin lokal (hanya Node `v26.12.1`); verifikasi Node 22 LTS harus dijalankan di Cloudflare Pages Preview (`NODE_VERSION=22`). | **BLOCKED** |
| **QA-M01** | **Uji Manual A11y** | Pembaca layar | Uji manual dengan NVDA / VoiceOver belum dijalankan di lingkungan headless ini. | **NOT TESTED** |

---

## 12. Semua Perbaikan yang Dilakukan (Kategori A Saja)

| ID | Berkas yang Diubah | Perubahan Eksak | Bukti Verifikasi Pasca-Perbaikan |
|---|---|---|---|
| **QA-A01** | `web/app/metodologi/page.tsx` (baris 272) | Menambahkan `className="shrink-0 whitespace-nowrap"` pada `<Badge variant="primary">` daftar 8 gerbang validasi. | Seluruh `8/8` lencana (`Gate 1`–`Gate 8`) terukur seragam **`23 px`** (`allGateBadgesSingleLine: true`) pada `390×844` dan dikonfirmasi visual di `metodologi-mobile-390-after-fix.png`. |
| **QA-A02** | `web/app/analisis-data/page.tsx` (baris 251 & 339) | Menambahkan 2 petunjuk `<p className="... md:hidden">Geser tabel ke samping untuk melihat seluruh kolom ...</p>` di atas tabel korelasi & tabel uji sensitivitas. | Terlihat pada mobile `390×844` (`visibleOnMobile390: true`), tersembunyi pada desktop `1440×900` (`hiddenOnDesktop1440: true`), dan dikonfirmasi visual di `analisis-data-mobile-390-after-fix.png`. |

*(Tidak ada perubahan pada Kategori B maupun Kategori C; `0` file dihapus; `0` refactor besar.)*

---

## 13. Masalah yang Belum Terselesaikan

1. **`QA-E01` (`BLOCKED`):** Verifikasi build nyata pada **Node.js 22 LTS** menunggu persetujuan Preview Deployment Cloudflare Pages (`NODE_VERSION=22`) atau instalasi Node 22 lokal.
2. **`QA-B01`, `QA-B02`, `QA-B03` (`NEEDS APPROVAL`):** Pembuatan halaman 404 Bahasa Indonesia (`web/app/not-found.tsx`), pengisian kontak resmi pengelola di `web/config/site.config.ts`, serta konfigurasi domain/SEO (`NEXT_PUBLIC_SITE_URL`, `canonical`, `robots.txt`, `sitemap.xml`, `og:image`) ditahan sampai mendapat persetujuan pemilik proyek.
3. **`QA-M01` (`NOT TESTED`):** Uji navigasi pembaca layar manual (NVDA/VoiceOver) disarankan sebelum klaim kepatuhan WCAG 2.2 AA formal.

---

## 14. Regression Test Results (Phase 9 — Perbandingan Sebelum vs Sesudah)

| Suite Pengujian | Sebelum Perbaikan Kategori A | Sesudah Perbaikan Kategori A | Status |
|---|---|---|---|
| `npm.cmd run typecheck` (`tsc --noEmit`) | `EXIT=0` (`0` error) | `EXIT=0` (`0` error) | **PASS** |
| `npm.cmd run lint` (`eslint .`) | `EXIT=0` (`0` error) | `EXIT=0` (`0` error) | **PASS** |
| `npm.cmd run test:data` (`21` data tests) | `21/21` PASS | **`21/21` PASS** (`2.226,86 ms`) | **PASS** |
| `npm.cmd run data:validate` (`8` gates) | `8/8` Gates PASS | **`8/8` Gates PASS** (`0` fatal issues) | **PASS** |
| `npm.cmd run test:unit` (Vitest) | `34/34` PASS | **`34/34` PASS** (`4` files, `7,90 s`) | **PASS** |
| `npm.cmd run build` (Static Export `web/out/`) | `EXIT=0`, `0` Turbopack warning | **`EXIT=0`**, `10/10` rute statis, `5,6 s`, **`0` Turbopack warning** | **PASS** |
| `npm.cmd run test:e2e` (Playwright + `_headers`) | `5/5` PASS | **`5/5` PASS** (`56,0 s`) | **PASS** |
| `npm.cmd run test:a11y` (WCAG 2.2 AA `axe-core`) | `3/3` PASS | **`3/3` PASS** (`42,0 s`, `0` Critical/Serious) | **PASS** |
| Live `npm.cmd run dev` (`http://localhost:3000`) | `Ready`, `0` Turbopack warning, `0` error | **`Ready`**, **`0` Turbopack warning**, **`0` console error**, 2 fix Kategori A terverifikasi | **PASS** |
| Integritas SHA-256 & `web/out/` Audit | `43/43` baselines, `45/45` GeoJSON parity, `0` leaks | **`43/43` baselines**, **`45/45` GeoJSON parity**, **`0` leaks** (`96` berkas, `5,55 MiB`) | **PASS** |

---

## 15. Final Status

**FINAL STATUS: `PASS`** *(Website Lampung Insight berfungsi penuh, stabil, bersih dari galat konsol/hidrasi/overflow, seluruh data penelitian & SHA-256 100% utuh, 2 penyempurnaan visual Kategori A telah **`FIXED`** dan lolos regresi penuh; siap dijalankan lokal dan siap melangkah ke keputusan Gate 4 Preview Deployment setelah item `NEEDS APPROVAL` dan `BLOCKED` Node 22 LTS ditindaklanjuti — **belum dilakukan deployment**).*
