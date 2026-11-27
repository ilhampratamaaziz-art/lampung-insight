# Spesifikasi Desain Halaman 4: Kesehatan — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_HEALTH_PAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 8 (Page 4: Kesehatan)  
**Rute URL:** `/kesehatan`  
**Judul Halaman (`H1`):** **Data Kesehatan Provinsi Lampung**  
**Indikator Utama:** *Umur Harapan Hidup Saat Lahir (UHH) — LF SP2020* (`domain_id=1800`, `var_id=241`, Satuan: `Tahun`)  
**Aksen Indikator:** Amber `#D99A35` *(elemen grafis/garis non-teks)* · Dark Amber `#8A5A0A` / `#683D05` *(wajib untuk teks & label aksesibel WCAG AA)* · Palet peta `#FBF0D9 → #683D05`

---

## 1. Tujuan Halaman & Guardrail Metodologi LF SP2020

Halaman **Data Kesehatan Provinsi Lampung** menyajikan indikator **Umur Harapan Hidup Saat Lahir (UHH) — Seri Long Form SP2020 (LF SP2020)** periode `2021–2025` untuk seluruh `15` kabupaten/kota.

**Tiga Aturan Keras Desain Halaman Kesehatan:**
1. **Pemisahan Tegas LF SP2020 vs SP2010:** Desain wajib membedakan secara eksplisit seri **LF SP2020** (yang digunakan di seluruh dataset ini) dengan seri **SP2010** yang lebih lama. Dilarang menggabungkan atau menyandingkan seri LF SP2020 dan SP2010 secara diam-diam dalam satu grafik atau tabel.
2. **Integritas Visual pada Rentang Nilai Sempit:** Karena seluruh 15 wilayah tahun 2025 berada pada rentang sempit `74,16 – 75,86` tahun, grafik peringkat menggunakan **Cleveland Dot Plot** (sesuai konvensi tervalidasi Wave 3B `02_regional_ranking_2025.png`) agar tidak menimbulkan distorsi panjang batang yang menyesatkan, sementara grafik garis tren menampilkan lencana pengungkapan sumbu non-nol secara jelas.
3. **Kontras Aksesibel Warna Amber:** Seluruh teks aksen, lencana teks, dan label di atas latar putih/terang **wajib** memakai `#8A5A0A` (`5,9:1`) atau `#683D05` (`8,8:1`), bukan `#D99A35` (`2,5:1`).

---

## 2. Spesifikasi 10 Seksi Wajib

### Seksi 1 — Pengantar (*Introduction*)
- Breadcrumb: `Beranda / Kesehatan`.
- Bilah aksen vertikal `4px #D99A35` di sisi kiri `H1`: **Data Kesehatan Provinsi Lampung**.
- Subjudul: *"Umur Harapan Hidup Saat Lahir (UHH) metode Long Form SP2020 menurut kabupaten/kota di Provinsi Lampung berdasarkan data resmi BPS (2021–2025)."*
- Lencana konteks: `Satuan: Tahun` · `Metode: LF SP2020` · `Periode: 2021–2025` · `Peta: 2025`.
- Ringkasan 4 kartu KPI (`2025`):
  1. **Rata-rata Sederhana 2025:** **`74,62 Tahun`** *(persis `74,617333` thn; label wajib: "Rata-rata sederhana 15 kab./kota, bukan agregat tertimbang")*.
  2. **Perubahan 2021–2025:** **`+0,90 Tahun`** *(naik dari `73,72` tahun pada 2021; seluruh 15 wilayah naik)*.
  3. **Tertinggi 2025 (Peringkat #1):** **`75,86 Tahun`** — **Metro** *(diikuti Bandar Lampung `75,21` tahun)*.
  4. **Terendah 2025 (Peringkat #15):** **`74,16 Tahun`** — **Mesuji** *(rentang 2025: `1,70` tahun, melebar konsisten dari `1,33` tahun pada 2021)*.

### Seksi 2 — Definisi Indikator (*Indicator Definition*)
- Kartu penjelasan (latar `#FFFFFF`, batas `#D7E0E8`, aksen kiri `#8A5A0A`):
  - **Definisi Resmi:** Rata-rata perkiraan lama hidup (dalam tahun) yang diharapkan akan ditempuh oleh bayi yang baru lahir pada periode referensi tertentu dengan asumsi pola mortalitas menurut umur yang berlaku saat itu tetap konstan.
  - **Cara Membaca:** Nilai lebih tinggi menunjukkan estimasi rata-rata harapan hidup saat lahir lebih panjang (`Peringkat 1 = nilai tertinggi`).

### Seksi 3 — Catatan Metodologi LF SP2020 (*Dedicated Callout Box*)
- Kotak peringatan informatif (latar `#FDF6E7`, batas `#E8C47A`, teks `#7A4E08`, ikon info `20px`) ditempatkan **sebelum grafik pertama** agar pengguna membacanya sejak awal:
  - **Perbedaan LF SP2020 vs Metode Lama SP2010:** *"Seluruh angka UHH pada Lampung Insight menggunakan seri **Long Form Sensus Penduduk 2020 (LF SP2020)** (`var_id=241`). Seri ini menggunakan parameter mortalitas mutakhir hasil sensus LF SP2020 yang memiliki dasar perhitungan berbeda dari seri lama berbasis **SP2010**."*
  - **Aturan Keterbandingan:** *"Jangan membandingkan secara langsung angka UHH LF SP2020 (`2021–2025`) dengan publikasi UHH lama berbasis SP2010 (mis. tahun 2020 ke bawah dari seri lama) karena selisih angka dapat mencerminkan perubahan basis metode, bukan semata perubahan kondisi kesehatan."*

### Seksi 4 — Tren Historis 2021–2025 (*Line Chart*)
- **Judul Grafik:** *Tren Umur Harapan Hidup Saat Lahir (UHH — LF SP2020) di Provinsi Lampung (2021–2025)*
- **Subjudul:** *Rata-rata sederhana 15 kabupaten/kota dan rentang observasi wilayah · Satuan: Tahun*
- **Lencana Pengungkapan Skala Wajib:** `Catatan skala: Sumbu Y dimulai dari 73,0 tahun untuk memperjelas variasi antarwilayah (rentang data aktual 73,40–75,86 tahun).`
- **Sumbu:** Sumbu X = Tahun (`2021–2025`); Sumbu Y = `73,0 – 76,5 Tahun`.
- **Satuan:** `Tahun`.
- **Legenda:** Garis rata-rata sederhana (`#102B46` *dashed* `2px`), pita rentang *min–maks* (`rgba(217,154,53,0.18)`, *"bukan interval kepercayaan"*, memperlihatkan pelebaran rentang `1,33 → 1,70` thn), serta hingga `5` garis kabupaten/kota terpilih.
- **Tooltip:** Wilayah, Tahun, Nilai 2 desimal (`mis. 75,86 Tahun`), Selisih thd rata-rata 15 wilayah (`Tahun`), Seri (`LF SP2020`).
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (domain 1800, var_id 241, LF SP2020) · Periode 2021–2025`.
- **Perilaku Responsif:** Tinggi `340px` desktop, `300px` tablet, `260px` mobile + tombol *"Lihat Tabel Tren"*.

### Seksi 5 — Peringkat Wilayah (*Regional Ranking — Cleveland Dot Plot*)
- **Kontrol:** Dropdown **Pilih Tahun** (`2025` *default*, `2024`, `2023`, `2022`, `2021`).
- **Judul Grafik:** *Peringkat Umur Harapan Hidup Saat Lahir (UHH — LF SP2020) 15 Kabupaten/Kota, [Tahun Terpilih]*
- **Subjudul:** *Urutan peringkat proyek: nilai tertinggi = Peringkat 1 · Dot plot dengan skala kontekstual agar perbedaan antarwilayah terbaca tanpa distorsi panjang batang · Satuan: Tahun*
- **Sumbu:** Sumbu X = Skala kontekstual (`73,2 – 76,2 Tahun`, bertanda pengungkapan non-nol); Sumbu Y = 15 Kabupaten/Kota (`#1 Metro 75,86`, `#2 Bandar Lampung 75,21`, `#3 Pringsewu 74,92`, `#4 Lampung Selatan 74,84` ... `#15 Mesuji 74,16` pada 2025).
- **Satuan:** `Tahun`.
- **Legenda:** Titik bulat `#D99A35` berbatas `#683D05` (`1,5px`) dengan garis pandu horizontal lembut `#E6EDF3` + label angka langsung 2 desimal `#263746` + garis vertikal rata-rata sederhana (`74,62` thn pada 2025).
- **Tooltip:** Peringkat (`#1–#15`), Wilayah, Nilai (`Tahun`), Tahun, Pergerakan posisi 2021→2025.
- **Sumber & Periode:** `Sumber: BPS Prov. Lampung (var_id 241) & regional_ranking.csv · Tahun [2021–2025]`.
- **Perilaku Responsif:** Tinggi `520px`, seluruh 15 nama wilayah tampil utuh tanpa terpotong.

### Seksi 6 — Perbandingan Perubahan Antarwilayah 2021–2025 (*Diverging Lollipop Chart*)
- **Judul Grafik:** *Perubahan Umur Harapan Hidup Saat Lahir per Kabupaten/Kota (2021–2025)*
- **Subjudul:** *Nilai 2025 dikurangi 2021 · Satuan: Tahun · Seluruh 15 kabupaten/kota mengalami kenaikan*
- **Sumbu:** Sumbu X = Perubahan absolut (`0,00` s.d. `+1,30` tahun dari garis vertikal `0,00`); Sumbu Y = 15 Kabupaten/Kota diurutkan dari kenaikan terbesar (**Metro `+1,13` thn**, **Bandar Lampung `+1,07` thn**, **Lampung Selatan `+0,99` thn**, **Lampung Timur `+0,98` thn**) hingga terkecil (**Pesisir Barat `+0,75` thn**, **Mesuji `+0,76` thn**, **Lampung Barat `+0,77` thn**).
- **Satuan:** `Tahun`.
- **Catatan Konteks Singkat:** Karena kenaikan terbesar terjadi pada wilayah yang sudah berada di peringkat teratas (`Metro` dan `Bandar Lampung`), rentang nilai maksimum–minimum melebar konsisten tiap tahun dari `1,33` tahun (`2021`) menjadi `1,70` tahun (`2025`). Dua observasi `Metro` (`2024–2025`) bertanda IQR tinggi dan telah terverifikasi valid terhadap data mentah BPS (`outlier_review.csv`).
- **Tooltip:** Wilayah, Nilai 2021 (`Tahun`), Nilai 2025 (`Tahun`), Perubahan Absolut (`+Tahun`), Perubahan Relatif (`%`).
- **Sumber & Periode:** `Sumber: data/analysis/regional_indicator_changes.csv · Periode 2021–2025`.

### Seksi 7 — Peta Koroplet Kesehatan 2025 (*Embedded 2025 Choropleth Map*)
- **Tata Letak:** Grid 65/35 desktop, bertumpuk tablet/mobile; kanvas Leaflet tanpa *basemap* eksternal di atas latar `#EAF2F8`.
- **Judul Peta:** *Sebaran Geografis Umur Harapan Hidup Saat Lahir (LF SP2020) Menurut Kabupaten/Kota, 2025*
- **Subjudul:** *Klasifikasi Natural Breaks (Fisher–Jenks, 5 Kelas · GVF = 0,9753) · Tahun Referensi Peta: 2025*
- **Legenda Eksak Wave 3C.3:**
  - `K1` (`#FBF0D9`, `7` wil): `74,16 – 74,47` *(Mesuji, Pesisir Barat, Lampung Barat, Pesawaran, Tulang Bawang, Tanggamus, Lampung Utara)*
  - `K2` (`#F1CF8A`, `4` wil): `74,48 – 74,77` *(Lampung Timur, Tulang Bawang Barat, Way Kanan, Lampung Tengah)*
  - `K3` (`#DA9F39`, `2` wil): `74,78 – 75,06` *(Lampung Selatan, Pringsewu)*
  - `K4` (`#AC6D11`, `1` wil): `75,07 – 75,53` *(Bandar Lampung)*
  - `K5` (`#683D05`, `1` wil): `75,54 – 75,86` *(Metro)*
- **Tooltip & Tautan:** Nama Wilayah, UHH LF SP2020, Nilai (`Tahun`), Tahun (`2025`), Kelas (`K1–K5`), Peringkat (`#1–#15`); tombol `Buka di Peta Interaktif Penuh →` (`/peta-interaktif?indikator=kesehatan`); penyangkalan wajib BPS Wilkerstat 2025 Periode 1.

### Seksi 8 — Tabel Data Wilayah Lengkap (*Regional Data Table*)
- Tabel *sortable* `15` kabupaten/kota: `Peringkat 2025` · `Kode BPS` · `Kabupaten/Kota` · `2021 (Thn)` · `2022` · `2023` · `2024` · `2025 (Thn)` · `Δ 2021–2025 (Thn)` · `Kelas Peta 2025` + baris ringkasan Rata-rata Sederhana (`73,72` → `74,62`, `+0,90` thn).

### Seksi 9 — Sumber dan Metodologi
- Rincian BPS `domain_id=1800`, `var_id=241`, seri **LF SP2020**, peringatan non-keterbandingan langsung dengan seri SP2010, validasi 75 observasi (0 missing), Wilkerstat 2025 Periode 1, dan tautan `/metodologi#definisi`.

### Seksi 10 — Bagian Unduhan Data (*Download Section — Keputusan Gate 1 #2*)
1. **Unduh CSV Kesehatan / UHH LF SP2020 (2021–2025):** salinan terproses (`75` baris, `~10 KB`).
2. **Unduh GeoJSON Kesehatan 2025:** `lampung_health_2025.geojson` (`15` MultiPolygon `EPSG:4326`, `~1,69 MB`).
3. **Unduh Metadata & Sitasi BPS:** metadata JSON terkurasi + tombol *"Salin Sitasi BPS"*.

---

## 3. Tata Letak Responsif, Empty/Error States, dan Aksesibilitas

- **Desktop (`1440px`), Tablet (`768px`), Mobile (`375px`):** Pola simetris konsisten halaman indikator; kotak catatan **LF SP2020** tampil menonjol tepat di atas grafik tren di semua ukuran layar.
- **Empty & Error States:** Filter pencarian tabel 0 hasil → tombol *Reset*; kegagalan grafik/peta terisolasi dengan tabel 15 wilayah tetap utuh.
- **Aksesibilitas:** Kontras teks aksen `#8A5A0A` (`5,9:1`) & `#683D05` (`8,8:1`); *dot plot* berbatas gelap `#683D05` agar titik `#D99A35` memenuhi kontras komponen non-teks `≥ 3:1`; pengungkapan sumbu non-nol dibaca oleh *screen reader* via `aria-describedby`.
