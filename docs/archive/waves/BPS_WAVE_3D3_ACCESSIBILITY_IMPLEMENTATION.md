# Rekayasa Aksesibilitas (*Accessibility Engineering — WCAG 2.2 AA*) — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md`  
**Fase:** Wave 3D.3 — Fase 11 (Accessibility Engineering)  
**Standar Target:** **WCAG 2.2 Level AA**  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_ACCESSIBILITY_SPECIFICATION.md`, `BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md`

---

## 1. Aturan Rekayasa Wajib (*Engineering Invariants*)

Dua prinsip keras yang diuji otomatis pada CI Wave 4G:
1. **Tidak ada informasi penting yang hanya tersedia melalui *mouse hover*** — seluruh nilai grafik, tooltip peta, dan detail wilayah dapat diakses lewat klik, fokus keyboard, dan tabel data pendamping.
2. **Setiap peta geografis wajib memiliki tabel data wilayah yang setara dan tersinkronisasi** (`Tabel 15 Wilayah` + `RegionCombobox`).

---

## 2. Spesifikasi Implementasi 13 Dimensi Aksesibilitas

| No. | Dimensi Rekayasa | Spesifikasi Implementasi Teknis Wave 4 |
|---:|---|---|
| 1 | **Semantic HTML** | `<header>`, `<nav aria-label="Navigasi utama">`, `<nav aria-label="Breadcrumb">`, `<main id="konten-utama">`, `<section aria-labelledby="...">`, `<aside>`, `<footer>`. Tepat `1` `<h1>` per rute; `<h2>` → `<h3>` tanpa melompati tingkat. Elemen klikable selalu `<button type="button">` atau `<a href="...">` (dilarang `<div onClick>`). |
| 2 | **Keyboard Navigation** | Seluruh kontrol dapat dijangkau melalui `Tab`/`Shift+Tab`, diaktifkan `Enter`/`Space`, tab via `ArrowLeft`/`ArrowRight`, combobox via `ArrowUp`/`ArrowDown`, dan tutup/reset via `Escape`. Dilarang `tabindex > 0`. |
| 3 | **Skip Links** | Elemen pertama dalam `<body>`: `<a href="#konten-utama" className="sr-only focus:not-sr-only ...">Lewati ke konten utama</a>` yang memindahkan fokus langsung ke `<main id="konten-utama" tabIndex={-1}>`. |
| 4 | **Focus Management** | Gaya global `:focus-visible { outline: 2px solid var(--li-blue-600); outline-offset: 2px; }`; `scroll-margin-top: 84px` mencegah elemen fokus tertutup *sticky header*; saat *drawer*/dialog ditutup, fokus dikembalikan secara terprogram (`triggerRef.current?.focus()`). |
| 5 | **Screen Reader Labels** | Setiap input filter memiliki `<label htmlFor="...">` eksplisit; tombol ikon (`+`, `−`, `×`) memakai `aria-label` Bahasa Indonesia; ikon hiasan diberi `aria-hidden="true"`; elemen aktif menandai `aria-current="page"`, `aria-pressed`, atau `aria-selected`. |
| 6 | **Accessible Tables** | Seluruh tabel (`RegionalDataTable`, `PaginatedFullTable`, `Tabel 15 Wilayah`, `CrosswalkTable`) wajib memakai `<caption>`, `<thead>`, `<th scope="col" aria-sort="ascending|descending|none">`, dan `<th scope="row">` pada nama kabupaten/kota. |
| 7 | **Chart Alternatives** | Setiap `ChartContainer` ECharts: (a) mengaktifkan `AriaComponent` bawaan ECharts (`aria: { enabled: true, decal: { show: false } }`), (b) membungkus kanvas dalam `<figure>` + `<figcaption>` deskriptif, dan (c) menyediakan tombol `ChartTableToggle` (`aria-expanded`) untuk menampilkan tabel HTML lengkap dari seri grafik tersebut. |
| 8 | **Map Alternatives** | Halaman `/peta-interaktif` dan peta tertanam selalu menyertakan `RegionCombobox` (15 wilayah), tombol kelas legenda `K1–K5` ramah keyboard, serta `Tabel 15 Wilayah` yang menekan `Enter` pada baris langsung memilih wilayah terkait dan memperbarui `RegionDetailPanel` dengan `aria-live="polite"`. |
| 9 | **Color Contrast** | Token warna dikunci pada rasio `≥ 4,5:1` (teks normal) dan `≥ 3,0:1` (teks besar & elemen UI). Secara khusus, teks aksen Kesehatan wajib menggunakan `--li-amber-700` (`#8A5A0A`, `5,9:1`) atau `--li-amber-800` (`#683D05`, `8,8:1`) — dilarang memakai `#D99A35` sebagai warna teks di atas putih. |
| 10 | **Touch Targets `≥ 44×44 px`** | Kelas utilitas `min-h-[44px] min-w-[44px]` wajib pada seluruh tombol, kontrol zoom peta, tombol menu mobile, pil pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`), dan tombol paginasi, dengan jarak minimal `8px` antar target. |
| 11 | **Reduced Motion** | Hook `useReducedMotion()` membaca `window.matchMedia('(prefers-reduced-motion: reduce)')` dan meneruskan `animation: false` ke ECharts serta menonaktifkan animasi *skeleton* dan *smooth scroll* via `@media (prefers-reduced-motion: reduce)` di `globals.css`. |
| 12 | **Accessible Dialogs & Drawers** | `MobileMenuDrawer` dan `Dialog` menerapkan `role="dialog" aria-modal="true" aria-labelledby="..."`, *focus trap* keyboard penuh selama terbuka, penguncian scroll latar belakang, penutupan via `Escape`/klik backdrop, dan pengembalian fokus ke pemicu. |
| 13 | **Error & Status Announcements** | Pesan galat kritis memakai `role="alert"` (`aria-live="assertive"`), sedangkan pembaruan pilihan wilayah peta, hasil filter tabel, salin sitasi, dan pemicu unduhan memakai wilayah pengumuman `aria-live="polite" aria-atomic="true"`. |
