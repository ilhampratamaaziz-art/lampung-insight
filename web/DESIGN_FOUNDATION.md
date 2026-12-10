# Fondasi Sistem Desain (`web/DESIGN_FOUNDATION.md`) — Lampung Insight

**Versi Disinkronkan:** Swiss Editorial Redesign (diselaraskan 100% terhadap [web/app/globals.css](app/globals.css), [web/app/layout.tsx](app/layout.tsx), dan [web/components/ui/ScrollReveal.tsx](components/ui/ScrollReveal.tsx))  
**Rujukan Arsitektur & Proyek:** Lihat [README.md](../README.md) dan [web/ARCHITECTURE.md](ARCHITECTURE.md) untuk kontrak data BPS, GeoJSON, Fisher–Jenks, URL state, dan gerbang validasi.

---

## 1. Arah Visual & Integrasi Tailwind CSS v4 (CSS-First)

Lampung Insight menerapkan bahasa visual **Swiss Editorial Data Design + Premium Minimalist Dashboard** di atas **Tailwind CSS v4 (`4.3.5`)** dengan `@tailwindcss/postcss` (`4.3.5`) tanpa `tailwind.config.js`:
- Permukaan *light-first* yang terang dan berwibawa (`#F7F9FC` kanvas abu-abu lembut editorial, `#FFFFFF` kartu bersih, `#F1F5F9` permukaan inset terstruktur, dan `#E6F1FF` sorotan biru/laut peta).
- Kontras merek *Deep Navy* (`#0B2D5B`), spektrum biru editorial (`#114386`, `#1976D2`, `#3B8EE6`), dan sentuhan lokal *Burnished Siger Gold* (`#D69A37` / `#F8C846`) untuk aksen arsitektural Siger & Tapis Lampung.
- Seluruh token warna, tipografi, radius, elevasi, dan kurva transisi didefinisikan di `:root` pada `web/app/globals.css` dan dipetakan via `@theme inline`.

---

## 2. Token Warna Aktual (`web/app/globals.css`)

### 2.1 Palet Merek & Aksen Indikator

| Variabel CSS (`:root`) | Utilitas Tailwind (`@theme inline`) | Hex Aktual | Peran & Catatan Kontras |
|---|---|---|---|
| `--li-navy-900` | `li-navy` | `#0B2D5B` | Warna merek utama, judul `H1–H3`, tombol primer, footer gelap |
| `--li-navy-800` | `li-navy-hover` | `#114386` | Status hover tombol primer & Primary Hover Navy |
| `--li-navy-700` | `li-navy-active` | `#1976D2` | Brand Blue — status active, garis bawah tautan aktif, dan aksen editorial |
| `--li-blue-600` | `li-blue` | `#1976D2` | Aksen Kemiskinan & cincin fokus `:focus-visible` |
| `--li-blue-500` | `li-blue-accent` | `#3B8EE6` | Aksen interaktif sekunder & sorotan grafik |
| `--li-blue-700` | `li-blue-text` | `#1158A6` | Teks tautan & label Kemiskinan aksesibel WCAG AAA |
| `--li-blue-100` | `li-blue-soft` | `#E6F1FF` | Latar sorotan aktif/navigasi Kemiskinan & tint hero |
| `--li-blue-on-dark` | `li-blue-on-dark` | `#7CB9F8` | Aksen indikator Kemiskinan di atas latar Navy gelap |
| `--li-green-600` | `li-green` | `#10B981` | Aksen grafis Pendidikan / RLS |
| `--li-green-700` | `li-green-text` | `#047857` | Teks label Pendidikan aksesibel (`≥ 5,4:1`) |
| `--li-green-100` | `li-green-soft` | `#ECFDF5` | Latar sorotan Pendidikan |
| `--li-green-on-dark` | `li-green-on-dark` | `#34D399` | Aksen indikator Pendidikan di atas latar Navy gelap |
| `--li-amber-500` | `li-amber` | `#FFC107` | Aksen grafis non-teks Kesehatan / UHH *(jangan dipakai untuk teks di atas putih)* |
| `--li-amber-700` | `li-amber-text` | `#8A5A0A` | Teks Kesehatan aksesibel WCAG 2.2 AA (`≥ 6,4:1`) |
| `--li-amber-800` | `li-amber-dark` | `#683D05` | Teks Kesehatan kontras tinggi |
| `--li-amber-100` | `li-amber-soft` | `#FFF8DB` | Latar sorotan Kesehatan |
| `--li-gold-accent` | `li-gold` | `#D69A37` | Aksen hangat budaya Siger & Tapis Lampung (Burnished Siger Gold) |
| `--li-gold-soft` | `li-gold-soft` | `#FDF8EC` | Latar halus aksen emas |
| `--li-gold-border` | `li-gold-border` | `#DFC07C` | Garis tepi halus aksen emas |
| `--li-gold-on-dark` | `li-gold-on-dark` | `#F8C846` | Teks/titik aksen Kesehatan & Siger di atas Navy gelap |

### 2.2 Permukaan, Teks, Batas & Status Semantik

| Variabel CSS (`:root`) | Utilitas Tailwind | Hex Aktual | Peran |
|---|---|---|---|
| `--li-bg-canvas` | `li-canvas` | `#F7F9FC` | Latar kanvas utama halaman (soft editorial gray-white) |
| `--li-bg-surface` | `li-surface` | `#FFFFFF` | Permukaan kartu, navbar, dialog, tabel |
| `--li-bg-surface-muted` | `li-surface-muted` | `#F1F5F9` | Header tabel, chip netral, permukaan inset terstruktur |
| `--li-bg-soft-blue` | `li-soft-blue` | `#E6F1FF` | Latar badge aktif & sorotan Kemiskinan |
| `--li-bg-map-sea` | `li-map-sea` | `#E6F1FF` | Latar perairan peta Leaflet tanpa *basemap* eksternal |
| `--li-text-heading` | `li-heading` | `#0B2D5B` | Teks judul |
| `--li-text-primary` | `li-text` | `#142744` | Teks isi utama |
| `--li-text-secondary` | `li-secondary` | `#4C6078` | Teks sekunder, subjudul, metadata (`≥ 5,8:1` di putih/`#F7F9FC`) |
| `--li-text-muted` | `li-muted` | `#5A6E85` | Teks keterangan minor, placeholder, kode BPS (`≥ 4,9:1` di putih) |
| `--li-icon-muted` | *(variabel CSS `:root`)* | `#8998A8` | Ikon dekoratif non-teks |
| `--li-text-inverse` | `li-inverse` | `#FFFFFF` | Teks di atas tombol & footer Navy gelap |
| `--li-text-inverse-muted` | `li-inverse-muted` | `#CBDDF2` | Teks sekunder kontras tinggi di atas latar Navy gelap (`#0B2D5B`) |
| `--li-border-default` | `li-border` | `#DCE3EE` | Garis tepi kartu, kontainer, dan kontrol |
| `--li-border-soft` | `li-border-soft` | `#E6ECF5` | Pembatas halus internal & pemisah baris |
| `--li-border-divider` | `li-divider` | `#DCE3EE` | Garis pemisah seksi & sekat halaman |
| `--li-border-strong` | `li-border-strong` | `#B8C7DC` | Garis tepi kontrol fokus & tombol sekunder |
| `--li-info-{bg,border,fg}` | `li-info-{bg,border,fg}` | `#E6F1FF` / `#B3D1F5` / `#0B2D5B` | Komponen `Alert` / `Badge` informasi |
| `--li-success-{bg,border,fg}` | `li-success-{bg,border,fg}` | `#ECFDF5` / `#6EE7B7` / `#047857` | Status tervalidasi / berhasil |
| `--li-warning-{bg,border,fg}` | `li-warning-{bg,border,fg}` | `#FFF9E2` / `#F5C736` / `#7A4E08` | Peringatan metodologi & penyangkalan Wilkerstat |
| `--li-error-{bg,border,fg}` | `li-error-{bg,border,fg}` | `#FEF2F2` / `#FCA5A5` / `#B91C1C` | `ErrorState`, `ChartErrorState`, `MapErrorState`, `app/error.tsx` |

---

## 3. Tipografi, Angka, Animasi Scroll & Aksesibilitas Global

- **Font Self-Hosted (`web/app/layout.tsx`):** Menggunakan `next/font/google` yang dibundel statis saat build (nol permintaan runtime ke CDN eksternal, patuh CSP `font-src 'self'`):
  - `--li-font-display`: `Fraunces` (`600`, `700`, normal & italic) — aksen penekanan editorial pada tajuk utama
  - `--li-font-heading`: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`) → `Segoe UI` → `Arial` → `sans-serif`
  - `--li-font-body`: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`) → `Segoe UI` → `Arial` → `sans-serif`
  - `--li-font-mono`: `JetBrains Mono` (`400`, `500`, `600`) → `ui-monospace` → `Cascadia Mono` → `Consolas` → `monospace`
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
