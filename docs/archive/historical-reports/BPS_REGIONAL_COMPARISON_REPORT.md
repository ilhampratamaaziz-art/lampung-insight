# Laporan Analisis Perbandingan Wilayah — Lampung Insight

**Tanggal analisis:** 26 November 2026  
**Dataset:** `data/processed/lampung_insight_dataset.csv`  
**Periode:** 2021–2025  
**Wilayah:** 15 kabupaten/kota  
**Status integritas:** dataset utama tidak berubah

## 1. Tujuan analisis

Membandingkan posisi relatif, perubahan peringkat, perubahan nilai, dan rentang maksimum–minimum untuk tiga indikator BPS Lampung. Setiap indikator dianalisis sendiri. Peringkat kemiskinan mengikuti aturan nilai lebih rendah = peringkat lebih baik; RLS dan UHH mengikuti nilai lebih tinggi = peringkat lebih baik. Peringkat antarindikator tidak dijumlahkan dan bukan ukuran kesejahteraan gabungan.

## 2. Metodologi

Pemeriksaan awal mengonfirmasi status Wave 2A **SIAP**, dataset memiliki 225 observasi dengan 15 wilayah, lima tahun, dan tiga indikator lengkap, serta hash sesuai dengan Wave 2B.

- Ranking dihitung terpisah untuk setiap indikator dan tahun dengan seluruh 15 wilayah.
- **Average rank** digunakan untuk nilai seri: jika nilai sama menempati beberapa posisi berurutan, masing-masing wilayah mendapat rata-rata posisi tersebut.
- Perubahan posisi dihitung sebagai `peringkat_2021 − peringkat_2025`. Angka positif berarti peringkat membaik (rank number mengecil), angka negatif berarti peringkat menurun, dan 0 berarti stabil. Rank number 1 adalah arah peringkat yang diprioritaskan oleh aturan tiap indikator.
- Perubahan nilai absolut = nilai 2025 − nilai 2021. Perubahan relatif = ((nilai_{2025} − nilai_{2021}) / nilai_{2021}) × 100%. Nilai awal seluruh wilayah bukan nol, sehingga perubahan relatif tersedia.
- Gap tahunan = nilai maksimum − nilai minimum di antara 15 wilayah pada tahun tersebut.
- Klasifikasi nilai menggunakan tanda perubahan absolut: negatif, positif, atau nol. Untuk kemiskinan labelnya menjelaskan arah nilai kemiskinan, bukan penilaian hasil kebijakan.

## 3. Ranking setiap indikator

Tabel berikut merangkum peringkat 1 dan peringkat 15 tiap tahun. Ranking lengkap 225 baris per indikator–wilayah–tahun tersedia di `regional_ranking.csv`.

| Indikator | Tahun | Peringkat 1 | Nilai | Peringkat 15 | Nilai |
|---|---:|---|---:|---|---:|
| Kemiskinan (terendah = 1) | 2021 | Mesuji | 7.54 | Lampung Utara | 19.63 |
| Kemiskinan (terendah = 1) | 2022 | Mesuji | 6.84 | Lampung Utara | 18.41 |
| Kemiskinan (terendah = 1) | 2023 | Mesuji | 6.73 | Lampung Utara | 17.17 |
| Kemiskinan (terendah = 1) | 2024 | Mesuji | 6.31 | Lampung Utara | 16.92 |
| Kemiskinan (terendah = 1) | 2025 | Mesuji | 5.92 | Lampung Utara | 15.78 |
| RLS (tertinggi = 1) | 2021 | Metro | 10.97 | Mesuji | 7.08 |
| RLS (tertinggi = 1) | 2022 | Metro | 10.98 | Mesuji | 7.09 |
| RLS (tertinggi = 1) | 2023 | Metro | 11.00 | Mesuji | 7.11 |
| RLS (tertinggi = 1) | 2024 | Metro | 11.01 | Mesuji | 7.21 |
| RLS (tertinggi = 1) | 2025 | Metro | 11.19 | Mesuji | 7.30 |
| UHH LF SP2020 (tertinggi = 1) | 2021 | Metro | 74.73 | Mesuji | 73.40 |
| UHH LF SP2020 (tertinggi = 1) | 2022 | Metro | 74.92 | Mesuji | 73.56 |
| UHH LF SP2020 (tertinggi = 1) | 2023 | Metro | 75.14 | Mesuji | 73.71 |
| UHH LF SP2020 (tertinggi = 1) | 2024 | Metro | 75.43 | Mesuji | 73.90 |
| UHH LF SP2020 (tertinggi = 1) | 2025 | Metro | 75.86 | Mesuji | 74.16 |

Nilai seri ditemukan pada empat kelompok indikator–tahun; sembilan baris wilayah terlibat. Average rank yang diberikan:

- RLS 2021: Pesawaran dan Way Kanan, nilai 7.71, rank 8.5.
- RLS 2022: Lampung Selatan, Tulang Bawang Barat, dan Way Kanan, nilai 7.72, rank 10.
- RLS 2023: Lampung Barat dan Lampung Utara, nilai 8.36, rank 5.5.
- UHH LF SP2020 2021: Lampung Barat dan Tulang Bawang, nilai 73.47, rank 12.5.

## 4. Perubahan peringkat 2021–2025

Perubahan positif adalah posisi yang membaik menurut arah peringkat masing-masing indikator. Perubahan ini relatif terhadap 15 wilayah dalam tahun yang dibandingkan.

| Indikator | Posisi membaik | Posisi menurun | Stabil | Perbaikan terbesar | Penurunan terbesar |
|---|---:|---:|---:|---|---|
| Kemiskinan | 3 | 5 | 7 | Pesawaran: rank 14 → 11 (+3) | Tanggamus: rank 7 → 10 (−3) |
| RLS | 2 | 4 | 9 | Lampung Tengah: rank 11 → 8 (+3) | Way Kanan: rank 8.5 → 11 (−2.5) |
| UHH LF SP2020 | 1 | 2 | 12 | Tulang Bawang: rank 12.5 → 11 (+1.5) | Pesawaran: rank 11 → 12 (−1) |

Wilayah dengan rank yang sama pada 2021 dan 2025:

- **Kemiskinan (7):** Bandar Lampung, Lampung Barat, Lampung Tengah, Lampung Utara, Mesuji, Pringsewu, Tulang Bawang.
- **RLS (9):** Bandar Lampung, Lampung Barat, Lampung Selatan, Lampung Timur, Mesuji, Metro, Tanggamus, Tulang Bawang, Tulang Bawang Barat.
- **UHH LF SP2020 (12):** Bandar Lampung, Lampung Selatan, Lampung Tengah, Lampung Timur, Lampung Utara, Mesuji, Metro, Pesisir Barat, Pringsewu, Tanggamus, Tulang Bawang Barat, Way Kanan.

Semua peringkat 2021 dan 2025, termasuk rank average, dapat ditelusuri pada `ranking_movement.csv`.

## 5. Perbandingan perubahan nilai antarwilayah

| Indikator | Wilayah | Nilai 2021 | Nilai 2025 | Perubahan absolut | Perubahan relatif |
|---|---|---:|---:|---:|---:|
| Kemiskinan | Pesawaran | 15.11 | 10.93 | −4.18 poin persentase | −27.663799% |
| Kemiskinan | Tulang Bawang Barat | 8.32 | 6.72 | −1.60 poin persentase | −19.230769% |
| RLS | Lampung Timur | 7.77 | 8.46 | +0.69 tahun | +8.880309% |
| RLS | Bandar Lampung | 10.95 | 11.11 | +0.16 tahun | +1.461187% |
| UHH LF SP2020 | Metro | 74.73 | 75.86 | +1.13 tahun | +1.512110% |
| UHH LF SP2020 | Pesisir Barat | 73.46 | 74.21 | +0.75 tahun | +1.020964% |

Semua 15 wilayah mengalami penurunan angka kemiskinan antara titik 2021 dan 2025. RLS dan UHH meningkat pada seluruh 15 wilayah. Ini adalah perubahan nilai dalam dataset; analisis tidak menghubungkannya dengan kebijakan atau penyebab tertentu. Nilai dan persentase perubahan semua wilayah terdapat di `regional_growth.csv`.

## 6. Analisis gap antarwilayah

Gap di bawah adalah selisih maksimum–minimum tahunan, bukan ukuran ketimpangan formal.

| Indikator | Gap 2021 | Gap 2022 | Gap 2023 | Gap 2024 | Gap 2025 | Perubahan 2021–2025 |
|---|---:|---:|---:|---:|---:|---:|
| Kemiskinan (poin persentase) | 12.09 | 11.57 | 10.44 | 10.61 | 9.86 | −2.23 |
| RLS (tahun) | 3.89 | 3.89 | 3.89 | 3.80 | 3.89 | 0.00 |
| UHH LF SP2020 (tahun) | 1.33 | 1.36 | 1.43 | 1.53 | 1.70 | +0.37 |

Nilai maksimum dan minimum tetap berasal dari Lampung Utara dan Mesuji untuk kemiskinan, serta Metro dan Mesuji untuk RLS dan UHH. Gap kemiskinan pada 2025 lebih kecil 2.23 poin persentase daripada pada 2021; gap RLS sama di kedua titik akhir; gap UHH lebih besar 0.37 tahun. Angka-angka ini menggambarkan rentang maksimum–minimum di dataset saja. Seluruh wilayah dan tahun tercatat pada `regional_gap.csv`.

## 7. Klasifikasi deskriptif per indikator

Klasifikasi menggunakan perubahan absolut nilai 2025 dibandingkan 2021, dengan batas nol:

- Kemiskinan: delta < 0 = **kemiskinan menurun**; delta > 0 = kemiskinan meningkat; delta = 0 = tetap.
- RLS: delta > 0 = **RLS meningkat**; delta < 0 = RLS menurun; delta = 0 = tetap.
- UHH LF SP2020: delta > 0 = **UHH meningkat**; delta < 0 = UHH menurun; delta = 0 = tetap.

Hasil: kemiskinan menurun pada 15 wilayah; RLS meningkat pada 15 wilayah; UHH meningkat pada 15 wilayah. Tidak ada wilayah dalam kategori meningkat untuk kemiskinan, menurun untuk RLS/UHH, atau tetap pada ketiga perbandingan titik akhir. Rincian tiap wilayah tersedia pada `regional_classification.csv`. Klasifikasi ini disajikan per indikator dan tidak membentuk kategori lintas indikator.

## 8. Temuan utama

### Fakta dari dataset

- Mesuji berada pada rank 1 kemiskinan setiap tahun; Lampung Utara berada pada rank 15.
- Metro berada pada rank 1 RLS dan UHH setiap tahun; Mesuji berada pada rank 15.
- Seri UHH yang digunakan adalah LF SP2020.

### Hasil perhitungan

- Perubahan peringkat paling besar ke arah membaik adalah Pesawaran untuk kemiskinan dan Lampung Tengah untuk RLS; untuk UHH adalah Tulang Bawang.
- Perubahan peringkat paling besar ke arah menurun adalah Tanggamus untuk kemiskinan, Way Kanan untuk RLS, dan Pesawaran untuk UHH.
- Gap max–min 2021–2025 turun untuk kemiskinan, sama untuk RLS, dan naik untuk UHH.
- Semua wilayah mengalami arah perubahan nilai 2021–2025 yang sama dalam tiap indikator: kemiskinan menurun, RLS meningkat, dan UHH meningkat.

## 9. Keterbatasan

- Periode lima tahun pendek untuk kesimpulan tren jangka panjang.
- Average rank mempertahankan nilai seri dengan memberi rank pecahan; pergeseran kecil perlu dibaca dalam konteks ikatan nilai.
- Perubahan peringkat hanya menyatakan posisi relatif antarwilayah dan dapat berubah karena perubahan wilayah lain.
- Gap maksimum–minimum bukan ukuran ketimpangan formal.
- Perubahan kemiskinan merujuk seri yang divalidasi pada periode Maret; RLS dan UHH dicatat sebagai tahunan.
- Dataset tidak dibobot berdasarkan jumlah penduduk, sehingga perbandingan wilayah tidak merepresentasikan jumlah orang terdampak.
- Tidak dilakukan analisis korelasi, kausalitas, atau indeks gabungan.

## 10. Kesimpulan

Perbandingan deskriptif menunjukkan pola nilai tertinggi/terendah yang berulang serta perubahan posisi yang bervariasi antarwilayah. Seluruh 15 wilayah memiliki arah perubahan nilai yang sama dalam masing-masing indikator dari 2021 ke 2025, sementara perubahan peringkat tetap berbeda antarwilayah. Ranking, movement, growth, gap, dan klasifikasi tersedia dalam lima CSV di `data/analysis/`.

Dataset utama tidak diubah. Hash akhir diverifikasi tetap sama dengan baseline Wave 2B.

