# Arsitektur Aplikasi Web (`web/ARCHITECTURE.md`) — Lampung Insight

**Versi Disinkronkan:** Rilis Produksi (selaras dengan Static Export Next.js 16, Cloudflare Pages Function `/api/ai`, dan [DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md))  
**Ringkasan Utama Proyek:** Lihat [README.md](../README.md) dan [web/DESIGN_FOUNDATION.md](DESIGN_FOUNDATION.md).

---

## 1. Tumpukan Teknologi Aktual (`web/package.json`)

- **Framework:** Next.js `16.4.6` (App Router, Turbopack, mode `output: "export"`)
- **UI Runtime:** React `19.3.1` & React DOM `19.3.1`
- **Bahasa:** TypeScript `5.9.3` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, alias `@/*`)
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss` `4.3.5`, PostCSS `8.5.33`), font lokal via `next/font/google` (`Plus Jakarta Sans`, `Inter`)
- **Visualisasi & GIS:**
  - **Apache ECharts `6.1.0`** (*tree-shaken* `echarts/core` di `lib/charts/echarts-core.ts`, **18 grafik interaktif**: `3` per halaman indikator × 3 halaman + `9` di `/analisis-data/`, dimuat *lazy* melalui `DeferredChartSlots` dan `DerivedAnalyticsCharts`)
  - **Leaflet `1.9.4`** (*client-only* `next/dynamic(..., { ssr: false })` di `components/maps/LeafletMapCanvas.tsx`, SVG renderer, **nol tile basemap eksternal**, proyeksi tunggal + *single-feature yielding*)
- **Kualitas & Pengujian:** ESLint `9.39.5` (*flat config*), Vitest `5.1.2` (`vitest.config.mts`) + React Testing Library, Playwright `1.65.1` + `@axe-core/playwright` `4.14.1`, dan Google Lighthouse `13.6.0`
- **Target Node.js:** `.nvmrc` = `22` (LTS, selaras *Cloudflare Pages Build System V3*), `engines.node` = `>=20.9.0`

---

## 2. Mode Ekspor Statis (`output: "export"`) & Batasan Wajib

Konfigurasi [web/next.config.ts](next.config.ts):
- `output: "export"` mengekspor seluruh situs statis murni ke `web/out/` (`12` rute statis: 7 halaman publik, `_not-found` / `404.html`, `icon.svg`, `robots.txt`, `sitemap.xml`, ditambah `_headers`, `og-image.png`, `/images/*` berisi 7 gambar `.webp`, `/data/*` & `/data/derived/*`, serta `/geojson/*`).
- `trailingSlash: true` menjaga konsistensi perutean direktori statis di Cloudflare Pages.
- `images: { unoptimized: true }` karena tidak ada server runtime Image Optimization.
- `pageExtensions` mengecualikan `*.dev.tsx` (seperti `app/ui-preview/page.dev.tsx`) secara otomatis dari production build.

**Batasan Arsitektur yang Tidak Boleh Dilanggar:**
1. Dilarang membuat Next.js Route Handlers (`app/api/*`), Middleware runtime (`middleware.ts`), koneksi basis data, atau autentikasi server di dalam `web/`. Endpoint `/api/ai` dikelola terpisah sebagai Cloudflare Pages Function pada `../functions/api/ai.ts` berarsitektur *Compute-Before-Narrate*: pada rilis produksi menggunakan Google Gemini (`gemini-3.5-flash-lite`) yang diaudit `numeric-verifier`, memiliki fallback deterministik otomatis ketika provider gagal/ditolak atau ketika kunci API tidak tersedia pada lingkungan lokal/fork, serta **0 panggilan LLM** untuk `scope_refusal` dan `clarification`.
2. Pustaka browser (`Leaflet`, `ECharts`) wajib tetap berada di batas *client-only* dan **dilarang** dimuat pada `/metodologi/` (`0 KB` isolasi bundel teruji di E2E).
3. Seluruh `<Link>` internal mempertahankan `prefetch={false}` agar tidak memicu 404 segmen RSC pada static export dengan `trailingSlash: true`.
4. Header keamanan & cache dikelola secara terpusat di [web/public/_headers](public/_headers).
5. Error boundary tersedia di [web/app/error.tsx](app/error.tsx) dan [web/app/global-error.tsx](app/global-error.tsx) untuk menangkap galat render klien tanpa menutupi detail di mode dev.

---

## 3. Alur Data & Integritas (`../data/` → `web/lib/data/` → `web/out/`)

1. **Sumber Otoritatif Baca-Saja (`../data/`):** Dataset 225 observasi BPS (`lampung_insight_dataset.csv`, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`) dan GeoJSON Wilkerstat 2025 Periode 1 tetap **read-only**. Gerbang 1 pada `scripts/validate-data.mjs` memverifikasi SHA-256 secara otomatis atas **14 berkas sumber & geospasial** di `../data/` sebelum setiap build produksi.
2. **Pra-Build Pipeline (`npm.cmd run build`):** Menjalankan berurutan:
   - `npm run data:prepare` (`scripts/prepare-data.mjs`) → mengompilasi 4 modul JSON DAL (`lib/data/generated/*.generated.json`) dan 4 aset unduhan publik inti (`public/data/*`, `public/geojson/*`) secara deterministik.
   - `npm run analytics:compute` (`scripts/compute-derived-analytics.mjs`) → menghitung ulang metrik kesenjangan (CV/gap), konvergensi, tipologi 2025, dan korelasi Spearman eksak+midrank ke `lib/data/generated/derived-analytics.generated.json` serta 4 aset unduhan turunan di `public/data/derived/` (total **8** aset unduhan publik di `/metodologi/`).
   - `npm run data:validate` (`scripts/validate-data.mjs`) → menjalankan **8 gerbang validasi *fail-closed*** (menghentikan build bila ada 1 pun anomali integritas, skema, 225 observasi, duplikat, rentang, metadata, 45/45 GeoJSON, atau kebocoran aset).
   - `next build` → membangun situs statis ke `web/out/`.
   - `npm run audit:consistency` (`scripts/audit-html-consistency.mjs`) → mengaudit konsistensi angka lintas seluruh berkas HTML `web/out/`.

---

## 4. Konfigurasi Cloudflare Pages (Monorepo — Diselaraskan)

Karena `web/scripts/prepare-data.mjs` dan `validate-data.mjs` membaca sumber dari `../data/`, konfigurasi Cloudflare Pages **wajib menggunakan root monorepo**:
- **Root Directory:** *(kosong / root repositori)* — **jangan** diisi `web`
- **Build Command:** `cd web && npm ci && npm run build`
- **Build Output Directory:** `web/out`
- **Environment Variable Wajib:** `NODE_VERSION=22`
- **Environment Variable Opsional (Pasca-Domain Resmi):** `NEXT_PUBLIC_SITE_URL=https://<domain-produksi>` (mengaktifkan `metadataBase`, `canonical`, `og:image`, `sitemap.xml`, dan `Sitemap:` di `robots.txt` tanpa pernah membocorkan `localhost`)
- **Keamanan (`web/public/_headers`):** HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, dan `Content-Security-Policy` (`default-src 'self'`, tanpa `'unsafe-eval'`, nol domain eksternal).

---

## 5. Arsitektur Asisten AI — *Compute-Before-Narrate* (`/api/ai`)

Fitur **Tanya Data BPS** berjalan sebagai Cloudflare Pages Function terpisah di `../functions/api/ai.ts` yang memanggil mesin analitik bersama di `web/lib/ai/` dan klien UI di `web/components/ai/` serta `web/lib/ai-client/`. Seluruh angka dihitung secara deterministik dari 225 observasi BPS **sebelum** penyusunan narasi (*Compute-Before-Narrate*):

1. **Lapisan Keamanan & Validasi (`functions/_lib/handler.ts`, `functions/_lib/security.ts`):**
   - Hanya menerima HTTP `POST`, menegakkan pemeriksaan *same-origin* ketat (tanpa wildcard CORS), *rate limiting*, serta validasi muatan tertutup (maksimal body `8 KB`, pesan `600` karakter, dan `4` giliran riwayat).
2. **Perutean Niat Deterministik (`web/lib/ai/intent-router.ts`):**
   - Memetakan pertanyaan ke intent tertutup (*ranking*, tren, perbandingan, korelasi, konvergensi, kesenjangan, tipologi, metodologi). Permintaan di luar cakupan data BPS 2021–2025 langsung ditolak/diklarifikasi oleh `narrateRouteBoundary` dengan **0 panggilan LLM**.
3. **Mesin Statistik Deterministik (`web/lib/ai/statistical-engine.ts`):**
   - Menghitung seluruh fakta numerik (`AiAnalysisBundle`) langsung dari modul DAL tervalidasi dan analitik turunan (termasuk korelasi Pearson & Spearman desimal eksak + midrank).
4. **Penyusunan Narasi Berjenjang & Verifikasi Numerik (`functions/_lib/providers.ts`, `web/lib/ai/numeric-verifier.ts`, `web/lib/ai/deterministic-narrator.ts`):**
   - **Tier 1 — Provider Utama Produksi (Gemini `gemini-3.5-flash-lite`):** Ketika `GEMINI_API_KEY` terpasang (seperti pada Cloudflare Production), `callGeminiNarrator` (`MAX_OUTPUT_TOKENS = 3072`, timeout `8.000 ms`) menyusun narasi terstruktur atas `AiAnalysisBundle`, lalu diaudit oleh `verifyNarrativeOrFallback`. Respons yang lolos dikirim dengan `X-Lampung-AI-Provider: gemini`, `X-Lampung-AI-Mode: llm_grounded`, dan `X-Lampung-AI-Verified: true`.
   - **Tier 2 — Cadangan Opsional (Groq):** Hanya dipanggil apabila `GROQ_API_KEY` tersedia dan Tier 1 gagal atau ditolak verifikator, tetap melewati `verifyNarrativeOrFallback`.
   - **Tier 3 — Fallback Deterministik (`deterministic-narrator.ts`):** Otomatis aktif apabila provider gagal, timeout, ditolak verifikator numerik, atau saat berjalan di lingkungan lokal/fork tanpa kunci API — menjamin respons terverifikasi bebas halusinasi angka (`X-Lampung-AI-Mode: deterministic_fallback`). Kegagalan provider dicatat secara aman tanpa membocorkan rahasia (`event: "lampung_ai_provider_fallback"`).
