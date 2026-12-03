# Lampung Insight — Aplikasi Web (`web/`)

**Identitas Produk:** Lampung Insight — *Interactive Regional Development Dashboard* (*"Satu Provinsi, 15 Realitas."*)  
**Subtema Kompetisi:** **Sosial dan Kependudukan** (*AI & Coding Dashboard Challenge 2026* — *"Data for Better Future: From Data to Insight, From Insight to Solution."*)  
**Status Rilis:** Rilis Produksi (7 Rute Statis + 404 + Error Boundaries + `robots.txt`/`sitemap.xml`/`og-image.png`, 225 Observasi BPS, 18 Grafik Apache ECharts 6.1.0, Peta Koroplet Interaktif Leaflet 1.9.4 pada 15 Kabupaten/Kota, Panel Tanya Data BPS `/api/ai`, serta Pengujian Otomatis & Audit Aksesibilitas)

---

## 1. Arsitektur & Stack Aktual

- **Framework:** Next.js `16.4.6` (App Router, `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`)
- **UI & Tipe:** React `19.3.1`, TypeScript `5.9.3` (`strict: true`, `0` `any`), Tailwind CSS `4.3.5`, font lokal *self-hosted* (`Plus Jakarta Sans` & `Inter`)
- **Visualisasi & GIS:** Apache ECharts `6.1.0` (*tree-shaken* `echarts/core`), Leaflet `1.9.4` (*client-only dynamic import*, SVG renderer, **nol tile basemap eksternal**)
- **Data & Integritas:** Read-only Data Access Layer (`lib/data/`) berdasar dataset tervalidasi BPS (`225` observasi, `15` kabupaten/kota, `2021–2025`, `3` indikator) + `8` fail-closed pre-build validation gates (`scripts/validate-data.mjs`)
- **Hosting Target:** Cloudflare Pages (Static Export `web/out/` + Cloudflare Pages Function `../functions/api/ai.ts` untuk endpoint `/api/ai` berarsitektur *Compute-Before-Narrate* dengan provider utama produksi Gemini `gemini-3.5-flash-lite` + `numeric-verifier`, fallback deterministik otomatis saat provider gagal/ditolak/tanpa kunci API di lokal, dan 0 panggilan LLM untuk `scope_refusal`/`clarification`), **nol basis data**, **nol analitik pengunjung**

---

## 2. Prasyarat Lingkungan

- **Node.js:** Minimum `>= 20.9.0` (`package.json` `engines.node`), target produksi **Node.js 22 LTS** (`.nvmrc = 22`, selaras *Cloudflare Pages Build System V3*).
- **Package Manager:** `npm` (dikunci melalui `package-lock.json`).
- **Catatan Windows PowerShell:** Apabila kebijakan eksekusi PowerShell lokal memblokir `npm.ps1`, gunakan **`npm.cmd`** (jangan melemahkan `ExecutionPolicy` sistem).

---

## 3. Perintah Pengembangan, Pengujian & Build (`npm Scripts`)

Jalankan seluruh perintah dari dalam direktori `web/`:

| Perintah | Aksi yang Dijalankan | Tujuan |
|---|---|---|
| `npm.cmd install` | Memasang dependensi sesuai `package-lock.json` | Instalasi reproduksibel |
| `npm.cmd run dev` | `next dev` | Server pengembangan lokal di `http://localhost:3000` |
| `npm.cmd run data:prepare` | `node scripts/prepare-data.mjs` | Mengompilasi 4 modul JSON DAL & 4 aset publik inti dari `../data/` |
| `npm.cmd run analytics:compute` | `node scripts/compute-derived-analytics.mjs` | Menghitung ulang metrik turunan (CV, konvergensi, tipologi, Spearman eksak) ke DAL & 4 aset di `public/data/derived/` |
| `npm.cmd run data:validate` | `node scripts/validate-data.mjs` | Menjalankan 8 gerbang validasi pra-build *fail-closed* |
| `npm.cmd run audit:consistency` | `node scripts/audit-html-consistency.mjs` | Memverifikasi konsistensi angka lintas seluruh halaman HTML `web/out/` |
| `npm.cmd run test:data` | `node scripts/run-data-tests.mjs` | Menjalankan 21 tes integrasi data & penolakan data rusak |
| `npm.cmd run test:unit` | `vitest run` | Menjalankan unit & integration test (`tests/unit`, `tests/integration`) |
| `npm.cmd run test:coverage` | `vitest run --coverage` | Menjalankan unit/integration test + cakupan `lib/` (`≥ 80%`) |
| `npm.cmd run test:e2e` | `playwright test tests/e2e` | Menjalankan E2E 7 rute, 6 viewport, CSP `_headers`, unduhan & simulasi gagal jaringan |
| `npm.cmd run test:a11y` | `playwright test tests/a11y` | Menjalankan audit WCAG 2.2 AA (`@axe-core/playwright`), keyboard, 44px & *reduced motion* |
| `npm.cmd run test:ai:live` | `node scripts/test-ai-live.mjs` | Menguji endpoint `/api/ai` terhadap target yang berjalan |
| `npm.cmd run test:all` | `test:data && test:coverage && audit:consistency && test:e2e && test:a11y` | Menjalankan rangkaian pengujian otomatis lengkap |
| `npm.cmd run audit:lighthouse` | `node scripts/run-lighthouse-audit.mjs` | Menjalankan audit Google Lighthouse Desktop & Mobile *Slow 4G* atas `web/out/` |
| `npm.cmd run typecheck` | `tsc --noEmit` | Pemeriksaan TypeScript mode ketat (`web/`) |
| `npm.cmd run typecheck:functions` | `tsc -p ../functions/tsconfig.json --noEmit` | Pemeriksaan TypeScript untuk Cloudflare Pages Functions (`../functions/`) |
| `npm.cmd run lint` | `eslint .` | Pemeriksaan ESLint (*flat config*) |
| `npm.cmd run build` | `data:prepare && analytics:compute && data:validate && next build && audit:consistency` | Membangun produksi & mengekspor situs statis ke `web/out/` |
| `npm.cmd run build:functions` | `wrangler pages functions build ../functions ...` | Mengompilasi bundel Cloudflare Pages Functions (`../functions/`) |
| `npm.cmd run check` | Rantai lengkap `prepare → analytics:compute → validate → test:data → coverage → typecheck → lint → build` | Gerbang kualitas menyeluruh sebelum rilis |

---

## 4. Rute Publik & Struktur Direktori (`web/`)

### 7 Rute Publik Static Export (`web/out/`)
- `/` — Beranda (*Overview* KPI 2025, sorotan EDA Wave 2, akses cepat)
- `/kemiskinan/` — Persentase Penduduk Miskin (`2021–2025`, Seri Maret, `var_id 36`, 3 grafik ECharts)
- `/pendidikan/` — Rata-rata Lama Sekolah Metode Baru (`2021–2025`, `var_id 243`, 3 grafik ECharts)
- `/kesehatan/` — Umur Harapan Hidup Saat Lahir LF SP2020 (`2021–2025`, `var_id 241`, 3 grafik ECharts)
- `/peta-interaktif/` — Peta Koroplet Interaktif 15 Kabupaten/Kota (`2025`, Leaflet, Fisher–Jenks 5 kelas, zero basemap)
- `/analisis-data/` — Kesenjangan Regional (CV & gap), Konvergensi 3 Indikator, Tipologi 2025, Korelasi 75 Observasi & Uji Sensitivitas IQR (`−0,222 → +0,427`, 9 grafik ECharts)
- `/metodologi/` — Transparansi Sumber BPS, Crosswalk Kode Wilayah, Kamus Data & 8 Aset Unduhan Publik (`0 KB` ECharts/Leaflet)

### Direktori Utama
- `app/` — 7 rute App Router + `layout.tsx`, `template.tsx`, `not-found.tsx`, `error.tsx`, `global-error.tsx`, `robots.ts`, `sitemap.ts`, `globals.css`, `icon.svg` (`app/ui-preview/page.dev.tsx` otomatis dikecualikan dari build produksi)
- `components/` — `ui/`, `layout/`, `pages/`, `charts/` (ECharts), `maps/` (Leaflet), `ai/` (panel Tanya Data BPS)
- `lib/` — `data/` (Read-only DAL & analitik turunan), `ai/` (mesin *Compute-Before-Narrate* deterministik), `ai-client/` (klien & konteks halaman `/api/ai`), `charts/`, `maps/`, `url/` (URL sync pembanding wilayah), `cn.ts`, `seo.ts`
- `public/` — `_headers` (Cloudflare Pages HSTS/CSP/Cache-Control), `og-image.png`, `images/` (`7` gambar hero `.webp`), `data/` (`3` berkas inti + `derived/` berisi `4` berkas analitik turunan), `geojson/` (`lampung_indicators_2025.geojson`)
- `scripts/` — `prepare-data.mjs`, `compute-derived-analytics.mjs`, `validate-data.mjs`, `audit-html-consistency.mjs`, `run-data-tests.mjs`, `serve-static-out.mjs`, `run-lighthouse-audit.mjs`, `test-ai-live.mjs`, `smoke-test-prod.mjs`
- `tests/` — `data-integration.test.mjs`, `unit/`, `integration/`, `e2e/`, `a11y/`
- `docs/` — Dokumentasi arsitektur, SOP pembaruan data BPS, panduan deployment Cloudflare Pages, dan operasional peta

---

## 5. Dokumentasi Operasional Terkait

- [SOP Pembaruan Data Tahunan BPS (5 Langkah)](./docs/OPERATIONS_AND_BPS_UPDATE_SOP.md)
- [Panduan Deployment Cloudflare Pages](./docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md)
- [Dokumentasi Operasional Peta Interaktif (Wave 4F)](./docs/INTERACTIVE_MAP_IMPLEMENTATION.md)
- [Dokumentasi SEO & Metadata](./docs/SEO_AND_METADATA.md)
- [Dokumentasi Validasi 8 Gerbang](./docs/VALIDATION_GATES.md)
