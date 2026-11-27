# Spesifikasi Desain Halaman 6: Analisis Data — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_ANALYSIS_PAGE_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 10 (Page 6: Analisis Data)  
**Rute URL:** `/analisis-data`  
**Judul Halaman (`H1`):** **Analisis Data Pembangunan Lampung**  
**Referensi Data Tervalidasi:** Seluruh keluaran EDA Wave 2B–2E (`data/analysis/*.csv`, `BPS_CORRELATION_ANALYSIS_REPORT.md`, `BPS_FINAL_EDA_REPORT.md`)

---

## 1. Tujuan Halaman & Enam Catatan Statistik Wajib

Halaman **Analisis Data Pembangunan Lampung** memungkinkan pelajar, peneliti, jurnalis, dan pemangku kepentingan membandingkan hingga 4 kabupaten/kota sekaligus, menelaah perubahan historis dan rentang antarwilayah `2021–2025`, serta mengeksplorasi korelasi antarindikator secara bertanggung jawab.

**Enam Catatan Statistik Wajib (Harus Tampil Tepat di Samping Visualisasi Terkait):**
1. **Korelasi tidak membuktikan sebab-akibat** (*Correlation does not establish causation*).
2. **Korelasi *pooled* (`n=75`)** didasarkan pada pengamatan berulang wilayah–tahun (`15` wilayah × `5` tahun), bukan `75` wilayah yang saling independen.
3. **Korelasi tahunan dan korelasi perubahan hanya menggunakan `n=15` kabupaten/kota** (ukuran sampel kecil).
4. **Hubungan Kemiskinan–RLS sangat sensitif terhadap observasi RLS bertanda IQR** (`10` observasi Bandar Lampung & Metro `2021–2025`): arah Pearson berbalik dari **`−0,2223`** (`n=75`) menjadi **`+0,4273`** (`n=65`).
5. **Observasi bertanda IQR tetap dipertahankan pada dataset utama** (seluruh `12` observasi terverifikasi valid terhadap sumber BPS, bukan kesalahan data; uji sensitivitas semata bersifat eksploratif).
6. **Tidak ada klaim kausalitas kebijakan dan tidak ada skor kesejahteraan komposit** (*no composite welfare score*).

---

## 2. Spesifikasi 8 Seksi Wajib

### Seksi 1 — Pengantar Analisis (*Analysis Introduction*)
- Breadcrumb: `Beranda / Analisis Data`.
- `H1`: **Analisis Data Pembangunan Lampung** (bilah aksen kiri `#102B46`).
- Subjudul: *"Perbandingan multi-wilayah, dinamika perubahan 2021–2025, dan analisis korelasi deskriptif lintas tiga indikator BPS (225 observasi)."*
- Bilah lompat cepat dalam halaman (*Anchor Pills*): `Perbandingan Wilayah` · `Korelasi & Sensitivitas` · `Diagram Pencar` · `Perubahan & Rentang` · `Keterbatasan` · `Tabel 225 Data & Unduhan`.

### Seksi 2 — Perbandingan Antarwilayah (*Regional Comparison — 2 s.d. 4 Wilayah*)
- **Kontrol:** *Multi-Region Combobox* + chip wilayah terpilih (minimal `2`, maksimal `4` kabupaten/kota; preset awal menampilkan kontras nyata: `Bandar Lampung`, `Metro`, `Mesuji`, `Lampung Utara`, dapat diubah/direset bebas oleh pengguna).
- **Tabel Matriks Perbandingan Berdampingan:**
  - Setiap indikator disajikan dalam baris terpisah (Kemiskinan `%` + Δ `pp` + peringkat 2025; RLS `Tahun` + Δ `thn` + peringkat 2025; UHH `Tahun` + Δ `thn` + peringkat 2025) — **tanpa baris total atau skor gabungan**.
- **Grafik Perbandingan Multi-Wilayah (`Small Multiples Line Chart`, 3 panel sejajar):**
  - 3 panel terpisah (Kemiskinan, RLS, UHH) pada sumbu X `2021–2025` agar satuan `%` dan `Tahun` tidak pernah dicampur dalam 1 sumbu.
  - Setiap wilayah dibedakan oleh warna + simbol titik (`○`, `■`, `▲`, `◇`) dibandingkan garis *dashed* Navy rata-rata sederhana 15 wilayah.

### Seksi 3 — Analisis Korelasi & Uji Sensitivitas (*Correlation Analysis*)
- **Banner Peringatan Statistik Wajib (tepat di atas matriks korelasi):** Latar `#FDF6E7`, batas kiri `4px #8A5A0A`: *"Korelasi bersifat deskriptif dan tidak membuktikan hubungan sebab-akibat. Hasil pooled (n=75) berisi pengamatan berulang dari 15 wilayah selama 5 tahun."*
- **Pengalih Mode Korelasi (*Tabs*):**
  1. **`Pooled (2021–2025, n=75)`** *(default)* — bersumber `pooled_correlation.csv`.
  2. **`Tahunan (n=15)`** + pemilih tahun `2021–2025` — bersumber `annual_correlation.csv`.
  3. **`Perubahan 2021–2025 (n=15)`** — bersumber `change_correlation.csv`.
- **Matriks / Kartu Korelasi (3 Pasangan Terverifikasi — Mode Pooled `n=75`):**

| Pasangan Indikator | Pearson `r` (`p-value`) | Spearman `ρ` (`p-value`) | Uji Sensitivitas Tanpa Observasi IQR | Catatan Interpretasi Wajib |
|---|---:|---:|---|---|
| **Kemiskinan ↔ UHH** | **`−0,4361`** (`p = 0,00009`) | **`−0,4136`** (`p = 0,00023`) | `n=73` (tanpa Metro 2024–2025): `r = −0,3855`, `ρ = −0,3709` | Arah negatif konsisten secara deskriptif, namun korelasi perubahan 2021–2025 lemah (`r = +0,1881`, `p = 0,502`). |
| **RLS ↔ UHH** | **`+0,6765`** (`p < 0,0001`) | **`+0,5405`** (`p < 0,0001`) | `n=65` (tanpa 10 IQR kota): `r = +0,3306`, `ρ = +0,3418` | Asosiasi positif terkuat pada data penuh, melemah tajam saat 2 kota dikecualikan; perubahan 2021–2025 `r = −0,2755`. |
| **Kemiskinan ↔ RLS** | **`−0,2223`** (`p = 0,055`) | **`+0,0309`** (`p = 0,792`) | `n=65` (tanpa 10 IQR kota): **`r = +0,4273`**, **`ρ = +0,3800`** | **Sensitif terhadap observasi perkotaan:** Pearson berbalik tanda; tidak boleh disimpulkan secara sederhana. |

- **Grafik Dumbbell Sensitivitas Korelasi** *(mengikuti konvensi tervalidasi Wave 3B `06_correlation_sensitivity.png`)*:
  - Sumbu X: `−0,6` s.d. `+0,8` dengan garis vertikal tegas pada `0,0`.
  - Titik lingkaran Navy `#102B46` (*Data penuh*) dihubungkan ke persegi Amber `#D99A35` berbatas `#683D05` (*Sensitivitas sementara*) untuk Pearson `r` dan Spearman `ρ` pada 3 pasangan indikator, dilengkapi anotasi *"Pearson berbalik tanda; analisis sensitivitas bukan hasil utama."*

### Seksi 4 — Diagram Pencar (*Interactive Scatter Plots*)
- **Pemilih Pasangan:** `Kemiskinan vs RLS` | `Kemiskinan vs UHH` | `RLS vs UHH` (atau 3 panel dapat digulir/diperbesar).
- **Aturan Desain Mengikuti Wave 3B (`05_indicator_relationships.png`):**
  - **Tanpa garis tren regresi inferensial** (*no regression trendline*) untuk mencegah pembacaan kausal.
  - Mode *Pooled* (`75` titik) membedakan tahun melalui bentuk & warna penanda (`2021` `●`, `2022` `■`, `2023` `◆`, `2024` `▲`, `2025` `+`) + tombol *toggle* **`Sorot Observasi Bertanda IQR`** (memberi lingkaran luar tebal `#8A5A0A` pada `10` observasi RLS Bandar Lampung & Metro atau `2` observasi UHH Metro `2024–2025` tanpa menghapusnya dari plot).
  - **Tooltip:** Nama Kabupaten/Kota, Tahun, Nilai Indikator X (+satuan), Nilai Indikator Y (+satuan), dan Status IQR (`Observasi umum` / `Bertanda IQR — valid BPS`).
  - Catatan kaki wajib: *"75 titik adalah pasangan wilayah–tahun berulang, bukan 75 wilayah independen."*

### Seksi 5 — Perubahan Historis & Rentang Antarwilayah (*Historical Changes & Gap*)
- **Tab 1 — Grafik Perbandingan Perubahan 2021–2025:** Pemilih indikator (`Kemiskinan (pp)` | `RLS (Tahun)` | `UHH (Tahun)`) menampilkan grafik *diverging lollipop* 15 wilayah dari `0,00` (`regional_growth.csv`).
- **Tab 2 — Grafik Rentang Antarwilayah (`2021–2025`):** 3 panel garis mulai dari `0,00` dengan penanda belah ketupat (`◇`, mengikuti `04_regional_gap.png`): Kemiskinan `12,09 → 9,86` pp, RLS `3,89 → 3,89` thn (`3,80` pada 2024), UHH `1,33 → 1,70` thn, dilengkapi catatan *"Rentang maksimum–minimum ini bersifat deskriptif, bukan ukuran ketimpangan formal."*
- **Tabel Eksplorasi 225 Observasi (dengan Paginasi `15`/`30`/`45`/`225`):** Filter Indikator, Tahun (`2021–2025`), dan pencarian nama wilayah.

### Seksi 6 — Keterbatasan Statistik (*Statistical Limitations*)
- Kartu daftar terstruktur merangkum seluruh 6 batasan statistik (non-kausalitas, non-independensi panel *pooled*, sampel kecil `n=15`, sensitivitas observasi perkotaan IQR, retensi penuh data valid, dan ketiadaan indeks komposit).

### Seksi 7 & 8 — Metodologi, Sumber Data & Unduhan
- Ringkasan singkat rumus Pearson/Spearman, metode *leave-one-out* & `1,5 × IQR`, tautan langsung ke `/metodologi#analisis-statistik`, serta kontrol unduhan publik (Keputusan Gate 1 #2):
  1. **Unduh Dataset Utama CSV (`225` observasi):** `lampung_insight_dataset.csv` (`~28 KB`).
  2. **Unduh Ringkasan Korelasi & Perubahan CSV:** bundel/berkas CSV terproses dari `data/analysis/` (`pooled_correlation.csv`, `correlation_sensitivity.csv`, `regional_indicator_changes.csv`).
  3. **Unduh Metadata & Sitasi BPS.**

---

## 3. Tata Letak Responsif, Empty/Error States, dan Aksesibilitas

- **Desktop (`1440px`):** Kontainer `1280px`; 3 panel *small multiples* perbandingan sejajar; matriks korelasi + grafik *dumbbell* bersebelahan atau bertumpuk lega; *scatter plot* lebar `65%` + panel penjelasan sensitivitas `35%`.
- **Tablet (`768px`):** Panel perbandingan 2+1; *scatter plot* dan panel penjelasan bertumpuk; tabel matriks perbandingan dengan kolom indikator *sticky* kiri.
- **Mobile (`375px`):** Anchor pills gulir horizontal; seluruh grafik 1 kolom (`height: 280px`); tombol *"Lihat Tabel Nilai"* pada setiap grafik korelasi/pencar.
- **Empty & Error States:** `< 2` wilayah terpilih di Perbandingan → pesan panduan + tombol *"Gunakan Contoh 4 Wilayah"*; filter tabel 225 baris 0 hasil → tombol *"Reset Filter"*; error komponen terisolasi per modul.
- **Aksesibilitas:** Pembeda simbol bentuk (`●`, `■`, `◆`, `▲`, `+`) pada *scatter plot* & *small multiples* agar tidak bergantung warna; interpretasi naratif ringkas mendampingi setiap angka `r`/`ρ`/`p-value`.
