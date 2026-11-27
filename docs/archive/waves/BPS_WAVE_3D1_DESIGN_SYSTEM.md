# Sistem Desain Visual (*Visual Design System*) — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_DESIGN_SYSTEM.md`  
**Fase:** Wave 3D.1 — Fase 6 (Visual Design System)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3A_VISUALIZATION_SPEC.md`, `BPS_WAVE_3B_VISUALIZATION_REPORT.md`, `data/visualizations/geographic/README.md`, `BPS_WAVE_3D1_UX_SPECIFICATION.md`  
**Batasan Ruang Lingkup:** Dokumen ini mendefinisikan token desain, tipografi, tata letak, gaya grafik/peta, dan spesifikasi komponen secara konseptual. Tidak ada komponen frontend atau kode CSS/React yang dibuat pada fase ini.

---

## 1. Prinsip Desain Visual

Sistem desain **Lampung Insight** menerjemahkan identitas visual tervalidasi Wave 3A dan Wave 3C.3 ke dalam antarmuka web modern yang berfokus pada kejelasan statistik:

1. **Profesional dan Editorial:** Terinspirasi oleh standar publikasi statistik modern—ruang napas lega, tipografi presisi, dan hierarki yang tenang.
2. **Modern dan Minimalis:** Permukaan bersih berbasis abu-abu terang (`#F4F7FA`) dan putih (`#FFFFFF`) agar mata pembaca langsung tertuju pada data, bukan dekorasi.
3. **Berpusat pada Data (*Data-Centric*):** Angka menggunakan *tabular numerals* (`tabular-nums`) agar kolom angka dan label sumbu selalu sejajar vertikal.
4. **Aksesibel (WCAG 2.2 AA):** Kontras teks minimal `4,5:1` (teks normal) dan `3,0:1` (teks besar/elemen UI), tanpa mengandalkan warna semata untuk membedakan data.
5. **Konsisten Lintas Indikator:** Setiap indikator memegang satu warna jangkar (*anchor hue*) yang konsisten mulai dari kartu Beranda, grafik tren/peringkat, hingga peta koroplet.
6. **Ramah Seluler (*Mobile-Friendly*):** Target sentuh minimal `44 × 44 px`, tabel tidak merusak lebar layar, dan hierarki responsif rapi.
7. **Larangan Visual:** Menghindari gradasi warna mencolok, animasi berlebihan (*bouncy/parallax*), latar bertekstur, grafik 3D, maupun diagram dekoratif (*donut/gauge* hiasan) yang mengurangi akurasi baca.

---

## 2. Sistem Warna (*Color Tokens*)

### 2.1 Warna Utama dan Sekunder (Berbasis Palet Disetujui Wave 3A)

| Token | Nama | Hex | Peran Utama |
|---|---|---|---|
| `color.brand.navy` | **Navy (Primary)** | `#102B46` | Header/merek utama, judul H1/H2, tombol aksi utama, batas poligon terpilih, garis rata-rata referensi |
| `color.brand.navyHover` | Navy Hover | `#1A3E63` | Status *hover* tombol utama dan tautan gelap |
| `color.indicator.poverty` | **Blue (Kemiskinan)** | `#2875B8` | Aksen utama halaman & grafik *Persentase Penduduk Miskin*, tautan interaktif |
| `color.indicator.education` | **Green (Pendidikan)** | `#16865A` | Aksen utama halaman & grafik *Rata-rata Lama Sekolah (RLS)* |
| `color.indicator.health` | **Amber (Kesehatan)** | `#D99A35` | Aksen visual/batang/garis *Umur Harapan Hidup (UHH)* |
| `color.indicator.healthText` | Dark Amber (Teks Aksesibel) | `#8A5A0A` | Varian teks & label UHH di atas latar putih/terang agar memenuhi kontras WCAG AA (`> 5,8:1`) |

> **Catatan Kontras Penting:** Warna `Amber #D99A35` dari Wave 3A memiliki rasio kontras sekitar `2,5:1` di atas putih (`#FFFFFF`). Oleh karena itu, `#D99A35` **hanya digunakan** untuk elemen grafis non-teks (garis/batang/lencana latar lembut dengan teks gelap `#102B46`), sedangkan teks berwarna amber di atas latar putih wajib memakai `#8A5A0A` atau `#683D05`.

### 2.2 Warna Latar, Permukaan, dan Garis (*Background & Surface Tokens*)

| Token | Hex | Penggunaan |
|---|---|---|
| `color.bg.canvas` | `#F4F7FA` | Latar utama halaman (*Light Gray* Wave 3A) |
| `color.bg.surface` | `#FFFFFF` | Permukaan kartu, wadah grafik, panel detail, header navigasi |
| `color.bg.subtle` | `#EDF2F7` | Baris kepala tabel, latar *tab* tidak aktif, blok kode/sitasi |
| `color.bg.mapSea` | `#EAF2F8` | Latar perairan kanvas peta koroplet (konsisten Wave 3C.3) |
| `color.border.default` | `#D7E0E8` | Garis tepi kartu, pembatas tabel, *gridline* grafik |
| `color.border.strong` | `#94A6B8` | Batas input formulir, batas fokus sekunder |

### 2.3 Warna Teks (*Text Tokens* & Verifikasi Kontras)

| Token | Hex | Peran | Estimasi Rasio Kontras di `#FFFFFF` / `#F4F7FA` | Status WCAG 2.2 AA |
|---|---|---|---|---|
| `color.text.heading` | `#102B46` | Judul utama (`H1`–`H3`), angka KPI | `14,6:1` / `13,6:1` | Lolos AAA |
| `color.text.primary` | `#263746` | Teks isi utama (*Dark Gray* Wave 3A) | `12,1:1` / `11,3:1` | Lolos AAA |
| `color.text.secondary` | `#526575` | Subjudul, metadata, label sumbu, teks kaki komponen | `6,0:1` / `5,6:1` | Lolos AA |
| `color.text.inverse` | `#FFFFFF` | Teks di atas tombol/header `#102B46` atau poligon kelas `K4–K5` | `14,6:1` (di `#102B46`) | Lolos AAA |
| `color.text.link` | `#1E5D94` | Tautan teks pada paragraf (lebih gelap dari `#2875B8` untuk kontras tinggi) | `6,8:1` / `6,3:1` | Lolos AA |

### 2.4 Warna Semantik (*Semantic UI Tokens — Non-Grafik*)

Warna semantik digunakan untuk pesan sistem antarmuka (status validasi, peringatan metodologi, galat pemuatan) dan **tidak** digunakan sebagai pewarnaan merah–hijau normatif pada peta koroplet:

| Status | Latar Lembut | Garis Tepi | Teks / Ikon | Penggunaan |
|---|---|---|---|---|
| **Info** | `#EBF4FB` | `#9DC4E4` | `#164B78` | Kotak info periode data statis 2021–2025 & batas peta 2025 |
| **Success** | `#E8F6F0` | `#97D3BA` | `#0F5E3F` | Umpan balik *"Sitasi tersalin"* atau status validasi data lolos |
| **Warning** | `#FDF6E7` | `#E8C47A` | `#7A4E08` | Peringatan metodologis non-kausalitas & *disclaimer* Wilkerstat |
| **Error** | `#FDF0EF` | `#E6A9A4` | `#9B2C24` | Pesan galat pemuatan data atau input tidak valid |

---

## 3. Tipografi (*Typography System*)

### 3.1 Keluarga Huruf (*Font Stack*)

- **Heading / Display (`font.heading`):** `'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif` — modern, geometris bersih, berwibawa untuk judul bagian dan angka KPI besar.
- **Body / UI / Tabel (`font.body`):** `'Inter', 'Segoe UI', Arial, sans-serif` — keterbacaan optimal pada ukuran kecil, label sumbu grafik, dan tabel padat.
- **Monospace / Kode Wilayah (`font.mono`):** `ui-monospace, 'Cascadia Mono', Consolas, monospace` — untuk kode BPS (`1871`), kode PUM (`18.71`), `var_id`, dan hash SHA-256 pada halaman Metodologi.
- **Strategi Pemuatan:** Di-host secara mandiri (*self-hosted* via `next/font/google` saat build) agar tidak bergantung pada permintaan runtime ke server font eksternal dan meminimalkan *Cumulative Layout Shift (CLS)*. `Segoe UI` tetap menjadi *fallback* resmi yang konsisten dengan visualisasi Wave 3B & 3C.3.
- **Angka Tabular Wajib:** Seluruh kartu KPI, tabel statistik, legenda kelas, dan tooltip menerapkan `font-variant-numeric: tabular-nums`.

### 3.2 Skala Tipografi (*Type Scale*)

| Token | Ukuran (Desktop / Mobile) | *Line Height* | *Font Weight* | Penggunaan |
|---|---|---|---|---|
| `type.kpi` | `36px` / `30px` | `1,15` | `700` (Bold) | Angka utama pada Kartu Ringkasan Indikator |
| `type.h1` | `32px` / `26px` | `1,25` | `700` (Bold) | Judul utama halaman (`H1`) |
| `type.h2` | `24px` / `20px` | `1,30` | `700` (Bold) | Judul bagian utama (`H2`) |
| `type.h3` | `18px` / `17px` | `1,35` | `600` (SemiBold) | Judul kartu grafik, subbagian (`H3`) |
| `type.bodyLg` | `16px` / `16px` | `1,60` | `400` (Regular) | Paragraf pengantar Hero dan narasi metodologi |
| `type.body` | `15px` / `15px` | `1,60` | `400` (Regular) | Teks isi standar, deskripsi indikator |
| `type.bodySm` | `14px` / `14px` | `1,50` | `400–500` | Sel tabel, isi tooltip, kontrol filter |
| `type.caption` | `12px` / `12px` | `1,45` | `500` (Medium) | Label sumbu grafik, catatan sumber/atribusi, lencana |

---

## 4. Spasi, Sudut, Bayangan, dan Grid Responsif

### 4.1 Skala Spasi (*Spacing Scale* — Basis `4px`)

| Token | Nilai | Penggunaan Tipikal |
|---|---|---|
| `space.1` | `4px` | Jarak ikon dengan label teks mikro |
| `space.2` | `8px` | Jarak antar lencana (*badge*), padding vertikal elemen padat |
| `space.3` | `12px` | Jarak elemen di dalam tooltip dan kontrol form |
| `space.4` | `16px` | Padding standar sel tabel, jarak antar elemen kartu (mobile) |
| `space.6` | `24px` | Padding dalam kartu grafik/KPI, gutter grid desktop |
| `space.8` | `32px` | Jarak antar subbagian konten |
| `space.12` | `48px` | Jarak antar pita bagian utama (*section spacing*) |
| `space.16` | `64px` | Padding vertikal Hero dan pemisah sebelum Footer |

### 4.2 Radius Sudut (*Border Radius*) dan Elevasi (*Shadows*)

- **Radius Sudut:**
  - `radius.sm`: `4px` — lencana (*badge*), kotak warna legenda peta, tombol mikro.
  - `radius.md`: `8px` — tombol standar, input/dropdown, tooltip, kotak peringatan.
  - `radius.lg`: `12px` — kartu KPI, wadah grafik, panel detail peta.
  - `radius.pill`: `9999px` — chip pemilih wilayah perbandingan, *segmented tab*.
- **Bayangan (*Elevation Shadows* — sangat halus, mengutamakan garis tepi `#D7E0E8`):**
  - `shadow.none`: `none` — kartu statis standar (berbatas `1px solid #D7E0E8`).
  - `shadow.sm`: `0 1px 2px rgba(16, 43, 70, 0.06)` — kartu interaktif dan bilah navigasi *sticky*.
  - `shadow.md`: `0 6px 18px rgba(16, 43, 70, 0.10)` — *popover* dropdown, tooltip mengambang, laci mobile.

### 4.3 Sistem Grid, Lebar Kontainer, dan *Breakpoints*

| Breakpoint | Rentang Lebar Layar | Kolom Grid | Gutter | Lebar Kontainer Maksimal |
|---|---|---:|---:|---|
| **Mobile (`base`)** | `< 640px` | `4` kolom | `16px` | `100%` (padding tepi `16px`) |
| **Mobile Large (`sm`)** | `640px – 767px` | `4` kolom | `16px` | `100%` (padding tepi `20px`) |
| **Tablet (`md`)** | `768px – 1023px` | `8` kolom | `20px` | `100%` (padding tepi `24px`) |
| **Laptop (`lg`)** | `1024px – 1279px` | `12` kolom | `24px` | `1280px` (padding tepi `32px`) |
| **Desktop (`xl`)** | `1280px – 1439px` | `12` kolom | `24px` | `1280px` (editorial) / `1440px` (`Peta Interaktif`) |
| **Wide (`2xl`)** | `≥ 1440px` | `12` kolom | `24px` | `1280px` (editorial) / `1440px` (`Peta Interaktif`) |

*(Untuk paragraf panjang di `/metodologi`, lebar baca optimal dibatasi pada `65–75` karakter / `~720px` agar tidak melelahkan mata).*

---

## 5. Gaya Visualisasi Grafik dan Peta (*Data Visualization Styling*)

### 5.1 Gaya Grafik Statistik (*Chart Styling*)

- **Latar wadah grafik:** `#FFFFFF` dengan batas `1px solid #D7E0E8` dan `padding: 24px` (desktop) / `16px` (mobile).
- **Garis kisi (*Gridlines*):** Hanya horizontal pada grafik garis dan hanya vertikal pada grafik batang horizontal; warna `#E6EDF3` (`1px solid`), tanpa kotak pembatas penuh (*clean open axes*).
- **Sumbu & Label:** Warna teks `#526575`, ukuran `12px`, `tabular-nums`, satuan ditulis jelas di judul sumbu atau subjudul grafik.
- **Garis Referensi Rata-rata 15 Wilayah:** Warna `#102B46`, gaya putus-putus (*dashed* `5,4`), ketebalan `2px`, disertai label langsung *"Rata-rata sederhana 15 kab./kota"*.
- **Palet Multi-Seri Perbandingan Wilayah (maks. 4–5 wilayah):** Menggunakan kombinasi warna dengan keterpisahan luminansi & pembeda simbol titik (lingkaran, persegi, segitiga, belah ketupat):
  1. `#2875B8` (Biru) — lingkaran penuh
  2. `#16865A` (Hijau) — persegi penuh
  3. `#B67617` (Oker/Amber gelap) — segitiga
  4. `#7A4E9D` (Ungu editorial sekunder, khusus multi-seri perbandingan) — belah ketupat
  5. `#334E68` (Slate Navy) — lingkaran berongga
- **Penanda Observasi Bertanda IQR (Scatter Plot):** Observasi umum = lingkaran `#2875B8` (opasitas `0,75`); observasi bertanda IQR valid (Bandar Lampung & Metro pada RLS; Metro 2024–2025 pada UHH) = belah ketupat `#B67617` berbatas `#102B46` (`1,5px`) + legenda tekstual eksplisit.
- **Aturan Sumbu Nol:** Grafik batang peringkat Kemiskinan dan RLS wajib mulai dari `0`. Untuk tren UHH (`73,40–75,86` tahun), grafik garis diizinkan memakai rentang kontekstual (`73,0–76,5`) **hanya jika** disertai lencana visual *"Skala sumbu Y dimulai dari 73,0 tahun untuk memperjelas variasi antarwilayah"*.

### 5.2 Gaya Peta Koroplet (*Map Styling — Konsisten Wave 3C.3*)

- **Palet *Sequential* 5 Kelas (*Fisher–Jenks* `K1` → `K5`, terang = angka rendah, gelap = angka tinggi):**
  - **Kemiskinan (Biru):** `K1 #E3EFF8` · `K2 #ABD0EB` · `K3 #5FA2D3` · `K4 #2875B8` · `K5 #0F385E`
  - **Pendidikan / RLS (Hijau):** `K1 #E2F3EC` · `K2 #A6DBC5` · `K3 #52B38C` · `K4 #16865A` · `K5 #0A472F`
  - **Kesehatan / UHH (Amber/Oker):** `K1 #FBF0D9` · `K2 #F1CF8A` · `K3 #DA9F39` · `K4 #AC6D11` · `K5 #683D05`
- **Batas Poligon:** Default `#FFFFFF` (`1,2px`) untuk memisahkan 15 wilayah secara bersih di atas latar perairan `#EAF2F8`; status *hover* = batas `#102B46` (`2,2px`); status terpilih (*selected*) = batas `#102B46` (`3px`) dengan efek pengurangan opasitas lembut (`0,75`) pada poligon lain agar fokus spasial menonjol.
- **Legenda Peta:** Bar horizontal 5 segmen terpisah (masing-masing menampilkan kotak warna, kode `K1`–`K5`, rentang 2 desimal, dan jumlah wilayah dalam tanda kurung) yang dapat diklik untuk menyaring sorotan poligon.

---

## 6. Spesifikasi Komponen Antarmuka (*UI Component Specs*)

| Komponen | Variasi & Anatomi | Status Interaksi (*States*) |
|---|---|---|
| **Buttons** | - **Primary:** Latar `#102B46`, teks `#FFFFFF`, radius `8px`, tinggi min `44px`.<br>- **Secondary:** Latar `#FFFFFF`, batas `1px solid #102B46`, teks `#102B46`.<br>- **Ghost/Link:** Transparan, teks `#1E5D94`, garis bawah saat *hover*. | *Hover* (penggelapan 1 tingkat), *Focus-visible* (`2px solid #2875B8` + `offset 2px`), *Active*, *Disabled* (opasitas `0,45`, kursor `not-allowed`). |
| **Navigation** | Bilah atas *sticky* (`height: 64px`), latar `#FFFFFF`, batas bawah `1px solid #D7E0E8`. Tautan aktif ditandai teks `#102B46` *SemiBold* + garis bawah aksen `3px #2875B8`. | *Hover* latar `#F4F7FA`, *Active* (`aria-current="page"`), fokus keyboard kontras tinggi, laci mobile geser halus tanpa jebakan fokus (*focus trap*). |
| **Cards** | - **KPI Card:** Bilah aksen kiri/atas `4px` sesuai warna indikator, label indikator, angka `type.kpi`, lencana perubahan 2021–2025, catatan rata-rata sederhana.<br>- **Chart Card:** Header judul + subjudul satuan + kontrol filter, area kanvas, kaki sumber/atribusi.<br>- **Callout Card:** Ikon + teks semantik (Info/Warning). | Kartu klikable (di Beranda) memiliki *hover* batas `#2875B8` + `shadow.sm` dan seluruh area kartu dapat difokuskan via keyboard. |
| **Tables** | Header `#EDF2F7`, teks `13px SemiBold`, garis pemisah horizontal `1px solid #D7E0E8`. Kolom teks rata kiri; kolom numerik & peringkat rata kanan (`tabular-nums`). | *Hover* baris `#F4F7FA`, tombol sortir header berikon arah (`▲`/`▼`) + `aria-sort`, baris terpilih (pada tabel peta) berlatar `#EBF4FB` dengan aksen kiri `3px #2875B8`. |
| **Tooltips** | Permukaan `#102B46` teks `#FFFFFF` (atau `#FFFFFF` batas `#102B46` untuk tooltip multi-baris kompleks), `max-width: 280px`, `padding: 12px`, `shadow.md`, `radius.md`. | Muncul halus (`≤ 120ms`, menghormati `prefers-reduced-motion`), tidak menutupi titik/poligon aktif, dan dapat ditutup dengan tombol `Escape`. |
| **Loading States** | *Skeleton blocks* abu-abu `#E6EDF3` dengan tinggi tetap sesuai komponen aslinya (kartu KPI, wadah grafik `360px`, kanvas peta `520px`) untuk menjaga `CLS ≈ 0`. | Animasi denyut lembut (`pulse`) yang otomatis nonaktif jika pengguna mengaktifkan `prefers-reduced-motion`. |
| **Empty States** | Wadah berbatas putus-putus `#D7E0E8`, ikon netral `#526575`, pesan 1–2 kalimat yang menjelaskan penyebab kosong, dan 1 tombol aksi pemulihan (*Reset Filter* / *Gunakan Contoh*). | Fokus keyboard langsung tersedia pada tombol pemulihan. |
