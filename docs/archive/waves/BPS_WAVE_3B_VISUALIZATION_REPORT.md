# Laporan Visualisasi Statis Wave 3B — Lampung Insight

**Tanggal:** 26 November 2026  
**Status:** **LOLOS**  
**Mode:** aset statis; tidak ada aplikasi, dashboard, peta, atau data baru.

## 1. Ringkasan

Enam visualisasi yang ditetapkan pada rencana Wave 3B telah dibuat sebagai PNG 300 dpi dan SVG. Angka bersumber dari dataset utama dan CSV analisis Wave 2 yang telah diperiksa. Semua gambar dibuka dan ditinjau secara visual. Dataset, CSV indikator, file raw, metadata, dan keluaran analisis Wave 2 tidak diubah.

## 2. Pemeriksaan sumber dan preflight

Dokumen Wave 3A dan rencana Wave 3B diikuti sebagai spesifikasi visual. Laporan EDA final, validasi terpadu akhir, kesiapan EDA, tren, perbandingan wilayah, korelasi, dan metadata diperiksa sebelum produksi.

Hasil pemeriksaan aktual:

- Dataset utama: 225 baris, enam kolom, 15 kabupaten/kota, tiga indikator, tahun 2021–2025.
- Setiap indikator memiliki 75 observasi; tidak ada nilai kosong atau duplikasi.
- Nama indikator, satuan, periode, dan sumber tersedia. Kemiskinan bersatuan persen; RLS Metode Baru dan UHH LF SP2020 bersatuan tahun.
- SHA-256 dataset saat preflight sama dengan baseline: fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe.
- Status validasi Wave 1 tetap **LOLOS** dan status kesiapan Wave 2A tetap **SIAP**. UHH tetap menggunakan LF SP2020; status cross-check UHH tidak diubah.
- Tidak ada akses jaringan atau pengambilan data baru.

## 3. Visualisasi yang dibuat

Semua aset berada di data/visualizations/static/. Setiap entri memiliki versi .png dan .svg.

| ID | Isi dan jenis grafik | Sumber | Pemeriksaan isi |
|---|---|---|---|
| 01 — 01_overview_trends | Tiga panel garis 2021–2025; mean sederhana dan pita min–maks wilayah; tiga kartu ringkasan mean 2025 dan perubahan mean 2021–2025. | poverty_trend.csv, education_trend.csv, health_trend.csv. | 5 tahun × 3 indikator; label mean sederhana 15 wilayah; pita diberi label sebagai rentang observasi, bukan interval kepercayaan. |
| 02 — 02_regional_ranking_2025 | Tiga dot plot horizontal untuk peringkat 2025. | regional_ranking.csv dan dataset utama. | 15 wilayah per panel; 45 titik total. Kemiskinan terendah = rank 1; RLS dan UHH tertinggi = rank 1. |
| 03 — 03_regional_change_2021_2025 | Tiga lollipop plot dengan garis nol. | regional_growth.csv. | 15 wilayah per panel; 45 perubahan. Kemiskinan dinyatakan dalam poin persentase; RLS/UHH dalam tahun. |
| 04 — 04_regional_gap | Tiga grafik garis rentang maksimum–minimum tahunan. | regional_gap.csv. | 5 tahun × 3 indikator; rentang disebut deskriptif, bukan ukuran ketimpangan formal. |
| 05 — 05_indicator_relationships | Tiga scatter plot pooled, bentuk dan warna marker menandai tahun. | Dataset utama dan pooled_correlation.csv. | 75 pasangan wilayah–tahun per panel, 225 titik total. Pearson dan Spearman cocok dengan CSV; disertai n=75 dan peringatan pengukuran berulang. Tidak ada garis tren inferensial. |
| 06 — 06_correlation_sensitivity | Dot plot Pearson dan Spearman untuk data penuh dan sensitivitas. | correlation_sensitivity.csv. | 12 marker koefisien; seluruh tiga pasangan ditampilkan. Pengeluaran flag IQR hanya sensitivitas, tidak menggantikan hasil utama. |

Rincian unit, sumber, metode, dan alt text tersedia di README visualisasi.

## 4. Metode dan ketepatan statistik

- Tren, ranking, perubahan wilayah, dan rentang diambil dari CSV hasil analisis Wave 2 yang sudah ada. Grafik tidak menghitung ulang statistik tersebut secara terpisah.
- Titik scatter dipasangkan dari nilai dataset berdasarkan kunci kabupaten/kota–tahun. Koefisien pooled dibaca dari pooled_correlation.csv.
- Grafik sensitivitas menggunakan angka langsung dari correlation_sensitivity.csv. Observasi berflag tidak dihapus atau diubah.
- Semua panel menyebut indikator, periode, dan satuan yang relevan. Nama 15 wilayah ditampilkan langsung pada grafik ranking dan perubahan.
- Mean diberi label sebagai mean sederhana 15 kabupaten/kota, bukan agregat resmi provinsi berbobot penduduk.
- Perubahan persentase kemiskinan pada grafik wilayah memakai poin persentase; tidak disebut sebagai perubahan relatif.
- Tidak ada seri UHH SP2010, imputasi, interpolasi, indeks gabungan, klaim kausal, atau data perkiraan.

## 5. Pemeriksaan desain dan berkas

- Semua enam PNG berhasil dibuka sebagai gambar berukuran besar pada 300 dpi; dimensi dicantumkan pada tabel di bawah.
- Semua enam SVG berhasil dibaca sebagai dokumen XML dengan elemen akar svg.
- Keenam PNG diperiksa secara visual: judul, label, sumbu, unit, sumber, isi panel, dan footer tidak terpotong; tata letak dan urutan panel konsisten.
- Teks utama berwarna navy/dark gray. Rasio kontras yang diukur pada latar #F4F7FA: navy 13,41:1; teks #263746 11,37:1; teks sekunder #526575 5,62:1. Garis biru, hijau, dan amber gelap memiliki kontras minimal 4,25:1. Marker amber diberi outline navy.
- Tahun pada scatter dibedakan melalui bentuk serta warna marker. Label wilayah ditulis langsung sehingga informasi tidak bergantung pada warna saja.
- Inter dan Plus Jakarta Sans tidak tersedia di mesin render; digunakan Segoe UI, dengan fallback sans-serif pada SVG.
- Berkas SVG dapat diperbesar pada perangkat seluler. Karena ini paket aset statis, layar kecil mungkin memerlukan zoom; README menyediakan alt text untuk seluruh gambar.

| Nama aset | PNG | SVG | Dimensi PNG |
|---|---:|---:|---:|
| 01_overview_trends | Ada | Ada | 1920 × 2100 |
| 02_regional_ranking_2025 | Ada | Ada | 2200 × 2320 |
| 03_regional_change_2021_2025 | Ada | Ada | 2200 × 2100 |
| 04_regional_gap | Ada | Ada | 1900 × 1530 |
| 05_indicator_relationships | Ada | Ada | 2200 × 2030 |
| 06_correlation_sensitivity | Ada | Ada | 2050 × 1460 |

## 6. Integritas sumber

Hash sebelum dan sesudah pekerjaan identik. Dataset mempertahankan baseline Wave 1/Wave 2:

| Berkas sumber | SHA-256 |
|---|---|
| Dataset utama | fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe |
| CSV kemiskinan | 78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03 |
| CSV RLS | 405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b |
| CSV UHH | d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b |
| Raw kemiskinan 2021–2023 | b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126 |
| Raw kemiskinan 2024–2025 | 358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b |
| Raw RLS 2021–2023 | a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96 |
| Raw RLS 2024–2025 | 939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989 |
| Raw UHH 2021–2023 | 80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205 |
| Raw UHH 2024–2025 | 01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652 |

Keenam hash file raw cocok dengan data/metadata.json. Snapshot integritas atas 21 CSV analisis Wave 2A–2D, laporan Wave 2A–2E yang dirujuk, metadata, dataset, CSV indikator, dan raw dicocokkan kembali setelah penulisan dokumentasi; tidak ditemukan perubahan. Tidak ada API key atau kredensial dalam skrip, README, SVG, maupun laporan.

## 7. Kriteria penerimaan

| Kriteria | Status | Bukti |
|---|---|---|
| Enam visual tersedia sebagai PNG dan SVG | **LOLOS** | 12 aset dibuat dan diperiksa. |
| Angka, tahun, unit, metode, urutan wilayah cocok dengan sumber | **LOLOS** | Sumber grafik dihubungkan ke CSV/dataset; 15 wilayah dicakup per panel regional. |
| Sumber dan catatan mean sederhana tersedia | **LOLOS** | Sumber ditulis pada setiap visual; mean disebut sederhana. |
| Catatan korelasi dan pengukuran berulang tersedia | **LOLOS** | Tercantum pada grafik scatter dan README. |
| Tidak ada imputasi, ranking gabungan, atau klaim sebab-akibat | **LOLOS** | Diperiksa pada seluruh aset dan alt text. |
| Sensitivitas tidak menggantikan hasil utama | **LOLOS** | Grafik dan README menandai sensitivitas sebagai pemeriksaan terpisah. |
| Hash dataset, CSV individual, dan raw tetap sama | **LOLOS** | Hash cocok dengan baseline/metadata; snapshot sebelum-sesudah konsisten. |
| README, alt text, dan pemeriksaan kontras tersedia | **LOLOS** | README dan rasio kontras dicatat dalam laporan. |
| Tidak ada peta dari geometri yang belum diverifikasi | **LOLOS** | Tidak ada peta di paket statis. |

## 8. Kendala dan batasan

- Peta dikecualikan karena proyek tidak memiliki geometri administrasi yang tervalidasi; hal ini sesuai rencana Wave 3A.
- Font Inter dan Plus Jakarta Sans tidak tersedia di lingkungan render; digunakan Segoe UI.
- Visual statis tidak menyediakan filter atau interaksi. Pada layar ponsel, file SVG dapat diperbesar untuk membaca panel dan label rinci.
- Hasil korelasi tetap memiliki keterbatasan struktur panel dan sensitivitas yang telah dijelaskan pada dokumen Wave 2D; visualisasi tidak mengubah interpretasinya.

## 9. Kesimpulan

# LOLOS

Seluruh enam visualisasi statis selesai, diekspor dalam PNG dan SVG, diperiksa berdasarkan sumber analisis, dan ditinjau secara visual. Integritas dataset serta seluruh input Wave 2 terjaga. Pekerjaan berhenti pada Wave 3B; tidak ada Wave 3C atau Wave 4 yang dimulai.

## Berkas implementasi

- Generator: scripts/generate_wave3b_visualizations.ps1
- Manifest dan alt text: data/visualizations/static/README.md
- Enam visualisasi × dua format: data/visualizations/static/
