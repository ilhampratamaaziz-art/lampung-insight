# Audit Proyek dan Tinjauan Konteks — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`  
**Fase:** Wave 3D.1 — Fase 1 (Project Audit and Context Review)  
**Tanggal Audit:** 26 November 2026  
**Ruang Lingkup:** Audit menyeluruh atas aset data tervalidasi, keluaran analitik, visualisasi, skema data, keterbatasan sumber, dependensi teknis aktual, dan struktur direktori proyek `C:\Users\LENOVO\Downloads\UIN2\lampung-insight` tanpa memodifikasi satu pun berkas eksisting.

---

## 1. Ringkasan Eksekutif Audit

Proyek **Lampung Insight** telah menyelesaikan fondasi riset, pengumpulan data resmi, validasi silang, analisis data eksploratif (*Exploratory Data Analysis* / EDA), visualisasi statis, akuisisi batas wilayah geospasial statistik, serta integrasi geospasial dan peta koroplet statis (Wave 1 hingga Wave 3C.3).

Hasil verifikasi langsung terhadap seluruh berkas proyek per 26 November 2026 menunjukkan:

- **Total berkas proyek aktif (di luar `.venv`):** `98` berkas terverifikasi (terdiri atas `24` laporan Markdown di direktori akar, `23` berkas CSV analitik dan audit di `data/analysis/`, `11` berkas data terproses tabular dan geospasial di `data/processed/`, `15` berkas sumber mentah dan tata kelola di `data/raw/`, `1` berkas metadata utama `data/metadata.json`, `20` berkas aset visualisasi dan README di `data/visualizations/`, `3` skrip otomasi di `scripts/`, serta `1` berkas `requirements.txt`).
- **Status integritas dataset utama (`data/processed/lampung_insight_dataset.csv`):** Utuh dan identik dengan baseline SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` (`225` observasi, `15` kabupaten/kota, `3` indikator, `5` tahun referensi `2021–2025`, `0` nilai hilang, `0` duplikasi).
- **Status integritas geometri mentah (`data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`):** Utuh dan identik dengan baseline SHA-256 `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` (`15` fitur MultiPolygon, `EPSG:4326`), didampingi salinan geometri yang telah diperbaiki topologinya (`wilkerstat_kabupaten_2025_1_18_repaired.geojson`, SHA-256 `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6`).
- **Status aplikasi web saat ini:** Belum ada kode aplikasi frontend, backend, basis data, berkas `package.json`, maupun infrastruktur *deployment* di dalam repositori. Proyek berada pada kondisi siap untuk perancangan produk dan arsitektur (Wave 3D.1) secara bersih.

---

## 2. Inventaris Aset Data Eksisting

### 2.1 Dataset Tabular Utama dan Validasi Individual

| Berkas | Lokasi Relatif | Ukuran (Byte) | Jumlah Baris | Fungsi & Peran | Baseline SHA-256 (Terverifikasi) |
|---|---|---:|---:|---|---|
| Dataset Utama | `data/processed/lampung_insight_dataset.csv` | `27.930` | `225` | Sumber kebenaran (*source of truth*) tabular lintas 3 indikator, 15 wilayah, 2021–2025 | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` |
| Validasi Kemiskinan | `data/processed/kemiskinan_validation.csv` | `7.565` | `75` | Salinan validasi per indikator Persentase Penduduk Miskin (2021–2025) | Terdaftar pada snapshot pre-flight Wave 3D.1 |
| Validasi RLS | `data/processed/rls_validation.csv` | `7.906` | `75` | Salinan validasi per indikator Rata-rata Lama Sekolah (2021–2025) | Terdaftar pada snapshot pre-flight Wave 3D.1 |
| Validasi UHH | `data/processed/ahh_validation.csv` | `10.146` | `75` | Salinan validasi per indikator UHH LF SP2020 (2021–2025) | Terdaftar pada snapshot pre-flight Wave 3D.1 |
| Metadata Proyek | `data/metadata.json` | `10.775` | JSON | Katalog metadata ekstraksi API BPS, domain, `var_id`, dan tanggal koleksi | `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` |

### 2.2 Berkas Mentah BPS (*Immutable Raw Tabular*)

Terdapat `6` berkas JSON mentah hasil panggilan BPS Web API (`domain_id=1800`) yang tersimpan utuh di `data/raw/`:

- `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` (`2.077` B) dan `kemiskinan_2024_2025_raw.json` (`1.728` B).
- `data/raw/rls/rls_2021_2023_raw.json` (`2.057` B) dan `rls_2024_2025_raw.json` (`1.708` B).
- `data/raw/ahh/ahh_2021_2023_raw.json` (`2.248` B) dan `ahh_2024_2025_raw.json` (`1.882` B).

### 2.3 Aset Geospasial Mentah dan Terproses (Wave 3C.2 & Wave 3C.3)

| Kategori | Berkas | Ukuran (Byte) | Ringkasan Isi |
|---|---|---:|---|
| Mentah (*Immutable*) | `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `2.007.605` | Batas statistik BPS Wilkerstat 2025 Periode 1 Provinsi Lampung (`15` fitur MultiPolygon, `EPSG:4326`) |
| Tata Kelola Sumber | `data/raw/geospatial/geospatial_source_manifest.json` | `5.183` | Manifes asal-usul (*provenance*), endpoint, SHA-256, dan status sumber BIG vs BPS |
| Relasi Kode | `data/raw/geospatial/bps_kode_relasi_regencies_18_2025_1.json` | `1.778` | Tabel relasi kode 4-digit BPS (`1801`–`1872`) dengan kode PUM Kemendagri 2025 |
| Relasi Periode | `data/raw/geospatial/bps_kode_relasi_period_mapping.json` | `1.213` | Pemetaan kode periode Wilkerstat (`2025_1`) |
| Ketentuan & Atribusi | `bps_term_of_use_id.txt`, `big_open_data_terms_id.txt`, `attribution.txt`, `source_urls.json`, `data_go_id_batas_kabkota_ar_2026_catalog_metadata.json` | `19.807` (total) | Bukti ketentuan penggunaan BPS/BIG, teks atribusi wajib, dan metadata katalog Satu Data Indonesia |
| Geometri Diperbaiki | `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `1.675.630` | Salinan tervalidasi RFC 7946 (`15` MultiPolygon, `101` poligon, `108` cincin / `7` lubang, `89.010` simpul, `0` *self-intersection*, luas geodesik `33.633,39 km²`) |
| Crosswalk Wilayah | `data/processed/geospatial/region_name_mapping.csv` | `2.998` | Pemetaan deterministik `15` wilayah via `kode_wilayah` (`1801`–`1813`, `1871`, `1872`), termasuk normalisasi `TULANGBAWANG` → `Tulang Bawang`, `BANDAR LAMPUNG` → `Bandar Lampung`, `METRO` → `Metro` |
| Audit Perbaikan | `data/processed/geospatial/geometry_repair_comparison.csv` | `1.391` | Bukti perubahan topologi sebelum vs sesudah perbaikan per kabupaten/kota |
| Gabungan Tabular 2025 | `data/processed/geospatial/lampung_indicator_2025_joined.csv` | `15.525` | `45` baris (`15` wilayah × `3` indikator tahun 2025) dengan kode BPS, kode Kemendagri PUM, satuan sumber & tampilan, serta atribusi geometri |
| GeoJSON Kemiskinan 2025 | `data/processed/geospatial/lampung_poverty_2025.geojson` | `1.691.072` | `15` fitur MultiPolygon + `21` properti indikator Kemiskinan 2025 + blok `metadata` |
| GeoJSON Pendidikan 2025 | `data/processed/geospatial/lampung_education_2025.geojson` | `1.691.182` | `15` fitur MultiPolygon + `21` properti indikator RLS 2025 + blok `metadata` |
| GeoJSON Kesehatan 2025 | `data/processed/geospatial/lampung_health_2025.geojson` | `1.691.924` | `15` fitur MultiPolygon + `21` properti indikator UHH LF SP2020 2025 + blok `metadata` |

> **Temuan Arsitektur Penting dari Audit Geospasial:** Setiap berkas GeoJSON indikator 2025 berukuran `~1,69 MB` tanpa kompresi (`~5,07 MB` jika ketiganya dimuat terpisah) karena mengulang seluruh `89.010` simpul geometri yang identik. Pada fase perancangan arsitektur teknis (Fase 7) dan performa (Fase 9), pemisahan geometri tunggal (atau versi teroptimasi/TopoJSON untuk tampilan web sambil mempertahankan GeoJSON penuh untuk unduhan) menjadi keputusan krusial.

---

## 3. Inventaris Keluaran Analitik Eksisting (`data/analysis/`)

Sebanyak `23` berkas CSV analitik dan audit telah terverifikasi pada direktori `data/analysis/`:

| Kelompok Wave | Berkas CSV | Baris | Ringkasan Cakupan |
|---|---|---:|---|
| **Wave 2A — Profiling** | `dataset_profile.csv` (`1`), `indicator_summary.csv` (`3`), `annual_summary.csv` (`15`), `regional_summary.csv` (`45`), `outlier_check.csv` (`225`) | `289` | Profil kelengkapan 225 observasi, statistik deskriptif per indikator/tahun/wilayah, deteksi IQR (`12` observasi bertanda) |
| **Wave 2B — Tren** | `poverty_trend.csv` (`5`), `education_trend.csv` (`5`), `health_trend.csv` (`5`), `regional_indicator_changes.csv` (`45`), `indicator_extremes.csv` (`15`), `outlier_review.csv` (`12`) | `87` | Tren rata-rata sederhana tahunan 2021–2025, perubahan YoY, perubahan absolut & relatif per wilayah, ekstrem tahunan, verifikasi 12 observasi IQR (seluruhnya valid / bukan kesalahan data) |
| **Wave 2C — Perbandingan Wilayah** | `regional_ranking.csv` (`225`), `ranking_movement.csv` (`45`), `regional_growth.csv` (`45`), `regional_gap.csv` (`15`), `regional_classification.csv` (`45`) | `375` | Peringkat tahunan seluruh 15 wilayah, pergerakan peringkat 2021→2025, pertumbuhan, kesenjangan (*max–min gap*), dan klasifikasi arah perubahan |
| **Wave 2D — Korelasi** | `pooled_correlation.csv` (`3`), `annual_correlation.csv` (`15`), `change_correlation.csv` (`3`), `correlation_diagnostics.csv` (`3`), `correlation_sensitivity.csv` (`3`) | `27` | Korelasi Pearson & Spearman (*pooled* `n=75`, tahunan `n=15`, perubahan 2021–2025 `n=15`), diagnostik *leave-one-out*, dan uji sensitivitas tanpa observasi bertanda IQR |
| **Wave 3C.3 — Audit Spasial** | `wave3c3_input_structure_audit.csv` (`22`), `wave3c3_indicator_2025_audit.csv` (`45`) | `67` | Verifikasi struktur input dan pencocokan 100% nilai 2025 terhadap 3 CSV validasi individual |

### Ringkasan Angka Kunci Terverifikasi (Dasar Kebenaran Seluruh Blueprint)

Seluruh angka berikut diverifikasi langsung dari `data/processed/lampung_insight_dataset.csv` dan berkas `data/analysis/` (Wave 2A–2E):

1. **Persentase Penduduk Miskin (`persen`, seri Maret):**
   - Rata-rata sederhana 15 kabupaten/kota: `12,147333%` (2021) → `9,546000%` (2025), perubahan **`−2,601333` poin persentase**.
   - Rentang 2025: terendah **Mesuji (`5,92%`)**, tertinggi **Lampung Utara (`15,78%`)**; kesenjangan (*gap*) menyempit dari `12,09` pp (2021) menjadi `9,86` pp (2025).
   - Seluruh 15 wilayah mengalami penurunan kemiskinan: penurunan terbesar **Pesawaran (`−4,18` pp)**, terkecil **Tulang Bawang Barat (`−1,60` pp)**.
2. **Rata-rata Lama Sekolah / RLS (`tahun`, Metode Baru):**
   - Rata-rata sederhana 15 kabupaten/kota: `8,183333` tahun (2021) → `8,543333` tahun (2025), perubahan **`+0,360000` tahun**.
   - Rentang 2025: terendah **Mesuji (`7,30` tahun)**, tertinggi **Metro (`11,19` tahun)** diikuti **Bandar Lampung (`11,11` tahun)**; kesenjangan 2025 tetap `3,89` tahun (sempat `3,80` tahun pada 2024).
   - Seluruh 15 wilayah mengalami kenaikan: kenaikan terbesar **Lampung Timur (`+0,69` tahun)**, terkecil **Bandar Lampung (`+0,16` tahun)**.
   - Catatan sensitivitas: `10` observasi RLS dari Bandar Lampung dan Metro (2021–2025) bertanda IQR tinggi secara struktural (perkotaan), seluruhnya valid dan terkonfirmasi cocok dengan data mentah BPS.
3. **Umur Harapan Hidup Saat Lahir / UHH — LF SP2020 (`tahun`):**
   - Rata-rata sederhana 15 kabupaten/kota: `73,718667` tahun (2021) → `74,617333` tahun (2025), perubahan **`+0,898667` tahun** (`+0,898666` pada selisih nilai terbulat 6 desimal di laporan EDA).
   - Rentang 2025: terendah **Mesuji (`74,16` tahun)**, tertinggi **Metro (`75,86` tahun)**; kesenjangan melebar konsisten setiap tahun dari `1,33` tahun (2021) menjadi `1,70` tahun (2025).
   - Seluruh 15 wilayah mengalami kenaikan: kenaikan terbesar **Metro (`+1,13` tahun)**, terkecil **Pesisir Barat (`+0,75` tahun)**.
   - Catatan sensitivitas: `2` observasi UHH dari Metro (2024–2025) bertanda IQR tinggi, valid dan terkonfirmasi.
4. **Hubungan Antarindikator (Deskriptif, BUKAN Kausal):**
   - **Kemiskinan vs UHH:** *pooled* (`n=75`) Pearson `r = −0,4361` (`p = 0,00009`), Spearman `ρ = −0,4136`; uji sensitivitas (`n=73`) `r = −0,3855`; korelasi perubahan 2021–2025 (`n=15`) `r = +0,1881` (`p = 0,502`).
   - **RLS vs UHH:** *pooled* (`n=75`) Pearson `r = +0,6765` (`p < 0,0001`), Spearman `ρ = +0,5405`; uji sensitivitas (`n=65`) melemah menjadi `r = +0,3306` (`ρ = +0,3418`); korelasi perubahan 2021–2025 (`n=15`) `r = −0,2755` (`p = 0,320`).
   - **Kemiskinan vs RLS:** *pooled* (`n=75`) Pearson `r = −0,2223` (`p = 0,055`) vs Spearman `ρ = +0,0309` (`p = 0,792`); pada uji sensitivitas (`n=65`, tanpa 10 observasi perkotaan bertanda IQR), arah Pearson **berbalik tanda** menjadi `+0,4273` (`ρ = +0,3800`). Temuan ini membuktikan bahwa penyajian tanpa panel sensitivitas dan catatan metodologis akan menyesatkan pengguna.

---

## 4. Inventaris Visualisasi Eksisting

### 4.1 Visualisasi Statis (Wave 3B — `data/visualizations/static/`)

Sebanyak `6` grafik dalam format ganda **PNG (300 DPI)** dan **SVG vektor** (`12` berkas gambar + `README.md`):

1. `01_overview_trends` (`png`/`svg`) — Tren rata-rata sederhana tahunan 2021–2025 untuk ketiga indikator (3 panel).
2. `02_regional_ranking_2025` (`png`/`svg`) — Peringkat 15 kabupaten/kota tahun 2025 pada ketiga indikator.
3. `03_regional_change_2021_2025` (`png`/`svg`) — Perubahan absolut 2021–2025 per wilayah pada ketiga indikator.
4. `04_regional_gap` (`png`/`svg`) — Perkembangan kesenjangan (*max–min gap*) tahunan 2021–2025.
5. `05_indicator_relationships` (`png`/`svg`) — Diagram pencar (*scatter plot*) hubungan tiga pasangan indikator (`n=75` *pooled*, dengan pembeda observasi bertanda IQR).
6. `06_correlation_sensitivity` (`png`/`svg`) — Perbandingan korelasi penuh vs uji sensitivitas (`n=75` vs `n=65`/`n=73`) untuk Pearson dan Spearman.

### 4.2 Visualisasi Geospasial Statis (Wave 3C.3 — `data/visualizations/geographic/`)

Sebanyak `3` peta koroplet tahun referensi **2025** dalam format **PNG (`2550 × 2180` px, 300 DPI)** dan **SVG vektor (`~3,09 MB`/berkas)** (`6` berkas peta + `README.md`):

1. `poverty_choropleth_2025` (`png`/`svg`) — Persentase Penduduk Miskin 2025 (Fisher–Jenks 5 kelas, `GVF = 0,9815`, palet *sequential* biru `#2875B8`).
2. `education_choropleth_2025` (`png`/`svg`) — Rata-rata Lama Sekolah 2025 (Fisher–Jenks 5 kelas, `GVF = 0,9932`, palet *sequential* hijau `#16865A`).
3. `health_choropleth_2025` (`png`/`svg`) — Umur Harapan Hidup LF SP2020 2025 (Fisher–Jenks 5 kelas, `GVF = 0,9753`, palet *sequential* amber/oker `#D99A35`).

Seluruh visualisasi Wave 3B dan Wave 3C.3 telah mengikuti identitas warna Wave 3A (`#102B46`, `#2875B8`, `#16865A`, `#D99A35`, `#F4F7FA`, `#263746`) dan menggunakan *fallback* tipografi `Segoe UI` karena font `Inter` dan `Plus Jakarta Sans` tidak terpasang secara lokal di OS host Windows. Pada implementasi situs web kelak, kedua font utama dapat dimuat secara mandiri (*self-hosted web fonts*) dengan tetap mempertahankan `Segoe UI` sebagai *fallback*.

---

## 5. Skema Data Terverifikasi

### 5.1 Skema Dataset Tabular Utama (`lampung_insight_dataset.csv`)

Format: CSV UTF-8 dengan BOM, `225` baris, kunci komposit unik `(kabupaten_kota, tahun, indikator)`.

| Kolom | Tipe Data | Domain / Contoh Nilai | Aturan Integritas |
|---|---|---|---|
| `kabupaten_kota` | `string` | 15 nama kanonik (`Bandar Lampung`, `Lampung Barat`, ..., `Way Kanan`) | Wajib cocok 100% dengan `region_name_mapping.csv` |
| `tahun` | `integer` | `2021`, `2022`, `2023`, `2024`, `2025` | 5 tahun lengkap per wilayah & indikator |
| `indikator` | `string` | 3 nama indikator resmi BPS (lihat Bagian 6) | Enumerasi tertutup (3 nilai) |
| `nilai` | `float` (2 desimal) | Mis. `15.78`, `11.19`, `75.86` | Non-null, wajib mempertahankan presisi 2 desimal asli |
| `satuan` | `string` | `persen`, `tahun` | Wajib konsisten per indikator |
| `sumber` | `string` | String sumber BPS Web API + `domain_id=1800` + `var_id` | Non-kosong pada seluruh baris |

### 5.2 Skema Dataset Gabungan Geospasial 2025

- **`lampung_indicator_2025_joined.csv` (`45` baris, `13` kolom):** `kode_wilayah`, `kode_kemendagri_pum`, `kabupaten_kota`, `nama_wilayah_asli`, `kategori_wilayah`, `tahun`, `indikator`, `nilai`, `satuan`, `satuan_tampilan`, `sumber`, `sumber_geometri`, `periode_geometri`.
- **GeoJSON Indikator 2025 (`lampung_poverty_2025.geojson`, `lampung_education_2025.geojson`, `lampung_health_2025.geojson`):** Masing-masing berformat `FeatureCollection` `EPSG:4326` berisi `15` fitur `MultiPolygon`, objek `metadata` tingkat akar (`14` kunci tata kelola), serta `21` properti per fitur: `kdprov`, `kdkab`, `nmprov`, `nmkab`, `kode_wilayah`, `kode_kemendagri_pum`, `kabupaten_kota`, `nama_wilayah_asli`, `nama_wilayah_administratif`, `kategori_wilayah`, `tahun`, `indikator`, `nilai`, `nilai_presisi_asli`, `satuan`, `satuan_tampilan`, `sumber`, `sumber_indikator`, `sumber_geometri`, `periode_geometri`, `catatan_metodologi_batas`.

---

## 6. Definisi Indikator Resmi BPS

| Nama Indikator di Dataset | Domain & Variabel BPS | Satuan Sumber / Tampilan | Seri & Metodologi Resmi | Interpretasi Arah Nilai |
|---|---|---|---|---|
| **Persentase Penduduk Miskin** | `domain_id=1800`, `var_id=36` | `persen` / `%` | Seri **Maret** (Susenas), persentase penduduk dengan pengeluaran per kapita per bulan di bawah Garis Kemiskinan | Nilai lebih rendah menunjukkan proporsi penduduk miskin lebih kecil (bukan skor kesejahteraan tunggal) |
| **Rata-rata Lama Sekolah (Metode Baru)** | `domain_id=1800`, `var_id=243` | `tahun` / `Tahun` | Metode Baru IPM (penduduk usia 25 tahun ke atas), rata-rata jumlah tahun pendidikan formal yang telah ditempuh | Nilai lebih tinggi menunjukkan rata-rata lama pendidikan formal lebih panjang |
| **Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)** | `domain_id=1800`, `var_id=241` | `tahun` / `Tahun` | Seri **Long Form SP2020 (LF SP2020)**, perkiraan rata-rata lama hidup bayi yang baru lahir pada kondisi mortalitas periode terkait | Nilai lebih tinggi menunjukkan harapan hidup saat lahir lebih panjang; tidak sebanding langsung dengan seri pra-LF SP2020 |

---

## 7. Keterbatasan Sumber dan Metodologi (Wajib Tercermin di Produk)

1. **Keterbatasan Batas Geospasial (BIG vs BPS Wilkerstat):** Sumber utama BIG (`BATAS_KABKOTA_AR_2026` di `geoservices.big.go.id`) tidak dapat dijangkau (*blocked/timeout*) pada Wave 3C.1-R, 3C.1-S, dan 3C.2. Batas wilayah yang digunakan adalah **BPS Wilkerstat 2025 Periode 1** (`wilkerstat:kabupaten_2025_1`), yaitu **batas pemetaan statistik** (memiliki relasi 1:1 dengan kode Kemendagri 2025) dan **bukan penetapan batas wilayah administratif hukum definitif**. Pernyataan penyangkalan (*disclaimer*) ini wajib tampil pada setiap peta.
2. **Cakupan Tahun Integrasi Geospasial:** Integrasi geospasial tervalidasi saat ini hanya mencakup **tahun 2025** (`45` kombinasi wilayah–indikator). Penggabungan geospasial untuk tahun `2021–2024` **belum dilaksanakan**; situs web tidak boleh mengklaim atau menampilkan peta koroplet 2021–2024 sebelum proses integrasi dan validasi historis disetujui dan dijalankan pada gelombang terpisah.
3. **Rata-rata Sederhana vs Agregat Provinsi Tertimbang Populasi:** Nilai rata-rata tahunan pada keluaran EDA adalah **rata-rata sederhana tidak tertimbang** dari `15` kabupaten/kota (`mean(15 wilayah)`), **bukan** angka agregat resmi Provinsi Lampung yang tertimbang jumlah penduduk. Setiap kartu ringkasan atau grafik rata-rata wajib melabeli secara eksplisit sebagai *"Rata-rata sederhana 15 kabupaten/kota"*.
4. **Keterbatasan Korelasi Panel dan Non-Kausalitas:** Korelasi *pooled* (`n=75`) menggabungkan pengamatan berulang dari 15 wilayah yang sama selama 5 tahun (tidak saling independen secara statistik), sedangkan korelasi tahunan dan perubahan hanya memiliki `n=15`. Seluruh korelasi bersifat **deskriptif**, bukan bukti sebab-akibat (*causation*).
5. **Tidak Ada Indeks Kesejahteraan Komposit:** Dataset tidak menyediakan bobot agregasi maupun indeks pembangunan komposit; platform tidak boleh menciptakan skor gabungan (*composite score*) antarindikator.
6. **Ketentuan Penggunaan BPS (`https://www.bps.go.id/id/term-of-use`):** Publikasi ulang wajib mencantumkan atribusi sumber (judul, tautan langsung, tanggal akses) dan dilarang keras menyiratkan dukungan resmi (*endorsement*) dari BPS.
7. **Sifat Data Statis Terjadwal (Bukan *Real-Time*):** Data BPS dipublikasikan secara periodik tahunan (periode tervalidasi saat ini `2021–2025`). Situs web tidak boleh menampilkan indikator atau klaim pembaruan *real-time*.

---

## 8. Dependensi Teknis dan Lingkungan Aktual Terverifikasi

Audit langsung terhadap lingkungan kerja `C:\Users\LENOVO\Downloads\UIN2\lampung-insight` menghasilkan temuan faktual berikut (tanpa asumsi):

| Komponen Lingkungan | Status Verifikasi Aktual | Versi / Detail Terverifikasi | Catatan Kesiapan |
|---|---|---|---|
| `requirements.txt` | Ada (`17` byte) | `pandas`, `numpy` | Hanya mencakup dependensi olah data tabular Python |
| Python `.venv` | Ada (di proyek) | Python `3.12.10`; paket terpasang: `pandas 3.1.1`, `numpy 2.5.5`, `python-dateutil 4.0.0`, `tzdata 2026.6`, `pip 25.0.1` | Tidak ada pustaka GIS berat (`geopandas`/`shapely`) ataupun *web backend* (`fastapi`/`django`) yang terpasang |
| Node.js (Host OS) | Terpasang di sistem Windows | `v26.13.0` (`C:\Program Files\nodejs\node.EXE`) | Tersedia untuk pengembangan frontend kelak (belum digunakan di proyek) |
| npm (Host OS) | Terpasang di sistem Windows | `11.20.0` (`npm.cmd`) | **Catatan penting:** `npm.ps1` diblokir oleh PowerShell `ExecutionPolicy` pada host Windows; eksekusi pada Wave 4 kelak perlu menggunakan `npm.cmd` atau penyesuaian kebijakan lokal |
| Git (Host OS) | Terpasang di sistem Windows | `git version 2.56.1.windows.1` | Tersedia untuk kontrol versi |
| `package.json` / Kode Web / DB | **Tidak ada** | `0` berkas aplikasi, `0` konfigurasi web, `config/` dan `tests/` masih kosong | Sesuai ruang lingkup pra-implementasi |

---

## 9. Struktur Proyek Aktual (`98` Berkas di Luar `.venv`)

```text
lampung-insight/
├── BPS_*.md (24 laporan validasi, EDA, visualisasi, geospasial Wave 1 – Wave 3C.3)
├── requirements.txt (pandas, numpy)
├── config/ (kosong)
├── tests/ (kosong)
├── scripts/
│   ├── generate_wave3b_visualizations.ps1
│   ├── generate_wave3c3_choropleths.py
│   └── render_wave3c3_png.ps1
└── data/
    ├── metadata.json
    ├── analysis/ (23 berkas CSV: 21 keluaran EDA Wave 2A–2D + 2 audit Wave 3C.3)
    ├── processed/
    │   ├── lampung_insight_dataset.csv (225 baris — Source of Truth)
    │   ├── kemiskinan_validation.csv (75 baris)
    │   ├── rls_validation.csv (75 baris)
    │   ├── ahh_validation.csv (75 baris)
    │   └── geospatial/
    │       ├── wilkerstat_kabupaten_2025_1_18_repaired.geojson
    │       ├── region_name_mapping.csv
    │       ├── geometry_repair_comparison.csv
    │       ├── lampung_indicator_2025_joined.csv
    │       ├── lampung_poverty_2025.geojson
    │       ├── lampung_education_2025.geojson
    │       └── lampung_health_2025.geojson
    ├── raw/
    │   ├── ahh/ (2 JSON mentah)
    │   ├── kemiskinan/ (2 JSON mentah)
    │   ├── rls/ (2 JSON mentah)
    │   └── geospatial/ (9 berkas: wilkerstat mentah, manifes, relasi kode, ketentuan BPS/BIG, atribusi)
    └── visualizations/
        ├── static/ (6 PNG + 6 SVG + README.md = 13 berkas)
        └── geographic/ (3 PNG + 3 SVG + README.md = 7 berkas)
```

---

## 10. Kesimpulan Audit untuk Perancangan Wave 3D.1

Fondasi data, analitik, dan geospasial Lampung Insight telah **matang, konsisten, dan terdokumentasi dengan sangat baik**. Seluruh perencanaan produk, UX, desain visual, arsitektur teknis, tata kelola data, NFR, peta jalan, dan mitigasi risiko pada dokumen-dokumen Wave 3D.1 berikutnya akan berpijak secara ketat pada `98` berkas terverifikasi ini, tanpa menjanjikan data atau fitur yang tidak didukung oleh aset aktual.
