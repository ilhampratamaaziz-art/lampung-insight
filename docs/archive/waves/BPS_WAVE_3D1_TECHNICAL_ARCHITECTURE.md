# Arsitektur Teknis Situs Web — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md`  
**Fase:** Wave 3D.1 — Fase 7 (Technical Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_WAVE_3D1_USER_REQUIREMENTS.md`, `BPS_WAVE_3D1_UX_SPECIFICATION.md`, `BPS_WAVE_3D1_DESIGN_SYSTEM.md`  
**Batasan Ruang Lingkup:** Dokumen ini mengevaluasi alternatif arsitektur dan menetapkan rekomendasi teknis untuk memandu Wave 3D.3 dan Wave 4. Tidak ada proyek, paket, API, atau basis data yang dipasang pada fase ini.

---

## 1. Analisis Karakteristik Beban Kerja (*Workload Profile*)

Pemilihan arsitektur **Lampung Insight** tidak boleh didasarkan pada tren teknologi semata, melainkan pada fakta terukur hasil audit proyek (`BPS_WAVE_3D1_PROJECT_AUDIT.md`):

| Dimensi Teknis | Fakta Terverifikasi Saat Ini | Implikasi Arsitektural |
|---|---|---|
| **Volume Data Tabular** | `225` observasi utama (`27,9 KB`) + `21` CSV analitik (`~125 KB` total) | Sangat kecil; seluruh dataset analitik muat dalam `< 50 KB` JSON terkompresi (Brotli/Gzip). Basis data relasional runtime (*RDBMS*) **tidak diperlukan** untuk rilis v1. |
| **Volume Data Geospasial** | `15` fitur MultiPolygon (`101` poligon, `89.010` simpul): `~1,68 MB` GeoJSON mentah yang diperbaiki; `~5,07 MB` jika 3 GeoJSON indikator dimuat terpisah | Perlu **pemisahan geometri tunggal dari atribut** + optimasi representasi web (TopoJSON/kuantisasi tervalidasi) agar ukuran transfer jaringan tetap ringan (`≤ 200 KB` gzip/brotli). |
| **Frekuensi Pembaruan Data** | Tahunan / periodik (mengikuti rilis resmi BPS; bukan *real-time* dan tanpa penulisan data dari pengguna/*read-only*) | Sangat cocok untuk pola **Static-First / Build-Time Validated Pipeline** sehingga integritas angka dijamin sebelum publikasi. |
| **Kebutuhan Pengguna & Autentikasi** | Publik terbuka, tanpa login, tanpa transaksi tulis (*write*), tanpa kueri spasial arbitrer dari pengguna | Permukaan serangan (*attack surface*) sangat kecil bila disajikan sebagai situs statis melalui CDN. |
| **Lingkungan Host Terverifikasi** | Python `3.12.10` (`.venv`: `pandas`, `numpy`), Node.js `v26.13.0`, `npm.cmd 11.20.0`, Git `2.56.1` | Ekosistem Python siap untuk validasi data pra-build; ekosistem Node/TypeScript siap untuk pengembangan frontend di Wave 4. |

---

## 2. Evaluasi Alternatif Arsitektur (3 Opsi Layak)

### Deskripsi Tiga Alternatif

1. **Alternatif A — Static-First Next.js (SSG) + TypeScript + Tailwind CSS + Apache ECharts + Leaflet (Canvas/SVG Vector) *(DIREKOMENDASIKAN UNTUK v1)***  
   Aplikasi web pra-render statis (*Static Site Generation*, `output: 'export'`) dengan pipeline validasi data *build-time* (Python/Node) yang memverifikasi integritas SHA-256 sumber kebenaran CSV/GeoJSON lalu membundel JSON versi statis dan TopoJSON tunggal teroptimasi. Seluruh halaman disajikan langsung dari CDN global tanpa server aplikasi atau basis data runtime.
2. **Alternatif B — Full-Stack Dinamis: Next.js + FastAPI (Python) + PostgreSQL/PostGIS**  
   Frontend Next.js berkomunikasi secara runtime melalui REST API FastAPI yang melakukan kueri ke PostgreSQL + ekstensi PostGIS untuk data indikator dan poligon spasial.
3. **Alternatif C — Client-Side SPA Ringan: React + Vite + TypeScript + Tailwind CSS + Recharts + Leaflet**  
   Aplikasi *Single-Page Application* statis penuh tanpa pra-render HTML server/SSG, mengandalkan bundel JavaScript sisi klien untuk mengambil JSON/GeoJSON statis dan merender seluruh halaman di browser.

### Matriks Perbandingan Berdasarkan 10 Kriteria Evaluasi

| Kriteria | Alternatif A: Next.js SSG + ECharts + Leaflet *(Rekomendasi v1)* | Alternatif B: Next.js + FastAPI + PostgreSQL/PostGIS | Alternatif C: React + Vite SPA + Recharts + Leaflet |
|---|---|---|---|
| **1. Kesesuaian Kebutuhan Proyek** | **Sangat Tinggi** — 7 halaman publik, SEO kuat, navigasi cepat, data baca-saja (*read-only*), transparansi penuh | **Berlebihan (*Over-engineered*)** — membangun API & RDBMS untuk 225 baris statis | **Tinggi** — memenuhi interaksi, namun kurang optimal untuk SEO & *first paint* halaman edukatif/metodologi |
| **2. Kesesuaian Volume Data** | **Optimal** — 225 baris + 15 poligon langsung dibundel tervalidasi saat build | **Tidak Proporsional** — overhead manajemen migrasi DB, koneksi, & backup untuk `< 2 MB` data | **Optimal** — sangat cocok untuk data kecil statis |
| **3. Dukungan Geospasial** | **Sangat Baik** — Leaflet Canvas/SVG menangani 15 poligon presisi tanpa ketergantungan WebGL/API key tile | **Sangat Baik** — PostGIS kuat untuk jutaan fitur spasial, namun tidak dibutuhkan untuk 15 poligon | **Sangat Baik** — sama dengan Alternatif A pada sisi peta |
| **4. Kemudahan Pemeliharaan** | **Tinggi** — satu repositori frontend + kontrak TypeScript + skrip validasi data; nol server DB untuk dipelihara | **Rendah–Sedang** — harus memelihara 3 lapisan terpisah (Frontend, API Python, DB PostGIS) | **Tinggi** — sederhana, satu repositori frontend |
| **5. Performa (*Initial Load & Interaksi*)** | **Sangat Tinggi** — HTML pra-render (LCP cepat), *code splitting* per rute, ECharts & Leaflet dimuat *lazy* | **Sedang–Tinggi** — ada latensi *round-trip* API/DB & potensi *cold start* server | **Sedang–Tinggi** — interaksi cepat setelah muat, namun *blank shell* awal menunggu eksekusi JS penuh |
| **6. Pengalaman Pengembang (DX)** | **Sangat Baik** — *file-based routing* App Router, TypeScript ketat, Tailwind CSS, `next/font` otomatis | **Sedang** — penyiapan Docker/DB lokal lebih rumit | **Sangat Baik** — build Vite sangat cepat dan ringan |
| **7. Kompleksitas Deployment** | **Rendah** — cukup unggah artefak statis `out/` ke CDN mana pun dengan *atomic rollback* | **Tinggi** — butuh orkestrasi kontainer backend, managed PostgreSQL/PostGIS, SSL, & monitoring server | **Rendah** — unggah artefak statis `dist/` ke CDN |
| **8. Keamanan** | **Sangat Tinggi** — nol *runtime backend*, nol *SQL injection*, nol kredensial DB/API di server maupun klien | **Sedang** — permukaan serangan lebih luas (endpoint API, autentikasi DB, patching OS/server) | **Sangat Tinggi** — statis tanpa server runtime |
| **9. Biaya Operasional** | **Sangat Rendah** — dapat dijalankan pada tier gratis/murah CDN statis (mendukung proyek publik/riset) | **Sedang–Tinggi** — biaya bulanan rutin untuk server API 24/7 + *managed* PostgreSQL/PostGIS | **Sangat Rendah** — CDN statis murah/gratis |
| **10. Skalabilitas Masa Depan** | **Tinggi** — mampu tumbuh hingga puluhan ribu observasi & ratusan wilayah secara statis; punya jalur upgrade bersih ke API bila kelak diperlukan | **Sangat Tinggi** — siap untuk jutaan baris & kueri spasial dinamis sejak hari pertama | **Sedang–Tinggi** — perlu migrasi framework jika kelak membutuhkan SSR/API terpadu |

---

## 3. Evaluasi Khusus Pustaka Grafik dan Peta

### 3.1 Pemilihan Pustaka Grafik: Apache ECharts vs Recharts vs Plotly

| Pustaka | Kekuatan Utama | Keterbatasan untuk Lampung Insight | Keputusan |
|---|---|---|---|
| **Apache ECharts** *(Direkomendasikan)* | Dukungan lengkap untuk seluruh 8 grafik (`C-01` s.d. `C-08`: *multi-line* + pita rentang min–max, *horizontal bar* 15 wilayah, *diverging change bar*, *scatter plot* dengan simbol IQR terpisah, *dumbbell* sensitivitas), performa Canvas/SVG tinggi, *tree-shaking* modular (`echarts/core`), dukungan ARIA bawaan (*decal/label* aksesibel). | Konfigurasi deklaratif sedikit lebih rinci dibanding Recharts (dapat dirapikan lewat komponen pembungkus internal). | **Dipilih sebagai pustaka grafik utama** |
| **Recharts** | Sintaks React idiomatis dan ringan untuk grafik sederhana. | Kustomisasi lanjutan untuk *scatter plot* dua simbol + pita rentang + garis referensi anotasi dan kontrol label 15 wilayah responsif lebih terbatas. | Tidak dipilih (cadangan bila butuh mikro-sparkline SVG ringan) |
| **Plotly.js** | Sangat kaya untuk riset statistik. | Ukuran bundel JS sangat besar (`> 1 MB` terkompresi untuk paket standar) yang merugikan target performa LCP/mobile. | Ditolak karena bobot bundel berlebihan |

### 3.2 Pemilihan Pustaka Peta: Leaflet vs MapLibre GL JS

| Pustaka | Kekuatan Utama | Keterbatasan untuk Lampung Insight | Keputusan |
|---|---|---|---|
| **Leaflet** *(Direkomendasikan untuk v1)* | Sangat ringan (`~42 KB` gzip), merender 15 MultiPolygon via **Canvas/SVG tanpa ketergantungan WebGL** (tidak akan gagal di komputer sekolah, instansi daerah, atau browser tanpa akselerasi GPU), **tidak memerlukan API key maupun server *basemap* eksternal** (kanvas peta tematik bersih di atas latar `#EAF2F8` persis seperti Wave 3C.3), sangat mudah diintegrasikan dengan kontrol keyboard dan tabel pendamping. | Kurang optimal untuk jutaan titik atau vektor 3D skala global (tidak relevan untuk 15 kabupaten/kota). | **Dipilih untuk rilis v1** |
| **MapLibre GL JS** | Rendering GPU WebGL sangat mulus, ideal untuk *vector tiles* nasional/level desa atau peta jalan interaktif kompleks. | Ukuran bundel jauh lebih besar (`~220 KB+` gzip) dan berisiko gagal inisialisasi pada perangkat tanpa WebGL yang memadai. | Dicadangkan sebagai opsi jalur upgrade bila cakupan naik ke level kecamatan/desa (`> 2.500` poligon) |

---

## 4. Arsitektur yang Direkomendasikan dan Rasional

### Ringkasan Tumpukan Teknologi (*Recommended Stack — v1*)

- **Kerangka Web & Bahasa:** **Next.js (App Router, Static Export / SSG)** + **React** + **TypeScript (strict mode)**
- **Styling & Sistem Desain:** **Tailwind CSS** + token CSS variabel yang memetakan 1:1 terhadap `BPS_WAVE_3D1_DESIGN_SYSTEM.md`
- **Visualisasi Grafik:** **Apache ECharts** (impor modular `echarts/core` + *dynamic import* per komponen)
- **Visualisasi Peta:** **Leaflet** (renderer SVG/Canvas, tanpa *basemap* berbayar/API key eksternal, dimuat secara *lazy* pada klien)
- **Pipeline Validasi & Optimasi Data (Build-Time):** Skrip Python (`3.12`) / Node (`26`) yang membaca sumber kebenaran di `data/processed/` & `data/analysis/`, memverifikasi SHA-256 serta skema, lalu menghasilkan bundel JSON tervalidasi + TopoJSON tunggal untuk web
- **Backend & Basis Data Runtime:** **Tidak ada pada rilis v1** (*Static Data Delivery* melalui CDN)

### Diagram Arsitektur Sistem dan Aliran Data (*Mermaid*)

```mermaid
flowchart LR
    subgraph SOT["1. Sumber Kebenaran Proyek (Read-Only / Git)"]
        CSV1["lampung_insight_dataset.csv<br/>(225 baris · SHA-256 Terkunci)"]
        CSV2["data/analysis/*.csv<br/>(21 berkas EDA Wave 2A-2D)"]
        GEO1["wilkerstat_..._repaired.geojson<br/>+ lampung_indicator_2025_joined.csv"]
        META["data/metadata.json<br/>+ geospatial_source_manifest.json"]
    end

    subgraph BUILD["2. Pipeline Validasi & Build (CI / Pra-Publikasi)"]
        VAL["Gerbang Validasi Data<br/>(Cek SHA-256, 225 baris, 0 null,<br/>presisi 2 desimal, 15 kode BPS)"]
        OPT["Kompilator Artefak Web<br/>(Bundel JSON Terpecah +<br/>TopoJSON Tunggal 15 Wilayah)"]
        SSG["Next.js Static Export (SSG)<br/>+ TypeScript Type-Check<br/>+ Unit & Contract Tests"]
    end

    subgraph EDGE["3. Distribusi Statis & CDN"]
        CDN["Static Hosting / CDN<br/>(HTML Pra-Render + Aset JS/CSS<br/>+ JSON/TopoJSON Terkompresi Brotli)"]
    end

    subgraph CLIENT["4. Browser Pengguna (Desktop / Tablet / Mobile)"]
        UI["Antarmuka 7 Halaman<br/>(Tailwind + Token Wave 3A)"]
        CHARTS["Modul Grafik (Lazy)<br/>Apache ECharts"]
        MAP["Modul Peta (Lazy)<br/>Leaflet + Tabel Pendamping"]
    end

    CSV1 --> VAL
    CSV2 --> VAL
    GEO1 --> VAL
    META --> VAL
    VAL -->|"Lolos 100%"| OPT
    OPT --> SSG
    SSG --> CDN
    CDN --> UI
    CDN --> CHARTS
    CDN --> MAP
```

---

## 5. Tanggung Jawab Komponen, Aliran Data, API, dan Penyimpanan

### 5.1 Tanggung Jawab Komponen Utama

1. **Lapisan Sumber Kebenaran (`data/processed/`, `data/analysis/`, `data/metadata.json`):** Bersifat *read-only* bagi aplikasi web; tidak pernah ditulis ulang oleh kode frontend maupun proses build.
2. **Lapisan Kompilasi & Validasi Data (*Build-Time Data Layer*):** Memverifikasi keutuhan hash SHA-256 dan aturan integritas (0 nilai hilang, 0 duplikasi, 45 kombinasi spasial 2025 cocok 100%), lalu menyusun artefak web terstruktur (mis. `summary-2025.json`, `indicators-2021-2025.json`, `correlations.json`, `metadata-public.json`, dan `lampung-boundaries-2025.topojson`).
3. **Lapisan Presentasi Statis (Next.js App Router SSG):** Menghasilkan HTML pra-render untuk seluruh 7 halaman beserta metadata SEO, struktur semantik HTML5, dan navigasi global.
4. **Lapisan Interaktivitas Klien (*Client Islands*):** Hanya komponen yang membutuhkan interaksi dinamis (filter tahun, pemilih 2–4 wilayah, kanvas ECharts, kanvas Leaflet) yang dijalankan di sisi klien via *dynamic import* agar ukuran JS awal tetap kecil.

### 5.2 Kebutuhan API (*API Requirements*)

- **Rilis v1:** **Tidak memerlukan API backend runtime (REST/GraphQL).** Kontrak pertukaran data antara pipeline dan frontend berupa berkas JSON/TopoJSON statis berversi yang divalidasi oleh skema TypeScript & JSON Schema saat *build*.
- **Ambang Batas Pemicu Upgrade ke Backend/API (Jalur Masa Depan):** Backend API (mis. FastAPI atau Next.js Route Handlers) + PostgreSQL/PostGIS **baru layak dipertimbangkan** apabila di masa mendatang proyek mengalami salah satu kondisi berikut:
  1. Cakupan meluas ke level kecamatan/desa seluruh Indonesia (`> 50.000` baris/poligon) yang membutuhkan kueri spasial *bounding-box* dinamis.
  2. Diperlukan integrasi jadwal penarikan API BPS otomatis dengan pembaruan mingguan/bulanan dan sistem moderasi CMS.
  3. Dibutuhkan fitur *public open API* untuk konsumen pihak ketiga dengan *rate limiting* dan kueri kustom.

### 5.3 Kebutuhan Penyimpanan (*Storage Requirements*)

- **Penyimpanan Sumber:** Repositori Git proyek (berkas mentah, terproses, dan analitik total `< 25 MB` termasuk seluruh aset gambar Wave 3B/3C.3).
- **Penyimpanan Produksi:** Penyimpanan objek / CDN statis (total artefak situs web v1 diproyeksikan `< 5 MB`, atau `< 15 MB` jika galeri PNG/SVG arsip turut disertakan). Nol kebutuhan instansi basis data.

---

## 6. Strategi Penanganan Geospasial (*Geospatial Handling*)

Berdasarkan temuan audit (`3 × ~1,69 MB = ~5,07 MB` GeoJSON mentah), penanganan geospasial pada aplikasi web dirancang sebagai berikut:

1. **Pemisahan Geometri dari Atribut (*Geometry–Attribute Decoupling*):** Geometri batas 15 kabupaten/kota hanya dimuat **satu kali** (kunci `kode_wilayah` 4-digit BPS) dan digabungkan di memori browser dengan atribut 45 baris indikator 2025 (`< 8 KB`). Perpindahan antarindikator di `/peta-interaktif` terjadi secara instan (`< 50 ms`) tanpa permintaan jaringan ulang.
2. **Optimasi Representasi Web yang Tervalidasi:** Dari `wilkerstat_kabupaten_2025_1_18_repaired.geojson` (`1,68 MB`, `89.010` simpul), pipeline build dapat menghasilkan salinan **TopoJSON terkuantisasi** (dengan batas *topology-preserving simplification* terukur yang wajib diuji agar seluruh `15` MultiPolygon, batas bersama tanpa celah/*sliver*, pulau pesisir utama, dan luas visual tetap akurat) untuk menurunkan ukuran transfer jaringan menjadi **`≤ 200 KB` (Brotli/Gzip)**.
3. **Pelestarian Geometri Resolusi Penuh:** Berkas `wilkerstat_kabupaten_2025_1_18_repaired.geojson` dan 3 GeoJSON tergabung 2025 **tidak dimodifikasi** dan tetap menjadi rujukan kebenaran (serta berkas resmi apabila unduhan GeoJSON diaktifkan).
4. **Klasifikasi *Fisher–Jenks* Pra-Komputasi:** Batas kelas 5-jenjang (*K1–K5*) dan nilai GVF dihitung deterministik saat build (mengikuti algoritma identik Wave 3C.3) dan disimpan di JSON sehingga browser tidak pernah mengalami perbedaan pembulatan antar perangkat.

---

## 7. Pertimbangan Keamanan, Performa, dan *Deployment*

### 7.1 Keamanan (*Security Considerations*)
- **Nol rahasia di frontend:** Tidak ada `BPS_API_KEY`, token privat, atau kredensial yang pernah tertanam pada kode klien maupun berkas publik (ekstraksi API BPS hanya terjadi *offline* pada tahap pengumpulan data Wave 1/tahunan).
- **Header Keamanan HTTP (di tingkat CDN/hosting):** `Content-Security-Policy (CSP)` ketat (tanpa `unsafe-eval`, font & skrip *self-hosted*), `Strict-Transport-Security (HSTS)`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Validasi Input Sisi Klien:** Seluruh *query parameter* URL dan input kotak pencarian wilayah divalidasi terhadap daftar putih 15 `kode_wilayah` dan 3 slug indikator; tidak menggunakan `dangerouslySetInnerHTML` untuk input pengguna.
- **Tata Kelola Dependensi:** Kunci versi melalui `package-lock.json`, pemindaian `npm audit` wajib pada CI, dan jumlah dependensi dijaga seminimal mungkin.

### 7.2 Performa (*Performance Considerations*)
- *Static Site Generation (SSG)* menjamin TTFB cepat dari *edge CDN*.
- *Lazy loading* & *code splitting*: bundel ECharts hanya dimuat pada halaman bergrafik; bundel Leaflet dan TopoJSON hanya dimuat saat kanvas peta memasuki *viewport* atau halaman `/peta-interaktif` dibuka.
- *Self-hosted fonts* (`Inter` & `Plus Jakarta Sans`, subset `latin` saja) dengan `font-display: swap`.
- Kompresi Brotli/Gzip dan *immutable cache headers* (`Cache-Control: public, max-age=31536000, immutable`) untuk aset ber-hash konten.

### 7.3 Pertimbangan *Deployment* & Pertanyaan Terbuka
- **Opsi Hosting Statis Agnostik:** Artefak `out/` kompatibel penuh dengan **Cloudflare Pages**, **Vercel**, **Netlify**, **GitHub Pages**, maupun server web statis institusi (Nginx/Apache).
- **Catatan Lingkungan Windows Host:** Karena `npm.ps1` terblokir oleh PowerShell `ExecutionPolicy` pada mesin lokal terverifikasi, panduan Wave 3D.3/4A akan mendokumentasikan penggunaan `npm.cmd` atau konfigurasi lingkungan CI berbasis Linux.
- **Pertanyaan Terbuka (*Open Questions*):**
  1. Penyedia hosting statis mana yang dipilih pemilik proyek (Cloudflare Pages / Vercel / GitHub Pages / server institusi)?
  2. Apakah akan menggunakan domain kustom (mis. `lampunginsight.id` atau subdomain institusi)?
  3. Apakah peta interaktif v1 cukup menggunakan kanvas kartografis bersih tanpa *tile basemap* eksternal (konsisten 100% dengan Wave 3C.3, nol ketergantungan pihak ketiga) atau perlu opsi *basemap* netral OpenStreetMap/CARTO? *(Blueprint ini merekomendasikan kanvas kartografis bersih tanpa basemap eksternal sebagai default v1 demi kecepatan, privasi, dan konsistensi Wave 3C.3).*
