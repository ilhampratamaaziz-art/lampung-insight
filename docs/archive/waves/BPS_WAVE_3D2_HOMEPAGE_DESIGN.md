# Spesifikasi Desain Halaman 1: Beranda — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_HOMEPAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 5 (Page 1: Beranda)  
**Rute URL:** `/`  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_VISUAL_DIRECTION.md`, `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`, `BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md`, `BPS_FINAL_EDA_REPORT.md`

---

## 1. Tujuan, Hierarki Visual, dan Pengalaman 5 Detik Pertama

Halaman **Beranda** (`/`) adalah pintu gerbang editorial **Lampung Insight**. Dalam `≤ 5` detik setelah halaman terbuka, pengunjung harus langsung memahami tiga hal:
1. **Apa platform ini:** Platform independen eksplorasi & visualisasi statistik pembangunan 15 kabupaten/kota Provinsi Lampung berbasis data resmi BPS.
2. **Apa data yang tersedia:** 3 indikator tervalidasi (`Kemiskinan`, `Pendidikan / RLS`, `Kesehatan / UHH LF SP2020`) periode `2021–2025` dan peta statistik `2025`.
3. **Ke mana melangkah selanjutnya:** Tombol aksi langsung menuju eksplorasi data (`/analisis-data` atau `/kemiskinan`), peta interaktif (`/peta-interaktif`), atau pemilihan langsung 1 dari 15 kabupaten/kota.

**Prinsip Warna & Tipografi Beranda:** Kanvas `#F4F7FA`, permukaan `#FFFFFF`, heading `Plus Jakarta Sans` `#102B46`, teks isi `Inter` `#263746`, dan pemakaian warna aksen 3 indikator secara proporsional (`#2875B8`, `#16865A`, `#D99A35`/`#8A5A0A`). Tidak ada statistik fiktif, klaim *real-time*, maupun angka yang tidak bersumber dari dataset tervalidasi.

---

## 2. Spesifikasi 8 Seksi Wajib (*Sections A–H*)

### Seksi A — Hero Editorial
- **Tata Letak:** Kontainer `1280px`, grid 12 kolom (`7` kolom kiri teks editorial + `5` kolom kanan kartu ringkasan cakupan faktual & siluet grafis peta Provinsi Lampung minimal tanpa *basemap*). Padding vertikal `56px` (desktop) / `32px` (mobile).
- **Lencana Konteks Atas (*Overline Pill*):** Latar `#EBF4FB`, teks `#164B78` `12px SemiBold`: `Data Resmi BPS Provinsi Lampung · Periode 2021–2025 (Peta: 2025)`.
- **Headline (`Display` `40px` desktop / `28px` mobile, `#102B46` Bold):**  
  **"Memahami Pembangunan Lampung Melalui Data."**
- **Deskripsi Pendukung (`Body Large` `17px`, `#263746`, maks `62ch`):**  
  *"Jelajahi data kemiskinan, pendidikan, dan kesehatan di 15 kabupaten/kota Provinsi Lampung melalui visualisasi dan analisis statistik."*
- **Tombol Aksi (*CTA Group*):**
  - **Primary CTA:** `Jelajahi Data` (latar `#102B46`, teks `#FFFFFF`, tinggi `46px`, mengarah ke `/kemiskinan` atau menggulir ke Seksi B *Indicator Overview* — direkomendasikan mengarah ke `#ringkasan-indikator` dengan akses cepat ke 3 indikator & `/analisis-data`).
  - **Secondary CTA:** `Lihat Peta Lampung` (latar `#FFFFFF`, batas `1px solid #102B46`, teks `#102B46`, mengarah ke `/peta-interaktif`).
- **Kartu Konteks Kanan (Desktop/Tablet):** Menampilkan 4 fakta cakupan nyata (`15` Kabupaten/Kota · `3` Indikator BPS · `2021–2025` Periode Tabular · `225` Observasi Tervalidasi) + penegasan ringkas *"Platform independen · Bukan situs resmi BPS"*.

### Seksi B — Ringkasan Tiga Indikator Utama (*Indicator Overview*)
- **Judul Seksi (`H2`):** *"Ringkasan Tiga Indikator Pembangunan (Referensi 2025)"*
- **Subjudul Wajib:** *"Nilai kartu menampilkan rata-rata sederhana 15 kabupaten/kota berdasarkan data tervalidasi BPS (bukan agregat provinsi tertimbang penduduk)."*
- **Grid:** `3` kolom sejajar (`gap: 24px`) di desktop/laptop, `2+1` atau `3` padat di tablet, `1` kolom di mobile.
- **Spesifikasi 3 Kartu KPI:**

| Kartu | Bilah Aksen Kiri (`4px`) | Nilai Utama 2025 (`36px tabular-nums`) | Lencana Perubahan 2021–2025 | Rentang 15 Wilayah (2025) | Tautan Aksi |
|---|---|---|---|---|---|
| **Kemiskinan**<br>*Persentase Penduduk Miskin (Maret)* | `#2875B8` | **`9,55%`**<br>*(Mean sederhana)* | `▼ −2,60 poin persentase` dari 2021 (`12,15%`) | `5,92%` (Mesuji) – `15,78%` (Lampung Utara) | `Eksplorasi Kemiskinan →` (`/kemiskinan`) |
| **Pendidikan**<br>*Rata-rata Lama Sekolah (Metode Baru)* | `#16865A` | **`8,54 Tahun`**<br>*(Mean sederhana)* | `▲ +0,36 tahun` dari 2021 (`8,18` thn) | `7,30` (Mesuji) – `11,19` thn (Metro) | `Eksplorasi Pendidikan →` (`/pendidikan`) |
| **Kesehatan**<br>*Umur Harapan Hidup (LF SP2020)* | `#D99A35` *(teks `#8A5A0A`)* | **`74,62 Tahun`**<br>*(Mean sederhana)* | `▲ +0,90 tahun` dari 2021 (`73,72` thn) | `74,16` (Mesuji) – `75,86` thn (Metro) | `Eksplorasi Kesehatan →` (`/kesehatan`) |

- **Kaki Setiap Kartu:** `Sumber: BPS Prov. Lampung (domain 1800) · Tahun 2025`.

### Seksi C — Gambaran Wilayah (*Regional Overview — 15 Kabupaten/Kota*)
- **Judul Seksi (`H2`):** *"Cakupan 15 Kabupaten dan Kota di Provinsi Lampung"*
- **Isi:** Pengantar ringkas mengenai cakupan penuh **13 Kabupaten** (`Lampung Barat`, `Tanggamus`, `Lampung Selatan`, `Lampung Timur`, `Lampung Tengah`, `Lampung Utara`, `Way Kanan`, `Tulang Bawang`, `Pesawaran`, `Pringsewu`, `Mesuji`, `Tulang Bawang Barat`, `Pesisir Barat`) dan **2 Kota** (`Bandar Lampung`, `Metro`).
- **Komponen Interaktif:** *Quick Region Explorer* berupa kotak pencarian/pilih dropdown (`Combobox`) + deretan *chip* 15 wilayah (dipisahkan label kelompok `2 Kota` dan `13 Kabupaten`). Mengklik salah satu wilayah langsung membuka profil wilayah tersebut di `/peta-interaktif?wilayah=<kode_wilayah>`.

### Seksi D — Sorotan Statistik Terverifikasi (*Statistical Highlights — Wave 2*)
- **Tata Letak:** Grid `3` kartu sorotan editorial (`gap: 24px`) di desktop, `1` kolom di mobile. Setiap kartu wajib memuat 5 atribut: **Indikator, Periode Referensi, Satuan, Sumber, dan Penjelasan Deskriptif Terverifikasi**:
  1. **Sorotan 1 — Penurunan Kemiskinan Merata di 15 Wilayah:** Seluruh 15 kabupaten/kota mencatat penurunan persentase penduduk miskin sepanjang `2021–2025`, dengan penurunan terbesar di **Pesawaran (`−4,18` pp)** dan terkecil di **Tulang Bawang Barat (`−1,60` pp)**; rentang antarwilayah menyempit dari `12,09` menjadi `9,86` pp. *(Indikator: Persentase Penduduk Miskin · Periode: Maret 2021–2025 · Satuan: Persen / poin persentase · Sumber: BPS `var_id=36`)*.
  2. **Sorotan 2 — Perbedaan Struktural Kota vs Kabupaten pada Pendidikan (RLS):** Pada `2025`, dua wilayah perkotaan (**Metro `11,19` tahun** dan **Bandar Lampung `11,11` tahun**) berada `2,35` tahun di atas kabupaten tertinggi (**Pesisir Barat `8,76` tahun**), sementara kenaikan 5 tahun terbesar dicatat **Lampung Timur (`+0,69` tahun)**. *(Indikator: Rata-rata Lama Sekolah Metode Baru · Periode: 2021–2025 · Satuan: Tahun · Sumber: BPS `var_id=243`)*.
  3. **Sorotan 3 — Kenaikan UHH Disertai Pelebaran Rentang Antarwilayah:** Seluruh 15 wilayah mengalami kenaikan UHH selama `2021–2025` (terbesar **Metro `+1,13` tahun**; terkecil **Pesisir Barat `+0,75` tahun**), namun selisih nilai tertinggi dan terendah melebar konsisten tiap tahun dari `1,33` tahun (`2021`) menjadi `1,70` tahun (`2025`). *(Indikator: UHH LF SP2020 · Periode: 2021–2025 · Satuan: Tahun · Sumber: BPS `var_id=241`)*.

### Seksi E & F — Pratinjau Tren 2021–2025 & Pratinjau Peta Geografis 2025
- **Tata Letak:** Grid `2` kolom proporsi `55% / 45%` pada desktop (`≥ 1024px`), bertumpuk vertikal pada tablet dan mobile (`gap: 24px`).
- **Kolom Kiri — Seksi E (Pratinjau Tren 2021–2025):**
  - *Segmented Tabs* 3 indikator (`Kemiskinan` | `Pendidikan` | `Kesehatan`).
  - Grafik garis ECharts (`height: 280px`) menampilkan garis rata-rata sederhana 15 wilayah (`2021–2025`) dan pita berwarna lembut rentang *min–maks* observasi (mengikuti `01_overview_trends.png` dengan catatan *"Pita menunjukkan rentang min–maks 15 wilayah, bukan interval kepercayaan"*).
  - Tautan bawah: `Lihat Analisis Lengkap & Perbandingan Wilayah →` (`/analisis-data`).
- **Kolom Kanan — Seksi F (Pratinjau Peta Geografis 2025):**
  - Sinkron dengan tab indikator yang sedang aktif di Seksi E (atau dapat diganti lewat tab yang sama).
  - Kanvas peta Leaflet ringan tanpa *basemap* eksternal di atas latar `#EAF2F8` (`height: 280px`), menggunakan batas tervalidasi **BPS Wilkerstat 2025 Periode 1** dan warna *Fisher–Jenks* 5 kelas Wave 3C.3.
  - *Hover* menampilkan tooltip nama wilayah + nilai 2025; klik poligon atau tombol `Buka Peta Interaktif Penuh →` menuju `/peta-interaktif`.
  - Baris catatan wajib di bawah pratinjau: *"Tahun peta: 2025. Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."*

### Seksi G — Transparansi Data & Metodologi
- **Tata Letak:** Kartu pita horizontal berlatar `#FFFFFF` berbatas `#D7E0E8` dengan 3 pilar ringkas:
  1. **Sumber Resmi BPS:** Data diambil dari BPS Web API (`domain_id=1800`) dan Peta Wilkerstat 2025 Periode 1 dengan sitasi penuh.
  2. **Validasi Berlapis:** Telah melewati verifikasi kelengkapan `225/225` observasi, pemeriksaan silang per indikator, audit topologi 15 MultiPolygon, dan SHA-256.
  3. **Akses Terbuka & Unduhan:** Seluruh definisi, keterbatasan metodologis, serta unduhan CSV terproses, GeoJSON 2025, dan metadata tersedia terbuka.
- **Tautan Aksi:** `Baca Metodologi & Sumber Data` (`/metodologi`) dan `Unduh Dataset Terproses` (`/metodologi#unduhan`).

### Seksi H — Final CTA
- **Tata Letak:** Panel bersih berlatar `#102B46` teks `#FFFFFF`, radius `12px`, padding `40px` desktop / `24px` mobile (kontras tinggi, tanpa gradasi berlebihan).
- **Headline (`H2`, `#FFFFFF`):** *"Siap Menelusuri Perbandingan Antarwilayah Lampung?"*
- **Deskripsi:** *"Bandingkan hingga empat kabupaten/kota secara berdampingan atau eksplorasi sebaran geografis tahun 2025 secara interaktif."*
- **Tombol:** `Bandingkan Wilayah` (latar `#FFFFFF`, teks `#102B46` → `/analisis-data`) dan `Buka Peta Interaktif` (batas `1px solid #FFFFFF`, teks `#FFFFFF` → `/peta-interaktif`).

---

## 3. Tata Letak Responsif (Desktop, Tablet, Mobile)

### Desktop (`1440px`)
```text
+------------------------------------------------------------------------------+
| [HEADER 64px: Wordmark | 7 Nav Links | Pintas Peta 2025]                     |
+------------------------------------------------------------------------------+
| [A. HERO — 7 Col Teks + CTA]               | [5 Col Kartu Cakupan + Siluet]  |
+------------------------------------------------------------------------------+
| [B. INDICATOR OVERVIEW — 3 Kartu KPI Sejajar: Kemiskinan | RLS | UHH]        |
+------------------------------------------------------------------------------+
| [C. REGIONAL OVERVIEW — Dropdown + Chip 2 Kota & 13 Kabupaten]               |
+------------------------------------------------------------------------------+
| [D. STATISTICAL HIGHLIGHTS — 3 Kartu Temuan Terverifikasi Wave 2]            |
+------------------------------------------------------------------------------+
| [E. PRATINJAU TREN 2021-2025 (55%)]        | [F. PRATINJAU PETA 2025 (45%)]  |
+------------------------------------------------------------------------------+
| [G. DATA TRANSPARENCY — 3 Pilar Sumber, Validasi, Unduhan + CTA Metodologi]  |
+------------------------------------------------------------------------------+
| [H. FINAL CTA — Panel Navy #102B46 + 2 Tombol Eksplorasi]                    |
+------------------------------------------------------------------------------+
| [FOOTER GLOBAL — 3 Kolom + Deskripsi Wajib Gate 1]                           |
+------------------------------------------------------------------------------+
```

### Tablet (`768px`)
- Header beralih ke Wordmark + tombol `☰ Menu`.
- Hero: 1 kolom penuh (teks di atas, pita 4 metrik cakupan ringkas horizontal di bawah).
- Indicator Overview: 2 kolom (baris 1: Kemiskinan & Pendidikan; baris 2: Kesehatan penuh atau 3 kolom padat dengan `font-size KPI 30px`).
- Regional Overview: Combobox penuh + chip membungkus rapi (*flex-wrap*).
- Statistical Highlights: 1 kolom berjajar rapi (atau 2+1).
- Trend Preview & Map Preview: bertumpuk vertikal (`100%` lebar masing-masing) agar sumbu grafik dan poligon peta tetap lega.

### Mobile (`375px`)
- Seluruh 8 seksi mengalir 1 kolom (`padding: 16px`, `section gap: 28px`).
- Hero: tombol CTA Primer & Sekunder bertumpuk penuh selebar layar (`width: 100%`, tinggi `46px`).
- Regional Overview: *Combobox* penuh sebagai kontrol utama + akordeon lipat *"Lihat daftar lengkap 15 kabupaten/kota"* agar halaman tidak terlalu panjang di ponsel.
- Trend Preview (`height: 240px`) dan Map Preview (`height: 260px`) dilengkapi tombol lihat tabel singkat.

---

## 4. Status Kosong, Galat, dan Aksesibilitas Beranda

- **Empty State:** Hanya berlaku pada input ketik *Quick Region Explorer* (`"Wilayah tidak ditemukan. Pilih 1 dari 15 kabupaten/kota di Provinsi Lampung."` + tombol *Reset*).
- **Error State:** Jika pratinjau grafik atau peta gagal dimuat, kartu menampilkan pesan santun Bahasa Indonesia + tombol *"Muat Ulang"* sementara 3 kartu KPI statis dan navigasi tetap berfungsi penuh.
- **Aksesibilitas:** Urutan heading ketat (`1` `H1` di Hero → `H2` tiap seksi → `H3` tiap kartu), seluruh kartu KPI dan chip wilayah dapat difokuskan via keyboard, kontras teks Kesehatan memakai `#8A5A0A` (`> 5,8:1`), dan pratinjau grafik/peta memiliki ringkasan `aria-label` deskriptif.
