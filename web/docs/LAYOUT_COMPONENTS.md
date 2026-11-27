# Dokumentasi Komponen Tata Letak Bersama (`web/docs/LAYOUT_COMPONENTS.md`) — Wave 4B

**Direktori:** `web/components/layout/` (diekspor melalui `web/components/layout/index.ts`)  
**Tipe Render:** Seluruh komponen tata letak inti di bawah ini adalah **Server Components (RSC)** tanpa overhead JavaScript klien (kecuali `SiteHeader` yang memerlukan state menu seluler & `usePathname()`).

---

## 1. Inventaris Komponen Tata Letak

| Komponen | Berkas | Props Utama | Tanggung Jawab & Perilaku Responsif |
|---|---|---|---|
| **`Container`** | `Container.tsx` | `width?: "editorial" \| "wide" \| "prose"`, `as?: ElementType`, `className?` | Memusatkan konten dengan batas lebar konsisten (`1280px` / `1440px` / `740px`) dan padding horizontal responsif (`16px` mobile → `24px` tablet → `32px` desktop). |
| **`Section`** | `Section.tsx` | `id?`, `title?`, `description?`, `spacing?: "sm" \| "md" \| "lg"` | Mengelompokkan seksi konten dengan jarak vertikal seragam (`py-5/7/9` s.d. `py-16`) serta otomatis menautkan `aria-labelledby` saat `id` dan `title` diberikan. |
| **`PageHeader`** | `PageHeader.tsx` | `title`, `description?`, `breadcrumb?`, `contextLabel?`, `accent?`, `actions?` | Menyediakan kepala halaman bergaya editorial dengan bilah aksen kiri `4px` (`navy`/`poverty`/`education`/`health`), `H1` tunggal, opsional `Breadcrumb`, dan slot aksi responsif. |
| **`Stack`** | `Stack.tsx` | `direction?: "vertical" \| "horizontal"`, `gap?: "xs".."xl"`, `align?`, `wrap?` | Utilitas penyusunan fleksibel satu dimensi berbasis skala spasi baku. |
| **`Grid`** | `Stack.tsx` | `cols?: 1 \| 2 \| 3 \| 4`, `gap?: "sm" \| "md" \| "lg"` | Pola grid responsif konsisten (`1` kol mobile → `2` kol tablet → `3`/`4` kol desktop). |
| **`Divider`** | `Divider.tsx` | `label?`, `className?` | Garis pemisah horizontal semantik (`<hr>` atau `role="separator"` berlabel) warna `#D7E0E8`. |
| **`SkipLink`** | `SkipLink.tsx` | `targetId?`, `label?` | Tautan pintas keyboard pertama di `<body>` untuk langsung melompat ke `<main id="konten-utama">`. |
