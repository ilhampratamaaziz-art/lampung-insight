# Spesifikasi Desain Responsif — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_RESPONSIVE_DESIGN_SPECIFICATION.md`  
**Fase:** Wave 3D.2 — Fase 13 (Responsive Design)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_DESIGN_SYSTEM.md`, `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`, `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`

---

## 1. Prinsip Responsif: Adaptasi Struktural, Bukan Sekadar Mengecilkan Layar

**Lampung Insight** dirancang *mobile-friendly* sejati di seluruh `7` halaman pada `4` kategori layar utama tanpa pernah menyembunyikan data penting, angka sumber, atau penyangkalan metodologis hanya karena layar berukuran kecil.

### Definisi Breakpoint Resmi (Konsisten Wave 3D.1)

| Kategori Layar | Rentang Lebar CSS | Breakpoint Tailwind | Viewport Uji QA Wajib |
|---|---|---|---|
| **1. Desktop** | `≥ 1280px` (`2xl ≥ 1440px`) | `xl` / `2xl` | `1440 × 900` px |
| **2. Laptop** | `1024px – 1279px` | `lg` | `1280 × 800` px (dan `1024 × 768`) |
| **3. Tablet** | `768px – 1023px` | `md` | `768 × 1024` px (potret) |
| **4. Mobile** | `< 768px` (`sm: 640px`) | `base` / `sm` | `375 × 812` px & `390 × 844` px |

---

## 2. Matriks Transformasi 11 Aspek Responsif Lintas 4 Kategori Layar

| Aspek Responsif | Desktop (`≥ 1280px`) | Laptop (`1024–1279px`) | Tablet (`768–1023px`) | Mobile (`< 768px`) |
|---|---|---|---|---|
| **1. Transformasi Navigasi** | Wordmark + 7 tautan 1 baris + tombol pintas kanan (`64px`) | Wordmark + 7 tautan 1 baris padat (`14px`); pintas kanan disembunyikan | Wordmark + tombol `☰ Menu` (`44×44px`) membuka *slide-over drawer* 7 tautan | Wordmark + tombol `☰ Menu` (`44×44px`) membuka *slide-over drawer* penuh tinggi layar |
| **2. Perilaku Kontainer** | `max-width: 1280px` (6 halaman) / `1440px` (`Peta Interaktif`), padding tepi `32px` | `max-width: 100%` (dibatasi `1280px`), padding tepi `24–32px` | `100%` lebar layar, padding tepi `24px` | `100%` lebar layar, padding tepi `16px`, **`0 px` *horizontal page overflow*** |
| **3. Perubahan Grid** | `12` kolom, gutter `24px`; Peta *split* 65/35; Metodologi *sidebar* 25/75 | `12` kolom, gutter `20–24px`; Peta *split* 60/40; Metodologi 25/75 | `8` kolom, gutter `20px`; Peta & Metodologi beralih ke susunan vertikal 1 kolom | `4` kolom, gutter `16px`; seluruh modul utama mengalir 1 kolom bersih |
| **4. Skala Tipografi** | Display `40px`, H1 `32px`, H2 `24px`, KPI `36px`, Body `15px` | Display `36px`, H1 `30px`, H2 `22px`, KPI `32px`, Body `15px` | Display `32px`, H1 `28px`, H2 `22px`, KPI `30px`, Body `15px` | Display `28px`, H1 `24px`, H2 `20px`, KPI `28px`, Body `15px` (tidak pernah `< 12px` untuk caption) |
| **5. Susunan Kartu** | KPI Beranda: `3` kol; KPI Indikator: `4` kol; Unduhan: `3` kol sejajar | KPI Beranda: `3` kol; KPI Indikator: `4` kol padat; Unduhan: `3` kol | KPI Beranda: `2+1` atau `3` padat; KPI Indikator: `2×2`; Unduhan: `2+1` | Seluruh kartu KPI, sorotan, dan kartu unduhan bertumpuk `1` kolom (`gap: 12–16px`) |
| **6. Penanganan *Overflow* Grafik** | Lebar penuh wadah kartu; label 15 wilayah di kiri batang (`width: 165px`) | Lebar penuh wadah; label 15 wilayah tetap utuh (`150px`) | Lebar penuh; grafik perbandingan 2–4 wilayah menjadi `2+1` panel | Legenda berpindah ke bawah grafik; pada batang horizontal `< 480px`, nama wilayah diletakkan rapi di atas batang tipis agar tidak terpotong; tersedia tombol *"Lihat Tabel Data"* |
| **7. Perilaku Tabel** | Seluruh kolom tampil tanpa gulir horizontal; baris `44px` | Seluruh kolom tampil rapi (padding sel `10px 12px`) | Wadah `overflow-x: auto` dengan kolom `Kabupaten/Kota` *sticky* di kiri + bayangan tepi kanan | Wadah `overflow-x: auto` + kolom `Kabupaten/Kota` *sticky* kiri (`max-width: 135px` wrap 2 baris) + petunjuk halus *"Geser tabel →"* |
| **8. Tinggi Peta (*Map Height*)** | `Peta Interaktif`: `560px`; Peta Tertanam/Beranda: `360–420px` | `Peta Interaktif`: `500px`; Peta Tertanam: `360px` | `Peta Interaktif`: `440px`; Peta Tertanam: `340px` | `Peta Interaktif`: `320px`; Peta Tertanam/Beranda: `260–300px`; legenda 5 kelas membungkus rapi 2 baris atau daftar vertikal ringkas di atas peta |
| **9. Tata Letak Filter** | 1 baris horizontal (`flex-row`, `gap: 12px`) di atas grafik/peta | 1–2 baris horizontal rapi | 2 baris terkelompok (indikator + tahun di baris 1; pencarian wilayah di baris 2) | Bertumpuk vertikal `width: 100%` (tinggi tiap kontrol `44px`); chip perbandingan wilayah dapat digulir/bungkus rapi |
| **10. Adaptasi Tooltip** | Mengikuti kursor (*hover*) dengan *auto-flip* tepi kanvas | Sama dengan Desktop | Muncul saat *tap* titik/poligon + tombol tutup kecil atau *tap* di luar | Pada layar sentuh, *tap* titik grafik mengunci tooltip di bagian atas kanvas (tidak tertutup jari); *tap* poligon peta langsung mengisi Panel/Drawer Detail Wilayah |
| **11. Ukuran Target Sentuh (*Touch Targets*)** | Min `40px` (tombol/tab), `44px` untuk CTA utama | Min `40–44px` | Wajib **`≥ 44 × 44 px`** dengan jarak antar tombol `≥ 8px` | Wajib **`≥ 44 × 44 px`** di seluruh tombol, tab, kontrol zoom peta, baris tabel klikable, dan pil pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`) |

---

## 3. Ringkasan Kepatuhan Data di Layar Kecil (*No Hidden Crucial Information*)

Pada viewport `375 × 812` px (Mobile), seluruh informasi kritis berikut **WAJIB TETAP TAMPIL** (tidak pernah disembunyikan dengan `display: none`):
1. Label **"Rata-rata sederhana 15 kabupaten/kota"** pada kartu KPI dan grafik tren.
2. Satuan indikator (`%`, `pp`, `Tahun`) dan tahun referensi (`2021–2025` / peta `2025`).
3. Kotak catatan **Seri Maret** (Kemiskinan), perbedaan **RLS vs HLS** (Pendidikan), catatan **LF SP2020 vs SP2010** (Kesehatan), peringatan **non-kausalitas & sensitivitas IQR** (Analisis Data), serta **penyangkalan batas statistik BPS Wilkerstat 2025 Periode 1** di seluruh peta.
4. Seluruh kontrol **Unduhan Publik** (CSV terproses, GeoJSON 2025, Metadata) dan **Atribusi Sumber BPS**.
