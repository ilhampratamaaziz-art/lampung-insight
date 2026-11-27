# Spesifikasi Aksesibilitas dan Desain Interaksi (WCAG 2.2 AA) — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_ACCESSIBILITY_SPECIFICATION.md`  
**Fase:** Wave 3D.2 — Fase 14 (Accessibility and Interaction Design)  
**Standar Target:** **WCAG 2.2 Level AA**  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`, `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`, `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md`

---

## 1. Prinsip Aksesibilitas Inti

Statistik pembangunan publik harus dapat diakses secara setara oleh seluruh warga—termasuk pengguna keyboard saja, pengguna pembaca layar (*screen reader* seperti NVDA, JAWS, VoiceOver, TalkBack), pengguna dengan gangguan penglihatan warna (*color vision deficiency*), pengguna *low vision* yang memperbesar teks hingga `200%`, serta pengguna sensitif terhadap animasi.

**Aturan Emas:** **Tidak ada makna statistik yang disampaikan melalui warna semata**, dan **setiap grafik maupun peta penting memiliki jalur akses alternatif berbasis keyboard dan tabel data terstruktur**.

---

## 2. Spesifikasi 12 Dimensi Aksesibilitas Wajib

### 1. Kontras Warna (*Color Contrast — WCAG 1.4.3 & 1.4.11*)
- Teks normal (`< 18pt` / `< 24px`): minimal **`4,5:1`**.
- Teks besar (`≥ 18pt` atau `≥ 14pt bold`) dan komponen UI (batas input, ikon kontrol, titik grafik, indikator fokus): minimal **`3,0:1`**.
- **Verifikasi Token Kunci Lampung Insight:**
  - `#102B46` di `#FFFFFF` = `14,6:1` (AAA); `#263746` di `#FFFFFF` = `12,1:1` (AAA); `#526575` di `#FFFFFF` = `6,0:1` (AA) & di `#F4F7FA` = `5,6:1` (AA).
  - Tautan `#1E5D94` di `#FFFFFF` = `6,8:1` (AA); Pendidikan `#0F6B47` di `#FFFFFF` = `6,5:1` (AA); Kesehatan teks **`#8A5A0A`** di `#FFFFFF` = **`5,9:1` (AA)** dan **`#683D05`** = **`8,8:1` (AAA)**.
  - **Larangan Kontras:** `#D99A35` (`2,5:1` di `#FFFFFF`) **dilarang** digunakan sebagai teks; pada elemen grafis titik/garis UHH, selalu diberi batas atau pasangan warna `#683D05` agar memenuhi `≥ 3,0:1`.
  - Label teks pada pil legenda peta: `K1–K3` menggunakan `#102B46`, sedangkan `K4–K5` menggunakan `#FFFFFF` (terverifikasi `≥ 4,5:1` pada seluruh 15 kelas peta).

### 2. Navigasi Keyboard (*Keyboard Navigation — WCAG 2.1.1 & 2.1.2*)
- Tautan pintas **"Lewati ke konten utama"** (*Skip Link* menuju `#konten-utama`) menjadi elemen fokus pertama saat `Tab` ditekan.
- Urutan fokus (*tab order*) mengikuti alur baca visual dari kiri ke kanan, atas ke bawah; tidak pernah memakai `tabindex > 0`.
- Seluruh kontrol mendukung keyboard standar:
  - `Tab` / `Shift+Tab`: berpindah antar elemen interaktif.
  - `Enter` / `Space`: mengaktifkan tombol, membuka dropdown, memilih wilayah pada tabel peta, atau menyalin sitasi.
  - `Arrow Left/Right`: berpindah antar tab (*Segmented Control* indikator, mode korelasi).
  - `Arrow Up/Down`: menelusuri daftar 15 kabupaten/kota pada *Region Combobox*.
  - `Escape`: menutup menu mobile, menutup dropdown/dialog, menutup tooltip terbuka, atau mereset wilayah terpilih di Peta Interaktif.
- **Nol *Keyboard Trap*:** Fokus terkurung (*focus trap*) hanya aktif saat dialog/mobile drawer terbuka dan otomatis kembali ke tombol pemicu (*trigger element*) ketika ditutup.

### 3. Indikator Fokus (*Focus Indicators — WCAG 2.4.7 & 2.4.11*)
- Gaya standar `:focus-visible`: `outline: 2px solid #2875B8; outline-offset: 2px` (pada permukaan gelap `#102B46`, gunakan `outline: 2px solid #FFFFFF; outline-offset: 2px`).
- Elemen yang sedang terfokus tidak pernah tertutupi penuh oleh *sticky header* (`scroll-margin-top: 84px` pada seluruh target jangkar & fokus).

### 4. Heading Semantik & *Landmarks* (*WCAG 1.3.1 & 2.4.6*)
- Setiap halaman menggunakan *landmark* HTML5 yang tepat: `<header>`, `<nav aria-label="Navigasi utama">`, `<nav aria-label="Breadcrumb">`, `<main id="konten-utama">`, `<aside>` (untuk TOC/panel peta), dan `<footer>`.
- Tepat **1 `<h1>`** per halaman, diikuti `<h2>` dan `<h3>` secara berurutan tanpa melompati level hanya untuk mengubah ukuran huruf.

### 5. Label Aksesibel (*Accessible Labels — WCAG 1.3.1 & 4.1.2*)
- Setiap input filter, dropdown tahun, kotak pencarian, dan pemilih wilayah memiliki `<label>` terlihat yang terhubung via `htmlFor`/`id` (bukan sekadar *placeholder*).
- Tombol berikon saja (seperti zoom `+`, `−`, tutup `×`, hapus chip wilayah) wajib memiliki `aria-label` deskriptif (mis. `aria-label="Hapus Kota Metro dari perbandingan"`).
- Elemen dekoratif (garis pembatas, ikon hiasan di samping label teks) diberi `aria-hidden="true"`.

### 6. Dukungan Pembaca Layar (*Screen Reader Support — WCAG 4.1.3*)
- Wilayah pengumuman dinamis (`aria-live="polite" aria-atomic="true"`) ditempatkan untuk mengumumkan:
  - Perubahan wilayah terpilih pada Peta Interaktif (mis. *"Kota Metro dipilih. Persentase Penduduk Miskin 2025: 6,44 persen, Peringkat 2 dari 15."*).
  - Perubahan tahun atau filter tabel (mis. *"Menampilkan peringkat Kemiskinan tahun 2023"*).
  - Umpan balik salin sitasi (*"Sitasi BPS berhasil disalin ke papan klip"*) dan memulai unduhan.
- Seluruh tabel memakai `<caption>` deskriptif, `<thead>`, `<th scope="col">`, `<th scope="row">` pada nama kabupaten/kota, serta `aria-sort` pada kolom yang dapat diurutkan.

### 7. Teks Alternatif & Ringkasan Grafik (*WCAG 1.1.1*)
- Setiap kanvas grafik ECharts dan peta Leaflet dibungkus `<figure>` dengan `<figcaption>` ringkas serta atribut `role="img"` + `aria-label` yang merangkum temuan inti grafik (mis. *"Grafik garis rata-rata sederhana Persentase Penduduk Miskin 15 kabupaten/kota Provinsi Lampung menurun dari 12,15 persen pada 2021 menjadi 9,55 persen pada 2025."*).

### 8. Informasi Tidak Bergantung pada Warna (*Non-Color Cues — WCAG 1.4.1*)
- **Grafik Multi-Seri:** Membedakan garis rata-rata (*dashed*) dari garis wilayah (*solid*) serta membedakan tiap wilayah dengan simbol titik unik (`●`, `■`, `▲`, `◇`).
- **Diagram Pencar (*Scatter Plot*):** Membedakan tahun dengan 5 bentuk simbol (`●`, `■`, `◆`, `▲`, `+`) dan menandai observasi bertanda IQR dengan lingkaran luar ganda + label teks di tooltip.
- **Peta Koroplet & Legenda:** Setiap kelas dilabeli kode tekstual eksplisit (`K1`, `K2`, `K3`, `K4`, `K5`) beserta rentang numeriknya dan arah panah (*"Nilai angka lebih rendah → Nilai angka lebih tinggi"*).
- **Status Arah Perubahan:** Selalu menyertakan panah teks (`▲`/`▼`) dan tanda matematis (`+`/`−`), bukan sekadar warna.

### 9. Alternatif Grafik Ramah Keyboard (*Keyboard-Accessible Chart Alternatives*)
- Di bawah setiap grafik ECharts (`C-01` s.d. `C-08`), tersedia kontrol **`"Tampilkan / Sembunyikan Tabel Data"`** (`aria-expanded="false|true"`) yang membuka tabel HTML semantik berisi seluruh angka grafik terkait sehingga pengguna keyboard & *screen reader* memperoleh akses data 100% setara.

### 10. Alternatif Peta Menggunakan Tabel Wilayah (*Map Accessibility Alternative*)
- Karena manipulasi poligon geografis sulit bagi pengguna keyboard atau pembaca layar, halaman `/peta-interaktif` dan peta tertanam **selalu** didampingi:
  1. **`Region Combobox`** yang dapat diketik dan dipilih dengan keyboard untuk seluruh 15 kabupaten/kota.
  2. **Tombol Kelas Legenda (`K1–K5`)** yang dapat difokuskan via keyboard untuk menyaring wilayah per kelas.
  3. **`Tabel 15 Wilayah`** yang tersinkronisasi dua arah: menekan `Enter` pada baris wilayah di tabel memilih wilayah tersebut di peta dan membuka Panel Detail Wilayah lengkap.

### 11. Perilaku Pengurangan Gerak (*Reduced Motion — WCAG 2.3.3*)
- Saat sistem pengguna mengaktifkan `prefers-reduced-motion: reduce`:
  - Seluruh transisi hover/drawer/scroll halus (`smooth scroll`) dipersingkat menjadi instan (`0ms` / `auto`).
  - Animasi penggambaran garis/batang ECharts (`animation: false`) dan animasi denyut *skeleton* dinonaktifkan otomatis.

### 12. Ukuran Target Sentuh (*Target Size — WCAG 2.5.8*)
- Seluruh elemen interaktif pada layar sentuh (dan seluruh tombol utama di desktop) dirancang minimal **`44 × 44 px`** (melampaui batas minimum WCAG 2.2 AA `24 × 24 px`) dengan jarak spasi minimal `8px` antar target berdekatan untuk mencegah kesalahan ketuk, termasuk pada pil pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`).
