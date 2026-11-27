# BPS Correlation Analysis Report

## 1. Tujuan

Mengevaluasi hubungan antara Persentase Penduduk Miskin, Rata-rata Lama Sekolah (RLS), dan Umur Harapan Hidup (UHH) LF SP2020 pada 15 kabupaten/kota Lampung selama 2021–2025. Analisis ini bersifat eksploratif; korelasi tidak menunjukkan sebab-akibat.

## 2. Pemeriksaan awal dan cakupan data

Pemeriksaan prasyarat berhasil:

- Laporan validasi Wave 1 berstatus **LOLOS**.
- Sinkronisasi dokumentasi Wave 1.6 berstatus **LOLOS**; metadata mencatat UHH LF SP2020 dan cross-check **verified**. Cross-check kemiskinan dan RLS juga tercatat cocok.
- Wave 2A berstatus **SIAP**. Laporan Wave 2B dan Wave 2C serta seluruh 16 file CSV keluaran terdahulu tersedia dan dapat dibaca, dengan jumlah baris sesuai profil yang dilaporkan.
- Dataset utama memiliki 225 baris dengan skema wajib 6 kolom, 3 indikator × 15 wilayah × 5 tahun. Setiap indikator memiliki 75 observasi; tidak ditemukan kombinasi ganda, nilai kosong/nonnumerik, atau sumber kosong.
- SHA-256 dataset utama sebelum dan sesudah analisis: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.
- Berkas laporan prasyarat, metadata, 16 keluaran Wave 2A–2C, dataset utama, dan ketiga CSV indikator individual tidak berubah selama pekerjaan ini.

Tidak ada data eksternal yang diambil. Nama singkat untuk tabel di bawah: **Kemiskinan** = Persentase Penduduk Miskin; **RLS** = Rata-rata Lama Sekolah (Metode Baru); **UHH** = Umur Harapan Hidup Saat Lahir (LF SP2020).

## 3. Metodologi

- **Korelasi pooled:** observasi dipasangkan dengan kunci kabupaten/kota–tahun; setiap pasangan indikator memiliki (n=75) baris wilayah–tahun.
- **Korelasi tahunan:** dihitung terpisah untuk setiap tahun dengan 15 kabupaten/kota ((n=15) per pasangan per tahun).
- **Korelasi perubahan:** untuk setiap kabupaten/kota, perubahan setiap indikator dihitung sebagai nilai 2025 dikurangi nilai 2021. Korelasi antarperubahan dihitung atas 15 wilayah.
- **Pearson** mengukur hubungan linear pada nilai asli. **Spearman** adalah Pearson atas peringkat rata-rata; ikatan peringkat ditangani dengan average rank.
- P-value dua sisi dihitung memakai transformasi statistik (t=rsqrt{(n-2)/(1-r^2)}), derajat bebas (n-2). Untuk Spearman, p-value menggunakan pendekatan (t) yang sama, bukan uji permutasi eksak.
- Label arah/kekuatan di bagian interpretasi bersifat deskriptif. P-value adalah nominal, tidak disesuaikan untuk banyak perbandingan, dan tidak dipakai untuk klaim signifikansi atau inferensi kebijakan.

## 4. Korelasi pooled

| Pasangan | n | Pearson r | p Pearson | Spearman ρ | p Spearman |
|---|---:|---:|---:|---:|---:|
| Kemiskinan–RLS | 75 | -0.2223 | 0.055251 | 0.0309 | 0.792468 |
| Kemiskinan–UHH | 75 | -0.4361 | 0.00009183 | -0.4136 | 0.00022549 |
| RLS–UHH | 75 | 0.6765 | 2.7021e-11 | 0.5405 | 5.5796e-7 |

Pada data pooled, Kemiskinan–UHH menunjukkan arah negatif dengan kekuatan deskriptif sedang pada kedua ukuran. RLS–UHH menunjukkan arah positif; besar korelasi Pearson lebih tinggi daripada Spearman. Untuk Kemiskinan–RLS, Pearson negatif lemah sedangkan Spearman hampir nol. Perbedaan itu menunjukkan ringkasan hubungan sensitif terhadap bentuk hubungan dan observasi. Korelasi pooled juga mencampur variasi antarwilayah dengan variasi waktu pada wilayah yang sama.

## 5. Korelasi tahunan

| Tahun | Pasangan | Pearson r | p Pearson | Spearman ρ | p Spearman |
|---:|---|---:|---:|---:|---:|
| 2021 | Kemiskinan–RLS | -0.1950 | 0.486067 | 0.2324 | 0.404667 |
| 2022 | Kemiskinan–RLS | -0.1899 | 0.497945 | 0.1864 | 0.505991 |
| 2023 | Kemiskinan–RLS | -0.1964 | 0.482890 | 0.1984 | 0.478448 |
| 2024 | Kemiskinan–RLS | -0.2259 | 0.418103 | 0.1607 | 0.567197 |
| 2025 | Kemiskinan–RLS | -0.2052 | 0.463203 | 0.1643 | 0.558497 |
| 2021 | Kemiskinan–UHH | -0.3424 | 0.211522 | -0.1716 | 0.540905 |
| 2022 | Kemiskinan–UHH | -0.3481 | 0.203571 | -0.1857 | 0.507541 |
| 2023 | Kemiskinan–UHH | -0.3645 | 0.181577 | -0.2286 | 0.412566 |
| 2024 | Kemiskinan–UHH | -0.3627 | 0.183939 | -0.2214 | 0.427714 |
| 2025 | Kemiskinan–UHH | -0.3579 | 0.190262 | -0.2393 | 0.390379 |
| 2021 | RLS–UHH | 0.8259 | 0.000149 | 0.4884 | 0.064735 |
| 2022 | RLS–UHH | 0.8021 | 0.000321 | 0.4194 | 0.119705 |
| 2023 | RLS–UHH | 0.7829 | 0.000558 | 0.3968 | 0.143104 |
| 2024 | RLS–UHH | 0.7780 | 0.000637 | 0.3536 | 0.196072 |
| 2025 | RLS–UHH | 0.8038 | 0.000305 | 0.4286 | 0.110960 |

Kemiskinan–RLS memiliki Pearson negatif lemah pada setiap tahun, sementara Spearman positif lemah; kedua ukuran tidak searah. Kemiskinan–UHH konsisten negatif pada kedua ukuran, tetapi korelasi tahunan lebih kecil daripada hasil pooled. RLS–UHH konsisten positif; Pearson kuat secara deskriptif, sedangkan Spearman lebih rendah. Ukuran tahunan hanya 15 wilayah dan p-value di atas merupakan aproksimasi.

## 6. Korelasi perubahan 2021–2025

| Pasangan perubahan | n wilayah | Pearson r | p Pearson | Spearman ρ | p Spearman |
|---|---:|---:|---:|---:|---:|
| Δ Kemiskinan–Δ RLS | 15 | -0.0261 | 0.926387 | -0.1321 | 0.638744 |
| Δ Kemiskinan–Δ UHH | 15 | 0.1881 | 0.501954 | 0.1573 | 0.575607 |
| Δ RLS–Δ UHH | 15 | -0.2755 | 0.320211 | -0.2860 | 0.301485 |

Korelasi antara perubahan berbeda arah atau besarnya dari korelasi level. Sebagai contoh, RLS–UHH positif pada level pooled dan tahunan, tetapi korelasi perubahan 2021–2025 lemah negatif. Ini menegaskan bahwa keterkaitan nilai lintas wilayah tidak otomatis berarti dua indikator berubah bersama dalam periode yang sama. Untuk pasangan perubahan kemiskinan, kenaikan nilai kemiskinan berarti kondisi indikator memburuk; korelasi tersebut tetap bukan bukti mekanisme sebab-akibat.

## 7. Diagnostik outlier dan sensitivitas

Wave 2A menandai 12 observasi dengan aturan IQR 1,5: 10 nilai RLS tinggi (Bandar Lampung dan Metro, masing-masing 2021–2025) dan 2 nilai UHH tinggi (Metro 2024–2025). Tidak ada nilai kemiskinan yang ditandai. Penandaan statistik ini tidak membuktikan kesalahan data; seluruh nilai dipertahankan dalam analisis utama.

Diagnostik leave-one-out menghitung perubahan koefisien Pearson ketika satu observasi dikeluarkan bergantian hanya untuk mengukur pengaruhnya. Observasi dengan perubahan absolut terbesar dan selisih Pearson–Spearman adalah:

| Pasangan pooled | Observasi IQR-flag dalam pasangan | Selisih |r−ρ| | Perubahan Pearson LOO maksimum | Observasi paling berpengaruh |
|---|---:|---:|---:|---|
| Kemiskinan–RLS | 10 | 0.2532 | 0.0372 | Metro, 2025 |
| Kemiskinan–UHH | 2 | 0.0225 | 0.0308 | Mesuji, 2021 |
| RLS–UHH | 10 | 0.1361 | 0.0388 | Metro, 2025 |

Analisis sensitivitas terpisah mengecualikan sementara baris yang IQR-flag pada salah satu variabel dalam pasangan. Ini bukan hasil utama dan tidak mengubah dataset:

| Pasangan | n penuh → n sensitivitas | Pearson penuh → sensitivitas | Spearman penuh → sensitivitas |
|---|---:|---:|---:|
| Kemiskinan–RLS | 75 → 65 | -0.2223 → 0.4273 | 0.0309 → 0.3800 |
| Kemiskinan–UHH | 75 → 73 | -0.4361 → -0.3855 | -0.4136 → -0.3709 |
| RLS–UHH | 75 → 65 | 0.6765 → 0.3306 | 0.5405 → 0.3418 |

Kemiskinan–RLS berubah arah pada analisis sensitivitas, sehingga kesimpulan pooled untuk pasangan ini sangat peka terhadap 10 nilai RLS yang ditandai. RLS–UHH juga melemah cukup besar. Karena tidak ada bukti bahwa observasi tersebut salah, hasil sensitivitas hanya menunjukkan pengaruhnya; hasil utama tetap memakai seluruh 75 pasangan. Scatter plot tidak dibuat karena pemeriksaan pasangan dilengkapi perbandingan Pearson–Spearman, identifikasi IQR, leave-one-out, dan sensitivitas terpisah.

## 8. Batasan

1. Lima tahun dan 15 wilayah membentuk data panel kecil. P-value pooled memperlakukan 75 baris sebagai observasi independen, padahal pengukuran berulang pada kabupaten/kota dapat berkorelasi; p-value pooled karenanya tidak layak ditafsirkan sebagai inferensi panel.
2. P-value tahunan dan perubahan juga hanya aproksimasi dengan (n=15); tidak dilakukan koreksi untuk banyak pengujian.
3. Pearson menangkap pola linear dan peka terhadap nilai ekstrem; Spearman menangkap pola monotonik berbasis peringkat, tetapi tidak membuktikan hubungan.
4. Analisis korelasi tidak mengendalikan faktor lain, tidak membuktikan sebab-akibat, dan tidak menyatakan signifikansi kebijakan.
5. Nilai indikator adalah ukuran agregat wilayah. Hasil antarwilayah tidak dapat langsung ditafsirkan sebagai hubungan pada individu atau seluruh penduduk.

## 9. Kesimpulan

Pemeriksaan prasyarat dan integritas berhasil. Korelasi level pooled menunjukkan pola negatif Kemiskinan–UHH, positif RLS–UHH, serta hasil Kemiskinan–RLS yang tidak konsisten antara Pearson dan Spearman. Korelasi perubahan 2021–2025 relatif lemah dan tidak mempertahankan seluruh pola level. Hasil Kemiskinan–RLS khususnya sensitif terhadap observasi RLS yang ditandai IQR. Semua temuan bersifat deskriptif dan tidak mendukung klaim sebab-akibat.

### Berkas hasil

- `data/analysis/pooled_correlation.csv` — korelasi pooled dan p-value.
- `data/analysis/annual_correlation.csv` — korelasi tahunan.
- `data/analysis/change_correlation.csv` — korelasi perubahan 2021–2025.
- `data/analysis/correlation_diagnostics.csv` — flag IQR, gap Pearson–Spearman, dan leave-one-out.
- `data/analysis/correlation_sensitivity.csv` — sensitivitas terpisah yang mengecualikan sementara flag IQR.

Tidak ada observasi yang dihapus atau diubah dalam dataset utama maupun CSV indikator.
