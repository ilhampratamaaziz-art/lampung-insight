# Dokumentasi Header dan Navigasi (`web/docs/HEADER_AND_NAVIGATION.md`) — Wave 4B

**Berkas Sumber:** `web/components/layout/SiteHeader.tsx` & `web/config/site.config.ts`  
**Tipe Render:** `'use client'` (diperlukan untuk deteksi rute aktif `usePathname()` dan kontrol buka/tutup laci navigasi seluler).

---

## 1. Identitas Merek & Perilaku *Sticky*

- **Wordmark Tipografi Bersih:** Menampilkan **Lampung Insight** (`Plus Jakarta Sans Bold 18px #102B46`) dengan subjudul *Independent Regional Data Visualization Platform* (tampil pada `≥ 640px`). Tidak menggunakan logo pemerintah atau simbol BPS.
- **Perilaku *Sticky*:** Sesuai `BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md`, header bersifat *sticky top* dengan tinggi ringkas `64px` (`h-16`), latar `#FFFFFF`, batas bawah `1px solid #D7E0E8`, dan bayangan tipis `shadow-li-1` (dapat dinonaktifkan via prop `sticky={false}` bila diperlukan pengujian).

---

## 2. Kontrak 7 Destinasi Navigasi (Wave 4B vs Wave 4D–4F)

Seluruh `7` rute arsitektur informasi resmi terdaftar terpusat pada `SITE_NAVIGATION` di `web/config/site.config.ts`:
1. `Beranda` — `/` (`status: "ready"`)
2. `Kemiskinan` — `/kemiskinan` (`status: "planned"` — Wave 4D)
3. `Pendidikan` — `/pendidikan` (`status: "planned"` — Wave 4D)
4. `Kesehatan` — `/kesehatan` (`status: "planned"` — Wave 4D)
5. `Peta Interaktif` — `/peta-interaktif` (`status: "planned"` — Wave 4F)
6. `Analisis Data` — `/analisis-data` (`status: "planned"` — Wave 4E)
7. `Metodologi` — `/metodologi` (`status: "planned"` — Wave 4D)

**Perlindungan Anti-Tautan Rusak pada Wave 4B:**
- Destinasi berstatus `"ready"` dirender sebagai `next/link` aktif dengan indikator halaman aktif otomatis (`aria-current="page"`, latar `#EBF4FB`, garis bawah `3px #2875B8`).
- Destinasi berstatus `"planned"` ditampilkan transparan dengan `aria-disabled="true"` dan atribut `data-target-href` sehingga pengguna tidak pernah diarahkan ke halaman `404` yang menyesatkan. Ketika halaman resmi dibuat pada Wave 4D–4F, pengembang cukup mengubah `status` ke `"ready"` pada `site.config.ts`.

---

## 3. Navigasi Seluler & Tablet (`< 1024px`)

- **Tombol Pemicu:** `min-h-[44px] min-w-[44px]`, menampilkan ikon garis bersih + label `"Menu"`, atribut `aria-expanded` dan `aria-controls`.
- **Laci Navigasi (*Drawer*):** `role="dialog" aria-modal="true"`, mengunci scroll latar saat terbuka, memindahkan fokus ke tombol tutup (`×`), mendukung tombol **`Escape`** untuk menutup, mengembalikan fokus otomatis ke tombol `Menu` saat ditutup, menutup otomatis saat tautan diklik, dan mempertahankan target sentuh `min-h-[48px]` tanpa *horizontal overflow*.
