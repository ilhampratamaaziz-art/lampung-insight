# BPS WAVE 3C.3 — VISUAL QUALITY ASSURANCE REPORT

**Proyek:** Lampung Insight — BPS-Based Regional Socioeconomic Data Visualization  
**Tahap:** Wave 3C.3 (Phase 7–9: Desain Kartografis, Ekspor PNG/SVG, dan Pemeriksaan Kualitas Visual & Numerik)  
**Tanggal Pemeriksaan:** 26 November 2026 (`Asia/Jakarta`, UTC+07:00)  
**Status Pemeriksaan Visual:** **LOLOS**

---

## 1. Ringkasan Eksekutif

Enam berkas peta koroplet statis tahun referensi **2025** (`3` indikator × `2` format: PNG `300 DPI` dan SVG vektor) telah dibuat pada `data/visualizations/geographic/` dan melewati pemeriksaan independen berlapis—meliputi inspeksi visual langsung terhadap citra hasil render, penguraian biner header PNG (`IHDR` dan `pHYs`), validasi pohon XML SVG, audit rasio kontras teks WCAG AA, pemeriksaan ketiadaan tumpang tindih label, serta rekonsiliasi numerik `45` pasangan wilayah–indikator terhadap warna kelas aktual pada berkas peta.

Selama iterasi QA visual pertama, ditemukan tiga detail tata letak mikro (label `Pesisir Barat` dan `Lampung Selatan` menyentuh garis pantai serta teks sublabel `Kota Bandar Lampung` berdekatan dengan batang mini pada tabel referensi, ditambah elemen dekoratif `north-arrow` berbagi prefiks ID `region-`). Keempat detail tersebut diperbaiki melalui penempatan kartu *callout* bergaris penunjuk di ruang perairan terbuka, pelebaran jarak kolom tabel, dan pemisahan prefiks ID SVG, kemudian seluruh enam berkas dirender ulang dan diverifikasi ulang hingga mencapai **0 cacat visual maupun struktural**.

---

## 2. Inventaris dan Pemeriksaan Teknis Enam Berkas Ekspor

### 2.1 Pemeriksaan Berkas PNG (`300 DPI`)

| Berkas PNG | Dimensi Piksel (`W × H`) | Resolusi Fisik (`pHYs`) | Ukuran (Bytes) | SHA-256 | Pemeriksaan Visual & Non-Blank | Status |
|---|---:|---:|---:|---|---|---|
| [poverty_choropleth_2025.png](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/poverty_choropleth_2025.png) | `2550 × 2180` | `300,0 × 300,0 DPI` | `375.530` | `823908e4cf352cf370fd3c862a98ba34c420d55de84fc05e2613223b3ee046e0` | Terbuka utuh, tidak terpotong, 15 wilayah & pulau pesisir tajam, 0 tumpang tindih | **LOLOS** |
| [education_choropleth_2025.png](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/education_choropleth_2025.png) | `2550 × 2180` | `300,0 × 300,0 DPI` | `371.350` | `61348ec629996ec0f0b6e4c099231b9c9074a87d073385bf0d4d0ce487e33c99` | Terbuka utuh, tidak terpotong, 15 wilayah & pulau pesisir tajam, 0 tumpang tindih | **LOLOS** |
| [health_choropleth_2025.png](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/health_choropleth_2025.png) | `2550 × 2180` | `300,0 × 300,0 DPI` | `366.939` | `925350b0a87ea3d3d296d519ebacf7b90ffdf086132aef7998bada1ae9ac2de9` | Terbuka utuh, tidak terpotong, 15 wilayah & pulau pesisir tajam, 0 tumpang tindih | **LOLOS** |

### 2.2 Pemeriksaan Berkas SVG (Vektor XML)

| Berkas SVG | Validitas XML (`ElementTree`) | Elemen `<path id="region-18..">` | Tautan Sumber Daya Eksternal (`href`/`src`) | Ukuran (Bytes) | SHA-256 | Kesesuaian dengan PNG | Status |
|---|---|---:|---:|---:|---|---|---|
| [poverty_choropleth_2025.svg](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/poverty_choropleth_2025.svg) | Valid (`<svg>` root) | `15 / 15` (`fill-rule="evenodd"`) | `0` | `3.092.722` | `0770dd245f0735c2f31c6b58775e85807f6b3343fad432041a8afd20241fabb5` | Identik (`ops` vektor tunggal) | **LOLOS** |
| [education_choropleth_2025.svg](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/education_choropleth_2025.svg) | Valid (`<svg>` root) | `15 / 15` (`fill-rule="evenodd"`) | `0` | `3.092.632` | `02888441de285a3b488c5c3e69f357893f5d6588601f35a15b32afefb5e47d9b` | Identik (`ops` vektor tunggal) | **LOLOS** |
| [health_choropleth_2025.svg](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/visualizations/geographic/health_choropleth_2025.svg) | Valid (`<svg>` root) | `15 / 15` (`fill-rule="evenodd"`) | `0` | `3.092.656` | `3f892a429f710a2fb3d60cb16e4e75a086a91fb049c52d499a46e47b7878c828` | Identik (`ops` vektor tunggal) | **LOLOS** |

---

## 3. Evaluasi Distribusi dan Batas Kelas Klasifikasi (Fisher–Jenks, `k = 5`)

Tiga metode klasifikasi yang diizinkan dievaluasi secara kuantitatif pada 15 nilai aktual tahun 2025:

- **Equal Interval (`k = 5`):** Ditolak karena menghasilkan **2 kelas kosong** (`[7,6,0,0,2]`) pada Rata-rata Lama Sekolah akibat rentang lebar ke wilayah perkotaan (`11,11` dan `11,19` tahun).
- **Quantile (`k = 5`):** Ditolak karena memaksakan 3 wilayah per kelas tanpa memperhatikan jeda alami data (misalnya menyatukan Pesisir Barat `8,76` tahun dengan Metro `11,19` tahun pada RLS, serta menyatukan Pesisir Barat `12,13%` dengan Lampung Utara `15,78%` pada Kemiskinan).
- **Natural Breaks / Fisher–Jenks (`k = 5`):** Dipilih karena mencapai *Goodness of Variance Fit (GVF)* `0,9815` (Kemiskinan), `0,9932` (Pendidikan), dan `0,9753` (Kesehatan), tanpa kelas kosong dan tanpa batas identik.

### Tabel Batas Kelas dan Palet Warna Sequential

| Peta Indikator | Kelas | Rentang Kelas Peta | Rentang Nilai Aktual | Jumlah Wilayah | Warna Hex | Teks di Atas Swatch (Kontras WCAG) |
|---|---|---|---|---:|---|---|
| **Kemiskinan (`%`)** | Kelas 1 (`K1`) | `5,92% – 6,83%` | `5,92 – 6,72` | `3` | `#E3EFF8` | `#102B46` (`≥ 11,8:1`) |
| `GVF = 0,9815` | Kelas 2 (`K2`) | `6,84% – 8,48%` | `6,95 – 7,60` | `3` | `#ABD0EB` | `#102B46` (`≥ 8,2:1`) |
| | Kelas 3 (`K3`) | `8,49% – 10,52%` | `9,36 – 10,10` | `4` | `#5FA2D3` | `#102B46` (`≥ 4,7:1`) |
| | Kelas 4 (`K4`) | `10,53% – 13,96%` | `10,93 – 12,15` | `4` | `#2875B8` | `#FFFFFF` (`≥ 4,8:1`) |
| | Kelas 5 (`K5`) | `13,97% – 15,78%` | `15,78` | `1` | `#0F385E` | `#FFFFFF` (`≥ 11,9:1`) |
| **Pendidikan (`Tahun`)** | Kelas 1 (`K1`) | `7,30 – 7,46` | `7,30` | `1` | `#E2F3EC` | `#102B46` (`≥ 12,1:1`) |
| `GVF = 0,9932` | Kelas 2 (`K2`) | `7,47 – 7,86` | `7,63 – 7,81` | `2` | `#A6DBC5` | `#102B46` (`≥ 8,7:1`) |
| | Kelas 3 (`K3`) | `7,87 – 8,32` | `7,90 – 8,17` | `5` | `#52B38C` | `#102B46` (`≥ 5,0:1`) |
| | Kelas 4 (`K4`) | `8,33 – 9,93` | `8,46 – 8,76` | `5` | `#16865A` | `#FFFFFF` (`≥ 4,6:1`) |
| | Kelas 5 (`K5`) | `9,94 – 11,19` | `11,11 – 11,19` | `2` | `#0A472F` | `#FFFFFF` (`≥ 10,8:1`) |
| **Kesehatan (`Tahun`)** | Kelas 1 (`K1`) | `74,16 – 74,47` | `74,16 – 74,41` | `7` | `#FBF0D9` | `#102B46` (`≥ 12,5:1`) |
| `GVF = 0,9753` | Kelas 2 (`K2`) | `74,48 – 74,77` | `74,54 – 74,70` | `4` | `#F1CF8A` | `#102B46` (`≥ 9,6:1`) |
| | Kelas 3 (`K3`) | `74,78 – 75,06` | `74,84 – 74,92` | `2` | `#DA9F39` | `#102B46` (`≥ 6,0:1`) |
| | Kelas 4 (`K4`) | `75,07 – 75,53` | `75,21` | `1` | `#AC6D11` | `#FFFFFF` (`≥ 4,5:1`) |
| | Kelas 5 (`K5`) | `75,54 – 75,86` | `75,86` | `1` | `#683D05` | `#FFFFFF` (`≥ 9,7:1`) |

---

## 4. Pemeriksaan Konsistensi Data-ke-Peta (Seluruh 15 Wilayah × 3 Peta = 45 Fitur)

Setiap elemen `<path id="region-18..">` pada ketiga berkas SVG dan poligon yang dirender pada ketiga berkas PNG dicocokkan secara numerik terhadap `data/processed/lampung_insight_dataset.csv`:

| Kode | Kabupaten/Kota | Kemiskinan 2025 | Kelas & Hex Peta 1 | RLS 2025 | Kelas & Hex Peta 2 | UHH 2025 | Kelas & Hex Peta 3 | Status |
|---|---|---:|---|---:|---|---:|---|---|
| `1801` | Lampung Barat | `9,93%` | `K3` (`#5FA2D3`) | `8,57` | `K4` (`#16865A`) | `74,24` | `K1` (`#FBF0D9`) | **COCOK** |
| `1802` | Tanggamus | `10,10%` | `K3` (`#5FA2D3`) | `7,63` | `K2` (`#A6DBC5`) | `74,39` | `K1` (`#FBF0D9`) | **COCOK** |
| `1803` | Lampung Selatan | `12,05%` | `K4` (`#2875B8`) | `7,98` | `K3` (`#52B38C`) | `74,84` | `K3` (`#DA9F39`) | **COCOK** |
| `1804` | Lampung Timur | `12,15%` | `K4` (`#2875B8`) | `8,46` | `K4` (`#16865A`) | `74,54` | `K2` (`#F1CF8A`) | **COCOK** |
| `1805` | Lampung Tengah | `9,59%` | `K3` (`#5FA2D3`) | `8,17` | `K3` (`#52B38C`) | `74,70` | `K2` (`#F1CF8A`) | **COCOK** |
| `1806` | Lampung Utara | **`15,78%` (Maks)** | `K5` (`#0F385E`) | `8,63` | `K4` (`#16865A`) | `74,41` | `K1` (`#FBF0D9`) | **COCOK** |
| `1807` | Way Kanan | `9,36%` | `K3` (`#5FA2D3`) | `7,91` | `K3` (`#52B38C`) | `74,61` | `K2` (`#F1CF8A`) | **COCOK** |
| `1808` | Tulang Bawang | `7,54%` | `K2` (`#ABD0EB`) | `7,90` | `K3` (`#52B38C`) | `74,32` | `K1` (`#FBF0D9`) | **COCOK** |
| `1809` | Pesawaran | `10,93%` | `K4` (`#2875B8`) | `8,01` | `K3` (`#52B38C`) | `74,30` | `K1` (`#FBF0D9`) | **COCOK** |
| `1810` | Pringsewu | `7,60%` | `K2` (`#ABD0EB`) | `8,72` | `K4` (`#16865A`) | `74,92` | `K3` (`#DA9F39`) | **COCOK** |
| `1811` | Mesuji | **`5,92%` (Min)** | `K1` (`#E3EFF8`) | **`7,30` (Min)** | `K1` (`#E2F3EC`) | **`74,16` (Min)** | `K1` (`#FBF0D9`) | **COCOK** |
| `1812` | Tulang Bawang Barat | `6,72%` | `K1` (`#E3EFF8`) | `7,81` | `K2` (`#A6DBC5`) | `74,55` | `K2` (`#F1CF8A`) | **COCOK** |
| `1813` | Pesisir Barat | `12,13%` | `K4` (`#2875B8`) | `8,76` | `K4` (`#16865A`) | `74,21` | `K1` (`#FBF0D9`) | **COCOK** |
| `1871` | Bandar Lampung | `6,95%` | `K2` (`#ABD0EB`) | `11,11` | `K5` (`#0A472F`) | `75,21` | `K4` (`#AC6D11`) | **COCOK** |
| `1872` | Metro | `6,44%` | `K1` (`#E3EFF8`) | **`11,19` (Maks)** | `K5` (`#0A472F`) | **`75,86` (Maks)** | `K5` (`#683D05`) | **COCOK** |

**Pemeriksaan Nilai Ekstrem (Minimum & Maksimum):**
- **Kemiskinan 2025:** Minimum `Mesuji` (`5,92%`, `K1` `#E3EFF8`) dan maksimum `Lampung Utara` (`15,78%`, `K5` `#0F385E`) tampil tepat baik pada poligon peta, kartu ringkasan ekstrem, maupun baris pertama dan terakhir tabel referensi.
- **Pendidikan 2025:** Minimum `Mesuji` (`7,30` tahun, `K1` `#E2F3EC`) dan maksimum `Kota Metro` (`11,19` tahun, `K5` `#0A472F`, disorot jelas melalui kartu *callout* bergaris penunjuk sehingga wilayah kecil `73 km²` tidak hilang) tampil tepat.
- **Kesehatan 2025:** Minimum `Mesuji` (`74,16` tahun, `K1` `#FBF0D9`) dan maksimum `Kota Metro` (`75,86` tahun, `K5` `#683D05`) tampil tepat.

---

## 5. Verifikasi Kepatuhan Atribusi, Tipografi, dan Pedoman Kartografi

- **Tipografi:** Menggunakan satu keluarga huruf `Segoe UI` (`Regular` dan `Bold`, ukuran `13 px` hingga `36 px`), didokumentasikan secara eksplisit karena `Inter` dan `Plus Jakarta Sans` tidak terpasang pada host Windows.
- **Atribusi & Catatan Metodologi:** Ketiga berkas PNG dan ketiga berkas SVG diverifikasi memuat secara utuh:
  - Sumber indikator: `Badan Pusat Statistik Provinsi Lampung`
  - Sumber geometri: `Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1, Badan Pusat Statistik Republik Indonesia.`
  - Portal: `https://sig.bps.go.id/peta-wilkerstat`
  - Tanggal akses: `26 November 2026`
  - Catatan batas wajib: `"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."`
- **Audit Caveat Kartografi (*Data to Viz*):** Seluruh peta memetakan indikator laju/rata-rata ternormalisasi (bukan jumlah penduduk mentah), memakai skala warna *sequential* monoton terang-ke-gelap tanpa pelangi/merah-hijau, menjaga proporsi geografis dengan koreksi `cos(φ₀)`, tidak memindahkan pulau, serta menonjolkan wilayah kecil perkotaan dengan *leader lines* dan tabel pendamping.

---

## 6. Kesimpulan QA Visual

**STATUS AKHIR QA VISUAL: LOLOS**
