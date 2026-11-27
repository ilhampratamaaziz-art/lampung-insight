# FINAL QA AUDIT REPORT — LAMPUNG INSIGHT

**Proyek:** Lampung Insight — Platform Dashboard Analitik Pembangunan Provinsi Lampung  
**Kompetisi:** AI & Coding Dashboard Challenge 2026  
**Tanggal Audit Final:** 2026-11-27  
**Lingkungan Eksekusi Lokal:** Windows · Node.js `v26.12.1` *(Node.js 22 LTS tidak tersedia di mesin lokal; tercatat jujur pada Bagian D & G)*  
**Status Kesiapan Akhir:** **`READY WITH MINOR ISSUES`** *(siap penuh untuk demonstrasi lomba; 3 catatan non-fungsional lingkungan/operasional sebelum publikasi permanen)*

---

### A. Executive Summary

Tahap **Final QA & Micro-Refinement** telah diselesaikan secara menyeluruh terhadap seluruh website **Lampung Insight** pasca-refinement P1, P2, dan P3. Masalah **P0 Mobile UX** — potensi tumpang tindih tombol floating *Ke Atas* terhadap sel tabel data pada layar sempit — telah diperbaiki secara presisi melalui deteksi kolisi area tabel/peta dan penekanan otomatis saat geser horizontal atau fokus input/tabel, tanpa mengubah desain sistem maupun menambah dependensi baru.

Seluruh pengujian teknis (`typecheck`, `lint`, `test:data`, `data:validate`, `test:unit`, `build`, `test:e2e`, `test:a11y`), audit **Lighthouse** pada production build (`web/out/`), validasi live pada `http://localhost:3000`, pengujian responsif pada **5 viewport** (`360px`, `390px`, `768px`, `1366px`, `1440px`), inspeksi **18 screenshot regresi** di `WEBSITE_AUDIT_SCREENSHOTS/FINAL_QA/`, serta integritas **43/43 SHA-256 baseline historis** dan **45/45 paritas GeoJSON** seluruhnya **PASS**. Tiga keterbatasan lingkungan/operasional non-fungsional (tidak tersedianya Node.js 22 LTS di mesin lokal, belum dilakukannya uji manual screen reader NVDA/VoiceOver, serta placeholder kontak pengelola/`NEXT_PUBLIC_SITE_URL`) dicatat secara transparan pada Bagian G.

---

### B. Changes Implemented

Hanya **2 berkas** yang disentuh dalam tahap micro-refinement ini (`0` dependensi npm baru, `0` perubahan dataset/GeoJSON/statistik/desain utama):

1. **`web/components/layout/BackToTopButton.tsx` (P0 Mobile UX Fix):**
   - Menambahkan deteksi kolisi 2D (`hasProtectedRegionOverlap()`) yang otomatis menyembunyikan tombol *Ke Atas* whenever tabel data (`table` / kontainer `.overflow-x-auto` / `[role="region"]`) atau kanvas peta (`[data-testid="map-viewport"]`) berada pada zona pojok kanan bawah (`144×88 px`).
   - Menambahkan listener capture `scroll` pada kontainer geser horizontal tabel dengan *cooldown* `1400 ms` agar gestur geser tabel di perangkat sentuh tidak pernah bertabrakan dengan tombol floating.
   - Menambahkan deteksi fokus (`focusin` / `focusout`) di dalam `table`, `input`, `select`, atau `textarea` agar tombol tidak menghalangi navigasi tabel atau keyboard virtual mobile.
   - Mempertahankan tampilan visual Deep Maritime Navy (`min-h-11`), aksesibilitas keyboard, `aria-label="Kembali ke bagian atas halaman"`, dan dukungan `prefers-reduced-motion: reduce`.
2. **`web/tests/integration/components.test.tsx` (Pengujian Aditif):**
   - Memperluas suite uji `BackToTopButton` untuk memverifikasi perilaku penekanan otomatis (*auto-suppress*) ketika sebuah `<table>` tumpang tindih dengan zona kanan bawah pada viewport `360×800`, di samping verifikasi gulir kembali ke `top: 0`.

---

### C. Visual QA

#### 1. Validasi Live pada `http://localhost:3000` (`next dev`)

Seluruh 7 halaman wajib diuji secara langsung pada `http://localhost:3000` (server `next dev` aktif) lengkap dengan pengujian interaksi nyata, pemeriksaan console error, dan pemeriksaan network request:

| Halaman | Route | HTTP | Console / Page / Network Error | Overflow | Interaksi Nyata Diuji | Status |
|---|---|---:|:---:|---:|---|---|
| Beranda | `/` | 200 | `0 / 0 / 0` | `0 px` | `QuickRegionExplorer` → pilih `Metro` (`6,44%`, `11,19 Tahun`, `75,86 Tahun`) | **PASS** |
| Peta Interaktif | `/peta-interaktif/` | 200 | `0 / 0 / 0` | `0 px` | `15` poligon SVG, ganti lapisan ke RLS (`GVF = 0,9932`), sinkronisasi panel `Metro` (`11,19 Tahun`) | **PASS** |
| Analisis Data | `/analisis-data/` | 200 | `0 / 0 / 0` | `0 px` | `5` kanvas ECharts, preset pembanding `4/4 Wilayah Dipilih`, angka sensitivitas `−0,222` & `+0,427` | **PASS** |
| Kemiskinan | `/kemiskinan/` | 200 | `0 / 0 / 0` | `0 px` | `3` kanvas ECharts, pencarian tabel `"Lampung"` (`6/15 wilayah`), `BackToTopButton` tersembunyi di atas tabel (`0` overlap) | **PASS** |
| Pendidikan | `/pendidikan/` | 200 | `0 / 0 / 0` | `0 px` | `3` kanvas ECharts, KPI `8,54`, `7,30`, `11,19`, gap `3,89 Tahun` (2021 & 2025) | **PASS** |
| Kesehatan | `/kesehatan/` | 200 | `0 / 0 / 0` | `0 px` | `3` kanvas ECharts (termasuk Cleveland Dot Plot), KPI `74,62`, `74,16`, `75,86`, gap `1,70 Tahun` | **PASS** |
| Halaman 404 | `/halaman-tidak-ditemukan/` | 404 | `0 / 0` *(HTTP 404 sesuai)* | `0 px` | Heading `"Halaman Tidak Ditemukan"`, CTA `"Kembali ke Beranda"` & `"Buka Peta Interaktif"` | **PASS** |

#### 2. Pengujian Responsif pada 5 Viewport Wajib

| Perangkat | Viewport | Rute Diuji | Max Horizontal Overflow | Mobile Menu Drawer (`Escape`) | Temuan Khusus | Status |
|---|---|---:|---:|:---:|---|---|
| Mobile kecil | `360×800` | 7 rute | **`0 px`** | **PASS** (7 tautan + Escape) | Tombol *Ke Atas* tersembunyi otomatis di atas `#tabel-data` & `#ringkasan-korelasi` (`0` overlap), tampil rapi di `#unduhan-data` & `#insight-rekomendasi`, klik mengembalikan `scrollY` dari `8623px → 0px` | **PASS** |
| Mobile standar | `390×844` | 7 rute | **`0 px`** | **PASS** (7 tautan + Escape) | Seluruh 7 rute rapi, tidak ada teks terpotong atau elemen bertumpuk | **PASS** |
| Tablet | `768×1024` | 7 rute | **`0 px`** | **PASS** (7 tautan + Escape) | Dropdown wilayah peta lebar penuh **`686 px`** tanpa pemotongan label; 3 tombol cepat rapi di baris bawah | **PASS** |
| Laptop | `1366×768` | 7 rute | **`0 px`** | N/A (Navbar desktop) | Navbar 7 tautan satu baris rapi, komposisi peta & grafik seimbang | **PASS** |
| Desktop | `1440×1000` | 7 rute | **`0 px`** | N/A (Navbar desktop) | Peta koroplet langsung terlihat di atas lipatan, tombol *Ke Atas* tidak menutup kolom kanan tabel | **PASS** |

#### 3. Screenshot Regresi `WEBSITE_AUDIT_SCREENSHOTS/FINAL_QA/` (18 PNG)

Seluruh **18 screenshot** baru disimpan terpisah di `WEBSITE_AUDIT_SCREENSHOTS/FINAL_QA/` (tanpa menghapus `POST_REFINEMENT/` maupun 86 screenshot baseline awal) dan dibandingkan langsung terhadap `POST_REFINEMENT/`:
- **Desktop (`1440×1000`):** `01-beranda-desktop.png`, `02-peta-interaktif-desktop.png`, `03-analisis-data-desktop.png`, `04-kemiskinan-desktop.png`, `05-pendidikan-desktop.png`, `06-kesehatan-desktop.png`, `07-404-desktop.png`
- **Tablet (`768×1024`):** `02-peta-interaktif-tablet-768.png`
- **Mobile (`390×844` & `360×800`):** `01-beranda-mobile-390.png`, `02-peta-interaktif-mobile-390.png`, `03-analisis-data-mobile-390.png`, `04-kemiskinan-mobile-390.png`, `05-pendidikan-mobile-390.png`, `06-kesehatan-mobile-390.png`, `07-404-mobile-360.png`
- **Bukti Khusus P0 vs `POST_REFINEMENT/`:**
  - `04-kemiskinan-mobile-360-table-no-overlap.png` vs `POST_REFINEMENT/10-kemiskinan-mobile-360x800.png`: Tumpang tindih tombol `↑ Ke Atas` pada baris Pringsewu hilang total (`buttonCount = 0`).
  - `04-kemiskinan-mobile-360-below-table-backtotop.png` & `03-analisis-data-mobile-360-backtotop-clean.png`: Tombol `↑ Ke Atas` muncul kembali rapi saat berada di area kartu unduhan/insight (tanpa tabel) dan berhasil mengembalikan scroll dari `8623px → 0px`.

---

### D. Technical QA

Dijalankan penuh pada Node.js `v26.12.1` (lihat catatan Node.js 22 LTS pada Bagian G):

| Pemeriksaan | Perintah (`web/`) | Hasil Aktual | Status |
|---|---|---|---|
| TypeScript Checking | `npm.cmd run typecheck` | `0` error | **PASS** |
| ESLint | `npm.cmd run lint` | `0` error, `0` warning | **PASS** |
| Data Testing | `npm.cmd run test:data` | **21/21 PASS** (5 suites) | **PASS** |
| Pre-Build Fail-Closed Gates | `npm.cmd run data:validate` | **8/8 Gates PASS** (`0` fatal issues) | **PASS** |
| Unit & Integration Testing | `npm.cmd run test:unit` | **40/40 PASS** (4 test files, termasuk uji kolisi tabel `BackToTopButton`) | **PASS** |
| Production Static Build | `npm.cmd run build` | **10/10 rute statis** terkompilasi (`web/out/`), `0` Turbopack warning | **PASS** |
| E2E Testing (Playwright, 7 Rute) | `npm.cmd run test:e2e` | **5/5 PASS** (strict `_headers` CSP, `0` console error, isolasi `/metodologi/` `0` ECharts/Leaflet, 4/4 unduhan HTTP 200, simulasi gagal GeoJSON, `0 px` overflow di 6 viewport) | **PASS** |
| Accessibility Testing (WCAG 2.2 AA) | `npm.cmd run test:a11y` | **3/3 PASS** (**`0` Critical & `0` Serious `axe-core`** pada 7 rute + mobile drawer + wilayah peta terpilih, SkipLink, `Escape`, `≥ 44px` touch target, `prefers-reduced-motion`) | **PASS** |
| Pengujian Manual Screen Reader | NVDA / VoiceOver | Tidak tersedia/tidak dijalankan pada lingkungan headless | **NOT TESTED** |
| Verifikasi Runtime Node.js 22 LTS | `NODE_VERSION=22` | Node.js 22 LTS belum terpasang di mesin lokal (`v26.12.1`) | **NOT TESTED** |

---

### E. Lighthouse

Audit **Lighthouse** dijalankan langsung terhadap **production build** (`web/out/` melalui `npm.cmd run audit:lighthouse`, median 3 run untuk Mobile Slow 4G):

| Rute | Desktop Perf | Desktop A11y / BP / SEO | Desktop LCP / TBT / CLS | Mobile Perf (3 Runs) | Mobile A11y / BP / SEO | Mobile LCP / TBT / CLS |
|---|---:|:---:|---|---:|:---:|---|
| `/` | **100** | 100 / 100 / 100 | 320 ms / 0 ms / `0` | **98** `[98,70,99]` | 100 / 100 / 100 | 1.021 ms / 179 ms / `0` |
| `/kemiskinan/` | **100** | 100 / 100 / 100 | 332 ms / 55 ms / `0` | **98** `[99,98,96]` | 100 / 100 / 100 | 1.085 ms / 158 ms / `0` |
| `/pendidikan/` | **100** | 100 / 100 / 100 | 308 ms / 0 ms / `0` | **99** `[99,99,99]` | 100 / 100 / 100 | 1.165 ms / 101 ms / `0` |
| `/kesehatan/` | **100** | 100 / 100 / 100 | 301 ms / 3 ms / `0` | **99** `[99,99,94]` | 100 / 100 / 100 | 1.165 ms / 102 ms / `0` |
| `/peta-interaktif/` | **100** | 100 / 100 / 100 | 308 ms / 44 ms / `0` | **99** `[99,99,96]` | 100 / 100 / 100 | 1.091 ms / 132 ms / `0` |
| `/analisis-data/` | **100** | 100 / 100 / 100 | 296 ms / 0 ms / `0` | **94** `[96,93,94]` | 100 / 100 / 100 | 1.044 ms / 291 ms / `0` |
| `/metodologi/` | **100** | 100 / 100 / 100 | 284 ms / 0 ms / `0` | **99** `[95,99,99]` | 100 / 100 / 100 | 1.048 ms / 118 ms / `0` |

**Temuan Utama Lighthouse:**
- Seluruh 7 rute mencapai **`100/100/100`** pada **Accessibility, Best Practices, dan SEO** serta **`CLS = 0,000`** pada Desktop maupun Mobile Slow 4G.
- Seluruh rute melampaui ambang kompetisi (`Desktop ≥ 90`: aktual **`100`**; `Mobile ≥ 85`: aktual **`94–99`**).
- Satu-satunya rute dengan Mobile TBT mendekati `300 ms` adalah `/analisis-data/` (`291 ms`, Perf `94`) karena hidrasi komponen interaktif `RegionalComparator` + modul analitik panjang — tetap nyaman dan berada di kategori hijau (`≥ 90`).

---

### F. Data Integrity

Verifikasi melalui `data:validate` (Gate 1–8), `verify_wave4g_integrity.mjs`, dan pengecekan lintas halaman live:

- **SHA-256 Baseline Historis:** **`43/43 PASS`** (`0` fail, `0` perubahan pada seluruh dataset mentah/terproses, analisis Wave 2A–2E, metadata, GeoJSON, dan laporan baseline). Dataset utama `data/processed/lampung_insight_dataset.csv` tetap `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.
- **Paritas GeoJSON 2025:** `225` baris CSV, `15` fitur `MultiPolygon` Wilkerstat 2025 Periode 1, `15/15` kecocokan kode 4-digit BPS, **`45/45` paritas nilai indikator 2025 cocok 100%**.
- **Audit `web/out/`:** `98` berkas (`5,95 MiB`), `uiPreviewCount = 0`, `rawJsonCount = 0`, `outLeaks = []`.
- **Konsistensi Data Lintas Halaman (Live `localhost:3000`):**
  - Beranda (`/`): Kemiskinan `9,55%`, RLS `8,54 Tahun` (gap `3,89` pada 2021 & kembali `3,89` pada 2025), UHH `74,62 Tahun` (`+0,37` gap melebar tiap tahun `1,33 → 1,36 → 1,43 → 1,53 → 1,70`).
  - Kemiskinan (`/kemiskinan/`): `9,55%`, Mesuji `5,92%`, Lampung Utara `15,78%` (`var_id=36`, Seri Maret).
  - Pendidikan (`/pendidikan/`): `8,54 Tahun`, Mesuji `7,30 Tahun`, Metro `11,19 Tahun`, gap `3,89 Tahun` (`var_id=243`, Metode Baru).
  - Kesehatan (`/kesehatan/`): `74,62 Tahun`, Mesuji `74,16 Tahun`, Metro `75,86 Tahun`, gap `1,70 Tahun` (`var_id=241`, LF SP2020).
  - Peta Interaktif (`/peta-interaktif/`): `15` poligon, `GVF = 0,9932` (RLS), panel `Metro` cocok `11,19 Tahun` & Wilkerstat 2025 Periode 1 disclaimer aktif.
  - Analisis Data (`/analisis-data/`): sensitivitas IQR `−0,222` → `+0,427` & penyangkalan kausalitas konsisten 100%.

---

### G. Remaining Issues

Tidak ditemukan isu **Critical** maupun **High**. Berikut 3 catatan minor lingkungan/operasional yang secara jujur belum dapat ditutup dari mesin lokal:

1. **Verifikasi Build pada Runtime Node.js 22 LTS (Lingkungan):** Mesin lokal hanya memiliki Node.js `v26.12.1` (`nvm`/`fnm`/`volta` tidak terpasang). Pengujian build akhir pada `NODE_VERSION=22` perlu dikonfirmasi pada preview build Cloudflare Pages.
2. **Pengujian Manual Screen Reader (Aksesibilitas):** Meskipun seluruh audit otomatis WCAG 2.2 AA (`axe-core` `0` Critical/Serious, keyboard SkipLink/Escape, ARIA live/sort/tabs, dan Lighthouse A11y `100/100`) lulus penuh, uji pembacaan audio manual menggunakan NVDA (Windows) atau VoiceOver belum dilakukan.
3. **Konfigurasi Identitas Rilis Publik (Operasional Pemilik Proyek):** Placeholder kontak pengelola di `web/config/site.config.ts` dan variabel domain produksi `NEXT_PUBLIC_SITE_URL` sengaja menunggu penetapan resmi pemilik proyek sebelum publikasi publik.
4. *(Catatan Visual Non-Bug)*: Screenshot `FINAL_QA/` diambil pada `http://localhost:3000` (`next dev`) sehingga menampilkan ikon kecil `N` Next.js dev indicator di sudut kiri bawah; ikon tersebut tidak ada pada production build `web/out/`.

---

### H. Final Readiness Assessment

**Status Resmi:** **`READY WITH MINOR ISSUES`**

**Alasan & Bukti Penetapan Status:**
- **Siap Penuh untuk Demonstrasi Kompetisi:** Seluruh fitur interaktif, visualisasi ECharts (8 grafik), peta koroplet Fisher–Jenks (15 wilayah), tabel interaktif sentuh `44px`, halaman 404 berbahasa Indonesia, pesan error GeoJSON ramah pengguna, dan perbaikan P0 `BackToTopButton` tanpa tumpang tindih tabel telah terverifikasi langsung pada live server (`http://localhost:3000`) dan production build (`web/out/`), didukung **Lighthouse Desktop `100/100/100/100`**, **Mobile Slow 4G `94–99/100/100/100` (`CLS = 0`)**, **0 error**, **0 px overflow** di 5 viewport, **`43/43` SHA-256 baseline**, serta **`45/45` paritas GeoJSON**.
- **Alasan `READY WITH MINOR ISSUES` (bukan klaim mutlak tanpa catatan):** Tiga poin non-fungsional di Bagian G — verifikasi runtime **Node.js 22 LTS** pada Cloudflare Pages Preview, uji manual **screen reader (NVDA/VoiceOver)**, dan pengisian **kontak pengelola resmi / `NEXT_PUBLIC_SITE_URL`** — secara jujur belum dapat ditutup di mesin lokal saat ini dan direkomendasikan untuk dilengkapi sebelum peluncuran domain publik permanen.
