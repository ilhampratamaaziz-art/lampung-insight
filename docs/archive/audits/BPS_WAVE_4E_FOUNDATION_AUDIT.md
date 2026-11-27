# Laporan Audit Fondasi Pra-Implementasi — Lampung Insight (Wave 4E)

**Dokumen:** `BPS_WAVE_4E_FOUNDATION_AUDIT.md`  
**Fase:** Wave 4E — Audit Dokumen, Data, Dependensi, dan Snapshot Integritas  
**Tanggal Audit:** 26 November 2026  
**Status Audit:** **LOLOS — SIAP IMPLEMENTASI APACHE ECHARTS**

---

## 1. Snapshot Integritas Pra-Wave 4E

Baseline SHA-256 direkam pada `wave4e_preflight_hashes.json` sebelum pemasangan Apache ECharts maupun perubahan berkas aplikasi:

- **Total berkas terlindungi (di luar `web/` dan `.venv/`):** **`168` berkas** (seluruh `data/`, `scripts/`, dan laporan `BPS_*.md` Wave 1–4D).
- **Dataset Terpadu (`data/processed/lampung_insight_dataset.csv`):** SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` (**COCOK BASELINE**).
- **Artefak Data Wave 4C (`web/lib/data/generated/*` & `web/public/*`):** **`8/8` terverifikasi utuh**.
- **Dependensi Pra-Wave 4E (`web/package.json`):** `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.5`, `typescript@5.9.3`, `eslint@9.39.5` (`0` vulnerabilitas).
- **Versi Apache ECharts yang Dipilih:** **`echarts@6.1.0`** (stabil terbaru terverifikasi melalui `npm view echarts version`, dipasang dengan `--save-exact` tanpa upgrade dependensi lain dan tanpa memasang Leaflet).

---

## 2. Verifikasi Silang Nilai Tahunan DAL vs Wave 2B/2C (`BPS_FINAL_EDA_REPORT.md`)

Seluruh rata-rata aritmetika tahunan lintas 15 kabupaten/kota dan rentang maksimum–minimum (gap) yang dihitung dari Wave 4C DAL (`web/lib/data/generated/dataset.generated.json`) dicocokkan langsung terhadap `BPS_FINAL_EDA_REPORT.md` dan `data/analysis/regional_gap.csv`:

| Indikator | Tahun | Rata-rata Sederhana DAL | Min | Maks | Gap (`Maks − Min`) | Cocok Wave 2B/2C |
|---|---:|---:|---:|---:|---:|---|
| Kemiskinan (`%`) | 2021 | `12.147333` | `7.54` | `19.63` | `12.09` | **EXACT** |
| Kemiskinan (`%`) | 2022 | `11.116667` | `6.84` | `18.41` | `11.57` | **EXACT** |
| Kemiskinan (`%`) | 2023 | `10.647333` | `6.73` | `17.17` | `10.44` | **EXACT** |
| Kemiskinan (`%`) | 2024 | `10.188000` | `6.31` | `16.92` | `10.61` | **EXACT** |
| Kemiskinan (`%`) | 2025 | `9.546000` | `5.92` | `15.78` | `9.86` | **EXACT** |
| RLS (`Tahun`) | 2021 | `8.183333` | `7.08` | `10.97` | `3.89` | **EXACT** |
| RLS (`Tahun`) | 2022 | `8.268667` | `7.09` | `10.98` | `3.89` | **EXACT** |
| RLS (`Tahun`) | 2023 | `8.339333` | `7.11` | `11.00` | `3.89` | **EXACT** |
| RLS (`Tahun`) | 2024 | `8.396000` | `7.21` | `11.01` | `3.80` | **EXACT** |
| RLS (`Tahun`) | 2025 | `8.543333` | `7.30` | `11.19` | `3.89` | **EXACT** |
| UHH LF SP2020 (`Tahun`) | 2021 | `73.718667` | `73.40` | `74.73` | `1.33` | **EXACT** |
| UHH LF SP2020 (`Tahun`) | 2022 | `73.896000` | `73.56` | `74.92` | `1.36` | **EXACT** |
| UHH LF SP2020 (`Tahun`) | 2023 | `74.073333` | `73.71` | `75.14` | `1.43` | **EXACT** |
| UHH LF SP2020 (`Tahun`) | 2024 | `74.290667` | `73.90` | `75.43` | `1.53` | **EXACT** |
| UHH LF SP2020 (`Tahun`) | 2025 | `74.617333` | `74.16` | `75.86` | `1.70` | **EXACT** |

---

## 3. Verifikasi Observasi Bertanda IQR (`data/analysis/outlier_check.csv`)

Pemeriksaan langsung `data/analysis/outlier_check.csv` mengonfirmasi identitas eksak **10 observasi RLS bertanda IQR tinggi** (`batas_atas = 9.6725`):
- **Bandar Lampung:** 2021 (`10.95`), 2022 (`10.96`), 2023 (`10.97`), 2024 (`10.99`), 2025 (`11.11`)
- **Metro:** 2021 (`10.97`), 2022 (`10.98`), 2023 (`11.00`), 2024 (`11.01`), 2025 (`11.19`)

Serta **2 observasi UHH bertanda IQR tinggi** (`batas_atas = 75.2625`): **Metro** 2024 (`75.43`) dan 2025 (`75.86`). Seluruh observasi tetap dipertahankan pada dataset utama (`225` observasi).

---

## 4. Audit Placeholder Grafik Wave 4D & Rencana Penggantian Wave 4E

| Halaman | Placeholder Wave 4D | Penggantian Wave 4E (Apache ECharts) |
|---|---|---|
| `/kemiskinan/`, `/pendidikan/`, `/kesehatan/` | `VisualizationPlaceholder` di `IndicatorDetailTemplate.tsx` | 1) Grafik Tren Garis 2021–2025 (+ pemilih overlay kabupaten/kota), 2) Grafik Perbandingan 15 Wilayah (+ pemilih tahun `2021–2025`; batang horizontal berbasis 0 untuk Kemiskinan & RLS, Cleveland Dot Plot kontekstual sesuai Wave 3D.2 untuk UHH), 3) Grafik Dumbbell Gap 2021 vs 2025 |
| `/analisis-data/` | 4 `VisualizationPlaceholder` | 1) Grafik Dumbbell Perbandingan Gap 2021 vs 2025 (3 indikator), 2) 3 Scatter Plot Korelasi (75 observasi wilayah-tahun tanpa garis regresi: Kemiskinan–UHH, RLS–UHH, Kemiskinan–RLS dengan penanda bentuk 10 titik IQR), 3) Grafik Dumbbell Uji Sensitivitas Korelasi (`−0,222 → +0,427`) |
| `/` (Beranda) | Tanpa grafik | Tetap ringkas dan tidak dibebani; opsional pratinjau tren ringkas non-mengganggu bila sesuai desain — difokuskan menjaga LCP cepat dan navigasi langsung ke grafik lengkap per indikator |
| `/peta-interaktif/` | Shell peta 2025 (Wave 4F) | **Dipertahankan utuh** — tidak memasang Leaflet pada Wave 4E |
| `/metodologi/` | Dokumentasi sumber & validasi | Ditambahkan seksi dokumentasi mesin visualisasi Apache ECharts, definisi agregasi grafik, dan batas interpretasi korelasi/sensitivitas |
