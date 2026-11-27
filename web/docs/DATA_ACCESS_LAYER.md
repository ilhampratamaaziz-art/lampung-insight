# Lapisan Akses Data (*Data Access Layer*) — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/DATA_ACCESS_LAYER.md`  
**Lokasi Modul:** `web/lib/data/`  
**Entry Point Publik:** `web/lib/data/index.ts` (`import { ... } from "@/lib/data"`)

---

## 1. Arsitektur Modular Baca-Saja

Lapisan Akses Data (DAL) dirancang sebagai lapisan baca-saja (*read-only*) yang deterministik dan kompatibel penuh dengan Next.js Static Export (`output: "export"`). Seluruh halaman masa depan (Wave 4D–4F: Beranda, Kemiskinan, Pendidikan, Kesehatan, Peta Interaktif, Analisis Data, Metodologi) wajib mengakses data melalui modul ini tanpa mem-parse CSV secara langsung di komponen halaman.

| Modul | Tanggung Jawab |
|---|---|
| `web/lib/data/constants.ts` | Enumerasi tertutup 3 indikator, 15 wilayah crosswalk BPS, 5 tahun (`2021–2025`), baseline SHA-256, dan teks penyangkalan Wilkerstat |
| `web/lib/data/csv-parser.ts` | Parser CSV RFC 4180 (penanganan UTF-8 BOM, koma dalam tanda kutip, kutip ganda) dan pemindai injeksi formula spreadsheet |
| `web/lib/data/dataset.ts` | Pemuat berkas JSON terkompilasi dari `web/lib/data/generated/` dengan pembekuan mendalam (*deepFreeze*) |
| `web/lib/data/indicators.ts` | Lookup definisi indikator berdasarkan `IndicatorId`, nama resmi BPS, maupun `routeSlug` Wave 3D.3 |
| `web/lib/data/regions.ts` | Lookup crosswalk 15 kabupaten/kota (`1801`–`1872`) dan ringkasan atribut geospasial 2025 |
| `web/lib/data/metadata.ts` | Akses metadata publik tersanitasi, provenance sumber BPS, atribusi, penyangkalan Wilkerstat, keterbatasan, dan katalog unduhan |
| `web/lib/data/queries.ts` | API query deterministik atas 225 observasi |
| `web/lib/data/statistics.ts` | Utilitas statistik deskriptif dasar (mean sederhana, min, maks, rentang, observasi terbaru, perbandingan dua tahun) |
| `web/lib/data/formatters.ts` | Utilitas pemformatan tampilan lokal Indonesia (`id-ID`, tanda minus tipografis `−`, label `"Tidak tersedia"`) terpisah dari nilai numerik mentah |
| `web/lib/data/validate-data.ts` | Mesin validasi murni 8 gerbang *fail-closed* |

---

## 2. Daftar Kemampuan Query (`web/lib/data/queries.ts`)

| Fungsi | Kegunaan | Perilaku Saat Input Tidak Valid / Tidak Tersedia |
|---|---|---|
| `getAllObservations()` | Mengembalikan seluruh 225 observasi | `status: "ok"`, `count: 225` |
| `getObservationsByIndicator(indicator)` | Mengambil 75 observasi untuk 1 indikator (`kemiskinan`/`rls`/`uhh` atau nama resmi BPS) | `status: "unsupported_indicator"`, `data: []`, `count: 0` |
| `getObservationsByYear(year)` | Mengambil 45 observasi untuk 1 tahun (`2021–2025`) | `status: "unavailable_year"`, `data: []` (tidak pernah mengganti tahun terdekat) |
| `getObservationsByRegion(regionName)` | Mengambil 15 observasi untuk 1 wilayah kanonik | `status: "unknown_region"`, `data: []` (tidak melakukan *fuzzy matching*) |
| `getObservationsByIndicatorAndYear(indicator, year)` | Mengambil 15 observasi untuk kombinasi indikator + tahun | Mengembalikan status eksplisit bila indikator atau tahun tidak valid |
| `getObservationsByRegionAndIndicator(regionName, indicator)` | Mengambil deret waktu 5 tahun terurut kronologis (`2021–2025`) | Mengembalikan status eksplisit bila wilayah atau indikator tidak valid |
| `getObservation(regionName, indicator, year)` | Mengambil tepat 1 observasi | Membedakan `"ok"`, `"missing_value"`, `"unavailable_year"`, `"unknown_region"`, `"unsupported_indicator"` |
| `getAvailableYears()` | Mengembalikan `[2021, 2022, 2023, 2024, 2025]` | Array beku (*frozen*) |
| `getAvailableRegions()` | Mengembalikan 15 nama kabupaten/kota kanonik | Array beku (*frozen*) |
| `getDatasetSummary()` | Mengembalikan ringkasan jumlah observasi, rentang min/maks, versi, dan SHA-256 sumber | Objek beku (*frozen*) |

---

## 3. Utilitas Statistik Deskriptif (`web/lib/data/statistics.ts`)

Fungsi yang disediakan dibatasi secara ketat pada statistik deskriptif generik:
- `calculateMean(values)` — rata-rata aritmetika sederhana (**bukan** agregat provinsi berbobot jumlah penduduk); mengembalikan `null` bila input kosong atau seluruhnya `null`.
- `calculateMin(values)`, `calculateMax(values)`, `calculateRange(values)` — ekstrem dan rentang deskriptif `max - min` (mengembalikan `null` untuk input kosong).
- `summarizeObservations(records)` — meringkas `count`, `validCount`, `missingCount`, `mean`, `min`, `max`, `range`, `minRegions`, `maxRegions`.
- `getLatestObservation(regionName, indicator)` — mengambil observasi tahun terbaru yang memiliki nilai terhingga.
- `compareYears(regionName, indicator, fromYear, toYear)` & `compareWithPreviousYear(regionName, indicator, targetYear)` — menghitung selisih absolut `toValue - fromValue` **hanya jika kedua tahun tersedia** (contoh: `compareWithPreviousYear(..., 2021)` mengembalikan `status: "unavailable"` karena tahun 2020 di luar cakupan).

**Tidak diimplementasikan secara sengaja:** statistik inferensial, uji hipotesis, regresi, pemodelan kausal, atau penghitungan ulang analitik korelasi Wave 2E.

---

## 4. Jaminan Baca-Saja & Pemisahan Presentasi

- Seluruh objek yang dimuat dari `web/lib/data/generated/*.json` dibekukan secara rekursif (`deepFreeze`), dan setiap fungsi query mengembalikan koleksi `Object.freeze(...)`. Percobaan mutasi pada data yang dikembalikan akan melempar `TypeError`.
- DAL tidak pernah menulis ke `data/`, tidak pernah memodifikasi berkas CSV/JSON, dan tidak membutuhkan *runtime fetch* ke layanan eksternal.
- Pemformatan `id-ID` (`formatIdNumber`, `formatIndicatorValue`, `formatIndicatorChange`) dipisahkan di `formatters.ts` sehingga nilai numerik mentah untuk visualisasi masa depan tidak pernah terkontaminasi string tampilan.
