# Rencana Implementasi Sistem Desain — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md`  
**Fase:** Wave 3D.3 — Fase 7 (Design System Implementation Plan)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`, `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md`  
**Batasan Ruang Lingkup:** Dokumen spesifikasi teknis implementasi sistem desain untuk Wave 4A–4B. Tidak ada komponen React atau konfigurasi Tailwind yang dibuat pada fase ini.

---

## 1. Strategi Token CSS dan Konfigurasi Tema Tailwind

Sistem desain Wave 3D.2 diterapkan dengan pola **Single Token Source**:
1. **`web/app/globals.css`:** Mendefinisikan seluruh variabel CSS pada `:root` (`--li-*`), aturan dasar fokus (`:focus-visible`), aturan `scroll-margin-top: 84px`, `font-variant-numeric: tabular-nums` pada kelas `.tabular-nums`, dan blok `@media (prefers-reduced-motion: reduce)`.
2. **`web/tailwind.config.ts` (atau blok `@theme` jika Tailwind v4 dipilih di Wave 4A):** Memetakan langsung kelas utilitas Tailwind ke variabel `--li-*` agar perubahan token cukup dilakukan di satu titik.

### Tabel Pemetaan Token Utama

| Kategori Token | Variabel CSS (`:root`) | Nama Utilitas Tailwind (Usulan) | Nilai Terkunci (Wave 3A / 3D.2) |
|---|---|---|---|
| **Warna Merek & Indikator** | `--li-navy-900`, `--li-navy-800`, `--li-blue-600`, `--li-blue-700`, `--li-green-600`, `--li-green-700`, `--li-amber-500`, `--li-amber-700`, `--li-amber-800` | `bg-li-navy`, `text-li-blue-text`, `border-li-green`, `text-li-amber-text` | `#102B46`, `#1A3E63`, `#2875B8`, `#1E5D94`, `#16865A`, `#0F6B47`, `#D99A35` *(grafis saja)*, `#8A5A0A` *(teks AA)*, `#683D05` |
| **Permukaan & Netral** | `--li-bg-canvas`, `--li-bg-surface`, `--li-bg-subtle`, `--li-bg-map-sea`, `--li-text-primary`, `--li-text-secondary`, `--li-border-default`, `--li-border-strong` | `bg-li-canvas`, `bg-li-surface`, `bg-li-map-sea`, `text-li-primary`, `text-li-secondary`, `border-li-default` | `#F4F7FA`, `#FFFFFF`, `#EDF2F7`, `#EAF2F8`, `#263746`, `#526575`, `#D7E0E8`, `#94A6B8` |
| **Warna Semantik** | `--li-info-{bg,border,fg}`, `--li-success-*`, `--li-warning-*`, `--li-error-*` | `bg-li-warning-bg`, `text-li-error-fg`, dll. | Sesuai §1.4 `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md` |
| **Tipografi** | `--li-font-heading` (`next/font` Plus Jakarta Sans), `--li-font-body` (`next/font` Inter), `--li-font-mono` | `font-heading`, `font-sans`, `font-mono` | *Fallback* resmi: `'Segoe UI', Arial, sans-serif` |
| **Spasi & Layout** | Skala `4px` bawaan Tailwind (`1=4px`, `4=16px`, `6=24px`, `12=48px`, `16=64px`) | `max-w-editorial` (`1280px`), `max-w-map` (`1440px`), `max-w-prose-doc` (`740px`) | Konsisten Wave 3D.2 |
| **Radius & Bayangan** | `--li-radius-{sm,md,lg,pill}`, `--li-shadow-{1,2,3}` | `rounded-li-sm/md/lg`, `shadow-li-1/2/3` | `4px`, `8px`, `12px`, `9999px`; bayangan tipis berbasis `rgba(16,43,70,...)` |
| **Breakpoints** | Standar Tailwind selaras Wave 3D.1 | `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1440px` | Diuji pada `1440`, `1280`, `768`, `375px` |

---

## 2. Pemetaan 22 Komponen Disetujui & Batas Server vs Client (*RSC Boundary*)

Setiap komponen diklasifikasikan secara tegas apakah dapat dirender sebagai **Server Component (RSC — nol JS klien)** atau membutuhkan **`'use client'`** karena *state*/event/DOM browser:

| No. | Modul Komponen | Lokasi Usulan | Tipe Render | Varian & 8 Status Interaksi |
|---:|---|---|---|---|
| 1 | `Header` + `PrimaryNav` | `components/layout/Header.tsx` | **Hybrid** (Shell Server + `NavLinks` Client kecil untuk `usePathname()`) | Tinggi `64px` *sticky*, status aktif `aria-current="page"` |
| 2 | `MobileMenuDrawer` | `components/layout/MobileMenuDrawer.tsx` | **`'use client'`** | Open/Close, *focus trap*, `Escape`, target sentuh `48px` |
| 3 | `Footer` | `components/layout/Footer.tsx` | **Server Component (RSC)** | 3 kol → 1 kol, teks wajib Gate 1 #1, nol pelacakan v1 |
| 4 | `Breadcrumb` | `components/layout/Breadcrumb.tsx` | **Server Component (RSC)** | Default, Hover, Focus, item akhir `aria-current="page"` |
| 5 | `Button` & `LinkButton` | `components/ui/Button.tsx` | **Server-compatible** *(Client hanya bila memakai `onClick`)* | 4 varian (`primary`, `secondary`, `outline`, `ghost`), 8 status lengkap, min `44px` |
| 6 | `Card` | `components/ui/Card.tsx` | **Server Component (RSC)** | Varian `static`, `interactive`, `accented` (bilah kiri `4px`) |
| 7 | `KPICard` | `components/data/KPICard.tsx` | **Server Component (RSC)** | Aksen warna indikator, angka `36px tabular-nums`, label wajib *"Rata-rata sederhana 15 kab./kota"* |
| 8 | `ChartContainer` | `components/charts/ChartContainer.tsx` | **`'use client'`** | Header judul/satuan, *slot* filter, `EChartsBase`, `ErrorBoundary`, `ChartTableToggle`, `SourceAttribution` |
| 9 | `ChartTooltip` | `lib/charts/tooltip-formatter.ts` | **`'use client'`** | Fungsi builder DOM aman (anti-XSS) untuk tooltip ECharts & Leaflet, `tabular-nums`, *auto-flip* |
| 10 | `DataTable` (`RegionalDataTable` / `PaginatedFullTable`) | `components/data/RegionalDataTable.tsx` | **`'use client'`** *(sort/filter/paginasi)* + versi statis RSC opsional | Sort 3 status (`aria-sort`), *sticky first column*, `EmptyState`, paginasi `15/30/45/225` |
| 11 | `FilterControls` (`Tabs`, `Dropdown`, `RegionCombobox`) | `components/ui/Combobox.tsx`, `Tabs.tsx` | **`'use client'`** | Default, Focus, Typing, Disabled (`2021–2024` peta), Empty, Chip Remove |
| 12 | `MapContainer` (`LeafletMapCanvas`) | `components/maps/LeafletMapCanvas.tsx` | **`'use client'` (`ssr: false`)** | Loading Skeleton, Hover, Selected, Zoom/Reset, 5 status galat/kosong |
| 13 | `MapLegend` (`FisherJenksLegend`) | `components/maps/FisherJenksLegend.tsx` | **`'use client'`** *(klik filter kelas)* / RSC di pratinjau | 5 pil eksak Wave 3C.3 (`K1–K5`), teks kontras tinggi |
| 14 | `RegionDetailPanel` | `components/maps/RegionDetailPanel.tsx` | **`'use client'`** | Status *No Region Selected* vs profil 3 indikator 2025 + sparkline + `aria-live` |
| 15 | `DownloadControl` *(Must Have Gate 1 #2)* | `components/data/DownloadControl.tsx` | **`'use client'`** *(umpan balik unduhan)* | Daftar berkas terproses (`CSV`, `GeoJSON 2025`, `Metadata`), ukuran berkas, pengingat atribusi |
| 16 | `SourceAttribution` | `components/data/SourceAttribution.tsx` | **Server Component (RSC)** | Kaki standar BPS + tautan eksternal aman + opsional *Wilkerstat disclaimer* |
| 17 | `MethodologyNote` (`AlertMessage`) | `components/ui/AlertMessage.tsx` | **Server Component (RSC)** | 4 varian (`info`, `success`, `warning`, `error`), batas kiri `4px`, `role="alert"` pada error |
| 18 | `LoadingSkeleton` | `components/ui/LoadingSkeleton.tsx` | **Server-compatible** | Varian `kpi`, `chart`, `map`, `table` bertinggi tetap (`CLS ≤ 0,10`), *reduced-motion aware* |
| 19 | `EmptyState` | `components/ui/EmptyState.tsx` | **Server-compatible** | Batas putus-putus, pesan Bahasa Indonesia, tombol pemulihan |
| 20 | `ErrorState` & `ErrorBoundary` | `components/ui/ErrorBoundary.tsx` | **`'use client'`** | Menangkap galat komponen visualisasi secara terisolasi + tombol *"Coba Lagi"* |
| 21 | `Pagination` | `components/ui/Pagination.tsx` | **`'use client'`** | Pilihan `15`/`30`/`45`/`225` baris, tombol Prev/Next `44×44px` |
| 22 | `Dialog` / `Drawer` & `CitationCopyBlock` | `components/ui/Drawer.tsx`, `CitationCopyBlock.tsx` | **`'use client'`** | *Focus trap*, `Escape`, salin papan klip + umpan balik `aria-live="polite"` |

---

## 3. Aturan Konsistensi Varian & Implementasi di Wave 4A

- Gunakan pola fungsi utilitas gabungan kelas ringan (`clsx` / helper `cn` sederhana) tanpa memasang *component library* berat (`MUI`, `Ant Design`, `Chakra UI`) yang merusak anggaran bundel dan token Wave 3A.
- Seluruh 8 status interaksi (`Default`, `Hover`, `Focus`, `Active`, `Disabled`, `Loading`, `Error`, `Success`) diuji secara visual dan otomatis pada komponen primitif di Wave 4B sebelum halaman data dirakit.
