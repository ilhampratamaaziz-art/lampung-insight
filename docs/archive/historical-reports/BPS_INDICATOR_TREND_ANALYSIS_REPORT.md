# Laporan Analisis Tren Indikator — Lampung Insight

**Tanggal analisis:** 26 November 2026  
**Dataset:** `data/processed/lampung_insight_dataset.csv`  
**Periode:** 2021–2025; 15 kabupaten/kota  
**Status integritas:** hash dataset tidak berubah

## 1. Tujuan dan metodologi

Analisis ini merangkum tren tahunan serta perubahan antarwilayah pada Persentase Penduduk Miskin, Rata-rata Lama Sekolah (RLS) metode baru, dan Umur Harapan Hidup (UHH) seri LF SP2020.

Dataset Wave 2A diperiksa sebelum analisis: 225 observasi, 15 wilayah, lima tahun, tiga indikator, dan tanpa nilai kosong atau duplikasi. Analisis menggunakan nilai apa adanya. UHH menggunakan seri LF SP2020 sebagaimana tercatat dalam metadata dan sumber data; tidak ada seri SP2010 yang dipakai.

Rumus yang digunakan:

- **Mean tahunan** = jumlah nilai 15 wilayah pada tahun tersebut dibagi 15.
- **Perubahan mean tahun-ke-tahun** = mean tahun ini − mean tahun sebelumnya.
- **Perubahan absolut wilayah 2021–2025** = nilai 2025 − nilai 2021.
- **Perubahan relatif wilayah** = ((nilai_{2025} - nilai_{2021}) / nilai_{2021}) × 100%. Nilai awal seluruh wilayah tidak nol, sehingga rasio dapat dihitung.
- **Rentang tahunan lintas wilayah** = maksimum − minimum pada tahun yang sama.
- Wilayah tertinggi/terendah ditentukan dari nilai indikator tiap tahun.
- Penurunan persentase kemiskinan dilaporkan sebagai perubahan angka. Analisis ini tidak menilainya sebagai keberhasilan kebijakan.

Rata-rata yang dilaporkan adalah rata-rata aritmetika kabupaten/kota tanpa pembobotan jumlah penduduk. Karena itu, rata-rata tersebut bukan estimasi tingkat individu untuk seluruh penduduk Provinsi Lampung. Analisis korelasi tidak dilakukan pada Wave 2B ini.

## 2. Analisis kemiskinan

### Fakta dari dataset

Indikator yang digunakan adalah Persentase Penduduk Miskin, satuan persen. Dokumentasi validasi Wave 1 menyebut cross-check terhadap kolom **Maret** pada tabel BPS. Nilai tahunan dalam laporan ini diperlakukan mengikuti seri tersebut; rincian periode perlu tetap diperhatikan saat dibandingkan dengan indikator tahunan lainnya.

### Hasil perhitungan tahunan

| Tahun | Mean | Perubahan mean vs tahun sebelumnya | Median | Minimum (wilayah) | Maksimum (wilayah) |
|---:|---:|---:|---:|---|---|
| 2021 | 12.147333 | — | 11.990000 | 7.54 (Mesuji) | 19.63 (Lampung Utara) |
| 2022 | 11.116667 | −1.030667 | 10.980000 | 6.84 (Mesuji) | 18.41 (Lampung Utara) |
| 2023 | 10.647333 | −0.469333 | 10.650000 | 6.73 (Mesuji) | 17.17 (Lampung Utara) |
| 2024 | 10.188000 | −0.459333 | 10.370000 | 6.31 (Mesuji) | 16.92 (Lampung Utara) |
| 2025 | 9.546000 | −0.642000 | 9.590000 | 5.92 (Mesuji) | 15.78 (Lampung Utara) |

Pada lima titik tahunan yang diamati, mean kabupaten/kota turun dari 12.147333 pada 2021 menjadi 9.546000 pada 2025, selisih **−2.601333 poin persentase**. Lampung Utara menjadi nilai tertinggi dan Mesuji terendah pada setiap tahun yang diamati.

### Perubahan wilayah 2021–2025

Seluruh 15 wilayah memiliki perubahan negatif. Penurunan absolut terbesar terjadi di **Pesawaran** (−4.18 poin persentase; −27.663799% dari nilai 2021). Penurunan absolut terkecil terjadi di **Tulang Bawang Barat** (−1.60 poin persentase; −19.230769%). Berdasarkan perubahan relatif, penurunan terbesar terjadi di **Way Kanan** (−28.495034%), sedangkan yang terkecil terjadi di **Tanggamus** (−14.479255%).

Penurunan ini adalah pola angka yang diamati. Dataset ini sendiri tidak menjelaskan penyebab atau dampak kebijakan.

## 3. Analisis pendidikan

### Fakta dari dataset

RLS tercatat sebagai **Rata-rata Lama Sekolah (Metode Baru)** dengan satuan tahun. Nilai seluruh 15 wilayah tersedia pada 2021–2025.

### Hasil perhitungan tahunan

| Tahun | Mean | Perubahan mean vs tahun sebelumnya | Median | Minimum (wilayah) | Maksimum (wilayah) |
|---:|---:|---:|---:|---|---|
| 2021 | 8.183333 | — | 7.710000 | 7.08 (Mesuji) | 10.97 (Metro) |
| 2022 | 8.268667 | +0.085333 | 7.770000 | 7.09 (Mesuji) | 10.98 (Metro) |
| 2023 | 8.339333 | +0.070667 | 7.990000 | 7.11 (Mesuji) | 11.00 (Metro) |
| 2024 | 8.396000 | +0.056667 | 8.000000 | 7.21 (Mesuji) | 11.01 (Metro) |
| 2025 | 8.543333 | +0.147333 | 8.170000 | 7.30 (Mesuji) | 11.19 (Metro) |

Mean lintas 15 kabupaten/kota meningkat **0.360000 tahun** dari 8.183333 pada 2021 menjadi 8.543333 pada 2025. Metro memiliki nilai tertinggi dan Mesuji terendah pada setiap tahun dalam periode ini.

### Perubahan wilayah 2021–2025

RLS meningkat di seluruh 15 wilayah. Peningkatan absolut dan relatif terbesar terjadi di **Lampung Timur** (+0.69 tahun; +8.880309%). Peningkatan terkecil terjadi di **Bandar Lampung** (+0.16 tahun; +1.461187%). Tidak ditemukan penurunan nilai RLS antara titik awal 2021 dan akhir 2025.

## 4. Analisis kesehatan

### Fakta dari dataset

UHH menggunakan seri **LF SP2020 (Metode Baru)**, variable ID 241, satuan tahun. Pemeriksaan dan metadata Wave 1.6 menyatakan seri tersebut telah diverifikasi; tidak ada penggantian nilai atau pencampuran seri SP2010 dalam analisis ini.

### Hasil perhitungan tahunan

| Tahun | Mean | Perubahan mean vs tahun sebelumnya | Median | Minimum (wilayah) | Maksimum (wilayah) |
|---:|---:|---:|---:|---|---|
| 2021 | 73.718667 | — | 73.560000 | 73.40 (Mesuji) | 74.73 (Metro) |
| 2022 | 73.896000 | +0.177333 | 73.750000 | 73.56 (Mesuji) | 74.92 (Metro) |
| 2023 | 74.073333 | +0.177333 | 73.950000 | 73.71 (Mesuji) | 75.14 (Metro) |
| 2024 | 74.290667 | +0.217333 | 74.190000 | 73.90 (Mesuji) | 75.43 (Metro) |
| 2025 | 74.617333 | +0.326667 | 74.540000 | 74.16 (Mesuji) | 75.86 (Metro) |

Mean lintas wilayah meningkat **0.898666 tahun** antara 2021 dan 2025. Metro mencatat nilai tertinggi dan Mesuji terendah untuk setiap tahun yang diamati.

### Perubahan wilayah 2021–2025

UHH meningkat di seluruh 15 wilayah. Peningkatan absolut terbesar terjadi di **Metro** (+1.13 tahun; +1.512110%). Peningkatan terkecil terjadi di **Pesisir Barat** (+0.75 tahun; +1.020964%). Semua nilai tetap berasal dari seri LF SP2020.

## 5. Perbandingan antarwilayah

Ekstrem tahunan berulang sepanjang periode:

| Indikator | Tertinggi tiap tahun | Terendah tiap tahun |
|---|---|---|
| Kemiskinan | Lampung Utara | Mesuji |
| RLS | Metro | Mesuji |
| UHH LF SP2020 | Metro | Mesuji |

Perubahan nilai setiap wilayah antara 2021 dan 2025 tersedia pada `regional_indicator_changes.csv` (45 baris: 15 wilayah × 3 indikator), termasuk nilai awal/akhir, perubahan absolut, perubahan relatif, dan arah perubahan. Semua ekstrem tahunan dan selisih maksimum–minimum lintas wilayah tersedia pada `indicator_extremes.csv`.

## 6. Evaluasi outlier

Wave 2A menandai **10 observasi RLS**, **2 observasi UHH**, dan **0 observasi kemiskinan** dengan pagar IQR 1.5. Pemeriksaan Wave 2B mencocokkan seluruh 12 nilai secara numerik terhadap payload raw BPS lokal dan memeriksa identitas/metode variabel. Hasilnya **12 dari 12** cocok dengan payload raw dan metode yang diharapkan; tidak ditemukan bukti kesalahan data.

| Indikator | Observasi yang ditandai | Pemeriksaan konteks | Penilaian |
|---|---|---|---|
| RLS | Bandar Lampung dan Metro pada masing-masing 2021–2025; 10 nilai total | Nilai kedua kota relatif tinggi dan konsisten sepanjang lima tahun. Nilai Bandar Lampung 2025 termasuk dalam sampel cross-check resmi Wave 1; seluruh nilai cocok dengan payload raw. | Outlier statistik di sisi atas; tidak ada kesalahan yang terbukti. Pertahankan sebagai kemungkinan nilai ekstrem valid. |
| UHH LF SP2020 | Metro 2024: 75.43; Metro 2025: 75.86 | Nilai cocok dengan payload raw variabel 241 yang mencatat LF SP2020. Dua observasi Metro ini tidak termasuk tiga baris dalam sampel cross-check yang dicatat di laporan Wave 1. | Outlier statistik di sisi atas; tidak ada kesalahan yang terbukti. Pertahankan sebagai kemungkinan nilai ekstrem valid. |
| Kemiskinan | Tidak ada | Tidak ada nilai yang melewati pagar IQR. | Tidak ada outlier menurut metode ini. |

Pagar IQR menilai posisi relatif terhadap distribusi gabungan 75 observasi suatu indikator. Flag bukan bukti bahwa nilai salah dan tidak digunakan untuk menghapus, mengoreksi, atau mengganti data.

## 7. Temuan utama

### Fakta

- Pada setiap tahun, Lampung Utara memiliki persentase kemiskinan tertinggi dan Mesuji terendah.
- Pada setiap tahun, Metro memiliki RLS dan UHH tertinggi; Mesuji memiliki RLS dan UHH terendah.
- UHH yang dianalisis adalah LF SP2020.
- Tidak ada nilai outlier yang dibuang atau diubah.

### Hasil perhitungan

- Mean kemiskinan lintas kabupaten/kota turun 2.601333 poin persentase antara 2021 dan 2025; seluruh 15 wilayah turun pada dua titik tahun tersebut.
- Mean RLS naik 0.360000 tahun; seluruh 15 wilayah naik antara 2021 dan 2025.
- Mean UHH naik 0.898666 tahun; seluruh 15 wilayah naik antara 2021 dan 2025.
- Terdapat 12 flag IQR: 10 RLS dan 2 UHH. Semuanya sama secara numerik dengan nilai pada payload raw yang diperiksa.

### Interpretasi analis

Pola mean menunjukkan arah perubahan deskriptif yang seragam untuk ketiga indikator pada titik awal dan akhir periode. Pola ini tidak menunjukkan sebab, kontribusi kebijakan, maupun perubahan pada tingkat individu. Nilai RLS Bandar Lampung/Metro dan UHH Metro berada di sisi atas distribusi gabungan, tetapi konsistensi waktunya dan kecocokan dengan raw tidak memberikan bukti bahwa nilai tersebut merupakan kesalahan.

## 8. Keterbatasan

- Lima tahun adalah periode pendek untuk menyimpulkan tren jangka panjang.
- Dataset merupakan panel 15 wilayah × 5 tahun; pengukuran satu wilayah berulang antarwaktu tidak independen.
- Mean aritmetika memberi bobot sama pada setiap kabupaten/kota, bukan bobot jumlah penduduk.
- Dokumentasi validasi mengaitkan pembanding kemiskinan dengan periode Maret, sedangkan RLS dan UHH dicatat tahunan. Perbedaan periode rujukan harus dipertahankan dalam perbandingan.
- Pemeriksaan outlier mencocokkan nilai terhadap payload raw dan metode. Pencocokan ini memeriksa konsistensi ekstraksi; bukan audit independen untuk setiap nilai terhadap tabel publikasi.
- Analisis ini bersifat deskriptif. Tidak ada pengujian signifikansi, korelasi, analisis kausal, atau indeks gabungan.

## 9. Kesimpulan

Data 2021–2025 memperlihatkan mean kemiskinan kabupaten/kota menurun, sementara mean RLS dan UHH LF SP2020 meningkat. Pola wilayah tertinggi/terendah konsisten pada seluruh tahun dalam dataset. Dua belas flag outlier tetap dipertahankan; semua cocok dengan payload raw dan tidak ada kesalahan data yang terbukti.

Dataset utama tidak diubah. Rincian yang dapat ditelusuri tersedia di `poverty_trend.csv`, `education_trend.csv`, `health_trend.csv`, `regional_indicator_changes.csv`, `indicator_extremes.csv`, dan `outlier_review.csv` dalam `data/analysis/`.

