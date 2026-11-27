# Spesifikasi Desain Halaman 5: Peta Interaktif — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md`  
**Fase:** Wave 3D.2 — Fase 9 (Page 5: Peta Interaktif)  
**Rute URL:** `/peta-interaktif`  
**Judul Halaman (`H1`):** **Peta Interaktif Pembangunan Provinsi Lampung**  
**Kepatuhan Gate 1:** Default **tanpa *basemap* eksternal** (Keputusan #4), geometri tervalidasi **BPS Wilkerstat 2025 Periode 1** (tahun **2025 saja**), serta dilengkapi kontrol unduh publik GeoJSON 2025 & CSV tergabung (Keputusan #2).

---

## 1. Tujuan dan Tata Letak Utama (*Main Layout*)

Halaman **Peta Interaktif** adalah ruang eksplorasi spasial utama **Lampung Insight** (kontainer diperluas hingga `max-width: 1440px` di desktop) yang memadukan kanvas peta koroplet bersih bergaya editorial (mengikuti estetika Wave 3C.3) dengan panel detail wilayah dan tabel referensi 15 kabupaten/kota yang tersinkronisasi penuh.

### Komponen Utama Halaman
1. **Header Halaman:** Breadcrumb (`Beranda / Peta Interaktif`), `H1`, dan pengantar 1–2 kalimat mengenai cakupan 15 kabupaten/kota Provinsi Lampung tahun referensi `2025`.
2. **Bilah Kontrol Peta (*Map Control Bar*):**
   - **Pemilih Indikator (*Segmented Control*):** `Kemiskinan (%)` | `Pendidikan — RLS (Tahun)` | `Kesehatan — UHH (Tahun)`.
   - **Pemilih Tahun Referensi (*Year Selector*):** Menampilkan **`2025 (Tersedia)`** sebagai satu-satunya tahun aktif; opsi `2021`, `2022`, `2023`, `2024` tampil **nonaktif secara visual (`disabled`)** disertai label singkat *"Belum tersedia di peta (lihat grafik/tabel)"* dan tooltip penjelasan bahwa integrasi geospasial historis `2021–2024` merupakan prioritas pasca-v1 (Keputusan Gate 1 #6).
   - **Pemilih / Pencarian Wilayah (*Region Combobox*):** Pencarian cepat 15 kabupaten/kota + tombol pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`, `Pringsewu`).
   - **Tombol `Reset Pilihan`** (muncul aktif saat ada wilayah terpilih atau peta ter-zoom).
3. **Ruang Kerja Peta (`65%` kiri kanvas + `35%` kanan panel detail/tabel pada Desktop `≥ 1024px`):**
   - Di atas kanvas peta: **Legenda 5 Kelas Fisher–Jenks** horizontal berjenjang.
   - Di dalam kanvas peta: Kontrol zoom (`+`, `−`, `Reset Tampilan`), penunjuk arah utara (`U`), skala geodesik (`0–50 km`), dan 15 poligon MultiPolygon.
   - Di panel kanan: 2 tab terpadu — **Detail Wilayah** dan **Tabel 15 Wilayah**.
4. **Pita Atribusi, Penyangkalan Geografis Wajib, & Unduhan Peta 2025:** Tampil permanen tepat di bawah ruang kerja peta.

---

## 2. Desain Peta (*Map Design — Keputusan Gate 1 #4*)

- **Batas Geometri:** **BPS Wilkerstat 2025 Periode 1** (`wilkerstat:kabupaten_2025_1`, `EPSG:4326`, `15` MultiPolygon, `101` komponen poligon termasuk pulau pesisir Teluk Lampung/Selat Sunda/pesisir barat, `7` lubang interior, `0` *self-intersection*), disajikan via **Leaflet (Canvas/SVG renderer)** menggunakan salinan geometri tunggal teroptimasi (`≤ 200 KB` Brotli/Gzip) yang digabungkan di klien dengan atribut 45 baris (`kode_wilayah` 4-digit BPS).
- **Default Tanpa *Basemap* Eksternal:** Kanvas perairan menggunakan warna netral lembut `#EAF2F8` (`--li-bg-map-sea`) dengan garis gratikul tipis `#D4E1EC` opsional — **nol ketergantungan** *tile server* luar atau API key, 100% konsisten dengan peta statis Wave 3C.3.
- **Gaya Poligon:**
  - *Default:* Warna isian sesuai kelas *Fisher–Jenks* `K1–K5`, garis batas putih bersih `#FFFFFF` (`1,2px`).
  - *Hover:* Batas berubah menjadi `#102B46` (`2,2px`), poligon naik ke lapisan teratas (*bringToFront*).
  - *Selected:* Batas `#102B46` (`3,0px`), poligon lain diturunkan opasitas lembut (`0,72`) agar fokus wilayah langsung terbaca.
  - *Class Filter Active (klik pil legenda `K1–K5`):* Hanya poligon pada kelas terkait tetap opasitas `1,0`, sisanya `0,30`.

---

## 3. Legenda *Fisher–Jenks* 5 Kelas (Ambang Eksak Wave 3C.3)

Seluruh interval berikut diambil persis dari keluaran tervalidasi Wave 3C.3 (**tanpa rekayasa ambang kelas**), bergerak searah dari nilai angka terendah (terang) ke tertinggi (gelap):

### A. Persentase Penduduk Miskin (`%` · Maret 2025 · `GVF = 0,9815`)
| Kelas | Warna Hex | Rentang Interval | Rentang Aktual | Jumlah Wilayah | Daftar Wilayah |
|---|---|---|---|---:|---|
| `K1` | `#E3EFF8` | `5,92% – 6,83%` | `5,92% – 6,72%` | `3` | Mesuji (`5,92%`), Metro (`6,44%`), Tulang Bawang Barat (`6,72%`) |
| `K2` | `#ABD0EB` | `6,84% – 8,48%` | `6,95% – 7,60%` | `3` | Bandar Lampung (`6,95%`), Tulang Bawang (`7,54%`), Pringsewu (`7,60%`) |
| `K3` | `#5FA2D3` | `8,49% – 10,52%` | `9,36% – 10,10%` | `4` | Way Kanan (`9,36%`), Lampung Tengah (`9,59%`), Lampung Barat (`9,93%`), Tanggamus (`10,10%`) |
| `K4` | `#2875B8` | `10,53% – 13,96%` | `10,93% – 12,15%` | `4` | Pesawaran (`10,93%`), Lampung Selatan (`12,05%`), Pesisir Barat (`12,13%`), Lampung Timur (`12,15%`) |
| `K5` | `#0F385E` | `13,97% – 15,78%` | `15,78%` | `1` | Lampung Utara (`15,78%`) |

### B. Rata-rata Lama Sekolah — Metode Baru (`Tahun` · 2025 · `GVF = 0,9932`)
| Kelas | Warna Hex | Rentang Interval | Rentang Aktual | Jumlah Wilayah | Daftar Wilayah |
|---|---|---|---|---:|---|
| `K1` | `#E2F3EC` | `7,30 – 7,46` | `7,30` | `1` | Mesuji (`7,30`) |
| `K2` | `#A6DBC5` | `7,47 – 7,86` | `7,63 – 7,81` | `2` | Tanggamus (`7,63`), Tulang Bawang Barat (`7,81`) |
| `K3` | `#52B38C` | `7,87 – 8,32` | `7,90 – 8,17` | `5` | Tulang Bawang (`7,90`), Way Kanan (`7,91`), Lampung Selatan (`7,98`), Pesawaran (`8,01`), Lampung Tengah (`8,17`) |
| `K4` | `#16865A` | `8,33 – 9,93` | `8,46 – 8,76` | `5` | Lampung Timur (`8,46`), Lampung Barat (`8,57`), Lampung Utara (`8,63`), Pringsewu (`8,72`), Pesisir Barat (`8,76`) |
| `K5` | `#0A472F` | `9,94 – 11,19` | `11,11 – 11,19` | `2` | Bandar Lampung (`11,11`), Metro (`11,19`) |

### C. Umur Harapan Hidup Saat Lahir — LF SP2020 (`Tahun` · 2025 · `GVF = 0,9753`)
| Kelas | Warna Hex | Rentang Interval | Rentang Aktual | Jumlah Wilayah | Daftar Wilayah |
|---|---|---|---|---:|---|
| `K1` | `#FBF0D9` | `74,16 – 74,47` | `74,16 – 74,41` | `7` | Mesuji (`74,16`), Pesisir Barat (`74,21`), Lampung Barat (`74,24`), Pesawaran (`74,30`), Tulang Bawang (`74,32`), Tanggamus (`74,39`), Lampung Utara (`74,41`) |
| `K2` | `#F1CF8A` | `74,48 – 74,77` | `74,54 – 74,70` | `4` | Lampung Timur (`74,54`), Tulang Bawang Barat (`74,55`), Way Kanan (`74,61`), Lampung Tengah (`74,70`) |
| `K3` | `#DA9F39` | `74,78 – 75,06` | `74,84 – 74,92` | `2` | Lampung Selatan (`74,84`), Pringsewu (`74,92`) |
| `K4` | `#AC6D11` | `75,07 – 75,53` | `75,21` | `1` | Bandar Lampung (`75,21`) |
| `K5` | `#683D05` | `75,54 – 75,86` | `75,86` | `1` | Metro (`75,86`) |

---

## 4. Spesifikasi Interaksi, Tooltip, dan Panel Detail Wilayah

### 4.1 Perilaku Interaksi
1. **Hover poligon:** Mempertebal batas `#102B46` (`2,2px`) dan memunculkan tooltip mengambang yang mengikuti kursor dengan *auto-flip* agar tidak terpotong tepi kanvas.
2. **Klik poligon / pilih Combobox / klik baris Tabel 15 Wilayah:** Mengunci seleksi wilayah, menyorot poligon, membuka tab *Detail Wilayah* dengan pengumuman `aria-live="polite"`, dan menyediakan tombol *"Fokus ke Wilayah"* (*fitBounds*) yang sangat membantu untuk `Kota Metro` dan `Kota Bandar Lampung`.
3. **Peralihan Indikator:** Memperbarui warna poligon, legenda `K1–K5`, isi tabel, dan sorotan indikator di panel detail secara instan (`< 200 ms`) tanpa memuat ulang geometri.
4. **Reset Pilihan:** Tombol `Reset` atau menekan tombol `Escape` menghapus seleksi wilayah dan mengembalikan zoom penuh Provinsi Lampung.
5. **Aksesibilitas Keyboard:** Pengguna keyboard mengoperasikan seluruh peta melalui *Indicator Segmented Control*, *Region Combobox*, tombol kelas legenda `K1–K5`, dan *Tabel 15 Wilayah* yang dapat disortir dan dipilih dengan `Enter`/`Space`.

### 4.2 Konten Tooltip Peta (*Hover*)
- **Nama Wilayah:** mis. `Kota Metro` (atau `Kabupaten Lampung Utara`)
- **Nama Indikator:** mis. `Persentase Penduduk Miskin`
- **Nilai & Satuan:** mis. **`6,44%`** (presisi 2 desimal asli)
- **Tahun Referensi:** `2025` (Seri Maret / Metode Baru / LF SP2020)
- **Konteks Tambahan:** `Kelas K1 (5,92% – 6,83%) · Peringkat #2 dari 15`

### 4.3 Panel Detail Wilayah Terpilih (*Selected Region Detail*)
Saat 1 kabupaten/kota terpilih, panel menampilkan:
- **Identitas Wilayah:** Nama administratif (`Kabupaten`/`Kota ...`), Kode BPS (`kode_wilayah`, mis. `1872`), Kode Kemendagri PUM (`18.72`).
- **Kartu Sorotan Indikator Aktif (`2025`):** Nilai besar 2 desimal + satuan, Peringkat 2025 (`#1–#15`, disertai arah peringkat), Kelas *Fisher–Jenks* (`K1–K5`), dan Perubahan `2021–2025`.
- **Ringkasan 2 Indikator Lainnya (`2025`):** Nilai, satuan, dan peringkat 2025 agar pengguna melihat profil utuh wilayah tanpa skor komposit.
- **Mini Sparkline `2021–2025`** indikator aktif untuk wilayah terpilih.
- **Sumber:** `BPS Prov. Lampung (domain 1800, var_id <...>) · Tahun 2025`.
- **Tautan Lanjutan:** `Bandingkan Wilayah Ini di Analisis Data →` (`/analisis-data?bandingkan=<kode>`).

### 4.4 Penyangkalan Geografis Wajib & Unduhan
- **Teks Penyangkalan Persis (Wajib Tampil Permanen):**  
  > **"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."**
- **Atribusi:** Sumber indikator BPS Provinsi Lampung (`domain 1800`, tahun `2025`) dan Peta Wilkerstat Kabupaten/Kota 2025 Periode 1, BPS RI (`https://sig.bps.go.id/peta-wilkerstat`, diakses `26 November 2026`).
- **Kontrol Unduhan Peta (Keputusan Gate 1 #2):** Unduh GeoJSON 2025 indikator aktif (`lampung_poverty_2025.geojson` / `lampung_education_2025.geojson` / `lampung_health_2025.geojson`, `~1,69 MB`), Unduh CSV Tergabung 2025 (`lampung_indicator_2025_joined.csv`, `45` baris, `~16 KB`), dan Metadata Sumber.

---

## 5. Lima Status Kosong & Galat Peta (*Map Empty & Error States*)

| Status | Kondisi Pemicu | Tampilan & Aksi Pemulihan |
|---|---|---|
| **1. Loading** | Peta/TopoJSON sedang dimuat | *Skeleton* persegi tinggi tetap (`540px` desktop / `360px` mobile) berlatar `#EAF2F8` + label `"Memuat peta 15 kabupaten/kota Provinsi Lampung (2025)..."` (`aria-busy="true"`). |
| **2. No Region Selected** | Keadaan awal sebelum pengguna mengklik wilayah | Tab *Detail Wilayah* menampilkan panduan singkat (`"Klik salah satu wilayah pada peta atau pilih dari daftar untuk melihat profil 3 indikator"`), 3 ringkasan ekstrem 2025 (Terendah, Rata-rata Sederhana, Tertinggi), dan tombol pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`). |
| **3. Data Unavailable** | Pengguna mengarahkan/menekan info pada opsi tahun nonaktif `2021–2024` | *Info Alert* lembut: `"Data geospasial tervalidasi saat ini tersedia untuk tahun 2025 saja. Data historis 2021–2024 tersedia dalam bentuk grafik dan tabel pada halaman Indikator dan Analisis Data."` |
| **4. Invalid Selection** | Parameter URL tidak valid (mis. `?wilayah=9999` atau `?indikator=xyz`) | Aplikasi jatuh balik (*fallback*) secara aman ke `indikator=kemiskinan` tanpa wilayah terpilih + menampilkan *Info Toast* singkat: `"Parameter wilayah atau indikator tidak dikenali; menampilkan tampilan default Kemiskinan 2025."` |
| **5. Geometry Loading Error** | Gagal memuat berkas TopoJSON atau kegagalan inisialisasi Leaflet | *Error Alert* di area kanvas (`"Kanvas peta sementara tidak dapat dimuat. Anda tetap dapat menelusuri seluruh 15 kabupaten/kota melalui tabel di bawah."`) + tombol `"Coba Muat Ulang Peta"` + **Tabel 15 Wilayah tetap aktif penuh**. |

---

## 6. Tata Letak Responsif (Desktop, Tablet, Mobile)

- **Desktop (`1440px`):** Kontainer `1440px`; bilah kontrol 1 baris; ruang kerja *split* `65%` peta (`height: 560px`) + `35%` panel tab (*Detail Wilayah* / *Tabel 15 Wilayah*); pita atribusi & unduhan di bawah.
- **Tablet (`768px`):** Bilah kontrol membungkus 2 baris rapi; kanvas peta lebar penuh (`height: 440px`) dengan legenda 5 kelas di atasnya; panel *Detail Wilayah* dan *Tabel 15 Wilayah* berada di bawah peta dalam format tab.
- **Mobile (`375px`):** Pemilih indikator *segmented* penuh lebar; *Region Combobox* + 2 pil pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`); kanvas peta (`height: 320px`, mendukung *tap* & *pinch-zoom*); saat wilayah dipilih, panel detail terbuka rapi tepat di bawah peta (atau *bottom sheet drawer*), diikuti Tabel 15 Wilayah penuh di bawahnya.
