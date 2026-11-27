# Cetak Biru *Deployment* dan Kesiapan Infrastruktur — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md`  
**Fase:** Wave 3D.3 — Fase 13 (Deployment and Infrastructure Readiness)  
**Target Hosting Disetujui (Gate 1 #3):** **Cloudflare Pages** (*Static-First Next.js Export*)  
**Tanggal Penyusunan:** 26 November 2026  
**Batasan Ruang Lingkup:** Dokumen persiapan *deployment* semata. **Tidak ada** *deployment*, pembelian domain, pembuatan kredensial produksi, maupun konfigurasi akun Cloudflare Pages yang dilakukan pada Wave 3D.3.

---

## 1. Pemisahan Tiga Lingkungan (*Local · Preview · Production*)

| Aspek | Pengembangan Lokal (*Local Dev*) | Lingkungan Pratinjau (*Preview*) | Lingkungan Produksi (*Production*) |
|---|---|---|---|
| **Tujuan** | Pengembangan harian, unit/integrasi test, inspeksi UI lokal | Tinjauan PR, pengujian Playwright E2E, audit Lighthouse CI & QA pemangku kepentingan | Layanan publik stabil untuk masyarakat Provinsi Lampung |
| **Lokasi / URL** | `http://localhost:3000` (mesin lokal Windows/Linux) | URL pratinjau otomatis Cloudflare Pages (`<branch>.<project>.pages.dev`) | Domain kustom produksi / cabang `main` Cloudflare Pages *(belum dikonfigurasi)* |
| **Pemicu Build** | Manual (`npm.cmd run dev` atau `npm.cmd run build`) | Otomatis pada setiap *push* cabang fitur / Pull Request | Hanya setelah *merge* terproteksi ke cabang `main` + persetujuan Gate Wave 4G |
| **Header Keamanan** | Diuji lokal via server statis/staging | Aktif melalui `web/public/_headers` di edge Cloudflare Pages | Aktif penuh (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`, `Cache-Control`) |
| **Analitik Pengunjung** | Tidak ada | Tidak ada | **Tidak ada pada rilis v1** (Keputusan Gate 1 #5) |

---

## 2. Spesifikasi Konfigurasi Build Cloudflare Pages (Untuk Wave 4G)

*Catatan: Belum ada konfigurasi Cloudflare Pages yang diasumsikan telah selesai saat ini.*

| Parameter Konfigurasi | Nilai yang Direkomendasikan | Catatan Teknis |
|---|---|---|
| **Framework Preset** | `Next.js (Static HTML Export)` / *None (Static)* | Menggunakan ekspor statis murni `output: 'export'`; **tidak** memakai `@cloudflare/next-on-pages` Workers adapter |
| **Root Directory** | `web` *(jika repositori monorepo Python+Next.js)* | Skrip pra-build membaca sumber data dari `../data/`; pastikan akses direktori induk diuji pada *build runner* Cloudflare Pages (alternatif: jalankan `Build command` dari root `cd web && npm ci && npm run build:all` dengan output `web/out`) |
| **Build Command** | `npm run build:all` | Menjalankan berurutan: `validate:data` (8 Gates *fail-closed*) → `compile:data` → `tsc --noEmit` → `next build` |
| **Build Output Directory** | `out` (atau `web/out` bila Root Directory = root repo) | Berisi HTML pra-render 7 rute, `404.html`, `_next/static/`, `data/`, `geojson/`, `assets/`, dan `_headers` |
| **Node.js Compatibility** | Pin **`NODE_VERSION=20`** atau **`22`** (LTS) | **Penting:** Host lokal memakai `Node v26.13.0`, sedangkan Cloudflare Pages standar mendukung versi LTS (`20`/`22`). Wajib memverifikasi kompatibilitas `package.json` (`engines.node`) pada Node LTS saat Wave 4A & 4G |
| **Environment Variables** | `NODE_VERSION=22` *(non-rahasia)*; opsional `NEXT_PUBLIC_SITE_URL` saat domain ditetapkan | **Nol variabel rahasia/API key** diperlukan saat build publik; `BPS_API_KEY` hanya untuk ekstraksi *offline* lokal |

---

## 3. Strategi Aset Statis, Cache, Domain, HTTPS, Verifikasi & Rollback

1. **Strategi Aset Statis:** Seluruh aset statis (`_next/static/*`, font WOFF2 *self-hosted*, SVG ikon, berkas unduhan terkurasi `public/data/*` & `public/geojson/*`) dibundel deterministik dalam `out/` dengan kompresi **Brotli/Gzip** otomatis di edge Cloudflare.
2. **Strategi Cache (`web/public/_headers`):**
   - `/_next/static/*`: `Cache-Control: public, max-age=31536000, immutable`
   - `/data/*` dan `/geojson/*`: `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`
   - `/*.html` dan `/`: `Cache-Control: public, max-age=0, must-revalidate`
3. **Prasyarat Konfigurasi Domain & HTTPS (Pasca-Persetujuan):**
   - Belum ada domain yang dibeli pada fase ini. Bila domain kustom ditetapkan kelak, sambungkan melalui **Cloudflare Pages Custom Domains** (DNS CNAME/APEX), aktifkan **Universal SSL (Full/Strict)** dan **Always Use HTTPS**, serta verifikasi berlakunya header `HSTS` dari `_headers`.
4. **Prosedur Verifikasi Pasca-Build (*Build Verification Checklist*):**
   - Pastikan direktori `out/` memuat berkas HTML untuk seluruh `7` rute (`/`, `/kemiskinan`, `/pendidikan`, `/kesehatan`, `/peta-interaktif`, `/analisis-data`, `/metodologi`) + `404.html` + `_headers`.
   - Pastikan **`0` berkas** dari `data/raw/`, `.env*`, atau skrip privat terdapat di dalam `out/`.
   - Verifikasi HTTP `200`, header keamanan (`CSP`, `HSTS`, `X-Content-Type-Options`), dan fungsi unduhan pada URL *Preview* sebelum promosi ke Produksi.
5. **Strategi *Rollback*:**
   - **Rollback Instan (`< 5` menit):** Menggunakan fitur **Rollback to Previous Deployment** bawaan Cloudflare Pages (setiap rilis statis bersifat *immutable*).
   - **Rollback Repositori:** Diikuti `git revert` pada cabang `main` agar riwayat Git selalu selaras dengan rilis aktif.
