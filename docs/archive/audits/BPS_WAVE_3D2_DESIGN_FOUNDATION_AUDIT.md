# Audit Fondasi Desain — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md`  
**Fase:** Wave 3D.2 — Fase 1 (Design Foundation Audit)  
**Tanggal Audit:** 26 November 2026  
**Ruang Lingkup:** Peninjauan langsung terhadap seluruh `12` dokumen tervalidasi Wave 3D.1, `6` visualisasi statis Wave 3B (inspeksi langsung berkas PNG), `3` peta koroplet Wave 3C.3 (inspeksi langsung berkas PNG), skrip visualisasi (`generate_wave3b_visualizations.ps1`, `generate_wave3c3_choropleths.py`), `data/metadata.json`, serta seluruh `6` keputusan final *Approval Gate 1* tanpa mengubah satu pun dari `110` berkas proyek eksisting.

---

## 1. Ringkasan Audit dan Status Integritas Pre-Flight

- **Total berkas proyek aktif pra-Wave 3D.2 (di luar `.venv`):** `110` berkas (`98` berkas fondasi Wave 1–3C.3 + `12` dokumen cetak biru Wave 3D.1), seluruhnya telah direkam pada *snapshot* SHA-256 pra-eksekusi (`wave3d2_preflight_hashes.json`).
- **Aset visual yang diinspeksi langsung:**
  - Wave 3B (`data/visualizations/static/`): `01_overview_trends.png`, `02_regional_ranking_2025.png`, `03_regional_change_2021_2025.png`, `04_regional_gap.png`, `05_indicator_relationships.png`, `06_correlation_sensitivity.png`.
  - Wave 3C.3 (`data/visualizations/geographic/`): `poverty_choropleth_2025.png`, `education_choropleth_2025.png`, `health_choropleth_2025.png`.
- **Integritas sumber kebenaran:** Dataset utama `data/processed/lampung_insight_dataset.csv` (`225` observasi, `15` wilayah × `5` tahun `2021–2025` × `3` indikator, `0` null) dan `3` GeoJSON 2025 (`BPS Wilkerstat 2025 Periode 1`) tetap utuh dan tidak dimodifikasi.

---

## 2. Penguncian Enam Keputusan *Approval Gate 1* (Wajib Dipatuhi Seluruh Wave 3D.2)

Seluruh desain UI/UX pada Wave 3D.2 mematuhi secara ketat enam keputusan yang telah disahkan oleh pemilik proyek:

| Keputusan | Ketetapan Final *Approval Gate 1* | Implikasi Desain UI/UX pada Wave 3D.2 |
|---|---|---|
| **Keputusan 1 — Identitas Produk** | **Lampung Insight — Independent Regional Data Visualization Platform**<br>Teks footer wajib: *"Lampung Insight merupakan platform independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung yang menggunakan data resmi dari Badan Pusat Statistik (BPS)."* | Wordmark bersih tanpa logo BPS; identitas penerbit netral (dilarang mengarang nama perusahaan, universitas, atau instansi pemerintah); *placeholder* kontak hanya dicantumkan sebagai penanda netral bila belum ada kontak terverifikasi. |
| **Keputusan 2 — Unduhan Data Publik (v1)** | Rilis v1 **menyediakan unduhan publik** untuk: (1) Dataset CSV terproses, (2) Dataset GeoJSON 2025 terproses, (3) Metadata & dokumentasi sumber. | Komponen `DownloadControl` menjadi bagian **Must Have** pada halaman Kemiskinan, Pendidikan, Kesehatan, Peta Interaktif, Analisis Data, dan Metodologi. Setiap tombol unduh wajib disertai atribusi sumber, tahun referensi, satuan, dan catatan metodologi. **Dilarang** menautkan berkas `data/raw/`, kredensial, API key, atau berkas kerja internal. |
| **Keputusan 3 — Arah Hosting** | **Cloudflare Pages** dengan arsitektur *static-first Next.js (SSG)*. | Desain dioptimalkan untuk aset statis ringan, *code splitting*, *zero backend runtime*, dan *self-hosted fonts*. Tidak ada pembelian domain atau konfigurasi hosting pada Wave 3D.2. |
| **Keputusan 4 — Desain Peta Geografis** | **Default tanpa *basemap* eksternal**; menggunakan batas tervalidasi **BPS Wilkerstat 2025 Periode 1**. | Peta interaktif & peta tertanam tampil di atas kanvas perairan bersih `#EAF2F8` dengan batas poligon putih `#FFFFFF` (konsisten 100% dengan Wave 3C.3), tanpa ketergantungan *tile server* atau API key pihak ketiga. |
| **Keputusan 5 — Analitik Pengunjung** | **Tanpa analitik pengunjung pada rilis awal (v1)**; tidak ada pelacakan wajib atau pengumpulan data pribadi. | Tidak diperlukan banner persetujuan *cookie* pelacakan (*cookie consent banner*) yang mengganggu UX editorial; halaman tetap bersih dan ramah privasi. |
| **Keputusan 6 — Prioritas Pasca-v1** | Prioritas 1: Integrasi geospasial historis `2021–2024` (bergantung ketersediaan & validasi).<br>Prioritas 2: Evaluasi pembaruan batas resmi BIG bila tersedia & terverifikasi. | Peta v1 hanya mengaktifkan tahun **`2025`**; tahun `2021–2024` tidak diaktifkan sebagai data peta (ditandai nonaktif / belum tersedia secara eksplisit bila ditampilkan dalam pemilih tahun masa depan). |

---

## 3. Audit Identitas Visual dan Konvensi Grafik/Peta Aktual

### 3.1 Identitas Warna Disetujui (Wave 3A & Wave 3D.1)
- **Palet Utama:** Navy `#102B46`, Blue `#2875B8` (Kemiskinan), Green `#16865A` (Pendidikan/RLS), Amber `#D99A35` (Kesehatan/UHH — elemen grafis non-teks), Light Gray `#F4F7FA` (latar kanvas), Dark Gray `#263746` (teks isi), Secondary Gray `#526575` (teks pendukung).
- **Varian Aksesibel WCAG 2.2 AA:** Dark Amber `#8A5A0A` / `#683D05` untuk teks & label Kesehatan di atas putih/terang (`> 5,8:1`), Link Blue `#1E5D94` untuk tautan teks (`6,8:1`), serta garis tepi `#D7E0E8` dan perairan peta `#EAF2F8`.

### 3.2 Konvensi Visualisasi Terverifikasi dari Inspeksi Langsung Wave 3B
Inspeksi terhadap `6` berkas PNG Wave 3B memperlihatkan standar kualitas editorial yang wajib dipertahankan dan diterjemahkan ke antarmuka interaktif:
1. **Tren Tahunan (`01_overview_trends.png`):** Kartu KPI ringkas dengan bilah aksen vertikal `4px` di sisi kiri + grafik garis rata-rata sederhana 15 wilayah yang dilengkapi pita berwarna lembut rentang *min–maks* observasi (dengan catatan eksplisit *"bukan interval kepercayaan"*).
2. **Peringkat 15 Wilayah (`02_regional_ranking_2025.png`):** Menggunakan *dot plot* berurutan dengan garis pandu horizontal halus dan label angka langsung 2 desimal di sebelah kanan titik — pendekatan ini menghindari distorsi panjang batang pada indikator berentang sempit seperti UHH (`74,16–75,86` tahun). Pada antarmuka web, halaman Kemiskinan/Pendidikan menggunakan batang horizontal berbasis nol (atau *dot plot* beropsi) dan halaman Kesehatan menegaskan skala kontekstual atau *dot plot* agar bebas distorsi visual.
3. **Perubahan 2021–2025 (`03_regional_change_2021_2025.png`):** Grafik *diverging lollipop* dari garis vertikal `0,00` dengan label angka langsung (`−4,18` s.d. `−1,60` pp untuk Kemiskinan; `+0,16` s.d. `+0,69` thn untuk RLS; `+0,75` s.d. `+1,13` thn untuk UHH) dan catatan deskriptif non-kausal.
4. **Rentang/Kesenjangan Antarwilayah (`04_regional_gap.png`):** Grafik garis mulai dari sumbu `0,00` dengan penanda belah ketupat (`◇`) dan label angka di atas setiap titik tahun (`2021–2025`), disertai catatan *"Rentang ini deskriptif, bukan ukuran ketimpangan formal."*
5. **Hubungan Antarindikator (`05_indicator_relationships.png`):** *Scatter plot* 75 titik dengan bentuk dan warna penanda berbeda per tahun (`2021` lingkaran, `2022` persegi, `2023` belah ketupat, `2024` segitiga, `2025` tanda plus) dan **tanpa garis tren inferensial** agar tidak mengesankan regresi kausal.
6. **Sensitivitas Korelasi (`06_correlation_sensitivity.png`):** Grafik *dumbbell* horizontal melintasi garis nol `0,0` membandingkan titik *Data penuh* (lingkaran Navy) dan *Sensitivitas sementara* (persegi Amber) dengan anotasi tegas *"Pearson berbalik tanda; analisis sensitivitas bukan hasil utama."*

### 3.3 Konvensi Kartografi & Ambang Kelas Eksak Terverifikasi dari Inspeksi Langsung Wave 3C.3
Inspeksi langsung terhadap ketiga peta PNG Wave 3C.3 mengonfirmasi tata letak bersih bergaya editorial (judul beraksen bilah kiri, legenda 5 pil horizontal di atas peta, penunjuk garis *leader line* untuk wilayah kecil/memanjang, skala geodesik `0–50 km`, panah utara, serta tabel referensi 15 wilayah di kanan dengan *mini-bar* dan pil kelas `K1–K5`).

Ambang interval **Fisher–Jenks 5 Kelas** aktual hasil Wave 3C.3 yang **wajib digunakan persis tanpa diubah** di seluruh desain Wave 3D.2:

| Indikator (2025) | GVF | Kelas 1 (`K1`) | Kelas 2 (`K2`) | Kelas 3 (`K3`) | Kelas 4 (`K4`) | Kelas 5 (`K5`) |
|---|---:|---|---|---|---|---|
| **Kemiskinan (`%`)**<br>*Palet Biru* | `0,9815` | `5,92% – 6,83%`<br>(`3` wil) `#E3EFF8` | `6,84% – 8,48%`<br>(`3` wil) `#ABD0EB` | `8,49% – 10,52%`<br>(`4` wil) `#5FA2D3` | `10,53% – 13,96%`<br>(`4` wil) `#2875B8` | `13,97% – 15,78%`<br>(`1` wil) `#0F385E` |
| **Pendidikan / RLS (`Tahun`)**<br>*Palet Hijau* | `0,9932` | `7,30 – 7,46`<br>(`1` wil) `#E2F3EC` | `7,47 – 7,86`<br>(`2` wil) `#A6DBC5` | `7,87 – 8,32`<br>(`5` wil) `#52B38C` | `8,33 – 9,93`<br>(`5` wil) `#16865A` | `9,94 – 11,19`<br>(`2` wil) `#0A472F` |
| **Kesehatan / UHH (`Tahun`)**<br>*Palet Amber/Oker* | `0,9753` | `74,16 – 74,47`<br>(`7` wil) `#FBF0D9` | `74,48 – 74,77`<br>(`4` wil) `#F1CF8A` | `74,78 – 75,06`<br>(`2` wil) `#DA9F39` | `75,07 – 75,53`<br>(`1` wil) `#AC6D11` | `75,54 – 75,86`<br>(`1` wil) `#683D05` |

---

## 4. Audit Tipografi, Komponen, dan Kendala Teknis

- **Tipografi Disetujui:** `Plus Jakarta Sans` (display & heading), `Inter` (body, UI, tabel, label grafik), dan `Segoe UI` sebagai *fallback* terverifikasi (digunakan pada seluruh PNG/SVG Wave 3B & 3C.3) serta font *monospace* untuk kode BPS (`1801`–`1872`), kode PUM (`18.01`–`18.72`), dan SHA-256. Wajib menggunakan `tabular-nums` untuk seluruh angka.
- **Kebutuhan Komponen Tambahan Pasca-Gate 1:** Karena Keputusan 2 mengesahkan **unduhan publik v1** (CSV terproses, GeoJSON 2025, metadata), komponen **`DownloadControl`** (beserta pratinjau format, ukuran berkas, dan paket atribusi) naik prioritas dari *Should Have* menjadi **Must Have** pada seluruh halaman data dan metodologi.
- **Kendala Teknis yang Mempengaruhi Desain:**
  1. Geometri mentah 3 GeoJSON (`~5,07 MB` total) dioptimasi menjadi geometri tunggal terkuantisasi (`≤ 200 KB` Brotli/Gzip) untuk tampilan peta interaktif, sementara berkas GeoJSON terproses penuh (`~1,69 MB`/indikator) tetap menjadi berkas unduhan resmi dengan indikator ukuran berkas jelas pada tombol unduh.
  2. Peta berbasis **Leaflet (Canvas/SVG)** tanpa *tile basemap* eksternal memastikan kinerja mulus bahkan pada perangkat tanpa WebGL dan koneksi seluler 4G menengah.
  3. Target performa **LCP `≤ 2,5s`**, **INP `≤ 200ms`**, **CLS `≤ 0,10`**, dan aksesibilitas **WCAG 2.2 AA** menuntut *skeleton* bertinggi tetap, *lazy loading* grafik/peta, serta tabel pendamping aksesibel.

---

## 5. Daftar Usulan Penyesuaian & Pertanyaan Terbuka Wave 3D.2

### Usulan Penyempurnaan Desain (Tanpa Mengubah Keputusan Wave 3D.1)
1. **Penyediaan *Dot Plot* sebagai Opsi/Bentuk Utama Peringkat UHH:** Pada halaman Kesehatan (`/kesehatan`), karena rentang UHH 2025 sangat sempit (`74,16–75,86` tahun), disarankan memakai **Cleveland Dot Plot** (mengikuti konvensi tervalidasi Wave 3B `02_regional_ranking_2025.png`) alih-alih batang horizontal yang dipotong sumbunya, agar proporsi perbedaan terbaca akurat tanpa ilusi visual. *(Batang horizontal mulai dari `0` tetap digunakan pada Kemiskinan dan Pendidikan).*

### Pertanyaan Terbuka yang Tersisa (Belum Tersedia di Sumber Proyek)
1. **Kontak Resmi Pengelola:** Alamat surel atau saluran umpan balik publik belum ditetapkan — footer Wave 3D.2 menggunakan *placeholder* netral yang ditandai jelas untuk diisi sebelum *go-live*.
2. **Domain Produksi Final:** Nama domain kustom untuk Cloudflare Pages belum ditentukan (tidak memengaruhi desain tata letak).
3. **Format Paket Unduhan Metadata:** Apakah dokumentasi sumber/metadata pada tombol unduh disajikan sebagai berkas `metadata.json` terkurasi (bebas *path* lokal internal) plus `README_ATRIBUSI.txt` atau bundel ZIP tunggal? *(Direkomendasikan berkas terpisah + opsi teks sitasi siap salin; menunggu konfirmasi Wave 3D.3).*
4. **Ketersediaan Desain Visual Eksternal (Figma):** Lingkungan saat ini menghasilkan dokumentasi spesifikasi *wireframe* dan *high-fidelity* berbasis teks terstruktur, ASCII layout, token desain, dan diagram Mermaid (bukan berkas `.fig` interaktif hidup) — hal ini dicatat transparan sesuai Bagian 20.
