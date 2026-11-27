# Dokumentasi Implementasi Aksesibilitas (`web/docs/ACCESSIBILITY_IMPLEMENTATION.md`) — Wave 4B

**Standar Target:** **WCAG 2.2 Level AA**  
**Cakupan Wave 4B:** Kerangka global (`layout.tsx`, `SkipLink`, `SiteHeader`, `SiteFooter`) dan seluruh `15` komponen UI inti (`web/components/ui/`).

---

## Implementasi Kontrol Aksesibilitas Aktual

1. **Bahasa & Landmark Semantik:** `<html lang="id">`, `<header>`, `<nav aria-label="Navigasi utama">`, `<nav aria-label="Breadcrumb">`, `<main id="konten-utama" tabIndex={-1}>`, `<aside>`, dan `<footer>`.
2. **Skip Link:** `SkipLink` sebagai elemen interaktif pertama dalam `<body>`, tersembunyi visual (`sr-only`) dan langsung tampil jelas kontras tinggi saat menerima fokus `Tab`.
3. **Indikator Fokus Global:** `:focus-visible { outline: 2px solid #2875B8; outline-offset: 2px; }` dan `scroll-margin-top: 84px` pada elemen ber-ID agar fokus tidak tertutup *sticky header*.
4. **Navigasi Keyboard & Manajemen Fokus:**
   - `SiteHeader` (Mobile Drawer): `role="dialog" aria-modal="true"`, memindahkan fokus otomatis ke tombol tutup saat dibuka, menutup dengan tombol `Escape`, dan mengembalikan fokus ke tombol `Menu` saat ditutup.
   - `Tabs`: menerapkan pola *roving tabindex* (`0` pada tab aktif, `-1` pada tab non-aktif) serta navigasi `ArrowLeft`, `ArrowRight`, `Home`, dan `End`.
   - `Tooltip`: terpicu oleh `onFocus` dan `onMouseEnter`, terhubung via `aria-describedby`, dan dapat ditutup dengan `Escape`.
5. **Formulir Aksesibel:** Seluruh kontrol pada `FormControls.tsx` memakai ID unik `useId()`, `<label htmlFor>`, `<fieldset>`/`<legend>` untuk `RadioGroupField`, `aria-invalid`, dan `aria-describedby` untuk teks bantuan/galat.
6. **Kontras Warna & Non-Color Cues:** Seluruh teks Kesehatan memakai Dark Amber `#8A5A0A` (`5,9:1`) / `#683D05` (`8,8:1`) — tidak pernah `#D99A35` di atas putih; `Badge`, `Alert`, dan `KPICard` selalu menyertakan label teks deskriptif selain warna.
7. **Target Sentuh & Pengurangan Gerak:** Tombol, tab, kontrol form, tautan menu seluler (`48px`), dan tombol `Menu` memenuhi minimal **`44 × 44 px`**; `@media (prefers-reduced-motion: reduce)` menonaktifkan seluruh transisi/animasi dan *smooth scroll*.
