# Standar Desain Visualisasi Data — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md`  
**Fase:** Wave 3D.2 — Fase 12 (Data Visualization Design Standard)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3A_VISUALIZATION_SPEC.md`, `BPS_WAVE_3B_VISUALIZATION_REPORT.md`, `data/visualizations/geographic/README.md`, `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`

---

## 1. Prinsip Baku Grafik dan Visualisasi

Seluruh grafik pada **Lampung Insight** (berbasis **Apache ECharts** modular) dan peta tematik (**Leaflet** tanpa *basemap* eksternal) wajib mematuhi sembilan standar berikut:

1. **Pemilihan Jenis Grafik yang Tepat:**
   - Tren waktu (`2021–2025`) → *Line Chart* (dengan pita *min–maks* observasi berlabel *"bukan interval kepercayaan"*).
   - Peringkat `15` wilayah berentang lebar (Kemiskinan, RLS) → *Horizontal Bar Chart* mulai dari `0`.
   - Peringkat `15` wilayah berentang sangat sempit (UHH `74,16–75,86` tahun) → *Cleveland Dot Plot* dengan skala kontekstual berlabel jelas (mengikuti Wave 3B `02_regional_ranking_2025.png`).
   - Perubahan absolut `2021–2025` → *Diverging Lollipop Chart* dari garis vertikal `0,00`.
   - Rentang antarwilayah (`max–min gap`) → *Zero-Baseline Line Chart* dengan penanda belah ketupat (`◇`).
   - Hubungan dua indikator → *Scatter Plot* **tanpa garis tren regresi inferensial**, membedakan tahun/tanda IQR via bentuk simbol.
   - Uji sensitivitas korelasi → *Horizontal Dumbbell Chart* melintasi garis nol `0,0`.
   - Distribusi geografis `2025` → *Choropleth Map* 5 kelas *Fisher–Jenks* (ambang eksak Wave 3C.3).
2. **Larangan Skala Menyesatkan:** Grafik batang selalu dimulai dari `0`; apabila grafik garis atau *dot plot* memakai sumbu Y/X non-nol (khususnya UHH), wajib menampilkan lencana pengungkapan skala di atas kanvas grafik.
3. **Keterbacaan Sumbu & Label Wilayah:** Label 15 nama kabupaten/kota tidak pernah dipotong (*no truncation/ellipsis*) dan tidak pernah dimiringkan secara ekstrem.
4. **Kejelasan Satuan:** Satuan (`%`, `poin persentase / pp`, `Tahun`) wajib muncul di subjudul grafik, sumbu/tooltip, dan header tabel.
5. **Atribusi Sumber Permanen:** Setiap grafik dan peta wajib memiliki kaki `SourceAttribution` mencantumkan sumber BPS (`domain 1800`, `var_id`), tahun referensi, dan tautan `/metodologi`.
6. **Konsistensi Warna:** Biru `#2875B8` (Kemiskinan), Hijau `#16865A` (Pendidikan), Amber `#D99A35` / Dark Amber `#8A5A0A` (Kesehatan), Navy `#102B46` (rata-rata referensi & seleksi). Dilarang memakai pewarnaan merah–hijau normatif pada peta.
7. **Bebas Dekorasi Berlebihan:** Nol efek 3D, nol bayangan batang, nol latar belakang bergambar, nol animasi memantul.
8. **Tooltip Informatif & Terstruktur:** Menampilkan nama wilayah/entitas, tahun, nilai 2 desimal asli + satuan, serta konteks komparatif (peringkat/selisih terhadap rata-rata 15 wilayah).
9. **Ramah Layar Seluler:** Tinggi kanvas adaptif, legenda pindah ke bawah di `< 768px`, dan setiap grafik menyediakan tombol **"Lihat Tabel Data"** tepat di bawahnya.

---

## 2. Standar Pemformatan Angka Bahasa Indonesia (*Indonesian Number Formatting*)

Seluruh angka di antarmuka menggunakan lokal **`id-ID`** (koma `,` sebagai pemisah desimal; titik `.` sebagai pemisah ribuan):

| Jenis Nilai | Contoh Sumber (CSV) | Tampilan UI Standar | Aturan Presisi |
|---|---|---|---|
| **Kemiskinan (Observasi & Ringkasan)** | `15.78` / `10.10` / `10.729067` | `15,78%` · `10,10%` · `10,73%` | Observasi kabupaten/kota wajib mempertahankan **2 desimal asli** (termasuk nol akhir `10,10%`). Rata-rata sederhana boleh dibulatkan 2 desimal pada label kartu, dengan nilai sumber utuh tetap disimpan di data. |
| **Perubahan Kemiskinan** | `-2.601333` / `-4.18` | `−2,60 pp` · `−4,18 pp` | Selalu pakai tanda minus tipografis (`−`) dan satuan **`pp` (poin persentase)**, bukan `%`. |
| **Pendidikan / RLS** | `8.346133` / `11.19` | `8,35 tahun` · `11,19 tahun` | 2 desimal + kata `tahun` (atau `Tahun` di header). |
| **Kesehatan / UHH (LF SP2020)** | `74.119200` / `75.86` | `74,12 tahun` · `75,86 tahun` | 2 desimal + kata `tahun`. |
| **Koefisien Korelasi (`r` / `ρ`)** | `-0.436123` / `0.676533` | `−0,436` (3 desimal di grafik) / `−0,4361` (4 desimal di tabel) | Selalu tampilkan tanda `+` atau `−` eksplisit. |
| **Nilai `p-value`** | `0.0000918` / `0.05525` | `p < 0,001` / `p = 0,055` | Tidak pernah ditampilkan sebagai `p = 0,000`. |
| **Nilai Hilang (Jika Terjadi di Masa Depan)** | `null` / kosong | `Tidak tersedia` (`—`) | **Dilarang keras** dikonversi menjadi `0` atau `0,00`. |

---

## 3. Enam Status Visualisasi Grafik (*Chart States*)

| Status | Kondisi | Spesifikasi Visual & Perilaku |
|---|---|---|
| **1. Loading** | Bundel ECharts/JSON sedang dimuat | *Skeleton* persegi bertinggi sama persis dengan grafik target (`340px`/`520px`) agar `CLS ≤ 0,10` + label `aria-busy="true"`. |
| **2. No Data** | Kombinasi filter pengguna tidak memiliki observasi (mis. `< 2` wilayah di perbandingan) | Area berbatas putus-putus `#94A6B8`, ikon grafik netral, pesan penyebab jelas, dan tombol *"Reset Pilihan"*. |
| **3. Error** | Gagal memuat data/kanvas | *Error Alert* terisolasi di dalam kartu grafik + tombol *"Muat Ulang"* + tautan *"Lihat Tabel Data"*. |
| **4. Hover** | Kursor melayang di atas titik/batang/poligon | Sorot seri aktif (`opacity: 1,0`), redupkan seri non-aktif secara halus (`opacity: 0,35`), tampilkan tooltip kontras tinggi + garis bantu (*crosshair*) vertikal pada grafik garis. |
| **5. Selected** | Pengguna mengklik batang/wilayah/legenda | Kunci sorotan seri/wilayah terpilih dengan batas tegas `#102B46` dan tampilkan indikator filter aktif + tombol *"Hapus Seleksi"*. |
| **6. Filtered** | Filter tahun (`2021–2025`), wilayah (`1–5`), atau kelas peta aktif | Perbarui subjudul grafik secara dinamis menampilkan filter aktif (mis. *"Tahun Terpilih: 2023"*) serta tampilkan chip filter dengan tombol reset cepat. |

---

## 4. Standar Tabel Data (*Data Tables Standard*)

- **Struktur Kolom:** Header memuat **Nama Kolom + Satuan dalam tanda kurung** (mis. `2025 (%)`, `Δ 2021–2025 (pp)`, `RLS 2025 (Tahun)`).
- **Label Wilayah:** Menggunakan nama kanonik konsisten (`Bandar Lampung`, `Metro`, `Tulang Bawang`, dst.) dan menampilkan kategori (`Kabupaten`/`Kota`) atau kode 4-digit BPS bila relevan.
- **Pengurutan (*Sorting*):** Setiap kolom numerik, peringkat, dan nama wilayah mendukung klik sortir naik/turun (`aria-sort="ascending|descending|none"`).
- **Perilaku Responsif:** Wadah tabel menggunakan `overflow-x: auto` dengan kolom identitas `Kabupaten/Kota` menempel di kiri (`position: sticky; left: 0`) dan indikator bayangan kanan halus saat masih ada kolom yang bisa digulir.
- **Sumber & Unduhan:** Setiap tabel utama menyertakan baris sumber BPS di bagian bawah serta tombol pintas **"Unduh CSV"** yang mengunduh berkas terproses terkait.

---

## 5. Standar Interaksi Unduhan (*Download Interactions — Keputusan Gate 1 #2*)

Setiap kontrol unduhan menyajikan empat aksi yang transparan dan hanya menawarkan berkas yang benar-benar tersedia di rilis v1:

| Aksi | Perilaku & Berkas yang Didukung di v1 | Larangan Ketat |
|---|---|---|
| **Unduh CSV** | Mengunduh langsung berkas CSV terproses UTF-8 (`lampung_insight_dataset.csv`, `kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv`, `lampung_indicator_2025_joined.csv`, atau CSV analitik terproses) lengkap dengan label ukuran berkas (`KB`) & tahun `2021–2025`. | Dilarang mengekspor/menautkan `data/raw/*.json` atau kredensial. |
| **Unduh GeoJSON (2025)** | Tersedia khusus pada halaman Kemiskinan, Pendidikan, Kesehatan, Peta Interaktif, dan Metodologi untuk `lampung_poverty_2025.geojson`, `lampung_education_2025.geojson`, dan `lampung_health_2025.geojson` (`~1,69 MB`, tahun `2025`). | Dilarang menawarkan unduhan GeoJSON `2021–2024` (belum tersedia). |
| **Lihat Sumber** | Membuka rujukan langsung halaman resmi BPS (`lampung.bps.go.id` / `sig.bps.go.id/peta-wilkerstat`) di tab baru (`noopener noreferrer`). | Tidak menyiratkan afiliasi/endorsement BPS. |
| **Lihat Metodologi** | Mengarahkan ke jangkar spesifik di `/metodologi` (mis. `#definisi`, `#geospasial`, `#statistik`). | — |
