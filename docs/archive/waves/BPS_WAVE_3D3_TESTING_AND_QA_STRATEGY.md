# Strategi Pengujian dan Penjaminan Mutu (*Testing & QA Strategy*) — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_TESTING_AND_QA_STRATEGY.md`  
**Fase:** Wave 3D.3 — Fase 12 (Testing and Quality Assurance Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`, `BPS_WAVE_3D3_DATA_CONTRACT.md`, `BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md`  
**Batasan Ruang Lingkup:** Menetapkan strategi dan pilihan alat pengujian untuk Wave 4. Tidak ada dependensi pengujian yang dipasang pada Wave 3D.3.

---

## 1. Piramida Pengujian dan Justifikasi Pemilihan Alat

| Lapisan Pengujian | Alat yang Direkomendasikan (Wave 4A) | Justifikasi Pemilihan | Target Kelulusan |
|---|---|---|---|
| **Build-Time Data Integrity** | Skrip TS/Node (`validate-data.ts`) | Berjalan sebelum `next build` secara *fail-closed* (`exit 1`); nol toleransi diskrepansi angka sumber | `100%` (8/8 gerbang lolos) |
| **Unit Testing** | **Vitest** | Eksekusi jauh lebih cepat dari Jest, dukungan TypeScript & ESM bawaan tanpa konfigurasi rumit | Cakupan `≥ 80%` pada `lib/` |
| **Integration Testing** | **Vitest + React Testing Library (RTL)** | Menguji komponen berdasarkan perilaku & peran aksesibel (`getByRole`, `getByLabelText`) persis seperti interaksi pengguna | `100%` skenario integrasi inti lolos |
| **End-to-End (E2E) & Visual** | **Playwright** | Menjalankan browser Chromium/WebKit nyata lintas 4 viewport (`1440`, `1280`, `768`, `375px`), mendukung intersepsi jaringan untuk uji *error state* & *snapshot* visual | `100%` alur kritis 7 halaman lolos |
| **Accessibility Testing** | **`@axe-core/playwright`** + Uji Manual Keyboard/SR | Memverifikasi WCAG 2.2 AA otomatis pada DOM terender lengkap (termasuk grafik & peta) | **`0`** pelanggaran *Critical* & *Serious* |

---

## 2. Ruang Lingkup Pengujian 7 Lapisan Wajib

### 2.1 Unit Testing (`web/tests/unit/`)
- **Fungsi DAL (`dataset-loader`, `indicator-queries`, `correlation-queries`):** Verifikasi jumlah baris (`225`), filter tahun & wilayah, ketiadaan mutasi objek, serta penanganan masukan tak valid.
- **Validasi Data (`validate-data`):** Uji positif pada dataset bersih + uji negatif terencana (baris kurang, duplikasi kunci, nilai null, satuan salah, tahun `2024` masuk ke bundel peta → wajib gagal).
- **Pemformatan Angka (`formatters.test.ts`):** `10.1 → "10,10"`, `-2.601333 → "−2,60 pp"`, `0.0000918 → "p < 0,001"`, `null → "Tidak tersedia"` (tidak pernah `"0,00"`).
- **Sortir, Peringkat & Filter:** Verifikasi arah peringkat Kemiskinan (terendah = `#1`) vs RLS/UHH (tertinggi = `#1`), penanganan *tie average rank* (`6.5`), dan tie-breaker abjad A–Z.
- **Whitelist Parameter URL (`query-params.test.ts`):** Uji parameter valid, parameter rusak/XSS (`?wilayah=<script>`), dan penolakan `?tahun=2022` pada `/peta-interaktif`.
- **Transformasi Opsi Grafik (`lib/charts/*.test.ts`):** Memastikan grafik batang Kemiskinan/RLS mulai dari `0`, *scatter plot* memiliki `0` seri garis regresi, dan grafik UHH memakai *Cleveland Dot Plot*.

### 2.2 Integration Testing (`web/tests/integration/`)
- Integrasi pemuatan JSON terkompilasi ke komponen halaman (`Beranda`, `IndicatorPageTemplate`, `Analisis Data`, `Metodologi`).
- Integrasi data DAL ke builder opsi ECharts dan ke komponen `ChartTableToggle`.
- Integrasi atribut 2025 + mock geometri 15 fitur ke `FisherJenksLegend`, `RegionDetailPanel`, dan `Tabel 15 Wilayah`.
- Integrasi `DownloadControl` (verifikasi `href` hanya mengarah ke daftar putih `/data/*` & `/geojson/*`, tidak pernah ke `raw`) dan sinkronisasi state URL.

### 2.3 End-to-End Testing (`web/tests/e2e/`)
- **Navigasi & Beranda:** Perpindahan antar seluruh 7 rute, indikator aktif `aria-current="page"`, *Quick Region Explorer* melompat ke `/peta-interaktif?wilayah=...`.
- **Halaman Indikator:** Ganti tahun `2021–2025` pada grafik peringkat, sorot 2 wilayah di tren, verifikasi catatan Seri Maret / RLS≠HLS / LF SP2020.
- **Peta Interaktif:** Ganti 3 indikator, verifikasi opsi `2021–2024` nonaktif (`disabled`), pilih `Kota Metro` lewat klik/combobox/tabel, verifikasi penyangkalan Wilkerstat tampil, klik `Reset`.
- **Analisis Data:** Ubah pilihan 2–4 wilayah (termasuk *empty state* `< 2`), ganti mode korelasi (*Pooled/Tahunan/Perubahan*), aktifkan toggle IQR, paginasi tabel 225 baris.
- **Unduhan & Mobile:** Verifikasi seluruh tautan unduh CSV/GeoJSON/Metadata mengembalikan HTTP `200`, *MobileMenuDrawer* pada `375×812` dengan `0 px` *horizontal overflow*, dan simulasi galat jaringan (`page.route(..., route => route.abort())`) memunculkan *ErrorBoundary* + *fallback* tabel utuh.

### 2.4 Visual Regression Testing (Playwright Baselines)
Tangkapan layar pembanding (*baseline screenshots*) ditetapkan pada `1440×900` (Desktop) dan `375×812` (Mobile) untuk 6 tampilan utama: (1) Beranda Hero + 3 KPI, (2) Halaman Kemiskinan Peringkat + Lollipop, (3) Halaman Kesehatan Dot Plot + Catatan LF SP2020, (4) Peta Interaktif *split* 65/35 + Legenda, (5) Analisis Data Matriks + Dumbbell + Scatter, dan (6) Mobile Navigation Drawer terbuka.

### 2.5 Accessibility Testing (`web/tests/a11y/`)
- Pemindaian `@axe-core/playwright` (`tags: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']`) di seluruh 7 rute + status *drawer*/tab terbuka (`0` pelanggaran *Critical* & *Serious*).
- Uji manual wajib Wave 4G: navigasi keyboard penuh tanpa mouse di 7 halaman, pembaca layar NVDA/VoiceOver pada Peta Interaktif & Analisis Data, dan audit kontras teks warna Amber `#8A5A0A`.

### 2.6 Data Integrity & Build Validation Gate (*Fail-Closed*)
Sebelum `next build` dijalankan (lokal maupun CI Cloudflare Pages), `npm.cmd run validate:data` memverifikasi:
- `15` wilayah, `3` indikator, `5` tahun (`2021–2025`), `225` observasi, `0` duplikat, `0` kombinasi hilang, SHA-256 cocok 100%, satuan & sumber benar, tahun peta terkunci `2025`, dan `0` berkas internal di `public/`.
- **Aturan Keras:** Kegagalan pada salah satu pemeriksaan langsung menggagalkan build (`exit code 1`) sehingga situs dengan data cacat tidak pernah dapat di-deploy.
