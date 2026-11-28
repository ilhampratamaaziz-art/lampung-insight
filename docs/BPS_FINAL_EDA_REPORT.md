# BPS FINAL EDA REPORT — Lampung Insight

## 1. Executive Summary

Laporan ini menyatukan temuan EDA Wave 2A–2D untuk tiga indikator BPS pada 15 kabupaten/kota Lampung selama 2021–2025. Pemeriksaan konsistensi terhadap dataset utama dan keluaran analisis lulus.

Rata-rata sederhana dari 15 kabupaten/kota menunjukkan bahwa:

- Persentase Penduduk Miskin turun dari **12,147333** pada 2021 menjadi **9,546000 persen** pada 2025, perubahan **−2,601333 poin persentase**.
- RLS naik dari **8,183333** menjadi **8,543333 tahun**, perubahan **+0,360000 tahun**.
- UHH LF SP2020 naik dari **73,718667** menjadi **74,617333 tahun**, perubahan **+0,898666 tahun**.

Angka-angka ini adalah mean sederhana observasi kabupaten/kota. Angka tersebut bukan otomatis agregat Provinsi Lampung berbobot penduduk. Semua wilayah menunjukkan penurunan angka kemiskinan dan peningkatan RLS serta UHH antara titik 2021 dan 2025. Arah perubahan ini adalah deskripsi data dan tidak membuktikan dampak kebijakan.

Posisi tertinggi dan terendah tetap sama pada setiap tahun untuk masing-masing indikator: Mesuji memiliki angka kemiskinan terendah dan Lampung Utara tertinggi; Metro memiliki RLS dan UHH tertinggi, sedangkan Mesuji terendah. Gap maksimum–minimum mengecil untuk kemiskinan, tidak berubah pada titik awal-akhir untuk RLS, dan melebar untuk UHH.

Korelasi pooled menunjukkan hubungan negatif Kemiskinan–UHH dan hubungan positif RLS–UHH. Hasil Kemiskinan–RLS tidak konsisten antara Pearson dan Spearman serta sangat sensitif terhadap observasi RLS yang ditandai IQR. Korelasi tidak menunjukkan sebab-akibat; p-value pooled juga memiliki keterbatasan karena memuat pengukuran berulang pada wilayah yang sama.

## 2. Latar Belakang dan Tujuan

Wave 2E menyusun satu sintesis dari profiling (Wave 2A), tren indikator (Wave 2B), perbandingan wilayah (Wave 2C), dan korelasi (Wave 2D). Tujuannya adalah merangkum perubahan indikator dan posisi relatif wilayah, membandingkan pola hubungan antarindikator, serta menjelaskan batas interpretasinya. Analisis tidak membuat indeks gabungan atau rekomendasi kebijakan.

## 3. Deskripsi Dataset

Dataset utama memuat 225 observasi: 15 kabupaten/kota × 5 tahun × 3 indikator. Setiap kombinasi kabupaten/kota–tahun–indikator tersedia satu kali. Dataset memiliki enam kolom: `kabupaten_kota`, `tahun`, `indikator`, `nilai`, `satuan`, dan `sumber`.

| Indikator | Seri/metode | Satuan | Periode |
|---|---|---|---|
| Persentase Penduduk Miskin | Seri BPS; periode pembanding terdokumentasi Maret | persen | 2021–2025 |
| Rata-rata Lama Sekolah (RLS) | Metode Baru | tahun | 2021–2025 |
| Umur Harapan Hidup Saat Lahir (UHH) | LF SP2020 | tahun | 2021–2025 |

UHH menggunakan seri LF SP2020, bukan seri SP2010. Dokumentasi proyek mencatat cross-check resmi untuk kemiskinan dan RLS serta tiga pembanding UHH berstatus VERIFIED. Dataset dan CSV indikator individual tidak diubah selama analisis Wave 2E. SHA-256 dataset utama tetap:

`fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`

**Sumber struktur dan cakupan:** [dataset utama](../data/processed/lampung_insight_dataset.csv), [profil dataset Wave 2A](../data/analysis/dataset_profile.csv), dan [metadata](../data/metadata.json).

## 4. Metodologi EDA

1. Laporan validasi Wave 1 dan sinkronisasi Wave 1.6, metadata, dataset, serta seluruh keluaran CSV Wave 2A–2D diperiksa sebelum sintesis.
2. Nilai tahunan, median, minimum, maksimum, dan wilayah ekstrem diambil dari keluaran tren Wave 2B. Perubahan mean 2021–2025 dihitung sebagai mean 2025 dikurangi mean 2021.
3. Perubahan nilai wilayah dihitung sebagai nilai 2025 dikurangi nilai 2021. Perubahan posisi peringkat dihitung sebagai peringkat 2021 dikurangi peringkat 2025. Peringkat 1 merupakan arah prioritas tiap indikator: nilai kemiskinan terendah; nilai RLS atau UHH tertinggi. Nilai seri menggunakan average rank.
4. Gap tahunan adalah nilai maksimum dikurangi nilai minimum pada 15 wilayah. Gap ini merupakan rentang deskriptif, bukan ukuran ketimpangan formal.
5. Korelasi Pearson, Spearman, korelasi lintas bagian tahunan, dan korelasi perubahan dibaca dari keluaran Wave 2D. Korelasi perubahan menggunakan selisih nilai 2025–2021 untuk setiap wilayah.
6. P-value Wave 2D adalah p-value dua sisi nominal dengan pendekatan t berderajat bebas (n-2); untuk Spearman digunakan pendekatan yang sama, bukan uji permutasi eksak. Tidak ada koreksi untuk banyak perbandingan dan tidak ada klaim signifikansi statistik.

## 5. Analisis Kemiskinan

### Fakta dan hasil perhitungan

Mean sederhana kemiskinan turun pada setiap tahun dari **12,147333 persen** pada 2021 ke **9,546000 persen** pada 2025. Perubahan mean sepanjang periode adalah **−2,601333 poin persentase**.

| Tahun | Mean | Median | Minimum | Maksimum |
|---:|---:|---:|---:|---:|
| 2021 | 12,147333 | 11,990000 | 7,54 | 19,63 |
| 2022 | 11,116667 | 10,980000 | 6,84 | 18,41 |
| 2023 | 10,647333 | 10,650000 | 6,73 | 17,17 |
| 2024 | 10,188000 | 10,370000 | 6,31 | 16,92 |
| 2025 | 9,546000 | 9,590000 | 5,92 | 15,78 |

Mesuji mencatat nilai terendah dan Lampung Utara tertinggi pada setiap tahun. Pada 2025, nilainya masing-masing **5,92** dan **15,78 persen**. Dari 2021 ke 2025, angka kemiskinan turun di seluruh 15 wilayah. Penurunan terbesar adalah Pesawaran (**−4,18 poin persentase**), sedangkan penurunan terkecil adalah Tulang Bawang Barat (**−1,60 poin persentase**).

Gap maksimum–minimum mengecil dari **12,09 poin** pada 2021 menjadi **9,86 poin** pada 2025. Gap tidak turun setiap tahun secara monoton: setelah menyempit sampai 2023, gap sedikit melebar pada 2024 sebelum kembali menyempit pada 2025.

**Sumber angka:** [tren kemiskinan](../data/analysis/poverty_trend.csv), [perubahan wilayah Wave 2B](../data/analysis/regional_indicator_changes.csv), [perbandingan perubahan wilayah](../data/analysis/regional_growth.csv), dan [gap wilayah](../data/analysis/regional_gap.csv).

### Interpretasi

Data menunjukkan penurunan nilai indikator kemiskinan di seluruh wilayah pada dua titik tahun yang dibandingkan. Hasil ini tidak mengidentifikasi penyebab penurunan dan tidak cukup untuk menyimpulkan keberhasilan kebijakan.

## 6. Analisis Pendidikan

### Fakta dan hasil perhitungan

Mean sederhana RLS naik setiap tahun, dari **8,183333 tahun** pada 2021 menjadi **8,543333 tahun** pada 2025. Perubahannya **+0,360000 tahun**.

| Tahun | Mean | Median | Minimum | Maksimum |
|---:|---:|---:|---:|---:|
| 2021 | 8,183333 | 7,710000 | 7,08 | 10,97 |
| 2022 | 8,268667 | 7,770000 | 7,09 | 10,98 |
| 2023 | 8,339333 | 7,990000 | 7,11 | 11,00 |
| 2024 | 8,396000 | 8,000000 | 7,21 | 11,01 |
| 2025 | 8,543333 | 8,170000 | 7,30 | 11,19 |

Metro memiliki RLS tertinggi dan Mesuji terendah pada setiap tahun. Pada 2025, nilai mereka **11,19** dan **7,30 tahun**. RLS meningkat di seluruh 15 wilayah antara 2021 dan 2025. Peningkatan terbesar terjadi di Lampung Timur (**+0,69 tahun**) dan terkecil di Bandar Lampung (**+0,16 tahun**).

Gap maksimum–minimum adalah **3,89 tahun** pada 2021 dan **3,89 tahun** pada 2025. Gap sempat turun menjadi **3,80 tahun** pada 2024.

**Sumber angka:** [tren pendidikan](../data/analysis/education_trend.csv), [perubahan wilayah Wave 2B](../data/analysis/regional_indicator_changes.csv), [perbandingan perubahan wilayah](../data/analysis/regional_growth.csv), dan [gap wilayah](../data/analysis/regional_gap.csv).

### Interpretasi

Rata-rata observasi wilayah dan nilai semua wilayah meningkat antara 2021 dan 2025. Perubahan mean ini tidak berbobot jumlah penduduk dan tidak mengukur perubahan tingkat pendidikan individu.

## 7. Analisis Kesehatan

### Fakta dan hasil perhitungan

Mean sederhana UHH LF SP2020 meningkat setiap tahun, dari **73,718667 tahun** pada 2021 menjadi **74,617333 tahun** pada 2025. Perubahannya **+0,898666 tahun**.

| Tahun | Mean | Median | Minimum | Maksimum |
|---:|---:|---:|---:|---:|
| 2021 | 73,718667 | 73,560000 | 73,40 | 74,73 |
| 2022 | 73,896000 | 73,750000 | 73,56 | 74,92 |
| 2023 | 74,073333 | 73,950000 | 73,71 | 75,14 |
| 2024 | 74,290667 | 74,190000 | 73,90 | 75,43 |
| 2025 | 74,617333 | 74,540000 | 74,16 | 75,86 |

Metro memiliki UHH tertinggi dan Mesuji terendah pada setiap tahun. Pada 2025, nilainya **75,86** dan **74,16 tahun**. UHH meningkat di seluruh 15 wilayah. Peningkatan terbesar terjadi di Metro (**+1,13 tahun**) dan terkecil di Pesisir Barat (**+0,75 tahun**).

Gap maksimum–minimum meningkat dari **1,33 tahun** pada 2021 menjadi **1,70 tahun** pada 2025. Gap melebar pada setiap tahun dalam seri ini.

**Sumber angka:** [tren kesehatan](../data/analysis/health_trend.csv), [perubahan wilayah Wave 2B](../data/analysis/regional_indicator_changes.csv), [perbandingan perubahan wilayah](../data/analysis/regional_growth.csv), dan [gap wilayah](../data/analysis/regional_gap.csv).

### Interpretasi

Seri UHH yang dianalisis adalah LF SP2020 secara konsisten. Kenaikan mean dan kenaikan nilai setiap wilayah merupakan perubahan deskriptif; keduanya tidak mengidentifikasi faktor penyebab.

## 8. Perbandingan Antarwilayah

### Posisi relatif

| Indikator dan aturan peringkat | Wilayah peringkat 1 (2021 dan 2025) | Wilayah peringkat 15 (2021 dan 2025) |
|---|---|---|
| Kemiskinan: nilai terendah = 1 | Mesuji | Lampung Utara |
| RLS: nilai tertinggi = 1 | Metro | Mesuji |
| UHH LF SP2020: nilai tertinggi = 1 | Metro | Mesuji |

Peringkat teratas dan terbawah tersebut tetap sama pada seluruh tahun 2021–2025. Peringkat dibentuk terpisah untuk setiap indikator; tidak digabung menjadi ranking kesejahteraan.

### Perubahan peringkat 2021–2025

Perubahan posisi positif berarti rank number bergerak lebih dekat ke 1 menurut aturan indikator. Untuk kemiskinan, ini berarti posisi relatif membaik pada nilai kemiskinan yang lebih rendah; untuk RLS dan UHH, berarti posisi relatif membaik pada nilai yang lebih tinggi.

| Indikator | Perubahan posisi terbesar ke arah peringkat 1 | Perubahan posisi terbesar menjauhi peringkat 1 |
|---|---|---|
| Kemiskinan | Pesawaran dan Way Kanan, masing-masing +3 posisi | Tanggamus, −3 posisi |
| RLS | Lampung Tengah, +3 posisi | Way Kanan, −2,5 posisi |
| UHH LF SP2020 | Tulang Bawang, +1,5 posisi | Pesawaran, −1 posisi |

Perubahan pecahan dapat muncul ketika wilayah berbagi nilai dan memakai average rank. Peringkat adalah ukuran posisi relatif; pergeseran suatu wilayah juga bergantung pada perubahan wilayah lain.

**Sumber:** [peringkat tahunan lengkap](../data/analysis/regional_ranking.csv) dan [pergerakan peringkat](../data/analysis/ranking_movement.csv).

### Perubahan nilai wilayah dan gap

| Indikator | Perubahan nilai 2021–2025 yang terbesar | Perubahan terkecil dalam arah umum | Gap 2021 | Gap 2025 |
|---|---|---|---:|---:|
| Kemiskinan | Penurunan Pesawaran: −4,18 poin persentase | Penurunan Tulang Bawang Barat: −1,60 poin | 12,09 | 9,86 |
| RLS | Kenaikan Lampung Timur: +0,69 tahun | Kenaikan Bandar Lampung: +0,16 tahun | 3,89 | 3,89 |
| UHH LF SP2020 | Kenaikan Metro: +1,13 tahun | Kenaikan Pesisir Barat: +0,75 tahun | 1,33 | 1,70 |

Gap adalah rentang nilai tertinggi–terendah di antara 15 wilayah, bukan ukuran ketimpangan formal. Selama periode, rentang kemiskinan menyempit secara keseluruhan; rentang RLS sama pada kedua titik ujung dengan perubahan sementara pada 2024; rentang UHH melebar. Tidak dibuat klasifikasi gabungan atau label “wilayah terbaik”.

**Sumber:** [perubahan wilayah](../data/analysis/regional_growth.csv), [gap tahunan](../data/analysis/regional_gap.csv), dan [klasifikasi per indikator](../data/analysis/regional_classification.csv).

## 9. Analisis Hubungan Antarindikator

### Korelasi pooled

| Pasangan | n | Pearson r | p Pearson | Spearman ρ | p Spearman |
|---|---:|---:|---:|---:|---:|
| Kemiskinan–RLS | 75 | −0,2223 | 0,055251 | 0,0309 | 0,792468 |
| Kemiskinan–UHH | 75 | −0,4361 | 0,00009183 | −0,4136 | 0,00022549 |
| RLS–UHH | 75 | 0,6765 | 2,7021e−11 | 0,5405 | 5,5796e−7 |

**Sumber:** [korelasi pooled](../data/analysis/pooled_correlation.csv).

### Perbandingan dengan korelasi tahunan

Pada lima korelasi cross-sectional tahunan, Kemiskinan–RLS memiliki Pearson negatif (rentang **−0,2259 sampai −0,1899**) tetapi Spearman positif (**0,1607 sampai 0,2324**). Arah kedua ukuran ini berbeda pada tiap tahun.

Kemiskinan–UHH negatif pada kedua ukuran di semua tahun: Pearson **−0,3645 sampai −0,3424**, Spearman **−0,2393 sampai −0,1716**. RLS–UHH positif pada kedua ukuran: Pearson **0,7780 sampai 0,8259**, Spearman **0,3536 sampai 0,4884**. Ukuran tahunan hanya 15 kabupaten/kota.

**Sumber koefisien tahunan:** [korelasi tahunan](../data/analysis/annual_correlation.csv).

### Korelasi perubahan 2021–2025

| Pasangan perubahan | n wilayah | Pearson r | p Pearson | Spearman ρ | p Spearman |
|---|---:|---:|---:|---:|---:|
| Perubahan Kemiskinan–RLS | 15 | −0,0261 | 0,926387 | −0,1321 | 0,638744 |
| Perubahan Kemiskinan–UHH | 15 | 0,1881 | 0,501954 | 0,1573 | 0,575607 |
| Perubahan RLS–UHH | 15 | −0,2755 | 0,320211 | −0,2860 | 0,301485 |

**Sumber:** [korelasi perubahan](../data/analysis/change_correlation.csv).

> **Catatan Pembaruan Produksi:** Tabel di atas merekam keluaran arsip historis `data/analysis/change_correlation.csv` yang memakai pengurangan floating-point IEEE-754 tanpa penskalaan desimal. Pada aplikasi web produksi dan asisten analitik, korelasi Spearman perubahan dihitung dengan pengurangan desimal eksak berbasis 10 + *fractional midranks* (`−0,1234` untuk Kemiskinan–RLS, `+0,1541` untuk Kemiskinan–UHH, dan `−0,2962` untuk RLS–UHH). Rincian selengkapnya tersedia di [data/analysis/README.md](../data/analysis/README.md).

Korelasi level tidak sama dengan korelasi perubahan: RLS–UHH positif dalam data level pooled dan tahunan, tetapi korelasi perubahan 2021–2025 negatif lemah. Pada Kemiskinan–UHH, pooled dan tahunan menunjukkan arah negatif, sedangkan korelasi perubahan bernilai positif lemah. Perubahan kemiskinan yang positif berarti angka kemiskinan naik. Semua pola ini bersifat deskriptif dan bukan bukti sebab-akibat.

### Sensitivitas Kemiskinan–RLS dan observasi ekstrem

Wave 2A menandai 10 observasi RLS tinggi dengan aturan IQR 1,5: Bandar Lampung dan Metro pada masing-masing tahun 2021–2025. Wave 2A juga menandai dua observasi UHH Metro tahun 2024–2025; tidak ada observasi kemiskinan yang ditandai. Flag statistik tidak membuktikan kesalahan data.

| Pasangan | n penuh → sensitivitas | Pearson penuh → sensitivitas | Spearman penuh → sensitivitas |
|---|---:|---:|---:|
| Kemiskinan–RLS | 75 → 65 | −0,2223 → +0,4273 | 0,0309 → +0,3800 |
| Kemiskinan–UHH | 75 → 73 | −0,4361 → −0,3855 | −0,4136 → −0,3709 |
| RLS–UHH | 75 → 65 | 0,6765 → 0,3306 | 0,5405 → 0,3418 |

Sensitivitas mengecualikan sementara pasangan wilayah–tahun jika salah satu indikator dalam pasangan itu berflag IQR. Observasi tidak dihapus atau diubah dari analisis utama maupun dataset. Perubahan tanda Pearson Kemiskinan–RLS menunjukkan hasil pooled pasangan ini sangat peka terhadap observasi yang ditandai. RLS–UHH juga melemah pada perhitungan sensitivitas. Hasil tersebut membatasi interpretasi koefisien penuh.

**Sumber diagnostik:** [diagnostik korelasi](../data/analysis/correlation_diagnostics.csv), [sensitivitas korelasi](../data/analysis/correlation_sensitivity.csv), dan [pemeriksaan outlier Wave 2A](../data/analysis/outlier_check.csv).

## 10. Temuan Utama

### Fakta sumber data

- Data berasal dari seri indikator BPS yang sudah diekstrak dan divalidasi. Kemiskinan memakai seri yang periode pembandingnya terdokumentasi Maret; RLS memakai Metode Baru; UHH memakai LF SP2020.
- Dataset mencakup 15 kabupaten/kota dan lima tahun berturut-turut, dengan 75 observasi untuk setiap indikator.

### Hasil perhitungan

- Mean sederhana wilayah bergerak turun untuk kemiskinan dan naik untuk RLS serta UHH dari 2021 ke 2025.
- Posisi ekstrem tiap indikator stabil selama periode, tetapi peringkat beberapa wilayah lain bergerak.
- Gap maksimum–minimum menurun untuk kemiskinan, sama pada titik awal-akhir untuk RLS, dan meningkat untuk UHH.
- Hubungan statistik berbeda menurut indikator dan rancangan analisis. Kemiskinan–RLS sensitif terhadap pilihan ukuran korelasi dan observasi berpengaruh.

### Interpretasi analis

Perubahan mean dan posisi relatif menggambarkan pola antarwilayah dalam data lima tahun. Mean yang digunakan tidak berbobot penduduk; ranking bersifat relatif; gap merupakan rentang sederhana. Perbedaan antara korelasi level, korelasi tahunan, dan korelasi perubahan menunjukkan bahwa pola lintas wilayah tidak dapat langsung dianggap sebagai pola perubahan bersama. Tidak ada hubungan sebab-akibat yang dapat ditetapkan dari analisis ini.

## 11. Keterbatasan Penelitian

1. Periode observasi hanya lima tahun, sehingga tidak cukup untuk menyimpulkan tren jangka panjang.
2. Analisis hanya mencakup tiga indikator; kondisi sosial-ekonomi daerah tidak terwakili secara menyeluruh.
3. Unit analisis adalah agregat kabupaten/kota. Pola wilayah tidak dapat diterapkan langsung pada individu atau seluruh penduduk.
4. Mean tahunan adalah rata-rata sederhana atas 15 wilayah, bukan agregat provinsi berbobot penduduk.
5. Korelasi pooled menggabungkan variasi antarwilayah dan variasi waktu serta memuat pengukuran berulang pada kabupaten/kota yang sama. P-value pooled tidak memperhitungkan struktur panel tersebut.
6. Korelasi tahunan dan korelasi perubahan masing-masing hanya menggunakan 15 wilayah; p-value yang dilaporkan merupakan aproksimasi nominal, tanpa koreksi banyak pengujian.
7. Korelasi tidak mengendalikan faktor lain dan tidak membuktikan sebab-akibat.
8. Beberapa koefisien sensitif terhadap observasi ekstrem secara statistik. Flag IQR bukan bukti bahwa nilai salah; observasi tetap dipertahankan.

## 12. Kesimpulan

Pemeriksaan konsistensi lulus: dataset utama tetap 225 observasi, cakupan 15 kabupaten/kota × 5 tahun × 3 indikator lengkap, hash tetap sesuai baseline, tiga CSV indikator tidak berubah, dan hash keenam file raw cocok dengan metadata. Seluruh 21 CSV Wave 2A–2D tersedia dengan jumlah baris yang diharapkan; ringkasan tren, perubahan wilayah, ranking, pergerakan ranking, dan gap yang diperiksa konsisten dengan dataset utama.

Secara deskriptif, mean kemiskinan menurun, mean RLS meningkat, dan mean UHH LF SP2020 meningkat. Gap antarwilayah bergerak berbeda pada setiap indikator. Hubungan antarindikator juga bergantung pada apakah yang dibandingkan adalah level pooled, posisi tahunan, atau perubahan wilayah. Sensitivitas Kemiskinan–RLS membatasi penafsiran lebih jauh. Temuan ini tidak menetapkan sebab-akibat ataupun dampak kebijakan.

## 13. Daftar Sumber dan File Pendukung

### Sumber BPS

- [Dokumentasi resmi BPS Web API](https://webapi.bps.go.id/documentation/)
- [Tabel BPS kemiskinan Lampung, tahun 2025](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/number-and-percentage-of-poor-people-by-regency-municipality-in-lampung-province--2019.html?year=2025)
- [Tabel BPS Rata-rata Lama Sekolah](https://lampung.bps.go.id/id/statistics-table/2/MjQzIzI%3D/rata-rata-lama-sekolah-)
- [Publikasi Indeks Pembangunan Manusia Provinsi Lampung 2025](https://lampung.bps.go.id/id/publication/2026/04/24/b10b8dce41a081d3ca0e3dea/indeks-pembangunan-manusia-provinsi-lampung-2025.html) — referensi UHH LF SP2020 sesuai dokumentasi Wave 1.6.

### Dataset dan validasi

- [Dataset terpadu](../data/processed/lampung_insight_dataset.csv)
- CSV indikator: [kemiskinan](../data/processed/kemiskinan_validation.csv), [RLS](../data/processed/rls_validation.csv), [UHH](../data/processed/ahh_validation.csv)
- Metadata dan enam file raw tersimpan di `data/metadata.json` dan `data/raw/`.
- Laporan prasyarat: [validasi terpadu Wave 1](BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md), serta laporan kerja internal historis (`BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md`, `BPS_EDA_READINESS_REPORT.md`, `BPS_INDICATOR_TREND_ANALYSIS_REPORT.md`, `BPS_REGIONAL_COMPARISON_REPORT.md`, dan `BPS_CORRELATION_ANALYSIS_REPORT.md`, yang diringkas utuh dalam dokumen ini dan tidak disertakan terpisah pada paket serah terima).

### Keluaran analisis yang mendukung sintesis

- Wave 2A: `data/analysis/dataset_profile.csv`, `indicator_summary.csv`, `annual_summary.csv`, `regional_summary.csv`, `outlier_check.csv`.
- Wave 2B: `poverty_trend.csv`, `education_trend.csv`, `health_trend.csv`, `regional_indicator_changes.csv`, `indicator_extremes.csv`, `outlier_review.csv`.
- Wave 2C: `regional_ranking.csv`, `ranking_movement.csv`, `regional_growth.csv`, `regional_gap.csv`, `regional_classification.csv`.
- Wave 2D: `pooled_correlation.csv`, `annual_correlation.csv`, `change_correlation.csv`, `correlation_diagnostics.csv`, `correlation_sensitivity.csv`.

Semua CSV analisis Wave 2A–2D berada di `data/analysis/`. Tidak ada dataset, metadata, file raw, atau keluaran Wave 2A–2D yang diubah untuk membuat laporan ini.
