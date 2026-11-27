# Laporan Build dan QA Fondasi — Lampung Insight (Wave 4A)

**Dokumen:** `BPS_WAVE_4A_BUILD_AND_QA_REPORT.md`  
**Fase:** Wave 4A — Fase 7 (Minimal Quality Assurance Verification)  
**Tanggal Pengujian:** 26 November 2026  
**Lingkungan Eksekusi:** Windows host · `Node.js v26.13.0` · `npm.cmd 11.20.0` · Direktori kerja `C:\Users\LENOVO\Downloads\UIN2\lampung-insight\web`

---

## 1. Ringkasan Hasil Eksekusi Perintah QA (Aktual, Bukan Asumsi)

| No. | Pengujian | Perintah Aktual | Kode Keluar | Ringkasan Bukti Hasil | Status |
|---:|---|---|---:|---|---|
| 1 | Instalasi & Lockfile | `npm.cmd install` | `0` | `added 361 packages, audited 368 packages`, `web/package-lock.json` terbentuk, **`0 vulnerabilities`** | **LOLOS** |
| 2 | TypeScript Strict & Alias `@/*` | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | `0` galat tipe; resolusi `@/app/globals.css` di `app/layout.tsx` lolos penuh | **LOLOS** |
| 3 | ESLint Flat Config | `npm.cmd run lint` (`eslint .`) | `0` | `0` galat dan `0` peringatan (*warnings*) pada seluruh kode sumber `web/` | **LOLOS** |
| 4 | Production Build & Static Export | `npm.cmd run build` (`next build`) | `0` | Next.js `16.4.6` (Turbopack): kompilasi `757 ms`, cek TypeScript `1.372 ms`, pra-render statis `4/4` halaman dalam `858 ms` (`○ /`, `○ /_not-found`, `○ /icon.svg`) | **LOLOS** |
| 5 | Gerbang Kualitas Gabungan | `npm.cmd run check` | `0` | Menjalankan `typecheck && lint && build` berurutan tanpa kegagalan | **LOLOS** |
| 6 | Audit Keamanan Dependensi | `npm.cmd audit --omit=dev` | `0` | **`found 0 vulnerabilities`** | **LOLOS** |
| 7 | Uji Nyala *Development Server* | `npm.cmd run dev -- -p 3099 -H 127.0.0.1` + HTTP GET `/` | `0` | **`HTTP 200`** dalam `5,48 detik` (`body = 12.453 B`), memuat judul *"Lampung Insight — Development Foundation Ready"*, lalu proses server dimatikan bersih (`taskkill /F /T`) | **LOLOS** |

---

## 2. Verifikasi Artefak Ekspor Statis (`web/out/`)

Inspeksi langsung terhadap direktori keluaran `web/out/` mengonfirmasi **`28` berkas statis** terproduksi secara valid:

- **Halaman Beranda Statis (`web/out/index.html`, `8.383 B`):** Ada dan memuat teks *"Lampung Insight — Development Foundation Ready"* beserta tautan stylesheet CSS terkompilasi.
- **Halaman 404 Statis (`web/out/404.html`, `8.437 B` & `web/out/404/index.html`):** Terbentuk otomatis.
- **Bundel CSS Tailwind CSS v4 (`web/out/_next/static/chunks/0icq-kc-75f_n.css`, `8.686 B`):** Terhubung dari `index.html` dan terverifikasi memuat **`7/7`** token warna inti Wave 3A & varian aksesibel (`#102b46`, `#2875b8`, `#16865a`, `#d99a35`, `#f4f7fa`, `#263746`, `#8a5a0a`).
- **Header Cloudflare Pages (`web/out/_headers`, `544 B`):** Ikut tersalin otomatis ke keluaran statis.
- **Ikon (`web/out/icon.svg`, `336 B`) & Folder Kosong Publik:** `assets/.gitkeep`, `data/.gitkeep`, `geojson/.gitkeep` bersih tanpa salinan dataset BPS.

---

## 3. Catatan Pengamatan QA (Transparansi Penuh)

1. **Peringatan Depresiasi npm untuk `eslint@9.39.5`:** Saat `npm.cmd install`, npm menampilkan `npm warn deprecated eslint@9.39.5`. Pemilihan v9 pada Wave 4A didasarkan pada kestabilan penuh terhadap `eslint-config-next@16.4.6` dengan `0` galat lint dan `0` kerentanan; peningkatan ke `eslint@10` dapat dievaluasi saat Wave 4B/4G setelah pengujian kompatibilitas aturan.
2. **Eksekusi pada Node `v26.13.0` Lokal vs Target `Node 22 LTS` Cloudflare Pages:** Seluruh uji di atas dieksekusi nyata pada host Windows `Node v26.13.0` (dengan `@types/node` terkunci di `22.20.7` dan `.nvmrc = 22`). Build aktual pada runner **Node.js 22 LTS Cloudflare Pages** belum dieksekusi pada Wave 4A (belum ada *deployment*) dan wajib diverifikasi pada lingkungan *preview* Wave 4G.
3. **Pengujian Lanjutan yang Belum Dijalankan (Sesuai Ruang Lingkup):** Vitest, React Testing Library, Playwright, Lighthouse CI, dan validasi CSP ketat belum dipasang/dijalankan pada Wave 4A sesuai pembatasan ruang lingkup Bagian 12 & 16.
