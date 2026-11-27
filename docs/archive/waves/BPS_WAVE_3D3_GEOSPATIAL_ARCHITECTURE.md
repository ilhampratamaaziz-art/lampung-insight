# Arsitektur Geospasial — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md`  
**Fase:** Wave 3D.3 — Fase 5 (Geospatial Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md`, `BPS_WAVE_3D3_FOUNDATION_AUDIT.md`, `data/raw/geospatial/geospatial_source_manifest.json`  
**Kepatuhan Gate 1:** Default **tanpa *basemap* eksternal** (Keputusan #4), cakupan tahun **2025 saja**, dan unduhan publik GeoJSON 2025 penuh tersedia terpisah (Keputusan #2).

---

## 1. Aset Geospasial Tervalidasi & Batas Cakupan

- **Sumber Geometri Primer (Read-Only):** `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (`1.675.630 B` mentah; `325,2 KB` gzip-9) — BPS *Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1*, `EPSG:4326`, `15` fitur `MultiPolygon`, `101` komponen poligon, `7` lubang interior, `89.010` simpul, `0` *self-intersection*.
- **Aset Indikator Spasial 2025 (Read-Only):**
  - `data/processed/geospatial/lampung_poverty_2025.geojson` (`1.691.072 B` mentah / `334,8 KB` gzip-9)
  - `data/processed/geospatial/lampung_education_2025.geojson` (`1.691.182 B` mentah / `334,9 KB` gzip-9)
  - `data/processed/geospatial/lampung_health_2025.geojson` (`1.691.924 B` mentah / `335,2 KB` gzip-9)
  - `data/processed/geospatial/lampung_indicator_2025_joined.csv` (`15.525 B` mentah / `1,0 KB` gzip-9; `45` baris)
- **Keterbatasan Wajib:** Peta hanya mendukung tahun **`2025`**. Aplikasi **tidak boleh** mengaktifkan atau menyiratkan peta historis `2021–2024` sudah tersedia.
- **Penyangkalan Wajib Permanen pada Setiap Peta:**  
  > *"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."*

---

## 2. Arsitektur Aplikasi Peta Berbasis Leaflet (`web/components/maps/` & `web/lib/maps/`)

| Aspek Arsitektur | Spesifikasi Teknis Implementasi |
|---|---|
| **Pemuatan Geometri (*Loading*)** | Komponen `LeafletMapCanvas` dimuat eksklusif di klien via `next/dynamic(..., { ssr: false, loading: () => <MapSkeleton /> })`. Berkas geometri tunggal (`public/geojson/lampung-boundaries-2025.topojson` atau GeoJSON teroptimasi) di-`fetch` satu kali dan di-cache dalam *in-memory module cache* klien, digabung dengan atribut 45 baris (`map-2025.json`) via kunci `kode_wilayah`. |
| **Validasi Geometri** | (1) *Build-time* (`Gate 6`): verifikasi `15` fitur, tipe `MultiPolygon`, `kode_wilayah` cocok 1:1 dengan `region_name_mapping.csv`. (2) *Runtime guard* (`geojson-loader.ts`): verifikasi `features.length === 15` & properti kunci ada sebelum diteruskan ke `L.geoJSON()`; jika gagal, memicu status *Geometry Loading Error* tanpa *crash*. |
| **Rendering Geometri** | Menggunakan `L.map(container, { renderer: L.svg(), crs: L.CRS.EPSG3857, zoomSnap: 0.25, attributionControl: false })` tanpa `L.tileLayer()` eksternal (*zero external tile dependency*). Latar wadah CSS memakai `--li-bg-map-sea` (`#EAF2F8`), batas awal disesuaikan otomatis lewat `map.fitBounds(layer.getBounds(), { padding: [20, 20] })`, dan atribut *cleanup* `map.remove()` dipanggil pada `useEffect` *unmount* (aman terhadap React Strict Mode). |
| **Identifikasi Wilayah** | Kunci deterministik 4-digit BPS `kode_wilayah` (`1801`–`1813`, `1871`, `1872`), dipetakan ke nama kanonik, kategori (`Kabupaten`/`Kota`), dan kode Kemendagri PUM (`18.01`–`18.72`) melalui `region-crosswalk.ts`. |
| **Peralihan Indikator** | Saat pengguna mengganti indikator (`kemiskinan` / `pendidikan` / `kesehatan`), komponen memanggil `geoJsonLayer.setStyle(feature => computeStyle(feature, activeIndicator))` di memori — **nol permintaan jaringan ulang** (target transisi `< 200 ms`). |
| **Seleksi Wilayah** | Terhubung tiga arah (*3-way sync*): klik poligon Leaflet ↔ `RegionCombobox` ↔ baris `Tabel 15 Wilayah`. Menyimpan `selectedRegionCode: RegionCode \| null` yang disinkronkan ke parameter URL `?wilayah=`. Tombol *"Fokus Wilayah"* memanggil `map.fitBounds(selectedLayer.getBounds(), { maxZoom: 11, padding: [36, 36] })` (sangat penting untuk `Kota Metro` dan `Kota Bandar Lampung`). |
| **Perilaku Tooltip** | Menggunakan `layer.bindTooltip(htmlSafeContent, { sticky: true, direction: 'auto', opacity: 0.98 })` yang dibentuk melalui DOM builder aman (bukan interpolasi HTML mentah tak tersanitasi), menampilkan Nama Wilayah, Indikator, Nilai 2 desimal `id-ID` + Satuan, Tahun `2025`, Kelas `K1–K5`, dan Peringkat `#1–#15`. |
| **Pembuatan Legenda** | Membaca ambang eksak pra-komputasi Wave 3C.3 dari `map-config.ts` (`K1`–`K5`, warna hex, rentang, jumlah wilayah, GVF `0,9815`/`0,9932`/`0,9753`). Klik pil kelas menyaring sorotan poligon via `activeClassFilter`. |
| **Panel Detail Wilayah** | Merender profil 3 indikator 2025 + peringkat + perubahan `2021–2025` + mini sparkline + sumber BPS, dibungkus wilayah `aria-live="polite"` saat wilayah berubah. |
| **Interaksi Mobile** | Mendukung *tap* poligon, *pinch-zoom*, tombol `+`/`−`/`Reset` berukuran `44×44px`, pil pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`), dan penonaktifan *scrollWheelZoom* default pada peta tertanam agar tidak membajak gulir halaman. |
| **Aksesibilitas Keyboard** | *RegionCombobox* + tombol kelas legenda `K1–K5` + *Tabel 15 Wilayah* yang dapat disortir & dipilih dengan `Enter`/`Space` + tombol `Escape` untuk reset pilihan. |
| **Penanganan Galat** | Menangani 5 status Wave 3D.2 (*Loading*, *No Region Selected*, *Data Unavailable 2021–2024*, *Invalid Selection*, *Geometry Loading Error*) dengan *fallback* penuh ke Tabel 15 Wilayah bila kanvas gagal dimuat. |

---

## 3. Evaluasi Kelayakan Target Optimasi GeoJSON (`≤ 200 KB`) & Pipeline 8 Langkah

### 3.1 Evaluasi Objektif Berbasis Pengukuran Dasar Aktual
Pengukuran *read-only* pada `BPS_WAVE_3D3_FOUNDATION_AUDIT.md` menghasilkan fakta berikut:
- Memuat 3 GeoJSON indikator mentah terpisah = **`~5,07 MB` mentah** (`~1.005 KB` gzip-9) → **tidak layak** bagi target mobile LCP `≤ 2,5s`.
- Memisahkan geometri tunggal (`wilkerstat_kabupaten_2025_1_18_repaired.geojson`) tanpa penyederhanaan apa pun = **`1.675.630 B` mentah (`325,2 KB` gzip-9)** + `45` baris atribut (`~1,0 KB` gzip-9).
- **Analisis Kelayakan Target `≤ 200 KB` (Transfer Terkompresi Gzip/Brotli):**
  - Dari `325,2 KB` (gzip-9), target `≤ 200 KB` hanya memerlukan pengurangan tambahan **`~39%`** — **sangat layak secara teknis** dicapai melalui: (a) penghapusan duplikasi busur perbatasan bersama via **TopoJSON** (*shared arcs*), (b) kuantisasi koordinat presisi `5` desimal derajat (`~1,1 m`, jauh melampaui ketajaman zoom tingkat kabupaten), (c) penyederhanaan topologi-terjaga (*topology-preserving Visvalingam–Whyatt*) secara moderat pada `89.010` simpul, dan (d) kompresi **Brotli** bawaan Cloudflare Pages.
  - **Kejujuran Teknis Wajib:** Karena optimasi **belum dijalankan** pada Wave 3D.3, **target `≤ 200 KB` belum diklaim tercapai**. Jika saat uji Wave 4C/4F ditemukan bahwa penurunan ke `≤ 200 KB` merusak topologi atau menghilangkan pulau pesisir kecil, batas toleransi wajib dilonggarkan terlebih dahulu demi **integritas geometri** (dengan ukuran terukur aktual dilaporkan terbuka), dan tidak boleh mengorbankan validitas batas.

### 3.2 Evaluasi Risiko terhadap 6 Kriteria Integritas
1. **Validitas geometri:** Wajib tetap `0` *self-intersection* dan ring tertutup valid pasca-optimasi.
2. **Batas wilayah & topologi poligon:** Wajib menggunakan algoritma *topology-preserving* (mis. `topojson-simplify` / `mapshaper` *Visvalingam weighted*) agar tidak muncul celah (*sliver/gap*) atau tumpang tindih antar-15 kabupaten/kota.
3. **Akurasi rendering peta:** Pulau pesisir utama di Teluk Lampung, Selat Sunda, dan Pesisir Barat serta batas kota kecil (`Metro`, `Bandar Lampung`) harus tetap utuh secara visual.
4. **Atribusi & keterlacakan sumber:** Blok `metadata` di berkas teroptimasi tetap mencatat sumber BPS Wilkerstat 2025 Periode 1, tanggal akses, SHA-256 geometri induk, dan parameter toleransi simplifikasi.
5. **Pelestarian berkas asli:** `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`, `wilkerstat_kabupaten_2025_1_18_repaired.geojson`, dan 3 GeoJSON indikator 2025 **tidak pernah ditimpa**; berkas unduhan publik GeoJSON 2025 tetap menggunakan salinan resolusi penuh tervalidasi (`~1,69 MB`).

### 3.3 Pipeline Optimasi Geometri 8 Langkah (Untuk Eksekusi Wave 4C/4F)
1. **Inspeksi Geometri Sumber:** Baca `wilkerstat_kabupaten_2025_1_18_repaired.geojson`, catat jumlah fitur (`15`), poligon (`101`), lubang (`7`), simpul (`89.010`), luas geodesik (`33.633,39 km²`), dan SHA-256.
2. **Lindungi Geometri Sumber:** Buka dalam mode *read-only*; seluruh keluaran ditulis ke lokasi terpisah `web/public/geojson/lampung-boundaries-2025.topojson`.
3. **Buat Salinan Teroptimasi Terpisah:** Konversi ke TopoJSON (*shared arcs*), buang properti duplikat kecuali `kode_wilayah` (karena atribut disimpan di `map-2025.json`).
4. **Simplifikasi dengan Toleransi Terdokumentasi:** Terapkan *topology-preserving simplification* + kuantisasi (mis. `1e5`, uji bertahap persentase retensi simpul `20%`, `15%`, `10%` sambil melindungi pulau kecil `keep-shapes`).
5. **Validasi Pasca-Simplifikasi:** Verifikasi tepat `15` fitur MultiPolygon, `0` geometri kosong/rusak, `0` *self-intersection*, dan `15/15` `kode_wilayah` cocok.
6. **Bandingkan Asli vs Teroptimasi:** Hitung deviasi luas per kabupaten/kota (target `< 0,5%` bahkan untuk Kota Metro) dan inspeksi visual *overlay* batas.
7. **Ukur Ukuran Keluaran:** Catat ukuran aktual mentah, Gzip-9, dan Brotli-11 terhadap target `≤ 200 KB`.
8. **Catat Metode Optimasi:** Simpan parameter toleransi, rasio reduksi simpul, hasil validasi, dan ukuran terukur ke dalam `manifest.json` dan laporan Wave 4F.
