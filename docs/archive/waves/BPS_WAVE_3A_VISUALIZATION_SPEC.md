# Lampung Insight — Spesifikasi Visualisasi Wave 3A

**Tahap:** Perencanaan  
**Arah desain:** minimalis modern dan profesional  
**Bahasa produk:** Bahasa Indonesia  
**Status:** Spesifikasi dan rencana disusun; tidak ada situs atau visualisasi yang dibangun.

## 1. Tujuan dan batas pekerjaan

Lampung Insight akan menyajikan perkembangan kemiskinan, pendidikan, dan kesehatan di 15 kabupaten/kota Provinsi Lampung secara mudah dibaca dan dapat ditelusuri ke sumbernya. Spesifikasi ini mengarahkan struktur informasi, pilihan visual, aturan interaksi, standar akurasi, geografi, responsivitas, dan aksesibilitas.

Dasar data yang diperiksa:
- Dataset tervalidasi memiliki 225 observasi: 15 wilayah × 5 tahun (2021–2025) × 3 indikator.
- Wave 1 dan Wave 1.6 berstatus LOLOS; Wave 2A berstatus SIAP; keluaran Wave 2B–2E konsisten dengan dataset.
- Persentase Penduduk Miskin memakai seri yang cross-check-nya merujuk periode Maret; RLS memakai Metode Baru; UHH memakai LF SP2020.
- Mean yang tersedia adalah rata-rata sederhana 15 nilai kabupaten/kota per tahun, bukan agregat Provinsi Lampung berbobot penduduk.

Wave 3A dan rencana Wave 3B terbatas pada dokumentasi. Tidak ada grafik, aplikasi, data baru, atau perubahan dataset yang dibuat dalam tahap ini.

## 2. Arsitektur informasi

| Halaman | Tujuan | Isi dan visual utama |
|---|---|---|
| Beranda / Ikhtisar | Memperkenalkan tiga indikator dan temuan deskriptif | Tiga kartu ringkasan 2025 dan perubahan 2021–2025; tiga panel tren; ringkasan sumber; peta hanya jika geometri wilayah sudah diverifikasi |
| Kemiskinan | Menjelaskan seri kemiskinan dan variasi antardaerah | Tren 2021–2025; ranking horizontal per kabupaten/kota; perubahan 2021–2025; rentang maksimum–minimum; tabel detail wilayah |
| Pendidikan | Menjelaskan RLS Metode Baru | Tren; perbandingan wilayah; ranking; perubahan wilayah; tabel detail |
| Kesehatan | Menjelaskan UHH LF SP2020 | Tren; perbandingan wilayah; ranking; perubahan wilayah; penjelasan metode LF SP2020 dan pembeda dari seri SP2010 |
| Perbandingan Wilayah | Membandingkan nilai dan posisi relatif 15 wilayah | Ranking per indikator; perubahan nilai; gap maksimum–minimum; peta hanya setelah geometri dan pencocokan nama lulus validasi |
| Hubungan Antarindikator | Menampilkan asosiasi dan batas interpretasinya | Tiga scatter plot; koefisien Pearson dan Spearman; panel ringkas pooled, tahunan, dan perubahan; sensitivitas Kemiskinan–RLS dan catatan struktur panel |
| Metodologi & Data | Membuat definisi dan asal data transparan | Definisi, satuan, periode, metode, sumber, validasi, penjelasan mean sederhana, keterbatasan, dan tautan unduhan |

Navigasi produk akhir dapat berupa menu utama dengan label yang sama. Wave 3B hanya membuat aset statis, bukan navigasi situs atau kontrol interaktif.

## 3. Spesifikasi visual per halaman

### 3.1 Beranda / Ikhtisar
- Kartu indikator menampilkan mean sederhana 2025 dan perubahan mean sederhana 2021–2025. Label harus menyebut “rata-rata sederhana 15 kabupaten/kota”.
- Tiga panel tren memakai skala dan satuan masing-masing indikator. Rentang minimum–maksimum harus diberi label sebagai rentang observasi antarwilayah, bukan interval kepercayaan.
- Ringkasan temuan menyertakan tahun dan unit, serta tidak menyebut perubahan kemiskinan sebagai dampak kebijakan.
- Peta mini hanya boleh hadir setelah pemeriksaan geometri pada bagian 8 lulus. Jika belum, ganti dengan daftar wilayah teratas/terbawah per indikator dan tautan ke tabel.

### 3.2 Kemiskinan
- Tren garis 2021–2025 untuk mean sederhana per tahun. Tampilkan nilai tahun terakhir dan anotasi perubahan mean 2021–2025.
- Grafik horizontal per wilayah untuk satu tahun yang dipilih secara eksplisit; untuk aset statis Wave 3B gunakan 2025. Urutkan dari persentase terendah ke tertinggi dan jelaskan bahwa peringkat proyek menempatkan angka terendah pada rank 1.
- Grafik perubahan 2021–2025 menampilkan perubahan dalam poin persentase dengan garis nol yang jelas.
- Grafik gap memakai rentang maksimum–minimum tahunan. Sebut sebagai rentang sederhana, bukan ukuran ketimpangan formal.

### 3.3 Pendidikan
- Tren mean sederhana RLS tahunan, satuan tahun.
- Perbandingan/ranking wilayah tahun 2025, diurutkan dari RLS tertinggi ke terendah.
- Grafik perubahan 2021–2025 dengan titik nol dan label perubahan absolut.
- Semua judul harus menyebut “Metode Baru”; jangan mencampur seri metode lama.

### 3.4 Kesehatan
- Tren mean sederhana UHH LF SP2020, satuan tahun.
- Ranking 2025 diurutkan dari nilai tertinggi ke terendah.
- Grafik perubahan 2021–2025 dengan nilai dan satuan.
- Sertakan catatan bahwa seri yang dipakai adalah LF SP2020, bukan metode SP2010.

### 3.5 Perbandingan Wilayah
- Ranking disajikan terpisah per indikator dan memakai arah ranking masing-masing.
- Perbandingan 2021 dengan 2025 dapat memakai dumbbell atau dot plot dua titik; tampilkan kedua nilai, selisih, dan satuan.
- Gap maksimum–minimum ditampilkan per tahun dan per indikator. Jangan menyebutnya indeks ketimpangan formal.
- Peta Lampung interaktif yang diminta untuk aplikasi masa depan bukan bagian dari Wave 3B statis. Tidak ada geometri batas wilayah di berkas proyek saat ini.

### 3.6 Hubungan Antarindikator
- Tiga scatter plot: Kemiskinan–RLS, Kemiskinan–UHH, dan RLS–UHH.
- Untuk visual pooled, 75 titik adalah pasangan wilayah–tahun, bukan 75 wilayah independen. Gunakan warna atau bentuk yang membedakan tahun dan tulis peringatan panel di dekat grafik.
- Label sumbu menyertakan nama ringkas, unit, dan arah variabel; judul/teks menjelaskan seri yang dipakai.
- Tampilkan Pearson r dan Spearman ρ sebagai statistik deskriptif. Jangan membuat trendline sebagai klaim sebab-akibat; jika kelak dipakai sebagai panduan visual, beri label “garis linear deskriptif”.
- Sajikan koefisien tahunan dan korelasi perubahan di tabel pendamping agar ukuran sampel (n=15 per tahun/perubahan) jelas.
- Tampilkan sensitivitas Kemiskinan–RLS sebagai perbandingan hasil penuh dan hasil sensitivitas yang mengecualikan sementara 10 observasi RLS berflag IQR. Tegaskan data penuh tetap menjadi hasil utama.

## 4. Interaksi untuk aplikasi masa depan

Ketentuan berikut menjadi spesifikasi perilaku antarmuka, bukan pekerjaan Wave 3B:
- **Filter tahun:** memperbarui kartu nilai tahun, ranking, peta, dan tabel. Grafik tren tetap memperlihatkan 2021–2025 dan menyoroti tahun terpilih agar konteks waktunya tidak hilang.
- **Filter wilayah:** menyoroti wilayah yang sama di seluruh grafik, ranking, dan detail; grafik lain tidak menghilangkan wilayah tanpa penjelasan.
- **Pemilih indikator:** memperbarui unit, arah ranking, definisi, sumber, judul, dan data secara bersamaan.
- **Hubungan indikator:** memilih satu dari tiga pasangan; label sumbu dan koefisien harus berubah bersama.
- **Ranking:** default mengikuti definisi indikator; sorting manual diberi label bahwa itu hanya urutan tampilan dan tidak mengubah definisi rank proyek.
- **Tooltip dan detail:** menampilkan nama wilayah, tahun, nilai, unit, indikator, dan sumber. Semua informasi penting juga harus tersedia tanpa hover.
- **Unduhan:** mempertahankan nilai asli, skema kolom, sumber, dan penjelasan satuan/periode.

## 5. Sistem desain

| Peran | Token |
|---|---|
| Navy / struktur utama | #102B46 |
| Biru / kemiskinan dan aksi utama | #2875B8 |
| Hijau / pendidikan | #16865A |
| Amber / kesehatan | #D99A35 |
| Latar terang | #F4F7FA |
| Teks utama | #263746 |

Warna indikator mengidentifikasi seri, bukan penilaian baik/buruk. Jangan memakai merah–hijau sebagai satu-satunya tanda arah. Gunakan label, bentuk marker, atau pola garis sebagai pembeda tambahan.

- **Tipografi:** Inter; alternatif Plus Jakarta Sans; fallback sans-serif sistem.
- **Komponen:** kartu statistik, panel garis, bar/dot ranking, scatter plot, peta setelah validasi, tabel ranking, kontrol filter untuk aplikasi masa depan, panel sumber, dan catatan metodologi.
- **Angka:** ikuti presisi data sumber (umumnya dua desimal untuk nilai wilayah); angka ringkasan dapat memakai presisi yang dijelaskan, tidak menampilkan presisi semu.
- **Sumber dan periode:** setiap visual menampilkan indikator, tahun, unit, sumber BPS, dan seri/metode yang relevan.
- **Hierarki:** judul temuan → grafik → anotasi nilai kunci → sumber/catatan. Hindari dekorasi yang tidak menyampaikan data.

## 6. Standar akurasi

- Gunakan hanya dataset utama tervalidasi dan file analisis Wave 2 yang disetujui. Jangan mengambil atau mengestimasi data baru.
- Pertahankan nilai, label wilayah, indikator, sumber, dan tahun. Jangan mengganti nilai kosong dengan nol atau imputasi.
- Setiap chart harus menyatakan unit, periode, dan sumber. Nyatakan mean sebagai rata-rata sederhana wilayah, bukan total/mean penduduk Provinsi.
- Tampilkan arah ranking secara eksplisit: kemiskinan terendah = rank 1; RLS dan UHH tertinggi = rank 1.
- UHH harus konsisten memakai LF SP2020. Catat pembeda seri dari SP2010.
- Untuk korelasi, pisahkan pooled, tahunan, dan perubahan; tampilkan ukuran sampel dan sensitivitas. Korelasi bukan bukti sebab-akibat.
- Hindari ranking atau indeks gabungan lintas indikator.
- Setiap angka pada visual harus bisa ditelusuri ke dataset atau CSV Wave 2 yang sesuai.

## 7. Responsivitas

| Ukuran | Aturan |
|---|---|
| Desktop | Navigasi lengkap; grid multi-kolom; grafik dan tabel penuh; label nilai langsung |
| Tablet | Grid dua kolom bila terbaca; kurangi dekorasi; pertahankan label dan sumber |
| Mobile | Satu kolom; ringkas kontrol; tabel dapat digeser horizontal dengan kolom kunci tetap bila didukung; grafik memakai label yang lebih jarang tetapi tidak menghilangkan tahun atau unit |

Untuk aset Wave 3B, ekspor versi resolusi tinggi yang tetap terbaca saat diperkecil; judul, sumber, dan catatan harus tetap berada dalam kanvas.

## 8. Aksesibilitas dan geografi

### Aksesibilitas
- Kontras teks minimal mengikuti WCAG AA untuk teks normal (4,5:1); cek hasil akhir, bukan hanya token warna.
- Jangan mengandalkan warna saja. Bedakan seri menggunakan label, bentuk, pola garis, atau urutan.
- Judul, sumbu, legenda, tabel pendamping, dan teks alternatif menjelaskan isi penting.
- Pastikan istilah RLS, UHH, LF SP2020, poin persentase, mean sederhana, dan arah ranking dijelaskan.
- Aset utama tetap dapat dimengerti tanpa hover, animasi, atau interaksi.

### Geometri wilayah
Proyek saat ini tidak berisi berkas SHP, GeoJSON, GPKG, atau TopoJSON. Karena itu tidak ada peta yang boleh digambar dari tebakan atau geometri yang belum tervalidasi. Sebelum map dibuat pada tahap lain, pemilik proyek harus:
1. Memilih sumber geometri administrasi kabupaten/kota yang dapat diidentifikasi, memiliki atribusi, dan mengizinkan penggunaan.
2. Memeriksa bahwa 15 batas wilayah Lampung sesuai periode/nomenklatur yang dibutuhkan.
3. Mencatat dan memeriksa CRS sumber; jika perlu proyeksi ulang, mendokumentasikan CRS tujuan dan prosesnya.
4. Mencocokkan identitas wilayah ke 15 label resmi dataset; mendokumentasikan setiap unmatched atau perubahan nama.
5. Memeriksa geometri invalid, duplikasi, wilayah kosong, dan rendering batas.
6. Menyimpan lisensi dan atribusi. Jangan menggabungkan batas dari sumber berbeda tanpa dokumentasi.

Peta dikeluarkan dari paket statis Wave 3B sampai semua pemeriksaan tersebut disetujui.

## 9. Referensi visual dan prinsip adaptasi

Referensi berikut ditemukan melalui katalog kurasi. Browser yang tersedia tidak dapat menampilkan thumbnail, sehingga referensi dipilih dari judul, metadata, dan deskripsi katalog; ide hanya diadaptasi pada tingkat struktur, bukan menyalin tampilan.

1. **“Le grand classique des prénoms” — Le Monde.** [Karya asli](https://www.lemonde.fr/les-decodeurs/article/2025/07/20/explorez-la-popularite-des-prenoms-en-france-depuis-1900-louise-elon-jade_6622328_4355770.html) · ditemukan melalui [Dataviz Index](https://datavizindex.fr/inspiration-infographie-datavisualisation/par-types/courbes-et-series/le-grand-classique-des-prenoms-2e20bba3-a0e4-8003-b293-f2ba2386be03). **Adaptasi:** hubungan tahun dengan pilihan wilayah dipisahkan jelas; cocok untuk navigasi detail wilayah dan arah peta masa depan, tetapi geometri Lampung tetap harus diverifikasi sendiri.
2. **“Corrosive Corruption: A Correlation Between Corruption and Development” — The Economist.** [Karya asli](https://www.economist.com/graphic-detail/2011/12/02/corrosive-corruption) · ditemukan melalui [katalog scatter plot Dataviz Inspiration](https://www.dataviz-inspiration.com/scatter). **Adaptasi:** sumbu dan unit jelas, titik mewakili observasi, anotasi selektif, dan pembeda kelompok. Untuk Lampung, hindari garis atau label yang menyiratkan kausalitas; tampilkan peringatan panel dan statistik secara eksplisit.
3. **“What Qualifies as Middle-Income in Each State” — Nathan Yau, FlowingData.** [Karya asli](https://flowingdata.com/2025/10/23/middle-income-2024/) · ditemukan melalui [katalog lollipop Dataviz Inspiration](https://www.dataviz-inspiration.com/lollipop). **Adaptasi:** kategori wilayah diurutkan dan dilabeli langsung untuk perbandingan; sesuai bagi 15 kabupaten/kota, dengan urutan berbeda sesuai aturan setiap indikator.

Referensi ditemukan melalui [dataviz-inspiration.com](https://www.dataviz-inspiration.com) (Yan Holtz, katalog CC BY 4.0) dan [Dataviz Index](https://datavizindex.fr) (WeDoData; deskripsi diparafrasekan dan ditautkan).

## 10. Rencana pelaksanaan Wave 3B

Wave 3B direncanakan sebagai produksi aset statis PNG dan SVG di data/visualizations/static. Daftar gambar, data yang digunakan, format, pemeriksaan, serta gerbang persetujuan ada di dokumen [rencana Wave 3B](BPS_WAVE_3B_STATIC_VISUALIZATION_PLAN.md). Pekerjaan implementasi belum dimulai.
