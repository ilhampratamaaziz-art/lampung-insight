# Arsitektur Informasi dan Peta Situs — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md`  
**Fase:** Wave 3D.1 — Fase 4 (Information Architecture and Sitemap)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_WAVE_3D1_PRODUCT_STRATEGY.md`, `BPS_WAVE_3D1_USER_REQUIREMENTS.md`

---

## 1. Prinsip Arsitektur Informasi

Arsitektur informasi **Lampung Insight** dirancang datar (*flat hierarchy*, kedalaman maksimal 2 tingkat untuk konten inti) agar setiap pengguna—baik masyarakat umum maupun peneliti—dapat mencapai indikator, peta, analisis, atau dokumentasi metodologi dalam **`≤ 2` klik** dari halaman mana pun.

Empat prinsip struktur yang ditegakkan:
1. **Satu topik, satu rumah jelas:** Ketiga indikator resmi BPS (`Kemiskinan`, `Pendidikan`, `Kesehatan`) masing-masing memiliki halaman khusus yang simetris strukturnya sehingga mengurangi beban kognitif pengguna.
2. **Pemisahan eksplorasi spasial dan analitik:** `Peta Interaktif` berfokus pada pola geografis 2025 dan profil per wilayah, sedangkan `Analisis Data` berfokus pada perbandingan multi-wilayah dan korelasi antarindikator lengkap dengan uji sensitivitas.
3. **Kejujuran ketersediaan data:** Navigasi dan parameter URL tidak boleh menampilkan opsi tahun atau indikator yang datanya belum tersedia/belum divalidasi (khususnya batas peta 2025 saja pada rilis v1).
4. **Transparansi selalu terjangkau:** Setiap halaman data terhubung langsung ke jangkar (*anchor*) relevan pada halaman `Metodologi & Sumber Data`.

---

## 2. Evaluasi dan Struktur 7 Halaman Utama

Seluruh 7 halaman usulan dinilai tepat, saling melengkapi, tidak tumpang tindih, dan sepenuhnya didukung oleh aset data tervalidasi Wave 1–3C.3:

| No. | Halaman | Rute URL Kanonik | Peran Arsitektural | Sumber Aset Data Tervalidasi |
|---:|---|---|---|---|
| 1 | **Beranda** | `/` | Pintu masuk utama, ringkasan 3 indikator 2025, sorotan statistik, pratinjau tren & peta | `lampung_insight_dataset.csv`, `annual_summary.csv`, `indicator_extremes.csv`, `regional_indicator_changes.csv`, `lampung_poverty_2025.geojson` (pratinjau) |
| 2 | **Kemiskinan** | `/kemiskinan` | Eksplorasi mendalam *Persentase Penduduk Miskin* (`2021–2025`, seri Maret, `var_id=36`) | `lampung_insight_dataset.csv`, `poverty_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `lampung_poverty_2025.geojson` |
| 3 | **Pendidikan** | `/pendidikan` | Eksplorasi mendalam *Rata-rata Lama Sekolah (Metode Baru)* (`2021–2025`, `var_id=243`) | `lampung_insight_dataset.csv`, `education_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `outlier_review.csv`, `lampung_education_2025.geojson` |
| 4 | **Kesehatan** | `/kesehatan` | Eksplorasi mendalam *Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)* (`2021–2025`, `var_id=241`) | `lampung_insight_dataset.csv`, `health_trend.csv`, `regional_ranking.csv`, `ranking_movement.csv`, `regional_indicator_changes.csv`, `regional_gap.csv`, `outlier_review.csv`, `lampung_health_2025.geojson` |
| 5 | **Peta Interaktif** | `/peta-interaktif` | Eksplorasi spasial koroplet 15 kabupaten/kota (tahun tervalidasi `2025`), panel detail wilayah, tabel pendamping | `wilkerstat_kabupaten_2025_1_18_repaired.geojson` (atau versi teroptimasi), `lampung_indicator_2025_joined.csv`, `lampung_insight_dataset.csv`, `region_name_mapping.csv` |
| 6 | **Analisis Data** | `/analisis-data` | Perbandingan 2–4 wilayah berdampingan, matriks korelasi, *scatter plot*, uji sensitivitas IQR, kesenjangan, tabel 225 observasi | `lampung_insight_dataset.csv`, `pooled_correlation.csv`, `annual_correlation.csv`, `change_correlation.csv`, `correlation_diagnostics.csv`, `correlation_sensitivity.csv`, `regional_gap.csv`, `regional_growth.csv`, `outlier_check.csv` |
| 7 | **Metodologi & Sumber Data** | `/metodologi` | Pusat transparansi: sumber BPS, definisi, validasi Wave 1–3C.3, sumber geometri Wilkerstat, keterbatasan, kebijakan pembaruan, atribusi, kamus data | `data/metadata.json`, `geospatial_source_manifest.json`, `bps_term_of_use_id.txt`, `attribution.txt`, `dataset_profile.csv`, `region_name_mapping.csv` |

---

## 3. Peta Situs Visual (*Visual Sitemap*)

```mermaid
flowchart TD
    ROOT["Lampung Insight — Portal Publik (/)"]

    subgraph NAV["Navigasi Utama (Tingkat 1 — Tersedia Global di Header)"]
        P1["1. Beranda (/)"]
        IND["Kelompok Indikator"]
        P5["5. Peta Interaktif (/peta-interaktif)"]
        P6["6. Analisis Data (/analisis-data)"]
        P7["7. Metodologi & Sumber Data (/metodologi)"]
    end

    subgraph INDPAGES["Halaman Indikator (Tingkat 1 / Submenu Indikator)"]
        P2["2. Kemiskinan (/kemiskinan)"]
        P3["3. Pendidikan (/pendidikan)"]
        P4["4. Kesehatan (/kesehatan)"]
    end

    ROOT --> P1
    ROOT --> IND
    IND --> P2
    IND --> P3
    IND --> P4
    ROOT --> P5
    ROOT --> P6
    ROOT --> P7

    P1 --> P1A["Hero & Pengenalan Platform"]
    P1 --> P1B["3 Kartu Ringkasan Indikator (2025)"]
    P1 --> P1C["Sorotan Statistik & Pratinjau Tren 2021-2025"]
    P1 --> P1D["Pratinjau Peta 2025 & Info Sumber BPS"]

    P2 --> P2A["Tren 2021-2025 & Perbandingan Wilayah"]
    P2 --> P2B["Peringkat Tahunan & Perubahan 2021-2025"]
    P2 --> P2C["Peta Koroplet Kemiskinan 2025"]
    P2 --> P2D["Definisi Seri Maret & Sumber BPS"]

    P3 --> P3A["Tren RLS 2021-2025 & Perbandingan"]
    P3 --> P3B["Peringkat Tahunan & Perubahan 2021-2025"]
    P3 --> P3C["Peta Koroplet RLS 2025"]
    P3 --> P3D["Definisi Metode Baru & Catatan Perkotaan"]

    P4 --> P4A["Tren UHH 2021-2025 & Perbandingan"]
    P4 --> P4B["Peringkat Tahunan & Perubahan 2021-2025"]
    P4 --> P4C["Peta Koroplet UHH 2025"]
    P4 --> P4D["Penjelasan Seri LF SP2020 & Sumber BPS"]

    P5 --> P5A["Kontrol Indikator & Tahun (2025 Tervalidasi)"]
    P5 --> P5B["Kanvas Peta Koroplet + Legenda Fisher-Jenks"]
    P5 --> P5C["Panel Detail Wilayah (3 Indikator + Tren)"]
    P5 --> P5D["Tabel Pendamping 15 Wilayah + Disclaimer Wilkerstat"]

    P6 --> P6A["Perbandingan 2-4 Wilayah (Tanpa Skor Komposit)"]
    P6 --> P6B["Matriks Korelasi & Scatter Plot (Non-Kausal)"]
    P6 --> P6C["Panel Uji Sensitivitas IQR & Kesenjangan"]
    P6 --> P6D["Tabel Eksplorasi 225 Observasi"]

    P7 --> P7A["Sumber Data BPS & Periode Koleksi"]
    P7 --> P7B["Definisi Indikator & Validasi Wave 1-3C.3"]
    P7 --> P7C["Geometri Wilkerstat & Batasan Metodologis"]
    P7 --> P7D["Kebijakan Pembaruan, Atribusi & Kamus Data"]
```

---

## 4. Deskripsi Hierarki, Navigasi, dan Konvensi URL

### 4.1 Model Navigasi Global

1. **Bilah Navigasi Atas (*Header Navigation — Sticky Top Bar*):**
   - **Kiri:** Identitas teks/logo minimalis **Lampung Insight** (tautan ke `/`) disertai lencana kecil periode data statis `Data BPS 2021–2025`.
   - **Tengah/Kanan (Desktop `≥ 1024px`):** 7 tautan tingkat atas yang langsung terlihat tanpa *nested menu* tersembunyi (atau opsi pengelompokan rapi `Indikator ▾` pada layar tablet `768–1023px` yang tetap membuka `Kemiskinan`, `Pendidikan`, `Kesehatan`):
     `Beranda` · `Kemiskinan` · `Pendidikan` · `Kesehatan` · `Peta Interaktif` · `Analisis Data` · `Metodologi`
   - **Mobile (`< 768px`):** Tombol menu (`☰ Menu`) membuka laci navigasi vertikal aksesibel dengan 7 tautan utama dan penanda halaman aktif.
2. **Jejak Navigasi (*Breadcrumb*):**
   - Ditampilkan pada halaman selain Beranda (mis. `Beranda / Indikator / Kemiskinan` atau `Beranda / Peta Interaktif`) untuk membantu orientasi pengguna yang masuk lewat tautan langsung atau mesin pencari.
3. **Navigasi Sekunder Dalam Halaman (*In-page Anchor Navigation*):**
   - Digunakan pada halaman panjang (`Analisis Data` dan `Metodologi & Sumber Data`) berupa daftar isi ringkas (*sticky sidebar* di desktop atau *jump links* horizontal di mobile).
4. **Footer Global:**
   - Memuat tautan cepat ke 7 halaman, ringkasan atribusi BPS (`https://www.bps.go.id` & `https://sig.bps.go.id/peta-wilkerstat`), penanda periode data statis (`2021–2025`; peta `2025`), penyangkalan independen (*"Platform eksplorasi data independen; tidak berafiliasi atau didukung resmi oleh BPS"*), serta penyangkalan batas statistik Wilkerstat.

### 4.2 Konvensi Parameter URL (*Query Parameters — Opsional / Could Have*)

Jika fitur tautan berbagi (`US-16`) diaktifkan, seluruh parameter URL wajib mengikuti daftar putih (*whitelist*) ketat:

| Halaman | Parameter Valid | Contoh URL | Aturan Fallback Aman |
|---|---|---|---|
| `/peta-interaktif` | `indikator` (`kemiskinan` \| `pendidikan` \| `kesehatan`), `wilayah` (kode 4-digit BPS `1801`–`1872`) | `/peta-interaktif?indikator=pendidikan&wilayah=1872` | Nilai tak valid otomatis kembali ke `indikator=kemiskinan` tanpa wilayah terpilih |
| `/analisis-data` | `bandingkan` (2–4 kode wilayah dipisah koma), `pasangan` (`kemiskinan-uhh` \| `rls-uhh` \| `kemiskinan-rls`) | `/analisis-data?bandingkan=1871,1872,1811` | Kode tak dikenal diabaikan; jika `< 2` wilayah valid, kembali ke preset default |
| `/metodologi` | Jangkar bagian (`#sumber-bps`, `#definisi`, `#wilkerstat`, `#keterbatasan`, `#kamus-data`) | `/metodologi#wilkerstat` | Menggulir halus ke bagian terkait |

*(Catatan: parameter `tahun` pada `/peta-interaktif` di rilis v1 dikunci pada `2025` dan tidak menerima `2021–2024` hingga integrasi geospasial historis divalidasi).*

---

## 5. Matriks Tautan Silang Antarhalaman (*Cross-Linking Flow*)

| Dari Halaman | Aksi Pengguna | Menuju Halaman | Konteks yang Dibawa |
|---|---|---|---|
| **Beranda** | Klik salah satu dari 3 kartu indikator | `/kemiskinan`, `/pendidikan`, `/kesehatan` | Membuka eksplorasi penuh indikator tersebut |
| **Beranda** | Klik pratinjau peta 2025 | `/peta-interaktif` | Membuka peta interaktif layar penuh |
| **Beranda** | Klik tombol "Lihat Analisis Hubungan" | `/analisis-data` | Membuka perbandingan wilayah & korelasi |
| **Kemiskinan / Pendidikan / Kesehatan** | Klik "Buka di Peta Interaktif" | `/peta-interaktif?indikator=...` | Peta langsung menampilkan indikator terkait |
| **Kemiskinan / Pendidikan / Kesehatan** | Klik "Bandingkan Wilayah" | `/analisis-data#perbandingan` | Membuka alat perbandingan multi-wilayah |
| **Peta Interaktif** | Klik "Lihat Detail Tren" pada panel 1 wilayah | `/analisis-data?bandingkan=<kode>` atau halaman indikator terkait | Memudahkan pengguna menelusuri riwayat 2021–2025 |
| **Semua Halaman Data** | Klik lencana "Sumber & Metodologi" di bawah grafik/peta | `/metodologi#<bagian>` | Verifikasi langsung asal data, satuan, dan batasan |

---

## 6. Aturan Tata Kelola Konten per Halaman (*Editorial & Data-Availability Guardrails*)

1. **Beranda:** Dilarang keras menampilkan angka tahun berjalan non-dataset atau kata "Terkini / Real-Time". Selalu tampilkan lencana **"Data Terverifikasi BPS: 2021–2025 (Terbaru: 2025)"**.
2. **Halaman Indikator (Kemiskinan, Pendidikan, Kesehatan):** Wajib menampilkan keterangan eksplisit apakah nilai lebih rendah atau lebih tinggi yang menunjukkan capaian lebih baik, serta catatan bahwa garis rata-rata adalah **rata-rata sederhana 15 kabupaten/kota** (bukan agregat provinsi tertimbang penduduk).
3. **Peta Interaktif:** Wajib mengunci tahun peta pada **2025** di rilis v1 dan menampilkan kotak informasi singkat: *"Integrasi geospasial tervalidasi saat ini tersedia untuk tahun referensi 2025. Data historis 2021–2024 tersedia dalam bentuk grafik dan tabel pada halaman Indikator dan Analisis Data."*
4. **Analisis Data:** Wajib menempatkan peringatan metodologis non-kausalitas tepat di atas matriks korelasi dan *scatter plot*, serta melarang segala bentuk penjumlahan atau pembobotan 3 indikator menjadi indeks gabungan (*composite welfare score*).
5. **Metodologi & Sumber Data:** Wajib membedakan secara tegas antara **batas pemetaan statistik BPS Wilkerstat 2025 Periode 1** dan **penetapan batas administratif hukum definitif**.
