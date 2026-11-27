# Laporan Implementasi Wave 4F — Lampung Insight

**Dokumen:** `BPS_WAVE_4F_IMPLEMENTATION_REPORT.md`  
**Proyek:** Lampung Insight (*Independent Regional Data Visualization Platform*)  
**Fase:** Wave 4F — Interactive Choropleth Map Implementation (`/peta-interaktif/`)  
**Lokasi Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight` (Next.js `16.4.6` App Router di `web/`)  
**Tanggal Implementasi & Verifikasi:** 26 November 2026  
**Dependensi Baru:** `leaflet@1.9.4` (produksi, `--save-exact`), `@types/leaflet@1.9.23` (dev, `--save-exact`) — `0` vulnerabilitas  
**Status Git:** Direktori bukan repositori Git (`.git` tidak ditemukan; tidak dilakukan `git init` maupun reset)  
**Status Implementasi:** **`PASS`**

---

## 1. Ringkasan Implementasi

Wave 4F mengubah kerangka statis `/peta-interaktif/` (Wave 4D) menjadi **peta koroplet interaktif penuh Provinsi Lampung (15 kabupaten/kota, tahun referensi 2025)** berbasis **Leaflet 1.9.4** dengan kompatibilitas 100% terhadap **Next.js 16.4.6 static export (`web/out/`)** dan **React 19.3.1**.

Seluruh keputusan arsitektural mengikuti dokumen resmi proyek (`BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md`, `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md`, `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md`, `BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md`, `BPS_WAVE_3C3_VISUAL_QA_REPORT.md`, `web/docs/MAP_PAGE_SHELL.md`, dan `web/docs/GEOGRAPHIC_DATA_INTEGRATION.md`):

1. **Zero External Basemap Tiles (Gate 1 #4):** Kanvas peta memakai latar laut editorial `#EAF2F8` dengan kisi gratikul tipis (`globals.css`), **tanpa `L.tileLayer` eksternal** (0 permintaan ke OpenStreetMap/CARTO/Google/Mapbox) sehingga peta bebas ketergantungan pihak ketiga, bekerja 100% luring/statis, dan menjaga konsistensi desain *Editorial Civic Intelligence*.
2. **Client-Only Boundary Bebas Hydration Mismatch:** `LeafletMapCanvas.tsx` dimuat eksklusif melalui `next/dynamic(..., { ssr: false })` dari `InteractiveMapExplorer.tsx`. Halaman `/peta-interaktif/page.tsx` tetap merupakan **React Server Component** yang mengompilasi data deterministik dari Wave 4C DAL pada saat build (`buildInteractiveMap2025Data()`).
3. **Klasifikasi Fisher–Jenks 5 Kelas Persis Wave 3C.3 (`K1`–`K5`):** Palet biru berurutan untuk Kemiskinan (`GVF 0,9815`), hijau berurutan untuk Pendidikan — RLS (`GVF 0,9932`), dan kuning/amber berurutan untuk Kesehatan — UHH (`GVF 0,9753`), dilengkapi **legenda interaktif** untuk menyaring sorotan poligon berdasarkan kelas.
4. **Sinkronisasi 3-Arah & Akses Cepat Wilayah Kecil:** Pilihan wilayah tersinkron penuh antara **Poligon Peta Leaflet ↔ Combobox 15 Wilayah ↔ Tab Tabel 15 Wilayah** serta tombol cepat wilayah perkotaan/berluas kecil (**Kota Metro**, **Kota Bandar Lampung**, **Kabupaten Pringsewu**) agar dapat diakses tanpa kesulitan di layar seluler `375px`.
5. **Penguncian Tahun 2025 & 5 Status Wave 3D.2:** Tahun referensi geospasial dikunci ke `2025` (tahun `2021–2024` secara eksplisit menampilkan pesan ketidaktersediaan geometri historis tanpa substitusi). Kelima status peta Wave 3D.2 tersedia penuh: *Loading Skeleton*, *Belum Ada Wilayah Dipilih* (menampilkan ringkasan 2025 provinsi + akses cepat), *Data Historis 2021–2024 Tidak Tersedia*, *Fallback Parameter URL Tidak Valid* (`?indikator=` / `?wilayah=`), dan *Error Pemuatan Geometri* dengan tombol `Muat Ulang Peta`.
6. **Tooltip DOM Aman (Tanpa Interpolasi HTML) & Penyangkalan Wilkerstat Permanen:** Tooltip dibangun melalui `document.createElement` + `textContent` (bebas risiko XSS), menampilkan nama administratif, kode BPS, indikator, nilai eksak 2025, kelas Fisher–Jenks, dan peringkat `#1–#15`. Penyangkalan resmi BPS Wilkerstat 2025 Periode 1 tampil permanen pada kanvas peta.
7. **Konsumsi GeoJSON Lossless Wave 4C Tanpa Mutasi Artefak:** Peta memuat langsung aset publik terlindungi Wave 4C `/geojson/lampung_indicators_2025.geojson` (`1,692,979 B`, 15 `MultiPolygon` Wilkerstat 2025 Periode 1) **hanya 1 kali** dan menyimpannya di *cache* memori klien (`geojson-loader.ts`). Pergantian indikator hanya mengubah gaya SVG & tooltip di memori (`0` *re-fetch*, `< 20 ms` aktual) dengan distorsi luas `0%` dan `0` perubahan terhadap artefak Wave 4C.

---

## 2. Daftar Lengkap Berkas yang Dibuat dan Diubah

### 2.1 Berkas Baru — Pustaka Peta (`web/lib/maps/`) — *4 Berkas*
| Berkas | Tanggung Jawab |
|---|---|
| `web/lib/maps/map-config.ts` | Definisi eksak 5 kelas Fisher–Jenks (`K1`–`K5`), palet warna hex, GVF, kunci tahun `2025`, kode fokus cepat (`1872`, `1871`, `1810`), pemformatan angka/perubahan `id-ID`, klasifikator deterministik `classifyIndicatorValue2025()`, dan whitelist parser parameter URL. |
| `web/lib/maps/map-data.ts` | Pembangun data *server-safe* `buildInteractiveMap2025Data()` langsung dari Wave 4C DAL (`@/lib/data`): menyusun 15 profil kabupaten/kota (nilai 2025, presisi asli, peringkat Wave 2C, kelas Fisher–Jenks, perubahan 2021–2025, seri mini 5 tahun, kode BPS & PUM) serta ringkasan rata-rata/ekstrem/gap provinsi 2025. |
| `web/lib/maps/geojson-loader.ts` | Pemuat klien *single-fetch* + *in-memory cache* untuk `/geojson/lampung_indicators_2025.geojson` dengan validasi *runtime* ketat: wajib `FeatureCollection`, tepat `15` fitur unik berkode BPS `1801`–`1872`, geometri `MultiPolygon` tidak kosong, dan 3 nilai numerik terhingga per fitur. |
| `web/lib/maps/index.ts` | *Barrel export* modul `lib/maps`. |

### 2.2 Berkas Baru — Komponen UI Peta (`web/components/maps/`) — *6 Berkas*
| Berkas | Tanggung Jawab |
|---|---|
| `web/components/maps/MapStates.tsx` | Komponen status `MapLoadingState` (kerangka muat bebas *layout shift*) dan `MapErrorState` (pesan gagal muat geometri dengan tombol coba ulang + tautan unduh data/tabel). |
| `web/components/maps/FisherJenksLegend.tsx` | Legenda horizontal 5 kelas Fisher–Jenks (`K1`–`K5`) yang interaktif: menampilkan rentang, jumlah wilayah per kelas, `GVF`, serta tombol penyaring kelas (`aria-pressed`) dan `Tampilkan Semua Kelas`. |
| `web/components/maps/LeafletMapCanvas.tsx` | Kanvas peta koroplet Leaflet (`"use client"`, `L.svg({ padding: 0.5 })`, zero external tiles), pembuat tooltip DOM aman, kontrol `+`/`−`/`100%` bertarget sentuh `44×44px`, panah Utara (`▲ U`), skala metrik geodesik, `ResizeObserver`, `prefers-reduced-motion`, penutupan tooltip saat zoom terprogram, serta pembersihan ketat `map.remove()` aman terhadap React 19 Strict Mode. |
| `web/components/maps/RegionDetailPanel.tsx` | Panel detail sisi kanan (desktop) / bawah (mobile) yang menampilkan *No-Selection State* (ringkasan 2025 + tombol akses cepat wilayah kecil) atau profil lengkap 3 indikator 2025 wilayah terpilih, peringkat `#1–#15`, perubahan 2021–2025, sparkline SVG 5 tahun, tombol `Fokus ke Wilayah` / `Reset Pilihan`, dan tautan ke halaman indikator. |
| `web/components/maps/InteractiveMapExplorer.tsx` | Orkestrator klien interaktif: memuat `LeafletMapCanvas` via `next/dynamic(..., { ssr: false })`, kontrol lapis indikator (segmented buttons), bar tahun referensi terkunci `2025` dengan pemberitahuan `2021–2024`, combobox 15 wilayah + tombol cepat wilayah kecil, tab `Detail Wilayah` & `Tabel 15 Wilayah` tersinkron 3-arah, pintasan `Escape`, fallback URL tidak valid, dan penyangkalan batas Wilkerstat permanen. |
| `web/components/maps/index.ts` | *Barrel export* komponen peta. |

### 2.3 Berkas yang Diubah dalam Scope Wave 4F (`web/`) — *5 Berkas*
| Berkas | Perubahan yang Dilakukan |
|---|---|
| `web/package.json` | Menambahkan `"leaflet": "1.9.4"` (`dependencies`) dan `"@types/leaflet": "1.9.23"` (`devDependencies`). |
| `web/package-lock.json` | Pembaruan *lockfile* untuk `leaflet@1.9.4`, `@types/leaflet@1.9.23`, dan dependensi tipe transitif `@types/geojson@7946.0.16`. |
| `web/app/globals.css` | Menambahkan gaya terisolasi `.li-leaflet-map.leaflet-container` (`isolation: isolate; z-index: 0;`, warna laut `#EAF2F8`, kisi gratikul tipis, skala metrik) dan `.leaflet-tooltip.li-map-tooltip` (`min-width: 215px; width: max-content; max-width: 265px;`). |
| `web/app/peta-interaktif/page.tsx` | Mengganti kerangka nonaktif Wave 4D dengan `<InteractiveMapExplorer data={mapData} />` di dalam `<Container width="wide">` (`1440px`) sambil mempertahankan 4 kartu spesifikasi geospasial, tabel referensi SSR 15 wilayah (45 nilai), 3 kartu unduhan publik (`joined-geojson-2025`, `integrated-csv`, `public-metadata-json`), `DataSourceNote`, dan `RelatedIndicators`. |
| `web/app/page.tsx` | Memperbarui 1 kalimat deskripsi kartu pratinjau peta di Beranda agar mencerminkan peta koroplet interaktif 15 kabupaten/kota sudah aktif (menggantikan keterangan lama bahwa peta masih dijadwalkan pada Wave 4F). |

*Catatan berkas tergenerasi:* `web/tsconfig.tsbuildinfo`, `web/.next/`, dan `web/out/` diperbarui otomatis oleh `npm.cmd run typecheck` dan `npm.cmd run build`. **Seluruh 8 artefak Wave 4C (`web/lib/data/generated/*`, `web/public/*`) dan seluruh komponen grafik Wave 4E (`web/lib/charts/*`, `web/components/charts/*`) identik byte-per-byte (`0` perubahan).**

---

## 3. Dependensi yang Ditambahkan

| Paket | Versi Eksak | Kategori | Lisensi / Kerentanan | Alasan Teknis |
|---|---|---|---|---|
| `leaflet` | `1.9.4` | `dependencies` | BSD-2-Clause / `0` vuln | Mesin peta koroplet SVG ringan yang disetujui secara eksplisit pada Wave 4F tanpa ketergantungan tile server eksternal. |
| `@types/leaflet` | `1.9.23` | `devDependencies` | MIT / `0` vuln | Tipe TypeScript ketat (`strict: true`, `0` `any`) untuk API Leaflet (`L.Map`, `L.GeoJSON`, `L.Polygon`, `L.PathOptions`). |

---

## 4. Perbaikan Kualitas Selama Verifikasi Wave 4F

1. **Type Narrowing `FisherJenksClassId` (`web/lib/maps/map-config.ts`):** `Object.freeze([...])` memperluas literal `"K1".."K5"` menjadi `string` saat `tsc --noEmit`; diselesaikan melalui helper bertipe ketat `freezeClasses(items: readonly FisherJenksClassSpec[])`.
2. **Isolasi Stacking Context Leaflet (`web/app/globals.css`):** Pane internal Leaflet memakai `z-index: 400–1000`. Penambahan `isolation: isolate; z-index: 0;` pada `.li-leaflet-map.leaflet-container` mengurung seluruh pane Leaflet sehingga kontrol kanvas (`▲ U`, `+`/`−`/`100%`, loading overlay) selalu tampil di atas poligon dan peta tidak pernah menutupi header lengket situs.
3. **Lebar & Pembersihan Tooltip (`web/app/globals.css`, `web/components/maps/LeafletMapCanvas.tsx`):** Penambahan `min-width: 215px; width: max-content; max-width: 265px;` mencegah tooltip menyempit vertikal di dekat tepi kanvas, dan `layer.closeTooltip()` sebelum `map.fitBounds(...)` memastikan tooltip hover lama tertutup bersih saat fokus wilayah dipicu secara terprogram.

---

## 5. Catatan Arsitektur & Trade-Off Transparan

- **GeoJSON Lossless vs Opsional TopoJSON:** `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md` mencatat opsi penyederhanaan TopoJSON (`≤ 200 KB`) untuk efisiensi seluler, namun mensyaratkan `< 0,5%` distorsi luas, `0` *self-intersection*, dan melarang perubahan artefak Wave 4C (`web/public/geojson/lampung_indicators_2025.geojson`, `1,692,979 B` / `1.61 MiB`). Wave 4F menggunakan langsung GeoJSON lossless Wave 4C yang sudah tervalidasi Gate 7 dengan pola *single-fetch* + *in-memory cache* (`1` kali unduh total, `0` *re-fetch* saat ganti indikator, waktu muat halaman `< 1,1 detik` pada `375px` mobile, `0%` distorsi geometri, dan `0` paket tambahan). Kompresi TopoJSON opsional dapat dipertimbangkan pada Wave 4G bila dibutuhkan tanpa mengubah kontrak DAL.

---

## 6. Batas Ruang Lingkup

Wave 4F selesai sepenuhnya dalam ruang lingkup peta interaktif `/peta-interaktif/`. **Wave 4G belum dimulai**, **deployment belum dilakukan**, dan **seluruh dataset, keluaran EDA, GeoJSON sumber, artefak Wave 4C, serta grafik Wave 4E tidak diubah**.
