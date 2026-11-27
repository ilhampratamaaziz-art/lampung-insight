# Laporan Quality Assurance Wave 4E — Lampung Insight

**Dokumen:** `BPS_WAVE_4E_QA_REPORT.md`  
**Fase:** Wave 4E — Eksekusi Pengujian Resmi, Verifikasi Static Export & Browser QA 28 Render  
**Lingkungan Eksekusi:** Windows (`C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web`), Node.js `v26.12.1`, npm `npm.cmd`, Google Chrome Headless CDP (`C:\Program Files\Google\Chrome\Application\chrome.exe`)  
**Tanggal Pengujian:** 26 November 2026  
**Status Akhir QA:** **PASS (`28/28` render, `21/21` data tests, `8/8` validation gates, `0` galat TypeScript/ESLint, `0` vulnerabilitas)**

---

## 1. Hasil Eksekusi Seluruh Pengujian Resmi Proyek (Pasca-Perbaikan Chart)

Seluruh perintah dieksekusi langsung dari `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web` (tidak ada backend Python / `pytest` pada proyek ini; `tests/` akar kosong dan `requirements.txt` hanya memuat `pandas` & `numpy` untuk skrip historis Wave 2/3C.3):

| # | Pengujian | Perintah Aktual | Exit Code | Jumlah Test | PASS / FAIL | Error & Warning | Status |
|---:|---|---|---:|---:|---|---|---|
| 1 | TypeScript Strict Check | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | — | PASS | `0` error, `0` warning | **PASS** |
| 2 | ESLint Check (Next.js + React 19 hooks) | `npm.cmd run lint` (`eslint .`) | `0` | — | PASS | `0` error, `0` warning | **PASS** |
| 3 | 21 Data Integration Tests | `npm.cmd run test:data` (`node scripts/run-data-tests.mjs`) | `0` | `21` (`5` suite) | **21 PASS / 0 FAIL** (`2328.21 ms`) | `0` error, `0` warning | **PASS** |
| 4 | 8 Fail-Closed Validation Gates | `npm.cmd run data:validate` (`node scripts/validate-data.mjs`) | `0` | `8` gerbang | **8 PASS / 0 FAIL** | `0` temuan fatal | **PASS** |
| 5 | Production Build & Static Export | `npm.cmd run build` (`data:prepare && data:validate && next build`) | `0` | `10/10` rute statis | **PASS** (`33,081 ms`) | `0` error; `1` warning non-fatal Turbopack (`package-lock.json` di `C:\Users\ADVAN` di luar direktori proyek diabaikan) | **PASS** |
| 6 | Audit Dependensi | `npm.cmd audit` | `0` | `0` vuln | **0 vulnerabilities** (`0` critical, `0` high, `0` moderate, `0` low) | `0` error, `0` warning | **PASS** |

---

## 2. Verifikasi Production Build & Static Export (`web/out/`)

Audit langsung atas direktori keluaran produksi `web/out/` dan pengujian penayangan via server HTTP statis lokal (`127.0.0.1` — tanpa `next dev`):

- **Total berkas ekspor:** **`83` berkas** (`5,546,970` B / **`5.29 MiB`**).
- **Kelengkapan 7 rute publik (`index.html`):** `/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/` — **`0` rute hilang**.
- **Kelengkapan 4 aset publik:** `data/lampung_insight_dataset.csv`, `data/metadata-public.json`, `data/sumber-dan-metodologi.md`, `geojson/lampung_indicators_2025.geojson` — **`0` aset hilang**.
- **Ukuran JS chunk (`_next/static/chunks/*.js`):** `8` berkas total `1,204.63 KiB` (chunk tree-shaken ECharts terbesar `620.17 KiB` *uncompressed*, terisolasi hanya pada rute grafik).
- **Keamanan & kebersihan ekspor:** `0` berkas `/ui-preview`, `0` berkas `*_raw.json`, `0` kebocoran `BPS_API_KEY`/token/path lokal (`C:\Users\ADVAN` maupun `C:\Users\LENOVO`), `0` permintaan HTTP `4xx`/`5xx` selama pengujian seluruh 28 render.

---

## 3. Browser QA — 28 Render (7 Halaman × 4 Viewport)

Pengujian dijalankan nyata menggunakan Google Chrome Headless melalui Chrome DevTools Protocol (CDP) langsung terhadap static export `web/out/` pada seluruh **28 kombinasi** (`desktop-1440`: `1440×900`, `laptop-1280`: `1280×800`, `tablet-768`: `768×1024`, `mobile-375`: `375×812`). Setiap kanvas ECharts diverifikasi memiliki dimensi `width > 0 && height > 0`, piksel tergambar non-transparan, tidak terpotong batas horizontal, tidak menyisakan overlay loading/error, serta memiliki tabel `<details>` aksesibel.

| Halaman | Viewport | Render | Chart | Console | Status |
|---|---|---|---|---|---|
| `/` (Beranda) | `1440x900` | OK (`0px` overflow, `0` net err, `1163ms`) | `0/0` (bersih) | `0` err, `0` hydration | **PASS** |
| `/kemiskinan/` | `1440x900` | OK (`0px` overflow, `0` net err, `1047ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/pendidikan/` | `1440x900` | OK (`0px` overflow, `0` net err, `771ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/kesehatan/` | `1440x900` | OK (`0px` overflow, `0` net err, `776ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/peta-interaktif/` | `1440x900` | OK (`0px` overflow, `0` net err, `622ms`) | `0/0` (shell Wave 4F utuh, `0` Leaflet) | `0` err, `0` hydration | **PASS** |
| `/analisis-data/` | `1440x900` | OK (`0px` overflow, `0` net err, `1070ms`) | `5/5` kanvas & `5` `<details>` | `0` err, `0` hydration | **PASS** |
| `/metodologi/` | `1440x900` | OK (`0px` overflow, `0` net err, `624ms`) | `0/0` (`#mesin-visualisasi` aktif) | `0` err, `0` hydration | **PASS** |
| `/` (Beranda) | `1280x800` | OK (`0px` overflow, `0` net err, `646ms`) | `0/0` (bersih) | `0` err, `0` hydration | **PASS** |
| `/kemiskinan/` | `1280x800` | OK (`0px` overflow, `0` net err, `771ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/pendidikan/` | `1280x800` | OK (`0px` overflow, `0` net err, `808ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/kesehatan/` | `1280x800` | OK (`0px` overflow, `0` net err, `756ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/peta-interaktif/` | `1280x800` | OK (`0px` overflow, `0` net err, `618ms`) | `0/0` (shell Wave 4F utuh, `0` Leaflet) | `0` err, `0` hydration | **PASS** |
| `/analisis-data/` | `1280x800` | OK (`0px` overflow, `0` net err, `965ms`) | `5/5` kanvas & `5` `<details>` | `0` err, `0` hydration | **PASS** |
| `/metodologi/` | `1280x800` | OK (`0px` overflow, `0` net err, `643ms`) | `0/0` (`#mesin-visualisasi` aktif) | `0` err, `0` hydration | **PASS** |
| `/` (Beranda) | `768x1024` | OK (`0px` overflow, `0` net err, `647ms`) | `0/0` (bersih) | `0` err, `0` hydration | **PASS** |
| `/kemiskinan/` | `768x1024` | OK (`0px` overflow, `0` net err, `805ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/pendidikan/` | `768x1024` | OK (`0px` overflow, `0` net err, `770ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/kesehatan/` | `768x1024` | OK (`0px` overflow, `0` net err, `800ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/peta-interaktif/` | `768x1024` | OK (`0px` overflow, `0` net err, `618ms`) | `0/0` (shell Wave 4F utuh, `0` Leaflet) | `0` err, `0` hydration | **PASS** |
| `/analisis-data/` | `768x1024` | OK (`0px` overflow, `0` net err, `993ms`) | `5/5` kanvas & `5` `<details>` | `0` err, `0` hydration | **PASS** |
| `/metodologi/` | `768x1024` | OK (`0px` overflow, `0` net err, `628ms`) | `0/0` (`#mesin-visualisasi` aktif) | `0` err, `0` hydration | **PASS** |
| `/` (Beranda) | `375x812` | OK (`0px` overflow, `0` net err, `632ms`) | `0/0` (bersih) | `0` err, `0` hydration | **PASS** |
| `/kemiskinan/` | `375x812` | OK (`0px` overflow, `0` net err, `788ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/pendidikan/` | `375x812` | OK (`0px` overflow, `0` net err, `796ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/kesehatan/` | `375x812` | OK (`0px` overflow, `0` net err, `791ms`) | `3/3` kanvas & `3` `<details>` | `0` err, `0` hydration | **PASS** |
| `/peta-interaktif/` | `375x812` | OK (`0px` overflow, `0` net err, `635ms`) | `0/0` (shell Wave 4F utuh, `0` Leaflet) | `0` err, `0` hydration | **PASS** |
| `/analisis-data/` | `375x812` | OK (`0px` overflow, `0` net err, `984ms`) | `5/5` kanvas & `5` `<details>` | `0` err, `0` hydration | **PASS** |
| `/metodologi/` | `375x812` | OK (`0px` overflow, `0` net err, `624ms`) | `0/0` (`#mesin-visualisasi` aktif) | `0` err, `0` hydration | **PASS** |

**Ringkasan Matriks 28 Render:** **`28/28 PASS`** (`0` gagal, `0` galat konsol, `0` *hydration error*, `0` kegagalan jaringan, `0px` horizontal overflow).

---

## 4. Verifikasi Interaktivitas, Tooltip, Legend, Resize, Lifecycle & Visual

1. **Tooltip Nyata (`Input.dispatchMouseEvent` `mouseMoved`):**
   - `IndicatorTrendChart` (`/kemiskinan/`): Menampilkan `Tahun 2021` (`12,15%`, `19,63%`, `7,54%`), `Tahun 2023` (`10,65%`, `17,17%`, `6,73%`), `Tahun 2025` (`9,55%`, `15,78%`, `5,92%`) — **PASS**.
   - `RegionalComparisonChart` (`/kemiskinan/`): Menampilkan `Pesisir Barat (1813): 12,13% (+2,58 pp)`, `Lampung Tengah (1805): 9,59% (+0,04 pp)`, `Metro (1872): 6,44% (−3,11 pp)` — **PASS**.
   - `RegionalGapDumbbellChart` (indikator tunggal & 3 indikator): Menampilkan `Kemiskinan 12,09 → 9,86 (−2,23 pp)`, `RLS 3,89 → 3,89 (0,00 Tahun)`, `UHH 1,33 → 1,70 (+0,37 Tahun)` — **PASS**.
   - `SensitivityDumbbellChart` (`/analisis-data/`, pasca-perbaikan bug): Ketiga baris terverifikasi berbeda & eksak (`allThreeRowsExact: true`):
     - Baris 1: `Kemiskinan – RLS (Pearson r): Dataset Utama (n=75): −0,222 | Uji Sensitivitas (n=65, −10 IQR): +0,427`
     - Baris 2: `Kemiskinan – UHH (Pearson r): Dataset Utama (n=75): −0,436 | Uji Sensitivitas (n=73, −2 IQR): −0,386`
     - Baris 3: `RLS – UHH (Pearson r): Dataset Utama (n=75): +0,677 | Uji Sensitivitas (n=65, −10 IQR): +0,331`
2. **Legend Interaktif:** Klik langsung pada item legenda `IndicatorTrendChart` mengubah render kanvas secara nyata (`canvasChangedOnLegendClick: true`) dan memulihkannya saat diklik ulang — **PASS**.
3. **Kontrol Filter & Toggle:**
   - `/kemiskinan/`: Memilih overlay `Lampung Utara`, mengubah tahun `2025 → 2021`, menyorot `Mesuji`, dan menekan `Reset` kembali ke `2025` (`ok: true`) — **PASS**.
   - `/analisis-data/`: Toggle `Spearman (ρ)` (`aria-pressed: false → true`) dan kembali ke `Pearson (r) — Utama` (`ok: true`) — **PASS**.
4. **Live `ResizeObserver` (tanpa reload):** Perubahan lebar viewport dinamis `1440 → 768 → 375 → 1440` mengubah `canvas.width` secara proporsional `1147px → 636px → 290px → 1147px` (`ok: true`) — **PASS**.
5. **Chart Lifecycle & Pencegahan Memory Leak (Navigasi SPA):** Navigasi klien `/analisis-data/ → /kemiskinan/ (3/3 kanvas) → /analisis-data/ (5/5 kanvas)` berjalan bersih dengan `0` kanvas duplikat dan `0` galat konsol (`ok: true`) — **PASS**.
6. **Inspeksi Visual Tangkapan Layar Pasca-Perbaikan:** Enam tangkapan layar (`post_kemiskinan_bar_1440.png`, `post_kesehatan_cleveland_1440.png`, `post_analisis_sensitivity_1440.png`, `post_kemiskinan_bar_375.png`, `post_analisis_gap_375.png`, `post_analisis_sensitivity_375.png`) diperiksa langsung: label rata-rata horizontal bersih di atas garis putus-putus, nol tabrakan legenda `0 (Nol)` di `375px`, nol tabrakan label sumbu X di `375px`, dan nol elemen terpotong.

---

## 5. Error & Warning yang Tersisa

- **Error:** **`0`**.
- **Warning (Non-Fatal, di luar proyek):** `Warning: Next.js ignored package-lock.json in C:\Users\ADVAN because it would include your home directory (C:\Users\ADVAN). To use this directory, set turbopack.root in your Next.js config.` — berasal dari berkas `package-lock.json` tidak terkait yang berada di folder profil Windows `C:\Users\ADVAN`, bukan di dalam proyek `lampung-insight`; tidak memengaruhi keluaran `web/out/` maupun pengujian.
