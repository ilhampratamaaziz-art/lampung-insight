# WAVE 5B IMPLEMENTATION REPORT — LAMPUNG INSIGHT
## Above-the-Fold, Page Architecture, Deep-Link & Mobile Performance

**Direktori Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`  
**Tanggal Pelaksanaan:** 27 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Cakupan Gelombang:** **Wave 5B** — `AUD-03`, `AUD-04`, `AUD-05`, dan `AUD-11` (berdasarkan [FINAL_PRODUCT_AUDIT_REPORT.md](FINAL_PRODUCT_AUDIT_REPORT.md) dan melanjutkan [WAVE_5A_IMPLEMENTATION_REPORT.md](WAVE_5A_IMPLEMENTATION_REPORT.md))  
**Status Penyelesaian Wave 5B:** **PASS** *(seluruh 4 target Wave 5B terimplementasi dan terverifikasi penuh; 0 perubahan pada 225 observasi dataset, GeoJSON 2025, algoritma statistik, klasifikasi Fisher–Jenks, 91 berkas terlindungi, maupun 43 baseline SHA-256 historis)*

---

## 1. Ringkasan Perubahan

Wave 5B memfokuskan peningkatan langsung pada **pengalaman layar pertama (*above-the-fold*) peta interaktif**, **struktur informasi & pengurangan kepadatan vertikal lintas halaman**, **navigasi *deep-link* dan sinkronisasi URL dua arah**, serta **optimasi performa *main-thread* mobile**, tanpa melakukan *redesign* visual, tanpa menambah dependensi baru, dan tanpa mengubah satu pun angka sumber atau hasil statistik BPS.

Ringkasan capaian terverifikasi pasca-implementasi:
- **`AUD-03` — Peta Interaktif *Above the Fold* (PASS):** Kanvas peta koroplet di `/peta-interaktif/` naik `407 px` di Desktop `1440×900` (`mapTopY: 802 → 395 px`, area peta terlihat langsung meningkat dari `98 px` menjadi **`506 px` / `93,7%`** dari tinggi utuh `540 px` berdampingan dengan panel Detail Wilayah), tampil **100% utuh (`440/440 px`)** di Tablet `768×1024` (`0 → 440 px`), dan langsung terlihat di layar pertama Mobile `390×844` (`0 → 104 px`, arah utara + kontrol zoom + poligon utara Lampung tampak segera).
- **`AUD-04` — Pengurangan Kepadatan Vertikal & Duplikasi Konten (PASS):** Tinggi `/analisis-data/` turun **`20,6%`** di Desktop (`9.391 → 7.455 px`), **`28,2%`** di Mobile `390` (`17.938 → 12.872 px`), dan **`29,3%`** di Mobile `360` (`18.938 → 13.383 px`), dengan 5 grafik analitik naik `3.925 px` di Desktop (`6.127 → 2.202 px`); grafik pada 3 halaman indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`) naik `1.236–1.329 px` ke **`838 px`** di Desktop (judul seksi grafik terlihat langsung *above the fold*); Beranda (`/`) dipangkas `481 px` Desktop / `925 px` Mobile dengan menghapus seksi KPI duplikat ketiga tanpa kehilangan 1 pun insight, grafik, atau angka.
- **`AUD-05` — *Deep-Link* Lintas Indikator & Sinkronisasi URL Dua Arah (PASS):** Tautan baris tabel dari `/kemiskinan/`, `/pendidikan/`, dan `/kesehatan/` kini membawa `&indikator=kemiskinan|pendidikan|kesehatan` sehingga membuka peta pada lapisan indikator yang tepat; interaksi indikator/wilayah di peta tersinkronisasi dua arah dengan URL browser (`pushState` + `popstate` mendukung **Browser Back & Forward**), mempertahankan parameter tak terkait (seperti `utm_*`), dan menangani parameter wilayah tak valid secara aman tanpa mengubah indikator valid secara diam-diam.
- **`AUD-11` — Performa Mobile & Integrasi Pembanding Wilayah (PASS):** Payload HTML `/analisis-data/` berkurang **`−36,5 KB` (`−17,8%`: `205,2 KB → 168,7 KB`)**, skor Lighthouse Mobile *Slow 4G* `/analisis-data/` meningkat **`91 → 95`** (`TBT 372 ms → 252 ms`, **`−120 ms`**), dan optimasi proyeksi tunggal + *single-feature yielding* pada Leaflet membuat `/peta-interaktif/` tetap mencatat skor Mobile *Slow 4G* **`97` (`TBT 203 ms`)** meskipun seluruh 15 poligon *lossless* (`1,65 MB` GeoJSON) kini dirender *above the fold*. Tombol `"Bandingkan Wilayah"` pada `QuickRegionExplorer` Beranda kini meneruskan `?wilayah=<kodeBPS>` langsung ke `RegionalComparator` yang juga mendukung *collapsible selector* (`Ubah Wilayah (15)`) dan status `aria-pressed` pada preset.
- **Validasi Menyeluruh (PASS):** `typecheck` (`0` error), `lint` (`0` error/warning), `test:data` (`21/21`), `test:coverage` (`41/41`, `97,82%` statements `lib/`), `data:validate` (`8/8` gerbang LOLOS), `build` (`10/10` rute statis), `test:e2e` (`5/5`), `test:a11y` (`3/3`, `0` Critical/Serious WCAG 2.2 AA), Lighthouse Desktop **`100/100/100/100`** di seluruh 7 rute, Lighthouse Mobile *Slow 4G* **`95–97` Perf / `100` A11y / `100` BP / `100` SEO / `CLS 0`** di seluruh 7 rute, serta **`91/91` berkas terlindungi** dan **`43/43` SHA-256 baseline historis** cocok 100%.

---

## 2. File yang Diubah

Sebanyak **17 berkas kode & pengujian yang sudah ada** diperbarui secara terarah dan **1 berkas laporan baru** ([WAVE_5B_IMPLEMENTATION_REPORT.md](WAVE_5B_IMPLEMENTATION_REPORT.md)) dibuat. Tidak ada dependensi baru yang dipasang, tidak ada berkas dataset/GeoJSON yang dimodifikasi, dan ke-8 keluaran deterministik `prepare-data` tetap 100% identik secara kriptografis (SHA-256).

| # | Berkas | Cakupan AUD | Ringkasan Perubahan |
|---:|---|---|---|
| 1 | [web/lib/maps/map-config.ts](web/lib/maps/map-config.ts) | `AUD-05` | Tambah helper murni `toMapIndicatorParam`, `resolveMapRegionParam` (kode BPS, nama kanonik, nama administratif, slug), `parseMapSearchParams` (pertahankan indikator valid saat `wilayah` tak valid), dan `buildMapQueryUrl` (pertahankan parameter tak terkait & hash) |
| 2 | [web/components/layout/PageHeader.tsx](web/components/layout/PageHeader.tsx) | `AUD-03` | Tambah prop opsional `compact?: boolean` untuk padding & skala tipografi ringkas khusus halaman peta tanpa mengubah halaman lain |
| 3 | [web/components/pages/PageIntro.tsx](web/components/pages/PageIntro.tsx) | `AUD-03` | Tambah prop opsional `compact?: boolean` dan `wide?: boolean` agar header `/peta-interaktif/` ringkas di *above-the-fold* |
| 4 | [web/app/peta-interaktif/page.tsx](web/app/peta-interaktif/page.tsx) | `AUD-03` | Aktifkan `compact` & `wide` pada `PageIntro`; ganti seksi ber-heading duplikat di atas peta dengan `<section id="kanvas-peta" aria-labelledby="kanvas-peta-heading">` dan `<h2 className="sr-only">` agar hierarki heading `h1 → h2 → h3` tetap valid WCAG & Lighthouse |
| 5 | [web/components/maps/InteractiveMapExplorer.tsx](web/components/maps/InteractiveMapExplorer.tsx) | `AUD-03`, `AUD-05`, `AUD-11` | Rampingkan *Control Bar* (`sr-only` label combobox, kontrol indikator + kunci 2025 + pencarian wilayah + tombol cepat dalam 1 kartu padat); pindahkan `FisherJenksLegend` tepat di bawah kanvas peta; implementasikan sinkronisasi URL 2 arah (`pushState` + `popstate` + `Escape`) tanpa *render loop*; tunda mount Leaflet 1 `requestAnimationFrame` saat *in-view* |
| 6 | [web/components/maps/LeafletMapCanvas.tsx](web/components/maps/LeafletMapCanvas.tsx) | `AUD-11` | Hitung `LatLngBounds` langsung dari koordinat MultiPolygon dan panggil `map.fitBounds()` **sebelum** menambah layer (nol *double-projection*); tambah fitur secara bertahap 1 fitur per *macrotask* (`setTimeout(resolve, 0)`) + hindari re-style ganda pasca-load awal melalui `lastStyledKeyRef` |
| 7 | [web/components/pages/DataTable.tsx](web/components/pages/DataTable.tsx) | `AUD-05` | Teruskan prop `indicatorId` ke `InteractiveDataTable` |
| 8 | [web/components/pages/InteractiveDataTable.tsx](web/components/pages/InteractiveDataTable.tsx) | `AUD-05` | Tambah prop opsional `indicatorId?: IndicatorId`; perbarui tautan baris peta menjadi `/peta-interaktif/?wilayah=${kode}&indikator=${toMapIndicatorParam(indicatorId)}` |
| 9 | [web/components/pages/IndicatorDetailTemplate.tsx](web/components/pages/IndicatorDetailTemplate.tsx) | `AUD-04` | Urutkan ulang alur halaman indikator menjadi `Ringkasan KPI → Grafik Interaktif → Alur Analisis (6 Poin) → Tabel 2021–2025 → Perbandingan Wilayah → Definisi BPS → Unduh Data` serta sinkronkan urutan `SectionJumpNav` |
| 10 | [web/app/page.tsx](web/app/page.tsx) | `AUD-04` | Hilangkan seksi KPI duplikat ketiga (`#sorotan-data`), integrasikan ringkasan perubahan 2021–2025 + `Catatan Interpretasi Statistik` + tautan ke `/analisis-data/#ringkasan-tren` secara ringkas di dalam `#ringkasan-indikator` |
| 11 | [web/app/analisis-data/page.tsx](web/app/analisis-data/page.tsx) | `AUD-04`, `AUD-11` | Gabungkan `#ringkasan-tren` & `#ringkasan-gap` dalam 1 grid 3 kartu terpadu (dengan anchor `id="ringkasan-gap"` tetap aktif); promosikan `#visualisasi-analitik` (5 grafik ECharts) di atas tabel korelasi/sensitivitas; ganti duplikasi penuh 6 kartu insight menjadi *Analytical Synthesis Bridge* 3 kartu ringkas yang menaut ke `/#insight-dan-solusi` |
| 12 | [web/components/pages/QuickRegionExplorer.tsx](web/components/pages/QuickRegionExplorer.tsx) | `AUD-05`, `AUD-11` | Perbarui tautan `"Bandingkan Wilayah"` menjadi `/analisis-data/?wilayah=${activeProfile.bpsCode}#pembanding-wilayah` |
| 13 | [web/components/pages/RegionalComparator.tsx](web/components/pages/RegionalComparator.tsx) | `AUD-04`, `AUD-05`, `AUD-11` | Tambah dukungan *incoming deep-link* `?wilayah=` secara *hydration-safe*; tambahkan memoized `activePresetId` + `aria-pressed` pada tombol preset; ganti dinding 15 tombol wilayah selalu terbuka menjadi chip wilayah aktif yang bisa dihapus + panel lipat `"Ubah Wilayah (15)"` (otomatis terbuka bila `< 2` wilayah terpilih) |
| 14 | [web/components/pages/DeferredChartSlots.tsx](web/components/pages/DeferredChartSlots.tsx) | `AUD-11` | Perketat `rootMargin` dari `"120px"` → `"40px"` dan beri *stagger* `48 ms` antar-tahap (`1 → 2 → 3`) agar inisialisasi ECharts tidak menumpuk dalam 1 *long task* |
| 15 | [web/components/charts/EChartsRenderer.tsx](web/components/charts/EChartsRenderer.tsx) | `AUD-11` | Sisipkan yield 1 *macrotask* (`setTimeout(..., 0)`) sebelum `echarts.init()` agar React commit dan inisialisasi canvas tidak menyatu menjadi *long task* tunggal |
| 16 | [web/tests/unit/lib-charts-maps.test.ts](web/tests/unit/lib-charts-maps.test.ts) | `AUD-05` | Tambah unit test untuk `toMapIndicatorParam`, `resolveMapRegionParam`, `parseMapSearchParams`, dan `buildMapQueryUrl` |
| 17 | [web/tests/integration/components.test.tsx](web/tests/integration/components.test.tsx) & [web/tests/e2e/app.spec.ts](web/tests/e2e/app.spec.ts) | `AUD-05`, `AUD-11` | Tambah tes integrasi tautan peta 3 indikator & `QuickRegionExplorer` `?wilayah=`, serta tes E2E Playwright *deep-link* `/pendidikan/` → `/peta-interaktif/` + sinkronisasi URL 2 arah + Browser Back/Forward |
| 18 | [WAVE_5B_IMPLEMENTATION_REPORT.md](WAVE_5B_IMPLEMENTATION_REPORT.md) | Laporan | Laporan akhir implementasi dan validasi Wave 5B (berkas baru) |

---

## 3. Hasil `AUD-03` — Peta Interaktif *Above the Fold* (`/peta-interaktif/`)

**Status: PASS**

### Perubahan Tata Letak yang Diterapkan
1. Header halaman `/peta-interaktif/` memakai mode ringkas (`compact` + `wide` pada `PageIntro` dan `PageHeader`) tanpa menghilangkan judul `<h1>`, breadcrumb, deskripsi, atau badge `Referensi Peta: 2025 · Wilkerstat 2025 Periode 1`.
2. Seksi ber-heading duplikat (`"Peta Koroplet 15 Kabupaten/Kota Provinsi Lampung (2025)"`) yang sebelumnya memakan `~140 px` di atas *Control Bar* diubah menjadi `<section id="kanvas-peta" aria-labelledby="kanvas-peta-heading">` dengan `<h2 id="kanvas-peta-heading" className="sr-only">` agar urutan semantik `h1 → h2 → h3` tetap utuh.
3. *Control Bar* diringkas menjadi 1 kartu padat 2 baris (Baris 1: 3 tombol indikator + kunci tahun 2025–2021; Baris 2: combobox 15 wilayah berlabel `sr-only` + 3 tombol cepat wilayah kecil + tombol Reset), sementara `FisherJenksLegend` dipindahkan tepat di bawah kanvas peta di dalam kolom peta (`lg:col-span-8`).
4. **Tidak ada pengurangan ukuran peta** (`h-85` = `340 px` Mobile, `h-110` = `440 px` Tablet, `h-135` = `540 px` Desktop tetap utuh), seluruh 15 poligon BPS Wilkerstat 2025, arah utara, skala `50 km`, kontrol zoom `+/−/100%` (`≥ 44×44 px`), legenda interaktif 5 kelas Fisher–Jenks, banner pola spasial, panel detail/tabel, dan penyangkalan hukum batas pemetaan statistik tetap lengkap.

### Pengukuran Aktual Sebelum vs Sesudah (`/peta-interaktif/`)

| Viewport | `mapTopY` Sebelum | `mapTopY` Sesudah | Perubahan Posisi | Tinggi Kanvas Peta | Area Peta Terlihat *Above the Fold* (Sebelum → Sesudah) | `scrollHeight` (Sebelum → Sesudah) | Overflow |
|---|---:|---:|---:|---:|---|---|---:|
| **Desktop (`1440×900`)** | `802 px` | **`395 px`** | `−407 px` | `540 px` (`100%` utuh) | `98 px` (`18,1%`) → **`506 px` (`93,7%`)** | `4.561 → 4.234 px` (`−327 px`) | `0 px` |
| **Tablet (`768×1024`)** | `1.112 px` | **`581 px`** | `−531 px` | `440 px` (`100%` utuh) | `0 px` (`0%`) → **`440 px` (`100%` utuh)** | `6.403 → 6.018 px` (`−385 px`) | `0 px` |
| **Mobile (`390×844`)** | `1.575 px` | **`741 px`** | `−834 px` | `340 px` (`100%` utuh) | `0 px` (`0%`) → **`104 px` (`30,6%`)** | `8.334 → 7.856 px` (`−478 px`) | `0 px` |
| **Mobile (`360×800`)** | `1.675 px` | **`791 px`** | `−884 px` | `340 px` (`100%` utuh) | `0 px` (`0%`) → **`10 px`** *(tepi peta langsung di bawah kontrol)* | `8.563 → 8.052 px` (`−511 px`) | `0 px` |

*(Catatan teknis pengukuran: pada kondisi `Sebelum` di Tablet/Mobile, kanvas Leaflet belum termuat karena berada jauh di bawah lipatan layar, sehingga tinggi kontainer placeholder yang tercatat oleh skrip baseline adalah `671–699 px`. Pada kondisi `Sesudah`, peta Leaflet langsung termuat dan diukur langsung pada `.li-leaflet-map` dengan tinggi presisi `540 px` / `440 px` / `340 px`.)*

---

## 4. Hasil `AUD-04` — Kepadatan Vertikal & Duplikasi Konten

**Status: PASS**

### Perbaikan Arsitektur Konten per Halaman
1. **Beranda (`/`):** Menghapus seksi pengulangan KPI ketiga (`#sorotan-data`) yang mengulang rata-rata 3 indikator untuk ketiga kalinya. Ringkasan perubahan 2021–2025, `Catatan Interpretasi Statistik` (*unweighted mean* & non-kausalitas), serta tautan langsung menuju tabel tren & gap 6 desimal di `/analisis-data/#ringkasan-tren` diintegrasikan ke dalam `#ringkasan-indikator`.
2. **Analisis Data (`/analisis-data/`):**
   - Menggabungkan `#ringkasan-tren` dan `#ringkasan-gap` menjadi 1 grid terpadu 3 kartu (`id="ringkasan-gap"` tetap dipertahankan untuk kompatibilitas tautan jangkar).
   - Mempromosikan seksi **`#visualisasi-analitik` (5 grafik ECharts)** lebih tinggi (tepat di bawah Tren & Gap, sebelum tabel korelasi & uji sensitivitas yang padat).
   - Mengganti duplikasi penuh 6 kartu `InsightsAndRecommendations mode="full"` (yang sebelumnya menyalin utuh konten Beranda) dengan *Analytical Synthesis Bridge* 3 kartu ringkas berbasis data yang menaut balik ke `/#insight-dan-solusi`.
   - Merampingkan pemilih 15 wilayah pada `RegionalComparator` menjadi barisan chip wilayah aktif (dapat dihapus langsung) + tombol lipat aksesibel **`Ubah Wilayah (15)`** (otomatis terbuka bila pengguna mengosongkan pilihan hingga `< 2` wilayah).
3. **Halaman Indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`):** Mempromosikan 3 grafik ECharts (`#visualisasi-tren`) tepat di bawah kartu KPI (`#ringkasan-kpi`), sebelum narasi alur analisis 6 poin, tabel 2021–2025, perbandingan wilayah, definisi BPS, dan unduhan data. Urutan `SectionJumpNav` disinkronkan 100%.

### Perbandingan Tinggi Halaman, Posisi Grafik & Ukuran HTML (Sebelum vs Sesudah)

| Halaman | Desktop `1440×900` (`scrollHeight`) | Tablet `768×1024` (`scrollHeight`) | Mobile `390×844` (`scrollHeight`) | Mobile `360×800` (`scrollHeight`) | Posisi Seksi Grafik Desktop (`chartSectionTopY`) | Posisi Seksi Grafik Mobile `390` | Ukuran HTML Statis |
|---|---|---|---|---|---|---|---|
| **`/` (Beranda)** | `5.838 → 5.357 px` (`−8,2%`) | `9.235 → 8.516 px` (`−7,8%`) | `13.044 → 12.119 px` (`−7,1%`) | `13.740 → 12.776 px` (`−7,0%`) | — | — | `131,0 → 123,4 KB` (`−5,8%`) |
| **`/analisis-data/`** | `9.391 → 7.455 px` (**`−20,6%`**) | `14.325 → 10.893 px` (**`−24,0%`**) | `17.938 → 12.872 px` (**`−28,2%`**) | `18.938 → 13.383 px` (**`−29,3%`**) | `6.127 → 2.202 px` (**`−3.925 px`**) | `13.074 → 3.560 px` (**`−9.514 px`**) | `205,2 → 168,7 KB` (**`−17,8%`**) |
| **`/kemiskinan/`** | `7.088 → 7.048 px` (`−0,6%`) | `8.606 → 8.590 px` (`−0,2%`) | `11.386 → 11.370 px` (`−0,1%`) | `11.823 → 11.807 px` (`−0,1%`) | `2.074 → 838 px` (**`−1.236 px`**) | `4.150 → 1.469 px` (**`−2.681 px`**) | `134,6 → 135,0 KB` (`+0,3%`) |
| **`/pendidikan/`** | `7.162 → 7.122 px` (`−0,6%`) | `8.598 → 8.582 px` (`−0,2%`) | `11.428 → 11.412 px` (`−0,1%`) | `11.784 → 11.768 px` (`−0,1%`) | `2.167 → 838 px` (**`−1.329 px`**) | `4.235 → 1.413 px` (**`−2.822 px`**) | `135,4 → 135,8 KB` (`+0,3%`) |
| **`/kesehatan/`** | `7.162 → 7.122 px` (`−0,6%`) | `8.626 → 8.610 px` (`−0,2%`) | `11.388 → 11.372 px` (`−0,1%`) | `11.939 → 11.923 px` (`−0,1%`) | `2.167 → 838 px` (**`−1.329 px`**) | `4.240 → 1.440 px` (**`−2.800 px`**) | `136,4 → 136,8 KB` (`+0,3%`) |
| **`/peta-interaktif/`** | `4.561 → 4.234 px` (`−7,2%`) | `6.403 → 6.018 px` (`−6,0%`) | `8.334 → 7.856 px` (`−5,7%`) | `8.563 → 8.052 px` (`−6,0%`) | — | — | `135,1 → 134,4 KB` (`−0,5%`) |
| **`/metodologi/`** | `7.865 → 7.865 px` (`0%`) | `9.884 → 9.884 px` (`0%`) | `15.152 → 15.152 px` (`0%`) | `15.879 → 15.879 px` (`0%`) | — | — | `158,3 → 158,3 KB` (`0%`) |

---

## 5. Hasil `AUD-05` — *Deep-Link* & Sinkronisasi URL Dua Arah

**Status: PASS**

Seluruh skenario *deep-link* dan riwayat browser diuji secara otomatis di unit test (`lib-charts-maps.test.ts`), integrasi JSDOM (`components.test.tsx`), Playwright E2E (`app.spec.ts`), serta pengujian browser langsung (`measure_and_capture.mjs --phase after`):

| Skenario Uji | URL / Aksi | Hasil Aktual Terverifikasi | Status |
|---|---|---|---|
| **Tabel `/pendidikan/` → Peta** | Klik baris Kota Metro (`1872`) | Menuju `/peta-interaktif/?wilayah=1872&indikator=pendidikan`; tombol `Pendidikan — RLS` `aria-pressed="true"`; panel detail menampilkan `11,19 Tahun` & `BPS 1872` | **PASS** |
| **Tabel `/kesehatan/` → Peta** | Klik baris Kota Bandar Lampung (`1871`) | Menuju `/peta-interaktif/?wilayah=1871&indikator=kesehatan`; tombol `Kesehatan — UHH` `aria-pressed="true"`; panel detail menampilkan Bandar Lampung | **PASS** |
| **Tabel `/kemiskinan/` → Peta** | Klik baris Kab. Lampung Utara (`1806`) | Menuju `/peta-interaktif/?wilayah=1806&indikator=kemiskinan`; tombol `Kemiskinan (%)` `aria-pressed="true"`; panel detail menampilkan Lampung Utara (`15,78%`) | **PASS** |
| **Sinkronisasi URL 2 Arah + Preservasi Query Lain** | Buka `/peta-interaktif/?utm_test=1` → klik `Pendidikan — RLS` → klik `Metro` → klik `Kesehatan — UHH` | URL berubah presisi: `?utm_test=1&indikator=pendidikan` → `?utm_test=1&indikator=pendidikan&wilayah=1872` → `?utm_test=1&indikator=kesehatan&wilayah=1872` (`utm_test=1` utuh, `0` render loop) | **PASS** |
| **Browser Back (`popstate`)** | Tekan tombol Back browser 1× | URL kembali ke `?utm_test=1&indikator=pendidikan&wilayah=1872`, tab `Pendidikan — RLS` kembali `aria-pressed="true"`, panel detail kembali menampilkan `11,19 Tahun` | **PASS** |
| **Browser Forward (`popstate`)** | Tekan tombol Forward browser 1× | URL maju kembali ke `?utm_test=1&indikator=kesehatan&wilayah=1872`, tab `Kesehatan — UHH` kembali `aria-pressed="true"`, panel detail kembali menampilkan `75,86 Tahun` | **PASS** |
| **Parameter `wilayah` Tidak Valid, `indikator` Valid** | Buka `/peta-interaktif/?indikator=kesehatan&wilayah=9999` | Indikator valid `Kesehatan — UHH` **tetap dipertahankan** (`aria-pressed="true"`) + notice informatif tampil tanpa memutus peta | **PASS** |
| **Parameter Ganda Tidak Valid** | Buka `/peta-interaktif/?wilayah=9999&indikator=bad` | Fallback aman ke Kemiskinan 2025 + notice informatif + 15 poligon tetap terender utuh | **PASS** |
| **Beranda `QuickRegionExplorer` → `RegionalComparator`** | Pilih Bandar Lampung (`1871`) → klik `"Bandingkan Wilayah"` | Tautan `/analisis-data/?wilayah=1871#pembanding-wilayah` membuka `RegionalComparator` dengan Bandar Lampung (`BPS 1871`) otomatis masuk daftar perbandingan | **PASS** |

---

## 6. Hasil `AUD-11` — Optimasi Performa Mobile & Alur Pembanding Wilayah

**Status: PASS**

### Optimasi Teknis yang Diterapkan (0 Dependensi Baru, 0 Perubahan Data)
1. **Pengurangan DOM & HTML `/analisis-data/`:** Menghapus duplikasi penuh 6 kartu insight dan melipat dinding 15 tombol wilayah `RegionalComparator` menurunkan ukuran HTML `/analisis-data/` sebesar **`−36,5 KB` (`−17,8%`)** dari `205,2 KB` menjadi `168,7 KB`, serta mengurangi jumlah node DOM awal di mobile.
2. **Eliminasi *Double-Projection* & Pemecahan *Long Task* pada Leaflet (`LeafletMapCanvas.tsx`):**
   - Setelah membawa peta *above the fold* (`AUD-03`), uji Lighthouse pertama mendeteksi bahwa pemuatan langsung GeoJSON `1,65 MB` (*lossless* 15 `MultiPolygon`) pada *Slow 4G* (CPU `4×` throttling) sempat memicu TBT `816 ms` (Perf `80`), karena `geoLayer.addData()` memproyeksikan seluruh 15 fitur secara sinkron pada `zoom: 8` lalu `map.fitBounds()` memproyeksikan ulang seluruh 15 fitur sekaligus secara sinkron, diikuti `useEffect` yang menjalankan `setStyle` + `setTooltipContent` ganda pasca-`loadState === "ready"`.
   - Solusi: `computeCollectionBounds()` menghitung batas koordinat secara murni (`~2 ms`) dan memanggil `map.fitBounds()` **sebelum** layer ditambahkan (proyeksi tunggal), setiap fitur ditambahkan 1 per 1 dengan yield *macrotask* (`setTimeout(resolve, 0)`), dan `lastStyledKeyRef` mencegah re-style ganda saat inisialisasi.
   - Dampak terukur di Lighthouse Mobile *Slow 4G*: TBT `/peta-interaktif/` turun drastis dari **`816 ms` → `689 ms` → `203 ms` (`−75,1%`)**, dan skor Performance melonjak **`80 → 83 → 97`** dengan seluruh 15 poligon *lossless* tetap tampil *above the fold*!
3. **Stagger & Yield Inisialisasi ECharts (`DeferredChartSlots.tsx`, `EChartsRenderer.tsx`):** Memperketat `rootMargin` (`120px → 40px`), memberi jeda *stagger* `48 ms` antar-tahap grafik, dan menyisipkan yield 1 *macrotask* sebelum `echarts.init()` agar grafik yang kini berada lebih tinggi di halaman indikator tetap mempertahankan **Desktop Perf `100`** dan **Mobile *Slow 4G* Perf `95–97`**.
4. **Integrasi `QuickRegionExplorer` → `RegionalComparator`:** Mendukung `?wilayah=` secara *hydration-safe* serta status aktif `aria-pressed` pada 3 tombol preset cepat.
5. **Isolasi Bundel `/metodologi/` Terjaga:** Verifikasi E2E mengonfirmasi **`0 KB`** ECharts dan **`0 KB`** Leaflet dimuat di `/metodologi/`.

---

## 7. Screenshot Sebelum & Sesudah

Sebanyak **26 tangkapan layar aktual** (`13` sebelum + `13` sesudah) direkam secara otomatis melalui Playwright Chromium pada *production static build* (`web/out/` + `_headers` CSP + Brotli/Gzip) dan diinspeksi secara visual langsung untuk seluruh halaman terdampak pada 4 viewport (`1440×900`, `768×1024`, `390×844`, dan `360×800`).

**Lokasi Penyimpanan Bukti Visual (Direktori Kerja Sesi, di luar repositori agar repo tetap bersih):**
- Sebelum: `C:\Users\ADVAN\.gemini\antigravity\brain\a77dadd3-f470-424d-8c44-e33c08d5315b\scratch\wave_5b\before\`
- Sesudah: `C:\Users\ADVAN\.gemini\antigravity\brain\a77dadd3-f470-424d-8c44-e33c08d5315b\scratch\wave_5b\after\`

| Pasangan Screenshot (Sebelum & Sesudah) | Perubahan Visual Terverifikasi |
|---|---|
| `desktop-1440-peta-interaktif.png` | **Sebelum:** Hanya ujung utara peta (`98 px`) terlihat di tepi bawah setelah header + seksi duplikat + 2 baris kontrol + legenda. **Sesudah:** Hampir seluruh peta Lampung (`506/540 px`), 15 poligon, arah utara, kontrol zoom, dan kartu `Detail Wilayah` lengkap tampil *above the fold*. |
| `tablet-768-peta-interaktif.png` | **Sebelum:** `0 px` peta terlihat (layar penuh terisi header, heading duplikat, kontrol, dan legenda). **Sesudah:** `100%` kanvas peta (`440/440 px`) beserta skala `50 km`, arah utara, dan kontrol zoom tampil utuh pada layar pertama. |
| `mobile-390-peta-interaktif.png` & `mobile-360-peta-interaktif.png` | **Sebelum:** Bahkan dropdown wilayah tidak terlihat pada layar pertama (`0 px` peta). **Sesudah:** Seluruh bar kontrol + bagian atas kanvas peta (`104 px` di `390×844` menampilkan arah utara, tombol `+/−`, dan poligon utara; `10 px` di `360×800`) langsung terlihat tanpa *overflow*. |
| `desktop-1440-analisis-data.png`, `tablet-768-analisis-data.png`, `mobile-390-analisis-data.png` | **Sebelum:** Dinding 15 tombol wilayah memenuhi bagian atas `RegionalComparator` sehingga baris pertama tabel perbandingan terdorong ke bawah. **Sesudah:** Chip wilayah aktif yang ringkas + tombol `"Ubah Wilayah (15)"` membuat tabel pembanding dan *sparkline* langsung terlihat di layar pertama Desktop; seluruh tinggi halaman jauh lebih ringkas. |
| `desktop-1440-kemiskinan.png`, `tablet-768-kemiskinan.png`, `mobile-390-kemiskinan.png` | **Sebelum:** Setelah 4 kartu KPI, pengguna bertemu blok teks panjang alur analisis 6 poin sebelum mencapai grafik (`2.074 px`). **Sesudah:** Judul seksi `Visualisasi Tren, Perbandingan Wilayah & Gap` langsung muncul di tepi bawah layar pertama Desktop (`838 px`), mempersingkat jalan menuju grafik ECharts. |
| `desktop-1440-beranda.png`, `tablet-768-beranda.png`, `mobile-390-beranda.png` | Hero *Deep Maritime Navy*, Scorecard 2025, `Dari Data ke Insight, Dari Insight ke Solusi`, dan tata letak responsif tetap utuh tanpa regresi visual; seksi KPI berulang ke-3 di bawah halaman telah dihapus rapi. |

---

## 8. Hasil Pengujian Teknis

Seluruh perintah berikut dieksekusi segar **setelah edit kode terakhir** (`LeafletMapCanvas.tsx`) pada `web/` dan seluruhnya selesai dengan *exit code* `0`:

| Pemeriksaan | Perintah (`web/`) | Hasil Aktual Terverifikasi | Status |
|---|---|---|---|
| **TypeScript Strict** | `npm.cmd run typecheck` | `0` error | **PASS** |
| **ESLint Flat Config** | `npm.cmd run lint` | `0` error, `0` warning | **PASS** |
| **Data Integration Tests** | `npm.cmd run test:data` | **`21/21` PASS** (5 suites, `2,17 s`) | **PASS** |
| **Vitest Unit & Integration + Coverage** | `npm.cmd run test:coverage` | **`41/41` PASS** (4 files, `5,99 s`); Cakupan `lib/`: **`97,82%` Stmts / `86,46%` Branch / `100%` Funcs / `97,97%` Lines** *(catatan: warning non-blocking Vite ESM/CJS pada `vitest.config.ts` dari sebelum Wave 5B)* | **PASS** |
| **8 Fail-Closed Data Gates** | `npm.cmd run data:validate` | **`8/8` Gates LOLOS** (`0` fatal issues) | **PASS** |
| **Production Static Build** | `npm.cmd run build` | `data:prepare` + `data:validate` + Next.js 16.4.6 Turbopack compiled `3,7 s`, TypeScript `4,6 s`, **`10/10` rute statis** dalam `1,69 s`, `0` error/warning | **PASS** |

---

## 9. Hasil Pengujian Browser

Seluruh uji browser dijalankan terhadap hasil produksi statis `web/out/` menggunakan server lokal ber-`_headers` CSP produksi + kompresi Brotli/Gzip:

| Suite Pengujian Browser | Perintah / Skrip | Cakupan & Hasil Aktual | Status |
|---|---|---|---|
| **Playwright E2E Suite** | `npm.cmd run test:e2e` | **`5/5` PASS** (`55,7 s`): 7 rute HTTP `200` dengan header CSP/HSTS/`X-Frame-Options` & `0` external request, `0` console/page error, isolasi bundel `/metodologi/` (`0` ECharts/Leaflet), 4 unduhan publik HTTP `200`, alur interaktif Kemiskinan/Analisis/Peta + *deep-link* `/pendidikan/` → Peta + URL 2 arah + Back/Forward, simulasi gagal jaringan GeoJSON (`MapErrorState` + tabel fallback utuh), dan QA responsif `0 px` *horizontal overflow* di **6 viewport** (`1440×900`, `1280×800`, `768×1024`, `1024×768`, `375×812`, `390×844`) + mobile drawer | **PASS** |
| **Playwright WCAG 2.2 AA** | `npm.cmd run test:a11y` | **`3/3` PASS** (`35,9 s`): **`0` Critical & `0` Serious** pelanggaran `axe-core` WCAG 2.2 AA di seluruh 7 rute dan state interaktif (mobile drawer terbuka + wilayah peta terpilih); navigasi keyboard (`Skip Link`, `Escape` reset peta), target sentuh kontrol peta & menu `≥ 44×44 px`, `prefers-reduced-motion`, dan 3 tabel alternatif `<details>` untuk grafik | **PASS** |
| **Pengukuran Layout, Screenshot & Deep-Link Matrix** | `measure_and_capture.mjs --phase after` | **`0` console errors**, **`0` page errors**, **`0 px` overflow** di 7 rute × 4 viewport (`28/28` kombinasi, termasuk `360×800`), seluruh `25/25` asersi *deep-link*, Back/Forward, parameter tak valid, dan `QuickRegionExplorer` → `RegionalComparator` terverifikasi **true** | **PASS** |

---

## 10. Hasil Lighthouse (Desktop & Mobile *Slow 4G*)

Dijalankan melalui `npm.cmd run audit:lighthouse` (Brotli/Gzip + `_headers`, Desktop 1× + Mobile *Slow 4G* median 3× per rute pada Chrome lokal, Node `v26.12.1`), dibandingkan langsung terhadap baseline [FINAL_PRODUCT_AUDIT_REPORT.md](FINAL_PRODUCT_AUDIT_REPORT.md) (§6.2):

### 10.1 Lighthouse Desktop (`1350×940`, 1× CPU, 40 ms RTT)

| Rute | Baseline (Perf/A11y/BP/SEO) | **Wave 5B (Perf/A11y/BP/SEO)** | Wave 5B FCP / LCP / TBT / CLS | Status |
|---|---|---|---|---|
| `/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `328 ms` / `328 ms` / `0 ms` / `0` | **PASS** |
| `/kemiskinan/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `307 ms` / `307 ms` / `68,5 ms` / `0` | **PASS** |
| `/pendidikan/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `299 ms` / `299 ms` / `65,5 ms` / `0` | **PASS** |
| `/kesehatan/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `284 ms` / `600 ms` / `3 ms` / `0` | **PASS** |
| `/peta-interaktif/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `304 ms` / `304 ms` / `0 ms` / `0` | **PASS** |
| `/analisis-data/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `284 ms` / `610 ms` / `8 ms` / `0` | **PASS** |
| `/metodologi/` | `100 / 100 / 100 / 100` | **`100 / 100 / 100 / 100`** | `293 ms` / `293 ms` / `11,5 ms` / `0` | **PASS** |

### 10.2 Lighthouse Mobile *Slow 4G* (`412×823`, 4× CPU, 150 ms RTT, 1638,4 Kbps — Median 3× Run)

| Rute | Baseline Perf (TBT) | **Wave 5B Perf `[3 Runs]`** | **Wave 5B A11y / BP / SEO** | **Wave 5B LCP / TBT / CLS** | Perubahan TBT | Transfer Byte (Mobile) | Status |
|---|---|---|---|---|---:|---:|---|
| `/` | `99` (`117 ms`) | **`97`** `[97, 91, 98]` | `100 / 100 / 100` | `1.110 ms` / `199 ms` / `0` | `+82 ms` *(varians CPU lokal)* | `255,5 KB` | **PASS** |
| `/kemiskinan/` | `95` (`268 ms`) | **`97`** `[94, 97, 97]` | `100 / 100 / 100` | `1.090 ms` / `207 ms` / `0` | **`−61 ms`** | `257,3 KB` | **PASS** |
| `/pendidikan/` | `95` (`260 ms`) | **`96`** `[96, 95, 97]` | `100 / 100 / 100` | `1.080 ms` / `222 ms` / `0` | **`−38 ms`** | `256,7 KB` | **PASS** |
| `/kesehatan/` | `97` (`200 ms`) | **`95`** `[99, 95, 95]` | `100 / 100 / 100` | `1.197 ms` / `256 ms` / `0` | `+56 ms` *(varians CPU lokal)* | `256,8 KB` | **PASS** |
| `/peta-interaktif/` | `97` (`199 ms` — peta dulu *below-the-fold*) | **`97`** `[98, 96, 97]` | `100 / 100 / 100` | `1.053 ms` / **`203 ms`** / `0` | `+4 ms` *(dengan peta penuh `1,65 MB` kini langsung render above-the-fold!)* | `623,6 KB` | **PASS** |
| `/analisis-data/` | `91` (`372 ms`) | **`95`** `[95, 95, 99]` | `100 / 100 / 100` | `1.046 ms` / **`252 ms`** / `0` | **`−120 ms` (`+4` Perf)** | `260,5 KB` | **PASS** |
| `/metodologi/` | `94` (`284 ms`) | **`96`** `[99, 96, 96]` | `100 / 100 / 100` | `1.068 ms` / **`229 ms`** / `0` | **`−55 ms`** | `257,9 KB` | **PASS** |

*(Catatan jujur: 1 audit berbobot-nol `label-content-name-mismatch` pada logo header di Desktop dan kontrol zoom/label peta masih tercatat di JSON Lighthouse dan dijadwalkan pada Wave 5C sebagai `AUD-08`; skor Aksesibilitas seluruh 14 pengujian tetap `100`.)*

---

## 11. Hasil Verifikasi Integritas Data

**Status: PASS (100% Utuh — 0 Perubahan Data, GeoJSON, maupun Baseline Historis)**

| Pemeriksaan Integritas | Hasil Aktual Terverifikasi | Status |
|---|---|---|
| **Dimensi Dataset Utama** | Tepat **`225` observasi**, **`15` kabupaten/kota** (13 kabupaten, 2 kota), **`5` tahun** (`2021–2025`), **`3` indikator resmi BPS** (`var_id 36/243/241`), `0` nilai hilang, `0` duplikat (`lampung_insight_dataset.csv`, SHA-256 `fbc477529221ba21...`) | **PASS** |
| **GeoJSON & Paritas Nilai 2025** | Tepat **`15` fitur `MultiPolygon`** (`BPS Wilkerstat 2025 Periode 1`, `EPSG:4326`, *lossless*), **`45/45`** kecocokan nilai 2025, `0` *unmatched*, penyangkalan batas statistik utuh (`lampung_indicators_2025.geojson`, SHA-256 `3e3f55370d43a896...`) | **PASS** |
| **Klasifikasi Fisher–Jenks & Statistik** | Batas 5 kelas (`K1–K5`), GVF (`0,9815` / `0,9932` / `0,9753`), seluruh tren, gap, korelasi Pearson/Spearman, dan uji sensitivitas IQR **tidak diubah sama sekali** | **PASS** |
| **4 Modul DAL & 4 Aset Publik (`prepare-data`)** | 100% deterministik dan identik *byte-for-byte* lintas build berulang (diverifikasi oleh `test:data` 14.5 & `data:validate` Gate 8) | **PASS** |
| **Snapshot 91 Berkas Terlindungi** | **`91/91` SHA-256 cocok** (`changed: []`) terhadap snapshot pra-Wave 5 | **PASS** |
| **43 SHA-256 Baseline Historis Wave 4G** | **`43/43` SHA-256 cocok** (`failed: []`) terhadap [BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md) | **PASS** |

---

## 12. Masalah yang Belum Selesai & Batasan Pengujian

Secara jujur dan transparan, butir-butir berikut **belum diselesaikan pada Wave 5B** (memang berada di luar cakupan Wave 5B atau memerlukan lingkungan eksternal):

1. **Temuan Audit Terjadwal untuk Wave 5C (Belum Dikerjakan — Sengaja Ditunda Sesuai Batasan Wave 5B):**
   - `AUD-06` (P1): *Keyboard focus trap* (`Tab`/`Shift+Tab`) di dalam mobile navigation drawer, tombol `min-h-9` (`36 px`) pada tab `Tabel 15 Wilayah` peta dan tombol reset legenda, `aria-hidden="true"` pada label kode kelas `K1–K5`, serta 2 tautan bawah `RegionDetailPanel` tanpa `min-h-11`.
   - `AUD-08` (P2): Audit berbobot-nol Lighthouse `label-content-name-mismatch` pada tautan logo `SiteHeader` (Desktop) & indikator *right-edge fade mask* pada `SectionJumpNav` di layar ponsel.
   - `AUD-09` (P2): Metadata `<title>` khusus di `not-found.tsx`, aset statis `og-image`, persiapan `robots.txt`/`sitemap.xml`/`canonical` pasca-penetapan domain (`NEXT_PUBLIC_SITE_URL`), serta ringkasan meta description `/peta-interaktif/` (`≤ 158` karakter).
   - `AUD-13`–`AUD-16` (P3): Pembersihan *dead code* (`VisualizationPlaceholder.tsx`, duplikasi `MiniSparkline` & 3 tombol `Wilayah kecil` di `RegionDetailPanel`), validasi `?tahun=abc` vs tahun historis `2021–2024`, *average rank* defensif, format satuan berkas `MB`/`KB` & tanggal lokal Indonesia, warning non-blocking Vite ESM/CJS di `vitest.config.ts`, serta pemolesan `@media (prefers-reduced-motion: reduce)` dan 2 token warna dot hero Beranda.
2. **Aspek `NOT TESTED` (Keterbatasan Lingkungan Lokal):**
   - **Build Aktual pada Node.js 22 LTS:** **NOT TESTED** — mesin lokal menjalankan Node `v26.12.1`; kompatibilitas Node `22` LTS tetap perlu diverifikasi pada *Preview Build* Cloudflare Pages (`NODE_VERSION=22`).
   - **Pengujian Manual *Screen Reader* (`AUD-17`):** **NOT TESTED** — pengujian otomatis `axe-core` WCAG 2.2 AA & keyboard telah lolos 100%, namun pembacaan manual menggunakan NVDA / JAWS / VoiceOver belum dijalankan.
   - **Pengujian Gestur Sentuh Perangkat Fisik (`AUD-17`):** **NOT TESTED** — responsivitas diuji pada 6–7 viewport emulasi Chromium (`360px` hingga `1440px`), namun gestur sentuh *pinch-zoom/pan* pada ponsel/tablet fisik belum diuji.
   - **Variasi TBT Mobile *Slow 4G* `/analisis-data/` (`252 ms`):** Meski turun `−120 ms` dari `372 ms` (`Perf 91 → 95`), nilai median `252 ms` pada CPU `4×` throttling masih sedikit di atas target aspiratif `< 200 ms` karena biaya hidrasi React + Next.js App Router dasar (`~199–229 ms` bahkan pada `/` dan `/metodologi/` yang nol ECharts/Leaflet).

---

## 13. Rekomendasi Wave 5C (Tahap Berikutnya — Belum Dimulai)

Sesuai pemetaan [FINAL_PRODUCT_AUDIT_REPORT.md](FINAL_PRODUCT_AUDIT_REPORT.md) (§10), langkah selanjutnya adalah **Wave 5C — Penutupan Celah Aksesibilitas, *Lean Cleanup* & *Go-Live Gate*** dengan ruang lingkup ringkas dan terukur:

1. **Prioritas Utama (`AUD-06`, P1):** Implementasikan *focus trap* (`Tab`/`Shift+Tab`) pada mobile drawer (`SiteHeader.tsx`), naikkan seluruh tombol interaktif pada tab `Tabel 15 Wilayah`, tombol reset `FisherJenksLegend`, dan tautan bawah `RegionDetailPanel` ke `min-h-11` (`≥ 44 px`), serta perbaiki atribut `aria-hidden` pada badge kelas `K1–K5`.
2. **Kualitas Presentasi & SEO Produksi (`AUD-08`, `AUD-09`, P2):** Hilangkan peringatan `label-content-name-mismatch` pada logo header, tambahkan *right-edge scroll fade* pada `SectionJumpNav` mobile, lengkapi `not-found.tsx` metadata + `og-image` lokal + ringkas meta description `/peta-interaktif/`, serta siapkan `robots.txt`/`sitemap.xml`/`canonical` kondisional berbasis `NEXT_PUBLIC_SITE_URL`.
3. **Pembersihan Kode & *Edge-Case Hardening* (`AUD-13`–`AUD-16`, P3):** Bersihkan `VisualizationPlaceholder.tsx` dan duplikasi `MiniSparkline` / tombol cepat wilayah kecil di `RegionDetailPanel`, ketatkan validasi `?tahun=` (`2021–2024` vs non-tahun), terapkan *average rank* defensif, rapikan label ukuran `MB`/`KB` & tanggal lokal Indonesia, dan hilangkan peringatan CJS/ESM pada `vitest.config`.
4. ***Pre-Launch Verification* (`AUD-17`):** Jalankan *Preview Build* Cloudflare Pages dengan `NODE_VERSION=22`, verifikasi header keamanan HTTPS + Brotli di *edge*, dan lakukan uji manual 15 menit menggunakan NVDA + ponsel fisik sebelum presentasi penjurian nasional.

---

*Laporan disusun secara faktual berdasarkan eksekusi langsung pada 27 November 2026. Implementasi berhenti pada akhir Wave 5B; Wave 5C belum dimulai.*
