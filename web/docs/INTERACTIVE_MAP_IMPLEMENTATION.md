# Dokumentasi Operasional Peta Interaktif (`/peta-interaktif/`) — Wave 4F

**Dokumen:** `web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md`  
**Rute:** `/peta-interaktif/` (`web/app/peta-interaktif/page.tsx`)  
**Mesin Peta:** `leaflet@1.9.4` + `@types/leaflet@1.9.23` (dimuat *client-only* via `next/dynamic(..., { ssr: false })`)

---

## 1. Arsitektur Komponen & Alur Data

```text
Server Component (build-time SSG)
  web/app/peta-interaktif/page.tsx
    └─ buildInteractiveMap2025Data() [web/lib/maps/map-data.ts]
         └─ Wave 4C DAL (@/lib/data) -> 15 wilayah × 3 indikator 2025 + seri 2021–2025 + peringkat + kelas Fisher–Jenks

Client Interactive Boundary
  web/components/maps/InteractiveMapExplorer.tsx
    ├─ Kontrol Indikator (Kemiskinan / RLS / UHH) & Tahun Terkunci 2025 (2021–2024 nonaktif + pemberitahuan)
    ├─ Combobox 15 Wilayah + Tombol Cepat Wilayah Kecil (Metro, Bandar Lampung, Pringsewu)
    ├─ FisherJenksLegend.tsx (5 kelas K1–K5 interaktif + GVF + reset filter)
    ├─ dynamic(() => import("./LeafletMapCanvas"), { ssr: false })
    │    └─ loadLampungGeoJson2025() [web/lib/maps/geojson-loader.ts]
    │         └─ single fetch + memory cache -> /geojson/lampung_indicators_2025.geojson
    ├─ RegionDetailPanel.tsx (Ringkasan 2025 / Profil 3 Indikator + Sparkline SVG 2021–2025 + Fokus/Reset)
    └─ Tab Tabel 15 Wilayah (sinkronisasi 3-arah penuh + fallback aksesibel)
```

---

## 2. Invarian Teknis & Kepatuhan Tata Kelola

1. **Zero External Basemap Tiles:** Kanvas memakai `L.svg({ padding: 0.5 })` di atas latar laut editorial `#EAF2F8` + kisi gratikul tipis (`globals.css`, `.li-leaflet-map.leaflet-container` dengan `isolation: isolate; z-index: 0`). Tidak ada `L.tileLayer()` eksternal (`0` permintaan luar).
2. **Isolasi Bundle:** Leaflet hanya diunduh saat pengguna mengunjungi `/peta-interaktif/` (`0 KB` pada `/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/analisis-data/`, dan `/metodologi/`).
3. **Geometri Lossless & Efisiensi Transfer:** Mengonsumsi langsung berkas Wave 4C `web/public/geojson/lampung_indicators_2025.geojson` (`1,692,979 B` mentah; **`179,1 KB` pada Brotli-11** Cloudflare Pages — sudah memenuhi anggaran `≤ 200 KB` tanpa simplifikasi, `0%` distorsi luas, `1` kali *fetch* awal, `0` *re-fetch* saat ganti indikator).
4. **Klasifikasi Fisher–Jenks 5 Kelas Persis Wave 3C.3 (`web/lib/maps/map-config.ts`):**
   - Kemiskinan (`GVF 0,9815`): `#E3EFF8`, `#ABD0EB`, `#5FA2D3`, `#2875B8`, `#0F385E`
   - Pendidikan — RLS (`GVF 0,9932`): `#E2F3EC`, `#A6DBC5`, `#52B38C`, `#16865A`, `#0A472F`
   - Kesehatan — UHH (`GVF 0,9753`): `#FBF0D9`, `#F1CF8A`, `#DA9F39`, `#AC6D11`, `#683D05`
5. **Keamanan & Aksesibilitas:**
   - Tooltip dibangun melalui DOM API (`document.createElement` + `textContent`) tanpa interpolasi HTML mentah.
   - Tombol `+`, `−`, `100%`, pil wilayah kecil, dan kontrol panel memenuhi target sentuh `≥ 44×44 px`.
   - Pintasan `Escape` menghapus seleksi wilayah; `prefers-reduced-motion` menonaktifkan animasi zoom; *fallback* penuh ke `MapErrorState` + Tabel 15 Wilayah bila GeoJSON gagal diunduh.
   - Penyangkalan wajib BPS Wilkerstat 2025 Periode 1 tampil permanen.

---

## 3. Pemeliharaan & Pemecahan Masalah Cepat

- **Jika batas geografis atau nilai 2025 berubah:** Perbarui lewat SOP 5 langkah (`OPERATIONS_AND_BPS_UPDATE_SOP.md`), lalu pastikan `classifyIndicatorValue2025()` dan ambang `MAP_INDICATOR_CONFIGS` di `web/lib/maps/map-config.ts` diperbarui sesuai klasifikasi Fisher–Jenks tervalidasi baru.
- **Jika muncul error pemuatan geometri di klien:** `geojson-loader.ts` memvalidasi `FeatureCollection`, tepat `15` fitur unik berkode `1801`–`1872`, geometri `MultiPolygon`, dan nilai numerik terhingga; kegagalan memicu `MapErrorState` dengan tombol `Coba Muat Ulang Peta` yang membersihkan cache memori sebelum mengambil ulang.
