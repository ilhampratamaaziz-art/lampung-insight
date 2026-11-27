# Spesifikasi Gaya Global (`web/docs/GLOBAL_STYLES_SPECIFICATION.md`) — Wave 4B

**Berkas Sumber:** `web/app/globals.css`  
**Integrasi:** Diimpor tunggal pada `web/app/layout.tsx` melalui alias `@/app/globals.css`.

---

## 1. Struktur Lapisan CSS (`@layer base` & Utilitas Aman)

`web/app/globals.css` disusun dengan prinsip **non-invasif** agar tidak merusak gaya internal pustaka pihak ketiga yang akan dipasang pada gelombang berikutnya (khususnya **Apache ECharts** di Wave 4E dan **Leaflet** di Wave 4F):

1. **Import Tailwind CSS v4:** `@import "tailwindcss";` pada baris pertama.
2. **Deklarasi Token (`:root` + `@theme inline`):** Menyediakan seluruh token warna, tipografi, kontainer, radius, dan bayangan.
3. **Aturan Dasar Terkontrol (`@layer base`):**
   - `box-sizing: border-box` konsisten.
   - `html` & `body`: latar `#F4F7FA`, teks `#263746`, `font-size: 15px`, `line-height: 1.6`, `scroll-behavior: smooth`, `-webkit-font-smoothing: antialiased`.
   - Heading default (`h1–h3` memakai `Plus Jakarta Sans`; `h4–h6` memakai `Inter`; seluruhnya `#102B46`).
   - Tautan (`a`): mewarisi warna konteks dengan `text-underline-offset: 3px`.
   - `::selection`: latar `#EBF4FB` dan teks `#102B46` kontras tinggi.
   - `:focus-visible`: cincin fokus global `2px solid #2875B8` dengan `outline-offset: 2px`.
   - `[id]`: `scroll-margin-top: 5.25rem` (`84px`) agar target jangkar tidak tertutup *sticky header* `64px`.
4. **Larangan Selektor Global Berisiko:** Secara sadar **tidak** mendefinisikan ulang selektor global `svg`, `canvas`, `table`, `td`, `th`, atau `img` yang dapat mengganggu rendering kanvas ECharts atau kontrol poligon/tile Leaflet di masa depan.
5. **Pengurangan Gerak:** `@media (prefers-reduced-motion: reduce)` menonaktifkan `scroll-behavior: smooth`, durasi animasi (`0.01ms`), dan durasi transisi.
6. **Kompatibilitas Ekspor Statis:** Terverifikasi dikompilasi menjadi satu berkas CSS statis bersih di `web/out/_next/static/chunks/*.css` saat `next build`.
