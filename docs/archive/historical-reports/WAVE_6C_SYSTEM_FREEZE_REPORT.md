# WAVE 6C — SYSTEM FREEZE & PRE-REDESIGN CHECKPOINT REPORT
## Lampung Insight

**Proyek:** `lampung-insight`  
**Project Root:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`  
**Tanggal System Freeze:** 27 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Dokumen Pendahulu:** [WAVE_6B_IMPLEMENTATION_REPORT.md](WAVE_6B_IMPLEMENTATION_REPORT.md) · [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md) · [WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md](WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md)  
**Mode Pelaksanaan:** *System Freeze & Non-Destructive Checkpoint* — **0** fitur baru, **0** perubahan UI/kode/dataset/konfigurasi/baseline SHA-256, **0** penghapusan berkas sumber.

---

## 1. Executive Summary

Tahap **Wave 6C** membekukan kondisi sistem **Lampung Insight** pasca-Wave 6B sebelum proyek diserahkan kepada *frontend redesign developer*. Seluruh pemeriksaan dijalankan langsung terhadap kondisi berkas aktual (*live non-destructive inspection*) tanpa mengandalkan laporan terdahulu secara sepihak:

- **Integritas Sistem & Data:** `8/8` gerbang validasi pra-build (`data:validate`) **LOLOS**, `225` observasi BPS (`15` kabupaten/kota × `5` tahun `2021–2025` × `3` indikator) dan `15` fitur `MultiPolygon` GeoJSON Wilkerstat 2025 terverifikasi identik, **`91/91`** snapshot SHA-256 terlindungi Wave 5 cocok 100%, serta **`43/43`** baseline SHA-256 historis Wave 4G cocok 100% (4 laporan Wave 3A–3C.3 berada utuh di `docs/archive/waves/`).
- **Backup Arsip ZIP:** Arsip bersih `LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` berhasil dibuat di `C:\Users\ADVAN\Downloads\UIN2\UIN2\` (`6,99 MB` terkompresi / `24,25 MB` tidak terkompresi, `393` berkas), dibuka kembali dan diverifikasi bebas dari `node_modules`, `.next`, `out`, `coverage`, `test-results`, `.venv`, cache `.tsbuildinfo`, serta **0** berkas `.env` rahasia maupun kredensial.
- **Status Git Checkpoint:** Utilitas `git` terpasang (`git version 2.56.0.windows.4`), namun **belum ada repositori `.git`** pada `lampung-insight/` maupun direktori induknya. Sesuai aturan ketat Wave 6C (*jangan melakukan commit secara membabi buta jika Git belum tersedia*), inisialisasi Git dan pembuatan checkpoint `pre-frontend-redesign` **tidak dipaksakan**; instruksi aman yang siap dijalankan pemilik proyek disertakan pada Bagian 3.
- **Keputusan Kesiapan Handoff:** **`CONDITIONAL READY`** — seluruh *source code*, data, kontrak terlindungi, dokumentasi handoff, dan arsip ZIP freeze **terverifikasi lengkap dan siap digunakan** untuk *frontend redesign*; status ditetapkan `CONDITIONAL READY` secara jujur semata-mata karena **(a)** checkpoint Git `pre-frontend-redesign` belum terbentuk (belum ada `.git`) dan **(b)** `5` verifikasi eksternal/manual (`Node 22 LTS`, `Cloudflare Pages Preview`, `NVDA/JAWS/VoiceOver`, perangkat sentuh fisik, dan header HTTPS produksi) masih berstatus `NOT TESTED` menjelang rilis produksi.

---

## 2. Project State

Inspeksi langsung dilakukan pada 27 November 2026 (`Node.js v26.12.1` lokal; target produksi `.nvmrc = 22`).

### 2.1 Struktur Direktori Induk & Root Proyek

- **Direktori induk (`C:\Users\ADVAN\Downloads\UIN2\UIN2\`):**
  - `lampung-insight/` — direktori utama proyek (utuh, tidak dipindahkan).
  - `.venv/` — lingkungan virtual Python eksternal di direktori induk (tidak disentuh).
  - `LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` — arsip *system freeze* baru hasil Wave 6C.
  - *Catatan folder backup:* Folder bernama `LAMPUNG_INSIGHT_FRONTEND_REDESIGN` tidak ditemukan berada di dalam `C:\Users\ADVAN\Downloads\UIN2\UIN2\` maupun `C:\Users\ADVAN\Downloads\UIN2\`; tidak ada folder backup apa pun yang dihapus atau dimodifikasi.
- **Struktur folder utama `lampung-insight/`:**
  - `web/` — aplikasi Next.js `16.4.6` App Router (*static export*), komponen UI/layout/grafik/peta, DAL, skrip validasi, dan suite pengujian.
  - `data/` — dataset otoritatif BPS & geospasial (`raw/`, `processed/`, `analysis/`, `visualizations/`, `70` berkas, *read-only*).
  - `docs/` — indeks dokumentasi pusat ([docs/README.md](docs/README.md)), 5 laporan sintesis inti, dan arsip historis terstruktur (`docs/archive/`, total `118` berkas).
  - `scripts/` — `3` skrip reproduksibilitas visualisasi statis & koroplet Wave 3B–3C.3.
  - `config/`, `tests/` — folder root bawaan (kosong, tidak dihapus).
  - `.venv/` — lingkungan virtual Python lokal proyek (tidak dihapus dari sumber, dikecualikan dari arsip ZIP).
  - `requirements.txt` — daftar dependensi Python (`pandas`, `numpy`).

### 2.2 Verifikasi Keberadaan Laporan, Dokumentasi & Konfigurasi Inti (`35/35` Hadir)

| Kategori | Berkas Terverifikasi Hadir | Ukuran |
|---|---|---:|
| **Laporan Wave 5A–6B** | [WAVE_5A_IMPLEMENTATION_REPORT.md](WAVE_5A_IMPLEMENTATION_REPORT.md), [WAVE_5B_IMPLEMENTATION_REPORT.md](WAVE_5B_IMPLEMENTATION_REPORT.md), [WAVE_5C_IMPLEMENTATION_REPORT.md](WAVE_5C_IMPLEMENTATION_REPORT.md), [WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md](WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md), [WAVE_6B_IMPLEMENTATION_REPORT.md](WAVE_6B_IMPLEMENTATION_REPORT.md) | `27,7–37,6 KB` |
| **Kontrak Handoff & Audit Root** | [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md), [FINAL_PRODUCT_AUDIT_REPORT.md](FINAL_PRODUCT_AUDIT_REPORT.md), [DOCUMENTATION_CLEANUP_REPORT.md](DOCUMENTATION_CLEANUP_REPORT.md) | `14,6–55,4 KB` |
| **README & Dokumentasi Frontend** | [README.md](README.md), [docs/README.md](docs/README.md), [web/README.md](web/README.md), [web/ARCHITECTURE.md](web/ARCHITECTURE.md), [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md), serta `31` dokumen di `web/docs/` | Aktif & sinkron Wave 6B |
| **Konfigurasi Build & Deployment** | [web/package.json](web/package.json), [web/package-lock.json](web/package-lock.json), [web/next.config.ts](web/next.config.ts), [web/tsconfig.json](web/tsconfig.json), [web/eslint.config.mjs](web/eslint.config.mjs), [web/postcss.config.mjs](web/postcss.config.mjs), [web/vitest.config.mts](web/vitest.config.mts), [web/playwright.config.ts](web/playwright.config.ts), [web/.nvmrc](web/.nvmrc) (`22`), [web/.gitignore](web/.gitignore), [web/public/_headers](web/public/_headers) | Lengkap |
| **Rute Sistem & SEO** | [web/app/error.tsx](web/app/error.tsx), [web/app/global-error.tsx](web/app/global-error.tsx), [web/app/not-found.tsx](web/app/not-found.tsx), [web/app/robots.ts](web/app/robots.ts), [web/app/sitemap.ts](web/app/sitemap.ts), [web/public/og-image.png](web/public/og-image.png) | Lengkap |
| **Aset Data & Geospasial** | [data/processed/lampung_insight_dataset.csv](data/processed/lampung_insight_dataset.csv), [data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson](data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson), serta `4` aset publik di `web/public/data/` dan `web/public/geojson/` | Utuh & tervalidasi |

### 2.3 Pemeriksaan `.env`, `.env.example`, dan Potensi Kredensial

- **`web/.env.example`:** **Hadir (`426` bytes, aman)**. Hanya berisi komentar dokumentasi dan contoh terkomentar `# NEXT_PUBLIC_SITE_URL=https://example.pages.dev`, disertai peringatan eksplisit agar tidak pernah menyimpan `BPS_API_KEY` atau kredensial privat.
- **`.env` / `.env.local` / `.env.production`:** **Tidak ada (`0` berkas)** di seluruh `lampung-insight/`.
- **Pemindaian Kredensial & Rahasia:** Pemindaian terhadap berkas teks/sumber (`0` berkas `.pem`/`.key`/`.p12`/`.pfx`/`.npmrc`/`id_rsa` di luar `.venv`; `0` private key, `0` AWS key, `0` GitHub/API token, `0` parameter `key=`/`token=` pada URL). Tiga kecocokan literal frasa `"Bearer token"` hanya berasal dari kode pendeteksi kebocoran Gate 8 sendiri (`web/lib/data/validate-data.ts`, `web/scripts/validate-data.mjs`) dan laporan QA historis (`BPS_WAVE_4C_QA_REPORT.md`).
- **Catatan `.venv`:** Berkas `.venv/Lib/site-packages/pip/_vendor/certifi/cacert.pem` adalah bundel sertifikat CA publik bawaan `pip` di lingkungan virtual lokal dan **dikecualikan sepenuhnya** dari arsip ZIP bersama seluruh folder `.venv/`.

---

## 3. Git Checkpoint dan Commit Hash

| Atribut Git | Status Aktual Terverifikasi |
|---|---|
| **Git Binary Lokal** | Terpasang (`git version 2.56.0.windows.4`) |
| **Status Repositori `.git`** | **BELUM TERSEDIA** — `git rev-parse --show-toplevel` keluar dengan kode `128`: `fatal: not a git repository (or any of the parent directories): .git` (diperiksa pada `UIN2\`, `UIN2\UIN2\`, `lampung-insight\`, dan `lampung-insight\web\`) |
| **Branch Aktif** | `Tidak tersedia (belum menjadi repositori Git)` |
| **Commit Hash Terakhir** | `Tidak tersedia (belum menjadi repositori Git)` |
| **Tag / Checkpoint `pre-frontend-redesign`** | **BELUM DIBUAT** *(sengaja tidak diinisialisasi atau di-commit sepihak agar mematuhi aturan ketat Wave 6C)* |

### Instruksi Aman Membuat Checkpoint Git `pre-frontend-redesign` (Opsional oleh Pemilik Proyek)

Apabila pemilik proyek ingin menambahkan kendali versi Git sebelum *frontend redesign developer* mulai bekerja, jalankan langkah non-destruktif berikut dari `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`:

1. Buat `.gitignore` di root proyek (`lampung-insight/.gitignore`) agar artefak berat/rahasia tidak ikut ter-commit:
   ```gitignore
   .venv/
   __pycache__/
   *.pyc
   node_modules/
   web/node_modules/
   web/.next/
   web/out/
   web/coverage/
   web/playwright-report/
   web/test-results/
   *.tsbuildinfo
   .env
   .env.*
   !.env.example
   *.log
   .DS_Store
   Thumbs.db
   ```
2. Inisialisasi repositori, tinjau daftar berkas terlebih dahulu (`git status`), lalu buat commit awal dan tag checkpoint:
   ```powershell
   cd C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight
   git init -b main
   git status
   # Pastikan tidak ada .venv/, node_modules/, .next/, out/, coverage/, test-results/, atau .env rahasia
   git add .
   git commit -m "chore(freeze): Wave 6C system freeze pre-frontend-redesign"
   git tag -a pre-frontend-redesign -m "Lampung Insight Wave 6C system freeze before frontend redesign"
   git rev-parse HEAD
   ```

---

## 4. Backup ZIP: Lokasi, Ukuran, Jumlah Berkas & Verifikasi

| Properti Arsip | Nilai Terverifikasi |
|---|---|
| **Nama Arsip** | `LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` |
| **Lokasi Lengkap** | `C:\Users\ADVAN\Downloads\UIN2\UIN2\LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` |
| **Ukuran Terkompresi** | **`7.329.078` bytes (`6,99 MB`)** |
| **Ukuran Tidak Terkompresi** | **`25.429.513` bytes (`24,25 MB`)** |
| **Jumlah Total Berkas** | **`393` berkas** (berakar bersih di dalam `lampung-insight/`) |
| **SHA-256 Arsip ZIP** | `653d7103862948083d63f75a8eb854c2f6f2747449dabb30d8e388b946457a67` |
| **Verifikasi Pembukaan & Struktur** | **PASS** — dibuka ulang dengan `System.IO.Compression.ZipFile::OpenRead`, `28/28` berkas wajib hadir, **`0` temuan berkas/direktori terlarang** |
| **Status File Sumber Asli** | **Utuh 100%** — 0 file sumber dihapus, dipindahkan, atau diubah; 0 file terkunci selama kompresi |

*Catatan transparansi:* Laporan ini (`WAVE_6C_SYSTEM_FREEZE_REPORT.md`) dibuat tepat setelah arsip ZIP diverifikasi agar dapat mencatat ukuran, jumlah berkas, dan SHA-256 arsip secara akurat; oleh karena itu `WAVE_6C_SYSTEM_FREEZE_REPORT.md` berada di root proyek bersama seluruh dokumentasi Wave 5A–6B dan tidak mengubah isi arsip yang sudah dibekukan.

---

## 5. Backup Contents & Exclusions

### 5.1 Rincian Isi Arsip (`393` Berkas, `24,25 MB` Uncompressed)

| Kelompok Direktori dalam `lampung-insight/` | Jumlah Berkas | Ukuran Uncompressed | Ringkasan Isi |
|---|---:|---:|---|
| `web/` | `192` | `3.513.045 B` (`3,35 MB`) | Source code Next.js (`app/`, `components/`, `config/`, `lib/`, `types/`), `public/` (`_headers`, `og-image.png`, 4 aset unduhan publik), `scripts/`, `tests/`, `docs/` (`31` dok), `README.md`, `ARCHITECTURE.md`, `DESIGN_FOUNDATION.md`, `package.json`, `package-lock.json`, `next.config.ts`, `.nvmrc`, `.gitignore`, `.env.example` |
| `docs/` | `118` | `1.269.834 B` (`1,21 MB`) | Indeks dokumentasi [docs/README.md](docs/README.md), 5 laporan sintesis inti, dan seluruh arsip historis Wave 1–4G (`docs/archive/`) |
| `data/` | `70` | `20.285.058 B` (`19,35 MB`) | Dataset BPS `raw/` (`15` berkas), `processed/` (CSV 225 observasi, CSV validasi, GeoJSON Wilkerstat 2025), `analysis/` (`23` CSV EDA), dan `visualizations/` (statis Wave 3B & geografis Wave 3C.3) |
| `(root files)` | `10` | `287.259 B` (`0,27 MB`) | `README.md`, `FRONTEND_REDESIGN_HANDOFF.md`, `FINAL_PRODUCT_AUDIT_REPORT.md`, `DOCUMENTATION_CLEANUP_REPORT.md`, `WAVE_5A..6B` reports (`5` berkas), `requirements.txt` |
| `scripts/` | `3` | `74.317 B` (`0,07 MB`) | Skrip reproduksibilitas visualisasi statis & koroplet Wave 3B–3C.3 |
| **Total** | **`393`** | **`25.429.513 B` (`24,25 MB`)** | **100% dapat dibangun ulang dengan `npm ci && npm run build`** |

### 5.2 Daftar Pengecualian Aktif (*Exclusions*)

| Kategori Pengecualian | Ditemukan & Dilewati pada Run Ini | Aturan Pengecualian Aktif (Terverifikasi `0` di ZIP) |
|---|---|---|
| **Dependensi & Lingkungan Virtual** | `web/node_modules`, `.venv` | `node_modules`, `.venv` |
| **Build & Output Statis** | `web/.next`, `web/out` | `.next`, `out` *(dapat direproduksi deterministik via `npm run build`)* |
| **Artefak Pengujian & Coverage** | `web/coverage`, `web/test-results` | `coverage`, `playwright-report`, `test-results` |
| **Cache & Berkas Sementara** | `web/tsconfig.tsbuildinfo` | `*.tsbuildinfo`, `.turbo`, `.cache`, `__pycache__`, `.pytest_cache`, `*.log`, `*.tmp`, `*.bak`, `Thumbs.db`, `.DS_Store` |
| **Kredensial, Rahasia & `.git`** | *(0 ditemukan)* | `.env`, `.env.*` *(kecuali `.env.example`)*, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `.npmrc`, `id_rsa`, `.git` |

---

## 6. Protected System Contracts (16 Kontrak Wajib)

Keenam belas kontrak berikut **dibekukan** dan **tidak boleh diubah selama *frontend redesign* tanpa persetujuan eksplisit** (selaras dengan [FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md) §6):

| # | Kontrak Terlindungi | Lokasi Kode / Data Kanonik | Invarian yang Wajib Dijaga |
|---:|---|---|---|
| 1 | **Dataset 225 Observasi** | `data/processed/lampung_insight_dataset.csv`, `web/lib/data/generated/dataset.generated.json` | Tepat `225` baris, 6 kolom baku, `0` hilang, `0` duplikat, SHA-256 `fbc477529221ba21...` |
| 2 | **Data 15 Kabupaten/Kota Lampung** | `web/lib/data/regions.ts`, `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | Tepat `15` kode BPS (`1801–1813`, `1871`, `1872`), pemetaan resmi kab/kota |
| 3 | **Data Historis 2021–2025** | `web/lib/data/constants.ts`, `web/lib/data/dataset.ts` | Rentang tahun `2021, 2022, 2023, 2024, 2025` utuh tanpa interpolasi/substitusi |
| 4 | **Tiga Indikator Utama BPS** | `web/lib/data/indicators.ts` | Kemiskinan (`var_id=36`, Seri Maret, `%`), RLS Metode Baru (`var_id=243`, `Tahun`), UHH LF SP2020 (`var_id=241`, `Tahun`) |
| 5 | **Seluruh CSV, JSON, dan GeoJSON** | `data/**`, `web/lib/data/generated/*`, `web/public/data/*`, `web/public/geojson/*` | `91/91` snapshot Wave 5, `43/43` baseline Wave 4G, `8/8` gerbang `data:validate` LOLOS |
| 6 | **Perhitungan Statistik & Ranking** | `web/lib/data/statistics.ts`, `web/lib/data/formatters.ts` | *Average rank* (`calculateAverageRanks`), gap tahunan, 15/15 arah perbaikan, rata-rata sederhana 15 wilayah (bukan agregat provinsi berbobot), tanpa skor komposit & tanpa garis regresi |
| 7 | **Algoritma Fisher–Jenks & Batas Kelas K1–K5** | `web/lib/maps/map-config.ts`, `web/components/maps/FisherJenksLegend.tsx` | Klasifikasi *Fisher–Jenks* `k = 5`, batas `K1–K5` 2025, GVF exact (`0,9815` / `0,9932` / `0,9753`), label `K1–K5` tidak boleh `aria-hidden` |
| 8 | **Chart Data & Konfigurasi Visualisasi Terhubung Data** | `web/lib/charts/chart-data.ts`, `web/lib/charts/echarts-core.ts`, `web/components/charts/*` | 14 grafik ECharts (`3+3+3+5`), zero-baseline bar chart Kemiskinan/RLS, Cleveland Dot Plot UHH (`73,0–76,2 Tahun` + pengungkapan skala), 3 scatter plot tanpa garis regresi, alternatif tabel `<details>` |
| 9 | **Data Flow & Sumber Data** | `web/scripts/prepare-data.mjs`, `web/scripts/validate-data.mjs`, `web/lib/data/*`, `web/config/approved-eda.config.ts`, `web/config/insights-recommendations.config.ts` | Pipeline *read-only* satu arah `data/ → prepare → validate → DAL → RSC → Client Islands`; atribusi BPS independen & disclaimer Wilkerstat 2025 wajib tampil |
| 10 | **Filter Tahun, Wilayah, dan Indikator** | `web/components/pages/InteractiveDataTable.tsx`, `web/components/pages/RegionalComparator.tsx`, `web/components/maps/InteractiveMapExplorer.tsx`, `web/components/pages/QuickRegionExplorer.tsx` | Pencarian non-RegExp aman, filter kab/kota, pengurutan `aria-sort`, pilihan 2–4 wilayah + 3 preset, filter 3 lapisan indikator & kelas `K1–K5` |
| 11 | **URL State, Query Parameters & Deep-Link** | `web/lib/maps/map-config.ts`, `web/lib/url/comparator-url.ts` | `/peta-interaktif/` (`?indikator=`, `?wilayah=`, `?tahun=`), `/analisis-data/` (`?wilayah=1871` & `?wilayah=1871,1872`), sinkronisasi 2 arah (`pushState` + `popstate` Back/Forward), preservasi query/hash, fallback aman query tak valid |
| 12 | **Navigasi & Interaksi Fungsional** | `web/components/layout/SiteHeader.tsx`, `SiteFooter.tsx`, `BackToTopButton.tsx`, `web/components/pages/RelatedIndicators.tsx`, `SectionJumpNav.tsx`, `CitationCopyBox.tsx`, `web/app/error.tsx`, `global-error.tsx`, `not-found.tsx` | 7 rute utama + `404` + error boundaries, `<Link prefetch={false}>`, anchor IDs (`#konten-utama`, `#kanvas-peta`, `#pembanding-wilayah`, dll.), kurasi `RelatedIndicators`, format tanggal lokal `CitationCopyBox` |
| 13 | **Export & Download** | `web/components/pages/DataDownloadLinks.tsx`, `web/components/ui/DownloadControl.tsx`, `web/public/data/*`, `web/public/geojson/*` | 4 aset unduhan publik HTTP `200`, sanitasi anti-CSV-injection, bebas raw JSON internal & path lokal |
| 14 | **SEO, Metadata, Sitemap & Robots** | `web/lib/seo.ts`, `web/app/layout.tsx`, `web/app/robots.ts`, `web/app/sitemap.ts`, `web/public/og-image.png`, `web/app/icon.svg` | Canonical/OG kondisional (`getVerifiedSiteUrl`, `0` `localhost`), `404` `noindex, nofollow`, deskripsi unik 7 rute, `og-image.png` `1200×630` |
| 15 | **Accessibility Behavior** | `web/components/layout/SkipLink.tsx`, `SiteHeader.tsx`, `LeafletMapCanvas.tsx`, `web/tests/a11y/wcag.spec.ts` | WCAG 2.2 AA (`0` Critical/Serious), 1 `<h1>` per halaman, *focus trap* mobile drawer + `Escape`, target sentuh `≥ 44×44 px`, kontras `≥ 4,5:1`, `prefers-reduced-motion`, `aria-label` tombol peta (`"100% — Kembalikan tampilan penuh Provinsi Lampung"`) |
| 16 | **Konfigurasi Next.js & Cloudflare Deployment** | `web/next.config.ts`, `web/public/_headers`, `web/.nvmrc`, `web/package.json` | `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`, pengecualian `*.dev.tsx` dari `web/out/`, CSP ketat (`default-src 'self'`, 0 domain eksternal), isolasi bundel `/metodologi/` (`0 KB` ECharts/Leaflet), monorepo root Cloudflare Pages (`web/out`, `NODE_VERSION=22`) |

---

## 7. Frontend Redesign Permissions (Pemisahan Kewenangan)

Untuk mencegah regresi selama redesign, seluruh berkas dikelompokkan tegas ke dalam 3 zona kewenangan:

### 7.1 Protected System Logic *(Dilarang Diubah Tanpa Persetujuan Arsitektur & Data)*
- Seluruh `data/**`, `scripts/**`, `docs/archive/**`.
- Seluruh `web/lib/data/**`, `web/lib/charts/chart-data.ts`, `web/lib/charts/echarts-core.ts`, `web/lib/maps/geojson-loader.ts`, `web/lib/maps/map-config.ts`, `web/lib/maps/map-data.ts`, `web/lib/url/comparator-url.ts`, `web/lib/seo.ts`.
- Seluruh `web/scripts/**` (`prepare-data.mjs`, `validate-data.mjs`, `run-data-tests.mjs`, `run-lighthouse-audit.mjs`, `serve-static-out.mjs`).
- Data analitik di `web/config/approved-eda.config.ts`, `web/config/insights-recommendations.config.ts`, serta disclaimer & tautan BPS di `web/config/site.config.ts`.
- Kontrak `web/tests/**` (hanya boleh disesuaikan dengan persetujuan jika selector visual baru disepakati, tidak boleh melemahkan asersi fungsional/a11y/keamanan).

### 7.2 Frontend Components yang Boleh Didesain Ulang *(Visual, Layout, Tipografi & Styling)*
Selama kontrak prop, aksesibilitas (`≥ 44px`, kontras `≥ 4,5:1`, urutan heading), dan *zero external CDN* tetap dipatuhi:
- **Token & Gaya Global:** [web/app/globals.css](web/app/globals.css) (warna, spasi, radius, bayangan, ritme tipografi — dengan syarat tetap sinkronkan [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md) dan menjaga kontras WCAG AA serta palet data yang dapat dibedakan untuk buta warna).
- **Komponen Layout Murni:** `Container.tsx`, `Section.tsx`, `Divider.tsx`, `Stack.tsx`, `PageHeader.tsx`, `SiteFooter.tsx` *(identitas independen & tautan BPS wajib dipertahankan)*, `BackToTopButton.tsx` *(perilaku anti-overlap & `prefers-reduced-motion` wajib dijaga)*.
- **UI Primitif (`web/components/ui/`):** `Alert.tsx`, `AppLink.tsx`, `Badge.tsx`, `Breadcrumb.tsx`, `Button.tsx`, `Card.tsx`, `DownloadControl.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `KPICard.tsx`, `MiniSparkline.tsx`, `Skeleton.tsx`, `SourceAttribution.tsx`, `Tabs.tsx`, `Tooltip.tsx`.
- **Komponen Presentasi Halaman (`web/components/pages/`):** `PageIntro.tsx`, `SectionJumpNav.tsx`, `YearLabel.tsx`, `IndicatorOverview.tsx`, `IndicatorDefinition.tsx`, `AnalyticalStoryFrame.tsx`, `DataTable.tsx`, `InsightsAndRecommendations.tsx`, `DataSourceNote.tsx`, `MethodologyNote.tsx`, `DataDownloadLinks.tsx`, `IndicatorDetailTemplate.tsx` *(seluruh anchor ID seksi wajib tetap ada)*.
- **Visual Theme Grafik & Wrapper:** `web/lib/charts/chart-theme.ts`, `ChartContainer.tsx`, `ChartHeader.tsx`, `ChartStates.tsx`, `MapStates.tsx` *(tanpa mengubah skala data, zero-baseline, atau alternatif tabel `<details>`)*.
- **Komposisi Halaman (`web/app/**/page.tsx`, `web/app/not-found.tsx`):** Penataan grid, hierarki visual, dan presentasi konten selama pemanggilan DAL, prop, anchor ID, dan isolasi bundel `/metodologi/` tidak berubah.

### 7.3 Integrasi yang Membutuhkan Persetujuan Sebelum Diubah *(Hybrid Logic + UI)*
Perubahan struktur atau perilaku pada berkas berikut **memerlukan persetujuan terlebih dahulu** karena terkait langsung dengan URL state, *focus trap*, test hooks E2E/WCAG, performa mobile, atau kebijakan CSP:
- `web/components/maps/InteractiveMapExplorer.tsx`, `LeafletMapCanvas.tsx`, `FisherJenksLegend.tsx`, `RegionDetailPanel.tsx` *(URL sync 2 arah, proyeksi tunggal, yielding mobile, `data-testid="map-viewport"`, `path[data-region-code]`, kontrol `100%`, above-the-fold)*.
- `web/components/pages/RegionalComparator.tsx` *(multi-region `?wilayah=`, `pushState`/`popstate`, notifikasi fallback, format peringkat)* dan `InteractiveDataTable.tsx` *(filter/sort/deep-link `&indikator=`)*.
- `web/components/pages/QuickRegionExplorer.tsx`, `RelatedIndicators.tsx`, `CitationCopyBox.tsx`, `DeferredChartSlots.tsx`.
- `web/components/charts/EChartsRenderer.tsx`, `LineChart.tsx`, `BarChart.tsx`, `DumbbellChart.tsx`, `ScatterChart.tsx`.
- `web/components/layout/SiteHeader.tsx` *(focus trap dialog mobile, `aria-label="Buka menu navigasi"`, `Escape`)* & `SkipLink.tsx`.
- `web/app/layout.tsx` (`<html lang="id" data-scroll-behavior="smooth">`, font self-hosted), `web/app/error.tsx`, `web/app/global-error.tsx`.
- `web/next.config.ts`, `web/public/_headers`, `web/package.json` (penambahan dependensi/font/library baru wajib disetujui).

---

## 8. Known Limitations & Untested Items

### 8.1 Item Wajib Diverifikasi Sebelum Production Release (`NOT TESTED`)

Seluruh item berikut **belum diuji** pada lingkungan lokal dan **tidak boleh dianggap sudah lulus** sebelum diverifikasi secara nyata menjelang rilis produksi / penjurian:

1. **Build menggunakan Node.js 22 LTS (`NOT TESTED`):** Lingkungan lokal saat ini menjalankan Node `v26.12.1`; build produksi di lingkungan Node `22.x LTS` (sesuai `web/.nvmrc`) belum dieksekusi langsung.
2. **Cloudflare Pages Preview (`NOT TESTED`):** Belum dilakukan deployment aktual ke Cloudflare Pages Preview (monorepo root + `cd web && npm ci && npm run build` + `web/out` + `NODE_VERSION=22` + `NEXT_PUBLIC_SITE_URL`).
3. **Manual Screen Reader Testing — NVDA / JAWS / VoiceOver (`NOT TESTED`):** Pengujian aksesibilitas baru dilakukan secara otomatis via Playwright + `axe-core` WCAG 2.2 AA dan Lighthouse; uji pembaca layar manual oleh operator belum dijalankan.
4. **Physical Mobile Touch Testing (`NOT TESTED`):** Responsivitas `360px–1440px` baru diuji melalui emulasi browser Playwright & Lighthouse; interaksi sentuh peta, tabel, dan drawer pada perangkat ponsel/tablet fisik belum diuji.
5. **Production Deployment & HTTPS Headers (`NOT TESTED`):** Header keamanan (`_headers`: HSTS, CSP, `X-Frame-Options`, `Cache-Control`) dan kompresi Brotli/TLS baru diverifikasi melalui server lokal `serve-static-out.mjs --with-headers --compress`, belum pada edge HTTPS produksi.

### 8.2 Keterbatasan Non-Blocking yang Diketahui
- **Git repository lokal belum diinisialisasi** (lihat Bagian 3 untuk instruksi aman).
- **Item ditunda secara sadar dari Wave 6B:** Aturan `Cache-Control` eksplisit untuk `/og-image.png`, `/robots.txt`, `/sitemap.xml` (`W6A-07`), serta fitur opsional ekspor CSV terfilter & PNG grafik (`W6A-08`).

---

## 9. Run Instructions

### 9.1 Menjalankan dari Direktori Proyek atau Hasil Ekstraksi ZIP

Prasyarat: **Node.js `>= 20.9.0`** (disarankan **Node.js 22 LTS** sesuai `web/.nvmrc`). Di Windows PowerShell, gunakan `npm.cmd` apabila kebijakan eksekusi memblokir `npm.ps1`.

```powershell
# (Opsional jika memulihkan dari arsip ZIP)
Expand-Archive -Path "C:\Users\ADVAN\Downloads\UIN2\UIN2\LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip" -DestinationPath "C:\path\tujuan"

# Masuk ke aplikasi frontend
cd C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web

# Instal dependensi terkunci (package-lock.json)
npm.cmd ci

# Menjalankan server pengembangan (http://localhost:3000, termasuk /ui-preview/)
npm.cmd run dev
```

### 9.2 Perintah Validasi & Verifikasi Pasca-Redesign

```powershell
cd C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web

npm.cmd run typecheck        # TypeScript strict (0 error)
npm.cmd run lint             # ESLint flat config (0 error, 0 warning)
npm.cmd run test:data        # 21 tes integrasi data & penolakan data rusak
npm.cmd run test:coverage    # Vitest unit & integration (45/45) + coverage lib/
npm.cmd run build            # data:prepare -> data:validate (8 gates) -> next build (web/out/)
npm.cmd run test:e2e         # Playwright E2E (7 rute, 6 viewport, CSP _headers, deep-link)
npm.cmd run test:a11y        # Playwright WCAG 2.2 AA (axe-core, focus trap, keyboard, >=44px)
npm.cmd run audit:lighthouse # Lighthouse Desktop + Mobile Slow 4G atas web/out/
```

---

## 10. Integrity Check Results (Eksekusi Non-Destruktif Wave 6C)

Tabel berikut mencatat **hanya pemeriksaan yang benar-benar dijalankan** pada sesi Wave 6C (27 November 2026):

| Pemeriksaan Non-Destruktif | Metode Aktual | Hasil Terverifikasi | Status |
|---|---|---|---|
| **Keberadaan 35 Berkas Wajib** | Skrip inspeksi `wave6c_inspect.mjs` | **`35/35` hadir** (`missing: []`), termasuk `README.md`, `FRONTEND_REDESIGN_HANDOFF.md`, laporan Wave 5A–6B, `web/DESIGN_FOUNDATION.md`, `web/ARCHITECTURE.md`, `web/.env.example`, `web/public/_headers`, `error.tsx`, `global-error.tsx` | **PASS** |
| **8 Fail-Closed Data Validation Gates** | `node scripts/validate-data.mjs` (di `web/`) | **`8/8` Gates LOLOS** (`0` fatal issues) | **PASS** |
| **Integritas Dataset CSV & Paritas Publik** | Re-komputasi CSV + perbandingan SHA-256 | **`225` baris**, `15` wilayah, `5` tahun (`2021–2025`), `3` indikator, `processed === public` (`fbc477529221ba21...`) | **PASS** |
| **Integritas GeoJSON 2025** | Re-komputasi `web/public/geojson/lampung_indicators_2025.geojson` | **`15/15` fitur `MultiPolygon`**, SHA-256 `3e3f55370d43a896...` | **PASS** |
| **91 Protected SHA-256 Snapshot (Wave 5)** | Skrip `wave6c_check_91.mjs` terhadap `protected_sha256_before.json` | **`91/91` cocok 100%** (`failed: []`) | **PASS** |
| **43 Historical SHA-256 Baselines (Wave 4G)** | Verifikasi terhadap `BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md` | **`43/43` cocok 100%** (`failed: []`; 4 laporan Wave 3A–3C.3 terverifikasi utuh di `docs/archive/waves/`) | **PASS** |
| **Pemindaian `.env` Rahasia & Kredensial** | Pemindaian nama berkas + pola kunci/token/URL di seluruh proyek | **`0` `.env` rahasia**, **`0` kredensial/API key** (`web/.env.example` aman) | **PASS** |
| **Verifikasi Arsip ZIP Freeze** | `System.IO.Compression.ZipFile::OpenRead` pada `LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` | **Terbuka valid**, `393` berkas, `6,99 MB`, `28/28` berkas wajib hadir, **`0` item terlarang/rahasia** | **PASS** |
| **Tautan Relatif Markdown Seluruh Repo** | Pemindaian seluruh berkas `.md` proyek (di luar `.venv`) | **`712/712` tautan relatif valid (`0` rusak)** pada `166` berkas `.md`, termasuk `WAVE_6C_SYSTEM_FREEZE_REPORT.md` | **PASS** |
| **Git Repository & Checkpoint `pre-frontend-redesign`** | `git rev-parse` / `git status` / `git tag` | **Repositori `.git` belum ada** (`exit 128`); tidak dibuat commit sepihak | **NOT AVAILABLE** |
| **Build Node 22 LTS, Cloudflare Preview, NVDA/VoiceOver, Touch Fisik & HTTPS Edge** | Di luar lingkungan lokal | Tidak dijalankan di sesi ini | **NOT TESTED** |

*(Catatan: Pengujian `typecheck`, `lint`, `test:data`, `test:coverage` `45/45`, `build`, `test:e2e` `5/5`, `test:a11y` `3/3`, dan `audit:lighthouse` `14/14` tidak dijalankan ulang pada Wave 6C karena tidak ada perubahan kode sejak eksekusi penuh Wave 6B yang seluruhnya lulus — lihat [WAVE_6B_IMPLEMENTATION_REPORT.md](WAVE_6B_IMPLEMENTATION_REPORT.md).)*

---

## 11. Handoff Readiness Status

### Status Akhir: **`CONDITIONAL READY`**

- **Kesiapan Teknis untuk Memulai Frontend Redesign:** **SIAP.** Arsip *system freeze* (`LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip`, `6,99 MB`, `393` berkas, `0` rahasia), integritas data (`8/8` gates, `91/91` & `43/43` SHA-256), serta dokumentasi kontrak ([FRONTEND_REDESIGN_HANDOFF.md](FRONTEND_REDESIGN_HANDOFF.md), [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md), [web/ARCHITECTURE.md](web/ARCHITECTURE.md)) seluruhnya telah terverifikasi utuh.
- **Alasan Penetapan `CONDITIONAL READY` (Bukan `READY` Mutlak):**
  1. **Prasyarat Checkpoint Git (`pre-frontend-redesign`):** Repositori Git lokal belum diinisialisasi sehingga belum ada *commit hash* dan tag `pre-frontend-redesign`. Pemilik proyek disarankan menjalankan langkah Bagian 3 terlebih dahulu (atau secara eksplisit menetapkan `LAMPUNG_INSIGHT_WAVE_6C_SYSTEM_FREEZE.zip` sebagai satu-satunya titik rollback resmi sebelum redesign dimulai).
  2. **Prasyarat Sebelum Production Release:** Kelima item `NOT TESTED` pada Bagian 8.1 (`Node 22 LTS`, `Cloudflare Pages Preview`, *manual screen reader*, *physical mobile touch*, dan *production HTTPS headers*) tetap wajib diselesaikan setelah redesign selesai sebelum *go-live* / penjurian final.

---

*Wave 6C selesai dan berhenti di sini sesuai instruksi. Tidak ada pekerjaan Wave 7 maupun perubahan fitur yang dilakukan.*
