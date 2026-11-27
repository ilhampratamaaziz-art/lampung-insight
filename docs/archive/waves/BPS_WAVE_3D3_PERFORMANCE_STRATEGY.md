# Strategi Optimasi Performa — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md`  
**Fase:** Wave 3D.3 — Fase 8 (Performance Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`, `BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md`, `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md`

---

## 1. Target Performa yang Disetujui (*Approved Performance Budgets*)

| Metrik | Target Desktop | Target Mobile (*Slow 4G*) | Status Saat Ini (Wave 3D.3) |
|---|---|---|---|
| **LCP (*Largest Contentful Paint*)** | `≤ 1,5` detik | **`≤ 2,5` detik** | **Target — belum diuji** *(diukur di Wave 4G)* |
| **INP (*Interaction to Next Paint*)** | `≤ 100` ms | **`≤ 200` ms** | **Target — belum diuji** *(diukur di Wave 4G)* |
| **CLS (*Cumulative Layout Shift*)** | `≤ 0,05` | **`≤ 0,10`** | **Target — belum diuji** *(diukur di Wave 4G)* |
| **FCP (*First Contentful Paint*)** | `≤ 1,0` detik | `≤ 1,8` detik | **Target — belum diuji** |
| **Bundel JS Awal Halaman Teks (`/metodologi`)** | `≤ 100 KB` gzip | `≤ 100 KB` gzip | **Anggaran arsitektur** |
| **Transfer Geometri Peta Tunggal** | `≤ 200 KB` Brotli/Gzip | `≤ 200 KB` Brotli/Gzip | **Target kelayakan** *(baseline mentah terukur: `325,2 KB` gzip-9)* |

> **Kejujuran Pengukuran:** Seluruh angka di atas adalah **target dan anggaran desain**. Tidak ada metrik performa yang diklaim telah lolos sebelum kode produksi dibangun dan diukur nyata pada Wave 4G.

---

## 2. Evaluasi & Strategi 12 Area Performa

1. **Generasi Statis (*Static Generation / SSG*):** Seluruh 7 halaman diekspor menjadi HTML pra-render (`out/`), sehingga teks Hero, 3 Kartu KPI Beranda, definisi indikator, dan halaman Metodologi langsung tergambar pada *first paint* tanpa menunggu eksekusi JavaScript besar atau panggilan API server.
2. **Pengendalian Ukuran Bundel (*Bundle Size*):**
   - Menolak pustaka berat (`Plotly.js`, `MUI`, `Lodash`, `Moment.js`, `MapLibre GL JS` untuk v1).
   - Menggunakan impor modular `echarts/core` (*tree-shaking* hanya seri yang dipakai) sehingga bundel ECharts diperkirakan jauh lebih kecil dibanding impor penuh `echarts`.
   - Tidak memuat pustaka CSV parser (`papaparse`) di sisi klien karena parsing CSV dilakukan 100% saat *build* di Node.js/Python.
3. **Impor Dinamis (*Dynamic Imports & Route-Level Splitting*):**
   - `EChartsBase` dan `LeafletMapCanvas` dibungkus `next/dynamic(..., { ssr: false })`.
   - Halaman `/metodologi` mengunduh **`0 KB`** kode ECharts dan **`0 KB`** kode Leaflet.
   - Halaman `/analisis-data` mengunduh **`0 KB`** kode Leaflet.
4. **Pemuatan Modul Grafik (*Chart Module Loading*):**
   - Grafik di bawah lipatan layar (*below the fold*, seperti *lollipop* perubahan dan peta tertanam pada halaman indikator) dipicu pemuatannya via `IntersectionObserver` (`rootMargin: '200px'`) agar *main thread* saat *initial load* fokus pada konten atas.
5. **Pemuatan Geometri Peta (*GeoJSON/TopoJSON Loading*):**
   - Pemisahan 1 geometri tunggal + `45` baris atribut memangkas transfer dari `~1.005 KB` gzip-9 (3 GeoJSON tergabung) menjadi `≤ 200 KB` (target setelah pipeline TopoJSON 8 langkah pada Wave 4C/4F), serta di-cache di memori klien sehingga ganti indikator berlangsung `< 200 ms`.
6. **Optimasi Gambar (*Image Optimization*):**
   - Antarmuka *Editorial Civic Intelligence* tidak menggunakan foto Hero raster raksasa; ikon dan wordmark menggunakan SVG *inline* ringan (`< 5 KB` total). `images: { unoptimized: true }` ditetapkan demi kompatibilitas penuh `output: 'export'`.
7. **Pemuatan Font (*Font Loading*):**
   - `next/font/google` mengunduh `Plus Jakarta Sans` (bobot `600`, `700` saja) dan `Inter` (bobot `400`, `500`, `600`, `700`) saat build menjadi berkas WOFF2 lokal (`subset: ['latin']`, `display: 'swap'`), menghindari koneksi pihak ketiga dan menjaga `CLS ≤ 0,05`.
8. **Pengiriman CSS (*CSS Delivery*):**
   - Tailwind CSS *content-purged* menghasilkan satu berkas CSS ringkas (`target ≤ 20 KB` gzip); CSS Leaflet hanya diimpor oleh modul peta dinamis agar tidak membebani halaman non-peta.
9. **Minimisasi JavaScript Klien:**
   - Mempertahankan *Server Components* untuk seluruh struktur statis dan tabel dasar; membatasi `'use client'` hanya pada pulau interaktif (*Client Islands*).
   - Menghindari komputasi berat berulang di klien: kelas *Fisher–Jenks*, peringkat, rata-rata sederhana, dan korelasi sudah diprakomputasi saat build.
10. **Strategi Caching (Cloudflare Pages `public/_headers`):**
    - `/_next/static/*`: `Cache-Control: public, max-age=31536000, immutable` (ber-hash konten).
    - `/geojson/*` dan `/data/*`: `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` (atau menggunakan *query version* `?v=1.0.0`).
    - Halaman HTML (`/*.html`, `/`): `Cache-Control: public, max-age=0, must-revalidate` agar pembaruan dataset segera diterima pengguna.
11. **Kompresi Aset:** Mengandalkan kompresi **Brotli** dan **Gzip** otomatis pada edge Cloudflare Pages untuk seluruh aset teks (HTML, JS, CSS, JSON, CSV, GeoJSON, TopoJSON, SVG).
12. **Performa Perangkat Seluler (*Mobile Performance*):**
    - *Debounce* `ResizeObserver` grafik (`100ms`) dan pencarian tabel (`150ms`).
    - *Skeleton* bertinggi tetap sesuai dimensi asli tiap komponen (`KPI`, grafik `260–520px`, peta `320px`) agar elemen di bawahnya tidak meloncat saat *hydration*.
    - Paginasi default `15` baris pada Tabel 225 Observasi di `/analisis-data` untuk menjaga jumlah simpul DOM tetap ringan.

---

## 3. Metodologi Pengukuran & Verifikasi (Eksekusi Wave 4G)

1. **Analisis Bundel:** Menjalankan `@next/bundle-analyzer` untuk memverifikasi nol kebocoran ECharts/Leaflet ke halaman non-terkait dan memantau ukuran *First Load JS* tiap rute.
2. **Lighthouse CI (7 Rute × 2 Mode):** Mengukur `LCP`, `FCP`, `CLS`, `TBT`, dan skor Performance pada profil *Desktop* serta *Mobile Slow 4G* di lingkungan *preview* Cloudflare Pages.
3. **Pengukuran Interaksi INP & Peta (Playwright Trace):** Mengukur waktu nyata pengalihan indikator peta (`target < 200 ms`), perubahan tahun peringkat, dan filter tabel 225 baris.
4. **Audit Ukuran Transfer Jaringan:** Memverifikasi ukuran aktual Brotli/Gzip geometri web hasil pipeline 8 langkah di tab *Network* browser.
