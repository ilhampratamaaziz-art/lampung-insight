# Spesifikasi Desain Halaman 2: Kemiskinan — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_POVERTY_PAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 6 (Page 2: Kemiskinan)  
**Rute URL:** `/kemiskinan`  
**Judul Halaman (`H1`):** **Data Kemiskinan Provinsi Lampung**  
**Aksen Indikator:** Biru `#2875B8` (teks aksen `#1E5D94`, palet peta `#E3EFF8 → #0F385E`)

---

## 1. Tujuan Halaman & Kepatuhan Data

Halaman **Data Kemiskinan Provinsi Lampung** menyajikan eksplorasi lengkap indikator **Persentase Penduduk Miskin** pada `15` kabupaten/kota periode `2021–2025` bersumber dari BPS Provinsi Lampung (`domain_id=1800`, `var_id=36`).

**Dua Aturan Keras Data yang Wajib Tampil:**
1. **Seri Maret Saja:** Seluruh angka menggunakan **seri Maret** (`Maret 2021 – Maret 2025`). Halaman **tidak pernah** mencampur data kemiskinan Maret dengan data September.
2. **Peta Geografis Tahun 2025 Saja:** Peta koroplet yang ditampilkan khusus tahun referensi **`2025`** (BPS Wilkerstat 2025 Periode 1); tidak ada pemilih peta 2021–2024 yang diaktifkan.

---

## 2. Spesifikasi 10 Seksi Wajib

### Seksi 1 — Pengantar Halaman (*Page Introduction*)
- Breadcrumb: `Beranda / Kemiskinan`.
- Bilah aksen vertikal `4px #2875B8` di sisi kiri `H1`: **Data Kemiskinan Provinsi Lampung**.
- Subjudul: *"Persentase penduduk miskin menurut kabupaten/kota berdasarkan publikasi resmi BPS Provinsi Lampung (Seri Maret, 2021–2025)."*
- Lencana konteks: `Satuan: Persen (%)` · `Seri: Maret` · `Periode: 2021–2025` · `Peta: 2025`.

### Seksi 2 — Definisi Indikator (*Indicator Definition*)
- Kartu ekspansi/ringkas (*editorial callout* berbatas `#9DC4E4`, latar `#EBF4FB`):
  - **Definisi Resmi:** Persentase penduduk yang memiliki rata-rata pengeluaran per kapita per bulan di bawah Garis Kemiskinan (GK) pada periode survei **Maret** (Susenas BPS).
  - **Cara Membaca Arah Nilai:** Nilai persentase yang lebih rendah menunjukkan proporsi penduduk miskin yang lebih kecil; selisih perubahan antartahun dinyatakan dalam **poin persentase (pp)**, bukan persentase relatif biasa, agar tidak membingungkan.
  - **Peringatan Seri Waktu:** *"Data yang disajikan seluruhnya menggunakan seri Maret (2021–2025) dan tidak dicampur dengan seri September."*

### Seksi 3 — Ringkasan Tahun Referensi Terbaru (`2025`)
Grid `4` kartu KPI ringkas (`4` kolom desktop, `2×2` tablet, `1` kolom mobile):
1. **Rata-rata Sederhana 2025:** **`9,55%`** *(persis `9,546000%`; label wajib: "Rata-rata sederhana 15 kab./kota, bukan agregat provinsi tertimbang")*.
2. **Perubahan 2021–2025:** **`−2,60 pp`** *(turun dari `12,15%` pada 2021; seluruh 15 wilayah menurun)*.
3. **Terendah 2025 (Peringkat #1):** **`5,92%`** — **Mesuji** *(diikuti Metro `6,44%` dan Tulang Bawang Barat `6,72%`)*.
4. **Tertinggi 2025 (Peringkat #15):** **`15,78%`** — **Lampung Utara** *(rentang antarwilayah 2025: `9,86` pp, menyempit dari `12,09` pp pada 2021)*.

### Seksi 4 — Tren Kemiskinan 2021–2025 (*Line Chart*)
- **Judul Grafik:** *Tren Persentase Penduduk Miskin di Provinsi Lampung (2021–2025)*
- **Subjudul:** *Rata-rata sederhana 15 kabupaten/kota dan rentang observasi wilayah · Seri Maret · Persen (%)*
- **Sumbu:** Sumbu X = Tahun (`2021`, `2022`, `2023`, `2024`, `2025`); Sumbu Y = Persentase Penduduk Miskin (`%`, rentang `0% – 22%` mulai dari nol).
- **Satuan:** `Persen (%)`.
- **Legenda:** Garis rata-rata sederhana (`#102B46`, *dashed* `2px`), pita rentang *min–maks* (`rgba(40,117,184,0.14)`, catatan: *"Rentang observasi wilayah, bukan interval kepercayaan"*), serta hingga `5` garis kabupaten/kota terpilih (pemilih *multi-select* wilayah dengan pembeda warna + bentuk titik).
- **Tooltip:** Tahun, Nama Wilayah (atau Rata-rata 15 Wil.), Nilai 2 desimal (`mis. 15,78%`), Selisih terhadap rata-rata 15 wilayah (`pp`), dan Rentang min–maks tahun terkait.
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (domain 1800, var_id 36) · Seri Maret 2021–2025`.
- **Perilaku Responsif:** Tinggi `340px` desktop, `300px` tablet, `260px` mobile; legenda berpindah ke bawah grafik pada `< 768px`; tersedia tombol *"Lihat Tabel Tren"*.

### Seksi 5 — Peringkat Wilayah (*Regional Ranking — Horizontal Bar Chart*)
- **Kontrol:** Dropdown **Pilih Tahun** (`2025` *default*, `2024`, `2023`, `2022`, `2021`) + toggle urutan (*Peringkat 1→15* atau *Tertinggi→Terendah*).
- **Judul Grafik:** *Peringkat Persentase Penduduk Miskin 15 Kabupaten/Kota, [Tahun Terpilih]*
- **Subjudul:** *Urutan peringkat proyek: persentase terendah = Peringkat 1 · Satuan: Persen (%)*
- **Sumbu:** Sumbu X = Persentase (`%`, wajib mulai dari `0%`); Sumbu Y = `15` Kabupaten/Kota dengan label lengkap (tanpa pemotongan teks).
- **Satuan:** `Persen (%)`.
- **Legenda:** Batang wilayah (`#2875B8`; sorotan `#0F385E` untuk nilai tertinggi dan `#5FA2D3` untuk nilai terendah bila perlu, disertai label angka langsung 2 desimal di ujung batang) + garis referensi vertikal `#102B46` *dashed* untuk rata-rata sederhana tahun terpilih (`9,55%` pada 2025).
- **Tooltip:** Peringkat (`#1–#15`), Nama Kabupaten/Kota, Nilai 2 desimal (`%`), Tahun, Peringkat 2021 & pergerakan posisi.
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (var_id 36) & data/analysis/regional_ranking.csv · Tahun [2021–2025]`.
- **Perilaku Responsif:** Tinggi tetap `520px` agar seluruh 15 batang memiliki ruang sentuh nyaman dan nama wilayah panjang (`Tulang Bawang Barat`, `Bandar Lampung`) tidak terpotong di mobile (`label width` adaptif atau label di atas batang pada `< 480px`).

### Seksi 6 — Perbandingan Perubahan Antarwilayah 2021–2025 (*Diverging Lollipop Chart*)
- **Judul Grafik:** *Perubahan Persentase Penduduk Miskin per Kabupaten/Kota (2021–2025)*
- **Subjudul:** *Nilai Maret 2025 dikurangi Maret 2021 · Satuan perubahan: poin persentase (pp) · Seluruh 15 wilayah mengalami penurunan*
- **Sumbu:** Sumbu X = Perubahan absolut (`−5,00` s.d. `+1,00` pp dengan garis vertikal tegas pada `0,00`); Sumbu Y = 15 Kabupaten/Kota diurutkan dari penurunan terbesar (**Pesawaran `−4,18` pp**, **Lampung Utara `−3,85` pp**, **Way Kanan `−3,73` pp**) hingga terkecil (**Tulang Bawang Barat `−1,60` pp**).
- **Satuan:** `poin persentase (pp)`.
- **Legenda:** Lollipop Biru `#2875B8` mengarah ke kiri garis `0,00` (penurunan angka kemiskinan) + label angka langsung 2 desimal.
- **Tooltip:** Wilayah, Nilai 2021 (`%`), Nilai 2025 (`%`), Perubahan Absolut (`pp`), Perubahan Relatif (`%`), dan Klasifikasi (`Kemiskinan menurun`).
- **Sumber & Periode:** `Sumber: data/analysis/regional_indicator_changes.csv · Periode 2021–2025 (Deskriptif, non-kausal)`.
- **Perilaku Responsif:** Tinggi `480px`, label angka di ujung titik; pada mobile `< 480px` label wilayah diletakkan rapi di atas batang tipis.

### Seksi 7 — Peta Koroplet Kemiskinan 2025 (*Embedded 2025 Choropleth Map*)
- **Tata Letak:** Grid `2` kolom di desktop (`65%` kanvas peta Leaflet tanpa *basemap* eksternal + `35%` panel ringkasan kelas & wilayah terpilih), bertumpuk di tablet/mobile.
- **Judul Peta:** *Sebaran Geografis Persentase Penduduk Miskin Menurut Kabupaten/Kota, 2025*
- **Subjudul:** *Klasifikasi Natural Breaks (Fisher–Jenks, 5 Kelas · GVF = 0,9815) · Tahun Referensi Peta: 2025*
- **Legenda Eksak Wave 3C.3 (Tidak Dimodifikasi):**
  - `K1` (`#E3EFF8`, `3` wil): `5,92% – 6,83%` *(Mesuji, Metro, Tulang Bawang Barat)*
  - `K2` (`#ABD0EB`, `3` wil): `6,84% – 8,48%` *(Bandar Lampung, Tulang Bawang, Pringsewu)*
  - `K3` (`#5FA2D3`, `4` wil): `8,49% – 10,52%` *(Way Kanan, Lampung Tengah, Lampung Barat, Tanggamus)*
  - `K4` (`#2875B8`, `4` wil): `10,53% – 13,96%` *(Pesawaran, Lampung Selatan, Pesisir Barat, Lampung Timur)*
  - `K5` (`#0F385E`, `1` wil): `13,97% – 15,78%` *(Lampung Utara)*
- **Tooltip:** Nama Wilayah, Persentase Penduduk Miskin, Nilai (`%`), Tahun (`2025`), Kelas (`K1–K5`), Peringkat (`#1–#15`).
- **Tautan & Penafian Wajib:** Tombol `Buka di Peta Interaktif Penuh →` (`/peta-interaktif?indikator=kemiskinan`) + teks penyangkalan wajib BPS Wilkerstat 2025 Periode 1 dan keterangan *"Peta geografis saat ini tersedia untuk tahun 2025 saja."*

### Seksi 8 — Tabel Data Wilayah Lengkap (*Regional Data Table*)
- Tabel dapat diurutkan (*sortable*) berisi `15` baris kabupaten/kota dengan kolom: `Peringkat 2025` · `Kode BPS` · `Kabupaten/Kota` · `2021 (%)` · `2022 (%)` · `2023 (%)` · `2024 (%)` · `2025 (%)` · `Δ 2021–2025 (pp)` · `Kelas Peta 2025`.
- Dilengkapi kotak pencarian cepat nama wilayah dan baris kaki (*summary row*) menampilkan **Rata-rata Sederhana 15 Wilayah** (`12,15%` → `9,55%`, `−2,60` pp).

### Seksi 9 — Sumber dan Metodologi
- Kartu terstruktur berisi: `domain_id=1800`, `var_id=36`, seri **Maret**, tautan resmi BPS Provinsi Lampung, catatan validasi 75 observasi (0 missing), catatan Wilkerstat 2025 Periode 1, dan tautan `Lihat Metodologi Lengkap →` (`/metodologi#definisi`).

### Seksi 10 — Bagian Unduhan Data (*Download Section — Keputusan Gate 1 #2*)
- Panel unduhan publik terkurasi (tanpa berkas mentah `data/raw/`):
  1. **Unduh CSV Kemiskinan (2021–2025):** salinan terproses (`75` baris, `~8 KB`, lengkap kolom satuan & sumber).
  2. **Unduh GeoJSON Kemiskinan 2025:** `lampung_poverty_2025.geojson` (`15` MultiPolygon `EPSG:4326`, `~1,69 MB`, lengkap properti & metadata Wilkerstat).
  3. **Unduh Metadata & Catatan Sumber:** metadata JSON terkurasi + tombol *"Salin Sitasi BPS"*.
- Pengingat atribusi wajib tampil tepat di samping tombol unduh.

---

## 3. Tata Letak Responsif, Empty/Error States, dan Aksesibilitas

- **Desktop (`1440px`):** Kontainer `1280px`; 4 KPI sejajar; Seksi 5 & 6 dapat ditampilkan bertumpuk lega atau dalam tab berpasangan; peta 65/35; unduhan 3 kartu sejajar.
- **Tablet (`768px`):** KPI 2×2; grafik lebar penuh; peta 100% di atas kartu ringkasan kelas; tabel gulir horizontal dengan kolom `Kabupaten/Kota` *sticky* di kiri.
- **Mobile (`375px`):** 1 kolom penuh; tombol unduh bertumpuk `width: 100%`; peta tinggi `300px` dengan tombol pintas *"Pilih Wilayah di Daftar"*.
- **Empty & Error States:** Filter pencarian tabel 0 hasil → pesan netral + tombol *Reset*; kegagalan muat peta/grafik → *Error Boundary* terisolasi dengan tabel 15 wilayah tetap dapat dibaca utuh.
- **Aksesibilitas:** Seluruh 3 grafik memiliki alternatif tabel data; peringkat dijelaskan secara tekstual (*"Peringkat 1 = persentase terendah"*); legenda peta menggunakan kode `K1–K5` + rentang angka.
