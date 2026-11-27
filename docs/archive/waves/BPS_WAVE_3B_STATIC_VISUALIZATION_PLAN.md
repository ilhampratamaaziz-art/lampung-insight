# Lampung Insight — Rencana Wave 3B: Static Visualization

**Status:** Rencana untuk persetujuan  
**Mode:** Aset statis saja  
**Lokasi keluaran yang diusulkan:** data/visualizations/static/  
**Belum dilakukan:** pembuatan grafik, kode produksi, situs, dashboard, peta, atau perubahan data.

## 1. Tujuan

Menghasilkan paket visualisasi statis untuk menjelaskan tren tiga indikator, perbandingan 15 kabupaten/kota, perubahan gap, dan hubungan antarindikator. Semua angka harus dapat direproduksi dari dataset utama dan keluaran Wave 2A–2E.

Wave 3B tidak membangun website atau dashboard dan tidak mengubah dataset, CSV analisis, metadata, atau file raw.

## 2. Prasyarat

1. Persetujuan tim atas cakupan gambar, identitas visual, dan ketentuan pada rencana ini.
2. Pemeriksaan ulang baseline dataset 225 observasi dan hash SHA-256 pada saat Wave 3B dimulai.
3. Pemeriksaan ulang bahwa CSV tren, regional, dan korelasi yang digunakan tetap cocok dengan dataset.
4. Penetapan nama output, versi, dan daftar sumber yang akan dicantumkan di aset.

Tidak ada sumber statistik eksternal yang dibutuhkan. Tidak ada boundary geometry di proyek saat ini; peta tidak termasuk paket Wave 3B. Peta hanya dapat direncanakan kembali setelah sumber, lisensi, CRS, dan pencocokan 15 wilayah ditelaah dan disetujui.

## 3. Paket gambar yang diusulkan

Setiap gambar diekspor sebagai PNG resolusi tinggi dan SVG. PNG untuk pratinjau/publikasi umum; SVG untuk penggunaan yang memerlukan skala ulang. Tambahkan README ringkas berisi sumber, unit, metode, tanggal pembuatan, dan alt text. Nama berikut bersifat usulan.

| No. | Nama usulan | Isi dan desain | Sumber data utama |
|---:|---|---|---|
| 1 | 01_overview_trends | Satu kanvas tiga panel garis 2021–2025. Setiap panel menampilkan mean sederhana tahunan dan rentang observasi min–maks wilayah. Label menyebut rentang observasi, bukan interval kepercayaan. Tiga kartu ringkasan menunjukkan mean sederhana 2025 dan perubahan mean 2021–2025. | poverty_trend.csv, education_trend.csv, health_trend.csv |
| 2 | 02_regional_ranking_2025 | Tiga panel ranking wilayah tahun 2025. Gunakan bar horizontal/dot plot dengan label nilai dan nama wilayah. Kemiskinan diurutkan terendah ke tertinggi; RLS dan UHH tertinggi ke terendah. Gunakan sumbu dan penjelasan yang menghindari perbandingan satuan lintas-panel. | regional_ranking.csv, dataset utama |
| 3 | 03_regional_change_2021_2025 | Tiga panel perubahan nilai per wilayah dari 2021 ke 2025, dengan garis nol dan label nilai perubahan. Kemiskinan dinyatakan dalam poin persentase; RLS/UHH dalam tahun. | regional_growth.csv |
| 4 | 04_regional_gap | Tiga panel garis rentang maksimum–minimum untuk tahun 2021–2025. Beri label “rentang antarwilayah”; hindari istilah indeks ketimpangan. | regional_gap.csv |
| 5 | 05_indicator_relationships | Tiga scatter plot pooled, masing-masing untuk Kemiskinan–RLS, Kemiskinan–UHH, dan RLS–UHH. Tampilkan 75 pasangan wilayah–tahun dan kode visual per tahun; cantumkan Pearson r, Spearman ρ, n=75 serta catatan bahwa wilayah diukur berulang. Tidak memakai trendline inferensial dan tidak menyatakan sebab-akibat. | pooled_correlation.csv, correlation_diagnostics.csv, dataset utama |
| 6 | 06_correlation_sensitivity | Dot plot koefisien penuh versus sensitivitas untuk tiap pasangan, memakai garis nol yang jelas dan legenda yang menerangkan pengeluaran sementara observasi berflag IQR. Soroti Kemiskinan–RLS tanpa menyembunyikan pasangan lain. | correlation_sensitivity.csv |

Tabel pendamping dapat disertakan dalam README atau lembar data terpisah bila disetujui. Gambar tidak boleh menghitung ulang angka secara terpisah tanpa rekonsiliasi ke CSV sumber.

## 4. Aturan desain dan anotasi

- Gunakan palet Wave 3A: navy #102B46, biru #2875B8, hijau #16865A, amber #D99A35, latar #F4F7FA, teks #263746. Warna seri tidak berarti baik/buruk.
- Font Inter, dengan Plus Jakarta Sans atau sans-serif sistem sebagai fallback.
- Tiap panel memiliki judul, nama indikator, unit, periode, dan sumber.
- Kartu mean harus menyebut “mean sederhana 15 kabupaten/kota”; tidak memakai label “angka Provinsi” tanpa pembobotan resmi.
- UHH selalu diberi label LF SP2020; jangan menggunakan seri SP2010.
- Setiap ranking menampilkan arah rank 1. Peringkat antarindikator tidak digabung.
- Untuk 15 wilayah, utamakan nama langsung daripada legenda yang sulit dicocokkan. Jika padat, gunakan kode yang dihubungkan dengan tabel nama.
- Grafik korelasi membedakan tahun tanpa membebani palet. Semua 75 titik dan catatan struktur panel tetap terlihat; label titik hanya bila perlu dan tidak menghalangi pembacaan.
- Grafik sensitivitas harus jelas bahwa pengeluaran flag IQR hanya analisis sensitivitas. Dataset penuh tetap menjadi hasil utama.
- Tidak ada smoothing, interpolasi, nilai nol pengganti, atau trendline yang menyiratkan kausalitas.

## 5. Alur kerja Wave 3B

1. **Preflight:** catat SHA-256 dataset dan CSV input; pastikan jumlah observasi, unit, rentang tahun, dan 15 nama wilayah.
2. **Pemetaan data ke gambar:** hubungkan setiap panel ke kolom dan CSV sumber yang telah ditentukan. Pertahankan indikator, unit, arah ranking, dan periode yang tepat.
3. **Produksi draft:** buat enam gambar statis PNG/SVG sesuai daftar yang disetujui. Jangan memasukkan peta.
4. **Rekonsiliasi angka:** cocokkan label kartu dan titik anotasi dengan sumber CSV; cocokkan seluruh 15 wilayah pada grafik regional.
5. **Pemeriksaan visual:** periksa clipping, skala, keterbacaan pada ukuran desktop dan mobile, ketepatan pembulatan, kontras, serta konsistensi warna.
6. **Aksesibilitas:** sediakan alt text dan ringkasan tekstual yang menjelaskan unit, arah tren, sumber, serta keterbatasan penting. Informasi tidak boleh dibedakan melalui warna saja.
7. **Integritas:** hitung ulang hash dataset, tiga CSV indikator, dan enam file raw; konfirmasi tidak ada yang berubah.
8. **Dokumentasi:** isi README/manifest dengan nama gambar, tujuan, sumber, unit, catatan metode, alt text, dan hash dataset yang dipakai.
9. **Serah terima:** laporkan daftar aset, hasil pemeriksaan, batasan, dan kendala. Berhenti sebelum tahap aplikasi atau interaktivitas berikutnya.

## 6. Kriteria penerimaan

Wave 3B dapat dinyatakan selesai bila:
- Keenam visual yang disetujui tersedia dalam PNG dan SVG, dengan teks yang terbaca dan tidak terpotong.
- Semua angka, unit, tahun, seri, ranking, dan label wilayah cocok dengan CSV/dataset sumber.
- Semua visual mencakup sumber, catatan mean sederhana, serta peringatan korelasi yang relevan.
- Tidak ada nilai hilang yang disamarkan, pengisian data, penggabungan ranking, atau klaim kausal.
- Grafik sensitivitas tidak mengganti hasil utama.
- Hash dataset, tiga CSV indikator, dan enam file raw sama dengan baseline/metadata.
- README/alt text tersedia dan pemeriksaan kontras dilakukan.
- Tidak ada peta yang memakai geometri belum diverifikasi.

## 7. Risiko dan hal yang menunggu keputusan

- **Geometri peta belum tersedia:** sumber resmi, lisensi, CRS, dan pencocokan nama perlu ditentukan pada tahap terpisah sebelum peta.
- **Mean bukan agregat berbobot:** kartu dan tren wajib menyatakan rata-rata sederhana 15 wilayah.
- **Pooled correlation:** 75 baris adalah pengamatan berulang untuk 15 wilayah; beri catatan panel di gambar.
- **Kemiskinan–RLS:** korelasi pooled berubah arah saat 10 flag IQR dikecualikan sementara; visual harus menyertakan catatan sensitivitas.
- **Thumbnail inspirasi:** halaman katalog dan metadata referensi ditemukan, tetapi thumbnail tidak dapat diperiksa melalui browser yang tersedia. Rencana mengadaptasi hanya prinsip umum yang tercatat dalam katalog.

## 8. Persetujuan yang diminta

Sebelum mulai Wave 3B, mohon tim menyetujui:
1. Paket enam gambar statis di atas dan ekspor PNG + SVG.
2. Gaya visual serta aturan label/satuan/peringatan pada Wave 3A.
3. Peta dikecualikan sampai geometri administrasi resmi dan lisensinya tervalidasi.
4. Wave 3B tetap statis: tidak ada situs, dashboard, filter interaktif, atau perubahan dataset.

Pekerjaan Wave 3B belum dimulai; menunggu persetujuan tim.
