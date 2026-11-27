# Peta Tematik Geospasial Statis (Wave 3C.3) — Lampung Insight

Direktori ini memuat enam berkas peta koroplet (*choropleth*) statis resolusi tinggi (PNG 300 DPI dan SVG vektor) untuk tiga indikator pembangunan utama Provinsi Lampung tahun referensi **2025**.

## 1. Daftar Berkas Peta

| No. | Berkas PNG (300 DPI, `2550 × 2180` px) | Berkas SVG (Vektor) | Indikator BPS (2025) | Satuan | Metode Klasifikasi |
|---:|---|---|---|---|---|
| 1 | `poverty_choropleth_2025.png` | `poverty_choropleth_2025.svg` | Persentase Penduduk Miskin (Maret 2025) | Persen (`%`) | Natural Breaks / Fisher–Jenks (`5` kelas, `GVF = 0,9815`) |
| 2 | `education_choropleth_2025.png` | `education_choropleth_2025.svg` | Rata-rata Lama Sekolah (Metode Baru) | `Tahun` | Natural Breaks / Fisher–Jenks (`5` kelas, `GVF = 0,9932`) |
| 3 | `health_choropleth_2025.png` | `health_choropleth_2025.svg` | Umur Harapan Hidup Saat Lahir (UHH) — LF SP2020 | `Tahun` | Natural Breaks / Fisher–Jenks (`5` kelas, `GVF = 0,9753`) |

## 2. Alasan Pemilihan Metode Klasifikasi (Fisher–Jenks, 5 Kelas)

Distribusi 15 nilai aktual kabupaten/kota tahun 2025 dievaluasi pada tiga metode yang diizinkan (*Equal Interval*, *Quantile*, dan *Natural Breaks / Jenks*):

1. **Equal Interval (`5` kelas) ditolak** karena menghasilkan **dua kelas kosong** (`0` wilayah) pada indikator Rata-rata Lama Sekolah akibat jeda alami sebesar `2,35` tahun antara kabupaten tertinggi (Pesisir Barat `8,76` tahun) dan dua wilayah perkotaan (Bandar Lampung `11,11` tahun; Metro `11,19` tahun).
2. **Quantile (`5` kelas, `3` wilayah/kelas) ditolak** karena menggabungkan nilai yang secara substantif jauh berbeda ke dalam satu kelas yang sama (misalnya menggabungkan Pesisir Barat `8,76` tahun bersama Bandar Lampung `11,11` dan Metro `11,19` tahun pada RLS, serta menyatukan Pesisir Barat `12,13%` dengan Lampung Utara `15,78%` pada Kemiskinan).
3. **Fisher–Jenks Natural Breaks (`5` kelas) dipilih** untuk ketiga peta karena meminimalkan varians internal kelas dengan *Goodness of Variance Fit (GVF)* sangat tinggi (`0,9815` pada Kemiskinan; `0,9932` pada Pendidikan; `0,9753` pada Kesehatan), menghasilkan batas kelas yang tegas, tidak tumpang tindih, dan **nol kelas kosong**.

Setiap peta menggunakan skala warna *sequential* satu arah (terang = nilai angka lebih rendah, gelap = nilai angka lebih tinggi) yang dikoordinasikan dengan identitas desain Wave 3A (`Biru #2875B8` untuk Kemiskinan, `Hijau #16865A` untuk Pendidikan, dan `Amber/Oker #D99A35` untuk Kesehatan) tanpa pewarnaan merah–hijau normatif.

## 3. Tipografi, Proyeksi, dan Tata Letak

- **Tipografi:** `Segoe UI` (digunakan secara konsisten dengan Wave 3B karena `Inter` dan `Plus Jakarta Sans` tidak terpasang pada sistem host Windows, dengan fallback `Arial, sans-serif` pada SVG).
- **Proyeksi Peta:** Equirectangular terkoreksi lintang tengah Lampung (`cos(-4,9462°) = 0,996276`) dari koordinat sumber `EPSG:4326` (WGS 84), dilengkapi garis gratikul, penunjuk arah utara (`U`), dan skala geodesik `0–50 km`. Seluruh `101` poligon (termasuk pulau-pulau pesisir di Teluk Lampung, Selat Sunda, dan pesisir barat) serta `7` lubang poligon interior dipertahankan utuh.
- **Keterbacaan Wilayah Kecil & Tabel Pendamping:** Wilayah dengan luas kecil atau bentuk memanjang (`Kota Metro`, `Kota Bandar Lampung`, `Pringsewu`, dan `Tulang Bawang Barat`) diberi garis penunjuk (*leader line*) ke kartu label di ruang terbuka, didampingi tabel lengkap 15 wilayah di sisi kanan setiap peta.

## 4. Sumber, Atribusi, dan Catatan Metodologi Wajib

- **Sumber indikator:** Badan Pusat Statistik Provinsi Lampung (`data/processed/lampung_insight_dataset.csv`, BPS Web API domain `1800`; tahun referensi `2025`).
- **Sumber geometri:** *Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1* (`wilkerstat:kabupaten_2025_1`), Badan Pusat Statistik Republik Indonesia.
- **Portal:** https://sig.bps.go.id/peta-wilkerstat (diakses `26 November 2026`).
- **Catatan metodologi wajib:** *"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."* BPS Wilkerstat 2025 Periode 1 memiliki relasi kode wilayah 1:1 dengan kode administrasi Kemendagri 2025, namun bukan pengganti penetapan batas hukum definitif oleh instansi berwenang.

## 5. Referensi Desain Kartografis

Prinsip tata letak diadaptasi secara struktural dari:
- **How Britain Voted** — Gregor Aisch · [karya asli](https://driven-by-data.net/2017/06/08/how-britain-voted.html) · ditemukan melalui [dataviz-inspiration.com](https://www.dataviz-inspiration.com/choropleth) *(adaptasi: penyandingan peta koroplet dengan tabel referensi ringkas dan penandaan wilayah perkotaan padat)*.
- **CO2 emissions in Europe** — Joseph Barbier · [karya asli](https://python-graph-gallery.com/web-map-with-custom-legend/) · ditemukan melalui [dataviz-inspiration.com](https://www.dataviz-inspiration.com/map) *(adaptasi: pelabelan nilai langsung yang kontras di dalam poligon besar dan garis penunjuk ke ruang kosong untuk wilayah kecil bernilai ekstrem seperti Kota Metro dan Kota Bandar Lampung)*.
- **EU Regions** — Maarten Lambrechts · [karya asli](https://pudding.cool/2019/04/eu-regions/) · ditemukan melalui [dataviz-inspiration.com](https://www.dataviz-inspiration.com/map) *(adaptasi: legenda kelas horizontal berjenjang di atas peta serta batas putih bersih antarwilayah di atas latar perairan berintensitas rendah)*.

Referensi ditemukan melalui [dataviz-inspiration.com](https://www.dataviz-inspiration.com) (Yan Holtz, CC BY 4.0).
