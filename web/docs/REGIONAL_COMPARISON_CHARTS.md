# Grafik Perbandingan Wilayah & Gap Antarwilayah — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/REGIONAL_COMPARISON_CHARTS.md`  
**Komponen:** `web/components/charts/BarChart.tsx` (`RegionalComparisonChart`) & `web/components/charts/DumbbellChart.tsx` (`RegionalGapDumbbellChart`)  
**Halaman Pengguna:** `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, dan `/analisis-data/`

---

## 1. Perbandingan 15 Kabupaten/Kota (`RegionalComparisonChart`)

- **Cakupan:** Seluruh `15` kabupaten/kota Provinsi Lampung dengan pemilih tahun (`2021–2025`, *default* tahun terbaru programatis `2025` dari `getAvailableYears()`) serta kontrol **Sorot Kabupaten/Kota** dan tombol **Reset**.
- **Jenis Grafik per Indikator:**
  - **Kemiskinan (`/kemiskinan/`):** Grafik batang horizontal bersumbu dasar nol (`min: 0`), diurutkan deskriptif dari tertinggi ke terendah (`Lampung Utara 15,78%` s.d. `Mesuji 5,92%` pada 2025) dengan garis referensi vertikal rata-rata sederhana `9,55%`.
  - **Pendidikan / RLS (`/pendidikan/`):** Grafik batang horizontal bersumbu dasar nol (`min: 0`), diurutkan deskriptif (`Metro 11,19` s.d. `Mesuji 7,30 Tahun` pada 2025) dengan garis referensi rata-rata `8,54 Tahun`.
  - **Kesehatan / UHH (`/kesehatan/`):** **Cleveland Dot Plot** berskala kontekstual `73,0–76,2 Tahun` (disetujui pada `BPS_WAVE_3D2_HEALTH_PAGE_DESIGN.md` dengan lencana pengungkapan skala eksplisit) untuk menghindari distorsi batang pada rentang sempit `74,16–75,86 Tahun`.
- **Pengamanan Interpretasi:** Dilabeli eksplisit sebagai *"Perbandingan deskriptif tahun terpilih — bukan peringkat kinerja kebijakan"*.

---

## 2. Visualisasi Gap Antarwilayah (`RegionalGapDumbbellChart`)

Menggunakan definisi eksak Wave 2C (**selisih nilai maksimum dikurangi minimum** dari 15 kabupaten/kota — bukan simpangan baku maupun koefisien variasi):

- **Pada Halaman Indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`):** Menampilkan lintasan gap tahunan 2021–2025 yang terverifikasi cocok dengan `data/analysis/regional_gap.csv` (`0` nilai rekaan).
- **Pada Halaman Analisis (`/analisis-data/`):** Grafik **Dumbbell 2021 vs 2025** untuk ketiga indikator:
  - Kemiskinan: `12,09` → `9,86 pp` (menyempit `−2,23 pp`)
  - RLS: `3,89` → `3,89 Tahun` (tidak berubah `0,00 Tahun`)
  - UHH LF SP2020: `1,33` → `1,70 Tahun` (melebar `+0,37 Tahun`)
