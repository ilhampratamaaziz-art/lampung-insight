# Kontrak Data Aplikasi — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/DATA_CONTRACT.md`  
**Implementasi Sumber:** `web/types/data.types.ts`, `web/types/metadata.types.ts`, `web/lib/data/constants.ts`  
**Versi Dataset:** `v1.0.0-bps2021_2025-geo2025_1`  
**Kebijakan Tipe:** TypeScript ketat (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`), **nol `any`**.

---

## 1. Sumber Kebenaran Tunggal (*Single Source of Truth*)

Satu-satunya sumber kebenaran statistik terpadu adalah berkas baca-saja:

- `data/processed/lampung_insight_dataset.csv` (`225` observasi, `27,930` B, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`).

Seluruh tipe kontrak pada `web/types/data.types.ts` dan `web/types/metadata.types.ts` memodelkan skema tervalidasi tersebut secara setia tanpa pembulatan, tanpa transformasi nilai tersembunyi, dan tanpa mengganti nilai kosong menjadi nol.

---

## 2. Skema Enam Kolom Kanonik (`DatasetRecord`)

| Field Kanonik | Tipe TypeScript | Wajib | Boleh Null | Aturan Kontrak |
|---|---|---:|---:|---|
| `kabupaten_kota` | `RegionName` (`string`) | Ya | Tidak | Enumerasi tertutup tepat 15 kabupaten/kota Provinsi Lampung |
| `tahun` | `ApprovedYear` (`2021 \| 2022 \| 2023 \| 2024 \| 2025`) | Ya | Tidak | Bilangan bulat 4 digit, tidak melebihi tahun aktual saat build |
| `indikator` | `OfficialIndicatorName` (`string`) | Ya | Tidak | Enumerasi tertutup tepat 3 nama resmi BPS |
| `nilai` | `number \| null` | Ya | Eksplisit | Numerik terhingga (`Number.isFinite`); `0` nilai hilang pada rilis v1 (`225/225` hadir) |
| `satuan` | `SourceUnit` (`"persen" \| "tahun"`) | Ya | Tidak | Terkunci 1:1 per indikator |
| `sumber` | `string` | Ya | Tidak | String non-kosong yang mempertahankan referensi domain `1800` dan `var_id` BPS |

Selain 6 kolom kanonik, `DatasetRecord` menyimpan 4 properti turunan baca-saja untuk *traceability* dan pelestarian presisi:
- `indicatorId`: `IndicatorId` (`"kemiskinan" | "rls" | "uhh"`)
- `regionCode`: `RegionCode` (kode 4 digit BPS `"1801"`–`"1813"`, `"1871"`, `"1872"`)
- `rawValuePrecision`: `string | null` (mempertahankan string presisi asli, mis. `"10.10"`)
- `valueState`: `ObservationValueState` (`"present" | "missing" | "unavailable" | "invalid"`)

---

## 3. Pemisahan Eksplisit Status Nilai

Kontrak data membedakan empat kondisi secara tegas:

1. **Nilai valid hadir (`"present"`):** termasuk angka `0` apabila suatu saat merupakan nilai statistik sah.
2. **Nilai hilang sejati (`"missing"`):** direpresentasikan sebagai `nilai: null` (tidak pernah dikonversi menjadi `0`).
3. **Observasi tidak tersedia (`"unavailable"`):** kombinasi wilayah/tahun/indikator di luar cakupan dataset (mis. tahun `2020` atau `2026`), dikembalikan dengan status eksplisit `unavailable_year` / `unknown_region` / `unsupported_indicator`.
4. **Rekaman tidak valid (`"invalid"`):** format salah, non-numerik, atau melanggar kontrak; ditolak keras (*fail-closed*) oleh 8 gerbang validasi.

---

## 4. Pemetaan Indikator Resmi BPS (`IndicatorId` & `IndicatorDefinition`)

| `IndicatorId` | `routeSlug` (Wave 3D.3) | Nama Resmi BPS (`OfficialIndicatorName`) | `var_id` | Satuan Sumber | Satuan Tampilan | Metodologi / Larangan Substitusi |
|---|---|---|---:|---|---|---|
| `kemiskinan` | `kemiskinan` | `Persentase Penduduk Miskin` | `36` | `persen` | `%` | Seri Maret; dilarang campur September atau ganti dengan jumlah penduduk miskin (`var_id=34`) |
| `rls` | `pendidikan` | `Rata-rata Lama Sekolah (Metode Baru)` | `243` | `tahun` | `Tahun` | Metode Baru usia 25+; dilarang ganti dengan metode lama (`var_id=44`) atau HLS |
| `uhh` | `kesehatan` | `Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)` | `241` | `tahun` | `Tahun` | LF SP2020; dilarang ganti dengan seri SP2010 (`var_id=43`) |

---

## 5. Daftar Antarmuka Utama

- **`web/types/data.types.ts`:** `DatasetRecord`, `RawDatasetRow`, `IndicatorDefinition`, `RegionDefinition`, `IndicatorRangeSummary`, `DatasetSummary`, `QueryResult<T>`, `SingleObservationResult`, `DescriptiveStatsSummary`, `YearComparisonResult`, `ValidationIssue`, `ValidationGateResult`, `DataQualityMetrics`, `DataQualityResult`, `JoinedGeoFeatureProperties`, `JoinedGeoFeature`, `JoinedGeoFeatureCollection`, `GeneratedDatasetPayload`, `GeneratedGeoSummaryPayload`.
- **`web/types/metadata.types.ts`:** `DataSource`, `CrossCheckSample`, `IndicatorProvenance`, `GeographicProvenance`, `PublicDownloadCatalogEntry`, `DataMetadata`.

Seluruh properti menggunakan modifier `readonly` untuk menegakkan jaminan akses baca-saja (*read-only*).
