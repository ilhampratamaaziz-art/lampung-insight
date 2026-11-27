# Implementasi Halaman Tiga Indikator Utama — Lampung Insight

**Dokumen:** `web/docs/INDICATOR_PAGES_IMPLEMENTATION.md`  
**Versi Disinkronkan:** Wave 6B (selaras Wave 4D–6B)  
**Rute Terimplementasi:** `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`  
**Template Bersama:** `web/components/pages/IndicatorDetailTemplate.tsx` (React Server Component)

---

## 1. Urutan Seksi & Arsitektur Bersama (`IndicatorDetailTemplate`)

Ketiga halaman indikator berbagi tata letak konsisten dan `SectionJumpNav` sinkron tanpa duplikasi logika query:
1. **`PageIntro`:** Breadcrumb (`Beranda / <Indikator>`), konteks `var_id` BPS, aksen warna indikator (`poverty` biru, `education` hijau, `health` amber), dan `YearLabel` dinamis.
2. **`IndicatorOverview` (`#ringkasan-kpi`):** 4 `KPICard` terformat seragam (`9,55%`, `8,54 Tahun`, `74,62 Tahun`) — rata-rata sederhana 15 kab/kota, terendah, tertinggi, dan rentang (gap `max − min`).
3. **`DeferredIndicatorChartSlots` (`#visualisasi-tren`):** 3 grafik interaktif Apache ECharts (`IndicatorTrendChart`, `RegionalComparisonChart` — batang nol-baseline untuk Kemiskinan/RLS & *Cleveland Dot Plot* untuk UHH — serta `RegionalGapDumbbellChart`), dipromosikan langsung setelah KPI (Wave 5B) dengan alternatif tabel aksesibel `<details>`.
4. **`AnalyticalStoryFrame` (`#cerita-analisis`):** Alur pembacaan 6 poin tervalidasi dari masalah hingga batas interpretasi.
5. **`DataTable` / `InteractiveDataTable` (`#tabel-data`):** Tabel semantik `15 × 5` + perubahan `2021–2025` dengan pencarian aman, filter `Semua/Kabupaten/Kota`, pengurutan `aria-sort`, empty state, serta *deep-link* baris menuju `/peta-interaktif/?wilayah=<kode>&indikator=<slug>`.
6. **Perbandingan Wilayah (`#perbandingan-wilayah`):** Ringkasan pergerakan peringkat & gap dari `web/config/approved-eda.config.ts`.
7. **`IndicatorDefinition` & `MethodologyNote` (`#definisi-indikator`):** Definisi resmi BPS, `Kode Indikator`, `var_id`, domain `1800`, dan batas interpretasi.
8. **`DataDownloadLinks`, `DataSourceNote` & `RelatedIndicators`:** Unduhan CSV/JSON (`MB`/`KB`), atribusi BPS, serta tautan terkurasi menuju Peta Interaktif, Analisis Data, dan indikator terkait.

---

## 2. Pengamanan Metodologi per Halaman

| Rute | Indikator Resmi BPS | `var_id` | Satuan | Penjaga Metodologi Wajib |
|---|---|---:|---|---|
| `/kemiskinan/` | Persentase Penduduk Miskin | `36` | `%` (`persen`) | Seri **Maret**; tidak dicampur September dan tidak diganti jumlah penduduk miskin (`var_id=34`). |
| `/pendidikan/` | Rata-rata Lama Sekolah (Metode Baru) | `243` | `Tahun` (`tahun`) | **Metode Baru** (usia 25+); tidak menggunakan metode lama (`var_id=44`) atau HLS; tidak diklaim sebagai mutu sekolah/tingkat kelulusan. |
| `/kesehatan/` | Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | `241` | `Tahun` (`tahun`) | **LF SP2020**; tidak dicampur SP2010 (`var_id=43`); tidak digambarkan sebagai usia pasti yang dicapai tiap individu. |
