# Arsitektur Lapisan Akses Data (*Data Access Layer*) — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_DATA_ACCESS_LAYER.md`  
**Fase:** Wave 3D.3 — Fase 4 (Data Access Layer)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D3_DATA_CONTRACT.md`, `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md`, `BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md`

---

## 1. Prinsip Desain Lapisan Akses Data (*Read-Only DAL*)

Seluruh 7 halaman situs web mengakses data melalui satu **Data Access Layer (DAL)** baca-saja terpusat di `web/lib/data/`. Tidak ada halaman (`app/*/page.tsx`) atau komponen UI yang boleh mem-parse CSV langsung, mengulang logika filter mentah, atau menyisipkan angka *hardcoded*.

**Empat Prinsip Utama DAL:**
1. **Immutabilitas (*Read-Only*):** Seluruh objek yang dikembalikan DAL dibekukan/bertipe `ReadonlyArray<T>` dan `Readonly<T>` agar komponen klien tidak pernah memutasi data bersama.
2. **Pemisahan Mutlak Nilai Mentah vs Format Tampilan:** DAL selalu mengembalikan nilai numerik murni (`nilai: number`) beserta representasi presisi sumber (`nilaiPresisiAsli: string`), sedangkan pemformatan lokal Indonesia (`15,78%`, `−2,60 pp`) dilakukan terpisah oleh modul `lib/data/formatters.ts` pada lapisan presentasi saja. **Dilarang keras** menggunakan string terformat sebagai masukan kalkulasi atau sumbu grafik.
3. **Nol Kalkulasi Ulang Temuan Wave 2:** Nilai tren rata-rata sederhana, peringkat, pergerakan peringkat, kesenjangan, korelasi, dan uji sensitivitas dibaca langsung dari keluaran tervalidasi Wave 2 (`data/analysis/*.csv` yang dikompilasi ke JSON).
4. **Deterministik & Dapat Diuji Unit:** Setiap fungsi DAL adalah fungsi murni (*pure deterministic query*) tanpa efek samping jaringan, sehingga mudah mencapai cakupan unit test `≥ 80%`.

---

## 2. Spesifikasi 11 Fungsi Reusable Wajib (`web/lib/data/`)

| No. | Nama Fungsi & Modul | Parameter Masukan | Tipe Kembalian (*Return Type*) | Tanggung Jawab, Pengurutan & Penanganan Galat/Null |
|---:|---|---|---|---|
| 1 | `loadFullDataset()`<br>`dataset-loader.ts` | *(tidak ada)* | `ReadonlyArray<IndicatorObservation>` (`225` item) | Memuat seluruh 225 observasi tervalidasi dari `generated/indicators.json`. Urutan baku: `indikator` → `tahun` naik (`2021–2025`) → `kodeWilayah` naik (`1801`–`1872`). Memicu `DataContractError` saat build jika jumlah `≠ 225`. |
| 2 | `getIndicators()`<br>`indicator-queries.ts` | *(tidak ada)* | `ReadonlyArray<IndicatorDescriptor>` (`3` item) | Mengembalikan katalog 3 indikator (`kemiskinan`, `pendidikan`, `kesehatan`) lengkap dengan nama resmi BPS, satuan sumber/tampilan/perubahan, `var_id`, warna aksen Wave 3A, arah peringkat (`asc`/`desc`), dan catatan seri metodologi. |
| 3 | `getAnnualObservations(indicator, year)`<br>`indicator-queries.ts` | `indicator: IndicatorSlug`, `year: ValidYear` (`2021..2025`) | `ReadonlyArray<RegionalObservation>` (`15` item) | Mengambil seluruh `15` observasi kabupaten/kota untuk 1 indikator & 1 tahun tertentu. Diurutkan default berdasarkan `kodeWilayah` naik (atau opsi `sortBy`). Mengembalikan *typed validation error* (atau fallback aman di klien) jika parameter di luar whitelist. |
| 4 | `getRegionalObservations(regionCode, indicator?)`<br>`indicator-queries.ts` | `regionCode: RegionCode` (`'1801'..'1872'`), `indicator?: IndicatorSlug` | `ReadonlyArray<IndicatorObservation>` (`5` atau `15` item) | Mengambil riwayat longitudinal `2021–2025` untuk 1 kabupaten/kota (pada 1 indikator atau seluruh 3 indikator). Diurutkan menurut `tahun` naik (`2021 → 2025`). Jika `regionCode` tidak valid, mengembalikan `null` / array kosong dengan status validasi jelas (tidak melempar *crash* UI). |
| 5 | `getLatestYearValues(indicator?)`<br>`indicator-queries.ts` | `indicator?: IndicatorSlug` | `ReadonlyArray<LatestYearSummary>` | Mengambil ringkasan tahun referensi terbaru tervalidasi (`2025`) dari `annual_summary.csv` + `indicator_extremes.csv`: `meanSederhana` (beserta label eksplisit non-tertimbang), `median`, `min` (+wilayah), `max` (+wilayah), `rentang`, dan `deltaMean2021To2025`. |
| 6 | `getRegionalRankings(indicator, year, order?)`<br>`indicator-queries.ts` | `indicator: IndicatorSlug`, `year: ValidYear`, `order?: 'rank-asc' \| 'value-desc' \| 'value-asc'` | `ReadonlyArray<RegionalRankingRow>` (`15` item) | Membaca peringkat tervalidasi dari `regional_ranking.csv` & `ranking_movement.csv` (mempertahankan nilai `peringkat: number` *float* untuk penanganan *tie average rank* dan arah resmi: Kemiskinan terendah = `#1`, RLS/UHH tertinggi = `#1`). Tie-breaker deterministik: `kabupatenKota` abjad A–Z. |
| 7 | `getAnnualTrends(indicator)`<br>`indicator-queries.ts` | `indicator: IndicatorSlug` | `ReadonlyArray<AnnualTrendPoint>` (`5` item: `2021–2025`) | Membaca seri tren tahunan dari `poverty_trend.csv` / `education_trend.csv` / `health_trend.csv` mencakup `tahun`, `mean`, `median`, `minimum`, `maksimum`, `minWilayah`, `maxWilayah`, `rentang`, dan perubahan YoY. Diurutkan `tahun` naik. |
| 8 | `getIndicatorChanges(indicator)`<br>`indicator-queries.ts` | `indicator: IndicatorSlug` | `{ changes: ReadonlyArray<RegionalChangeRow>; gapSeries: ReadonlyArray<RegionalGapPoint> }` | Membaca perubahan absolut & relatif `2021–2025` per wilayah (`regional_indicator_changes.csv` + `regional_classification.csv`, diurutkan dari magnitudo perubahan terbesar) serta seri rentang tahunan (`regional_gap.csv`). |
| 9 | `getCorrelationOutputs(mode, year?)`<br>`correlation-queries.ts` | `mode: 'pooled' \| 'annual' \| 'change'`, `year?: ValidYear` *(wajib saat `mode === 'annual'`)* | `CorrelationBundle` | Mengembalikan hasil tervalidasi Wave 2D (`pooled_correlation.csv`, `annual_correlation.csv`, `change_correlation.csv`, `correlation_diagnostics.csv`, `correlation_sensitivity.csv`, dan daftar flag `outlier_check.csv`) beserta 6 catatan keterbatasan wajib. |
| 10 | `getDatasetMetadata()`<br>`metadata-queries.ts` | *(tidak ada)* | `Readonly<PublicDatasetMetadata>` | Mengembalikan `datasetVersion`, `referencePeriodTabular ('2021–2025')`, `referencePeriodMap ('2025')`, `lastVerifiedDate ('2026-11-26')`, `sourceSha256Map`, kamus data, dan *crosswalk* 15 wilayah (`region_name_mapping.csv`). |
| 11 | `getDataSourceAttribution(scope)`<br>`metadata-queries.ts` | `scope: 'global' \| IndicatorSlug \| 'geospatial'` | `Readonly<SourceAttributionInfo>` | Mengembalikan teks sitasi resmi BPS (`domain_id=1800`, `var_id`), tautan portal BPS/Wilkerstat, teks penyangkalan independen Gate 1, dan penyangkalan batas statistik Wilkerstat (untuk `scope === 'geospatial'`). |

---

## 3. Penanganan Galat, Null, dan Pengurutan Deterministik

1. **Penanganan Galat Build-Time vs Runtime:**
   - Saat SSG build (*Server Component*), kegagalan kontrak data (`missing indicator`, `count !== 225`) melempar `DataContractError` sehingga build berhenti (*fail-closed*).
   - Saat interaksi klien (*filter/URL query*), masukan tidak valid tidak melempar *unhandled exception*; fungsi validasi mengembalikan `{ ok: false, reason, fallbackValue }` agar UI menampilkan pesan santun dan jatuh balik aman.
2. **Penanganan Null:** Tidak ada koersi `Number(val) || 0` di seluruh DAL. Nilai kosong selalu diuji secara eksplisit (`val === null || val === undefined || Number.isNaN(val)`).
3. **Pengurutan Deterministik:** Seluruh operasi sortir pada DAL memakai *pure copy* (`[...rows].sort(...)`) dengan *secondary tie-breaker* nama kabupaten/kota (`localeCompare('id-ID')`) agar hasil render Server dan Client selalu 100% identik (*zero React hydration mismatch*).

---

## 4. Lapisan Pemformatan Terpisah (`web/lib/data/formatters.ts`)

Seluruh fungsi pemformatan hanya dipanggil pada lapisan komponen tampilan (`components/`) atau callback tooltip ECharts/Leaflet:

| Fungsi Formatter | Masukan Mentah | Keluaran Terformat (`id-ID`) | Catatan Penting |
|---|---|---|---|
| `formatIdDecimal(value, digits = 2)` | `10.1` / `null` | `"10,10"` / `"Tidak tersedia"` | Selalu menjaga 2 desimal (`minimumFractionDigits: 2`), tidak pernah menampilkan `"0,00"` untuk `null` |
| `formatIndicatorValue(value, unit)` | `15.78, 'persen'` \| `11.19, 'tahun'` | `"15,78%"` \| `"11,19 tahun"` | Konsisten dengan `BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md` |
| `formatIndicatorDelta(delta, indicator)` | `-2.601333, 'kemiskinan'` \| `0.36, 'pendidikan'` | `"−2,60 pp"` \| `"+0,36 tahun"` | Memakai minus tipografis `U+2212` (`−`) dan satuan `pp` khusus perubahan kemiskinan |
| `formatCorrelationCoef(r, digits = 3)` | `-0.436123` \| `0.676533` | `"−0,436"` \| `"+0,677"` | Selalu menampilkan tanda `+` / `−` eksplisit |
| `formatPValue(p)` | `0.0000918` \| `0.05525` | `"p < 0,001"` \| `"p = 0,055"` | Mencegah tampilan keliru `"p = 0,000"` |
| `formatRankDisplay(rank)` | `1.0` \| `6.5` | `"#1"` \| `"#6,5 (seri)"` | Mendukung *average rank* bila ada nilai seri pada tahun tertentu |
