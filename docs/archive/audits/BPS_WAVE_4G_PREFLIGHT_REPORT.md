# Laporan Audit Pra-Implementasi (*Preflight Audit*) Wave 4G — Lampung Insight

**Dokumen:** `BPS_WAVE_4G_PREFLIGHT_REPORT.md`  
**Fase:** Pra-Wave 4G — Audit Peta Jalan, Spesifikasi Resmi, Kesenjangan Aktual & Rencana Eksekusi  
**Lokasi Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight` (aplikasi Next.js `16.4.6` di `web/`)  
**Tanggal Audit:** 26 November 2026  
**Sifat Audit:** *Read-Only* — **0 perubahan kode**, **0 instalasi dependensi**, **0 perubahan dataset/artefak terlindungi**, **0 deployment**  
**Status Prasyarat:** Wave 4A–4F seluruhnya **`PASS`**; siap meminta persetujuan eksplisit sebelum memulai **Wave 4G**.

---

## 1. Dokumen Resmi yang Diaudit

Seluruh hasil audit di bawah ini disarikan langsung dari dokumentasi resmi proyek (tanpa mengarang kriteria):

1. `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` (Peta jalan resmi 7 fase Wave 4A–4G)
2. `BPS_WAVE_3D1_PRODUCT_ROADMAP.md` & `BPS_WAVE_3D1_PRODUCT_STRATEGY.md` (Peta jalan produk, Gate 4, *future backlog*, tujuan produk & organisasi)
3. `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md` (`NFR-P01–P07`, `NFR-A01–A07`, `NFR-S01–S05`, `NFR-R01–R04`, `NFR-D01–D04`, `NFR-M01–M05`)
4. `BPS_WAVE_3D3_TESTING_AND_QA_STRATEGY.md` (7 lapisan pengujian & alat QA)
5. `BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md` (Target Core Web Vitals, bundle splitting, Lighthouse CI)
6. `BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md` (13 dimensi WCAG 2.2 AA & 2 invarian keras)
7. `BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md` (12 kontrol keamanan & rekomendasi `web/public/_headers`)
8. `BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md` (Konfigurasi Cloudflare Pages, cache, domain, HTTPS, rollback `< 5` menit)
9. `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md` (Evaluasi target `≤ 200 KB` & pipeline TopoJSON 8 langkah)
10. `BPS_WAVE_3D3_TECHNICAL_RISK_REGISTER.md` (`TR-01` s.d. `TR-17`) & `BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md` (`AR-01` s.d. `AR-05`)
11. `BPS_WAVE_4A_FINAL_REPORT.md`, `BPS_WAVE_4E_FINAL_REPORT.md`, `BPS_WAVE_4F_FINAL_REPORT.md`, serta berkas kondisi aktual `web/package.json`, `web/next.config.ts`, `web/public/_headers`, `web/.nvmrc`, `web/README.md`, dan `web/docs/SEO_AND_METADATA.md`.

---

## 2. Tujuan, Ruang Lingkup, Fitur & Deliverables Resmi Wave 4G

Berdasarkan `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` (Fase 14, *Wave 4G — QA and Deployment Preparation*) dan seluruh spesifikasi Wave 3D.3:

### 2.1 Tujuan Wave 4G
Melaksanakan penjaminan mutu (*Quality Assurance*) menyeluruh secara **terukur nyata** — mencakup pengujian otomatis (unit, integrasi, E2E, visual regression), kepatuhan aksesibilitas **WCAG 2.2 Level AA**, audit performa **Core Web Vitals / Lighthouse**, pengerasan keamanan header (`public/_headers` & CSP) serta audit dependensi, verifikasi responsivitas lintas 4 kategori perangkat, dan penyiapan paket kesiapan *deployment* ke **Cloudflare Pages** beserta dokumentasi operasional dan SOP pembaruan data BPS.

### 2.2 Enam Pilar Pekerjaan (Fitur / Area Teknis) Wave 4G
| Pilar | Ruang Lingkup Resmi Wave 4G | Kondisi Aktual Workspace Saat Ini |
|---|---|---|
| **1. Suite Pengujian Otomatis (`TESTING_AND_QA_STRATEGY`)** | Unit test utilitas `lib/` (DAL, formatter `id-ID`, whitelist URL, klasifikasi Fisher–Jenks, builder grafik — target cakupan `≥ 80%`), uji integrasi komponen & unduhan, uji E2E lintas 7 rute (termasuk simulasi gagal jaringan `route.abort()`), serta 6 *baseline* regresi visual (`1440×900` & `375×812`). | Baru tersedia `21` data integration tests (`web/scripts/run-data-tests.mjs`) + skrip CDP sementara di *scratch*. Folder `web/tests/` masih kosong; *runner* unit/E2E/a11y permanen di `web/` belum terpasang. |
| **2. Audit Aksesibilitas WCAG 2.2 AA (`ACCESSIBILITY_IMPLEMENTATION`)** | Pemindaian otomatis `axe-core` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) pada seluruh 7 rute + status interaktif terbuka (mobile drawer, tab, filter, detail wilayah peta), uji keyboard penuh tanpa mouse (`Skip Link`, `Tab/Shift+Tab`, `Enter/Space`, `Escape`, *focus trap*), verifikasi kontras warna (khususnya Dark Amber `#8A5A0A`/`#683D05`), target sentuh `≥ 44×44 px`, `prefers-reduced-motion`, dan 2 invarian keras (*no hover-only info* & *tabel pendamping peta/grafik*). | Implementasi aksesibilitas sudah dibangun di Wave 4B/4E/4F, namun **belum pernah diaudit otomatis dengan `axe-core`** maupun diverifikasi skor Lighthouse Accessibility `≥ 95` di seluruh 7 rute. |
| **3. Pengukuran Performa & Audit Bundel (`PERFORMANCE_STRATEGY`)** | Pengukuran nyata **Lighthouse** (Desktop & Mobile *Slow 4G*) pada seluruh 7 rute terhadap `web/out/` untuk `LCP`, `INP`, `CLS`, `FCP`, skor Performance, analisis isolasi bundel JS (`0 KB` ECharts/Leaflet di `/metodologi/`, `0 KB` Leaflet di non-peta), serta verifikasi ukuran transfer aktual Gzip & Brotli seluruh aset termasuk GeoJSON. | Metrik performa **belum pernah diukur dengan Lighthouse**; baru diukur durasi muat mentah CDP lokal dan ukuran file statis (`web/out/`: `92` berkas, `5.62 MiB`). |
| **4. Keamanan Header, CSP & Privasi (`SECURITY_AND_PRIVACY`)** | Penyempurnaan `web/public/_headers` (penambahan `Strict-Transport-Security`, aturan `Cache-Control` untuk `/data/*`, `/geojson/*`, `/*.html`, dan evaluasi/validasi `Content-Security-Policy` yang kompatibel dengan skrip hidrasi inline Next.js 16 static export tanpa `'unsafe-eval'` maupun domain eksternal — `AR-05`), pemindaian rahasia/`data/raw/`/`out/`, verifikasi `0` analitik v1, dan `npm.cmd audit --omit=dev`. | `web/public/_headers` masih versi dasar Wave 4A (`544 B`): **belum memiliki `HSTS`, `CSP`, maupun `Cache-Control` untuk `/data/*`, `/geojson/*`, dan `/*.html`**. |
| **5. Kesiapan Deployment Cloudflare Pages & SEO (`DEPLOYMENT_BLUEPRINT` & `SEO_AND_METADATA`)** | Verifikasi penuh paket artefak `web/out/` (7 rute + `404.html` + `_headers` + 4 aset publik), verifikasi kompatibilitas `engines.node` & `.nvmrc` (`Node 22 LTS`), panduan konfigurasi Cloudflare Pages (`Root directory: web`, `Build command: npm run build`, `Output: out`), strategi *rollback* `< 5` menit, serta kesiapan `robots.txt` / `sitemap.xml` / `NEXT_PUBLIC_SITE_URL` (tanpa mengarang domain fiktif). | `web/out/` dan `.nvmrc=22` sudah ada; `robots.txt`, `sitemap.xml`, dan `canonical`/`metadataBase` masih sengaja ditunda hingga domain produksi ditetapkan; belum ada skrip verifikasi paket rilis otomatis. |
| **6. Finalisasi Dokumentasi Operasional & SOP (`web/docs/` & `web/README.md`)** | Pembaruan `web/README.md` (yang saat ini **masih tertinggal di status Wave 4A!**), penambahan dokumentasi peta interaktif Wave 4F, panduan lokal Windows (`npm.cmd`), SOP pembaruan data tahunan BPS 5 langkah (`TR-14`), prosedur *rollback*, serta paket 5 laporan resmi Wave 4G. | `web/README.md` masih menyatakan Wave 4B–4F belum diimplementasikan; SOP pembaruan data BPS & panduan rilis Cloudflare Pages belum tersedia di `web/docs/`. |

### 2.3 Deliverables Resmi Wave 4G
1. **Suite Pengujian Permanen di `web/tests/`** (unit, integrasi, E2E 7 rute + *error simulation*, *accessibility `axe-core`*, dan *visual baseline screenshots*) + skrip `npm` terstruktur di `web/package.json`.
2. **Konfigurasi Keamanan & Caching Produksi Terverifikasi** pada `web/public/_headers` (tersalin utuh ke `web/out/_headers`) yang sudah diuji terhadap hidrasi aktual Next.js 16 static export.
3. **Dokumentasi Operasional & Pemeliharaan Final** (`web/README.md` terbarukan, `web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md`, `web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md`, dan `web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md`).
4. **Artefak Produksi Statis Tervalidasi (`web/out/`)** yang siap diunggah/dihubungkan ke Cloudflare Pages (tetapi **belum di-deploy** sebelum Gate 4).
5. **Paket Laporan Resmi Wave 4G** di akar proyek:
   - `BPS_WAVE_4G_QA_REPORT.md` (hasil unit/integrasi/E2E/visual/responsivitas 4 perangkat)
   - `BPS_WAVE_4G_ACCESSIBILITY_REPORT.md` (hasil `axe-core` WCAG 2.2 AA + uji manual keyboard/kontras/reduced-motion)
   - `BPS_WAVE_4G_PERFORMANCE_AND_SECURITY_REPORT.md` (hasil nyata Lighthouse Desktop & Mobile, Core Web Vitals, ukuran bundel, Brotli/Gzip, CSP/headers, `npm audit`)
   - `BPS_WAVE_4G_INTEGRITY_REPORT.md` (verifikasi SHA-256 `43/43` baseline historis & seluruh berkas terlindungi)
   - `BPS_WAVE_4G_FINAL_REPORT.md` (keputusan kesiapan rilis Gate 4 & daftar periksa *go-live*)

---

## 3. Daftar Lengkap Acceptance Criteria Wave 4G

Dikonsolidasi langsung dari `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` (baris 103) dan `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`:

| Kode | Kategori | Acceptance Criteria Resmi (Terukur) |
|---|---|---|
| **AC-4G-01** | **Pengujian Otomatis** | `100%` tes data (`21/21`), gerbang validasi (`8/8`), TypeScript (`0` galat), ESLint (`0` galat), unit test (`≥ 80%` cakupan pada `lib/`), integrasi, dan E2E seluruh 7 halaman (termasuk simulasi gagal jaringan & HTTP `200` unduhan) **LOLOS**. |
| **AC-4G-02** | **Aksesibilitas WCAG 2.2 AA** | **`0` pelanggaran `axe-core` tingkat *Critical* dan *Serious*** pada seluruh 7 halaman + status interaktif; skor Lighthouse Accessibility **`≥ 95`**; navigasi keyboard penuh (`Skip Link`, *focus trap*, `Escape`, `≥ 44×44 px`); kontras teks `≥ 4,5:1` (Kesehatan `#8A5A0A`/`#683D05`); `prefers-reduced-motion` aktif; `0` informasi *hover-only*. |
| **AC-4G-03** | **Performa Core Web Vitals** | Terukur nyata (bukan asumsi): **`LCP ≤ 2,5s`** (Mobile *Slow 4G*, `≤ 1,5s` Desktop), **`INP ≤ 200ms`**, **`CLS ≤ 0,10`** (ideal `≤ 0,05`), **`FCP ≤ 1,8s`**, skor Lighthouse Performance **`≥ 90` (Desktop)** dan **`≥ 85` (Mobile)**; isolasi bundel terverifikasi (`0 KB` ECharts/Leaflet pada `/metodologi/`). |
| **AC-4G-04** | **Responsivitas 4 Perangkat** | **`0 px` horizontal overflow** dan tata letak utuh pada `1440×900` (Desktop), `1280×800` (Laptop), `768×1024` & `1024×768` (Tablet), serta `375×812` & `390×844` (Mobile), termasuk kemudahan seleksi Kota Metro & Bandar Lampung di mobile. |
| **AC-4G-05** | **Keamanan & Privasi** | **`0` kerentanan *High/Critical*** pada `npm.cmd audit --omit=dev`; `web/public/_headers` lengkap (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control`, serta `CSP` ketat tanpa `'unsafe-eval'` atau domain eksternal yang teruji tidak memutus hidrasi Next.js); **`0` berkas `data/raw/`**, `.env*`, API key, atau path lokal di `web/out/`; **`0` pelacakan analitik pengunjung v1**. |
| **AC-4G-06** | **Integritas & Akurasi Data** | **`0` diskrepansi nilai** antara 7 halaman web dan dataset utama (`225` observasi, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`); `43/43` berkas ber-baseline SHA-256 historis utuh; `100%` halaman data menampilkan atribusi BPS, tahun statis, penyangkalan Wilkerstat (di peta), dan peringatan non-kausalitas (di korelasi). |
| **AC-4G-07** | **Kesiapan Deployment & Dokumentasi** | `web/out/` memuat seluruh 7 rute + `404.html` + `_headers` + 4 aset publik; konfigurasi Cloudflare Pages (`Node 22 LTS`), panduan lokal `npm.cmd`, SOP update BPS 5 langkah, dan prosedur *rollback* `< 5` menit terdokumentasi final; **`0` deployment dilakukan sebelum persetujuan Gate 4**. |

---

## 4. Identifikasi Dependensi dari Wave 4F (dan Wave 4E)

Wave 4G secara langsung bergantung pada keberhasilan **Wave 4E** dan **Wave 4F**:

| Dependensi dari Wave 4F | Status Aktual | Implikasi ke Wave 4G |
|---|---|---|
| **Peta Interaktif Leaflet di `/peta-interaktif/`** (`15/15` poligon, `45/45` warna Fisher–Jenks, 3-way sync, kunci tahun `2025`, zero external tiles, penyangkalan Wilkerstat) | **TERPENUHI (`PASS`)** | Siap masuk langsung ke suite E2E Playwright, audit `axe-core`, uji keyboard, uji simulasi gagal jaringan (`MapErrorState`), dan pengukuran Lighthouse Mobile/Desktop. |
| **Integrasi GeoJSON & Cache Memori (`geojson-loader.ts`)** | **TERPENUHI (`PASS`)** | Siap diverifikasi performa transfer aktualnya (Brotli/Gzip), `INP` pergantian indikator (`< 200 ms`), dan `CLS` saat *dynamic import* kanvas peta. |
| **Isolasi Bundle Leaflet & CSS Scoped (`globals.css`)** | **TERPENUHI (`PASS`)** | Perlu diverifikasi pada audit bundel Wave 4G bahwa chunk Leaflet hanya dimuat pada `/peta-interaktif/` dan `CSP` tidak memblokir gaya/SVG Leaflet. |
| **Catatan Perbedaan Ringan Scope Roadmap Wave 4F (Transparan):** Pada `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` (baris 88), kalimat awal Wave 4F sempat menyebut *"pratinjau Beranda, dan peta tertanam 3 halaman indikator"*. Pada implementasi Wave 4D–4F aktual, peta interaktif Leaflet ditempatkan **eksklusif pada `/peta-interaktif/`**, sementara Beranda (`/`) dan 3 halaman indikator menampilkan kartu ringkasan/tautan langsung ke `/peta-interaktif/?indikator=...`. | **KEPUTUSAN DESAIN AKTUAL** | **Keuntungan besar bagi Wave 4G:** menjaga `0 KB` beban Leaflet pada Beranda dan 3 halaman indikator sehingga `LCP` Mobile jauh lebih cepat. Perlu konfirmasi pengguna apakah arsitektur ini dipertahankan final untuk v1 (direkomendasikan **YA**). |

---

## 5. Evaluasi Khusus: Apakah Optimasi TopoJSON Termasuk Scope Resmi Wave 4G atau Opsional?

**Kesimpulan Tegas Berdasarkan Dokumen Resmi & Pengukuran Empiris:**

> **Optimasi TopoJSON BUKAN bagian dari scope wajib Wave 4G, melainkan REKOMENDASI OPSIONAL yang hanya perlu dipertimbangkan apabila pengukuran nyata Lighthouse Mobile *Slow 4G* di Wave 4G menunjukkan bottleneck transfer/LCP pada `/peta-interaktif/`.**

### Bukti Dokumen Resmi:
1. Pada `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md`, pipeline TopoJSON 8 langkah (`lampung-boundaries-2025.topojson`) dituliskan pada **Wave 4F** (baris 88–89), **bukan pada ruang lingkup maupun kriteria penerimaan Wave 4G** (baris 98–105).
2. Pada **Wave 4G**, kewajiban resmi (`BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md` Bagian 3 #4 & `NFR-P05`) adalah **mengukur ukuran transfer jaringan terkompresi aktual (Brotli/Gzip)** dan memverifikasi ketercapaian **`≤ 200 KB`** serta **`LCP ≤ 2,5s`**.
3. Pada `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md` Bagian 3.1 dan `BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md` (`AR-04`), ditetapkan aturan keras bahwa **integritas topologi, validitas batas, dan pelestarian artefak terlindungi selalu mengungguli target reduksi ukuran**.

### Temuan Pengukuran Empiris Baru (Read-Only pada Berkas Wave 4C/4F Aktual):
Pengukuran kompresi langsung terhadap berkas `web/public/geojson/lampung_indicators_2025.geojson` yang digunakan saat ini menghasilkan angka aktual berikut:

| Metode Kompresi | Ukuran Aktual `lampung_indicators_2025.geojson` | Status terhadap Target `NFR-P05` (`≤ 200 KB`) |
|---|---:|---|
| Mentah (*Uncompressed*) | `1.692.979 B` (`1,61 MiB`) | Hanya acuan ukuran disk |
| Gzip Level 9 (*fallback browser lama*) | `344.655 B` (`336,58 KiB` / `344,7 KB`) | Di atas `200 KB` (hanya untuk klien non-Brotli) |
| **Brotli Level 11 (*default edge Cloudflare Pages & semua browser modern*)** | **`179.124 B` (`174,93 KiB` / `179,1 KB`)** | **SUDAH LOLOS `≤ 200 KB` TANPA SIMPLIFIKASI (`0%` distorsi geometri)** |

**Implikasi Teknis:** Karena Cloudflare Pages melayani aset teks/GeoJSON dengan kompresi **Brotli otomatis**, berkas GeoJSON *lossless* Wave 4C saat ini **sudah memenuhi anggaran transfer `≤ 200 KB` (`179,1 KB` Brotli-11)** dengan `0%` distorsi luas, `0` risiko *self-intersection*, `0` perubahan artefak terlindungi Wave 4C, dan `0` penambahan dependensi runtime (`topojson-client`). Oleh karena itu, pada Wave 4G cukup dilakukan pengukuran nyata Lighthouse + pelaporan ukuran Brotli/Gzip ini secara transparan; konversi TopoJSON baru dipertimbangkan secara opsional **hanya jika** Lighthouse Mobile *Slow 4G* pada `/peta-interaktif/` gagal mencapai `LCP ≤ 2,5s` atau pengguna secara eksplisit meminta target `≤ 200 KB` pada mode Gzip juga.

---

## 6. Identifikasi Seluruh Wave yang Tersisa Setelah Wave 4G

Berdasarkan `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` dan `BPS_WAVE_3D1_PRODUCT_ROADMAP.md`:

| Tahap | Status Saat Ini | Keterangan |
|---|---|---|
| Wave 1 – Wave 3D.3 (Data, EDA, Visualisasi Statis, Geospasial, Strategy, Design, Tech Blueprint) | **SELESAI (`PASS`)** | Fondasi data `225` observasi, `15` wilayah, & blueprint arsitektur terkunci. |
| Wave 4A – Wave 4F (Init, Shared UI, Data/DAL/8 Gates, Core Pages, 14 ECharts, Leaflet Map) | **SELESAI (`PASS`)** | Seluruh 7 halaman fungsional penuh & lolos 28/28 Browser QA. |
| **Wave 4G — QA, WCAG 2.2 AA, Performance, Security & Deployment Prep** | **TAHAP BERIKUTNYA (MENUNGGU PERSETUJUAN)** | **Wave implementasi terakhir untuk rilis v1.** |
| **Tidak Ada Wave 4H / Wave 5 pada Cakupan v1** | **—** | Roadmap resmi Wave 4 berakhir tepat pada **Wave 4G**. |
| **Gate 4 — Persetujuan Go-Live & Eksekusi Deployment Produksi** | **PASCA-WAVE 4G** | Setelah Wave 4G dinyatakan `PASS` & pemilik proyek memberi izin eksplisit: inisialisasi Git (jika belum), deploy *Preview* → verifikasi live headers/HTTPS → promosi *Production* Cloudflare Pages. |
| **Paket Finalisasi & Submission Lomba** | **PASCA-DEPLOY** | Penyiapan URL publik aktif, bukti teknis/metodologis, tangkapan layar/demo, dan dokumen submisi. |
| *Future Backlog Pasca-Rilis v1 (Di Luar Scope v1)* | *Ditunda / Terpisah* | (1) Geospasial historis `2021–2024`, (2) Update data tahunan BPS `2026+`, (3) Evaluasi batas BIG jika server pulih, (4) Penambahan indikator BPS baru (IPM/TPT/PDRB). |

---

## 7. Target Akhir Proyek Sampai Siap Deployment & Submission Lomba

Untuk mencapai kondisi **100% Siap Deployment Produksi & Siap Submission Lomba** yang kredibel di hadapan juri/auditor:

### 7.1 Target Teknis Pra-Deployment (Diselesaikan di Wave 4G)
1. **Keandalan & Kepatuhan Mutlak:** `0` error TypeScript/ESLint, `21/21` data tests, `8/8` validation gates *fail-closed*, unit/integrasi/E2E Playwright lulus `100%`, `0` pelanggaran `axe-core` WCAG 2.2 AA *Critical/Serious*, `0` kerentanan *High/Critical* `npm audit`.
2. **Performa Terverifikasi:** Lighthouse Desktop (`≥ 90`) & Mobile (`≥ 85`) pada 7 rute, `LCP ≤ 2,5s`, `INP ≤ 200ms`, `CLS ≤ 0,10`, Accessibility `≥ 95`, Best Practices & SEO bersih.
3. **Keamanan & Privasi Siap Produksi:** `web/public/_headers` lengkap (`HSTS`, `CSP` teruji hidrasi Next.js, `Cache-Control`, `XFO`, `nosniff`, `Permissions-Policy`), `0` data internal/rahasia di `web/out/`, `0` analitik/pelacakan v1.
4. **Identitas & Metadata Bersih:** Pembaruan informasi kontak resmi pengelola di `site.config.ts` (menggantikan *placeholder* saat ini jika sudah ditetapkan pemilik proyek), `web/README.md` mutakhir, SOP update BPS, serta kesiapan `robots.txt`/`sitemap.xml`/`canonical` begitu domain publik ditetapkan.

### 7.2 Target Pasca-Wave 4G (Gate 4 → Deployment → Submission Lomba)
1. **Deployment Cloudflare Pages (Preview → Production):**
   - Publikasi `web/out/` (melalui integrasi Git dengan `Root directory: web`, `Build command: npm run build`, `Output: out`, `NODE_VERSION=22` — atau *direct upload* statis), aktifkan HTTPS penuh, lalu verifikasi ulang HTTP `200`, header keamanan (`CSP`/`HSTS`), unduhan CSV/GeoJSON/Metadata, dan *smoke test* 7 rute di URL live.
2. **Paket Kesiapan Submission Lomba:**
   - **URL Live Produksi** stabil (HTTPS, cepat di mobile & desktop, tanpa *broken link* atau error konsol).
   - **Ringkasan Eksekutif & Deck/Presentasi** yang menonjolkan diferensiator kuat: 100% data resmi BPS (`225` obs, `0` dummy), 8 *fail-closed validation gates* + audit SHA-256, transparansi metodologis (Seri Maret, RLS Metode Baru, UHH LF SP2020, uji sensitivitas IQR `−0,222 → +0,427`, non-kausalitas, penyangkalan Wilkerstat), peta koroplet 15 wilayah *zero external basemap*, serta kepatuhan WCAG 2.2 AA.
   - **Tangkapan Layar & Alur Demo 3 Menit** (Beranda → Kemiskinan/Pendidikan/Kesehatan → Peta Interaktif 15 wilayah & fokus Kota Metro → Analisis Data korelasi + sensitivitas IQR → Metodologi & unduhan publik).
   - **Repositori/Arsip Dokumentasi Rapi** (`web/README.md` aktual, jejak laporan Wave 1–4G lengkap, panduan reproduksi build lokal `npm.cmd`).

---

## 8. Rekomendasi Urutan Pengerjaan Wave 4G (Setelah Disetujui)

Apabila Wave 4G disetujui, urutan eksekusi paling aman, efisien, dan minim risiko adalah **7 langkah berurutan**:

1. **Preflight Snapshot SHA-256 Wave 4G:** Catat hash seluruh berkas terlindungi (dataset, raw JSON, EDA, GeoJSON, Wave 4C, Wave 4E, Wave 4F) sebelum menyentuh `web/`.
2. **Pasang Dev-Dependencies QA Terkurasi (Nol Perubahan Bundle Produksi):** Instal versi eksak `vitest` (unit/integrasi), `@playwright/test` + `@axe-core/playwright` (E2E & WCAG 2.2 AA), serta `lighthouse` (atau audit via Chrome DevTools/Lighthouse CLI) sebagai `devDependencies` + jalankan `npm.cmd audit`.
3. **Bangun & Jalankan Suite Pengujian Permanen (`web/tests/`):**
   - Unit test `lib/data/*`, `lib/charts/*`, `lib/maps/*` (target cakupan `≥ 80%`).
   - E2E Playwright 7 halaman × 4 perangkat + simulasi *network abort* (`ErrorBoundary` & `MapErrorState`) + verifikasi HTTP `200` unduhan + `6` visual baseline screenshots.
   - Audit `@axe-core/playwright` WCAG 2.2 AA + verifikasi keyboard & `prefers-reduced-motion`.
4. **Pengukuran Performa Nyata & Audit Bundel:** Jalankan Lighthouse Desktop & Mobile *Slow 4G* pada seluruh 7 rute atas static export `web/out/`; audit isolasi bundel JS & transfer Brotli/Gzip; perbaiki temuan *blocking* (jika ada) tanpa merusak data atau integritas Wave 4C/4E/4F.
5. **Pengerasan `web/public/_headers` & Uji CSP Aktual:** Lengkapi `HSTS`, `Cache-Control`, dan `CSP` ketat, lalu verifikasi di server statis lokal yang menyuntikkan header `_headers` bahwa seluruh 7 rute (termasuk hidrasi Next.js, ECharts, dan Leaflet) berjalan dengan `0` pelanggaran CSP di konsol browser.
6. **Finalisasi Dokumentasi Operasional & Kesiapan Deploy:** Perbarui `web/README.md`, tambahkan `web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md`, `web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md`, `web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md`, dan siapkan dukungan opsional `robots.txt`/`sitemap.xml`/`NEXT_PUBLIC_SITE_URL` (tanpa URL palsu).
7. **Verifikasi Akhir Menyeluruh & 5 Laporan Wave 4G:** Jalankan ulang `typecheck`, `lint`, `21` data tests, `8` gates, seluruh suite unit/E2E/a11y, `build` & audit `web/out/`, `npm audit`, serta audit SHA-256 pasca-build (`43/43` baseline historis), lalu susun 5 laporan resmi Wave 4G dan **STOP di Gate 4** sebelum deployment.

---

## 9. Keputusan Terbuka yang Direkomendasikan untuk Dikonfirmasi Sebelum/Saat Wave 4G

1. **Arsitektur Peta Terisolasi & GeoJSON Lossless:** Konfirmasi mempertahankan peta Leaflet eksklusif pada `/peta-interaktif/` dan memakai GeoJSON *lossless* (`179,1 KB` Brotli-11, sudah `≤ 200 KB`) kecuali Lighthouse Mobile menunjukkan kegagalan `LCP`. *(Rekomendasi: **YA**)*
2. **Kontak Pengelola Resmi di Footer (`site.config.ts`):** Apakah sudah ada nama tim/institusi/email resmi untuk menggantikan *placeholder* kontak pengelola sebelum submission lomba?
3. **Domain Produksi & Metode Deploy Cloudflare Pages (untuk Gate 4 pasca-Wave 4G):** Apakah target rilis menggunakan subdomain `*.pages.dev` atau domain kustom, dan apakah ingin menyiapkan `robots.txt`/`sitemap.xml` dengan `NEXT_PUBLIC_SITE_URL`?

---

### STOP GATE — MENUNGGU PERSETUJUAN EKSPLISIT

Audit pra-implementasi Wave 4G selesai. Tidak ada perubahan kode, pemasangan dependensi, maupun eksekusi implementasi yang dilakukan. Menunggu persetujuan eksplisit pengguna sebelum memulai **Wave 4G**.
