# Laporan Validasi 8 Gerbang Pra-Build — Lampung Insight (Wave 4C)

**Dokumen:** `BPS_WAVE_4C_VALIDATION_REPORT.md`  
**Fase:** Wave 4C — Fase 5 & 6 (Validation Gates & Geographic Integration)  
**Tanggal Validasi:** 26 November 2026  
**Perintah Eksekusi:** `npm.cmd run data:validate` (`node scripts/validate-data.mjs`)  
**Status Akhir Validasi:** **LOLOS (`8/8` gerbang lulus, `0` temuan fatal)**

---

## 1. Hasil Eksekusi Delapan Gerbang *Fail-Closed*

| Gerbang | Nama Gerbang | Status | Ringkasan Hasil Aktual |
|---|---|---|---|
| **G1** | *File and Source Integrity* | **PASS** | Seluruh `14` berkas sumber otoritatif (CSV terpadu, 3 CSV validasi individual, `metadata.json`, 6 raw JSON BPS, raw & repaired Wilkerstat GeoJSON, `region_name_mapping.csv`) ada, terbaca, dan cocok 100% SHA-256 baseline. |
| **G2** | *Schema Integrity* | **PASS** | Header tepat 6 kolom baku (`kabupaten_kota,tahun,indikator,nilai,satuan,sumber`), seluruh `225` baris memiliki tepat 6 kolom, nol sel kosong/null, tipe tahun integer dan nilai numerik valid. |
| **G3** | *Observation Integrity* | **PASS** | Tepat `225` observasi, `15` wilayah kanonik, `5` tahun (`2021–2025`), `3` indikator resmi BPS, dan tepat `75` observasi per indikator (`75` kemiskinan, `75` RLS, `75` UHH). |
| **G4** | *Uniqueness and Completeness* | **PASS** | `0` duplikat kunci `(kabupaten_kota, tahun, indikator)`, `0` kombinasi hilang (`15 × 5 × 3 = 225` lengkap), dan paritas silang `225/225` cocok 100% terhadap `kemiskinan_validation.csv`, `rls_validation.csv`, dan `ahh_validation.csv`. |
| **G5** | *Numeric and Domain Integrity* | **PASS** | Seluruh `225` nilai numerik terhingga (nol `NaN`/Infinity), persentase kemiskinan berada dalam `0–100%` (`5.92`–`19.63`), tahun integer `≤ 2026`, satuan 1:1 sesuai indikator (`persen` untuk kemiskinan, `tahun` untuk RLS & UHH), tanpa batas numerik sewenang-wenang untuk RLS/UHH. |
| **G6** | *Metadata and Provenance Integrity* | **PASS** | Seluruh `225` baris memuat sumber BPS non-kosong (domain `1800`, `var_id` `36`/`243`/`241`, metodologi `LF SP2020` pada UHH) dan `metadata-public.json` memuat atribusi BPS, 3 indikator, serta penyangkalan Wilkerstat. |
| **G7** | *Geographic Integrity* | **PASS** | `web/public/geojson/lampung_indicators_2025.geojson` memuat tepat `15` fitur `MultiPolygon` (`EPSG:4326`), `15` kode 4 digit BPS unik cocok crosswalk `1801`–`1872`, tahun terkunci `2025`, seluruh `45/45` nilai indikator 2025 cocok eksak (selisih `0.00`) dengan CSV utama, dan penyangkalan batas statistik hadir. |
| **G8** | *Public Asset and Build Integrity* | **PASS** | Seluruh `4` aset publik dan `4` berkas JSON terkompilasi hadir; CSV publik identik byte-per-byte (`fbc47752...`) dengan sumber; `0` injeksi formula spreadsheet; `0` berkas raw/internal di `web/public/`; `0` kebocoran kredensial, API key, atau path lokal mesin. |

---

## 2. Verifikasi Kepatuhan Indikator & Metodologi

| Indikator | `var_id` | Satuan Sumber | Observasi | Rentang Aktual | Penjaga Metodologi |
|---|---:|---|---:|---|---|
| `Persentase Penduduk Miskin` | `36` | `persen` | `75` | `5.92` – `19.63` | Seri Maret; menolak campuran September & `var_id=34` |
| `Rata-rata Lama Sekolah (Metode Baru)` | `243` | `tahun` | `75` | `7.08` – `11.19` | Metode Baru; menolak `var_id=44` |
| `Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)` | `241` | `tahun` | `75` | `73.40` – `75.86` | LF SP2020; menolak SP2010 `var_id=43` |

---

## 3. Verifikasi Perilaku *Fail-Closed* (Uji Negatif)

1. Pengujian mesin TypeScript (`web/lib/data/validate-data.ts`) menolak seluruh **10 skenario korup wajib** (field hilang/kosong, duplikat, tahun invalid, non-numerik, kemiskinan >100 & <0, sumber kosong, wilayah tidak dikenal, indikator tidak disetujui, satuan salah, jumlah baris 224) serta kebocoran aset publik (raw JSON, path lokal Windows, API key, injeksi formula CSV `=SUM(A1)`).
2. Pengujian proses CLI (`node scripts/validate-data.mjs --data-root <tempFixture>`) pada fixture rusak terisolasi di direktori temp OS menghasilkan **exit code `1`** (bukan `0`) dan secara eksplisit melaporkan gerbang yang gagal (`G1`, `G5`, dll.) beserta pesan remediasi, membuktikan bahwa kegagalan validasi akan menghentikan `npm run build`.
