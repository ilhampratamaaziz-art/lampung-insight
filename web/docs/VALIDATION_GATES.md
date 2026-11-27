# Delapan Gerbang Validasi Pra-Build (*Fail-Closed*) — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/VALIDATION_GATES.md`  
**Mesin Validasi TypeScript:** `web/lib/data/validate-data.ts`  
**Runner Pra-Build CLI:** `web/scripts/validate-data.mjs`  
**Integrasi Build:** `package.json` → `"build": "npm run data:prepare && npm run data:validate && next build"`

---

## 1. Prinsip *Fail-Closed*

Seluruh 8 gerbang validasi dieksekusi otomatis setiap kali `npm.cmd run build` (atau `npm.cmd run data:validate`) dijalankan. Prinsip operasional wajib:

1. **Keluar Non-Nol (`process.exit(1)`):** Kegagalan pada satu gerbang saja langsung menghentikan `next build`.
2. **Tanpa Penurunan Tingkat (*No Downgrade*):** Kegagalan gerbang tidak pernah diturunkan menjadi peringatan (*warning*).
3. **Tanpa Perbaikan Diam-Diam (*No Silent Repair*):** Mesin validasi tidak pernah mengisi nilai hilang dengan nol, tidak membulatkan angka, dan tidak mengganti sumber data.
4. **Diagnostik Terstruktur:** Setiap kegagalan melaporkan kode gerbang (`G1`–`G8`), nama berkas, referensi baris/fitur (`recordRef`), penyebab, dan langkah remediasi.

---

## 2. Spesifikasi Delapan Gerbang Validasi

| Gerbang | Nama Gerbang | Pemeriksaan Inti | Kondisi Gagal (*Fail-Closed*) |
|---|---|---|---|
| **G1** | *File and Source Integrity* | Keberadaan, keterbacaan, dan kecocokan SHA-256 seluruh 14 berkas sumber otoritatif (CSV terpadu, 3 CSV validasi individual, `metadata.json`, 6 raw JSON BPS, raw & repaired Wilkerstat GeoJSON, `region_name_mapping.csv`) | Berkas hilang, tidak terbaca, atau SHA-256 tidak cocok baseline |
| **G2** | *Schema Integrity* | Urutan eksak 6 header kanonik (`kabupaten_kota,tahun,indikator,nilai,satuan,sumber`), tepat 6 kolom per baris, seluruh string wajib non-kosong, `tahun` integer valid, `nilai` numerik non-kosong | Header berubah, jumlah kolom salah, sel kosong/null, tahun/nilai malformat |
| **G3** | *Observation Integrity* | Tepat `225` baris, `15` wilayah kanonik, `5` tahun (`2021–2025`), `3` indikator disetujui, dan tepat `75` observasi per indikator | Total ≠ 225, wilayah tidak dikenal, indikator tidak disetujui, atau jumlah per indikator ≠ 75 |
| **G4** | *Uniqueness and Completeness* | `0` duplikat kunci `(kabupaten_kota, tahun, indikator)`, kelengkapan matriks Kartesian `15 × 5 × 3 = 225`, serta paritas silang 100% terhadap `kemiskinan_validation.csv`, `rls_validation.csv`, dan `ahh_validation.csv` | Ditemukan duplikat, kombinasi hilang, atau selisih terhadap CSV validasi individual |
| **G5** | *Numeric and Domain Integrity* | Nilai numerik terhingga (`Number.isFinite`, nol `NaN`/`Infinity`), persentase kemiskinan dalam `0–100`, tahun integer `≤` tahun build aktual, dan satuan 1:1 per indikator (`persen` / `tahun`). **Tanpa batas numerik sewenang-wenang untuk RLS maupun UHH.** | Nilai non-terhingga, kemiskinan `< 0` atau `> 100`, tahun melebihi tahun build, atau satuan salah |
| **G6** | *Metadata and Provenance Integrity* | Setiap baris memiliki `sumber` non-kosong yang merujuk domain `1800`, `var_id` tepat (`36`, `243`, `241`), metodologi `LF SP2020` pada UHH, serta kelengkapan atribusi & metadata publik | Sumber baris kosong, `var_id` salah, metodologi UHH hilang, atau atribusi publik kosong |
| **G7** | *Geographic Integrity* | `web/public/geojson/lampung_indicators_2025.geojson` bertipe `FeatureCollection`, tepat `15` fitur `MultiPolygon`, kode BPS 4 digit cocok crosswalk `1801`–`1872` tanpa duplikasi, tahun terkunci pada `2025`, seluruh `45` nilai indikator 2025 cocok eksak dengan CSV utama, dan penyangkalan batas statistik Wilkerstat hadir | Fitur ≠ 15, geometri tidak valid, kode/nama wilayah tidak cocok, nilai 2025 meleset, tahun ≠ 2025, atau penyangkalan hilang |
| **G8** | *Public Asset and Build Integrity* | Kehadiran 4 aset publik wajib dan 4 berkas JSON terkompilasi, CSV publik identik byte-per-byte dengan CSV sumber, bebas injeksi formula spreadsheet (`=`, `+`, `-`, `@`), bebas `data/raw/` / `*_raw.json`, bebas kredensial/API key, dan bebas path lokal mesin (`C:\Users\...`, `/Users/...`) | Aset hilang, CSV divergen, terdeteksi injeksi formula, berkas raw masuk `public/`, atau kebocoran rahasia/path lokal |

---

## 3. Penyelarasan dengan Wave 3D.3 (`BPS_WAVE_3D3_DATA_CONTRACT.md`)

Seluruh persyaratan 8 gerbang pada `BPS_WAVE_3D3_DATA_CONTRACT.md` (termasuk paritas silang 3 CSV validasi individual dan penguncian peta pada tahun `2025`) telah terintegrasi penuh ke dalam struktur 8 gerbang Wave 4C Bagian 11. Sesuai mandat eksplisit Wave 4C Bagian 11 Gate 5, batas ilustratif sewenang-wenang untuk RLS (`0..25`) dan UHH (`40..100`) tidak diberlakukan agar validasi tetap selaras dengan metodologi resmi BPS (`BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` baris 92).

---

## 4. Cara Menjalankan Secara Manual

```powershell
Set-Location C:\Users\LENOVO\Downloads\UIN2\lampung-insight\web
npm.cmd run data:prepare
npm.cmd run data:validate
```

Untuk keluaran JSON terstruktur (mis. integrasi CI):

```powershell
node scripts/validate-data.mjs --json
```
