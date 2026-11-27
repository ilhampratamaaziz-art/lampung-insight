# Laporan Quality Assurance, Aksesibilitas, dan Responsivitas — Lampung Insight (Wave 4D)

**Dokumen:** `BPS_WAVE_4D_QA_REPORT.md`  
**Fase:** Wave 4D — Stage 9 & Bagian 22 (QA Menyeluruh 7 Halaman × 4 Viewport)  
**Tanggal Pengujian:** 26 November 2026  
**Status Akhir QA:** **LOLOS**

---

## 1. Hasil Build, Validasi, TypeScript, ESLint, dan Tes Data

| Pemeriksaan | Perintah | Exit Code | Hasil Aktual |
|---|---|---:|---|
| Pengujian Integrasi Data Wave 4C | `npm.cmd run test:data` | `0` | **21/21 PASS** (`5` suite, `806.02 ms`) |
| TypeScript Strict Check | `npm.cmd run typecheck` | `0` | **`0` galat** (`tsc --noEmit`) |
| ESLint Check | `npm.cmd run lint` | `0` | **`0` galat, `0` peringatan** (`eslint .`) |
| 8 Gerbang Validasi Pra-Build | Otomatis pada `npm.cmd run build` | `0` | **LOLOS (`8/8` PASS, `0` temuan fatal)** |
| Next.js Production Build & Export | `npm.cmd run build` | `0` | **PASS (`8,783 ms`)** — 7 rute publik + `/_not-found` + `/icon.svg` diekspor ke `web/out/` (`83` berkas, `4,577,499` B / `4.37 MiB`) |

---

## 2. Verifikasi HTTP 200 Rute & Unduhan Publik (`web/out/`)

Seluruh **7 rute halaman** dan **4 berkas unduhan publik** disajikan melalui server HTTP statis lokal dari `web/out/` dan seluruhnya mengembalikan **`HTTP 200`**:

| URL | Status HTTP | Ukuran (B) |
|---|---:|---:|
| `/` | `200` | `78,770` |
| `/kemiskinan/` | `200` | `114,964` |
| `/pendidikan/` | `200` | `115,371` |
| `/kesehatan/` | `200` | `116,203` |
| `/peta-interaktif/` | `200` | `84,857` |
| `/analisis-data/` | `200` | `87,155` |
| `/metodologi/` | `200` | `110,305` |
| `/data/lampung_insight_dataset.csv` | `200` | `27,930` |
| `/geojson/lampung_indicators_2025.geojson` | `200` | `1,692,979` |
| `/data/metadata-public.json` | `200` | `12,495` |
| `/data/sumber-dan-metodologi.md` | `200` | `3,236` |

- Tautan internal dan tautan unduhan rusak di seluruh 7 HTML: **`0`**.

---

## 3. Hasil QA Peramban Nyata (Headless Chrome CDP — 7 Rute × 4 Viewport = 28 Render)

Pengujian dijalankan langsung menggunakan Chrome *headless* terisolasi (`wave4d_browser_qa.mjs`) pada seluruh kombinasi `7 rute × 4 viewport` (`1440px`, `1280px`, `768px`, `375px`):

| Viewport | Jumlah Rute | Horizontal Overflow | Console/Network Error | `<h1>` Tunggal & Tanpa Lompatan Heading | Small Touch Target (`<44px`) |
|---|---:|---:|---:|---:|---:|
| Desktop `1440px` | `7/7` | `0` | **`0`** | `7/7` PASS | `0` |
| Laptop `1280px` | `7/7` | `0` | **`0`** | `7/7` PASS | `0` |
| Tablet `768px` | `7/7` | `0` | **`0`** | `7/7` PASS | `0` |
| Mobile `375px` | `7/7` | `0` | **`0`** | `7/7` PASS | `0` |

- **Uji Drawer Navigasi Seluler (`375px`):** Pembukaan tombol `Menu`, verifikasi kehadiran seluruh `7` tautan aktif di dalam `role="dialog"`, dan penutupan melalui tombol tutup lulus **`{"ok": true, "navLinks": 7}`**.
- **Inspeksi Visual Tangkapan Layar:** Tangkapan layar diverifikasi secara visual pada Desktop `1440px` (`/`, `/kemiskinan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/`) dan Mobile `375px` (`/`, `/kemiskinan/`): tipografi terbaca jelas, kontras warna kuat, kartu KPI seimbang, header aktif bergaris bawah konsisten, dan tidak ada elemen terpotong atau bertumpuk.

---

## 4. Temuan Nyata yang Ditemukan & Diselesaikan Saat QA

1. **Galat 404 Prefetch RSC Next.js 16 pada Static Export:** Pada eksekusi QA pertama, Chrome mencatat galat 404 jaringan untuk URL seperti `/kemiskinan/__next.kemiskinan.__PAGE__.txt` karena Next.js 16.4.6 mengekspor berkas tersebut sebagai direktori bersarang `__next.kemiskinan/__PAGE__.txt` sementara `<Link>` melakukan *prefetch* dengan pemisah titik. Setelah menambahkan `prefetch={false}` pada `<Link>` internal, seluruh `28/28` render menghasilkan **`0` galat konsol dan `0` galat jaringan**.
2. **Target Sentuh Tautan Footer:** Tautan pada `SiteFooter.tsx` ditingkatkan dari `min-h-[36px]` menjadi `min-h-[44px]` sehingga memenuhi standar sentuh `≥ 44 × 44 px` di tablet dan seluler (`smallTouch = 0`).

---

## 5. Verifikasi Keamanan & SEO

- **SEO:** `7/7` judul unik, `7/7` deskripsi unik, `7/7` `lang="id"`, `7/7` metadata Open Graph. Tidak ada domain produksi fiktif maupun profil sosial palsu.
- **Keamanan `web/out/`:** `0` rute `/ui-preview`, `0` berkas raw BPS (`*_raw.json`), `0` kredensial/API key, `0` path lokal mesin (`C:\Users\...`), `0` pemuatan sumber daya jarak jauh tak sah.
