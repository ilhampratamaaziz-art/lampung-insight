# Dokumentasi Component Showcase & Eksklusi Produksi (`web/docs/COMPONENT_SHOWCASE.md`) — Wave 4B

**Rute Pengembangan:** `/ui-preview` (`web/app/ui-preview/page.dev.tsx` + `web/app/ui-preview/ShowcaseInteractiveDemo.tsx`)  
**Status Publikasi Produksi:** **DIKECUALIKAN 100% DARI `web/out/`**

---

## 1. Tujuan & Isi Showcase Internal

Rute `/ui-preview` disediakan semata-mata untuk inspeksi desain, uji responsivitas (`1440`, `1280`, `768`, `375px`), dan uji interaksi komponen selama pengembangan lokal (`npm.cmd run dev`).

Showcase menampilkan seluruh komponen Wave 4B secara terstruktur:
1. Token warna inti & varian aksesibel WCAG 2.2 AA (`10` kartu warna).
2. Skala tipografi lengkap (`Display`, `H1–H4`, `Body Large/Default/Small`, `Caption`, `.li-numeric`).
3. `Button` (5 varian, 3 ukuran, *disabled*, *loading*), `AppLink` (internal & eksternal), `Badge` (5 varian).
4. `Card` (4 varian) dan `KPICard` menggunakan **fixture uji netral berlabel eksplisit** (`"00,00 Satuan Uji"`, `isFixture={true}`) — **nol data BPS rekaan**.
5. `Tabs` (keyboard navigation), `Tooltip` (focus/hover/Escape), dan 5 `FormControls` (tanpa filter dataset).
6. `Alert` (4 varian), `DownloadControl` (fondasi visual nonaktif), `EmptyState`, `ErrorState`, `Skeleton`, dan `SourceAttribution` (termasuk penyangkalan Wilkerstat).
7. Kerangka global aktif: `SkipLink`, `SiteHeader` (desktop + mobile drawer), dan `SiteFooter`.

---

## 2. Mekanisme Eksklusi *Build-Time* dari Ekspor Produksi (`web/out/`)

Eksklusi tidak bergantung pada tautan tersembunyi atau `robots.txt`, melainkan memakai konfigurasi resmi **`pageExtensions`** pada `web/next.config.ts`:

```ts
const isDev = process.env.NODE_ENV !== "production";
pageExtensions: isDev ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"]
```

- **Saat `npm.cmd run dev` (`NODE_ENV=development`):** Next.js mengenali `app/ui-preview/page.dev.tsx` sehingga `/ui-preview/` aktif penuh untuk pengujian lokal.
- **Saat `npm.cmd run build` (`NODE_ENV=production`):** Next.js hanya mengenali ekstensi `tsx`/`ts` untuk berkas rute `page.<ext>`, sehingga `page.dev.tsx` diabaikan total sebagai rute (sementara `tsc --noEmit` dan `eslint .` tetap memeriksa kualitas kodenya!).
- **Hasil Verifikasi Aktual pada `web/out/`:**
  - `OUT preview paths: []` (`0` berkas/direktori `ui-preview` di `web/out/`).
  - `OUT preview text refs: []` (`0` referensi teks atau bundel komponen pratinjau di dalam `web/out/`).
