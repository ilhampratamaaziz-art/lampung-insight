# BPS EDA Readiness Report — Lampung Insight

**Tanggal pemeriksaan:** 26 November 2026  
**Status kesiapan EDA:** **SIAP untuk tahap 2B**  
**Dataset:** `data/processed/lampung_insight_dataset.csv`

## 1. Tujuan

Memprofilkan struktur, kelengkapan, statistik deskriptif, variasi distribusi, dan calon nilai ekstrem sebelum EDA lanjutan. Analisis ini tidak menguji korelasi, sebab-akibat, atau signifikansi statistik.

## 2. Status dokumen dan deskripsi dataset

[BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md](../../BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) menyatakan Wave 1 **LOLOS**. [BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md](../waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md) menyatakan Wave 1.6 **LOLOS**. Metadata mencatat UHH Variable ID 241, metode LF SP2020, satuan tahun, dan cross-check `verified` untuk tiga nilai.

Dataset berisi **225 baris dan 6 kolom**, yaitu `kabupaten_kota`, `tahun`, `indikator`, `nilai`, `satuan`, dan `sumber`. Dataset mencakup 15 kabupaten/kota dan tahun 2021–2025. Tiga indikator masing-masing memiliki 75 observasi dan setiap kombinasi indikator × wilayah × tahun tersedia tepat satu kali.

| Indikator | Observasi | Satuan | Metode/keterangan |
|---|---:|---|---|
| Persentase Penduduk Miskin | 75 | persen | Seri BPS; cross-check Wave 1 merujuk kolom Maret |
| Rata-rata Lama Sekolah (Metode Baru) | 75 | tahun | Metode Baru |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | 75 | tahun | LF SP2020 |

## 3. Metodologi

- Statistik indikator dihitung atas seluruh 75 observasi per indikator.
- Statistik tahunan dihitung atas 15 kabupaten/kota untuk masing-masing indikator dan tahun.
- Statistik wilayah dihitung atas lima tahun untuk masing-masing indikator dan kabupaten/kota.
- Rentang = maksimum − minimum.
- Standard deviation menggunakan **populasi**: akar dari jumlah kuadrat selisih terhadap mean dibagi (n). Cakupan deskriptif adalah seluruh 15 wilayah dan lima tahun yang ditargetkan.
- Median adalah nilai tengah data terurut. Kuartil untuk pemeriksaan IQR memakai interpolasi linear Type 7 (`PERCENTILE.INC`).
- Kandidat outlier ditandai jika nilai < Q1 − 1.5 × IQR atau > Q3 + 1.5 × IQR. Batas dihitung terpisah untuk setiap indikator dengan seluruh 75 observasi indikator tersebut.
- Nilai, label indikator, satuan, dan sumber pada dataset utama tidak diubah. Tidak ada baris outlier yang dibuang.
- Statistik dihitung ulang menggunakan data lokal; tidak ada sumber atau data eksternal yang diambil.

## 4. Statistik deskriptif per indikator

| Indikator | n | Mean | Median | Minimum | Maksimum | Standard deviation (populasi) | Rentang |
|---|---:|---:|---:|---:|---:|---:|---:|
| Persentase Penduduk Miskin (%) | 75 | 10.729067 | 10.520000 | 5.92 | 19.63 | 3.068256 | 13.71 |
| Rata-rata Lama Sekolah (tahun) | 75 | 8.346133 | 7.990000 | 7.08 | 11.19 | 1.124441 | 4.11 |
| Umur Harapan Hidup (tahun, LF SP2020) | 75 | 74.119200 | 74.020000 | 73.40 | 75.86 | 0.490686 | 2.46 |

### Rata-rata tahunan

Mean tahunan merata-ratakan 15 kabupaten/kota; kolom perubahan adalah mean 2025 dikurangi mean 2021.

| Indikator | 2021 | 2022 | 2023 | 2024 | 2025 | Perubahan mean 2021–2025 |
|---|---:|---:|---:|---:|---:|---:|
| Kemiskinan (%) | 12.147333 | 11.116667 | 10.647333 | 10.188000 | 9.546000 | −2.601333 poin persentase |
| RLS (tahun) | 8.183333 | 8.268667 | 8.339333 | 8.396000 | 8.543333 | +0.360000 tahun |
| UHH LF SP2020 (tahun) | 73.718667 | 73.896000 | 74.073333 | 74.290667 | 74.617333 | +0.898666 tahun |

Perubahan tersebut adalah selisih statistik deskriptif rata-rata kabupaten/kota antara dua tahun, bukan estimasi sebab-akibat.

## 5. Distribusi dan variasi

### Ekstrem pengamatan

| Indikator | Minimum | Maksimum |
|---|---|---|
| Kemiskinan | 5.92% — Mesuji, 2025 | 19.63% — Lampung Utara, 2021 |
| RLS | 7.08 tahun — Mesuji, 2021 | 11.19 tahun — Metro, 2025 |
| UHH LF SP2020 | 73.40 tahun — Mesuji, 2021 | 75.86 tahun — Metro, 2025 |

### Perbedaan mean antarwilayah sepanjang 2021–2025

Setiap mean wilayah merangkum lima observasi tahunan untuk wilayah tersebut.

| Indikator | Mean wilayah terendah | Mean wilayah tertinggi | Selisih kedua mean |
|---|---|---|---:|
| Kemiskinan | Mesuji: 6.668000% | Lampung Utara: 17.582000% | 10.914000 poin persentase |
| RLS | Mesuji: 7.158000 tahun | Metro: 11.030000 tahun | 3.872000 tahun |
| UHH LF SP2020 | Mesuji: 73.746000 tahun | Metro: 75.216000 tahun | 1.470000 tahun |

### Rentang lintas wilayah per tahun

Rentang tahunan adalah maksimum dikurangi minimum di antara 15 kabupaten/kota.

| Indikator | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Kemiskinan (poin persentase) | 12.09 | 11.57 | 10.44 | 10.61 | 9.86 |
| RLS (tahun) | 3.89 | 3.89 | 3.89 | 3.80 | 3.89 |
| UHH LF SP2020 (tahun) | 1.33 | 1.36 | 1.43 | 1.53 | 1.70 |

Secara deskriptif, rentang kemiskinan lintas wilayah pada 2025 lebih kecil daripada pada 2021; rentang RLS relatif stabil; rentang UHH meningkat pada periode ini. Ini menggambarkan sebaran dalam observasi yang tersedia, bukan pengujian tren atau penjelasan penyebab.

## 6. Pemeriksaan outlier IQR

| Indikator | Q1 | Q3 | IQR | Batas bawah | Batas atas | Flag |
|---|---:|---:|---:|---:|---:|---:|
| Kemiskinan | 7.960000 | 12.805000 | 4.845000 | 0.692500 | 20.072500 | 0 |
| RLS | 7.710000 | 8.495000 | 0.785000 | 6.532500 | 9.672500 | 10 |
| UHH LF SP2020 | 73.750000 | 74.355000 | 0.605000 | 72.842500 | 75.262500 | 2 |

Semua flag berada di atas batas atas:

- **RLS:** Bandar Lampung dan Metro masing-masing ditandai pada kelima tahun. Ini pola nilai tinggi yang konsisten pada dua kota dalam distribusi 75 observasi; flag IQR bukan bukti kesalahan data.
- **UHH:** Metro ditandai pada 2024 (75.43) dan 2025 (75.86).
- **Kemiskinan:** tidak ada nilai yang melewati batas IQR.

Tidak ada outlier yang dihapus atau disesuaikan. Batas dihitung lintas semua tahun dan wilayah per indikator; karena itu flag terutama membantu menemukan nilai relatif tinggi terhadap distribusi keseluruhan dan perlu dibaca dalam konteks wilayah/waktu.

## 7. Integritas dan profil

Hash SHA-256 dataset sebelum analisis:  
`fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`

Hash setelah analisis sama. Dataset tetap 225 baris, skema enam kolom tetap, dan pemeriksaan pasca-analisis menemukan nol kombinasi hilang, nol duplikasi, nol nilai kosong, dan nol nilai nonnumerik. Satuan dan sumber konsisten per indikator.

File hasil profil dan ringkasan berada di `data/analysis/`:

- `dataset_profile.csv` — profil struktur dan kelengkapan dataset.
- `indicator_summary.csv` — statistik seluruh observasi per indikator.
- `annual_summary.csv` — statistik indikator per tahun.
- `regional_summary.csv` — statistik indikator per kabupaten/kota.
- `outlier_check.csv` — batas IQR dan flag untuk setiap observasi.

## 8. Keterbatasan

- Periode hanya lima tahun, sehingga tidak cukup untuk menyimpulkan pola jangka panjang.
- Struktur berulang 15 wilayah × 5 tahun adalah panel; observasi dari wilayah yang sama antarwaktu tidak dapat dianggap independen begitu saja.
- Kemiskinan memiliki periode pembanding Maret menurut dokumentasi validasi, sedangkan RLS dan UHH dicatat sebagai tahunan. Periode rujukan perlu dibawa secara eksplisit ke analisis 2B.
- IQR dihitung lintas tahun dan wilayah per indikator. Flag dapat menangkap perbedaan struktural antarwilayah, bukan hanya kesalahan pencatatan.
- Ketiga indikator memiliki satuan dan makna berbeda; ringkasan ini tidak membentuk skor gabungan.
- Analisis korelasi belum dilakukan sesuai batas Wave 2A. Tidak ada klaim signifikansi atau sebab-akibat.

## 9. Kesimpulan dan rekomendasi tahap 2B

Dataset **siap untuk EDA lanjutan**: struktur dan kelengkapannya lolos, distribusi telah diprofilkan, dan 12 kandidat outlier ditandai tanpa perubahan data.

Pada Wave 2B, lanjutkan analisis hubungan hanya setelah periode referensi kemiskinan, RLS, dan UHH diselaraskan secara eksplisit. Pertimbangkan struktur panel saat memilih metode dan menafsirkan Pearson/Spearman, gunakan scatter plot untuk eksplorasi, dan perlakukan flag IQR sebagai titik untuk ditinjau—bukan alasan otomatis untuk menghapus data.

