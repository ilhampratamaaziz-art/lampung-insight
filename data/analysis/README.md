# Catatan Arsip Analisis (`data/analysis/`)

Direktori ini berisi artefak keluaran Analisis Eksplorasi Data (EDA) historis Gelombang 2 yang dipertahankan **tanpa modifikasi** sebagai arsip baseline proyek.

## Status Khusus `change_correlation.csv`

- **Berkas:** `data/analysis/change_correlation.csv`
- **SHA-256 (dipertahankan utuh):** `d5ae625539dfef31a6afa9c80769d0c79d6f5f4b497c7b19302868558ec589a7`
- **Status publikasi:** **Tidak dipublikasikan** ke `web/public/` maupun hasil build `web/out/`, sehingga tidak disajikan kepada pengguna akhir di situs produksi `https://lampung-insight.pages.dev/`.

### Mengapa Nilai Spearman di `change_correlation.csv` Berbeda dari Angka Produksi?

1. **Perhitungan arsip (`change_correlation.csv`):** Perubahan 2021–2025 (`nilai_2025 - nilai_2021`) pada n = 15 kabupaten/kota dihitung menggunakan aritmetika floating-point biner IEEE-754 tanpa penskalaan desimal. Akibat kesalahan pembulatan biner orde ~10⁻¹⁶, pasangan selisih desimal 2 angka yang secara matematis identik (misalnya `11,19 − 10,97 = 0,22` dan `7,30 − 7,08 = 0,22` pada RLS) terbaca sebagai nilai yang sedikit berbeda sehingga memecah *tie* saat pemeringkatan Spearman.
2. **Perhitungan produksi aplikasi web & asisten AI:** Seluruh halaman web, data turunan yang dapat diunduh (`web/public/data/derived/`), serta mesin statistik asisten AI (`web/lib/ai/statistical-engine.ts`) menggunakan perhitungan terpadu dari `web/scripts/compute-derived-analytics.mjs` dengan **pengurangan desimal eksak berbasis 10** (`Math.round(nilai * 100)`) dan **peringkat rata-rata pecahan (*fractional midranks*)** untuk nilai seri (*ties*).

### Perbandingan Nilai Korelasi Perubahan 2021–2025 (n = 15)

| Pasangan Indikator | Pearson `r` (Identik) | Spearman `rho` Arsip IEEE-754 (`change_correlation.csv`) | Spearman `rho` Produksi (Desimal Eksak + *Midranks*) |
| :--- | :---: | :---: | :---: |
| Kemiskinan – RLS (Metode Baru) | `−0,0261` | `−0,1321` (`-0.13214285714285715`) | **`−0,1234`** |
| Kemiskinan – UHH (LF SP2020) | `+0,1881` | `+0,1573` (`0.15728335145535713`) | **`+0,1541`** |
| RLS (Metode Baru) – UHH (LF SP2020) | `−0,2755` | `−0,2860` (`-0.28596972991883113`) | **`−0,2962`** |

### Kebijakan Immutability

Sesuai keputusan konservasi baseline, `data/analysis/change_correlation.csv` dan seluruh 91 berkas baseline historis (termasuk dataset utama BPS 225 observasi `data/processed/lampung_insight_dataset.csv` dengan SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`) **tidak diubah**. Untuk keperluan audit, reproduksibilitas, dan analisis publik terbaru, gunakan keluaran turunan terpadu di `web/public/data/derived/lampung_derived_analytics_2021_2025.json`.
