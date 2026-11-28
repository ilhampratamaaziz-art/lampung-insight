# Panduan Kesiapan Deployment Cloudflare Pages — Lampung Insight

**Dokumen:** `web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md`  
**Versi Disinkronkan:** Wave 6B (pasca Wave 5A–5C & Wave 6A)  
**Status:** Siap untuk *Preview Build* Cloudflare Pages (`NODE_VERSION=22`) dan verifikasi manual akhir (`AUD-17`).

---

## 1. Spesifikasi Konfigurasi Build Cloudflare Pages

Lampung Insight menggunakan **Next.js 16 Static HTML Export (`output: "export"`)** ke `web/out/` dipadukan dengan **Cloudflare Pages Function** di `functions/api/ai.ts` untuk endpoint `POST /api/ai` (tanpa adapter `@cloudflare/next-on-pages`). Pada rilis produksi saat ini, `/api/ai` berjalan secara **deterministik** tanpa memerlukan kunci API; jalur narasi LLM opsional hanya aktif bila kunci server-side (`GEMINI_API_KEY` / `GROQ_API_KEY`) dikonfigurasi di Environment Variables Cloudflare Pages.

| Parameter Cloudflare Pages | Nilai yang Ditetapkan | Catatan Teknis |
|---|---|---|
| **Framework Preset** | `None` / `Next.js (Static HTML Export)` | Menghasilkan berkas statis di `web/out/` dan mendeteksi otomatis `functions/` di root repo |
| **Root Directory (Wajib untuk Monorepo)** | *(kosong / root repo)* | Agar `web/scripts/prepare-data.mjs`, `analytics:compute`, `validate-data.mjs`, dan `functions/api/ai.ts` terbaca dari root monorepo |
| **Build Command** | `cd web && npm ci && npm run build` | Menjalankan otomatis: `data:prepare` → `analytics:compute` → `data:validate` (8 Gates *fail-closed*) → `next build` → `audit:consistency` |
| **Build Output Directory** | `web/out` | Memuat 7 rute HTML, `404.html`, `robots.txt`, `sitemap.xml`, `og-image.png`, `_headers`, `_next/static/`, `data/`, `data/derived/`, `geojson/` |
| **Environment Variable Wajib** | `NODE_VERSION=22` | Target **Node.js 22 LTS** (`.nvmrc = 22`, `engines.node >= 20.9.0`). **Nol rahasia/API key wajib untuk mode deterministik.** |
| **Environment Variable Opsional** | `NEXT_PUBLIC_SITE_URL=https://<domain-resmi>` | Mengaktifkan `metadataBase`, `canonical`, `og:image`, 7 URL pada `sitemap.xml`, dan `Sitemap:` pada `robots.txt` (menolak `localhost`/placeholder). Kunci `GEMINI_API_KEY` / `GROQ_API_KEY` bersifat opsional (tidak disertakan di repositori) |

*(Alternatif bila memakai **Direct Upload** via Cloudflare Pages / Wrangler: jalankan `npm.cmd run check` secara lokal, verifikasi `web/out/`, lalu unggah langsung folder `web/out/`.)*

---

## 2. Daftar Periksa Artefak Produksi (`web/out/`)

Sebelum promosi ke produksi, verifikasi seluruh item berikut hadir di `web/out/`:
1. **7 rute publik (`index.html`):** `/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/`.
2. **Halaman galat, ikon & aset SEO:** `404.html` (dengan judul khusus + `noindex`), `icon.svg`, `og-image.png` (`1200×630` PNG), `robots.txt`, `sitemap.xml` (`0` kemunculan `localhost`).
3. **Header keamanan & cache Cloudflare Pages:** `_headers` (tersalin otomatis dari `web/public/_headers`).
4. **4 aset unduhan publik terverifikasi:**
   - `data/lampung_insight_dataset.csv` (`27,9 KB`, SHA-256 `fbc47752...`)
   - `data/metadata-public.json` (`12,5 KB`)
   - `data/sumber-dan-metodologi.md` (`3,2 KB`)
   - `geojson/lampung_indicators_2025.geojson` (`1,61 MB` / `1.692.979 B`; `~175 KB` Brotli-11)
5. **Nol kebocoran:** `0` `/ui-preview`, `0` `*_raw.json`, `0` `.env*`, `0` API key, `0` path lokal mesin, `0` URL `localhost`.

---

## 3. Header Keamanan, Cache & Catatan CSP (`web/public/_headers`)

- **Keamanan Global (`/*`):** `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (kamera, mikrofon, geolokasi, FLoC nonaktif), dan `Content-Security-Policy`.
- **Kebijakan CSP Teruji (`AR-05`):** Next.js 16 static export menyematkan skrip inline hidrasi RSC per rute tanpa server runtime untuk nonce. Oleh karena itu `script-src` menggunakan `'self' 'unsafe-inline'` sementara **tetap melarang keras `'unsafe-eval'`**, melarang seluruh domain eksternal (`default-src 'self'`, `connect-src 'self'`, `font-src 'self'`), dan mengunci `object-src 'none'` serta `frame-ancestors 'none'`.
- **Caching:**
  - `/_next/static/*`: `public, max-age=31536000, immutable`
  - `/data/*` & `/geojson/*`: `public, max-age=3600, stale-while-revalidate=86400`
  - `/*.html` & `/`: `public, max-age=0, must-revalidate`

---

## 4. Verifikasi Eksternal Wajib Sebelum Go-Live (`AUD-17`)

1. **Verifikasi Build pada Node 22 LTS:** Mesin lokal menggunakan Node `v26.12.1`; wajib verifikasi log build sukses penuh pada *Preview Build* pertama Cloudflare Pages dengan `NODE_VERSION=22`.
2. **Aktivasi Domain Produksi & SEO:** Setelah URL produksi final ditetapkan, isi `NEXT_PUBLIC_SITE_URL`, aktifkan Universal SSL (Full/Strict) dan *Always Use HTTPS*, lalu verifikasi `robots.txt`, `sitemap.xml`, `canonical`, dan `og:image` mengarah ke domain produksi resmi.
3. **Verifikasi Manual Aksesibilitas & Perangkat Fisik:** Lakukan uji singkat 15 menit menggunakan NVDA/VoiceOver serta ponsel/tablet fisik sebelum presentasi final kompetisi.
