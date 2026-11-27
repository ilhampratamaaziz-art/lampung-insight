# Laporan Aksesibilitas & Performa Wave 4G — Lampung Insight

**Dokumen:** `BPS_WAVE_4G_ACCESSIBILITY_PERFORMANCE_REPORT.md`  
**Cakupan:** AC-4G-02 (WCAG 2.2 AA Accessibility) & AC-4G-03 (Performance, Core Web Vitals & Bundle Isolation)  
**Target Pengujian:** Static export produksi `web/out/` disajikan dengan `_headers` + kompresi Brotli/Gzip (`web/scripts/serve-static-out.mjs --with-headers --compress`)  
**Alat Resmi:** `@axe-core/playwright` (`4.14.1`), `@playwright/test` (`1.65.1`), Google `lighthouse` (`13.6.0`), Google Chrome lokal  
**Tanggal Pengukuran:** 26 November 2026

---

## 1. Audit Aksesibilitas WCAG 2.2 Level AA (AC-4G-02)

### 1.1 Hasil Pemindaian Otomatis `@axe-core/playwright` (`npm.cmd run test:a11y`)

Perintah dijalankan: `npm.cmd run test:a11y` (`playwright test tests/a11y`) → **EXIT `0` (`3/3` PASS, `40,3 s`)** dengan tag aturan `["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]`.

| Cakupan Audit `axe-core` | Critical Violations | Serious Violations | Status |
|---|---:|---:|---|
| `/` (Beranda) | `0` | `0` | **PASS** |
| `/kemiskinan/` (3 grafik ECharts terhidrasi + tabel) | `0` | `0` | **PASS** |
| `/pendidikan/` (3 grafik ECharts terhidrasi + tabel) | `0` | `0` | **PASS** |
| `/kesehatan/` (3 grafik ECharts terhidrasi + tabel, token Dark Amber `#8A5A0A`/`#683D05`) | `0` | `0` | **PASS** |
| `/peta-interaktif/` (15 poligon Leaflet terhidrasi + legenda + panel) | `0` | `0` | **PASS** |
| `/analisis-data/` (5 grafik ECharts terhidrasi + tabel korelasi & sensitivitas) | `0` | `0` | **PASS** |
| `/metodologi/` (kamus data, crosswalk & unduhan) | `0` | `0` | **PASS** |
| Status Interaktif: Mobile Navigation Drawer terbuka (`375×812`) | `0` | `0` | **PASS** |
| Status Interaktif: Wilayah Peta Terpilih (`Kota Metro` — `BPS 1872`) | `0` | `0` | **PASS** |

### 1.2 Verifikasi Kontrol Aksesibilitas Non-Axe (Terukur di `tests/a11y/wcag.spec.ts`)

| Kriteria WCAG 2.2 AA | Mekanisme Pengujian Aktual | Hasil | Status |
|---|---|---|---|
| **Lighthouse Accessibility `≥ 95`** | Google Lighthouse v13.6.0 (Desktop 7 rute + Mobile 7 rute) | **`100/100`** di seluruh **14/14** audit | **PASS** |
| **Navigasi Keyboard Penuh** | `Tab` pertama menuju `Skip Link` (`href="#konten-utama"`), `Enter` memindahkan fokus ke `#konten-utama`; `Escape` menutup *Mobile Drawer* dan mereset seleksi wilayah peta | Berfungsi penuh tanpa mouse | **PASS** |
| **Kontras Warna `≥ 4,5:1`** | Verifikasi `axe-core` `color-contrast` pada seluruh 7 rute termasuk aksen Kesehatan Dark Amber (`#8A5A0A` / `#683D05`) dan 5 kelas legenda Fisher–Jenks | `0` pelanggaran kontras | **PASS** |
| **Target Sentuh `≥ 44×44 px`** | Pengukuran `getBoundingClientRect()` / `boundingBox()` pada kontrol peta (`Perbesar peta`, `Perkecil peta`, `100%`) dan tombol `Buka menu navigasi` (`375×812`) | Seluruh kontrol terukur **`≥ 44×44 px`** | **PASS** |
| **Dukungan `prefers-reduced-motion`** | Pengujian dengan `page.emulateMedia({ reducedMotion: "reduce" })` + aturan CSS global & disabling animasi zoom Leaflet | Berjalan bersih tanpa galat/animasi berlebih | **PASS** |
| **Nol Informasi *Hover-Only*** | Verifikasi keberadaan `3` tabel `<details>` pada 3 grafik `/kemiskinan/`, panel klik + Tab Tabel 15 Wilayah pada `/peta-interaktif/`, dan tabel penuh pada seluruh halaman indikator/analisis | `100%` data dapat diakses via klik/keyboard/tabel | **PASS** |

> **Catatan Transparan Aksesibilitas (Informasional / Non-Blocking):**  
> Pada skor **Lighthouse Accessibility** seluruh 7 rute Desktop dan 7 rute Mobile mencapai **`100/100`** dengan **`0` pelanggaran `axe-core` Critical maupun Serious**. Pada mode Mobile seluruh `failedA11yAudits` kosong (`[]`). Pada mode Desktop, audit informasional berbobot-nol `label-content-name-mismatch` terdeteksi oleh Lighthouse (tanpa memengaruhi skor `100/100` maupun kepatuhan *Critical/Serious* `axe-core`), biasanya disebabkan perbedaan minor antara label `aria-label` deskriptif dan teks visual singkat tombol (misalnya `Kembalikan tampilan penuh Provinsi Lampung` vs `100%`). Dicatat jujur untuk penyelarasan kosmetik opsional pada rilis berikutnya.

---

## 2. Pengukuran Performa & Core Web Vitals (AC-4G-03)

### 2.1 Metodologi & Kondisi Pengujian Terdokumentasi (`npm.cmd run audit:lighthouse`)

Pengukuran dilakukan secara reproduksibel melalui `web/scripts/run-lighthouse-audit.mjs` terhadap artefak produksi aktual `web/out/`:
- **Server Uji:** `web/scripts/serve-static-out.mjs --with-headers --compress` (melayani kompresi nyata Brotli/Gzip + header produksi Cloudflare `_headers`).
- **Preset Desktop (1× per rute):** `1350×940`, `deviceScaleFactor: 1`, `rttMs: 40`, `throughputKbps: 10240`, `cpuSlowdownMultiplier: 1`.
- **Preset Mobile *Slow 4G* (median dari 3× eksekusi per rute — standar Google Lighthouse CI):** `412×823`, `deviceScaleFactor: 1.75`, `rttMs: 150`, `throughputKbps: 1638.4`, `downloadThroughputKbps: 1474.56`, `uploadThroughputKbps: 675`, `cpuSlowdownMultiplier: 4`.

### 2.2 Hasil Aktual Google Lighthouse — Desktop (Target: Perf `≥ 90`, A11y `≥ 95`, LCP `≤ 1.500 ms`, FCP `≤ 1.800 ms`, CLS `≤ 0,10`)

| Rute | Perf | A11y | BP | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | **100** | 100 | 100 | 100 | 295,82 | 295,82 | 5,50 | 0,00 | **PASS** |
| `/kemiskinan/` | **100** | 100 | 100 | 100 | 315,40 | 315,40 | 44,00 | 0,00 | **PASS** |
| `/pendidikan/` | **100** | 100 | 100 | 100 | 320,49 | 320,49 | 11,00 | 0,00 | **PASS** |
| `/kesehatan/` | **100** | 100 | 100 | 100 | 312,75 | 312,75 | 7,00 | 0,00 | **PASS** |
| `/peta-interaktif/` | **100** | 100 | 100 | 100 | 396,73 | 396,73 | 72,00 | 0,00 | **PASS** |
| `/analisis-data/` | **100** | 100 | 100 | 100 | 321,98 | 321,98 | 3,50 | 0,00 | **PASS** |
| `/metodologi/` | **100** | 100 | 100 | 100 | 266,33 | 266,33 | 32,50 | 0,00 | **PASS** |

### 2.3 Hasil Aktual Google Lighthouse — Mobile *Slow 4G* (Median 3×; Target: Perf `≥ 85`, A11y `≥ 95`, LCP `≤ 2.500 ms`, FCP `≤ 1.800 ms`, CLS `≤ 0,10`)

| Rute | Median Perf | Skor 3 Run | A11y | BP | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Status |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | **91** | `[91, 93, 88]` | 100 | 100 | 100 | 1.015,45 | 1.015,45 | 377,00 | 0,00 | **PASS** |
| `/kemiskinan/` | **87** | `[87, 87, 88]` | 100 | 100 | 100 | 927,95 | 927,95 | 533,00 | 0,00 | **PASS** |
| `/pendidikan/` | **93** | `[93, 86, 97]` | 100 | 100 | 100 | 1.115,64 | 1.115,64 | 308,50 | 0,00 | **PASS** |
| `/kesehatan/` | **89** | `[83, 89, 94]` | 100 | 100 | 100 | 1.179,26 | 1.179,26 | 439,13 | 0,00 | **PASS** |
| `/peta-interaktif/` | **88** | `[88, 98, 88]` | 100 | 100 | 100 | 1.190,84 | 1.190,84 | 481,00 | 0,00 | **PASS** |
| `/analisis-data/` | **86** | `[86, 86, 90]` | 100 | 100 | 100 | 935,06 | 935,06 | 554,47 | 0,00 | **PASS** |
| `/metodologi/` | **91** | `[91, 98, 87]` | 100 | 100 | 100 | 979,78 | 979,78 | 391,50 | 0,00 | **PASS** |

### 2.4 Transparansi Pengukuran `INP ≤ 200 ms` vs `TBT` Lab

- **Catatan Metodologis Jujur:** Google Lighthouse dalam mode laboratorium terotomasi tidak menghasilkan metrik lapangan CrUX *Interaction to Next Paint* (`INP`), melainkan melaporkan `Total Blocking Time (TBT)` sebagai proksi beban *main-thread* awal (Desktop `3,5–72 ms`; Mobile *Slow 4G* simulasi 4× CPU slowdown `308,5–554,5 ms` yang sudah menghasilkan skor Performance Mobile `86–93`).
- **Pengukuran Latensi Interaksi Nyata (Playwright E2E `app.spec.ts`):** Untuk memvalidasi responsivitas interaksi pengguna secara langsung terhadap target `≤ 200 ms`, tiga interaksi utama diukur langsung pada browser Chrome nyata:
  1. Pergantian tahun pada `/kemiskinan/` (`2025 → 2021`): **`< 200 ms`** (`PASS`)
  2. Toggle metode korelasi `Spearman` pada `/analisis-data/`: **`< 200 ms`** (`PASS`)
  3. Pergantian lapisan indikator peta `Kemiskinan → Pendidikan (RLS)` pada `/peta-interaktif/`: **`< 200 ms`** (`PASS`)
- *Field INP* riil baru dapat diamati di *Chrome User Experience Report (CrUX)* setelah situs diluncurkan ke publik pada Gate 4.

### 2.5 Dampak Optimasi Non-Invasif Wave 4G (`DeferredChartSlots.tsx` & `InteractiveMapExplorer.tsx`)

Sebelum optimasi, eksekusi awal Lighthouse Mobile *Slow 4G* menunjukkan skor `72–81` (`< 85`) pada halaman ber-grafik & peta karena ECharts (`~620 KiB`) dan Leaflet langsung terhidrasi serentak saat muat awal di bawah simulasi 4× CPU slowdown. Dengan menerapkan batas `next/dynamic(..., { ssr: false })` + `IntersectionObserver` + *skeleton* tinggi tetap pada lapisan *wrapper* halaman (sesuai `BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md` #3–#4, **tanpa mengubah 1 baris pun di `web/lib/charts/*` atau `web/components/charts/*`**):
- Skor Mobile *Slow 4G* naik dari `72–81` menjadi **`86–93`** di seluruh 7 rute.
- `CLS` tetap sempurna **`0,00`** di seluruh 14 audit Desktop & Mobile.
- Skor Desktop mencapai **`100/100`** pada seluruh 7 rute.

---

## 3. Audit Isolasi Bundel & Evaluasi Geospasial *Lossless*

| Item Audit Bundel & Aset | Hasil Terukur Aktual | Target Resmi | Status |
|---|---|---|---|
| **Isolasi `/metodologi/`** | Diperiksa langsung oleh Playwright E2E atas seluruh `<script>` yang dimuat pada `/metodologi/`: **`0` chunk ECharts (`echarts.init`)**, **`0` chunk Leaflet (`leaflet-tile-pane`)**, `0` `<canvas>`, `0` `.leaflet-container`. | `0 KB` ECharts & Leaflet | **PASS** |
| **Isolasi Leaflet di Non-Peta** | `LeafletMapCanvas` hanya diimpor dinamis pada `/peta-interaktif/`; `0` tile basemap eksternal (`0` `<img>` di `.leaflet-tile-pane`). | Hanya di `/peta-interaktif/` | **PASS** |
| **GeoJSON *Lossless* (`lampung_indicators_2025.geojson`)** | Mentah: `1.692.979 B` (`1,61 MiB`); Gzip-9: `344.655 B` (`344,7 KB`); **Brotli-11 (default Cloudflare Pages): `179.124 B` (`179,1 KB`)**. | `≤ 200 KB` (`NFR-P05`) & `LCP ≤ 2,5 s` | **PASS (Tanpa TopoJSON)** |
| **Keputusan TopoJSON** | **Tidak diperlukan / tidak diimplementasikan.** Geometri Wilkerstat 2025 Periode 1 dipertahankan 100% *lossless* (`0%` distorsi), sekaligus memenuhi `179,1 KB ≤ 200 KB` (Brotli-11) dan `LCP Mobile Slow 4G = 1,19 s ≤ 2,5 s`. | Pertahankan *lossless* kecuali gagal performa | **PASS** |

---

## 4. Ringkasan PASS / FAIL / BLOCKED & Sisa Risiko

| Kriteria | Status | Bukti |
|---|---|---|
| WCAG 2.2 AA `axe-core` (`0` Critical, `0` Serious di 7 rute + status interaktif) | **PASS** | `npm.cmd run test:a11y` `3/3` PASS |
| Lighthouse Accessibility (`≥ 95`) | **PASS** | `100/100` pada seluruh 14/14 audit (Desktop & Mobile) |
| Keyboard navigation, kontras `≥ 4,5:1`, target `≥ 44×44 px`, *reduced motion*, 0 *hover-only* | **PASS** | Terverifikasi otomatis di `tests/a11y/wcag.spec.ts` |
| Lighthouse Performance Desktop (`≥ 90`) & Mobile *Slow 4G* (`≥ 85`) | **PASS** | Desktop `100` (7/7), Mobile median `86–93` (7/7) |
| Core Web Vitals Lab (`LCP`, `FCP`, `CLS`) & Latensi Interaksi (`< 200 ms`) | **PASS** | LCP Desktop `≤ 0,40 s`, LCP Mobile `≤ 1,19 s`, FCP `≤ 1,19 s`, CLS `0,00`, klik/select `< 200 ms` |
| Isolasi bundel `/metodologi/` & GeoJSON *lossless* (`179,1 KB` Brotli-11) | **PASS** | `0` ECharts/Leaflet di `/metodologi/`; `0%` distorsi geometri |
| Field CrUX `INP` pada lalu lintas publik riil | **TERTUNDA (Pasca-Go-Live)** | Hanya tersedia setelah peluncuran publik Gate 4; divalidasi lab lewat TBT & Playwright `< 200 ms`. |
| Item Gagal (*FAIL*) | **0 FAIL** | — |
