# Kontrak Data dan Integrasi Data — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_DATA_CONTRACT.md`  
**Fase:** Wave 3D.3 — Fase 3 (Data Contract and Data Integration)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_DATA_ARCHITECTURE.md`, `BPS_WAVE_3D3_FOUNDATION_AUDIT.md`, `data/processed/lampung_insight_dataset.csv`, `data/metadata.json`

---

## 1. Sumber Kebenaran dan Batas Konsumsi Data

Aplikasi web **Lampung Insight** hanya diizinkan mengonsumsi berkas terproses dan tervalidasi dari `data/processed/`, `data/analysis/`, dan `data/metadata.json` melalui proses kompilasi *build-time* baca-saja (*read-only*).

- **Arsip Mentah (`data/raw/`):** Dipertahankan utuh sebagai bukti *provenance* dan audit; **tidak pernah** dibaca oleh kode frontend maupun disalin ke folder `public/`.
- **Dataset Utama (`data/processed/lampung_insight_dataset.csv`):** `225` observasi, `15` kabupaten/kota, `3` indikator, `5` tahun (`2021–2025`), UTF-8 BOM, baseline SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.

---

## 2. Kontrak Skema Dataset Utama (`lampung_insight_dataset.csv`)

| Kolom | Tipe Sumber & TS | Wajib (*Required*) | Boleh Null (*Nullable*) | Aturan Validasi Formal |
|---|---|---|---|---|
| `kabupaten_kota` | `string` (`RegionName`) | Ya | **Tidak** | Wajib termasuk dalam enumerasi tertutup `15` nama kanonik (Bagian 3.2) |
| `tahun` | `integer` (`2021\|2022\|2023\|2024\|2025`) | Ya | **Tidak** | Integer eksak `2021 ≤ tahun ≤ 2025`; tepat `5` tahun per kombinasi wilayah–indikator |
| `indikator` | `string` (`IndicatorName`) | Ya | **Tidak** | Wajib termasuk dalam enumerasi tertutup `3` nama indikator resmi BPS (Bagian 3.1) |
| `nilai` | `number` + `nilai_presisi_asli: string` | Ya | **Tidak** *(di v1)* | Numerik terhingga (`Number.isFinite`), rentang logis tervalidasi (`Kemiskinan: 0..100`, `RLS: 0..25`, `UHH: 40..100`), presisi **2 desimal asli** wajib dipertahankan (mis. `"10.10"`) |
| `satuan` | `string` (`'persen' \| 'tahun'`) | Ya | **Tidak** | Harus cocok 1:1 dengan indikator (`Kemiskinan → 'persen'`; `RLS → 'tahun'`; `UHH → 'tahun'`) |
| `sumber` | `string` | Ya | **Tidak** | String non-kosong (`trim().length > 0`) yang memuat rujukan `domain` `1800` dan `var_id` (`36`, `243`, atau `241`) |

### Kunci Unik & Deteksi Duplikasi
- **Kunci Komposit Unik:** `(kabupaten_kota, tahun, indikator)`.
- **Kelengkapan Matriks Kartesian:** `count(distinct kabupaten_kota) = 15`, `count(distinct tahun) = 5`, `count(distinct indikator) = 3`, total baris = `15 × 5 × 3 = 225`, `duplicate_combinations = 0`, `missing_combinations = 0`.

---

## 3. Enumerasi Tertutup (*Allowed Domains*)

### 3.1 Indikator, Satuan, dan Metodologi yang Diizinkan
| Slug Internal | Nama Kanonik Dataset (`indikator`) | `satuan` Sumber | Satuan Tampilan | Satuan Perubahan | Seri / Metodologi Terkunci | `var_id` BPS |
|---|---|---|---|---|---|---:|
| `kemiskinan` | `Persentase Penduduk Miskin` | `persen` | `%` | `poin persentase (pp)` | **Seri Maret** (dilarang campur September) | `36` |
| `pendidikan` | `Rata-rata Lama Sekolah (Metode Baru)` | `tahun` | `Tahun` | `Tahun` | **Metode Baru IPM** (usia 25+, ≠ HLS) | `243` |
| `kesehatan` | `Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)` | `tahun` | `Tahun` | `Tahun` | **LF SP2020** (dilarang campur SP2010) | `241` |

### 3.2 Wilayah yang Diizinkan (`15` Kabupaten/Kota — Crosswalk `region_name_mapping.csv`)
Validasi menerima tepat `15` wilayah berikut beserta kode 4-digit BPS (`kode_wilayah`) dan kode PUM Kemendagri:
`1801` (`18.04`, Lampung Barat), `1802` (`18.06`, Tanggamus), `1803` (`18.01`, Lampung Selatan), `1804` (`18.07`, Lampung Timur), `1805` (`18.02`, Lampung Tengah), `1806` (`18.03`, Lampung Utara), `1807` (`18.08`, Way Kanan), `1808` (`18.05`, Tulang Bawang), `1809` (`18.09`, Pesawaran), `1810` (`18.10`, Pringsewu), `1811` (`18.11`, Mesuji), `1812` (`18.12`, Tulang Bawang Barat), `1813` (`18.13`, Pesisir Barat), `1871` (`18.71`, Bandar Lampung — Kota), `1872` (`18.72`, Metro — Kota).

*(Catatan teknis: pada `lampung_indicator_2025_joined.csv` baris Pringsewu, `kode_kemendagri_pum` tersimpan sebagai `"18.1"` akibat konversi numerik CSV; kontrak kompilator wajib menormalisasi tampilan string kode PUM menjadi `"18.10"` berdasarkan `region_name_mapping.csv` / `bps_kode_relasi_regencies_18_2025_1.json` tanpa mengubah angka indikator, dan melaporkannya pada log validasi).*

---

## 4. Kontrak Keluaran Analitik Wave 2 & Aset Geospasial 2025

1. **Keluaran EDA (`data/analysis/*.csv`):** Aplikasi web mengonsumsi langsung hasil tervalidasi (`annual_summary.csv`, `poverty_trend.csv`, `education_trend.csv`, `health_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `pooled_correlation.csv`, `annual_correlation.csv`, `change_correlation.csv`, `correlation_diagnostics.csv`, `correlation_sensitivity.csv`, `outlier_check.csv`) **tanpa menghitung ulang atau mengubah angka korelasi/ranking tervalidasi** di browser.
   - Catatan tipe: `peringkat_2021` dan `peringkat_2025` pada `ranking_movement.csv` dan `peringkat` pada `regional_ranking.csv` berformat desimal (*float*, mis. `"4.000"` atau `"6.500"` bila ada nilai seri *average rank*); parser wajib mem-parse sebagai `number` (bukan `parseInt` langsung yang berisiko gagal atau menghilangkan pecahan `.5` bila terjadi seri di tahun lain).
2. **Aset Geospasial 2025 (`lampung_indicator_2025_joined.csv` & 3 GeoJSON 2025):**
   - Tahun referensi terkunci ketat pada **`tahun === 2025`** (`45` baris = `15` wilayah × `3` indikator).
   - Setiap fitur GeoJSON wajib bertipe `MultiPolygon`, CRS `EPSG:4326`, dan memiliki `kode_wilayah` cocok 1:1 dengan 15 wilayah kanonik.

---

## 5. Tata Kelola Data Ketat & Penanganan Nilai Hilang

### Tujuh Larangan Mutlak (*Non-Negotiable Prohibitions*)
Pipeline validasi maupun kode frontend **TIDAK PERNAH BOLEH**:
1. Mengganti nilai hilang (`null`/`NaN`/string kosong) dengan angka nol (`0`).
2. Mengganti nilai hilang dengan rata-rata (*mean imputation*).
3. Mengestimasi atau menginterpolasi observasi yang hilang.
4. Mengarang nilai statistik atau tahun referensi yang tidak ada di dataset.
5. Memodifikasi nilai asli sumber secara diam-diam.
6. Menggabungkan metodologi yang tidak kompatibel (mis. UHH `LF SP2020` dengan `SP2010`).
7. Mencampur data kemiskinan seri `Maret` dengan seri `September`.

### Penanganan Nilai Hilang (*Missing-Value Handling*)
- **Untuk Rilis v1 (`2021–2025`, `225` observasi lengkap):** Kehadiran 1 saja nilai `null`, `""`, `NaN`, atau kombinasi wilayah–tahun–indikator yang hilang dianggap **pelanggaran kontrak fatal** dan menggagalkan build (`exit code 1`).
- **Untuk Ekspansi Masa Depan (Jika BPS resmi merilis sel kosong pada indikator baru):** Tipe TypeScript memisahkan `ObservationValue = number | null`; grafik wajib menampilkan celah terputus (*gap*, `connectNulls: false`) dan tabel menampilkan `"Tidak tersedia"` (`—`), bukan `0`.

---

## 6. Pemversian Dataset & Gerbang Validasi Pra-Build (*Fail-Closed Build Gates*)

### Skema Pemversian
Format: **`v<MAJOR>.<MINOR>.<PATCH>-bps<TAHUN_AWAL>_<TAHUN_AKHIR>-geo<PERIODE_WILKERSTAT>`**  
Versi rilis awal v1: **`v1.0.0-bps2021_2025-geo2025_1`**, direkam bersama hash SHA-256 seluruh berkas sumber pada `lib/data/generated/manifest.json` dan `public/data/metadata-public.json`.

### 8 Gerbang Validasi Pra-Build (`web/scripts/validate-data.ts`)
Jika **satu saja** gerbang berikut gagal, proses *build* wajib berhenti dengan `process.exit(1)` dan mencetak laporan diagnostik per baris/kolom:

| Gate | Pemeriksaan | Kondisi Gagal (*Fail-Closed*) |
|---|---|---|
| **G1 — Integritas SHA-256** | Mencocokkan hash berkas sumber utama terhadap daftar baseline terverifikasi | Hash tidak cocok atau berkas sumber hilang |
| **G2 — Skema & Kelengkapan 225** | Memeriksa 6 kolom wajib, tepat `225` baris, `0` null, `0` duplikasi `(kabupaten_kota, tahun, indikator)` | Jumlah baris `≠ 225`, ada null/NaN, atau duplikat |
| **G3 — Domain & Presisi** | Memeriksa enumerasi 15 wilayah, 3 indikator, 5 tahun (`2021–2025`), satuan baku, rentang logis, dan pola 2 desimal asli | Nilai di luar domain/rentang atau `sumber` kosong |
| **G4 — Paritas Silang CSV Validasi** | Mencocokkan 100% nilai dataset utama terhadap `kemiskinan_validation.csv`, `rls_validation.csv`, dan `ahh_validation.csv` | Selisih `> 0` pada satu pun dari `225` observasi |
| **G5 — Paritas Analitik Wave 2** | Memverifikasi konsistensi `annual_summary.csv`, `regional_ranking.csv`, `regional_indicator_changes.csv`, dan `pooled_correlation.csv` | Ketidaksesuaian nilai/jumlah baris analitik |
| **G6 — Paritas Geospasial 2025** | Memverifikasi `15` fitur MultiPolygon pada 3 GeoJSON 2025 & `45` baris `lampung_indicator_2025_joined.csv` cocok 100% dengan nilai 2025 utama | Kode wilayah tidak cocok 1:1 atau nilai 2025 berbeda |
| **G7 — Kunci Tahun Peta 2025** | Memastikan bundel peta v1 hanya mengekspor `tahun === 2025` | Terdapat tahun `2021–2024` pada bundel peta v1 |
| **G8 — Kepatuhan Publik & Atribusi** | Memastikan teks atribusi BPS + penyangkalan Wilkerstat non-kosong dan `0` berkas `data/raw/` atau rahasia masuk ke `public/` | Atribusi kosong atau terdeteksi berkas internal di `public/` |
