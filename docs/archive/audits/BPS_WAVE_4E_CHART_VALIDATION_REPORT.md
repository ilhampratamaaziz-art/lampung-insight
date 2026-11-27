# Laporan Validasi Akurasi Data & Statistik Grafik — Lampung Insight (Wave 4E)

**Dokumen:** `BPS_WAVE_4E_CHART_VALIDATION_REPORT.md`  
**Fase:** Wave 4E — Validasi Statistik Grafik Apache ECharts 6.1.0 terhadap Wave 4C DAL, Wave 2B, Wave 2C, dan Wave 2D/EDA  
**Tanggal Validasi:** 26 November 2026  
**Sumber Dataset Terverifikasi:** `data/processed/lampung_insight_dataset.csv` & `web/lib/data/generated/dataset.generated.json` (`225` observasi, `0` selisih paritas baris, SHA-256 CSV `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`)  
**Status Validasi:** **PASS (`14/14` grafik, `15/15` mean tahunan Wave 2B, `15/15` gap tahunan Wave 2C, `3/3` korelasi pooled, `3/3` uji sensitivitas IQR cocok eksak dengan selisih `0`)**

---

## 1. Validasi Paritas Dataset Utama (225 Observasi)

Pemeriksaan langsung antara CSV otoritatif (`data/processed/lampung_insight_dataset.csv`) dan lapisan data terkompilasi Wave 4C (`web/lib/data/generated/dataset.generated.json`) membuktikan:
- Total observasi CSV: **`225`** | Total observasi DAL: **`225`** (`15` kabupaten/kota × `5` tahun `2021–2025` × `3` indikator resmi BPS).
- Ketidakcocokan paritas nilai, presisi desimal, satuan, atau sumber: **`0/225`**.
- Tidak ada penggunaan dummy data, mock data, angka perkiraan, interpolasi, atau penghapusan observasi pada seluruh grafik.

---

## 2. Validasi Rata-rata Tahunan (Wave 2B) & Regional Gap (Wave 2C)

Seluruh nilai dihitung langsung dari 225 observasi Wave 4C DAL (`dataset.generated.json`) dan dibandingkan terhadap `data/analysis/poverty_trend.csv`, `education_trend.csv`, `health_trend.csv`, `regional_gap.csv`, `BPS_INDICATOR_TREND_ANALYSIS_REPORT.md` (Wave 2B), `BPS_REGIONAL_COMPARISON_REPORT.md` (Wave 2C), dan `BPS_FINAL_EDA_REPORT.md`:

| Indikator | Tahun | Mean Wave 2B (Pembanding) | Mean Aktual DAL | Selisih Mean | Gap Wave 2C `Maks − Min` (Pembanding) | Gap Aktual DAL | Selisih Gap | Min – Maks (Wilayah) | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Kemiskinan (`%`) | 2021 | `12.147333` | `12.147333` | `0.000000` | `12.09` | `12.09` | `0.00` | `7.54` (Mesuji) – `19.63` (Lampung Utara) | **PASS** |
| Kemiskinan (`%`) | 2022 | `11.116667` | `11.116667` | `0.000000` | `11.57` | `11.57` | `0.00` | `6.84` (Mesuji) – `18.41` (Lampung Utara) | **PASS** |
| Kemiskinan (`%`) | 2023 | `10.647333` | `10.647333` | `0.000000` | `10.44` | `10.44` | `0.00` | `6.73` (Mesuji) – `17.17` (Lampung Utara) | **PASS** |
| Kemiskinan (`%`) | 2024 | `10.188000` | `10.188000` | `0.000000` | `10.61` | `10.61` | `0.00` | `6.31` (Mesuji) – `16.92` (Lampung Utara) | **PASS** |
| Kemiskinan (`%`) | 2025 | `9.546000` | `9.546000` | `0.000000` | `9.86` | `9.86` | `0.00` | `5.92` (Mesuji) – `15.78` (Lampung Utara) | **PASS** |
| RLS (`Tahun`) | 2021 | `8.183333` | `8.183333` | `0.000000` | `3.89` | `3.89` | `0.00` | `7.08` (Mesuji) – `10.97` (Metro) | **PASS** |
| RLS (`Tahun`) | 2022 | `8.268667` | `8.268667` | `0.000000` | `3.89` | `3.89` | `0.00` | `7.09` (Mesuji) – `10.98` (Metro) | **PASS** |
| RLS (`Tahun`) | 2023 | `8.339333` | `8.339333` | `0.000000` | `3.89` | `3.89` | `0.00` | `7.11` (Mesuji) – `11.00` (Metro) | **PASS** |
| RLS (`Tahun`) | 2024 | `8.396000` | `8.396000` | `0.000000` | `3.80` | `3.80` | `0.00` | `7.21` (Mesuji) – `11.01` (Metro) | **PASS** |
| RLS (`Tahun`) | 2025 | `8.543333` | `8.543333` | `0.000000` | `3.89` | `3.89` | `0.00` | `7.30` (Mesuji) – `11.19` (Metro) | **PASS** |
| UHH LF SP2020 (`Tahun`) | 2021 | `73.718667` | `73.718667` | `0.000000` | `1.33` | `1.33` | `0.00` | `73.40` (Mesuji) – `74.73` (Metro) | **PASS** |
| UHH LF SP2020 (`Tahun`) | 2022 | `73.896000` | `73.896000` | `0.000000` | `1.36` | `1.36` | `0.00` | `73.56` (Mesuji) – `74.92` (Metro) | **PASS** |
| UHH LF SP2020 (`Tahun`) | 2023 | `74.073333` | `74.073333` | `0.000000` | `1.43` | `1.43` | `0.00` | `73.71` (Mesuji) – `75.14` (Metro) | **PASS** |
| UHH LF SP2020 (`Tahun`) | 2024 | `74.290667` | `74.290667` | `0.000000` | `1.53` | `1.53` | `0.00` | `73.90` (Mesuji) – `75.43` (Metro) | **PASS** |
| UHH LF SP2020 (`Tahun`) | 2025 | `74.617333` | `74.617333` | `0.000000` | `1.70` | `1.70` | `0.00` | `74.16` (Mesuji) – `75.86` (Metro) | **PASS** |

Perubahan mean 2021–2025: Kemiskinan **`−2.601333` pp** (gap `−2.23` pp), RLS **`+0.360000` tahun** (gap `0.00` tahun), UHH LF SP2020 **`+0.898666` tahun** (gap `+0.37` tahun) — seluruhnya cocok eksak dengan Wave 2B dan Wave 2C.

---

## 3. Validasi Korelasi Pooled & Uji Sensitivitas IQR (Wave 2D / EDA)

Korelasi dihitung ulang langsung dari 75 pasangan wilayah-tahun aktual pada Wave 4C DAL dan dicocokkan terhadap `data/analysis/pooled_correlation.csv`, `data/analysis/correlation_sensitivity.csv`, `data/analysis/outlier_check.csv`, `BPS_CORRELATION_ANALYSIS_REPORT.md`, `BPS_FINAL_EDA_REPORT.md`, serta data grafik pada `web/lib/charts/chart-data.ts`:

### 3.1 Korelasi Pooled (`n = 75`)

| Pasangan Indikator | Metrik | Pembanding EDA / CSV | Hitung Langsung dari DAL | Nilai di `chart-data.ts` | Selisih | Status |
|---|---|---:|---:|---:|---:|---|
| Kemiskinan – RLS | Pearson `r` | `-0.2223` (`-0.222299`) | `-0.222299` (`-0.2223`) | `-0.2223` (`−0,222`) | `0.000000` | **PASS** |
| Kemiskinan – RLS | Spearman `ρ` | `+0.0309` (`+0.030893`) | `+0.030893` (`+0.0309`) | `+0.0309` (`+0,031`) | `0.000000` | **PASS** |
| Kemiskinan – UHH | Pearson `r` | `-0.4361` (`-0.436123`) | `-0.436123` (`-0.4361`) | `-0.4361` (`−0,436`) | `0.000000` | **PASS** |
| Kemiskinan – UHH | Spearman `ρ` | `-0.4136` (`-0.413628`) | `-0.413628` (`-0.4136`) | `-0.4136` (`−0,414`) | `0.000000` | **PASS** |
| RLS – UHH | Pearson `r` | `+0.6765` (`+0.676533`) | `+0.676533` (`+0.6765`) | `+0.6765` (`+0,677`) | `0.000000` | **PASS** |
| RLS – UHH | Spearman `ρ` | `+0.5405` (`+0.540476`) | `+0.540476` (`+0.5405`) | `+0.5405` (`+0,541`) | `0.000000` | **PASS** |

### 3.2 Uji Sensitivitas IQR (Pengecualian Sementara — Dataset Utama Tetap 225 Observasi)

Flag IQR terverifikasi pada `data/analysis/outlier_check.csv`: **10 observasi RLS tinggi** (Bandar Lampung & Metro, 2021–2025) dan **2 observasi UHH tinggi** (Metro, 2024–2025).

| Pasangan Indikator | `n` Penuh → Uji | Metrik | Pembanding EDA / CSV | Hitung Langsung dari DAL | Nilai di `chart-data.ts` | Selisih | Status |
|---|---|---|---|---:|---:|---:|---|
| **Kemiskinan – RLS** | `75 → 65` (`−10` IQR) | **Pearson `r`** | **`−0.2223 → +0.4273`** (`−0.222 → +0.427`) | **`−0.222299 → +0.427293`** | **`−0.2223 → +0.4273`** | `0.000000` | **PASS** |
| **Kemiskinan – RLS** | `75 → 65` (`−10` IQR) | Spearman `ρ` | `+0.0309 → +0.3800` | `+0.030893 → +0.380012` | `+0.0309 → +0.3800` | `0.000000` | **PASS** |
| Kemiskinan – UHH | `75 → 73` (`−2` IQR) | Pearson `r` | `−0.4361 → −0.3855` | `−0.436123 → −0.385488` | `−0.4361 → −0.3855` | `0.000000` | **PASS** |
| Kemiskinan – UHH | `75 → 73` (`−2` IQR) | Spearman `ρ` | `−0.4136 → −0.3709` | `−0.413628 → −0.370910` | `−0.4136 → −0.3709` | `0.000000` | **PASS** |
| RLS – UHH | `75 → 65` (`−10` IQR) | Pearson `r` | `+0.6765 → +0.3306` | `+0.676533 → +0.330592` | `+0.6765 → +0.3306` | `0.000000` | **PASS** |
| RLS – UHH | `75 → 65` (`−10` IQR) | Spearman `ρ` | `+0.5405 → +0.3418` | `+0.540476 → +0.341778` | `+0.5405 → +0.3418` | `0.000000` | **PASS** |

---

## 4. Inventaris & Verifikasi 14 Grafik Aktif Apache ECharts 6.1.0

| # | Halaman | Komponen Grafik | Tipe ECharts | Sumber Data DAL | Observasi | Verifikasi Angka & Tooltip Live | Status |
|---:|---|---|---|---|---:|---|---|
| 1 | `/kemiskinan/` | `IndicatorTrendChart` | `LineChart` | `buildIndicatorTrendData("kemiskinan")` | `75` | Mean `12,15% → 9,55%` (`12.147333 → 9.546000`); tooltip live `2021`/`2023`/`2025` cocok eksak | **PASS** |
| 2 | `/kemiskinan/` | `RegionalComparisonChart` | `BarChart` (horizontal, `min: 0`) | `buildRegionalComparisonData("kemiskinan")` | `15/thn` (`75`) | 2025: `Lampung Utara 15,78%` s.d. `Mesuji 5,92%`, mean `9,55%`; tooltip live cocok | **PASS** |
| 3 | `/kemiskinan/` | `RegionalGapDumbbellChart` | `LineChart` gap `2021–2025` | `buildRegionalGapData("kemiskinan")` | `5` thn | `12,09 → 11,57 → 10,44 → 10,61 → 9,86 pp`; tooltip live cocok | **PASS** |
| 4 | `/pendidikan/` | `IndicatorTrendChart` | `LineChart` | `buildIndicatorTrendData("rls")` | `75` | Mean `8,18 → 8,54 Tahun` (`8.183333 → 8.543333`), pengungkapan skala `6,0–12,0` | **PASS** |
| 5 | `/pendidikan/` | `RegionalComparisonChart` | `BarChart` (horizontal, `min: 0`) | `buildRegionalComparisonData("rls")` | `15/thn` (`75`) | 2025: `Metro 11,19` s.d. `Mesuji 7,30 Tahun`, mean `8,54` | **PASS** |
| 6 | `/pendidikan/` | `RegionalGapDumbbellChart` | `LineChart` gap `2021–2025` | `buildRegionalGapData("rls")` | `5` thn | `3,89 → 3,89 → 3,89 → 3,80 → 3,89 Tahun` (`0,00`) | **PASS** |
| 7 | `/kesehatan/` | `IndicatorTrendChart` | `LineChart` | `buildIndicatorTrendData("uhh")` | `75` | Mean `73,72 → 74,62 Tahun` (`73.718667 → 74.617333`), pengungkapan skala `73,0–76,5` | **PASS** |
| 8 | `/kesehatan/` | `RegionalComparisonChart` | `BarChart` stem + `ScatterChart` (Cleveland Dot) | `buildRegionalComparisonData("uhh")` | `15/thn` (`75`) | 2025: `Metro 75,86` s.d. `Mesuji 74,16 Tahun`, mean `74,62`, skala `73,0–76,2` | **PASS** |
| 9 | `/kesehatan/` | `RegionalGapDumbbellChart` | `LineChart` gap `2021–2025` | `buildRegionalGapData("uhh")` | `5` thn | `1,33 → 1,36 → 1,43 → 1,53 → 1,70 Tahun` (`+0,37`) | **PASS** |
| 10 | `/analisis-data/` | `RegionalGapDumbbellChart` | Dumbbell (`Bar` + `Scatter`) | `buildAllRegionalGapsData()` | `3` pasang | `12,09→9,86`, `3,89→3,89`, `1,33→1,70`; tooltip live `3/3` baris cocok | **PASS** |
| 11 | `/analisis-data/` | `CorrelationScatterChart` (Kemiskinan–UHH) | `ScatterChart` (tanpa regresi) | `buildCorrelationScatterData()[0]` | `75` titik | `r = −0,436`, `ρ = −0,414` | **PASS** |
| 12 | `/analisis-data/` | `CorrelationScatterChart` (RLS–UHH) | `ScatterChart` (tanpa regresi) | `buildCorrelationScatterData()[1]` | `75` titik | `r = +0,677`, `ρ = +0,541` | **PASS** |
| 13 | `/analisis-data/` | `CorrelationScatterChart` (Kemiskinan–RLS) | `ScatterChart` (tanpa regresi, 10 IQR diamond) | `buildCorrelationScatterData()[2]` | `75` titik | `r = −0,222`, `ρ = +0,031`, `10` titik IQR dibedakan simbol tanpa dihapus | **PASS** |
| 14 | `/analisis-data/` | `SensitivityDumbbellChart` | Dumbbell (`Line` + `Scatter`) | `buildSensitivityComparisonData()` | `3` pasang | `−0,222 → +0,427` (`n: 75→65`); tooltip live `3/3` baris terverifikasi eksak pasca-perbaikan | **PASS** |

---

## 5. Pengamanan Metodologi & Kesimpulan

- **0 garis regresi** pada seluruh scatter plot; **0 peramalan/ekstrapolasi** di luar `2021–2025`.
- **0 penghapusan observasi** dari dataset utama (`225` observasi tetap utuh).
- Catatan wajib *"Rata-rata aritmetika dari 15 kabupaten/kota, bukan angka agregat resmi tingkat provinsi"* dan *"Korelasi menunjukkan hubungan statistik, bukan hubungan sebab-akibat"* tampil eksplisit pada setiap grafik terkait.
- **Kesimpulan:** Seluruh validasi statistik dan keterlacakan 14 grafik Apache ECharts 6.1.0 dinyatakan **PASS**.
