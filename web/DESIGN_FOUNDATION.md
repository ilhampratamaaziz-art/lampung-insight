# Fondasi Sistem Desain (`web/DESIGN_FOUNDATION.md`) — Lampung Insight

**Versi Disinkronkan:** Swiss Editorial Redesign (diselaraskan 100% terhadap [web/app/globals.css](app/globals.css), [web/app/layout.tsx](app/layout.tsx), dan [web/components/ui/ScrollReveal.tsx](components/ui/ScrollReveal.tsx))  
**Rujukan Arsitektur & Proyek:** Lihat [README.md](../README.md) dan [web/ARCHITECTURE.md](ARCHITECTURE.md) untuk kontrak data BPS, GeoJSON, Fisher–Jenks, URL state, dan gerbang validasi.

---

## 1. Arah Visual & Integrasi Tailwind CSS v4 (CSS-First)

Lampung Insight menerapkan bahasa visual **Swiss Editorial Data Design + Premium Minimalist Dashboard** di atas **Tailwind CSS v4 (`4.3.5`)** dengan `@tailwindcss/postcss` (`4.3.5`) tanpa `tailwind.config.js`:
- Permukaan *light-first* yang terang dan jernih (`#F5F8FC` kanvas biru es lembut, `#FFFFFF` kartu bersih, `#EAF2F9` & `#F0F5FA` permukaan tint).
- Kontras merek *Deep Navy* (`#102B4E`) dan spektrum biru editorial (`#174A78`, `#286A9B`, `#3D86B8`) untuk hirarki judul, tombol primer, peta koroplet, dan footer gelap yang berwibawa.
- Seluruh token warna, tipografi, radius, elevasi, dan kurva transisi didefinisikan di `:root` pada `web/app/globals.css` dan dipetakan via `@theme inline`.

---

## 2. Token Warna Aktual (`web/app/globals.css`)

### 2.1 Palet Merek & Aksen Indikator

| Variabel CSS (`:root`) | Utilitas Tailwind (`@theme inline`) | Hex Aktual | Peran & Catatan Kontras |
|---|---|---|---|
| `--li-navy-900` | `li-navy` | `#102B4E` | Warna merek utama, judul `H1–H3`, tombol primer, footer gelap (`14,6:1` di putih) |
| `--li-navy-800` | `li-navy-hover` | `#174A78` | Status hover tombol primer & Primary Blue editorial (`9,3:1` di putih) |
| `--li-navy-700` | `li-navy-active` | `#286A9B` | Status active, garis bawah tautan aktif, dan aksen editorial (`5,8:1` di putih) |
| `--li-blue-600` | `li-blue` | `#286A9B` | Aksen Kemiskinan & cincin fokus `:focus-visible` (`5,8:1`) |
| `--li-blue-500` | `li-blue-accent` | `#3D86B8` | Aksen interaktif sekunder & sorotan grafik |
| `--li-blue-700` | `li-blue-text` | `#174A78` | Teks tautan & label Kemiskinan aksesibel (`9,3:1`) |
| `--li-blue-100` | `li-blue-soft` | `#EAF2F9` | Latar sorotan aktif/navigasi Kemiskinan & tint hero |
| `--li-blue-on-dark` | `li-blue-on-dark` | `#76A9CE` | Aksen indikator Kemiskinan di atas latar Navy gelap |
| `--li-green-600` | `li-green` | `#27856A` | Aksen Pendidikan / RLS (`4,5:1`) |
| `--li-green-700` | `li-green-text` | `#1A6650` | Teks label Pendidikan aksesibel (`≥ 6,4:1`) |
| `--li-green-100` | `li-green-soft` | `#E8F5F0` | Latar sorotan Pendidikan |
| `--li-green-on-dark` | `li-green-on-dark` | `#5CC4A3` | Aksen indikator Pendidikan di atas latar Navy gelap |
| `--li-amber-500` | `li-amber` | `#D69A37` | Aksen grafis non-teks Kesehatan / UHH *(jangan dipakai untuk teks di atas putih)* |
| `--li-amber-700` | `li-amber-text` | `#8A5A0A` | Teks Kesehatan aksesibel WCAG 2.2 AA (`5,9:1`) |
| `--li-amber-800` | `li-amber-dark` | `#683D05` | Teks Kesehatan kontras tinggi (`8,8:1`) |
| `--li-amber-100` | `li-amber-soft` | `#FDF6E7` | Latar sorotan Kesehatan |
| `--li-gold-accent` | `li-gold` | `#D69A37` | Aksen hangat budaya Siger & Tapis Lampung |
| `--li-gold-soft` | `li-gold-soft` | `#FDF6E7` | Latar halus aksen emas |
| `--li-gold-on-dark` | `li-gold-on-dark` | `#F3CA7A` | Teks/titik aksen Kesehatan & Siger di atas Navy gelap |

### 2.2 Permukaan, Teks, Batas & Status Semantik

| Variabel CSS (`:root`) | Utilitas Tailwind | Hex Aktual | Peran |
|---|---|---|---|
| `--li-bg-canvas` | `li-canvas` | `#F5F8FC` | Latar kanvas utama halaman (biru es lembut) |
| `--li-bg-surface` | `li-surface` | `#FFFFFF` | Permukaan kartu, navbar, dialog, tabel |
| `--li-bg-surface-muted` | `li-surface-muted` | `#F0F5FA` | Header tabel, chip netral, permukaan inset |
| `--li-bg-soft-blue` | `li-soft-blue` | `#EAF2F9` | Latar badge, sorotan aktif, kartu sekunder |
| `--li-bg-map-sea` | `li-map-sea` | `#EAF2F9` | Latar perairan peta Leaflet tanpa *basemap* eksternal |
| `--li-text-heading` | `li-heading` | `#102B4E` | Teks judul |
| `--li-text-primary` | `li-text` | `#172B42` | Teks isi utama (`14,3:1` di putih) |
| `--li-text-secondary` | `li-secondary` | `#53667A` | Teks sekunder, subjudul, metadata (`5,9:1` di putih; `≥ 5,1:1` di `#EAF2F9`) |
| `--li-text-muted` | `li-muted` | `#5F7185` | Teks keterangan minor, placeholder, kode BPS (`4,95:1` di putih) |
| `--li-icon-muted` | *(variabel CSS `:root`)* | `#8998A8` | Ikon dekoratif non-teks |
| `--li-text-inverse` | `li-inverse` | `#FFFFFF` | Teks di atas tombol & footer Navy gelap |
| `--li-text-inverse-muted` | `li-inverse-muted` | `#C5D6E8` | Teks sekunder kontras tinggi di atas latar Navy gelap (`#102B4E`) |
| `--li-border-default` | `li-border` | `#DCE5EE` | Garis tepi kartu, kontainer, dan kontrol |
| `--li-border-soft` | `li-border-soft` | `#E8EEF4` | Pembatas halus internal & pemisah baris |
| `--li-border-divider` | `li-divider` | `#E3EAF1` | Garis pemisah seksi & *gridline* grafik ECharts |
| `--li-border-strong` | `li-border-strong` | `#B6C7D8` | Garis tepi kontrol fokus & tombol sekunder |
| `--li-info-{bg,border,fg}` | `li-info-{bg,border,fg}` | `#EAF2F9` / `#BBD5E8` / `#174A78` | Komponen `Alert` / `Badge` informasi |
| `--li-success-{bg,border,fg}` | `li-success-{bg,border,fg}` | `#E8F5F0` / `#9FD4C3` / `#1A6650` | Status tervalidasi / berhasil |
| `--li-warning-{bg,border,fg}` | `li-warning-{bg,border,fg}` | `#FDF6E7` / `#E8C782` / `#7A4E08` | Peringatan metodologi & penyangkalan Wilkerstat |
| `--li-error-{bg,border,fg}` | `li-error-{bg,border,fg}` | `#FDF1F1` / `#E8B1B1` / `#9E2F2F` | `ErrorState`, `ChartErrorState`, `MapErrorState`, `app/error.tsx` |

---

## 3. Tipografi, Angka, Animasi Scroll & Aksesibilitas Global

- **Font Self-Hosted (`web/app/layout.tsx`):** Menggunakan `next/font/google` yang dibundel statis saat build (nol permintaan runtime ke CDN eksternal, patuh CSP `font-src 'self'`):
  - `--li-font-heading`: `Plus Jakarta Sans` (`500`, `600`, `700`, `800`) → `Inter` → `Segoe UI` → `Arial` → `sans-serif`
  - `--li-font-body`: `Inter` (`400`, `500`, `600`, `700`) → `Segoe UI` → `Arial` → `sans-serif`
  - `--li-font-mono`: `ui-monospace, "Cascadia Mono", Consolas, monospace`
- **Skala Tipografi Editorial:** `.li-hero-title` (`34→56px`, *tight tracking* `-0.03em`), `.li-h1` (`28→38px`), `.li-h2` (`22→28px`), `.li-h3` (`17→19px`), `.li-numeric` (`28→36px`, `tabular-nums`).
- **Angka Statistik:** Wajib memakai `.tabular-nums` (`font-variant-numeric: tabular-nums`) dan pemformat terpusat `@/lib/data/formatters` (koma desimal Indonesia, minus tipografis `−`, `%` tanpa spasi, satuan `Tahun`/`pp`).
- **Sistem Animasi Scroll Bertahap (`web/components/ui/ScrollReveal.tsx`):**
  - Menggunakan `IntersectionObserver` asli peramban ditambah *passive scroll fallback* (0 dependensi eksternal, 0 CLS, 0 penalti LCP karena konten *above-the-fold* dan SSR selalu tampil langsung).
  - Elemen di bawah lipatan layar muncul sekali (*one-shot*, tidak berulang saat pengguna menggulir naik-turun) dengan *stagger* `60–120ms`, durasi `450–650ms`, kurva `cubic-bezier(0.22, 1, 0.36, 1)`, dan pergeseran halus (`translateY(14px)` + `scale(0.988)`).
  - Kontainer ECharts dan peta Leaflet tetap bebas transisi agar pengukuran kanvas dan render *above-the-fold* selalu instan.
- **Aksesibilitas & Gerak:**
  - Cincin fokus kontras tinggi `:focus-visible { outline: 2px solid var(--li-blue-600); outline-offset: 2px; }`.
  - Target sentuh minimum `min-h-11` (`44×44 px`) pada seluruh tombol, tautan kontrol, tab, dan menu mobile.
  - `@media (prefers-reduced-motion: reduce)` menonaktifkan *smooth scroll*, seluruh animasi *scroll-reveal*, durasi animasi (`0.01ms`), dan transisi sehingga seluruh elemen langsung tampil tanpa gerak.
