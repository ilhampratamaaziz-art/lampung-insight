# Finalisasi Arsitektur Teknis — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md`  
**Fase:** Wave 3D.3 — Fase 1 (Technical Architecture Finalization)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md`, `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md`, `BPS_WAVE_3D3_FOUNDATION_AUDIT.md`

---

## 1. Arsitektur Aplikasi Final (*Target Architecture*)

Sesuai ketetapan Wave 3D.1 dan *Approval Gate 1*, tumpukan teknologi final **Lampung Insight (v1)** adalah:

- **Framework & Bahasa:** **Next.js (App Router, Static Site Generation / `output: 'export'`)** + **React** + **TypeScript (`strict: true`)**.
- **Styling:** **Tailwind CSS** dengan token warna, tipografi, dan spasi `--li-*` dari Wave 3D.2.
- **Visualisasi Grafik:** **Apache ECharts** (impor modular `echarts/core`, *tree-shaken*).
- **Visualisasi Geospasial:** **Leaflet** (renderer Canvas/SVG, **tanpa *basemap* eksternal**).
- **Pipeline Validasi & Kompilasi Data Pra-Build:** Skrip build-time (Node.js/TypeScript atau Python terverifikasi) yang memvalidasi sumber kebenaran `data/processed/` + `data/analysis/` secara *fail-closed*.
- **Hosting Target:** **Cloudflare Pages** (distribusi statis penuh direktori keluaran `out/` tanpa backend runtime dan tanpa basis data).

```mermaid
flowchart TB
    subgraph REPO["Repositori Proyek Lampung Insight"]
        SOT["Aset Data Tervalidasi (Read-Only)<br/>data/processed/ · data/analysis/ · data/metadata.json"]
        WEB["Workspace Aplikasi Web (web/)<br/>Next.js App Router · TS · Tailwind · ECharts · Leaflet"]
    end

    subgraph PIPELINE["Pipeline Build Deterministik (CI / Lokal)"]
        GATES["1. Gerbang Validasi Data (Fail-Closed)<br/>SHA-256 · 225 baris · 0 null · 45 spasial 2025"]
        COMP["2. Kompilasi Artefak Web & Unduhan Terkurasi<br/>JSON Terpecah · TopoJSON Teroptimasi · public/data/"]
        TYPE["3. Type-Check (tsc) + Unit/Contract Tests"]
        BUILD["4. Next.js Static Export (next build -> out/)"]
    end

    subgraph CF["Cloudflare Pages (Static Edge Hosting)"]
        EDGE["Global CDN (HTML Pra-Render + JS/CSS + JSON/GeoJSON)<br/>+ public/_headers (CSP, HSTS, Cache-Control)"]
    end

    subgraph BROWSER["Browser Pengguna (Desktop / Tablet / Mobile)"]
        STATIC["Konten Editorial & Semantik HTML5 (LCP Cepat)"]
        ISLANDS["Client Islands (Lazy Dynamic Import)<br/>Filter · ECharts · Leaflet · Copy Citation"]
    end

    SOT --> GATES
    GATES -->|"Lolos 100%"| COMP
    COMP --> TYPE
    WEB --> TYPE
    TYPE --> BUILD
    BUILD --> EDGE
    EDGE --> STATIC
    EDGE --> ISLANDS
```

---

## 2. Strategi Rendering: Server/Static vs Client Components

Prinsip inti Next.js App Router pada mode statis: **seluruh tata letak, narasi, definisi indikator, kartu ringkasan KPI 2025, tabel referensi dasar, atribusi BPS, dan halaman Metodologi dirender menjadi HTML statis saat *build* (Server Components)**; JavaScript klien (`'use client'`) **hanya** dibatasi pada komponen interaktif (*Client Islands*).

| Halaman / Modul | Bagian Statis (*Server Component / SSG HTML*) | Bagian Interaktif (`'use client'` — *Client Island*) |
|---|---|---|
| **Global Shell** | Header wordmark, tautan navigasi, Global Data Context Strip, Breadcrumb, Footer (teks wajib Gate 1) | `MobileMenuDrawer` (buka/tutup + *focus trap*), status `active` link via `usePathname()` |
| **Beranda (`/`)** | Hero, 3 KPI Cards 2025, 3 Sorotan Wave 2, blok Transparansi, Final CTA | `QuickRegionExplorer` (combobox 15 wilayah), `HomePreviewTabs` (pratinjau ECharts + Leaflet *lazy*) |
| **Kemiskinan, Pendidikan, Kesehatan** | Header indikator, Definisi & catatan Seri Maret / RLS≠HLS / LF SP2020, 4 KPI Cards, blok Sumber & Metodologi | Pemilih sorot wilayah tren, pemilih tahun peringkat (`2021–2025`), ECharts (`Line`, `Bar`/`Dot`, `Lollipop`), Leaflet 2025 (*lazy*), pencarian/sortir tabel, `DownloadControl` feedback |
| **Peta Interaktif (`/peta-interaktif`)** | Header halaman, penjelasan singkat, pita penyangkalan Wilkerstat, atribusi & daftar unduhan | `InteractiveMapWorkspace` (pemilih indikator, pemilih tahun `2025` terkunci, `RegionCombobox`, Leaflet kanvas *lazy*, legenda klikable `K1–K5`, panel detail wilayah, tabel 15 wilayah tersinkronisasi, sinkronisasi URL *query string*) |
| **Analisis Data (`/analisis-data`)** | Pengantar, banner peringatan non-kausalitas, daftar 6 keterbatasan statistik, metodologi | `MultiRegionComparison` (2–4 wilayah), `CorrelationExplorer` (tabs *Pooled/Tahunan/Perubahan* + ECharts *Dumbbell*), `ScatterExplorer` (IQR toggle + ECharts *Scatter*), `GapAndChangeTabs`, tabel 225 baris berpaginasi |
| **Metodologi (`/metodologi`)** | Seluruh 11 seksi dokumentasi, diagram alur metodologi, tabel crosswalk 15 wilayah, daftar unduhan | *Scrollspy* TOC / akordeon mobile TOC, tombol `CitationCopyBlock` (`navigator.clipboard`) |

---

## 3. Strategi Generasi Statis (*Static Generation Strategy*) & Routing

1. **Konfigurasi Ekspor Statis (`output: 'export'`):** Next.js menghasilkan HTML statis lengkap untuk seluruh `7` rute (`/`, `/kemiskinan`, `/pendidikan`, `/kesehatan`, `/peta-interaktif`, `/analisis-data`, `/metodologi`) plus halaman `not-found` (`404.html`) di dalam direktori `out/`.
2. **Keunggulan Kompatibilitas Cloudflare Pages:** Dengan `output: 'export'`, situs **tidak membutuhkan** adapter runtime Workers (`@cloudflare/next-on-pages` maupun OpenNext) — Cloudflare Pages melayani direktori `out/` secara langsung sebagai aset statis murni berlatensi rendah.
3. **Kewajiban Teknis `output: 'export'` (Kritikal bagi Pengembang Wave 4):**
   - `images: { unoptimized: true }` wajib ditetapkan pada `next.config` (karena Next.js Image Optimization API membutuhkan server runtime).
   - Setiap *Client Component* yang memakai `useSearchParams()` (khususnya `/peta-interaktif` dan `/analisis-data`) **wajib dibungkus `<Suspense>`** agar `next build` tidak gagal pada tahap ekspor statis.
   - `headers()` dan `redirects()` di `next.config` **diabaikan** oleh mode ekspor statis; seluruh header keamanan HTTP (`CSP`, `HSTS`, `X-Content-Type-Options`, dll.) dan aturan cache **wajib** ditempatkan pada berkas **`public/_headers`** standar Cloudflare Pages.
   - Tidak ada `app/api/*` Route Handlers dan tidak ada `middleware.ts` runtime.

---

## 4. Strategi Pemuatan Data, Grafik, Peta, dan Aset

### 4.1 Strategi Pemuatan Data (*Data Loading Strategy*)
- **Data Tabular & Analitik (`~50 KB` total terkompresi):** Divalidasi dan dikompilasi saat build menjadi JSON terstruktur di `lib/data/generated/` (diimpor langsung oleh *Server Components* saat SSG sehingga tidak ada *waterfall fetch* tambahan saat halaman terbuka).
- **Data Geometri Peta (`public/geojson/`):** Disimpan sebagai berkas statis terpisah (salinan tunggal teroptimasi) yang di-`fetch` secara *lazy* di klien **hanya** saat komponen peta muncul di *viewport* atau halaman `/peta-interaktif` dibuka, agar bundel JS/HTML halaman teks tidak terbebani geometri.
- **Berkas Unduhan Publik (`public/data/` & `public/geojson/`):** Salinan tervalidasi CSV terproses, 3 GeoJSON 2025 penuh, dan `metadata-public.json` yang ditempatkan saat build oleh skrip kompilasi — **tidak pernah** menyalin berkas `data/raw/`.

### 4.2 Strategi Rendering Grafik (*Apache ECharts*)
- Menggunakan impor modular `echarts/core` + hanya komponen yang dipakai (`LineChart`, `BarChart`, `ScatterChart`, `CustomChart`, `GridComponent`, `TooltipComponent`, `LegendComponent`, `MarkLineComponent`, `AriaComponent`, `CanvasRenderer`).
- Dimuat melalui `next/dynamic(() => import(...), { ssr: false, loading: () => <ChartSkeleton /> })`.
- Memanfaatkan `ResizeObserver` ter-debounce untuk penyesuaian ukuran responsif tanpa memicu *reflow* berulang, serta membersihkan *instance* (`chart.dispose()`) saat *unmount* untuk mencegah kebocoran memori.

### 4.3 Strategi Rendering Geografis (*Leaflet*)
- Leaflet mengakses objek global `window`/`document` saat modul diimpor; oleh karena itu seluruh modul Leaflet **wajib** dimuat secara eksklusif di klien via `next/dynamic(..., { ssr: false, loading: () => <MapSkeleton /> })`.
- Memakai `L.svg()` atau `L.canvas()` tanpa *tile layer* eksternal (latar `#EAF2F8`), sehingga bekerja 100% stabil di perangkat tanpa WebGL dan tidak memerlukan API key *basemap*.

### 4.4 Manajemen Aset & Font
- Font `Plus Jakarta Sans` dan `Inter` dimuat melalui `next/font/google` (diunduh saat *build* dan disimpan sebagai aset lokal *self-hosted* di `out/_next/static/media/`, subset `latin`, `display: 'swap'`), sehingga `CSP` tetap ketat tanpa koneksi runtime ke `fonts.googleapis.com`.

---

## 5. Proses Build, *Deployment*, dan Catatan Kompatibilitas Pustaka

### Urutan Build Deterministik (Satu Perintah Tervalidasi)
1. `validate:data` — Menjalankan gerbang validasi *fail-closed* terhadap sumber kebenaran di `../data/` (gagal langsung jika 1 aturan integritas tidak lolos).
2. `build:data` — Mengompilasi JSON terpecah, mengoptimasi & memvalidasi geometri web (jika belum di-cache), dan menyalin aset unduhan publik terkurasi ke `public/data/` & `public/geojson/`.
3. `typecheck` & `test:unit` — Memeriksa `tsc --noEmit` dan menjalankan unit/contract test data.
4. `next build` — Menghasilkan artefak ekspor statis bersih di `out/`.

### Catatan Kompatibilitas Pustaka yang Wajib Diwaspadai di Wave 4A
1. **Isolasi Direktori Aplikasi (`web/`):** Karena direktori akar proyek berisi `data/`, `scripts/`, `.venv/`, `requirements.txt`, dan `60+` laporan `BPS_*.md`, direkomendasikan menempatkan aplikasi Next.js di subdirektori terisolasi **`web/`** (dengan `Root directory: web` pada Cloudflare Pages, atau skrip pra-build membaca `../data/`). Alternatif penempatan di root akan mencampur `node_modules/` dengan struktur riset Python. *(Dicatat pada `BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md` untuk konfirmasi final Wave 4A).*
2. **Versi Node.js Lokal vs Cloudflare Pages:** Host lokal memakai `Node v26.13.0` (`npm.cmd 11.20.0`), sedangkan Cloudflare Pages biasanya merekomendasikan Node LTS (`20` atau `22`). Pada Wave 4A, tetapkan `"engines": { "node": ">=20.11.0" }` dan uji kompatibilitas pada Node LTS sebelum *deployment*.
3. **Tailwind CSS v3 vs v4 & CSS Leaflet:** Pastikan aturan *preflight* Tailwind tidak merusak tata letak kontainer kontrol Leaflet (`.leaflet-container img`, `.leaflet-pane`) dengan mengisolasi gaya Leaflet pada `styles/leaflet-overrides.css`.
4. **React Strict Mode + Leaflet:** Di mode pengembangan React 18/19 Strict Mode, efek `useEffect` dijalankan dua kali; inisialisasi `L.map()` wajib memeriksa pembersihan (`map.remove()`) pada fungsi *cleanup* agar tidak muncul galat `"Map container is already initialized"`.
