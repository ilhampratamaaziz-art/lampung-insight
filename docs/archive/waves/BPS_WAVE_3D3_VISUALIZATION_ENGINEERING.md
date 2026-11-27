# Rekayasa Visualisasi dan Grafik (*Chart & Visualization Engineering*) — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_VISUALIZATION_ENGINEERING.md`  
**Fase:** Wave 3D.3 — Fase 6 (Chart and Visualization Engineering)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md`, `BPS_WAVE_3D3_DATA_ACCESS_LAYER.md`, `BPS_WAVE_3B_VISUALIZATION_REPORT.md`

---

## 1. Arsitektur Modular Apache ECharts (`web/components/charts/` & `web/lib/charts/`)

Seluruh visualisasi grafik menggunakan **Apache ECharts** secara modular (*tree-shaken*) dengan pemisahan ketat antara:
1. **Lapisan Builder Opsi Murni (`lib/charts/*.ts`):** Fungsi TypeScript murni yang menerima data numerik terketik dari DAL (`number`, bukan string) dan mengembalikan objek `EChartsCoreOption` tervalidasi — dapat diuji langsung oleh unit test Vitest tanpa DOM browser.
2. **Lapisan Pembungkus React Klien (`components/charts/EChartsBase.tsx`):** Komponen `'use client'` tunggal yang menangani inisialisasi `echarts.init(el, undefined, { renderer: 'canvas' })`, `ResizeObserver` ter-debounce (`100ms`), pengaturan `animation: !prefersReducedMotion`, pembaruan `setOption(option, { notMerge: true })`, pembersihan `chart.dispose()` saat *unmount*, dan pembungkusan `ErrorBoundary` + `ChartTableToggle`.

### Aturan Integritas Statistik Wajib pada Seluruh Modul Grafik
- Menggunakan **hanya** keluaran tervalidasi Wave 2 (`data/analysis/*.csv` yang dikompilasi ke JSON) — tidak ada perhitungan ulang statistik deskriptif atau korelasi yang mengubah angka laporan Wave 2.
- Mempertahankan secara utuh: catatan **rata-rata sederhana 15 wilayah**, keterbatasan korelasi *pooled* (`n=75`) & tahunan (`n=15`), sensitivitas Kemiskinan–RLS (`−0,2223 → +0,4273`), retensi 12 observasi bertanda IQR valid, larangan klaim sebab-akibat, larangan garis tren inferensial pada *scatter plot*, dan larangan indeks kesejahteraan komposit.

---

## 2. Spesifikasi 9 Modul Visualisasi Reusable

### Modul 1 — Grafik Garis Tren Tahunan (`TrendLineChart`)
- **Kontrak Masukan:** `{ indicator: IndicatorDescriptor; trend: AnnualTrendPoint[]; highlightedRegions: RegionalSeries[]; showNonZeroNotice?: boolean }`
- **Tanggung Jawab Konfigurasi (`trend-options.ts`):** Merender pita area *min–maks* lembut (`stack`/polygon area dengan catatan *"bukan interval kepercayaan"*), garis putus-putus Navy `#102B46` untuk rata-rata sederhana 15 wilayah, serta hingga `5` seri garis wilayah terpilih dengan pembeda simbol (`●`, `■`, `▲`, `◇`, `○`).
- **Format Sumbu & Satuan:** Sumbu X kategori `2021–2025`; Sumbu Y numerik `id-ID` (Kemiskinan `0–22%`; RLS `0–12` atau `6–12 Tahun` berlabel; UHH `73,0–76,5 Tahun` wajib dengan lencana pengungkapan sumbu non-nol).
- **Format Tooltip:** Trigger `axis` (garis bantu vertikal), menampilkan tahun, rata-rata sederhana 2 desimal + satuan, rentang min–maks (+nama wilayah ekstrem), serta nilai tiap wilayah terpilih.
- **Responsif:** Tinggi `340px` desktop, `300px` tablet, `260px` mobile; legenda pindah ke bawah pada `< 768px`.
- **Status & Aksesibilitas:** *Skeleton* `340px`; *Empty* (tidak terjadi pada data utama; pesan ramah bila semua seri disembunyikan); *ErrorBoundary*; tombol `"Lihat Tabel Tren"` (`ChartTableToggle`) + `aria-label` ringkasan tren.

### Modul 2 — Grafik Batang Horizontal Wilayah (`RegionalBarChart`)
- **Kontrak Masukan:** `{ indicator: IndicatorDescriptor; year: ValidYear; rows: RegionalRankingRow[]; referenceMean: number }`
- **Tanggung Jawab Konfigurasi (`ranking-options.ts`):** Merender `15` batang horizontal mulai dari `0` (khusus Kemiskinan dan Pendidikan), label angka 2 desimal di ujung kanan batang, dan `markLine` vertikal *dashed* `#102B46` pada `referenceMean`.
- **Format Sumbu & Satuan:** Sumbu X mulai `0` (`%` atau `Tahun`); Sumbu Y `15` nama kabupaten/kota utuh (`axisLabel.width` lega, tanpa elipsis).
- **Format Tooltip:** Peringkat (`#1–#15`), Nama Wilayah, Nilai 2 desimal + satuan, Tahun, dan pergerakan posisi 2021→2025.
- **Responsif:** Tinggi tetap `520px`; pada mobile `< 480px`, label nama wilayah diposisikan rapi di atas batang tipis agar tidak terpotong.
- **Status & Aksesibilitas:** *Skeleton* `520px`; *ErrorBoundary*; tombol `"Lihat Tabel Peringkat"` + keterangan arah peringkat eksplisit.

### Modul 3 — Grafik Peringkat Wilayah Adaptif (`RegionalRankingChart`)
- **Kontrak Masukan:** Sama dengan Modul 2, dengan sakelar jenis berdasarkan indikator: **Kemiskinan & Pendidikan** mendelegasikan ke `RegionalBarChart` (basis nol), sedangkan **Kesehatan (UHH)** mendelegasikan ke **`RegionalDotPlot`** (*Cleveland Dot Plot* dengan skala kontekstual `73,2–76,2 Tahun`, titik `#D99A35` berbatas `#683D05` `1,5px`, garis pandu `#E6EDF3`, mengikuti konvensi tervalidasi Wave 3B `02_regional_ranking_2025.png`).
- **Tanggung Jawab:** Menjamin integritas skala visual lintas 3 indikator dan menyinkronkan pemilih tahun (`2021–2025`, default `2025`) serta keterangan arah peringkat (`Kemiskinan: terendah = #1`; `RLS & UHH: tertinggi = #1`).
- **Status & Aksesibilitas:** Sama dengan Modul 2, dilengkapi lencana pengungkapan skala kontekstual pada UHH dan alternatif tabel lengkap 15 wilayah.

### Modul 4 — Grafik Perubahan 2021–2025 (`ChangeLollipopChart`)
- **Kontrak Masukan:** `{ indicator: IndicatorDescriptor; rows: RegionalChangeRow[] }` (`15` baris dari `regional_indicator_changes.csv`)
- **Tanggung Jawab Konfigurasi (`change-options.ts`):** Merender *diverging lollipop* menggunakan `CustomChart` atau kombinasi `BarChart` tipis (`barWidth: 3`) + `ScatterChart` titik ujung (`symbolSize: 10`) berpusat pada garis vertikal tegas `0,00` (mengikuti Wave 3B `03_regional_change_2021_2025.png`).
- **Format Sumbu & Satuan:** Sumbu X perubahan absolut (`pp` untuk Kemiskinan; `Tahun` untuk RLS/UHH); Sumbu Y 15 wilayah urut magnitudo perubahan terbesar.
- **Format Tooltip:** Wilayah, Nilai 2021, Nilai 2025, Perubahan Absolut (`formatIndicatorDelta`), Perubahan Relatif (`%`), Klasifikasi.
- **Responsif, Status & Aksesibilitas:** Tinggi `480px`; *Skeleton* `480px`; catatan deskriptif non-kausal; tombol `"Lihat Tabel Perubahan"`.

### Modul 5 — Grafik Rentang Antarwilayah (`GapLineChart`)
- **Kontrak Masukan:** `{ indicator: IndicatorDescriptor; series: RegionalGapPoint[] }` (`5` titik `2021–2025` dari `regional_gap.csv`)
- **Tanggung Jawab Konfigurasi (`change-options.ts`):** Garis mulai dari sumbu Y `0,00` dengan penanda belah ketupat (`diamond`, mengikuti Wave 3B `04_regional_gap.png`) dan label nilai langsung di atas setiap titik.
- **Format Sumbu, Satuan & Tooltip:** X = `2021–2025`; Y = rentang `Maks − Min` (`pp` atau `Tahun`); Tooltip menampilkan Tahun, Nilai Rentang, Wilayah Tertinggi (+nilai), Wilayah Terendah (+nilai).
- **Responsif, Status & Aksesibilitas:** Tinggi `260px`; catatan wajib *"Rentang ini deskriptif, bukan ukuran ketimpangan formal"*; alternatif tabel 5 tahun.

### Modul 6 — Matriks Korelasi (`CorrelationMatrixCards`)
- **Kontrak Masukan:** `{ mode: 'pooled' | 'annual' | 'change'; year?: ValidYear; rows: CorrelationRow[]; diagnostics: CorrelationDiagnosticRow[] }`
- **Tanggung Jawab:** Komponen HTML semantik + kartu terstruktur (bukan kanvas gambar semata agar langsung terbaca *screen reader*) menampilkan 3 pasangan indikator dengan Pearson `r`, Spearman `ρ`, `p-value`, `n`, dan interpretasi naratif netral di bawah banner peringatan non-kausalitas wajib.
- **Format Angka:** `formatCorrelationCoef` (4 desimal di tabel, 3 di ringkasan) dan `formatPValue`.
- **Responsif, Status & Aksesibilitas:** 3 kartu sejajar desktop → 1 kolom mobile; tabel HTML semantik dengan `<th scope="col">` dan catatan *pooled* `n=75` / tahunan `n=15`.

### Modul 7 — Diagram Pencar (*Scatter Plot* — `ScatterPlotChart`)
- **Kontrak Masukan:** `{ pair: CorrelationPairSlug; mode: 'pooled' | 'annual'; year?: ValidYear; points: ScatterPoint[]; highlightIqr: boolean }`
- **Tanggung Jawab Konfigurasi (`correlation-options.ts`):** Merender `75` titik (*pooled*) atau `15` titik (*tahunan*) dengan **5 simbol berbeda per tahun** (`circle`, `rect`, `diamond`, `triangle`, `path://plus`, konsisten Wave 3B `05_indicator_relationships.png`). Saat `highlightIqr` aktif, observasi bertanda IQR (Bandar Lampung & Metro pada RLS; Metro 2024–2025 pada UHH) diberi cincin luar `#8A5A0A` tanpa menghapus titik mana pun. **Secara ketat tidak merender garis tren regresi.**
- **Format Sumbu, Satuan & Tooltip:** Sumbu X & Y memakai satuan asli indikator pasangan; Tooltip menampilkan Wilayah, Tahun, Nilai X (+satuan), Nilai Y (+satuan), dan Status IQR (`Valid BPS / Bertanda IQR`).
- **Responsif, Status & Aksesibilitas:** Tinggi `380px` desktop / `280px` mobile; *Skeleton* tetap; catatan *"75 titik adalah pasangan wilayah–tahun berulang"*; tombol `"Lihat Tabel Pasangan Nilai"`.

### Modul 8 — Grafik Perbandingan Sensitivitas (`SensitivityDumbbellChart`)
- **Kontrak Masukan:** `{ rows: CorrelationSensitivityRow[] }` (`3` pasangan dari `correlation_sensitivity.csv`)
- **Tanggung Jawab Konfigurasi (`correlation-options.ts`):** Merender *horizontal dumbbell* melintasi garis vertikal `0,0` membandingkan titik lingkaran Navy `#102B46` (*Data penuh `n=75`*) vs persegi Amber `#D99A35` berbatas `#683D05` (*Sensitivitas sementara `n=65/73`*) untuk Pearson `r` dan Spearman `ρ` (mengikuti Wave 3B `06_correlation_sensitivity.png`), disertai anotasi pembalikan tanda Kemiskinan–RLS (`−0,222 → +0,427`).
- **Format Sumbu, Satuan & Tooltip:** Sumbu X `−0,6` s.d. `+0,8` (tanpa satuan); Tooltip menampilkan Pasangan, Metode, Nilai Penuh (`n`), Nilai Sensitivitas (`n`), dan daftar observasi yang dikecualikan sementara.
- **Responsif, Status & Aksesibilitas:** Tinggi `340px`; legenda di atas grafik; alternatif tabel sensitivitas 3 pasangan.

### Modul 9 — Tabel Data Interaktif (`RegionalDataTable` & `PaginatedFullTable`)
- **Kontrak Masukan:** `RegionalDataTable` (`15` baris per indikator + baris kaki rata-rata sederhana) dan `PaginatedFullTable` (`225` observasi dengan filter indikator, tahun, pencarian wilayah, sortir kolom, dan paginasi `15`/`30`/`45`/`225`).
- **Tanggung Jawab & Format:** Angka mentah diurutkan secara numerik sebelum diformat `id-ID` rata kanan (`tabular-nums`); kolom identitas `Kabupaten/Kota` *sticky* di kiri pada layar sempit; dilengkapi tombol `"Unduh CSV"` terhubung ke `DownloadControl`.
- **Status & Aksesibilitas:** Status kosong (*"Tidak ada observasi yang cocok"* + tombol *"Reset Filter"*); struktur HTML5 `<caption>`, `<thead>`, `<th scope="col" aria-sort>`, `<th scope="row">`.
