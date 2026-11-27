# Lampung Insight — visualisasi statis Wave 3B

**Dibuat:** 26 November 2026  
**Dataset utama:** data/processed/lampung_insight_dataset.csv  
**SHA-256 dataset:** fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe  
**Periode:** 2021–2025 • **cakupan:** 15 kabupaten/kota • **observasi:** 225

Paket berisi enam visualisasi. Setiap visual tersedia sebagai PNG 300 dpi untuk pratinjau dan SVG untuk pembesaran tanpa kehilangan ketajaman. Grafik menggunakan sumber lokal yang sudah divalidasi pada Wave 2A–2E; tidak ada data baru yang diambil.

## Daftar visual

| Nama | Tujuan dan sumber | Alt text |
|---|---|---|
| [01_overview_trends.png](01_overview_trends.png) · [SVG](01_overview_trends.svg) | Tren mean sederhana tahunan dan rentang minimum–maksimum wilayah. Sumber: poverty_trend.csv, education_trend.csv, health_trend.csv. | Tiga panel tren 2021–2025. Rata-rata sederhana kemiskinan menurun, RLS Metode Baru meningkat, dan UHH LF SP2020 meningkat. Area berwarna menunjukkan rentang observasi antarwilayah, bukan interval kepercayaan. Kartu merangkum mean 2025 dan perubahan mean 2021–2025. |
| [02_regional_ranking_2025.png](02_regional_ranking_2025.png) · [SVG](02_regional_ranking_2025.svg) | Dot plot peringkat tahun 2025 dengan label semua wilayah. Sumber: regional_ranking.csv dan dataset utama. | Tiga panel terpisah menampilkan 15 kabupaten/kota. Kemiskinan diurutkan dari nilai terendah, sedangkan RLS dan UHH dari nilai tertinggi. Peringkat 1 sesuai arah masing-masing indikator; skala berbeda antar-panel. |
| [03_regional_change_2021_2025.png](03_regional_change_2021_2025.png) · [SVG](03_regional_change_2021_2025.svg) | Perubahan nilai wilayah 2021–2025 dengan garis nol. Sumber: regional_growth.csv. | Tiga panel perubahan absolut untuk 15 wilayah. Nilai kemiskinan ditampilkan dalam poin persentase dan bertanda negatif untuk penurunan; RLS dan UHH LF SP2020 ditampilkan dalam tahun. |
| [04_regional_gap.png](04_regional_gap.png) · [SVG](04_regional_gap.svg) | Perubahan rentang maksimum–minimum tahunan. Sumber: regional_gap.csv. | Tiga garis menunjukkan rentang antarwilayah untuk tiap indikator selama 2021–2025. Rentang adalah selisih maksimum dan minimum, bukan ukuran ketimpangan formal. |
| [05_indicator_relationships.png](05_indicator_relationships.png) · [SVG](05_indicator_relationships.svg) | Tiga scatter plot pooled; titik berasal dari pasangan data wilayah–tahun, koefisien dari pooled_correlation.csv. | Scatter kemiskinan–RLS, kemiskinan–UHH LF SP2020, dan RLS Metode Baru–UHH LF SP2020. Tiap panel memiliki 75 titik; bentuk dan warna menandai tahun. Wilayah diukur berulang, sehingga titik bukan 75 wilayah independen. Korelasi tidak menunjukkan sebab-akibat. |
| [06_correlation_sensitivity.png](06_correlation_sensitivity.png) · [SVG](06_correlation_sensitivity.svg) | Koefisien Pearson dan Spearman penuh dibandingkan dengan sensitivitas. Sumber: correlation_sensitivity.csv. | Enam pasangan titik memperlihatkan koefisien penuh dan sensitivitas setelah pasangan wilayah–tahun berflag IQR dikecualikan sementara. Pasangan Kemiskinan–RLS berubah tanda pada Pearson. Dataset penuh tetap menjadi hasil utama; flag statistik tidak membuktikan kesalahan. |

## Definisi dan pembacaan

- Mean pada kartu dan garis adalah rata-rata sederhana 15 nilai kabupaten/kota per tahun, bukan agregat Provinsi Lampung berbobot penduduk.
- Kemiskinan bersatuan persen; perubahan 2021–2025 pada grafik wilayah dinyatakan dalam poin persentase. RLS bersatuan tahun dan memakai Metode Baru. UHH bersatuan tahun dan memakai LF SP2020, bukan SP2010.
- Ranking dianalisis terpisah per indikator. Tidak ada indeks gabungan.
- Rentang minimum–maksimum di grafik tren bukan interval kepercayaan. Rentang gap bukan ukuran ketimpangan formal.
- Scatter pooled menggabungkan variasi wilayah dan waktu serta memiliki pengukuran berulang. Koefisien hanya ringkasan deskriptif.
- Panel sensitivitas mengecualikan flag IQR hanya untuk pemeriksaan sensitivitas; baris tersebut tidak dihapus dari dataset atau hasil utama.
- Tidak tersedia geometri administrasi yang tervalidasi di proyek, sehingga paket ini tidak memuat peta.

## Desain dan aksesibilitas

Palet mengikuti Wave 3A: navy #102B46, biru #2875B8, hijau #16865A, amber #D99A35, latar #F4F7FA, dan teks #263746. Teks sekunder memakai #526575; garis amber memakai shade kontras #8A5A0A, dengan marker amber berbingkai navy. Bentuk marker tahun membantu membedakan seri tanpa bergantung pada warna.

Inter dan Plus Jakarta Sans tidak tersedia di lingkungan render ini; aset memakai Segoe UI/sans-serif sistem. Rasio kontras pada latar #F4F7FA: navy 13,41:1; teks #263746 11,37:1; teks sekunder #526575 5,62:1. Garis indikator memiliki kontras minimal 4,25:1. Setiap visual memiliki judul, unit, periode, sumber, dan catatan penting. Untuk layar ponsel, SVG dapat diperbesar; deskripsi alternatif di atas menyediakan ringkasan tekstual.

## Reproduksi

Generator menggunakan PowerShell dan .NET System.Drawing bawaan; tidak memerlukan paket tambahan. Jalankan dari direktori proyek:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate_wave3b_visualizations.ps1

Skrip hanya membaca dataset utama dan CSV analisis Wave 2 yang disebutkan di atas, lalu menulis gambar ke folder ini. Skrip tidak mengubah dataset atau CSV sumber. Ringkasan QA terdapat di BPS_WAVE_3B_VISUALIZATION_REPORT.md.
