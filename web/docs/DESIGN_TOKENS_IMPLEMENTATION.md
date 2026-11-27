# Implementasi Token Sistem Desain (`web/docs/DESIGN_TOKENS_IMPLEMENTATION.md`) — Wave 4B

**Lokasi Implementasi:** `web/app/globals.css` & `web/app/layout.tsx`  
**Framework CSS:** Tailwind CSS v4 (`4.3.5`) melalui `@tailwindcss/postcss` (`4.3.5`) tanpa berkas `tailwind.config.js` gaya v3.

---

## 1. Token Warna Inti, Aksesibel & Semantik

Seluruh token didefinisikan pada `:root` di `web/app/globals.css` dan dipetakan langsung ke utilitas Tailwind v4 lewat blok `@theme inline`:

| Kelompok | Variabel CSS (`:root`) | Nilai Hex | Utilitas Tailwind v4 | Catatan Kontras & Penggunaan |
|---|---|---|---|---|
| **Merek & Indikator** | `--li-navy-900`, `--li-navy-800`, `--li-navy-700` | `#102B46`, `#1A3E63`, `#254F7A` | `bg-li-navy`, `hover:bg-li-navy-hover` | Primer merek, heading, tombol utama (`14,6:1` di `#FFFFFF`) |
| **Kemiskinan (Biru)** | `--li-blue-600`, `--li-blue-700`, `--li-blue-100` | `#2875B8`, `#1E5D94`, `#EBF4FB` | `border-li-blue`, `text-li-blue-text`, `bg-li-blue-soft` | Tautan & teks aksen memakai `#1E5D94` (`6,8:1`) |
| **Pendidikan (Hijau)** | `--li-green-600`, `--li-green-700`, `--li-green-100` | `#16865A`, `#0F6B47`, `#E8F6F0` | `border-li-green`, `text-li-green-text`, `bg-li-green-soft` | Teks aksen memakai `#0F6B47` (`6,5:1`) |
| **Kesehatan (Amber)** | `--li-amber-500`, `--li-amber-700`, `--li-amber-800`, `--li-amber-100` | `#D99A35`, `#8A5A0A`, `#683D05`, `#FDF6E7` | `border-li-amber`, `text-li-amber-text`, `text-li-amber-dark` | `#D99A35` hanya untuk aksen grafis non-teks; seluruh teks Kesehatan wajib `#8A5A0A` (`5,9:1`) / `#683D05` (`8,8:1`) |
| **Permukaan & Netral** | `--li-bg-canvas`, `--li-bg-surface`, `--li-bg-surface-muted`, `--li-bg-map-sea`, `--li-border-default`, `--li-border-strong` | `#F4F7FA`, `#FFFFFF`, `#EDF2F7`, `#EAF2F8`, `#D7E0E8`, `#94A6B8` | `bg-li-canvas`, `bg-li-surface`, `bg-li-surface-muted`, `border-li-border` | Latar tenang bergaya *Editorial Civic Intelligence* |
| **Teks** | `--li-text-heading`, `--li-text-primary`, `--li-text-secondary`, `--li-text-muted`, `--li-text-inverse` | `#102B46`, `#263746`, `#526575`, `#5C7080`, `#FFFFFF` | `text-li-heading`, `text-li-text`, `text-li-secondary`, `text-li-muted` | Kontras teks utama `12,1:1`, sekunder `6,0:1` |
| **Semantik UI** | `--li-{info,success,warning,error}-{bg,border,fg}` | Lihat `web/app/globals.css` | `bg-li-warning-bg`, `text-li-error-fg`, dll. | Hanya untuk umpan balik UI (`Alert`, `Badge`, `ErrorState`), bukan pewarnaan peta |

---

## 2. Tipografi *Self-Hosted* & Skala Huruf

- **Pemuatan Font (`web/app/layout.tsx`):** Memanfaatkan `next/font/google` resmi untuk **Plus Jakarta Sans** (`600`, `700`) dan **Inter** (`400`, `500`, `600`, `700`), keduanya berlisensi terbuka resmi **SIL Open Font License (OFL)**. Saat `next build`, Next.js mengunduh dan menyertakan **`11` berkas WOFF2 lokal** di `web/out/_next/static/media/` (*self-hosted*, **nol permintaan font pihak ketiga saat runtime**) dengan *fallback* aman **`Segoe UI`, `Arial`, `sans-serif`**.
- **Kelas Utilitas Skala Tipografi (`web/app/globals.css`):** `.li-display` (`28→40px`), `.li-h1` (`24→32px`), `.li-h2` (`20→24px`), `.li-h3` (`18px`), `.li-h4` (`16px`), `.li-body-lg` (`17px`), `.li-body` (`15px`), `.li-body-sm` (`14px`), `.li-caption` (`12px`), `.li-label` (`14px Medium`), dan `.li-numeric` (`28→36px Bold tabular-nums`).

---

## 3. Token Spasi, Kontainer, Radius, Bayangan & Gerak

- **Kontainer:** `--li-container-editorial: 80rem (1280px)`, `--li-container-wide: 90rem (1440px)`, `--li-container-prose: 46.25rem (740px)`, tinggi header `--li-header-height: 4rem (64px)`.
- **Radius & Bayangan:** Radius terkendali `4px` / `8px` / `12px` (tanpa sudut terlalu membulat pada kartu); bayangan tipis berbasis `rgba(16, 43, 70, ...)` (`shadow-li-1` s.d. `shadow-li-3`).
- **Gerak & Transisi:** Durasi halus `120–150ms` dan blok `@media (prefers-reduced-motion: reduce)` yang mematikan animasi serta *smooth scroll* bagi pengguna sensitif gerak.
