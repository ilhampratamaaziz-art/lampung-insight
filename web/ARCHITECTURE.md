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
  - **Apache ECharts `6.1.0`** (*tree-shaken* `echarts/core` di `lib/charts/echarts-core.ts`, 14 grafik interaktif, dimuat *lazy* melalui `DeferredChartSlots`)
  - **Leaflet `1.9.4`** (*client-only* `next/dynamic(..., { ssr: false })` di `components/maps/LeafletMapCanvas.tsx`, SVG renderer, **nol tile basemap eksternal**, proyeksi tunggal + *single-feature yielding*)
- **Kualitas & Pengujian:** ESLint `9.39.5` (*flat config*), Vitest `5.1.2` (`vitest.config.mts`) + React Testing Library, Playwright `1.65.1` + `@axe-core/playwright` `4.14.1`, dan Google Lighthouse `13.6.0`
- **Target Node.js:** `.nvmrc` = `22` (LTS, selaras *Cloudflare Pages Build System V3*), `engines.node` = `>=20.9.0`

---

## 2. Mode Ekspor Statis (`output: "export"`) & Batasan Wajib

Konfigurasi [web/next.config.ts](next.config.ts):
- `output: "export"` mengekspor seluruh situs statis murni ke `web/out/` (`12` rute statis: 7 halaman publik, `_not-found` / `404.html`, `icon.svg`, `robots.txt`, `sitemap.xml`, ditambah `_headers`, `og-image.png`, `/data/*`, dan `/geojson/*`).
- `trailingSlash: true` menjaga konsistensi perutean direktori statis di Cloudflare Pages.
- `images: { unoptimized: true }` karena tidak ada server runtime Image Optimization.
- `pageExtensions` mengecualikan `*.dev.tsx` (seperti `app/ui-preview/page.dev.tsx`) secara otomatis dari production build.

**Batasan Arsitektur yang Tidak Boleh Dilanggar:**
1. Dilarang membuat Next.js Route Handlers (`app/api/*`), Middleware runtime (`middleware.ts`), koneksi basis data, atau autentikasi server di dalam `web/`. Endpoint `/api/ai` dikelola terpisah sebagai Cloudflare Pages Function pada `../functions/api/ai.ts` yang berjalan deterministik pada rilis produksi (tanpa memerlukan kunci API; jalur LLM opsional hanya aktif apabila kunci server-side dipasang di lingkungan Cloudflare).
2. Pustaka browser (`Leaflet`, `ECharts`) wajib tetap berada di batas *client-only* dan **dilarang** dimuat pada `/metodologi/` (`0 KB` isolasi bundel teruji di E2E).
3. Seluruh `<Link>` internal mempertahankan `prefetch={false}` agar tidak memicu 404 segmen RSC pada static export dengan `trailingSlash: true`.
4. Header keamanan & cache dikelola secara terpusat di [web/public/_headers](public/_headers).
5. Error boundary tersedia di [web/app/error.tsx](app/error.tsx) dan [web/app/global-error.tsx](app/global-error.tsx) untuk menangkap galat render klien tanpa menutupi detail di mode dev.

---

## 3. Alur Data & Integritas (`../data/` → `web/lib/data/` → `web/out/`)

1. **Sumber Otoritatif Baca-Saja (`../data/`):** Dataset 225 observasi BPS (`lampung_insight_dataset.csv`) dan GeoJSON Wilkerstat 2025 Periode 1 tetap **read-only** dan dijaga oleh `43` baseline SHA-256 historis + `91` snapshot terlindungi.
2. **Pra-Build Pipeline (`npm.cmd run build`):** Menjalankan berurutan:
   - `npm run data:prepare` (`scripts/prepare-data.mjs`) → mengompilasi 4 modul JSON DAL (`lib/data/generated/*.generated.json`) dan 4 aset unduhan publik (`public/data/*`, `public/geojson/*`) secara deterministik.
   - `npm run analytics:compute` (`scripts/compute-derived-analytics.mjs`) → menghitung ulang metrik kesenjangan (CV/gap), konvergensi, tipologi 2025, dan korelasi Spearman eksak+midrank ke `lib/data/generated/derived-analytics.generated.json` serta `public/data/derived/`.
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
