# Spesifikasi Halaman Peta Interaktif (`/peta-interaktif/`) — Lampung Insight

**Dokumen:** `web/docs/MAP_PAGE_SHELL.md` *(arsitektur final pasca Wave 4F, 5B, 5C & 6B; detail mesin Leaflet lihat [INTERACTIVE_MAP_IMPLEMENTATION.md](INTERACTIVE_MAP_IMPLEMENTATION.md))*  
**Berkas Rute:** `web/app/peta-interaktif/page.tsx`

---

## 1. Status Implementasi Aktual

Halaman `/peta-interaktif/` **telah aktif penuh** dengan kanvas peta koroplet interaktif **Leaflet `1.9.4`** (`ssr: false`, tanpa *basemap* eksternal, latar perairan `#EAF2F8`), tampil *above the fold* pada Desktop `1440×900` (`506/540 px` terlihat), Tablet `768×1024` (`100%` utuh), dan Mobile `390×844`.

---

## 2. Komponen & Seksi Terimplementasi

1. **`PageIntro` Ringkas (`compact` + `wide`):** Menampilkan judul, breadcrumb, deskripsi singkat, dan badge `Referensi Peta: 2025 · Wilkerstat 2025 Periode 1`.
2. **`InteractiveMapExplorer` (`#kanvas-peta`):**
   - *Control Bar* padat 2 baris: 3 tombol lapisan indikator (`Kemiskinan`, `Pendidikan — RLS`, `Kesehatan — UHH`), kunci tahun `2025` (tahun `2021–2024` `aria-disabled="true"` memunculkan notice batas historis), combobox 15 wilayah, 3 tombol akses cepat wilayah kecil (`Metro`, `Bandar Lampung`, `Pringsewu`), dan tombol Reset.
   - `LeafletMapCanvas`: 15 fitur `MultiPolygon` BPS Wilkerstat 2025 Periode 1 (`EPSG:4326`, *lossless*), proyeksi tunggal + *single-feature yielding*, kontrol aksesibel `+`, `−`, dan `100%` (`≥ 44×44 px`), serta `MapErrorState` dengan tombol coba muat ulang.
   - `FisherJenksLegend`: 5 kelas `K1–K5` interaktif (`GVF` `0,9815` / `0,9932` / `0,9753`), tautan menuju `/metodologi/#klasifikasi-peta`, dan label kelas aksesibel untuk pembaca layar.
   - `RegionDetailPanel` & tab `Tabel 15 Wilayah`: profil lengkap 3 indikator 2025, `MiniSparkline` 2021–2025, tombol fokus/reset, serta sinkronisasi URL 2 arah (`pushState` + `popstate` Back/Forward + validasi `?tahun=`).
   - Penyangkalan wajib batas pemetaan statistik BPS Wilkerstat 2025 Periode 1.
3. **Spesifikasi Aset Geospasial & Tabel Referensi SSR 2025:** `15` kabupaten/kota, kode BPS & PUM Kemendagri, dan `45/45` nilai indikator 2025 tersedia penuh bahkan bila JavaScript/GeoJSON gagal dimuat.
4. **Unduhan Publik & Navigasi Terkait:** Terhubung ke `/geojson/lampung_indicators_2025.geojson` (`1,61 MB`, HTTP `200`), CSV terpadu, metadata JSON, dan `RelatedIndicators` terkurasi (`/analisis-data/`, `/metodologi/`, `/kemiskinan/`).
