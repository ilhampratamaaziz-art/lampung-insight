# Spesifikasi Desain Halaman 7: Metodologi & Sumber Data — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_METHODOLOGY_PAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 11 (Page 7: Metodologi & Sumber Data)  
**Rute URL:** `/metodologi`  
**Judul Halaman (`H1`):** **Metodologi, Sumber Data, dan Transparansi**  
**Kepatuhan Gate 1:** Identitas independen netral (Keputusan #1), pusat unduhan data terproses publik tanpa berkas mentah/kredensial (Keputusan #2), tanpa analitik pengunjung v1 (Keputusan #5), dan tanpa tanggal rilis/jadwal pembaruan fiktif.

---

## 1. Tujuan dan Alur Metodologi Visual

Halaman **Metodologi & Sumber Data** adalah pusat kredibilitas ilmiah **Lampung Insight**. Setiap pengguna—khususnya Peneliti (P3), Jurnalis (P5), dan Pelajar (P2)—dapat menelusuri perjalanan setiap angka dari sumber resmi BPS hingga tampil di layar publik:

```mermaid
flowchart LR
    S1["1. Sumber Resmi BPS<br/>Web API domain 1800<br/>& Peta Wilkerstat 2025_1"] --> S2["2. Pengumpulan Data<br/>Ekstraksi Terstruktur<br/>(Wave 1 & 3C.2)"]
    S2 --> S3["3. Validasi Berlapis<br/>Cek 225 baris, 0 null,<br/>Topologi & SHA-256"]
    S3 --> S4["4. Analisis EDA<br/>Tren, Peringkat, Gap,<br/>Korelasi & Sensitivitas"]
    S4 --> S5["5. Visualisasi & Peta<br/>Standar Wave 3A/3B/3C.3<br/>& Fisher-Jenks 5 Kelas"]
    S5 --> S6["6. Presentasi Publik<br/>7 Halaman Web Statis<br/>+ Unduhan Terproses"]
```

---

## 2. Spesifikasi 11 Seksi Wajib

Seluruh 11 seksi memiliki jangkar ID (`#tentang`, `#sumber`, `#definisi`, `#cakupan`, `#pengumpulan`, `#validasi`, `#geospasial`, `#statistik`, `#keterbatasan`, `#atribusi`, `#unduhan`) yang tertaut langsung dari seluruh grafik, peta, dan footer situs.

### 1. Tentang Lampung Insight (`#tentang`)
- Identitas resmi: **Lampung Insight — Independent Regional Data Visualization Platform**.
- Teks deskripsi wajib (Keputusan Gate 1 #1): *"Lampung Insight merupakan platform independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung yang menggunakan data resmi dari Badan Pusat Statistik (BPS)."*
- Penegasan independensi: bukan situs resmi BPS maupun pemerintah daerah, tidak menyiratkan dukungan kelembagaan BPS, dan tidak mengumpulkan data pelacakan analitik pengunjung pada rilis v1 (Keputusan Gate 1 #5).

### 2. Sumber Data Resmi (`#sumber`)
Tabel terstruktur sumber primer dengan tautan langsung (`rel="noopener noreferrer"`):
- **Data Indikator Tabular:** Badan Pusat Statistik (BPS) Provinsi Lampung — BPS Web API (`domain_id=1800`; `var_id=36` Kemiskinan, `var_id=243` RLS Metode Baru, `var_id=241` UHH LF SP2020), portal [lampung.bps.go.id](https://lampung.bps.go.id) & [bps.go.id](https://www.bps.go.id).
- **Data Geometri Wilayah:** *Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1* (`wilkerstat:kabupaten_2025_1`), BPS RI, portal [sig.bps.go.id/peta-wilkerstat](https://sig.bps.go.id/peta-wilkerstat) (diakses `26 November 2026`).

### 3. Definisi Indikator (`#definisi`)
Kartu definisi ringkas 3 indikator + pembedaan tegas agar pengguna tidak keliru:
- **Persentase Penduduk Miskin (`%`):** Seri **Maret** (Susenas), tidak dicampur dengan seri September; perubahan dinyatakan dalam **poin persentase (pp)**.
- **Rata-rata Lama Sekolah / RLS (`Tahun`):** **Metode Baru** (penduduk usia `25+` tahun); dibedakan tegas dari *Harapan Lama Sekolah (HLS)* maupun APM/APK.
- **Umur Harapan Hidup Saat Lahir / UHH (`Tahun`):** Seri **Long Form SP2020 (LF SP2020)**; dibedakan tegas dari seri lama berbasis **SP2010** dan tidak digabungkan.

### 4. Cakupan dan Ketersediaan Data (`#cakupan`)
- **Wilayah:** `15` kabupaten/kota (`13` kabupaten + `2` kota: Bandar Lampung, Metro) Provinsi Lampung.
- **Cakupan Tabular:** `2021–2025` (`5` tahun × `15` wilayah × `3` indikator = `225` observasi, `0` nilai hilang, `0` duplikasi).
- **Cakupan Geospasial v1:** Tervalidasi khusus tahun **`2025`** (`45` kombinasi wilayah–indikator). Data geografis `2021–2024` **belum tersedia** pada v1 dan dicatat sebagai prioritas evaluasi pasca-v1 (Keputusan Gate 1 #6).
- **Kamus Data & Tabel Crosswalk 15 Wilayah:** Menampilkan kolom utama dataset beserta pemetaan 1:1 `kode_wilayah` BPS (`1801`–`1872`) ↔ `kode_kemendagri_pum` (`18.01`–`18.72`) ↔ nama kanonik.

### 5. Proses Pengumpulan Data (`#pengumpulan`)
- Ringkasan alur ekstraksi *offline* dari BPS Web API (`domain_id=1800`) dan pengumpulan batas BPS Wilkerstat 2025 Periode 1 setelah evaluasi ketersediaan sumber BIG (`geoservices.big.go.id` tidak dapat dijangkau saat akuisisi Wave 3C.2).

### 6. Proses Validasi Data (`#validasi`)
- 5 tahap gerbang mutu: (1) Verifikasi kelengkapan `225/225` kombinasi & konsistensi satuan/sumber (Wave 1), (2) Pemeriksaan silang terhadap 3 berkas validasi per indikator & audit `12` observasi bertanda IQR (Wave 2A–2B, seluruhnya terkonfirmasi sah), (3) Perbaikan topologi RFC 7946 (`0` *self-intersection*, `101` poligon utuh) & join 100% `45/45` via kode 4-digit BPS (Wave 3C.3), (4) Verifikasi integritas hash **SHA-256** pra-build, dan (5) Larangan mutlak imputasi nilai nol atau perubahan nilai diam-diam.

### 7. Metodologi Geospasial (`#geospasial`)
- Sistem koordinat `EPSG:4326` (WGS 84), `15` fitur MultiPolygon, tanpa *basemap* eksternal (Keputusan Gate 1 #4), metode klasifikasi **Fisher–Jenks 5 kelas** (`GVF`: Kemiskinan `0,9815`, Pendidikan `0,9932`, Kesehatan `0,9753`; `0` kelas kosong), serta kotak penafian wajib:
  > *"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."*

### 8. Metodologi Analisis Statistik (`#statistik`)
- Menjelaskan **rata-rata sederhana 15 kabupaten/kota** (bukan agregat provinsi tertimbang penduduk), peringkat tahunan (*average rank* bila seri; Kemiskinan terendah = #1, RLS/UHH tertinggi = #1), rentang maksimum–minimum deskriptif, serta korelasi Pearson & Spearman (*pooled* `n=75`, tahunan `n=15`, perubahan `n=15`) dan uji sensitivitas `1,5 × IQR`.

### 9. Keterbatasan & Kebijakan Pembaruan (`#keterbatasan`)
- Daftar tegas seluruh keterbatasan: (a) batas statistik Wilkerstat ≠ batas hukum, (b) peta v1 hanya `2025`, (c) rata-rata sederhana ≠ agregat tertimbang, (d) korelasi ≠ kausalitas & sensitivitas Kemiskinan–RLS, (e) tidak ada indeks kesejahteraan komposit.
- **Kebijakan Pembaruan (*Update Policy* — Tanpa Jadwal Fiktif):** Pembaruan dilakukan secara periodik setelah BPS menerbitkan rilis resmi terbaru dan data melewati siklus validasi penuh. Lampung Insight **tidak** menyajikan data *real-time* dan **tidak** menetapkan tanggal rilis masa depan secara spekulatif.

### 10. Atribusi & Ketentuan Penggunaan (`#atribusi`)
- Merujuk *Terms of Use* BPS ([bps.go.id/id/term-of-use](https://www.bps.go.id/id/term-of-use)).
- Blok **Sitasi Siap Pakai** (*monospace box* + tombol **"Salin Sitasi"** dengan umpan balik `aria-live="polite"`) untuk data indikator BPS maupun peta Wilkerstat 2025 Periode 1.

### 11. Unduhan Dataset & Dokumentasi Publik (`#unduhan` — Keputusan Gate 1 #2)
Kartu unduhan terstruktur **hanya untuk aset terproses yang diizinkan publik** (nol paparan `data/raw/`, kredensial, API key, atau berkas kerja internal):

| Paket Unduhan Publik (v1) | Berkas Terproses | Cakupan & Format | Ukuran Estimasi | Atribusi & Keterangan |
|---|---|---|---|---|
| **Dataset Utama Tervalidasi** | `lampung_insight_dataset.csv` | `225` baris (`15` wil × `2021–2025` × `3` ind), CSV UTF-8 | `~28 KB` | Kolom `satuan` & `sumber` utuh |
| **CSV per Indikator** | `kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv` | Masing-masing `75` baris (`2021–2025`), CSV UTF-8 | `~8–10 KB`/berkas | Seri Maret / Metode Baru / LF SP2020 |
| **CSV Gabungan Spasial 2025** | `lampung_indicator_2025_joined.csv` | `45` baris (`15` wil × `3` ind tahun `2025`), kode BPS + PUM | `~16 KB` | Lengkap atribusi Wilkerstat 2025_1 |
| **GeoJSON Indikator 2025** | `lampung_poverty_2025.geojson`, `lampung_education_2025.geojson`, `lampung_health_2025.geojson` | `15` MultiPolygon `EPSG:4326` + `21` properti & metadata | `~1,69 MB`/berkas | Batas pemetaan statistik Wilkerstat 2025_1 |
| **Metadata & Dokumentasi Sumber** | `metadata-public.json` *(terkurasi dari `data/metadata.json` & manifest)* | Definisi, `var_id`, SHA-256, kamus data, teks atribusi | `~12 KB` | Bebas *path* lokal/internal |

---

## 3. Tata Letak Responsif, Empty/Error States, dan Aksesibilitas

- **Desktop (`1440px`):** Grid 2 kolom — *Sticky Sidebar TOC* (`25%`, `260px`) di kiri menyorot seksi aktif saat digulir (*scrollspy*) + konten editorial (`75%`, lebar paragraf maks `740px`) di kanan.
- **Tablet (`768px`) & Mobile (`375px`):** TOC beralih menjadi akordeon lipat *"Daftar Isi (11 Bagian)"* di atas halaman; tabel kamus data dan unduhan bergulir horizontal halus tanpa memotong layar.
- **Error State:** Jika browser memblokir `navigator.clipboard` saat menekan *"Salin Sitasi"*, tampilkan petunjuk seleksi manual (`Ctrl+C`) tanpa galat tak tertangani.
- **Aksesibilitas:** Seluruh 11 heading berstruktur `H2` rapi, seluruh tautan eksternal menandai pembukaan tab baru secara aksesibel, dan tabel menggunakan `<caption>` serta `<th scope="col">`.
