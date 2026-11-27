# Spesifikasi Tata Letak Global Situs Web — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md`  
**Fase:** Wave 3D.2 — Fase 4 (Global Website Layout)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md`, `BPS_WAVE_3D2_VISUAL_DIRECTION.md`, `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`  
**Kepatuhan Gate 1:** Mengunci identitas produk independen, teks footer wajib, tanpa analitik pengunjung v1, dan arah *static-first* Cloudflare Pages.

---

## 1. Anatomi Kerangka Halaman Global (*App Shell*)

Seluruh 7 halaman **Lampung Insight** berbagi kerangka global (*shell*) yang konsisten sehingga orientasi pengguna tidak pernah hilang saat berpindah halaman:

```text
+------------------------------------------------------------------------------+
| [Skip Link: "Lewati ke konten utama" — muncul saat fokus keyboard Tab]       |
+------------------------------------------------------------------------------+
| GLOBAL HEADER (Sticky · Tinggi 64px · Latar #FFFFFF · Batas #D7E0E8)        |
| [Lampung Insight]  Beranda | Kemiskinan | Pendidikan | Kesehatan |           |
|                    Peta Interaktif | Analisis Data | Metodologi  [Jelajahi]  |
+------------------------------------------------------------------------------+
| GLOBAL DATA CONTEXT STRIP (Tinggi 36px · Latar #EDF2F7 · Opsional ringkas)   |
| Data Resmi BPS Prov. Lampung · Periode Tabular: 2021-2025 · Peta: 2025 ·     |
| Verifikasi Terakhir: 26 Nov 2026 (Data Statis Terjadwal, Bukan Real-Time)    |
+------------------------------------------------------------------------------+
| BREADCRUMB (Hanya pada 6 halaman selain Beranda · Tinggi 32px)               |
+------------------------------------------------------------------------------+
|                                                                              |
| <main id="konten-utama">  KONTEN SPESIFIK HALAMAN                            |
|   Kontainer: 1280px (6 halaman) | 1440px (Peta Interaktif)                   |
| </main>                                                                      |
|                                                                              |
+------------------------------------------------------------------------------+
| GLOBAL FOOTER (Latar #FFFFFF · Batas Atas 2px #102B46)                       |
| Kolom 1: Identitas Produk & Deskripsi Independen Wajib Gate 1                |
| Kolom 2: Navigasi 7 Halaman + Tautan Cepat Unduhan Data                      |
| Kolom 3: Atribusi BPS, Informasi Pembaruan Data & Kontak Netral              |
| Baris Bawah: Pernyataan Hak Cipta Netral · Tanpa Pelacakan Pengunjung (v1)   |
+------------------------------------------------------------------------------+
```

---

## 2. Spesifikasi Header Global

- **Dimensi & Posisi:** Tinggi tetap `64px` (desktop/tablet/mobile) agar tidak menyita ruang vertikal berlebih; `position: sticky; top: 0; z-index: 40`; latar `#FFFFFF` dengan batas bawah `1px solid #D7E0E8` dan `shadow Level 1` saat halaman digulir `> 8px`.
- **Sisi Kiri — Wordmark Identitas:**
  - Teks `Plus Jakarta Sans Bold 18px` warna `#102B46` bertuliskan **Lampung Insight** disertai penanda geometris minimalis (ikon kotak garis 3 batang/siluet abstrak 20×20px warna `#102B46` & `#2875B8` — **bukan** logo BPS dan **bukan** lambang resmi pemerintah daerah).
  - Klik wordmark selalu mengarah ke `/` (`Beranda`) dengan `aria-label="Lampung Insight — Kembali ke Beranda"`.
- **Tengah — Navigasi Utama (7 Destinasi Disetujui):**
  - `Beranda` (`/`)
  - `Kemiskinan` (`/kemiskinan`)
  - `Pendidikan` (`/pendidikan`)
  - `Kesehatan` (`/kesehatan`)
  - `Peta Interaktif` (`/peta-interaktif`)
  - `Analisis Data` (`/analisis-data`)
  - `Metodologi` (`/metodologi`)
- **Sisi Kanan — Titik Masuk Eksplorasi Data (*Data Exploration Entry Point*):**
  - Pada Desktop lebar (`≥ 1280px`): tombol aksi ringkas (*Secondary/Outline* kecil, tinggi `36px`) **"Peta 2025"** atau **"Bandingkan"** (saat berada di luar `/peta-interaktif` mengarah ke `/peta-interaktif`, atau saat berada di `/peta-interaktif` berubah menjadi **"Analisis Data"**) agar pengguna selalu punya pintasan eksplorasi 1 klik tanpa menduplikasi menu secara berlebihan.
  - Pada Laptop (`1024–1279px`): tombol kanan disembunyikan otomatis agar ke-7 tautan navigasi tetap tampil satu baris lega tanpa terpotong.
- **Indikator Halaman Aktif:** Teks `#102B46` (`font-weight: 600`), latar lembut `#EBF4FB` (atau garis bawah tegas `3px` berwarna sesuai halaman: `#2875B8` untuk Beranda/Kemiskinan/Peta/Analisis/Metodologi, `#16865A` untuk Pendidikan, `#8A5A0A` untuk Kesehatan), serta atribut `aria-current="page"`.

---

## 3. Perilaku Navigasi Desktop, Tablet, dan Mobile

| Ukuran Layar | Perilaku Navigasi |
|---|---|
| **Desktop (`≥ 1280px`)** | Wordmark + 7 tautan utama satu baris penuh + tombol pintas eksplorasi di kanan. |
| **Laptop (`1024–1279px`)** | Wordmark + 7 tautan utama satu baris penuh (`font-size: 14px`, padding horizontal `10px`). |
| **Tablet (`768–1023px`)** | Wordmark di kiri + 4 tautan inti langsung (`Beranda`, `Peta Interaktif`, `Analisis Data`, `Metodologi`) + tombol dropdown `Indikator ▾` (membuka `Kemiskinan`, `Pendidikan`, `Kesehatan`) ATAU tombol `☰ Menu` yang membuka drawer 7 tautan. *(Direkomendasikan tombol `☰ Menu` dengan label "Menu" pada `< 1024px` untuk konsistensi penuh dan ruang sentuh `44×44px`)*. |
| **Mobile (`< 768px`)** | Wordmark di kiri + tombol `☰ Menu` (`44×44px`) di kanan. Saat diklik, membuka *slide-over drawer* dari sisi kanan berisi: judul *"Navigasi Lampung Insight"*, 7 tautan bertumpuk (`min-height: 48px` per item, indikator garis kiri `4px` pada halaman aktif), ringkasan periode data (`2021–2025 · Peta 2025`), dan tombol tutup `×`. |

---

## 4. Spesifikasi Footer Global (Terkunci *Approval Gate 1*)

Footer menggunakan identitas penerbit yang **netral dan independen** (tidak mengarang nama instansi, perusahaan, universitas, atau dinas pemerintah) serta menampilkan teks wajib Keputusan 1 secara persis:

### Struktur 3 Kolom (Desktop `≥ 1024px` → 1 Kolom Mobile)

1. **Kolom 1 (Lebar 45%) — Identitas Produk & Deskripsi Independen:**
   - Judul: **Lampung Insight**
   - Subjudul identitas: *Independent Regional Data Visualization Platform*
   - Teks deskripsi wajib (persis Keputusan Gate 1 #1):  
     > *"Lampung Insight merupakan platform independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung yang menggunakan data resmi dari Badan Pusat Statistik (BPS)."*
   - Catatan non-afiliasi: *"Bukan situs web resmi dan tidak berafiliasi atau mendapat dukungan kelembagaan dari Badan Pusat Statistik maupun pemerintah daerah."*
2. **Kolom 2 (Lebar 25%) — Navigasi & Akses Data:**
   - Daftar tautan ke seluruh 7 halaman (`Beranda`, `Kemiskinan`, `Pendidikan`, `Kesehatan`, `Peta Interaktif`, `Analisis Data`, `Metodologi & Sumber Data`).
   - Tautan pintas: *"Unduh Dataset Terproses"* (mengarah ke `/metodologi#unduhan`).
3. **Kolom 3 (Lebar 30%) — Atribusi Sumber, Pembaruan & Kontak:**
   - **Sumber Data Utama:** Badan Pusat Statistik Provinsi Lampung ([lampung.bps.go.id](https://lampung.bps.go.id)) & Peta Wilkerstat BPS RI ([sig.bps.go.id/peta-wilkerstat](https://sig.bps.go.id/peta-wilkerstat)).
   - **Informasi Data:** Cakupan tabular `2021–2025` (`15` kabupaten/kota); peta tervalidasi `2025`. Pembaruan dilakukan secara periodik mengikuti rilis resmi BPS (bukan *real-time*).
   - **Kontak:** `[Placeholder — Saluran kontak pengelola akan dicantumkan sebelum peluncuran publik]` *(ditandai jelas sebagai placeholder netral karena belum ada kontak terverifikasi)*.

### Baris Bawah Footer (*Legal & Privacy Bar*)
- Kiri: `© 2026 Lampung Insight — Independent Regional Data Visualization Platform. Seluruh data statistik bersumber dari BPS dengan atribusi penuh.`
- Kanan: `Privasi: Situs ini tidak menggunakan pelacakan atau analitik pengunjung (rilis v1).` *(mengunci Keputusan Gate 1 #5)*.

---

## 5. Konteks Data Global (*Global Data Context Pattern*)

Untuk menjaga akurasi lintas halaman, setiap elemen konteks data mengikuti pola seragam berikut:

| Atribut Konteks | Lokasi Tampil | Format Standar Wajib |
|---|---|---|
| **Periode Referensi & Kesegaran Data** | Pita konteks ringkas di bawah header (desktop) / lencana Hero & Footer | `Data BPS 2021–2025 · Peta 2025 · Terverifikasi: 26 Nov 2026 (Statis)` — **dilarang** memakai kata *"Live"*, *"Real-Time"*, atau *"Hari Ini"*. |
| **Satuan Indikator** | Judul sumbu, subjudul grafik, header kolom tabel, dan tooltip | Kemiskinan: `Persen (%)` (perubahan: `poin persentase / pp`); Pendidikan (RLS): `Tahun`; Kesehatan (UHH): `Tahun`. |
| **Sumber Data** | Komponen `SourceAttribution` di kaki setiap kartu/grafik/peta | `Sumber: BPS Provinsi Lampung (domain 1800, var_id <36/243/241>)` + atribusi Wilkerstat 2025 Periode 1 untuk komponen peta. |
| **Ketersediaan Data Geospasial** | Peta pratinjau, peta tertanam, dan `/peta-interaktif` | `Ketersediaan Peta: Tahun 2025 (15/15 kabupaten/kota). Data 2021–2024 tersedia pada grafik dan tabel.` |
