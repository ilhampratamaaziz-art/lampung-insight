# Pengujian Integrasi Data — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/DATA_INTEGRATION_TESTS.md`  
**Runner Pengujian:** `web/scripts/run-data-tests.mjs` (`npm.cmd run test:data`)  
**Suite Pengujian:** `web/tests/data-integration.test.mjs`  
**Mesin Pengujian:** `node:test` + `node:assert/strict` bawaan Node.js + API kompilator `typescript@5.9.3` (tanpa menambah dependensi runtime maupun tumpukan pengujian berat sebelum Wave 4G).

---

## 1. Strategi Isolasi & Eksekusi TypeScript

Agar kode TypeScript aktual di `web/lib/data/*.ts` (termasuk DAL dan mesin validasi 8 gerbang `validate-data.ts`) benar-benar dieksekusi dalam pengujian:

1. `web/scripts/run-data-tests.mjs` mentranspilasi `web/lib/data/*.ts` ke direktori sementara sistem operasi (`os.tmpdir()/lampung-insight-dal-test-*`).
2. `node --test tests/data-integration.test.mjs` dijalankan terhadap modul terkompilasi tersebut dan terhadap CLI `web/scripts/validate-data.mjs`.
3. Seluruh uji negatif menggunakan *fixture* memori atau direktori sementara terisolasi (`os.tmpdir()`) dan **tidak pernah menyentuh berkas produksi di `data/`**.
4. Direktori sementara dibersihkan otomatis pada blok `finally`.

---

## 2. Cakupan Lima Kelompok Pengujian (21 Kasus Uji)

| Kelompok | Jumlah Tes | Skenario yang Diuji | Hasil |
|---|---:|---|---|
| **14.1 Valid dataset acceptance** | `1` | Dataset otoritatif 225 observasi (15 wilayah, 5 tahun, 3 indikator × 75) lulus 8/8 gerbang dengan 0 galat | **PASS (1/1)** |
| **14.2 Invalid dataset rejection** | `12` | 10 kasus negatif wajib (field kosong/blank nilai tidak jadi 0, duplikat kombinasi, tahun masa depan & desimal, nilai non-numerik, kemiskinan >100 & <0, sumber kosong, wilayah tidak dikenal, indikator tidak disetujui, satuan salah, total baris 224) + verifikasi Gate 5 tidak memaksakan batas sewenang-wenang untuk RLS/UHH + verifikasi Gate 8 menolak raw JSON, path lokal Windows `C:\Users\...`, API key, dan injeksi formula CSV `=SUM(A1)` | **PASS (12/12)** |
| **14.3 DAL behavior** | `4` | Query penuh, per indikator, per tahun, per wilayah, gabungan indikator+tahun & wilayah+indikator, pelestarian presisi `"10.10"` Tanggamus, penanganan eksplisit `unsupported_indicator` / `unknown_region` / `unavailable_year`, statistik deskriptif cocok Wave 2E (mean 2025 `9.546`, min `5.92` Mesuji, maks `15.78` Lampung Utara, range `9.86`, perubahan Pesawaran `−4,18 pp`), penanganan input kosong `null`, pemformatan `id-ID`, serta imutabilitas *deepFreeze* | **PASS (4/4)** |
| **14.4 Geographic 2025 behavior** | `1` | `FeatureCollection`, 15 fitur `MultiPolygon` dalam bounding box Lampung WGS84, 15 kode BPS eksak tanpa duplikat, 45 nilai 2025 cocok 0,00 selisih dengan CSV utama, normalisasi kode PUM Pringsewu `"18.10"`, dan kehadiran penyangkalan Wilkerstat | **PASS (1/1)** |
| **14.5 Build fail-closed & reproducibility** | `3` | CLI `validate-data.mjs` keluar kode `0` pada workspace valid; 2 kali eksekusi `prepareData` ke direktori terpisah menghasilkan SHA-256 identik byte-per-byte untuk seluruh 8 berkas; CLI keluar kode non-nol (`1`) dan melaporkan gerbang gagal (`G1`, `G5`, dll.) pada fixture rusak terisolasi | **PASS (3/3)** |

**Ringkasan Eksekusi Aktual:** `21/21` lulus (`0` gagal, `0` dilewati, durasi `867.29 ms`).

---

## 3. Temuan Nyata yang Ditangkap Pengujian

Saat eksekusi pertama suite 14.2, uji negatif kebocoran path lokal mendeteksi bahwa pola regex awal hanya menangkap satu backslash (`C:\Users\`), padahal serialisasi JSON menggandakan backslash (`C:\\Users\\`). Pola pada `web/lib/data/validate-data.ts` dan `web/scripts/validate-data.mjs` segera diperkuat menjadi `/[A-Za-z]:\\{1,2}Users\\{1,2}|[A-Za-z]:\/Users\//i` (beserta penanganan tanda kutip JSON pada `BPS_API_KEY`), lalu seluruh 21/21 tes lulus.

---

## 4. Cara Menjalankan

```powershell
Set-Location C:\Users\LENOVO\Downloads\UIN2\lampung-insight\web
npm.cmd run test:data
```
