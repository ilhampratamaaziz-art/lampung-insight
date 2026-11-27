# Laporan Quality Assurance Wave 4F — Lampung Insight

**Dokumen:** `BPS_WAVE_4F_QA_REPORT.md`  
**Fase:** Wave 4F — Pengujian Resmi, Verifikasi Static Export & Browser QA 28 Render (Peta Interaktif + Regresi Wave 4E)  
**Lingkungan Eksekusi:** Windows (`C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web`), Node.js `v26.12.1`, `npm.cmd`, Google Chrome Headless CDP (`C:\Program Files\Google\Chrome\Application\chrome.exe`)  
**Tanggal Pengujian:** 26 November 2026  
**Status Akhir QA:** **`PASS` (`28/28` render, `45/45` warna Fisher–Jenks, `21/21` data tests, `8/8` validation gates, `0` error TypeScript/ESLint, `0` vulnerabilitas)**

---

## 1. Hasil Eksekusi Seluruh Pengujian Resmi Proyek (Pasca-Implementasi & Polish Akhir)

Seluruh perintah dieksekusi langsung pada direktori aktual `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web`:

| # | Pengujian | Perintah Aktual | Exit Code | Jumlah Test | PASS / FAIL | Error & Warning | Status |
|---:|---|---|---:|---:|---|---|---|
| 1 | TypeScript Strict Check | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | — | **PASS** | `0` error, `0` warning | **PASS** |
| 2 | ESLint Check (Next.js + React 19 hooks) | `npm.cmd run lint` (`eslint .`) | `0` | — | **PASS** | `0` error, `0` warning | **PASS** |
| 3 | 21 Data Integration Tests | `npm.cmd run test:data` (`node scripts/run-data-tests.mjs`) | `0` | `21` (`5` suite) | **21 PASS / 0 FAIL** (`3960.50 ms`) | `0` error, `0` warning | **PASS** |
| 4 | 8 Fail-Closed Validation Gates | `npm.cmd run data:validate` (`node scripts/validate-data.mjs`) | `0` | `8` gerbang | **8 PASS / 0 FAIL** | `0` temuan fatal | **PASS** |
| 5 | Production Build & Static Export | `npm.cmd run build` (`data:prepare && data:validate && next build`) | `0` | `10/10` rute statis | **PASS** (`26,919 ms`) | `0` error; `1` warning non-fatal Turbopack (`C:\Users\ADVAN\package-lock.json` di luar proyek diabaikan) | **PASS** |
| 6 | Audit Dependensi | `npm.cmd audit` | `0` | `0` vuln | **0 vulnerabilities** (`leaflet@1.9.4`, `@types/leaflet@1.9.23` bersih) | `0` error, `0` warning | **PASS** |
| 7 | Browser QA 28 Render & Peta Interaktif | `node .../run_wave4f_browser_qa.mjs` (Chrome Headless CDP atas `web/out/`) | `0` | `28` render + `14` uji interaktif | **28/28 PASS** & **14/14 PASS** | `0` console err, `0` hydration err, `0` network err, `0px` overflow | **PASS** |
| 8 | Audit Integritas SHA-256 & Paritas | `node .../verify_wave4f_integrity.mjs` | `0` | `43` baseline + `320` terlindungi + `45` nilai | **43/43, 320/320, 45/45 PASS** | `0` perubahan berkas terlindungi | **PASS** |

---

## 2. Verifikasi Production Build & Static Export (`web/out/`)

Audit langsung terhadap direktori keluaran produksi `web/out/` dan penayangan nyata melalui server HTTP statis lokal (`127.0.0.1`, bukan `next dev`):

- **Total berkas ekspor:** **`92` berkas** (`5,893,785` B / **`5.62 MiB`**).
- **Kelengkapan 7 rute publik (`index.html`):** `/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/` — **`0` rute hilang**.
- **Kelengkapan 4 aset publik:** `data/lampung_insight_dataset.csv`, `data/metadata-public.json`, `data/sumber-dan-metodologi.md`, `geojson/lampung_indicators_2025.geojson` — **`0` aset hilang**.
- **Isolasi Bundle JS (`_next/static/chunks/*.js`):** `13` chunk total `1,397.54 KiB` (*uncompressed*); Leaflet terisolasi pada *dynamic chunk* khusus `/peta-interaktif/` dan tidak termuat pada halaman lain.
- **Keamanan & kebersihan ekspor:** `0` `/ui-preview`, `0` `*_raw.json`, `0` kebocoran API key/rahasia/path lokal (`ADVAN`/`LENOVO`), `0` kegagalan HTTP `4xx`/`5xx`.

---

## 3. Matriks Browser QA — 28 Render (7 Halaman × 4 Viewport)

Pengujian dijalankan langsung pada static export `web/out/` mencakup seluruh halaman Wave 4F (`/peta-interaktif/`) serta regresi penuh halaman Beranda, 3 halaman indikator Wave 4E, Analisis Data Wave 4E, dan Metodologi:

| Halaman | Viewport | Render & Overflow | Grafik / Peta | Permintaan Eksternal | Console & Hidrasi | Status |
|---|---|---|---|---:|---|---|
| `/` | `1440x900` | OK (`0px`, `847ms`) | `0/0` chart, `0` map | `0` | `0` err, `0` hydr | **PASS** |
| `/kemiskinan/` | `1440x900` | OK (`0px`, `963ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/pendidikan/` | `1440x900` | OK (`0px`, `716ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/kesehatan/` | `1440x900` | OK (`0px`, `728ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| **`/peta-interaktif/`** | **`1440x900`** | **OK (`0px`, `887ms`)** | **`15/15` poligon (`899×540`)** | **`0`** | **`0` err, `0` hydr** | **PASS** |
| `/analisis-data/` | `1440x900` | OK (`0px`, `1090ms`) | `5/5` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/metodologi/` | `1440x900` | OK (`0px`, `587ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/` | `1280x800` | OK (`0px`, `590ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/kemiskinan/` | `1280x800` | OK (`0px`, `791ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/pendidikan/` | `1280x800` | OK (`0px`, `732ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/kesehatan/` | `1280x800` | OK (`0px`, `742ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| **`/peta-interaktif/`** | **`1280x800`** | **OK (`0px`, `883ms`)** | **`15/15` poligon (`792×540`)** | **`0`** | **`0` err, `0` hydr** | **PASS** |
| `/analisis-data/` | `1280x800` | OK (`0px`, `994ms`) | `5/5` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/metodologi/` | `1280x800` | OK (`0px`, `576ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/` | `768x1024` | OK (`0px`, `601ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/kemiskinan/` | `768x1024` | OK (`0px`, `764ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/pendidikan/` | `768x1024` | OK (`0px`, `734ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/kesehatan/` | `768x1024` | OK (`0px`, `762ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| **`/peta-interaktif/`** | **`768x1024`** | **OK (`0px`, `1054ms`)** | **`15/15` poligon (`703×440`)** | **`0`** | **`0` err, `0` hydr** | **PASS** |
| `/analisis-data/` | `768x1024` | OK (`0px`, `945ms`) | `5/5` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/metodologi/` | `768x1024` | OK (`0px`, `572ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/` | `375x812` | OK (`0px`, `574ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |
| `/kemiskinan/` | `375x812` | OK (`0px`, `1006ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/pendidikan/` | `375x812` | OK (`0px`, `1324ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/kesehatan/` | `375x812` | OK (`0px`, `792ms`) | `3/3` chart | `0` | `0` err, `0` hydr | **PASS** |
| **`/peta-interaktif/`** | **`375x812`** | **OK (`0px`, `1044ms`)** | **`15/15` poligon (`341×340`)** | **`0`** | **`0` err, `0` hydr** | **PASS** |
| `/analisis-data/` | `375x812` | OK (`0px`, `969ms`) | `5/5` chart | `0` | `0` err, `0` hydr | **PASS** |
| `/metodologi/` | `375x812` | OK (`0px`, `588ms`) | `0/0` | `0` | `0` err, `0` hydr | **PASS** |

---

## 4. Uji Fungsional & Visual Mendalam Peta Interaktif (`/peta-interaktif/`)

| # | Skenario Pengujian Interaktif | Hasil Aktual di Browser | Status |
|---:|---|---|---|
| 1 | Pemuatan tunggal GeoJSON + `0` *re-fetch* | `initialGeoFetches = 1`, `fetchesAfterIndicatorSwitches = 1` (`zeroReFetchOnSwitch: true`) | **PASS** |
| 2 | Nol permintaan basemap eksternal | `externalTileRequests = 0`, `.leaflet-tile-pane img = 0` | **PASS** |
| 3 | Ganti indikator Kemiskinan → RLS → UHH (`< 200 ms`) | Total `136 ms` (termasuk jeda uji `120 ms`, waktu restyle aktual `~16 ms`) | **PASS** |
| 4 | Verifikasi warna hex DOM 15 wilayah × 3 indikator | **`45/45` cocok persis** (`Kemiskinan 15/15`, `RLS 15/15`, `UHH 15/15`, `0` mismatch) | **PASS** |
| 5 | Tooltip hover nyata pada poligon (`1805` Lampung Tengah) | Menampilkan `"Kabupaten Lampung Tengah (1805) · Persentase Penduduk Miskin · 9,59% · Tahun 2025 (Seri Maret · var_id 36) · Kelas K3 (8,49% – 10,52%) · Peringkat #8 dari 15"` | **PASS** |
| 6 | Klik poligon (`1805`) → sinkron Combobox & Panel Detail | `select.value = "1805"`, judul wilayah & sparkline SVG 2021–2025 tampil | **PASS** |
| 7 | Tombol cepat wilayah kecil `Metro` (`1872`) di Desktop | `select.value = "1872"`, `Kota Metro`, `BPS 1872`, `PUM 18.72`, `6,44%`, `11,19 Tahun`, `75,86 Tahun` + fokus peta | **PASS** |
| 8 | Penyaring kelas legenda interaktif (`K5`: `13,97% – 15,78%`) | Poligon `1806` (Lampung Utara) `fillOpacity = 1.0`, poligon non-K5 (`1811` Mesuji) `fillOpacity = 0.22`, lalu reset normal | **PASS** |
| 9 | Tab `Tabel 15 Wilayah` sinkron 3-arah | `15` baris tampil; klik `Lampung Utara` mensinkronkan `select.value = "1806"` dan nilai `15,78%` | **PASS** |
| 10 | Tahun historis nonaktif (`2024`) | Menampilkan pemberitahuan resmi keterbatasan batas geospasial `tahun 2025 saja` | **PASS** |
| 11 | Fallback URL tidak valid (`?wilayah=9999&indikator=xyz`) | Menampilkan peringatan `tidak dikenali` dan tetap merender `15/15` poligon tanpa crash | **PASS** |
| 12 | Seleksi cepat `Metro` di Mobile `375×812` | Fokus peta ke poligon Kota Metro utuh, detail tampil, `0px` horizontal overflow | **PASS** |
| 13 | Galat konsol selama seluruh skenario interaktif | `interactiveConsoleErrors = 0` | **PASS** |
| 14 | Inspeksi visual 8 tangkapan layar (`1440px`, `768px`, `375px`) | Peta Kemiskinan/RLS/UHH, kartu tooltip `min-width: 215px`, fokus Kota Metro desktop & mobile, skala metrik, panah Utara, dan tombol `+`/`−`/`100%` bersih tanpa tumpang tindih | **PASS** |

---

## 5. Error & Warning yang Tersisa

- **Error:** **`0`**.
- **Warning (Non-Fatal, eksternal di luar proyek):** `Warning: Next.js ignored package-lock.json in C:\Users\ADVAN because it would include your home directory (C:\Users\ADVAN). To use this directory, set turbopack.root in your Next.js config.` — berasal dari berkas lockfile tidak terkait di profil home Windows; tidak memengaruhi build, `web/out/`, maupun pengujian.
