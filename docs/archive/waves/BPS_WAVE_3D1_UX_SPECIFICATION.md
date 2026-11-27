# Spesifikasi Pengalaman Pengguna (UX) Halaman per Halaman — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_UX_SPECIFICATION.md`  
**Fase:** Wave 3D.1 — Fase 5 (Page-by-Page UX Requirements)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_WAVE_3D1_USER_REQUIREMENTS.md`, `BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md`, `BPS_WAVE_3A_VISUALIZATION_SPEC.md`, `data/visualizations/geographic/README.md`

---

## 1. Konvensi Global UX Lampung Insight

Sebelum merinci masing-masing dari 7 halaman, seluruh antarmuka Lampung Insight mengikuti konvensi UX lintas halaman berikut:

1. **Format Angka Bahasa Indonesia:** Pemisah desimal menggunakan koma (`,`) dan pemisah ribuan menggunakan titik (`.`), mempertahankan **presisi 2 desimal asli** pada nilai observasi kabupaten/kota (mis. `15,78%`, `11,19 Tahun`, `75,86 Tahun`), serta 2 desimal pada ringkasan kartu (dengan presisi penuh 6 desimal rata-rata sederhana tersedia pada tooltip/tabel audit bila diperlukan).
2. **Atribusi & Catatan Metodologi Permanen:** Setiap komponen grafik, kartu ringkasan, dan peta memiliki kaki komponen (*component footer*) berisi sumber BPS, tahun referensi, satuan baku, dan tautan ke `/metodologi`.
3. **Prinsip Tanpa Data Fiktif:** Tidak ada grafik, pemilih tahun, atau metrik yang membutuhkan data di luar `98` berkas tervalidasi proyek.
4. **Aksesibilitas Inklusif:** Setiap grafik interaktif menyediakan opsi lihat/salin data tabular atau tabel pendamping agar pengguna pembaca layar (*screen reader*) dan keyboard memperoleh informasi setara.

---

## 2. Spesifikasi Lengkap 7 Halaman Utama

---

### Halaman 1 — Beranda (`/`)

1. **Tujuan Halaman:** Memperkenalkan Lampung Insight sebagai platform eksplorasi statistik independen berbasis data resmi BPS, merangkum capaian 3 indikator pembangunan Provinsi Lampung pada tahun terverifikasi terbaru (`2025`), dan memandu pengguna menuju eksplorasi lebih dalam.
2. **Audiens Utama:** Masyarakat Umum (P1), Pelajar/Mahasiswa (P2), Pemangku Kepentingan Kebijakan (P4), Jurnalis (P5).
3. **Tugas Utama Pengguna:** Memahami gambaran umum 3 indikator 2025, melihat sorotan ekstrem dan tren 2021–2025, lalu berpindah ke halaman indikator, peta interaktif, atau analisis data dalam `≤ 2` klik.
4. **Tata Letak Halaman:** *Single-column editorial container* (`max-width: 1280px`) yang tersusun vertikal atas 6 pita (*bands*): Hero → 3 Kartu Indikator (grid 3 kolom) → Sorotan Statistik 2025 (grid 3 kolom) → Pratinjau Tren 2021–2025 & Pratinjau Peta 2025 (grid 2 kolom 60/40) → Ringkasan Sumber & Transparansi → Footer Global.
5. **Hierarki Konten:** `H1` Judul Platform + lencana `Periode Data Terverifikasi: 2021–2025` → `H2` Ringkasan Tiga Indikator Utama (2025) → `H2` Sorotan Antarwilayah 2025 → `H2` Pratinjau Tren & Sebaran Geografis → `H2` Sumber Data & Keterbukaan Metodologi.
6. **Komponen:** Hero Banner (tanpa ilustrasi dekoratif berlebihan), 3 *KPI Summary Cards* (masing-masing beraksen warna indikator Wave 3A: Biru/Hijau/Amber), *Stat Highlight Strip*, *Mini Multi-Indicator Trend Chart*, *Interactive Preview Map Card* (2025), *Quick Region Finder* (dropdown 15 kabupaten/kota langsung loncat ke profil di Peta Interaktif), *Source Transparency Banner*.
7. **Kebutuhan Data (Terverifikasi):**
   - `data/analysis/annual_summary.csv` & `poverty_trend.csv`, `education_trend.csv`, `health_trend.csv` (rata-rata sederhana 2021 vs 2025: Kemiskinan `12,15%` → `9,55%` / Δ `−2,60` pp; RLS `8,18` → `8,54` tahun / Δ `+0,36` tahun; UHH `73,72` → `74,62` tahun / Δ `+0,90` tahun).
   - `data/analysis/indicator_extremes.csv` (ekstrem 2025: Kemiskinan Mesuji `5,92%` vs Lampung Utara `15,78%`; RLS Mesuji `7,30` vs Metro `11,19`; UHH Mesuji `74,16` vs Metro `75,86`).
   - `data/processed/geospatial/lampung_poverty_2025.geojson` (atau geometri teroptimasi) untuk pratinjau peta 2025.
   - `data/metadata.json` (informasi periode & organisasi sumber).
8. **Perilaku Interaksi:** Klik kartu indikator membuka `/kemiskinan`, `/pendidikan`, atau `/kesehatan`; pilih kabupaten/kota pada *Quick Region Finder* mengarahkan ke `/peta-interaktif?wilayah=<kode>`; tab kecil pada pratinjau tren/peta memungkinkan pengguna mengganti pratinjau antar 3 indikator secara ringan.
9. **Status Kosong (*Empty States*):** Tidak berlaku pada data utama (dataset statis lengkap 225 observasi). Pada *Quick Region Finder*, jika kueri ketikan pengguna tidak cocok dengan 15 nama wilayah, tampilkan pesan: *"Wilayah tidak ditemukan. Pilih salah satu dari 15 kabupaten/kota di Provinsi Lampung."*
10. **Status Galat (*Error States*):** Jika berkas bundel JSON pratinjau gagal dimuat, tampilkan kartu galat santun (*graceful fallback*) dengan pesan *"Ringkasan visual sementara tidak dapat dimuat"* + tombol *"Muat Ulang"* tanpa merusak navigasi halaman.
11. **Perilaku Responsif:** Desktop (`≥ 1024px`): 3 kartu sejajar & pratinjau 2 kolom; Tablet (`768–1023px`): 3 kartu dalam 2+1 atau 3 kolom padat, pratinjau bertumpuk; Mobile (`< 768px`): seluruh kartu dan pratinjau tersusun 1 kolom vertikal dengan tombol aksi penuh selebar layar.
12. **Kebutuhan Aksesibilitas:** Urutan heading logis (`H1` → `H2` → `H3`), kontras teks minimal `4,5:1`, tombol CTA minimal tinggi `44px`, label eksplisit `"Rata-rata sederhana 15 kabupaten/kota"` dibaca oleh *screen reader* dalam `aria-describedby`.

#### Wireframe Low-Fidelity — Beranda (Desktop)

```text
+------------------------------------------------------------------------------+
| [Lampung Insight]  [Data BPS 2021-2025]   Beranda | Kemiskinan | Pendidikan |
|                                           Kesehatan | Peta | Analisis | Met. |
+------------------------------------------------------------------------------+
| HERO SECTION                                                                 |
| Eksplorasi Data Pembangunan 15 Kabupaten/Kota Provinsi Lampung               |
| Ringkasan statistik resmi BPS periode 2021-2025 secara transparan & visual.  |
| [ Jelajahi Peta 2025 ]  [ Bandingkan Wilayah ]   [Cari Kab/Kota: Pilih... v] |
+------------------------------------------------------------------------------+
| RINGKASAN 3 INDIKATOR (Rata-rata Sederhana 15 Kab/Kota · Referensi 2025)     |
| +----------------------+ +----------------------+ +----------------------+   |
| | KEMISKINAN (Biru)    | | PENDIDIKAN (Hijau)   | | KESEHATAN (Amber)    |   |
| | 9,55%  (Maret 2025)  | | 8,54 Tahun (2025)    | | 74,62 Tahun (2025)   |   |
| | v -2,60 pp dr 2021   | | ^ +0,36 thn dr 2021  | | ^ +0,90 thn dr 2021  |   |
| | Rentang: 5,92-15,78% | | Rentang: 7,30-11,19  | | Rentang: 74,16-75,86 |   |
| | [Lihat Kemiskinan ->]| | [Lihat Pendidikan ->]| | [Lihat Kesehatan ->] |   |
| +----------------------+ +----------------------+ +----------------------+   |
+------------------------------------------------------------------------------+
| PRATINJAU TREN 2021-2025 (60%)        | PRATINJAU PETA KOROPLET 2025 (40%)   |
| [Tab: Kemiskinan | RLS | UHH]         | [ Peta Lampung 2025 — 15 Wilayah ]   |
|  Grafik Garis Rata-rata + Min/Max     |   Legenda Fisher-Jenks 5 Kelas       |
|  (2021 - 2022 - 2023 - 2024 - 2025)   |   *Batas statistik BPS Wilkerstat    |
|  [Buka Analisis Lengkap ->]           |   [Buka Peta Interaktif Penuh ->]    |
+------------------------------------------------------------------------------+
| SUMBER & TRANSPARANSI: Data BPS Prov. Lampung (domain 1800) & Wilkerstat     |
| Platform independen; bukan publikasi resmi BPS. [Baca Metodologi ->]         |
+------------------------------------------------------------------------------+
```

---

### Halaman 2 — Kemiskinan (`/kemiskinan`)

1. **Tujuan Halaman:** Menyajikan analisis lengkap *Persentase Penduduk Miskin* (`2021–2025`, seri Maret) pada 15 kabupaten/kota di Provinsi Lampung, mencakup tren, peringkat tahunan, perubahan 5 tahun, kesenjangan, dan peta koroplet 2025.
2. **Audiens Utama:** Masyarakat Umum (P1), Pelajar/Mahasiswa (P2), Pemangku Kepentingan Kebijakan (P4), Jurnalis (P5).
3. **Tugas Utama Pengguna:** Melihat tren penurunan kemiskinan 2021–2025, mengecek peringkat 15 wilayah pada tahun terpilih, membandingkan wilayah terendah (`Mesuji 5,92%`) dan tertinggi (`Lampung Utara 15,78%`), serta membaca definisi seri Maret BPS.
4. **Tata Letak Halaman:** Breadcrumb → Header Indikator (lencana aksen Biru `#2875B8` + 4 kartu metrik ringkas) → Bagian 1: Tren Historis 2021–2025 (dengan pemilih sorot wilayah) → Bagian 2: Peringkat 15 Wilayah (dengan pemilih tahun `2021–2025`) & Perubahan Absolut 2021–2025 (2 tab atau 2 kolom) → Bagian 3: Peta Koroplet Kemiskinan 2025 (tertanam) + Ringkasan Ekstrem → Bagian 4: Definisi, Seri Maret & Sumber Data.
5. **Hierarki Konten:** `H1` Persentase Penduduk Miskin (`2021–2025`) → Ringkasan Angka Kunci → `H2` Tren Historis 2021–2025 → `H2` Peringkat dan Perubahan Antarwilayah → `H2` Sebaran Geografis Tahun 2025 → `H2` Definisi Indikator & Metodologi BPS.
6. **Komponen:** 4 *Metric Cards* (Rata-rata sederhana 2025 `9,55%`, Perubahan 2021–2025 `−2,60` pp, Terendah 2025 Mesuji `5,92%`, Tertinggi 2025 Lampung Utara `15,78%`), *Interactive Multi-Line Trend Chart*, *Horizontal Ranking Bar Chart* + *Year Selector (`2021–2025`)*, *Change Bar Chart (2021→2025)* + lencana pergerakan peringkat, *Embedded 2025 Choropleth Map*, *Methodology Callout Card*.
7. **Kebutuhan Data (Terverifikasi):** `lampung_insight_dataset.csv` (filter `Persentase Penduduk Miskin`), `poverty_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `lampung_poverty_2025.geojson`, `data/metadata.json` (`var_id=36`).
8. **Perilaku Interaksi:** Memilih 1–5 kabupaten/kota pada grafik tren untuk membandingkan lintasan terhadap garis rata-rata sederhana; mengganti tahun `2021–2025` pada grafik peringkat; mengganti tab antara *Peringkat Tahunan* dan *Perubahan 2021–2025*; *hover*/klik wilayah pada peta koroplet 2025 tertanam; klik tombol *"Buka di Peta Interaktif"*.
9. **Status Kosong:** Jika pengguna mengetik filter wilayah yang tidak ada pada pemilih garis tren, tampilkan *"Tidak ada kabupaten/kota yang cocok"* dan tombol *"Reset Pilihan"*.
10. **Status Galat:** Jika lapisan peta gagal dimuat, tabel 15 wilayah tahun 2025 tetap tampil utuh beserta catatan peringatan non-blokir.
11. **Perilaku Responsif:** 4 kartu metrik menjadi 2×2 pada tablet dan 1 kolom pada mobile; grafik batang horizontal mempertahankan tinggi proporsional agar seluruh 15 nama kabupaten/kota tidak terpotong (*no label truncation*).
12. **Kebutuhan Aksesibilitas:** Keterangan arah peringkat eksplisit (*"Peringkat 1 = Persentase Penduduk Miskin terendah"*), pembedaan garis tren menggunakan pola garis (*solid* vs *dashed*) + penanda titik selain warna, dan tombol *"Tampilkan Tabel Data"* di bawah setiap grafik.

#### Wireframe Low-Fidelity — Pola Halaman Indikator (Kemiskinan / Pendidikan / Kesehatan)

```text
+------------------------------------------------------------------------------+
| Beranda / Indikator / Kemiskinan (atau Pendidikan / Kesehatan)               |
+------------------------------------------------------------------------------+
| H1: Persentase Penduduk Miskin Provinsi Lampung (2021-2025)                  |
| Seri Maret · BPS Web API (domain 1800, var_id 36) · Satuan: Persen (%)       |
| +---------------+ +---------------+ +---------------+ +---------------+      |
| | Rata-rata*    | | Perubahan     | | Terendah 2025 | | Tertinggi 2025|      |
| | 9,55% (2025)  | | -2,60 pp      | | 5,92% Mesuji  | | 15,78% L.Utara|      |
| +---------------+ +---------------+ +---------------+ +---------------+      |
| *Rata-rata sederhana 15 kabupaten/kota (bukan agregat provinsi tertimbang).  |
+------------------------------------------------------------------------------+
| H2: Tren Historis 2021-2025      [Sorot Wilayah (maks. 5): + Pilih... v]     |
| [ Grafik Garis: Rata-rata 15 Wil. + Pita Min-Max + Garis Wilayah Terpilih ]  |
| [Lihat Tabel Data]  Sumber: BPS Provinsi Lampung                             |
+------------------------------------------------------------------------------+
| H2: Peringkat & Perubahan Antarwilayah                                       |
| [Tab: Peringkat Tahunan | Perubahan 2021-2025]   [Tahun: 2025 v]             |
| [ Grafik Batang Horizontal 15 Kabupaten/Kota (Urut Peringkat 1..15)        ] |
| Catatan: Peringkat 1 = persentase terendah (Kemiskinan) / tertinggi (RLS/UHH)|
+------------------------------------------------------------------------------+
| H2: Sebaran Geografis Tahun 2025             [Buka di Peta Interaktif ->]    |
| +--------------------------------------+ +--------------------------------+  |
| | Peta Koroplet 2025 (Fisher-Jenks 5K) | | Ringkasan Ekstrem & Kesenjangan|  |
| | *Batas statistik BPS Wilkerstat      | | Gap 2021: 12,09 -> 2025: 9,86pp|  |
| +--------------------------------------+ +--------------------------------+  |
+------------------------------------------------------------------------------+
| H2: Definisi Indikator & Catatan Metodologi    [Metodologi Lengkap ->]       |
+------------------------------------------------------------------------------+
```

---

### Halaman 3 — Pendidikan (`/pendidikan`)

1. **Tujuan Halaman:** Menyajikan statistik *Rata-rata Lama Sekolah (Metode Baru)* periode `2021–2025` untuk 15 kabupaten/kota, menyoroti ketimpangan struktural antara 2 wilayah perkotaan (`Metro 11,19` tahun; `Bandar Lampung 11,11` tahun) dan 13 kabupaten (`7,30–8,76` tahun).
2. **Audiens Utama:** Pelajar/Mahasiswa (P2), Masyarakat Umum (P1), Peneliti (P3), Pemangku Kepentingan Kebijakan (P4).
3. **Tugas Utama Pengguna:** Melihat kenaikan RLS 2021–2025 (`8,18` → `8,54` tahun; `+0,36` tahun), memeriksa peringkat 15 wilayah dan pertumbuhan terbesar (`Lampung Timur +0,69` tahun), serta memahami konteks nilai tinggi perkotaan yang terverifikasi valid.
4. **Tata Letak Halaman:** Simetris dengan halaman Kemiskinan menggunakan aksen Hijau `#16865A` (Wave 3A) ditambah satu kotak panggilan (*callout*) kontekstual mengenai jeda struktural perkotaan–kabupaten (`2,35` tahun pada 2025 antara Pesisir Barat `8,76` dan Bandar Lampung `11,11`).
5. **Hierarki Konten:** `H1` Rata-rata Lama Sekolah (Metode Baru) → 4 Kartu Ringkasan 2025 → `H2` Tren 2021–2025 → `H2` Peringkat & Perubahan 2021–2025 → `H2` Peta Koroplet Pendidikan 2025 → `H2` Metodologi Metode Baru & Konteks Observasi Perkotaan.
6. **Komponen:** Sama dengan struktur halaman indikator (aksen Hijau `#16865A`), dilengkapi *Urban–Regency Context Callout* bersumber dari `outlier_review.csv` (menegaskan bahwa 10 observasi RLS Bandar Lampung & Metro bertanda IQR tinggi adalah data sah BPS, bukan kesalahan entri).
7. **Kebutuhan Data (Terverifikasi):** `lampung_insight_dataset.csv` (filter RLS), `education_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `outlier_review.csv`, `lampung_education_2025.geojson`, `data/metadata.json` (`var_id=243`).
8. **Perilaku Interaksi:** Identik dengan halaman Kemiskinan (pemilih sorot 1–5 wilayah di tren, pemilih tahun `2021–2025` di peringkat, tab *Peringkat* vs *Perubahan*, peta tertanam 2025).
9. **Status Kosong:** Sama dengan halaman Kemiskinan (filter wilayah kosong menampilkan opsi *Reset*).
10. **Status Galat:** Sama dengan halaman Kemiskinan (tabel 15 wilayah tetap tersedia sebagai *fallback*).
11. **Perilaku Responsif:** Identik dengan pola halaman indikator (4 kartu 4→2→1 kolom, label 15 wilayah tampil utuh).
12. **Kebutuhan Aksesibilitas:** Keterangan arah peringkat eksplisit (*"Peringkat 1 = Rata-rata Lama Sekolah tertinggi"*), satuan `Tahun` tertulis jelas pada sumbu, tooltip, dan tabel.

*(Wireframe low-fidelity mengikuti pola simetris Halaman Indikator di atas dengan palet Hijau `#16865A` dan kotak catatan kontekstual observasi perkotaan).*

---

### Halaman 4 — Kesehatan (`/kesehatan`)

1. **Tujuan Halaman:** Menyajikan statistik *Umur Harapan Hidup Saat Lahir (UHH) — Seri LF SP2020* periode `2021–2025`, menyoroti kenaikan merata di seluruh 15 wilayah sekaligus pelebaran konsisten kesenjangan (*gap*) dari `1,33` tahun (2021) menjadi `1,70` tahun (2025).
2. **Audiens Utama:** Masyarakat Umum (P1), Pelajar/Mahasiswa (P2), Peneliti (P3), Pemangku Kepentingan Kebijakan (P4), Jurnalis (P5).
3. **Tugas Utama Pengguna:** Memeriksa tren UHH 2021–2025 (`73,72` → `74,62` tahun; `+0,90` tahun), mengidentifikasi wilayah tertinggi (`Metro 75,86` tahun) dan terendah (`Mesuji 74,16` tahun), memahami pertumbuhan tertinggi (`Metro +1,13` tahun) vs terkecil (`Pesisir Barat +0,75` tahun), dan memahami makna metodologi **LF SP2020**.
4. **Tata Letak Halaman:** Simetris dengan halaman indikator lain menggunakan aksen Amber/Oker (`#D99A35` aksen visual / `#AC6D11` & `#8A5A0A` untuk teks kontras WCAG AA), dilengkapi panel khusus **"Apa itu Seri LF SP2020?"** dan catatan rentang sumbu Y tidak dimulai dari nol (*non-zero baseline disclosure*) untuk grafik garis UHH (`73,0–76,5` tahun) agar variasi antarwilayah terbaca jelas tanpa menyesatkan.
5. **Hierarki Konten:** `H1` Umur Harapan Hidup Saat Lahir (UHH — LF SP2020) → 4 Kartu Ringkasan 2025 → `H2` Tren Historis 2021–2025 (dengan catatan skala sumbu) → `H2` Peringkat & Perubahan 2021–2025 → `H2` Peta Koroplet Kesehatan 2025 → `H2` Penjelasan Metodologi LF SP2020 & Sumber Data.
6. **Komponen:** Sama dengan struktur halaman indikator (aksen Amber/Oker), ditambah *LF SP2020 Explainer Box* (menjelaskan bahwa seri LF SP2020 tidak boleh dibandingkan langsung secara mentah dengan seri UHH sebelum LF SP2020) serta *Axis Scale Notice* pada grafik tren.
7. **Kebutuhan Data (Terverifikasi):** `lampung_insight_dataset.csv` (filter UHH LF SP2020), `health_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `outlier_review.csv`, `lampung_health_2025.geojson`, `data/metadata.json` (`var_id=241`).
8. **Perilaku Interaksi:** Identik dengan halaman indikator lain; pada grafik tren terdapat penanda jelas nilai kesenjangan 2021 (`1,33` tahun) vs 2025 (`1,70` tahun).
9. **Status Kosong:** Sama dengan pola halaman indikator.
10. **Status Galat:** Sama dengan pola halaman indikator.
11. **Perilaku Responsif:** Identik dengan pola halaman indikator; warna teks amber menggunakan varian gelap (`#8A5A0A` di atas putih, rasio kontras `> 5,8:1`) untuk keterbacaan di layar ponsel outdoor.
12. **Kebutuhan Aksesibilitas:** Pengungkapan eksplisit rentang sumbu Y tidak dari nol (*non-zero axis label*) untuk grafik tren UHH, keterangan arah peringkat (*"Peringkat 1 = UHH tertinggi"*), dan tabel alternatif lengkap.

*(Wireframe low-fidelity mengikuti pola simetris Halaman Indikator di atas dengan palet Amber/Oker dan panel khusus LF SP2020).*

---

### Halaman 5 — Peta Interaktif (`/peta-interaktif`)

1. **Tujuan Halaman:** Menyediakan ruang eksplorasi geografis utama untuk meninjau sebaran 3 indikator pembangunan tahun `2025` pada seluruh 15 kabupaten/kota di Provinsi Lampung, lengkap dengan interaksi *hover*, pemilihan wilayah, panel profil terpadu, dan tabel pendamping aksesibel.
2. **Audiens Utama:** Seluruh 5 persona (P1–P5).
3. **Tugas Utama Pengguna:** Memilih indikator aktif, melihat distribusi spasial 2025 dengan legenda *Fisher–Jenks* 5 kelas, memilih kabupaten/kota tertentu (termasuk wilayah kecil seperti `Kota Metro`, `Kota Bandar Lampung`, dan `Pringsewu`) untuk membuka profil lengkap 3 indikatornya.
4. **Tata Letak Halaman:** *App-like split layout* pada desktop (`max-width: 1440px`): Bilah Kontrol Atas (Pemilih Indikator, Lencana Tahun Tervalidasi `2025`, Dropdown/Pencarian 15 Wilayah, Tombol Reset Tampilan) → Grid 2 Kolom: Kanvas Peta Interaktif (`65%`, dilengkapi legenda mengambang/atas dan kontrol zoom) + Panel Samping Kanan (`35%`, berisi 2 tab: *Detail Wilayah* dan *Tabel 15 Wilayah*) → Pita Atribusi & Penyangkalan Batas Statistik permanen di bawah peta.
5. **Hierarki Konten:** `H1` Peta Interaktif Pembangunan Lampung (2025) → Kontrol Indikator & Wilayah → Kanvas Peta & Legenda *Fisher–Jenks* → Panel Detail Wilayah / Tabel Pendamping 15 Wilayah → Atribusi BPS Wilkerstat & Penyangkalan Batas Statistik.
6. **Komponen:** *Indicator Segmented Control* (`Kemiskinan` | `Pendidikan (RLS)` | `Kesehatan (UHH)`), *Year Status Badge* (`2025 — Satu-satunya tahun dengan integrasi geospasial tervalidasi`), *Region Combobox* (`15` kabupaten/kota), *Interactive Vector Choropleth Canvas* (zoom, pan, reset view, highlight border), *5-Class Fisher–Jenks Legend* (`K1`–`K5` + rentang + jumlah wilayah), *Hover Tooltip*, *Region Detail Drawer/Panel* (kode BPS, kode Kemendagri PUM, kategori Kabupaten/Kota, nilai 2025 ke-3 indikator, peringkat 2025, perubahan 2021–2025, sparkline 2021–2025), *Sortable Companion Table*, *Mandatory Wilkerstat Disclaimer Bar*.
7. **Kebutuhan Data (Terverifikasi):**
   - Geometri tunggal: turunan teroptimasi dari `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (dengan kunci `kode_wilayah` 4-digit BPS).
   - Atribut 2025: `data/processed/geospatial/lampung_indicator_2025_joined.csv` (45 baris) & `region_name_mapping.csv`.
   - Riwayat sparkline 2021–2025 & peringkat di panel detail: `lampung_insight_dataset.csv`, `regional_ranking.csv`, `regional_indicator_changes.csv`.
8. **Perilaku Interaksi:**
   - Ganti indikator: memperbarui isian warna poligon, legenda 5 kelas, dan urutan tabel secara instan (`< 200 ms`) tanpa memuat ulang geometri.
   - *Hover* poligon: mempertebal batas poligon (`#102B46`, `2,5px`) dan memunculkan tooltip.
   - Klik poligon / pilih dari dropdown / klik baris tabel: mengunci seleksi wilayah, menyorot poligon (dengan opsi *zoom-to-feature* untuk wilayah kecil seperti Kota Metro), dan membuka profil 3 indikator wilayah tersebut pada Panel Detail.
   - Klik kelas `K1–K5` pada legenda: menyorot (*highlight*) seluruh wilayah yang termasuk dalam kelas tersebut.
9. **Status Kosong:** Sebelum pengguna mengklik wilayah mana pun, tab *Detail Wilayah* menampilkan panduan ringkas: *"Pilih kabupaten/kota pada peta atau daftar untuk melihat profil lengkap 3 indikator (2021–2025)"* disertai 3 kartu ringkasan ekstrem Provinsi Lampung 2025.
10. **Status Galat:** Jika kanvas peta WebGL/Canvas gagal diinisialisasi (mis. browser lama tanpa WebGL jika memakai MapLibre, atau gagal muat berkas geometri), aplikasi otomatis menampilkan *fallback* pesan informatif + **Tabel Lengkap 15 Wilayah tetap aktif penuh** + opsi melihat pratinjau gambar peta statis Wave 3C.3.
11. **Perilaku Responsif:** Desktop (`≥ 1024px`): peta 65% kiri + panel kanan 35%; Tablet (`768–1023px`): peta penuh di atas (`height: 480px`), panel detail & tabel di bawah; Mobile (`< 768px`): kontrol indikator & pemilih wilayah di atas, kanvas peta (`height: 360px`, mendukung *pinch-zoom* dan *tap* wilayah + tombol pintas *"Pilih Wilayah Kecil: Metro / Bandar Lampung"*), diikuti *bottom card* detail wilayah dan tabel gulir horizontal.
12. **Kebutuhan Aksesibilitas:** Tidak mengandalkan *hover* semata (seluruh informasi tersedia melalui klik/fokus/tabel); navigasi keyboard penuh melalui *Region Combobox* dan *Companion Table* dengan atribut `aria-live="polite"` saat wilayah terpilih berubah; label teks kelas `K1–K5` dan rentang numerik agar ramah buta warna.

#### Wireframe Low-Fidelity — Peta Interaktif (Desktop)

```text
+------------------------------------------------------------------------------+
| H1: Peta Interaktif Pembangunan Lampung          [Data Peta Tervalidasi: 2025]|
| [Indikator: (o) Kemiskinan | ( ) Pendidikan | ( ) Kesehatan]                 |
| [Cari/Pilih Kab/Kota: Semua 15 Wilayah v]  [Reset Peta]  [Info Tahun: 2025*] |
+------------------------------------------------------------------------------+
| KANVAS PETA KOROPLET 2025 (65%)            | PANEL SAMPING (35%)             |
| +----------------------------------------+ | [Tab: Detail Wilayah | Tabel 15]|
| | Legenda Fisher-Jenks (5 Kelas):        | | +-----------------------------+ |
| | [K1] [K2] [K3] [K4] [K5]               | | | KOTA METRO (1872 · PUM 18.72| |
| |                                        | | | Kategori: Kota              | |
| |     [ Peta Poligon 15 Kab/Kota ]       | | |-----------------------------| |
| |     [ + tooltip hover wilayah  ]       | | | Kemiskinan 2025 : 6,44% (#2)| |
| |     [   (termasuk pulau pesisir]       | | |  Δ 2021-2025: -2,29 pp      | |
| |                                        | | | RLS 2025        : 11,19 (#1)| |
| | [+] [-] [Reset]     Skala: 0--50 km    | | |  Δ 2021-2025: +0,27 thn     | |
| +----------------------------------------+ | | UHH 2025        : 75,86 (#1)| |
|                                            | |  Δ 2021-2025: +1,13 thn     | |
|                                            | | [Sparkline 2021-2025]       | |
|                                            | | [Bandingkan di Analisis ->] | |
|                                            | +-----------------------------+ |
+------------------------------------------------------------------------------+
| ATRIBUSI & DISCLAIMER WAJIB: Geometri BPS Wilkerstat 2025 Periode 1          |
| (sig.bps.go.id/peta-wilkerstat). Batas pemetaan statistik, BUKAN penetapan   |
| batas administratif hukum definitif. *Peta historis 2021-2024 belum tersedia.|
+------------------------------------------------------------------------------+
```

---

### Halaman 6 — Analisis Data (`/analisis-data`)

1. **Tujuan Halaman:** Memfasilitasi perbandingan multi-wilayah berdampingan (*side-by-side*), analisis kesenjangan antarwilayah 2021–2025, eksplorasi korelasi antarindikator beserta uji sensitivitas observasi bertanda IQR, dan pemeriksaan tabel lengkap 225 observasi.
2. **Audiens Utama:** Peneliti dan Akademisi (P3), Pemangku Kepentingan Kebijakan (P4), Jurnalis dan Pegiat Data (P5), Pelajar/Mahasiswa (P2).
3. **Tugas Utama Pengguna:** Membandingkan 2–4 kabupaten/kota pada ketiga indikator tanpa skor komposit; membaca koefisien korelasi Pearson & Spearman (*pooled*, tahunan, dan perubahan); memverifikasi dampak observasi perkotaan (Bandar Lampung & Metro) pada uji sensitivitas; serta menyaring 225 observasi di tabel data.
4. **Tata Letak Halaman:** Header + Navigasi Jangkar Cepat (`Perbandingan Wilayah` · `Kesenjangan` · `Korelasi & Sensitivitas` · `Eksplorasi Tabel 225 Data`) → 4 Modul Analitik Vertikal dengan pemisah ruang jelas dan kotak peringatan metodologis yang menonjol sebelum bagian korelasi.
5. **Hierarki Konten:** `H1` Analisis Data & Perbandingan Wilayah → `H2` Perbandingan Antarwilayah (2–4 Kabupaten/Kota) → `H2` Dinamika Kesenjangan Antarwilayah (2021–2025) → `H2` Hubungan Antarindikator & Uji Sensitivitas (Non-Kausal) → `H2` Tabel Data Lengkap (225 Observasi).
6. **Komponen:**
   - *Multi-Region Selector* (2–4 chip wilayah; *default* awal mis. `Lampung Utara`, `Bandar Lampung`, `Metro`, `Mesuji` untuk menunjukkan kontras spektrum nyata) + *Side-by-Side Comparison Matrix* (terpisah per indikator, **tanpa skor gabungan**) + 3 grafik garis perbandingan kecil.
   - *Regional Gap Line Chart* (`2021–2025`, 3 panel/tab).
   - *Mandatory Non-Causality Warning Banner* (amber lembut + ikon informasi).
   - *Correlation Mode Switcher* (`Pooled n=75` | `Tahunan n=15 [2021–2025]` | `Perubahan 2021–2025 n=15`) + *Correlation Matrix Cards* (Pearson `r`, Spearman `ρ`, `p-value`, `n`).
   - *Interactive Scatter Plot* (pemilih 3 pasangan indikator; pembeda bentuk lingkaran = observasi umum vs belah ketupat/segitiga = observasi bertanda IQR) + *Sensitivity Comparison Panel* (`Penuh n=75` vs `Sensitivitas n=65/73`, menyorot pembalikan tanda Kemiskinan–RLS `−0,2223` → `+0,4273`).
   - *Filterable & Sortable 225-Row Data Table* (filter Indikator, Tahun, Pencarian Wilayah).
7. **Kebutuhan Data (Terverifikasi):** `lampung_insight_dataset.csv` (`225`), `regional_indicator_changes.csv`, `regional_ranking.csv`, `regional_gap.csv`, `pooled_correlation.csv`, `annual_correlation.csv`, `change_correlation.csv`, `correlation_diagnostics.csv`, `correlation_sensitivity.csv`, `outlier_check.csv`.
8. **Perilaku Interaksi:** Tambah/hapus chip wilayah perbandingan (batas 2–4 wilayah); ganti mode korelasi (`Pooled`/`Tahunan`/`Perubahan`); ganti pasangan indikator pada *scatter plot*; *toggle* sorotan observasi bertanda IQR (*highlight* tanpa menghapus data asli); filter & sortir tabel 225 baris.
9. **Status Kosong:**
   - Pada Perbandingan Wilayah: jika pengguna menghapus hingga `< 2` wilayah, tampilkan pesan *"Pilih minimal 2 kabupaten/kota (maksimal 4) untuk menampilkan perbandingan berdampingan"* + tombol *"Gunakan Contoh Perbandingan"*.
   - Pada Tabel 225 Data: jika filter menghasilkan 0 baris, tampilkan *"Tidak ada observasi yang cocok dengan filter aktif"* + tombol *"Reset Filter"*.
10. **Status Galat:** Jika satu modul CSV/JSON gagal dimuat, modul lain tetap beroperasi independen (*isolated error boundary per section*).
11. **Perilaku Responsif:** Tabel perbandingan mendukung gulir horizontal dengan kolom nama indikator tetap (*sticky first column*) di mobile; *scatter plot* dan panel uji sensitivitas bertumpuk vertikal pada layar `< 1024px`.
12. **Kebutuhan Aksesibilitas:** Pembedaan observasi bertanda IQR menggunakan bentuk simbol berbeda (*circle* vs *diamond*) + label teks tooltip (bukan warna semata); seluruh koefisien korelasi dilengkapi interpretasi tekstual netral agar dapat dibaca *screen reader*.

#### Wireframe Low-Fidelity — Analisis Data (Desktop)

```text
+------------------------------------------------------------------------------+
| H1: Analisis Data & Perbandingan Antarwilayah (2021-2025)                    |
| Lompat ke: [Perbandingan Wilayah] [Kesenjangan] [Korelasi] [Tabel 225 Data]  |
+------------------------------------------------------------------------------+
| H2: 1. Perbandingan 2-4 Wilayah (Tanpa Skor Komposit)                        |
| Terpilih: [x Bandar Lampung] [x Metro] [x Mesuji] [x Lampung Utara] [+Tambah]|
| +-------------------+--------------+----------+---------+------------------+ |
| | Indikator         | B. Lampung   | Metro    | Mesuji  | Lampung Utara    | |
| | Kemiskinan (2025) | 6,95% (-2,16)| 6,44%... | 5,92%.. | 15,78% (-3,85pp) | |
| | RLS (2025)        | 11,11 (+0,16)| 11,19... | 7,30... | 8,33 (+0,34 thn) | |
| | UHH (2025)        | 75,03 (+0,83)| 75,86... | 74,16.. | 74,56 (+0,92 thn)| |
| +-------------------+--------------+----------+---------+------------------+ |
| [3 Grafik Garis Mini Berdampingan: Tren Kemiskinan | RLS | UHH (2021-2025)]  |
+------------------------------------------------------------------------------+
| H2: 2. Dinamika Kesenjangan Antarwilayah (Max-Min Gap 2021-2025)             |
| [Grafik Garis Kesenjangan: Kemiskinan 12,09->9,86 | RLS 3,89 | UHH 1,33->1,70]|
+------------------------------------------------------------------------------+
| H2: 3. Hubungan Antarindikator & Uji Sensitivitas                            |
| [!] PERINGATAN METODOLOGIS: Korelasi bersifat deskriptif, BUKAN bukti sebab- |
|     akibat. Data pooled (n=75) berisi pengamatan berulang lintas tahun.      |
| Mode: [(o) Pooled n=75] [( ) Tahunan n=15] [( ) Perubahan 2021-2025 n=15]    |
| +------------------------------------+ +-----------------------------------+ |
| | Scatter Plot Interaktif            | | Matriks Korelasi & Uji Sensitivitas|
| | Pasangan: [Kemiskinan vs RLS v]    | | Penuh (n=75) : r=-0,22 | rho=+0,03| |
| | (o) Observasi umum                 | | Sensitivitas (n=65, tanpa 10 IQR  | |
| | <> Observasi bertanda IQR (valid)  | |  Bandar Lampung & Metro):         | |
| |                                    | |  r = +0,43 | rho = +0,38          | |
| +------------------------------------+ +-----------------------------------+ |
+------------------------------------------------------------------------------+
| H2: 4. Eksplorasi Tabel Data Tervalidasi (225 Observasi)                     |
| [Indikator: Semua v] [Tahun: Semua v] [Cari Wilayah: _______] [Reset]        |
| | Wilayah | Tahun | Indikator | Nilai | Satuan | Sumber |                    |
+------------------------------------------------------------------------------+
```

---

### Halaman 7 — Metodologi & Sumber Data (`/metodologi`)

1. **Tujuan Halaman:** Membangun kepercayaan publik dan transparansi ilmiah dengan mendokumentasikan secara utuh sumber data BPS, definisi indikator, periode koleksi, proses validasi, sumber & batasan geometri Wilkerstat, kebijakan pembaruan, atribusi, dan kamus data.
2. **Audiens Utama:** Peneliti dan Akademisi (P3), Jurnalis dan Pegiat Data (P5), Pelajar/Mahasiswa (P2), Pemangku Kepentingan Kebijakan (P4).
3. **Tugas Utama Pengguna:** Memverifikasi asal-usul angka hingga `domain_id`/`var_id`, membaca keterbatasan statistik dan batas peta, menyalin format sitasi resmi BPS, dan memahami kamus data.
4. **Tata Letak Halaman:** Layout dokumentasi 2 kolom pada desktop (`25%` Daftar Isi *Sticky Sidebar* di kiri + `75%` Konten Terstruktur di kanan); 1 kolom pada tablet/mobile dengan menu daftar isi lipat (*collapsible TOC*).
5. **Hierarki Konten:** `H1` Metodologi, Sumber Data, dan Tata Kelola → 9 Bagian Terstruktur (`H2`): (1) Sumber Data Resmi BPS, (2) Definisi Indikator & Seri Metodologi, (3) Periode Referensi & Koleksi Data, (4) Proses Validasi Data (Wave 1–3C.3), (5) Sumber Geografis & Batas Pemetaan Statistik Wilkerstat, (6) Keterbatasan Metodologis, (7) Kebijakan Pembaruan & Kesegaran Data, (8) Atribusi, Ketentuan Penggunaan BPS & Penafian Independen, (9) Kamus Data & Pemetaan Kode Wilayah (`15` kabupaten/kota).
6. **Komponen:** *Sticky Table of Contents*, *Data Freshness Banner* (menyatakan tegas data bersifat statis periodik `2021–2025`, bukan *real-time*), *Source Reference Table* (dengan tautan eksternal berikon jelas ke `bps.go.id` dan `sig.bps.go.id`), *Validation Pipeline Summary Cards*, *Copyable Citation Block* (tombol salin 1 klik), *Data Dictionary Table*, *Region Crosswalk Table* (`kode_wilayah` BPS vs `kode_kemendagri_pum` vs nama kanonik).
7. **Kebutuhan Data (Terverifikasi):** `data/metadata.json`, `data/raw/geospatial/geospatial_source_manifest.json`, `data/raw/geospatial/attribution.txt`, `data/raw/geospatial/bps_term_of_use_id.txt`, `data/analysis/dataset_profile.csv`, `data/processed/geospatial/region_name_mapping.csv`.
8. **Perilaku Interaksi:** Klik tautan di Daftar Isi menggulir halus ke bagian tujuan dan menyorot bagian aktif (*scrollspy*); klik tombol *"Salin Sitasi"* menyalin teks sitasi BPS ke clipboard dengan umpan balik *"Sitasi tersalin"* (`aria-live="polite"`).
9. **Status Kosong:** Tidak berlaku (halaman dokumentasi statis terverifikasi).
10. **Status Galat:** Jika fitur salin clipboard tidak didukung browser tertentu, tampilkan instruksi salin manual (`Ctrl+C`) dengan blok teks yang mudah diseleksi.
11. **Perilaku Responsif:** Daftar isi samping berubah menjadi *accordion* di atas konten pada layar `< 1024px`; tabel kamus data dan crosswalk mendukung gulir horizontal halus dengan indikator gulir.
12. **Kebutuhan Aksesibilitas:** Tautan eksternal menandai informasi pembukaan tab baru secara aksesibel (`rel="noopener noreferrer"` + teks/ikon indikator eksternal); struktur tabel memakai `<thead>`, `<th scope="col">`, dan `<caption>`.

#### Wireframe Low-Fidelity — Metodologi & Sumber Data (Desktop)

```text
+------------------------------------------------------------------------------+
| Beranda / Metodologi & Sumber Data                                           |
| H1: Metodologi, Sumber Data, dan Transparansi Lampung Insight                |
| [Status Kesegaran Data: Statis Tervalidasi 2021-2025 | Peta: 2025 (Non-RT)]  |
+-------------------+----------------------------------------------------------+
| DAFTAR ISI        | 1. Sumber Data Resmi BPS (domain 1800, var 36/243/241)   |
| (Sticky 25%)      | 2. Definisi Indikator (Maret, Metode Baru, LF SP2020)    |
| - Sumber BPS      | 3. Periode Koleksi & Cakupan (15 Wilayah x 5 Tahun)      |
| - Definisi        | 4. Ringkasan Proses Validasi (Wave 1 s.d. Wave 3C.3)     |
| - Periode Data    | 5. Sumber Geografis: BPS Wilkerstat 2025 Periode 1       |
| - Validasi        |    [Kotak Penafian: Batas statistik != batas hukum]      |
| - Geospasial      | 6. Keterbatasan Metodologis (Simple mean, non-kausal)    |
| - Keterbatasan    | 7. Kebijakan Pembaruan Data                              |
| - Pembaruan       | 8. Atribusi, Terms of Use BPS & Non-Endorsement          |
| - Atribusi        |    [Blok Sitasi Siap Pakai]          [Salin Sitasi]      |
| - Kamus Data      | 9. Kamus Data & Crosswalk 15 Wilayah (BPS <-> Kemendagri)|
+-------------------+----------------------------------------------------------+
```

---

## 3. Spesifikasi Detail Grafik (*Chart Specifications*)

Seluruh grafik pada situs web bersumber 100% dari berkas tervalidasi proyek. Tidak ada grafik yang memerlukan data tambahan yang tidak tersedia.

| ID | Lokasi Halaman | Jenis Grafik | Sumbu X | Sumbu Y | Satuan | Legenda | Isi Tooltip | Sumber Data Eksisting | Perilaku Pemilih Tahun |
|---|---|---|---|---|---|---|---|---|---|
| **C-01** | Beranda | *Line Chart* (Pratinjau Tren + Pita Min–Max) | Tahun (`2021–2025`) | Nilai rata-rata sederhana 15 wilayah & rentang ekstrem | `%` / `Tahun` | Rata-rata 15 Wil. (garis tegas), Rentang Min–Max (pita lembut) | Tahun, Rata-rata sederhana, Maksimum (+wilayah), Minimum (+wilayah), Satuan | `poverty_trend.csv`, `education_trend.csv`, `health_trend.csv` | Tetap menampilkan seluruh rentang `2021–2025` (tab beralih antar 3 indikator) |
| **C-02** | Kemiskinan, Pendidikan, Kesehatan | *Multi-Line Trend Chart* | Tahun (`2021–2025`) | Nilai indikator (UHH: skala kontekstual `73,0–76,5` dengan label non-nol) | `%` (Kemiskinan); `Tahun` (RLS, UHH) | Garis rata-rata 15 wilayah (*dashed* navy) + hingga 5 wilayah terpilih (garis solid berbeda warna & simbol) | Nama wilayah, Tahun, Nilai (2 desimal), Satuan, Selisih thd rata-rata 15 wilayah | `lampung_insight_dataset.csv` + `annual_summary.csv` | Menampilkan seri penuh `2021–2025` (tidak dipotong per tahun) |
| **C-03** | Kemiskinan, Pendidikan, Kesehatan | *Horizontal Bar Chart* (Peringkat 15 Wilayah) | Nilai indikator (mulai dari `0` untuk Kemiskinan & RLS; UHH mulai dari `70` atau `72` dengan anotasi pemotongan sumbu / dot-plot opsi evaluasi di 3D.2) | 15 Kabupaten/Kota diurutkan menurut peringkat (`1` s.d. `15`) | `%` / `Tahun` | Garis referensi vertikal: Rata-rata sederhana 15 wilayah pada tahun terpilih | Peringkat (`#1–#15`), Nama Wilayah, Tahun, Nilai (2 desimal), Satuan, Pergerakan posisi 2021→2025 | `regional_ranking.csv`, `ranking_movement.csv`, `annual_summary.csv` | Dropdown `2021`, `2022`, `2023`, `2024`, `2025` (*default* `2025`) |
| **C-04** | Kemiskinan, Pendidikan, Kesehatan | *Diverging / Horizontal Bar Chart* (Perubahan 2021–2025) | Perubahan absolut (`2025 − 2021`) | 15 Kabupaten/Kota diurutkan menurut besar perubahan | `poin persentase (pp)` untuk Kemiskinan; `tahun` untuk RLS & UHH | Warna aksen indikator sesuai arah perubahan + garis nol | Nama Wilayah, Nilai 2021, Nilai 2025, Perubahan Absolut, Perubahan Relatif (`%`), Klasifikasi | `regional_indicator_changes.csv`, `regional_classification.csv` | Tetap untuk rentang penuh `2021–2025` |
| **C-05** | Analisis Data | *Small Multiples Line Chart* (Perbandingan 2–4 Wilayah) | Tahun (`2021–2025`) | Nilai per indikator (3 panel terpisah, tanpa sumbu gabungan) | `%` / `Tahun` | 2–4 wilayah terpilih + referensi rata-rata 15 wilayah | Wilayah, Tahun, Nilai (2 desimal), Satuan | `lampung_insight_dataset.csv` | Tetap menampilkan rentang `2021–2025` |
| **C-06** | Analisis Data | *Line Chart* (Kesenjangan / *Regional Gap*) | Tahun (`2021–2025`) | Selisih `Maksimum − Minimum` lintas 15 wilayah | `pp` (Kemiskinan); `Tahun` (RLS, UHH) | 3 panel terpisah per indikator agar satuan & skala tidak tercampur | Tahun, Nilai Gap, Wilayah Tertinggi (+nilai), Wilayah Terendah (+nilai) | `regional_gap.csv` | Tetap menampilkan rentang `2021–2025` |
| **C-07** | Analisis Data | *Scatter Plot* (Hubungan Pasangan Indikator) | Indikator X (sesuai pasangan terpilih) | Indikator Y (sesuai pasangan terpilih) | Sesuai satuan X & Y | Lingkaran (`○`): Observasi umum; Belah ketupat (`◇`): Observasi bertanda IQR (terverifikasi valid) | Wilayah, Tahun, Nilai X (+satuan), Nilai Y (+satuan), Status IQR (`Valid / Bertanda IQR`) | `lampung_insight_dataset.csv`, `outlier_check.csv`, `pooled_correlation.csv`, `annual_correlation.csv` | Mengikuti mode: `Pooled (2021–2025, n=75)` atau `Tahunan (pilih 2021–2025, n=15)` |
| **C-08** | Analisis Data | *Grouped Horizontal Bar / Dumbbell Chart* (Sensitivitas Korelasi) | Koefisien korelasi (`−1,00` s.d. `+1,00`) dengan garis vertikal `0` | 3 Pasangan Indikator × (Pearson & Spearman) | Tanpa satuan (koefisien `r` / `ρ`) | Dataset Penuh (`n=75`) vs Uji Sensitivitas Tanpa Observasi IQR (`n=65` / `n=73`) | Pasangan Indikator, Metode (`Pearson`/`Spearman`), Nilai Penuh, Nilai Sensitivitas, Daftar observasi dikecualikan (eksploratif) | `correlation_sensitivity.csv`, `correlation_diagnostics.csv` | Tetap pada perbandingan *pooled* `2021–2025` |

---

## 4. Spesifikasi Detail Peta Geografis (*Map Specifications*)

Spesifikasi ini berlaku konsisten untuk pratinjau peta di Beranda, peta tertanam pada halaman Kemiskinan/Pendidikan/Kesehatan, dan kanvas penuh pada `Peta Interaktif`:

| Atribut Peta | Spesifikasi Terverifikasi |
|---|---|
| **Sumber Geometri** | BPS *Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1* (`wilkerstat:kabupaten_2025_1`), berasal dari `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (`EPSG:4326`, `15` MultiPolygon, `101` poligon termasuk pulau pesisir, `7` lubang interior, `0` *self-intersection*). Untuk performa web, geometri dapat disajikan dalam salinan TopoJSON/terkuantisasi yang divalidasi kesamaan topologi & identitas 15 fiturnya pada Wave 3D.3/4D. |
| **Kunci Join & Identitas** | Kunci primer deterministik `kode_wilayah` 4-digit BPS (`1801`–`1813`, `1871`, `1872`), dilengkapi `kode_kemendagri_pum` dan `kabupaten_kota` kanonik sesuai `region_name_mapping.csv`. |
| **Field Indikator & Tahun** | `indikator` (3 nilai baku BPS), `nilai` (2 desimal asli), `satuan_tampilan` (`%` atau `Tahun`), `tahun = 2025` (terkunci pada tahun tervalidasi di rilis v1). |
| **Metode Klasifikasi** | **Natural Breaks / Fisher–Jenks (`5` kelas: `K1` s.d. `K5`)** sesuai keputusan tervalidasi Wave 3C.3 (*Goodness of Variance Fit*: Kemiskinan `GVF = 0,9815`; Pendidikan `GVF = 0,9932`; Kesehatan `GVF = 0,9753`; `0` kelas kosong). |
| **Skala Warna (*Sequential* Wave 3C.3)** | Tanpa pewarnaan merah–hijau normatif; terang = nilai angka lebih rendah, gelap = nilai angka lebih tinggi:<br>- **Kemiskinan (Biru):** `#E3EFF8`, `#ABD0EB`, `#5FA2D3`, `#2875B8`, `#0F385E`<br>- **Pendidikan (Hijau):** `#E2F3EC`, `#A6DBC5`, `#52B38C`, `#16865A`, `#0A472F`<br>- **Kesehatan (Amber/Oker):** `#FBF0D9`, `#F1CF8A`, `#DA9F39`, `#AC6D11`, `#683D05` |
| **Konten Tooltip (*Hover*)** | Nama resmi administratif (`Kabupaten ...` / `Kota ...`), Kode BPS (`kode_wilayah`), Nama Indikator & Tahun (`2025`), Nilai presisi 2 desimal + satuan (`mis. 15,78%`), Kelas `K1–K5`, dan Peringkat (`#1–#15`). |
| **Perilaku Seleksi Wilayah** | Klik poligon, pilih via *combobox* pencarian, atau klik baris di tabel pendamping akan: (1) menyorot batas poligon terpilih dengan garis `#102B46` (`2,5px`), (2) memusatkan tampilan bila pengguna memilih tombol *"Fokus Wilayah"* (penting untuk `Kota Metro` dan `Kota Bandar Lampung`), dan (3) menampilkan panel detail berisi profil 3 indikator 2025 + tren 2021–2025. |
| **Atribusi & Penyangkalan Wajib** | *"Sumber data indikator: BPS Provinsi Lampung (domain 1800, tahun 2025). Sumber geometri: Peta Wilayah Kerja Statistik (Wilkerstat) Kabupaten/Kota 2025 Periode 1, BPS RI (https://sig.bps.go.id/peta-wilkerstat, diakses 26 November 2026). Catatan: Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."* |
