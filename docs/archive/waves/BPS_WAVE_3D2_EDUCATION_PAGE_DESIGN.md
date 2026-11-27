# Spesifikasi Desain Halaman 3: Pendidikan — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_EDUCATION_PAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 7 (Page 3: Pendidikan)  
**Rute URL:** `/pendidikan`  
**Judul Halaman (`H1`):** **Data Pendidikan Provinsi Lampung**  
**Indikator Utama:** *Rata-rata Lama Sekolah (Metode Baru)* (`domain_id=1800`, `var_id=243`, Satuan: `Tahun`)  
**Aksen Indikator:** Hijau `#16865A` (teks aksen `#0F6B47`, palet peta `#E2F3EC → #0A472F`)

---

## 1. Tujuan Halaman & Guardrail Konseptual

Halaman **Data Pendidikan Provinsi Lampung** menghadirkan analisis terstruktur indikator **Rata-rata Lama Sekolah (RLS) — Metode Baru** periode `2021–2025` pada seluruh `15` kabupaten/kota.

**Dua Aturan Konseptual Wajib:**
1. **Jangan mencampuradukkan RLS dengan indikator pendidikan lain:** Desain wajib menjelaskan secara tegas bahwa **Rata-rata Lama Sekolah (RLS)** mengukur rata-rata jumlah tahun pendidikan formal yang **telah ditempuh penduduk usia 25 tahun ke atas**—**berbeda** dengan *Harapan Lama Sekolah (HLS / Expected Years of Schooling)* untuk usia 7 tahun, Angka Partisipasi Murni (APM), maupun tingkat kelulusan sekolah.
2. **Transparansi perbedaan struktural perkotaan–kabupaten:** Sepuluh observasi RLS dari `Metro` dan `Bandar Lampung` (`2021–2025`) bertanda IQR tinggi pada pemeriksaan statistik namun telah diverifikasi 100% sah terhadap sumber BPS (`outlier_review.csv`)—bukan kesalahan data.

---

## 2. Spesifikasi 10 Seksi Wajib

### Seksi 1 — Pengantar (*Introduction*)
- Breadcrumb: `Beranda / Pendidikan`.
- Bilah aksen vertikal `4px #16865A` di sisi kiri `H1`: **Data Pendidikan Provinsi Lampung**.
- Subjudul: *"Rata-rata Lama Sekolah (Metode Baru) menurut kabupaten/kota di Provinsi Lampung berdasarkan data resmi BPS (2021–2025)."*
- Lencana konteks: `Satuan: Tahun` · `Metode: Metode Baru (Usia 25+)` · `Periode: 2021–2025` · `Peta: 2025`.
- Ringkasan 4 kartu KPI (`2025`):
  1. **Rata-rata Sederhana 2025:** **`8,54 Tahun`** *(persis `8,543333` thn; label wajib: "Rata-rata sederhana 15 kab./kota, bukan agregat tertimbang")*.
  2. **Perubahan 2021–2025:** **`+0,36 Tahun`** *(naik dari `8,18` tahun pada 2021; seluruh 15 wilayah naik)*.
  3. **Tertinggi 2025 (Peringkat #1):** **`11,19 Tahun`** — **Metro** *(diikuti Bandar Lampung `11,11` tahun)*.
  4. **Terendah 2025 (Peringkat #15):** **`7,30 Tahun`** — **Mesuji** *(rentang 2025: `3,89` tahun)*.

### Seksi 2 — Definisi Indikator (*Indicator Definition*)
- Kartu penjelasan terstruktur (latar `#E8F6F0`, batas kiri `4px #16865A`):
  - **Apa yang Diukur:** Jumlah tahun belajar formal rata-rata yang telah dijalani oleh penduduk berusia **25 tahun ke atas** (komponen dimensi pengetahuan IPM Metode Baru BPS).
  - **Perbedaan dengan Indikator Lain (Kotak Pembanding Ringkas):**
    - **RLS (*Mean Years of Schooling*):** Pendidikan formal yang **sudah diselesaikan** penduduk usia `25+` tahun *(ditampilkan di halaman ini)*.
    - **HLS (*Expected Years of Schooling*):** Perkiraan lama sekolah yang **diharapkan** dialami anak usia `7` tahun ke depan *(tidak tercakup pada dataset v1)*.
    - **Indikator lain (APM/APK/APS):** Mengukur partisipasi sekolah kelompok usia sekolah saat ini *(tidak tercakup pada dataset v1)*.
  - **Cara Membaca:** Nilai lebih tinggi menunjukkan rata-rata lama pendidikan formal penduduk dewasa lebih panjang (`Peringkat 1 = nilai tertinggi`).

### Seksi 3 — Tren Historis 2021–2025 (*Line Chart*)
- **Judul Grafik:** *Tren Rata-rata Lama Sekolah (Metode Baru) di Provinsi Lampung (2021–2025)*
- **Subjudul:** *Rata-rata sederhana 15 kabupaten/kota dan rentang observasi wilayah · Satuan: Tahun*
- **Sumbu:** Sumbu X = Tahun (`2021–2025`); Sumbu Y = Rata-rata Lama Sekolah (`Tahun`, skala `0–12` tahun atau skala kontekstual `6,0–12,0` tahun dengan pengungkapan eksplisit *"Skala sumbu Y dimulai dari 6,0 tahun"* agar kenaikan `+0,36` tahun dan jeda kota–kabupaten terbaca jernih).
- **Satuan:** `Tahun`.
- **Legenda:** Garis rata-rata sederhana (`#102B46` *dashed* `2px`), pita rentang *min–maks* (`rgba(22,134,90,0.14)`, *"bukan interval kepercayaan"*), serta 1–5 garis kabupaten/kota terpilih via pemilih wilayah.
- **Tooltip:** Nama Wilayah, Tahun, Nilai 2 desimal (`mis. 11,19 Tahun`), Selisih thd rata-rata 15 wilayah (`Tahun`).
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (domain 1800, var_id 243) · Periode 2021–2025`.
- **Perilaku Responsif:** Tinggi `340px` desktop, `300px` tablet, `260px` mobile + tombol *"Lihat Tabel Tren"*.

### Seksi 4 — Perbandingan Perubahan Antarwilayah 2021–2025 (*Diverging Lollipop Chart*)
- **Judul Grafik:** *Perubahan Rata-rata Lama Sekolah per Kabupaten/Kota (2021–2025)*
- **Subjudul:** *Nilai 2025 dikurangi 2021 · Satuan: Tahun · Seluruh 15 kabupaten/kota mengalami peningkatan*
- **Sumbu:** Sumbu X = Perubahan absolut (`0,00` s.d. `+0,80` tahun dari garis vertikal `0,00`); Sumbu Y = 15 Kabupaten/Kota diurutkan dari kenaikan terbesar (**Lampung Timur `+0,69` thn**, **Lampung Tengah `+0,58` thn**, **Pesisir Barat `+0,57` thn**) hingga terkecil (**Bandar Lampung `+0,16` thn**, **Way Kanan `+0,20` thn**, **Mesuji `+0,22` thn**, **Metro `+0,22` thn**).
- **Satuan:** `Tahun`.
- **Legenda:** Lollipop Hijau `#16865A` mengarah ke kanan garis nol + label 2 desimal langsung.
- **Tooltip:** Wilayah, Nilai 2021 (`Tahun`), Nilai 2025 (`Tahun`), Perubahan Absolut (`+Tahun`), Perubahan Relatif (`%`).
- **Sumber & Periode:** `Sumber: data/analysis/regional_indicator_changes.csv · Periode 2021–2025`.
- **Perilaku Responsif:** Tinggi `480px`, label lengkap 15 wilayah tanpa pemotongan.

### Seksi 5 — Peringkat Wilayah (*Regional Ranking — Horizontal Bar Chart*)
- **Kontrol:** Dropdown **Pilih Tahun** (`2025` *default*, `2024`, `2023`, `2022`, `2021`).
- **Judul Grafik:** *Peringkat Rata-rata Lama Sekolah 15 Kabupaten/Kota, [Tahun Terpilih]*
- **Subjudul:** *Urutan peringkat proyek: nilai tertinggi = Peringkat 1 · Satuan: Tahun*
- **Sumbu:** Sumbu X = `0` s.d. `12` `Tahun` (wajib mulai dari `0`); Sumbu Y = 15 Kabupaten/Kota (`#1 Metro 11,19`, `#2 Bandar Lampung 11,11`, `#3 Pesisir Barat 8,76` ... `#15 Mesuji 7,30` pada 2025).
- **Satuan:** `Tahun`.
- **Legenda:** Batang Hijau `#16865A` (aksen `#0A472F` pada 2 wilayah kota kelas `K5`) + garis vertikal rata-rata sederhana tahun terpilih (`8,54` thn pada 2025).
- **Tooltip:** Peringkat (`#1–#15`), Wilayah, Nilai (`Tahun`), Tahun, Pergerakan peringkat 2021→2025.
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (var_id 243) & regional_ranking.csv · Tahun [2021–2025]`.
- **Perilaku Responsif:** Tinggi `520px`, label penuh tanpa elipsis.

### Seksi 6 — Peta Koroplet Pendidikan 2025 (*Embedded 2025 Choropleth Map*)
- **Tata Letak:** Grid 65/35 desktop, bertumpuk tablet/mobile; kanvas Leaflet tanpa *basemap* eksternal di atas latar `#EAF2F8`.
- **Judul Peta:** *Sebaran Geografis Rata-rata Lama Sekolah Menurut Kabupaten/Kota, 2025*
- **Subjudul:** *Klasifikasi Natural Breaks (Fisher–Jenks, 5 Kelas · GVF = 0,9932) · Tahun Referensi Peta: 2025*
- **Legenda Eksak Wave 3C.3:**
  - `K1` (`#E2F3EC`, `1` wil): `7,30 – 7,46` *(Mesuji)*
  - `K2` (`#A6DBC5`, `2` wil): `7,47 – 7,86` *(Tanggamus, Tulang Bawang Barat)*
  - `K3` (`#52B38C`, `5` wil): `7,87 – 8,32` *(Tulang Bawang, Way Kanan, Lampung Selatan, Pesawaran, Lampung Tengah)*
  - `K4` (`#16865A`, `5` wil): `8,33 – 9,93` *(Lampung Timur, Lampung Barat, Lampung Utara, Pringsewu, Pesisir Barat)*
  - `K5` (`#0A472F`, `2` wil): `9,94 – 11,19` *(Bandar Lampung, Metro)*
- **Tooltip & Tautan:** Nama Wilayah, RLS Metode Baru, Nilai (`Tahun`), Tahun (`2025`), Kelas (`K1–K5`), Peringkat (`#1–#15`); tombol `Buka di Peta Interaktif Penuh →` (`/peta-interaktif?indikator=pendidikan`); penyangkalan wajib BPS Wilkerstat 2025 Periode 1.

### Seksi 7 — Tabel Data Wilayah Lengkap (*Regional Table*)
- Tabel *sortable* `15` kabupaten/kota dengan kolom: `Peringkat 2025` · `Kode BPS` · `Kabupaten/Kota` · `2021 (Thn)` · `2022` · `2023` · `2024` · `2025 (Thn)` · `Δ 2021–2025 (Thn)` · `Kelas Peta 2025` + baris ringkasan Rata-rata Sederhana (`8,18` → `8,54`, `+0,36` thn).

### Seksi 8 — Catatan Interpretasi (*Interpretation Notes*)
- **Jeda Perkotaan vs Kabupaten:** Menjelaskan fakta deskriptif bahwa pada 2025 terdapat jarak `2,35` tahun antara kabupaten tertinggi (`Pesisir Barat 8,76` thn) dan kota terendah (`Bandar Lampung 11,11` thn), sehingga distribusi RLS bersifat bimodal (*two-cluster*).
- **Status Observasi Bertanda IQR:** Menegaskan bahwa `10` observasi RLS dari `Bandar Lampung` dan `Metro` (`2021–2025`) yang terdeteksi oleh aturan statistik `1,5 × IQR` adalah **data resmi valid BPS** (`outlier_review.csv`) yang tetap dipertahankan penuh pada dataset utama, namun memengaruhi hasil korelasi (dibahas khusus pada `/analisis-data`).

### Seksi 9 — Sumber dan Metodologi
- Rincian BPS `domain_id=1800`, `var_id=243`, Metode Baru IPM, validasi 75 observasi (0 missing), Wilkerstat 2025 Periode 1, dan tautan `/metodologi#definisi`.

### Seksi 10 — Bagian Unduhan Data (*Download Section — Keputusan Gate 1 #2*)
1. **Unduh CSV Pendidikan / RLS (2021–2025):** salinan terproses (`75` baris, `~8 KB`).
2. **Unduh GeoJSON Pendidikan 2025:** `lampung_education_2025.geojson` (`15` MultiPolygon `EPSG:4326`, `~1,69 MB`).
3. **Unduh Metadata & Sitasi BPS:** metadata JSON terkurasi + tombol *"Salin Sitasi BPS"*.

---

## 3. Tata Letak Responsif, Empty/Error States, dan Aksesibilitas

- **Desktop (`1440px`), Tablet (`768px`), Mobile (`375px`):** Mengikuti pola simetris konsisten halaman indikator (`BPS_WAVE_3D2_POVERTY_PAGE_DESIGN.md`) dengan aksen Hijau `#16865A`/`#0F6B47`.
- **Empty & Error States:** Pencarian tabel tanpa hasil menampilkan pesan ramah + *Reset*; galat grafik/peta terisolasi per komponen sementara tabel 15 wilayah tetap dapat diakses.
- **Aksesibilitas:** Teks aksen memakai `#0F6B47` (kontras `6,5:1` di `#FFFFFF`), arah peringkat dijelaskan eksplisit (*"Peringkat 1 = RLS tertinggi"*), dan seluruh grafik disertai akses tabel data.
