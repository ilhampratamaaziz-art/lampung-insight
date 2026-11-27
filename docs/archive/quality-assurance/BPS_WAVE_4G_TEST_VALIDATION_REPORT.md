# Laporan Pengujian & Validasi Wave 4G — Lampung Insight

**Dokumen:** `BPS_WAVE_4G_TEST_VALIDATION_REPORT.md`  
**Cakupan:** AC-4G-01 (Automated Testing) & AC-4G-04 (Responsive QA 6 Viewport)  
**Lingkungan Eksekusi Aktual:** Windows (PowerShell), `Node.js v26.12.1`, `npm.cmd 11.20.0`, Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`), Next.js `16.4.6` static export (`web/out/`)  
**Tanggal Pengujian:** 26 November 2026

---

## 1. Daftar Perintah yang Benar-Benar Dijalankan & Hasil Aktual

Seluruh perintah berikut dieksekusi langsung dari direktori `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web`:

| # | Perintah Aktual | Exit Code | Hasil Aktual Terukur | Status |
|---|---|---:|---|---|
| 1 | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | `0` galat TypeScript (`strict: true`) termasuk seluruh berkas `tests/` | **PASS** |
| 2 | `npm.cmd run lint` (`eslint .`) | `0` | `0` error, `0` warning di seluruh kode sumber, skrip, dan suite pengujian | **PASS** |
| 3 | `npm.cmd run test:data` (`node scripts/run-data-tests.mjs`) | `0` | **`21/21` PASS** (`5` suite, `0` fail, `2.447,10 ms`) | **PASS** |
| 4 | `npm.cmd run data:validate` (`node scripts/validate-data.mjs`) | `0` | **`8/8` Gates PASS** (`0` fatal issues, fail-closed) | **PASS** |
| 5 | `npm.cmd run test:coverage` (`vitest run --coverage`) | `0` | **`34/34` PASS** (`4` berkas test, `12,98 s`); cakupan `lib/`: **`98,15%` statements**, **`98,07%` lines**, **`100%` functions**, **`86,61%` branches** | **PASS** |
| 6 | `npm.cmd run build` (`data:prepare && data:validate && next build`) | `0` | `36.184 ms`; `10/10` rute statis terkompilasi; `web/out/` berisi `96` berkas (`5.815.617 B` / `5,55 MiB`) | **PASS** |
| 7 | `npm.cmd run test:e2e` (`playwright test tests/e2e`) | `0` | **`5/5` PASS** (`56,0 s`) terhadap `web/out/` dengan injeksi `_headers` CSP aktual | **PASS** |
| 8 | `npm.cmd run test:a11y` (`playwright test tests/a11y`) | `0` | **`3/3` PASS** (`40,3 s`), `0` Critical & `0` Serious `axe-core` WCAG 2.2 AA | **PASS** |
| 9 | `npm.cmd run audit:lighthouse` (`node scripts/run-lighthouse-audit.mjs`) | `0` | `14/14` audit rute (7 Desktop 1× + 7 Mobile *Slow 4G* median 3×) memenuhi seluruh target | **PASS** |
| 10 | `npm.cmd audit --omit=dev` & `npm.cmd audit` | `0` | `found 0 vulnerabilities` (produksi maupun keseluruhan `devDependencies`) | **PASS** |
| 11 | Verifikasi lokal pada Node.js `22.x` LTS | *N/A* | Node `22.x` LTS tidak terpasang lokal (`nvm`/`fnm`/`volta` absen; mesin lokal menjalankan Node `v26.12.1`) | **BLOCKED** |

---

## 2. Validasi Data & 8 Gerbang Fail-Closed (Wave 4C Tetap Utuh)

### 2.1 Hasil `npm.cmd run test:data` (`21/21` PASS)
- **14.1 Valid dataset acceptance (1/1):** Menerima dataset otoritatif `225` observasi melintasi seluruh 8 gerbang validasi (`72,72 ms`).
- **14.2 Invalid dataset rejection (12/12):** Menolak *in-memory fixture* rusak: nilai kosong (tidak diubah menjadi `0`), duplikat `(kabupaten_kota, tahun, indikator)`, tahun tidak valid (`> 2026` / non-integer), nilai non-numerik, kemiskinan di luar `0–100%`, sumber kosong, wilayah tidak dikenal, indikator tidak didukung, satuan salah, jumlah observasi `224` baris, verifikasi ketiadaan batas sewenang-wenang untuk RLS/UHH di Gate 5, serta penolakan kebocoran aset publik (raw JSON, path Windows lokal, API key, injeksi formula CSV).
- **14.3 Read-only DAL behavior (4/4):** Query kombinasi, penolakan eksplisit indikator/wilayah/tahun tak tersedia tanpa substitusi, statistik deskriptif deterministik cocok Wave 2E, dan imutabilitas `Object.freeze`.
- **14.4 Geographic 2025 integration (1/1):** `15` fitur `MultiPolygon`, kode BPS persis, `45/45` kecocokan nilai, normalisasi PUM (`18.10`), dan penyangkalan batas Wilkerstat.
- **14.5 Fail-closed & deterministic reproducibility (3/3):** Exit `0` saat valid, keluaran identik *byte-for-byte* pada eksekusi `data:prepare` berulang, dan exit non-zero pada *fixture* rusak.

### 2.2 Hasil `npm.cmd run data:validate` (`8/8` Gates PASS)
- **Gate 1 — File and Source Integrity:** `14` berkas sumber otoritatif hadir & cocok SHA-256 baseline.
- **Gate 2 — Schema Integrity:** Header 6 kolom baku & tipe `225` baris valid.
- **Gate 3 — Observation Integrity:** Tepat `225` observasi (`15 × 5 × 3`; `75` per indikator).
- **Gate 4 — Uniqueness and Completeness:** `0` duplikat, `0` kombinasi hilang, paritas silang `225/225` terhadap 3 CSV validasi.
- **Gate 5 — Numeric and Domain Integrity:** Seluruh `225` nilai terhingga, kemiskinan `0–100%`, tahun integer `≤ 2026`, satuan valid.
- **Gate 6 — Metadata and Provenance Integrity:** Seluruh `225` baris memuat provenance BPS (`domain 1800`, `var_id 36/243/241`, `LF SP2020`).
- **Gate 7 — Geographic Integrity:** `15` `MultiPolygon` Wilkerstat 2025 Periode 1, `45/45` nilai cocok, `0` unmatched.
- **Gate 8 — Public Asset and Build Integrity:** `4` aset publik & `4` modul data terkompilasi hadir, identik sumber, bebas raw JSON/rahasia/path lokal/injeksi formula CSV.

---

## 3. Hasil Unit & Integration Tests + Cakupan `lib/` (`vitest run --coverage`)

**Ringkasan Suite:** `4` berkas test, **`34/34` PASS** (`0` fail, `0` skipped, durasi `12,98 s`):
- `tests/unit/validate-data.test.ts` — `8/8` PASS (`35 ms`)
- `tests/unit/lib-data.test.ts` — `15/15` PASS (`85 ms`)
- `tests/unit/lib-charts-maps.test.ts` — `5/5` PASS (`108 ms`)
- `tests/integration/components.test.tsx` — `6/6` PASS (`499 ms`)

### Tabel Cakupan Per Berkas (`web/coverage/coverage-summary.json` — Target Minimum `≥ 80%`)

| Modul / Berkas (`web/lib/**`) | Statements | Branches | Functions | Lines | Status (`≥ 80%`) |
|---|---:|---:|---:|---:|---|
| **TOTAL (`All lib files`)** | **98,15%** (`796/811`) | **86,61%** (`576/665`) | **100,00%** (`151/151`) | **98,07%** (`764/779`) | **PASS** |
| `lib/cn.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/seo.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/charts/chart-data.ts` | 97,26% | 64,28% | 100,00% | 97,22% | PASS |
| `lib/charts/chart-theme.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/charts/echarts-core.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/data/constants.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/data/csv-parser.ts` | 96,49% | 90,00% | 100,00% | 96,36% | PASS |
| `lib/data/dataset.ts` | 100,00% | 88,88% | 100,00% | 100,00% | PASS |
| `lib/data/formatters.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/data/indicators.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/data/metadata.ts` | 95,23% | 66,66% | 100,00% | 95,00% | PASS |
| `lib/data/queries.ts` | 96,29% | 82,22% | 100,00% | 96,22% | PASS |
| `lib/data/regions.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/data/statistics.ts` | 98,61% | 95,45% | 100,00% | 98,41% | PASS |
| `lib/data/validate-data.ts` | 98,00% | 86,41% | 100,00% | 97,95% | PASS |
| `lib/maps/geojson-loader.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/maps/map-config.ts` | 100,00% | 100,00% | 100,00% | 100,00% | PASS |
| `lib/maps/map-data.ts` | 97,56% | 62,06% | 100,00% | 97,43% | PASS |

*(Catatan: Vitest 5 mencetak peringatan informatif mengenai `configLoader: 'native'` untuk `vitest.config.ts` karena `web/package.json` tidak memakai `"type": "module"`; seluruh tes & laporan cakupan berjalan normal dengan exit code `0`.)*

---

## 4. Hasil Playwright E2E & Responsive QA (`playwright test tests/e2e`)

**Ringkasan Eksekusi Final (`task-652`):** **`5/5` PASS (`56,0 s`)** terhadap static export `web/out/` yang disajikan lewat `scripts/serve-static-out.mjs --with-headers`.

| # | Skenario E2E (`web/tests/e2e/app.spec.ts`) | Durasi | Bukti Verifikasi Aktual | Status |
|---|---|---:|---|---|
| 1 | **7 Rute + Header Keamanan `_headers` CSP + Isolasi Bundel `/metodologi/`** | `9,0 s` | Seluruh 7 rute (`/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/`) mengembalikan HTTP `200`, `lang="id"`, tepat `1` `<h1>`, header `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `HSTS`, dan `CSP` bebas `'unsafe-eval'`; grafik kanvas ECharts terender sesuai jumlah (`3`, `3`, `3`, `5` = `14` grafik); `15` poligon peta & `0` tile eksternal; `/metodologi/` memuat `0` kanvas, `0` `.leaflet-container`, `0` chunk `echarts.init`/`leaflet-tile-pane`; `0` permintaan eksternal, `0` console error, `0` page error. | **PASS** |
| 2 | **4 Unduhan Publik HTTP 200** | `62 ms` | `/data/lampung_insight_dataset.csv`, `/data/metadata-public.json`, `/data/sumber-dan-metodologi.md`, `/geojson/lampung_indicators_2025.geojson` seluruhnya HTTP `200`, bodi non-kosong (`> 500 B`), `Cache-Control` mengandung `max-age=3600`. | **PASS** |
| 3 | **Alur Interaktif + Latensi Interaksi `< 200 ms`** | `6,4 s` | `/kemiskinan/`: notice *Seri Maret*, `<details>` tabel aksesibel, pemilih tahun `2021` (`< 200 ms`); `/analisis-data/`: peringatan non-kausalitas, nilai sensitivitas `−0,222` & `+0,427`, tombol `Spearman` (`aria-pressed="true"`, `< 200 ms`); `/peta-interaktif/`: `15` poligon, penyangkalan Wilkerstat 2025 Periode 1, ganti lapisan `Pendidikan — RLS` (`< 200 ms`), pilih wilayah kecil `Metro` (`BPS 1872`, `PUM 18.72`, `11,19 Tahun`), tombol tahun `2024` (`aria-disabled="true"` memunculkan info *"tahun 2025 saja"*), serta fallback URL tidak valid (`?wilayah=9999&indikator=bad` menampilkan peringatan *"tidak dikenali"* & tetap merender `15` poligon). | **PASS** |
| 4 | **Simulasi Kegagalan Jaringan (`route.abort`)** | `1,3 s` | Permintaan `**/geojson/lampung_indicators_2025.geojson` digagalkan paksa; komponen menampilkan `MapErrorState` dengan tombol `Muat Ulang Peta`, sementara tabel fallback 15 wilayah (`Lampung Utara`, `15,78%`) dan unduhan tetap utuh terbaca. | **PASS** |
| 5 | **Responsive QA 6 Viewport × 7 Rute + Mobile Drawer** | `32,4 s` | `42/42` render (`6` viewport × `7` rute) lolos dengan **`0 px` horizontal overflow** (`scrollWidth - innerWidth ≤ 1 px`), `15/15` poligon peta tampil di seluruh ukuran termasuk `375×812` & `390×844`; *Mobile Navigation Drawer* terbuka (`role="dialog"`) dan tertutup bersih dengan tombol `Escape`. | **PASS** |

### Matriks Responsive QA 6 Viewport Resmi (AC-4G-04)

| Kategori Perangkat | Viewport | `/` | `/kemiskinan/` | `/pendidikan/` | `/kesehatan/` | `/peta-interaktif/` | `/analisis-data/` | `/metodologi/` | Overflow |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Desktop | `1440×900` | PASS | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |
| Laptop | `1280×800` | PASS | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |
| Tablet Portrait | `768×1024` | PASS | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |
| Tablet Landscape | `1024×768` | PASS | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |
| Mobile Kecil | `375×812` | PASS (+Drawer) | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |
| Mobile Standar | `390×844` | PASS | PASS | PASS | PASS | PASS (15 poligon) | PASS | PASS | `0 px` |

---

## 5. Daftar PASS / FAIL / BLOCKED & Catatan Uji

| Item Pengujian | Status | Keterangan |
|---|---|---|
| TypeScript (`0` error), ESLint (`0` error), `21/21` data tests, `8/8` validation gates | **PASS** | Terverifikasi penuh pasca perubahan terakhir. |
| Vitest unit & integration (`34/34` PASS; `98,15%` statements `lib/`) | **PASS** | Jauh melampaui target minimum `80%`. |
| Playwright E2E (`5/5` PASS), network failure simulation, 4 unduhan HTTP 200, 6 viewport × 7 rute | **PASS** | `0` galat konsol, `0` CSP error, `0 px` overflow. |
| Regresi Wave 4E (`14` grafik ECharts) & Wave 4F (`15` poligon peta + 3-way sync) | **PASS (0 Regresi)** | Terverifikasi di Playwright E2E + audit `0` perubahan berkas grafik Wave 4E. |
| Pengujian Lokal pada Runtime Node.js 22 LTS | **BLOCKED** | Mesin lokal memakai Node `v26.12.1` tanpa `nvm`/Node 22; perlu divalidasi di Cloudflare Pages Preview (`NODE_VERSION=22`) saat Gate 4. |
| Item Gagal (*FAIL*) | **0 FAIL** | Seluruh kendala locator/performa selama iterasi Wave 4G telah diperbaiki dan diverifikasi ulang hingga lulus. |
