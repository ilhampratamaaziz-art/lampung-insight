# Implementasi SEO dan Metadata — Lampung Insight

**Dokumen:** `web/docs/SEO_AND_METADATA.md`  
**Versi Disinkronkan:** Wave 6B (pasca implementasi Wave 5C `AUD-09`)  
**Utilitas Terpusat:** `web/lib/seo.ts` (`getVerifiedSiteUrl`, `normalizeCanonicalPath`, `buildPageMetadata`), `web/app/layout.tsx`, `web/app/not-found.tsx`, `web/app/robots.ts`, `web/app/sitemap.ts`

---

## 1. Metadata Unik pada Seluruh 7 Halaman + 404

Setiap rute mengekspor `metadata: Metadata` unik berbahasa Indonesia (`lang="id"` pada `<html>`, `openGraph.locale: "id_ID"`, `openGraph.type: "website"`):

| Rute | Judul Halaman (`<title>`) | Meta Description | Pengindeksan | `<h1>` Tunggal |
|---|---|---|---|---:|
| `/` | `Beranda — Platform Visualisasi Data Pembangunan Lampung \| Lampung Insight` | Unik | Index | `1` |
| `/kemiskinan/` | `Kemiskinan di Provinsi Lampung (2021–2025) \| Lampung Insight` | Unik | Index | `1` |
| `/pendidikan/` | `Pendidikan di Provinsi Lampung — Rata-rata Lama Sekolah (2021–2025) \| Lampung Insight` | Unik | Index | `1` |
| `/kesehatan/` | `Kesehatan di Provinsi Lampung — Umur Harapan Hidup LF SP2020 (2021–2025) \| Lampung Insight` | Unik | Index | `1` |
| `/peta-interaktif/` | `Peta Interaktif Pembangunan Provinsi Lampung (2025) \| Lampung Insight` | Unik (`147` karakter, `≤ 158`) | Index | `1` |
| `/analisis-data/` | `Analisis Data Pembangunan Lampung (2021–2025) \| Lampung Insight` | Unik | Index | `1` |
| `/metodologi/` | `Metodologi, Sumber Data & Unduhan Publik \| Lampung Insight` | Unik | Index | `1` |
| `/404.html` | `Halaman Tidak Ditemukan (404) \| Lampung Insight` | Unik | `noindex, nofollow` | `1` |

---

## 2. Kebijakan Domain Produksi, Canonical, OG Image, `robots.txt` & `sitemap.xml`

Diimplementasikan secara aman terhadap kondisi environment variable kosong melalui `getVerifiedSiteUrl()` di `web/lib/seo.ts`:
- **Penjaga Anti-Localhost & Anti-Placeholder:** `getVerifiedSiteUrl()` menolak nilai kosong, URL tidak valid, `localhost`, `127.0.0.1`, `0.0.0.0`, `::1`, `*.local`, `example.com`, dan domain placeholder.
- **Saat `NEXT_PUBLIC_SITE_URL` belum ditetapkan (default lokal):**
  - `web/out/robots.txt` memuat `User-Agent: *` dan `Allow: /` tanpa baris `Sitemap:`.
  - `web/out/sitemap.xml` memuat `<urlset>` kosong yang valid (**`0` kemunculan `localhost`**).
  - Tidak ada `<link rel="canonical">` palsu atau `http://localhost:3000/og-image.png`.
- **Saat `NEXT_PUBLIC_SITE_URL` ditetapkan ke domain produksi resmi:**
  - `metadataBase`, `alternates.canonical`, `openGraph.url`, `openGraph.images` (`/og-image.png`, `1200×630` PNG lokal), `twitter.card: "summary_large_image"`, `sitemap.xml` (7 rute publik), dan `Sitemap:` pada `robots.txt` otomatis aktif secara konsisten.
- **Aset Open Graph Lokal:** `web/public/og-image.png` (`1200×630`, `369 KB`) menampilkan identitas *Deep Maritime Navy* Lampung Insight dan 3 angka ringkasan BPS 2025 terverifikasi.
