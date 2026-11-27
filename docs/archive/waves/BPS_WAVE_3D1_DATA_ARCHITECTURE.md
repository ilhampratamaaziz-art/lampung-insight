# Arsitektur dan Tata Kelola Data — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_DATA_ARCHITECTURE.md`  
**Fase:** Wave 3D.1 — Fase 8 (Data Architecture and Governance)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md`, `data/metadata.json`, `data/raw/geospatial/geospatial_source_manifest.json`

---

## 1. Prinsip Tata Kelola Data (*Non-Negotiable Data Governance Rules*)

Situs web **Lampung Insight** hanya mengonsumsi aset proyek yang telah divalidasi sebagai **sumber kebenaran tunggal (*Single Source of Truth*)**. Delapan aturan keras berikut wajib ditegakkan pada seluruh pipeline data dan antarmuka pengguna:

1. **Jangan pernah mengarang data yang hilang** (*Never invent missing data*).
2. **Jangan pernah mengganti nilai hilang dengan nol (`0`)** — nilai `null`/`NaN` harus diperlakukan sebagai kesalahan fatal pada gerbang validasi (*build failure*) atau ditampilkan eksplisit sebagai `"Data tidak tersedia"` apabila di masa depan suatu indikator tambahan memang memiliki sel kosong resmi dari BPS.
3. **Jangan pernah memodifikasi nilai sumber secara diam-diam** — nilai 2 desimal dari BPS dipertahankan utuh; perubahan format tampilan (mis. titik `.` ke koma `,`) hanya terjadi di lapisan presentasi.
4. **Pertahankan informasi sumber (`sumber`)** pada setiap observasi, kartu, grafik, peta, dan berkas turunan.
5. **Pertahankan satuan asli (`satuan`)** (`persen`, `tahun`) dan tampilkan satuan turunan perubahan (`poin persentase` untuk selisih kemiskinan) secara eksplisit.
6. **Pertahankan seri metodologi indikator** (Kemiskinan seri **Maret**, RLS **Metode Baru**, UHH **LF SP2020**) agar tidak tercampur dengan seri BPS lain.
7. **Tampilkan tahun referensi secara tegas** (`2021–2025` untuk data tabular; `2025` saja untuk data geospasial tervalidasi v1) dan **jangan pernah mengklaim data diperbarui secara *real-time***.
8. **Bedakan secara tegas batas pemetaan statistik dan batas administratif hukum** — setiap penyajian geometri wajib menyatakan bahwa BPS Wilkerstat 2025 Periode 1 adalah **batas pemetaan statistik**, bukan penetapan batas wilayah administratif hukum definitif.

---

## 2. Katalog Sumber Kebenaran (*Authoritative Source-of-Truth Contract*)

| No. | Berkas Sumber Kebenaran (Read-Only) | Peran pada Situs Web | Cakupan & Integritas Terkunci |
|---:|---|---|---|
| 1 | `data/processed/lampung_insight_dataset.csv` | Sumber utama seluruh grafik tren, perbandingan wilayah, dan tabel 225 observasi | `225` baris, `15` wil × `5` thn × `3` ind, `0` null; SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` |
| 2 | `data/processed/kemiskinan_validation.csv` | Sumber verifikasi silang (*cross-check*) pra-build indikator Kemiskinan | `75` baris (`var_id=36`) |
| 3 | `data/processed/rls_validation.csv` | Sumber verifikasi silang pra-build indikator RLS | `75` baris (`var_id=243`) |
| 4 | `data/processed/ahh_validation.csv` | Sumber verifikasi silang pra-build indikator UHH LF SP2020 | `75` baris (`var_id=241`) |
| 5 | `data/processed/geospatial/lampung_poverty_2025.geojson` | Rujukan tergabung Kemiskinan 2025 (15 fitur, 21 properti + metadata) | `15` MultiPolygon, `EPSG:4326`, tahun `2025` |
| 6 | `data/processed/geospatial/lampung_education_2025.geojson` | Rujukan tergabung Pendidikan/RLS 2025 (15 fitur, 21 properti + metadata) | `15` MultiPolygon, `EPSG:4326`, tahun `2025` |
| 7 | `data/processed/geospatial/lampung_health_2025.geojson` | Rujukan tergabung Kesehatan/UHH 2025 (15 fitur, 21 properti + metadata) | `15` MultiPolygon, `EPSG:4326`, tahun `2025` |
| 8 | `data/processed/geospatial/lampung_indicator_2025_joined.csv` | Sumber atribut spasial 2025 (`45` baris) untuk penggabungan klien & tabel pendamping peta | `45` baris, kode BPS (`1801`–`1872`) + kode Kemendagri PUM |
| 9 | `data/metadata.json` | Sumber metadata ekstraksi API BPS, definisi, domain, `var_id`, dan tanggal koleksi | SHA-256 `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637` |
| + | `data/analysis/*.csv` (`21` berkas EDA Wave 2A–2D) & `region_name_mapping.csv` & `geospatial_source_manifest.json` | Sumber statistik deskriptif, peringkat, pergerakan peringkat, kesenjangan, korelasi (*pooled*/tahunan/perubahan), uji sensitivitas, dan *provenance* geospasial | Diverifikasi silang terhadap `lampung_insight_dataset.csv` saat build |

---

## 3. Sepuluh Pilar Arsitektur & Tata Kelola Data

### 3.1 Strategi Ingesti Data (*Data Ingestion Strategy*)
- **Mode Ingesti:** *Build-Time Local/Repository Read-Only Ingestion*. Situs web **tidak** memanggil BPS Web API secara langsung dari browser pengguna maupun saat runtime.
- **Alur Ingesti:** Skrip kompilator data pada tahap *build* (Wave 4A) membaca langsung berkas CSV dan GeoJSON di `data/processed/`, `data/analysis/`, dan `data/metadata.json` secara baca-saja (*read-only*). Seluruh berkas mentah di `data/raw/` tetap tersimpan terpisah sebagai arsip bukti audit dan tidak diekspos sebagai bundel aplikasi web.

### 3.2 Strategi Transformasi Data (*Data Transformation Strategy*)
Transformasi saat *build* bersifat **struktural dan deterministik saja** (mengubah CSV/GeoJSON menjadi kontrak JSON/TopoJSON yang efisien bagi web) tanpa mengubah satu pun makna atau nilai statistik:
- **Pelestarian Presisi:** Nilai observasi disimpan sebagai angka numerik tervalidasi beserta representasi string 2 desimal aslinya (`nilai_presisi_asli`, mis. `"10.10"`) sehingga angka nol di belakang koma tidak pernah hilang.
- **Pelestarian Atribut Tata Kelola:** Setiap bundel JSON keluaran menyertakan blok `metadata` berisi `dataset_version`, `source_sha256`, `reference_years`, `unit`, `source_citation`, dan `methodology_note`.
- **Pemisahan Geometri Tunggal:** Dari `wilkerstat_kabupaten_2025_1_18_repaired.geojson`, kompilator menghasilkan satu berkas geometri web (`lampung-boundaries-2025.topojson`) dengan kunci `kode_wilayah` (4-digit BPS) dan memverifikasi bahwa jumlah fitur tepat `15`, tidak ada poligon hilang, serta urutan kode 100% identik dengan `lampung_indicator_2025_joined.csv`.
- **Pra-Komputasi Kelas Peta:** Interval 5 kelas *Fisher–Jenks* (`K1`–`K5`) dan nilai GVF dihitung saat build menggunakan algoritma deterministik yang identik dengan Wave 3C.3 dan disertakan dalam `map-2025.json`.

### 3.3 Strategi Pengiriman Data (*Data Delivery Strategy*)
Untuk mencegah pengunduhan data berlebihan, artefak hasil kompilasi dipecah per kebutuhan halaman (*route-aligned static JSON bundles*):

| Bundel Artefak Web (Tervalidasi saat Build) | Estimasi Ukuran (Gzip/Brotli) | Halaman Konsumen |
|---|---:|---|
| `manifest.json` (versi rilis, tanggal verifikasi, hash sumber, atribusi) | `~2 KB` | Semua halaman (Global) |
| `overview.json` (ringkasan 2025, ekstrem, tren ringkas 2021–2025) | `~6 KB` | Beranda |
| `indicators.json` (225 observasi, peringkat, pergerakan, perubahan, gap) | `~22 KB` | Kemiskinan, Pendidikan, Kesehatan, Analisis Data |
| `correlations.json` (matriks *pooled*/tahunan/perubahan, diagnostik, sensitivitas, tanda IQR) | `~10 KB` | Analisis Data |
| `map-2025-attributes.json` (45 atribut spasial 2025, kelas Fisher–Jenks, GVF, crosswalk) | `~8 KB` | Beranda, Indikator, Peta Interaktif |
| `lampung-boundaries-2025.topojson` (geometri 15 kabupaten/kota tunggal teroptimasi) | `≤ 200 KB` | Peta Interaktif & Peta Tertanam *(lazy loaded)* |
| `methodology.json` (definisi, validasi Wave 1–3C.3, kamus data, sitasi, manifest Wilkerstat) | `~12 KB` | Metodologi & Sumber Data |

### 3.4 Pemversian Dataset (*Dataset Versioning*)
Setiap rilis publikasi data diberi versi eksplisit berformat **Semantic Data Versioning (`MAJOR.MINOR.PATCH`)** + tag periode referensi, contoh rilis v1 awal: **`v1.0.0-bps2021_2025-geo2025_1`**:
- **MAJOR:** Penambahan indikator baru atau perubahan struktur skema data publik.
- **MINOR:** Penambahan tahun referensi BPS baru (mis. data tahun `2026`) atau penambahan integrasi geospasial tahun baru yang telah lolos validasi.
- **PATCH:** Revisi resmi angka BPS (*angka sementara → angka tetap*), perbaikan dokumentasi metodologi, atau perbaikan topologi geometri tanpa mengubah cakupan.
- Setiap versi dicatat bersama daftar hash **SHA-256** berkas sumber di `manifest.json` dan ditampilkan pada halaman `/metodologi`.

### 3.5 Atribusi Sumber (*Source Attribution*)
Memenuhi ketentuan penggunaan BPS (`https://www.bps.go.id/id/term-of-use`):
- **Atribusi Indikator:** *"Sumber: Badan Pusat Statistik (BPS) Provinsi Lampung — BPS Web API (`domain_id=1800`: Kemiskinan `var_id=36`, RLS `var_id=243`, UHH LF SP2020 `var_id=241`), periode referensi 2021–2025, diakses via `https://lampung.bps.go.id` dan `https://webapi.bps.go.id`."*
- **Atribusi Geometri:** *"Sumber geometri: Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1 (`wilkerstat:kabupaten_2025_1`), Badan Pusat Statistik Republik Indonesia (`https://sig.bps.go.id/peta-wilkerstat`, diakses 26 November 2026)."*
- **Penafian Wajib:** (1) *"Lampung Insight adalah platform eksplorasi data independen dan bukan publikasi resmi maupun mendapat dukungan kelembagaan dari BPS."* (2) *"Batas wilayah menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."*

### 3.6 Validasi Data Sebelum Publikasi (*Pre-Publication Validation Gates*)
Proses *build* situs web **WAJIB GAGAL (*fail-closed*)** jika salah satu dari 8 gerbang validasi berikut tidak lolos:
1. **Gate 1 — Hash Integrity:** SHA-256 berkas sumber cocok dengan manifes versi yang disetujui.
2. **Gate 2 — Row & Key Completeness:** Tepat `225` baris pada dataset utama (`15 × 5 × 3`), `0` nilai null/NaN, `0` duplikasi `(kabupaten_kota, tahun, indikator)`.
3. **Gate 3 — Cross-File Parity:** Nilai dataset utama cocok 100% dengan 3 CSV validasi individual (`kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv`) dan 45 baris `lampung_indicator_2025_joined.csv`.
4. **Gate 4 — Geospatial Parity:** Seluruh `15` fitur pada geometri web memiliki `kode_wilayah` yang cocok 1:1 dengan `region_name_mapping.csv` dan `3` GeoJSON indikator 2025 (nilai identik hingga 2 desimal).
5. **Gate 5 — Analytical Parity:** Angka rata-rata sederhana, ekstrem, dan korelasi pada JSON web cocok 100% (toleransi floating point `≤ 1e-6`) dengan CSV `data/analysis/`.
6. **Gate 6 — Unit & Methodology Presence:** Tidak ada indikator tanpa `satuan`, `sumber`, dan label seri metodologi.
7. **Gate 7 — No Unsupported Years:** Peta v1 hanya mengekspor tahun `2025` (tidak ada tahun `2021–2024` yang bocor ke bundel peta tanpa persetujuan).
8. **Gate 8 — Attribution & Disclaimer Presence:** Teks atribusi BPS dan penyangkalan batas statistik Wilkerstat terisi non-kosong pada `manifest.json` dan `map-2025-attributes.json`.

### 3.7 Penanganan Galat (*Error Handling*)
- **Tahap Build (Fail-Fast):** Setiap ketidaksesuaian skema, nilai hilang, atau ketidakcocokan hash menghentikan *deployment* dan mengeluarkan laporan diagnostik jelas sehingga data cacat tidak pernah mencapai publik.
- **Tahap Runtime Browser (Graceful Degradation):** Jika unduhan bundel JSON/TopoJSON terganggu jaringan pengguna, komponen yang terdampak menampilkan pesan galat Bahasa Indonesia yang jelas + tombol *"Coba Muat Ulang"* tanpa mematikan halaman lain; jika peta gagal dimuat, tabel 15 wilayah tetap tampil utuh. Tidak ada nilai hilang yang pernah diganti `0`.

### 3.8 Alur Pembaruan Data (*Update Workflow*)
Pembaruan data mengikuti siklus rilis tahunan BPS secara terkendali (tidak otomatis mempublikasikan tanpa tinjauan):
1. **Akuisisi & Arsip Mentah:** Tarik data resmi BPS baru ke `data/raw/` (arsip *immutable*, tidak menimpa rilis lama).
2. **Validasi Silang & Perbarui Dataset Utama:** Jalankan validasi konsistensi skema, satuan, dan seri metodologi (seperti Wave 1).
3. **Pembaruan Analitik & Geospasial:** Jalankan ulang skrip EDA (`data/analysis/`) serta evaluasi keselarasan kode & periode batas Wilkerstat (apabila ada pemekaran wilayah atau rilis Wilkerstat baru, atau jika BIG resmi tersedia).
4. **Pengujian Gerbang Pra-Publikasi:** Naikkan versi dataset (*SemVer*), perbarui manifes SHA-256, dan jalankan seluruh 8 gerbang validasi + uji otomatis.
5. **Persetujuan & Rilis:** Pemilik proyek meninjau *changelog* data sebelum memicu publikasi statis ke produksi.

### 3.9 Indikator Kesegaran Data (*Data Freshness Indicators*)
Setiap halaman wajib menampilkan penanda status data statis secara konsisten:
- **Header/Hero Badge:** `Data Resmi BPS · Referensi 2021–2025`
- **Halaman Peta:** `Peta Geospasial Tervalidasi: Tahun 2025 (BPS Wilkerstat 2025 Periode 1)`
- **Halaman Metodologi & Footer:** `Versi Dataset: v1.0.0 | Terakhir Diverifikasi: 26 November 2026 | Pembaruan: Periodik Tahunan (Bukan Real-Time)`

### 3.10 Silsilah Data (*End-to-End Data Lineage*)

```mermaid
flowchart TD
    BPS_API["BPS Web API (domain_id=1800)<br/>var_id: 36 (Kemiskinan), 243 (RLS), 241 (UHH LF SP2020)"]
    BPS_WILK["BPS SIG Peta Wilkerstat<br/>wilkerstat:kabupaten_2025_1 (EPSG:4326)"]

    RAW_TAB["data/raw/{kemiskinan,rls,ahh}/*.json<br/>(6 berkas mentah immutable)"]
    RAW_GEO["data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson<br/>+ manifest & relasi kode (immutable)"]

    PROC_TAB["data/processed/lampung_insight_dataset.csv (225 baris)<br/>+ 3 CSV validasi individual + data/metadata.json"]
    PROC_GEO["data/processed/geospatial/wilkerstat_..._repaired.geojson<br/>+ region_name_mapping.csv + 3 GeoJSON 2025 + joined CSV"]
    EDA_CSV["data/analysis/*.csv<br/>(21 berkas EDA Wave 2A-2D + 2 audit Wave 3C.3)"]

    GATE["Gerbang Validasi Pra-Publikasi (8 Gates)<br/>SHA-256 · Schema · Cross-Parity · Attribution Check"]
    WEB_JSON["Artefak Web Statis Berversi<br/>(overview/indicators/correlations/map-2025 JSON + TopoJSON)"]
    PAGES["7 Halaman Situs Web Lampung Insight<br/>(Beranda · 3 Indikator · Peta · Analisis · Metodologi)"]

    BPS_API --> RAW_TAB --> PROC_TAB
    BPS_WILK --> RAW_GEO --> PROC_GEO
    PROC_TAB --> EDA_CSV
    PROC_TAB --> PROC_GEO
    PROC_TAB --> GATE
    EDA_CSV --> GATE
    PROC_GEO --> GATE
    GATE -->|"Lolos 100%"| WEB_JSON --> PAGES
```
