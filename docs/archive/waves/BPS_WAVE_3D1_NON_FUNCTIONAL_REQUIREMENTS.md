# Spesifikasi Kebutuhan Non-Fungsional (NFR) — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`  
**Fase:** Wave 3D.1 — Fase 9 (Non-Functional Requirements)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_UX_SPECIFICATION.md`, `BPS_WAVE_3D1_DESIGN_SYSTEM.md`, `BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md`, `BPS_WAVE_3D1_DATA_ARCHITECTURE.md`

---

## 1. Tujuan Dokumen

Dokumen ini menetapkan standar kualitas terukur (*measurable non-functional requirements*) untuk performa, aksesibilitas, keamanan, keandalan, desain responsif, dan kemudahan pemeliharaan **Lampung Insight**. Setiap target dilengkapi metode pengukuran objektif agar dapat diverifikasi secara otomatis maupun manual pada tahap pengujian (Wave 4G) sebelum peluncuran.

---

## 2. Kebutuhan Performa (*Performance Requirements*)

Pengguna di Provinsi Lampung mengakses situs melalui beragam kondisi jaringan (termasuk jaringan seluler 4G menengah dan komputer sekolah/instansi). Oleh karena itu, performa awal dan efisiensi pemuatan aset geospasial menjadi prioritas utama.

| ID | Kebutuhan Performa | Target Terukur | Metode Pengukuran |
|---|---|---|---|
| **NFR-P01** | *Largest Contentful Paint (LCP)* | `≤ 2,5` detik pada simulasi *Mobile Slow 4G* (`≤ 1,5` detik pada Desktop) di seluruh 7 halaman | Lighthouse CI / Web Vitals |
| **NFR-P02** | *Interaction to Next Paint (INP)* | `≤ 200` ms untuk seluruh interaksi utama (ganti indikator peta, ubah tahun peringkat, filter tabel 225 baris, pilih wilayah perbandingan) | Chrome DevTools Performance / Playwright trace |
| **NFR-P03** | *Cumulative Layout Shift (CLS)* | `≤ 0,10` (target ideal `≤ 0,05`) melalui *skeleton* bertinggi tetap dan *self-hosted fonts* | Lighthouse CI |
| **NFR-P04** | *First Contentful Paint (FCP)* & Skor Lighthouse Performance | `FCP ≤ 1,8` detik; skor Lighthouse Performance `≥ 90` (Desktop) dan `≥ 85` (Mobile) | Lighthouse CI pada 7 rute |
| **NFR-P05** | Anggaran Ukuran Aset Geospasial (*Optimized GeoJSON/TopoJSON*) | Transfer jaringan geometri tunggal 15 wilayah **`≤ 200 KB`** (Brotli/Gzip), turun drastis dari `~5,07 MB` jika 3 GeoJSON mentah dimuat terpisah | Audit *Network Tab* & laporan ukuran build CI |
| **NFR-P06** | *Lazy Loading* & *Code Splitting* | Pustaka **Apache ECharts** dan **Leaflet** tidak dimuat pada bundel JS inti halaman teks (`/metodologi`); aset peta dan geometri hanya diunduh ketika pengguna membuka `/peta-interaktif` atau menggulir mendekati peta tertanam | Analisis bundel Next.js (`@next/bundle-analyzer`) |
| **NFR-P07** | Kecepatan Render Grafik & Pengalihan Indikator Peta | Render awal grafik `< 300` ms; peralihan antar 3 indikator pada peta interaktif `< 200` ms tanpa permintaan jaringan geometri ulang | Pengujian performa otomatis (Playwright) |

---

## 3. Kebutuhan Aksesibilitas (*Accessibility — Target WCAG 2.2 AA*)

Lampung Insight menargetkan kepatuhan **WCAG 2.2 Level AA** secara praktis di seluruh 7 halaman, termasuk komponen grafik dan peta interaktif.

| ID | Kriteria Aksesibilitas | Target Terukur | Metode Verifikasi |
|---|---|---|---|
| **NFR-A01** | Audit Otomatis WCAG 2.2 AA | **`0` pelanggaran tingkat *Critical* dan *Serious*** pada seluruh 7 halaman serta status interaktif utama | `axe-core` / Playwright Accessibility Audit + Lighthouse Accessibility `≥ 95` |
| **NFR-A02** | Navigasi Keyboard Penuh | `100%` fitur (navigasi, pemilih tahun, chip perbandingan wilayah, seleksi 15 kabupaten/kota peta, tab, modal/laci mobile) dapat dioperasikan hanya dengan `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, dan panah; tidak ada *keyboard trap*; tersedia *Skip to Main Content link* | Uji manual keyboard *end-to-end* |
| **NFR-A03** | Indikator Fokus Terlihat (*Focus Visible*) | Setiap elemen interaktif menampilkan cincin fokus jelas (`≥ 2px` warna `#2875B8` dengan kontras `≥ 3:1` terhadap latar sekitar) | Inspeksi visual & uji keyboard |
| **NFR-A04** | Kontras Warna | Rasio kontras minimal **`4,5:1`** untuk teks normal (`< 18pt`), **`3,0:1`** untuk teks besar dan komponen UI/batas input; teks aksen Kesehatan wajib menggunakan varian gelap (`#8A5A0A`/`#683D05`), bukan `#D99A35` langsung di atas putih | Audit token warna (WebAIM / axe-core) |
| **NFR-A05** | Label Pembaca Layar & Semantik HTML5 | Seluruh halaman memakai *landmark* semantik (`<header>`, `<nav>`, `<main>`, `<footer>`), urutan heading berjenjang (`H1` tunggal per halaman), tombol ikon memiliki `aria-label`, dan perubahan dinamis (wilayah terpilih di peta / status *"Sitasi tersalin"*) diumumkan melalui `aria-live="polite"` | Uji pembaca layar (NVDA / VoiceOver) & audit DOM |
| **NFR-A06** | Interpretasi Tidak Bergantung pada Warna (*Non-Color Cues*) | Grafik multi-seri membedakan garis dengan simbol/pola titik; *scatter plot* membedakan observasi bertanda IQR dengan bentuk belah ketupat (`◇`) vs lingkaran (`○`); legenda peta menampilkan kode kelas `K1–K5` dan rentang angka; seluruh grafik & peta didampingi tabel data aksesibel | Tinjauan simulasi buta warna (*Deuteranopia/Protanopia/Tritanopia*) & cek komponen |
| **NFR-A07** | Alternatif Teks & Pengurangan Gerak | Seluruh grafik/peta memiliki ringkasan teks deskriptif (`aria-label`/deskripsi visual); seluruh transisi UI menghormati kueri media `prefers-reduced-motion: reduce` | Pengujian CSS media emulation |

---

## 4. Kebutuhan Keamanan (*Security Requirements*)

Meskipun arsitektur *static-first* secara alami meminimalkan permukaan serangan, kontrol keamanan berikut tetap wajib diterapkan secara disiplin:

| ID | Kebutuhan Keamanan | Target Terukur | Metode Verifikasi |
|---|---|---|---|
| **NFR-S01** | Nol Kredensial & API Key di Frontend / Repositori | **`0`** API key BPS, token rahasia, atau kredensial yang ditemukan pada kode frontend, artefak build `out/`, maupun riwayat commit | Pemindaian rahasia otomatis (*secret scanning*) pra-build |
| **NFR-S02** | Pengelolaan Variabel Lingkungan Aman | Variabel sensitif (seperti `BPS_API_KEY` untuk skrip ekstraksi data *offline*) hanya disimpan di `.env.local` (diabaikan `.gitignore`) dan tidak pernah diberi prefiks publik (`NEXT_PUBLIC_*`) | Audit konfigurasi `.gitignore` & kode sumber |
| **NFR-S03** | Tinjauan Dependensi (*Supply Chain Security*) | **`0` kerentanan tingkat *High* atau *Critical*** pada dependensi produksi; versi dikunci penuh pada `package-lock.json` | `npm.cmd audit --omit=dev` di pipeline CI |
| **NFR-S04** | Validasi Input & Pencegahan XSS | `100%` *query parameter* URL (`indikator`, `wilayah`, `bandingkan`, `pasangan`) dan input pencarian divalidasi terhadap *whitelist* ketat; larangan penggunaan `dangerouslySetInnerHTML` untuk data dinamis/input pengguna | Tinjauan kode (*code review*) & unit test validasi URL |
| **NFR-S05** | Konfigurasi Header Keamanan Hosting | Konfigurasi hosting produksi menerapkan HTTPS penuh (`HSTS`), `Content-Security-Policy` ketat (tanpa `unsafe-eval`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (atau `frame-ancestors 'none'`), dan `Referrer-Policy: strict-origin-when-cross-origin` | Inspeksi HTTP response headers pasca-staging |

---

## 5. Kebutuhan Keandalan (*Reliability & Data Integrity Requirements*)

| ID | Kebutuhan Keandalan | Target Terukur | Metode Verifikasi |
|---|---|---|---|
| **NFR-R01** | Integritas Data 100% (*Zero Discrepancy*) | `100%` angka yang tampil pada 7 halaman cocok persis dengan `lampung_insight_dataset.csv` dan `lampung_indicator_2025_joined.csv` hingga 2 desimal asli; lolos 8 gerbang validasi pra-publikasi (termasuk SHA-256) | Skrip validasi otomatis pra-build CI |
| **NFR-R02** | Penanganan Galat Santun (*Graceful Error States*) | Setiap modul visualisasi (grafik dan peta) dibungkus *Error Boundary* terisolasi sehingga kegagalan 1 komponen tidak melumpuhkan halaman; pesan galat ditulis dalam Bahasa Indonesia yang jelas dengan tombol pemulihan | Uji simulasi kegagalan jaringan/aset (Playwright route abort) |
| **NFR-R03** | Konsistensi Atribusi & Penyangkalan | `100%` halaman data menampilkan atribusi sumber BPS dan periode referensi statis (`2021–2025` / peta `2025`); `100%` tampilan peta menampilkan penyangkalan batas statistik Wilkerstat; `100%` tampilan korelasi menampilkan peringatan non-kausalitas | Pengujian otomatis E2E untuk keberadaan teks tata kelola wajib |
| **NFR-R04** | Pemversian & Kemampuan *Rollback* | Setiap rilis terhubung pada versi dataset *SemVer* (`manifest.json`) dan artefak build *immutable*, memungkinkan *rollback* ke versi stabil sebelumnya dalam `< 5` menit | Prosedur rilis CDN & verifikasi staging |

---

## 6. Kebutuhan Desain Responsif (*Responsive Design Requirements*)

| ID | Kategori Perangkat | Viewport Uji Wajib | Kriteria Kelulusan |
|---|---|---|---|
| **NFR-D01** | **Desktop** | `1440 × 900` px | Grid 12 kolom optimal; Peta Interaktif 65/35 *split layout*; daftar isi `/metodologi` *sticky* di kiri; tidak ada ruang kosong berlebih di atas `1440px` |
| **NFR-D02** | **Laptop** | `1280 × 800` px | Seluruh 7 menu navigasi tampil satu baris rapi tanpa terpotong; grafik dan peta terbaca dalam satu lipatan layar (*above the fold*) secara proporsional |
| **NFR-D03** | **Tablet** | `768 × 1024` px (potret) & `1024 × 768` px (lanskap) | Kartu KPI beralih mulus ke 2 kolom; kanvas peta penuh di atas dan panel detail di bawah; tidak ada *horizontal overflow* halaman |
| **NFR-D04** | **Mobile** | `375 × 812` px & `390 × 844` px | Menu laci navigasi aksesibel; `0 px` *horizontal scroll* pada tingkat halaman (tabel padat bergulir di dalam kontainernya sendiri); target sentuh minimal `44 × 44 px`; tombol pintas pilih wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`) tersedia pada Peta Interaktif |

---

## 7. Kebutuhan Kemudahan Pemeliharaan (*Maintainability Requirements*)

| ID | Kebutuhan Pemeliharaan | Target Terukur | Metode Verifikasi |
|---|---|---|---|
| **NFR-M01** | Arsitektur Modular & Struktur Direktori Jelas | Pemisahan tegas antara `data-pipeline/` (validasi & kompilasi), `src/components/ui/` (sistem desain), `src/components/charts/`, `src/components/map/`, `src/lib/data/` (kontrak & pemuat data), dan `src/app/` (7 rute halaman) | Tinjauan struktur repositori pada Wave 4A |
| **NFR-M02** | Kontrak Data Terdokumentasi (*Typed Data Contracts*) | `100%` berkas JSON/TopoJSON konsumsi frontend memiliki definisi tipe TypeScript (`strict: true`, `0` penggunaan `any` implisit) dan skema validasi konsisten dengan `BPS_WAVE_3D1_DATA_ARCHITECTURE.md` | `tsc --noEmit` & validasi skema JSON di CI |
| **NFR-M03** | Komponen Dapat Digunakan Ulang (*Reusable Components*) | Ketiga halaman indikator (`Kemiskinan`, `Pendidikan`, `Kesehatan`) memakai templat tata letak & komponen grafik bersama yang digerakkan oleh konfigurasi indikator sehingga perubahan gaya/atribusi cukup dilakukan di 1 tempat | Audit kode & *component inventory* |
| **NFR-M04** | Cakupan Pengujian Otomatis (*Automated Testing*) | - `100%` gerbang integritas data teruji otomatis<br>- `≥ 80%` cakupan unit test pada utilitas pemformatan angka ID, *whitelist* parameter URL, klasifikasi kelas *Fisher–Jenks*, dan agregasi klien<br>- Uji E2E minimal 1 alur kritis untuk masing-masing dari 7 halaman + audit aksesibilitas `axe-core` | Hasil eksekusi suite pengujian pada Wave 4G |
| **NFR-M05** | Dokumentasi Operasional | Tersedia panduan lokal singkat (termasuk catatan penggunaan `npm.cmd` pada Windows PowerShell) dan prosedur pembaruan dataset tahunan BPS | Tinjauan dokumentasi pada Wave 4G |
