# Arah Visual dan Konsep Kreatif — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_VISUAL_DIRECTION.md`  
**Fase:** Wave 3D.2 — Fase 2 (Visual Direction and Creative Concept)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md`, `BPS_WAVE_3A_VISUALIZATION_SPEC.md`, `BPS_WAVE_3D1_DESIGN_SYSTEM.md`

---

## 1. Tujuan Arah Visual

Arah visual **Lampung Insight** dirancang untuk membangun kesan pertama yang tegas dalam hitungan detik: **bukan** dasbor administrasi internal yang sesak dengan kotak metrik dan menu samping gelap, melainkan **platform intelijen statistik publik bergaya editorial modern** yang komunikatif, jernih, dan dapat dipercaya oleh warga umum maupun peneliti.

Enam nilai identitas yang dikomunikasikan secara visual:

| Nilai Identitas | Penerjemahan Visual Konkret |
|---|---|
| **Kepercayaan (*Trust*)** | Warna jangkar Navy `#102B46`, tata letak terstruktur rapi, tipografi bersih, dan blok atribusi BPS yang selalu konsisten. |
| **Kecerdasan Analitik (*Intelligence*)** | Pengelompokan data multidimensi (tren, peringkat, perubahan, kesenjangan, sensitivitas korelasi) dengan ruang baca lega tanpa kepadatan berlebihan. |
| **Transparansi (*Transparency*)** | Setiap angka dan grafik selalu didampingi pita konteks satuan, tahun referensi, metode, serta tombol unduh data terproses + tautan metodologi. |
| **Identitas Regional (*Regional Identity*)** | Siluet geografis asli 15 kabupaten/kota Provinsi Lampung (batas BPS Wilkerstat 2025 Periode 1 dengan teluk dan pulau pesisir) tampil sebagai jangkar visual organik—bukan ornamen klise atau ilustrasi stok. |
| **Teknologi Modern (*Modern Technology*)** | Interaksi mikro yang halus dan responsif (`≤ 150ms`), *tabular numerals* presisi, navigasi cepat *static-first*, serta kenyamanan penuh di layar ponsel. |
| **Kredibilitas Statistik (*Statistical Credibility*)** | Kepatuhan ketat pada palet *sequential* satu arah Wave 3C.3 (tanpa merah–hijau normatif), pengungkapan skala sumbu, dan penandaan jelas batas statistik serta non-kausalitas. |

---

## 2. Prinsip dan Larangan Desain

### Prinsip Wajib
- **Editorial Data Platform:** Struktur halaman mengalir seperti laporan data interaktif—judul jelas, ringkasan temuan, visualisasi utama, tabel referensi, lalu konteks metodologi.
- **Antarmuka Minimalis dengan Hierarki Tipografi Kuat:** Perbedaan skala judul (`Display/H1` vs `Body` vs `Caption`) dan kontras berat huruf memandu mata pembaca secara alami.
- **Ruang Lega (*Spacious Layouts*):** Jarak antarseksi `48–64px` (desktop) dan padding kartu `24px` memberi ruang napas bagi grafik serta tabel padat.
- **Pengendalian Warna Ketat:** Maksimal 1 warna aksen indikator aktif per halaman indikator (Biru Kemiskinan, Hijau Pendidikan, Amber/Oker Kesehatan) di atas kanvas netral `#F4F7FA` dan permukaan `#FFFFFF`.
- **Interaksi Halus & Terukur:** Perubahan warna batas, sorotan poligon, dan transisi tooltip berlangsung cepat dan tenang, menghormati `prefers-reduced-motion`.

### Daftar Larangan Visual (*Anti-Patterns*)
- Tampilan *admin dashboard* generik (sidebar gelap permanen, widget KPI penuh gradasi, lencana warna-warni acak).
- *Glassmorphism* berlebihan, efek kabur latar (*backdrop blur* berat), atau bayangan dalam yang mengaburkan kontras teks.
- Gradasi warna mencolok pada kartu atau batang grafik.
- Elemen 3D, *pie/donut chart* dekoratif, atau angka hiasan tanpa rujukan satuan dan tahun.
- Animasi *parallax*, *bounce*, atau transisi angka berputar (*rolling counter*) yang memperlambat pembacaan data.
- Ikon dekoratif yang tidak menambah makna informasi.

---

## 3. Pengembangan Dua Konsep Kreatif Berbeda

### Konsep A — *Editorial Civic Intelligence* ("Publikasi Statistik Publik Modern") *(DIREKOMENDASIKAN)*

- **Filosofi Desain:** Mengadopsi kejelasan visual jurnalisme data dan lembaga riset publik modern—data menjadi protagonis utama di atas kanvas terang yang tenang, seperti membuka publikasi statistik interaktif bermutu tinggi.
- **Karakter Visual:** Cerah, bersih, lapang, dan berwibawa. Kartu berlatar putih murni `#FFFFFF` dengan garis tepi halus `#D7E0E8` dan aksen garis vertikal `4px` di sisi kiri judul/kartu indikator (melanjutkan bahasa visual tervalidasi Wave 3B dan Wave 3C.3).
- **Penggunaan Warna:** Kanvas `#F4F7FA` (80% ruang), permukaan `#FFFFFF`, teks utama `#263746` & judul `#102B46`, serta warna aksen indikator terkendali (`#2875B8` Kemiskinan, `#16865A` Pendidikan, `#D99A35`/`#8A5A0A` Kesehatan) hanya sebagai penanda semantik data dan aksen kartu.
- **Tipografi:** `Plus Jakarta Sans` untuk judul editorial dan angka KPI besar (`tabular-nums`), dipadukan `Inter` untuk paragraf, label sumbu, dan tabel data (`Segoe UI` sebagai *fallback*).
- **Pendekatan Tata Letak:** Kontainer editorial terpusat (`max-width: 1280px`) untuk 6 halaman narasi-data, dan perluasan proporsional (`max-width: 1440px`) khusus pada halaman `Peta Interaktif` agar kanvas peta dan panel detail memiliki ruang optimal.
- **Perilaku Navigasi:** Bilah navigasi atas (*sticky light header* `#FFFFFF` tinggi `64px`) berisi wordmark `Lampung Insight` di kiri dan 7 tautan utama satu baris di kanan dengan indikator garis bawah `3px` pada halaman aktif; laci geser bersih di ponsel.
- **Kelebihan:**
  1. Sangat ramah bagi seluruh 5 persona (masyarakat awam tidak terintimidasi; peneliti menghargai keteraturan & keterbacaan tabel).
  2. Kesinambungan visual 100% dengan seluruh grafik Wave 3B dan peta Wave 3C.3 yang sudah lolos QA.
  3. Kontras tinggi, ramah cetak, dan performa sangat ringan di Cloudflare Pages.
- **Keterbatasan:**
  1. Membutuhkan disiplin ketat pada ukuran spasi dan tipografi agar halaman editorial yang tenang tidak terasa terlalu datar; diatasi lewat hierarki judul, bilah aksen `4px`, dan kontras Navy `#102B46` pada CTA primer.

---

### Konsep B — *Civic Atlas Command* ("Portal Atlas Analitik Kontras Tinggi")

- **Filosofi Desain:** Mengedepankan kesan pusat komando spasial dan alat eksplorasi cepat bergaya aplikasi GIS/BI modern dengan kontras kuat antara bilah navigasi gelap dan panel kerja terbagi.
- **Karakter Visual:** Tegas, padat informasi, dan bergaya *workbench*. Header penuh berwarna Navy `#102B46` dengan teks putih, diikuti bilah kontrol filter permanen di bawah header pada seluruh halaman data.
- **Penggunaan Warna:** Dominasi blok Navy `#102B46` pada header, footer, dan panel judul halaman; kartu data memakai permukaan putih dengan header kartu berwarna lembut; aksen warna indikator lebih sering muncul pada tombol filter dan pil status.
- **Tipografi:** `Inter` di seluruh antarmuka (baik heading maupun body) dengan ukuran sedikit lebih padat agar lebih banyak panel terlihat sekaligus dalam satu layar (*above the fold*).
- **Pendekatan Tata Letak:** Grid padat (`max-width: 1440px`) di semua halaman dengan kecenderungan tata letak 2 kolom berdampingan (*split panels*) sejak bagian atas halaman.
- **Perilaku Navigasi:** Header gelap `#102B46` tinggi `68px` + sub-bilah filter lengket (*sticky filter bar*) di halaman indikator dan analisis.
- **Kelebihan:**
  1. Terasa cepat dan familier bagi analis kebijakan atau pengguna perangkat lunak GIS/BI.
  2. Kepadatan informasi per layar lebih tinggi pada monitor desktop lebar.
- **Keterbatasan:**
  1. Berisiko mendekati tampilan *admin dashboard* generik yang justru harus dihindari untuk platform publik.
  2. Dua bilah lengket (header gelap + sub-bilah filter) menyita terlalu banyak ruang vertikal pada layar laptop `1280×800` dan ponsel `375×812`.
  3. Kurang efektif membangun alur baca edukatif bagi Masyarakat Umum (P1) dan Pelajar (P2) yang membutuhkan konteks definisi sebelum membaca angka.

---

## 4. Perbandingan dan Pemilihan Arah Visual Final

| Kriteria Evaluasi | Konsep A: *Editorial Civic Intelligence* | Konsep B: *Civic Atlas Command* |
|---|---|---|
| Keselarasan dengan identitas Wave 3A, 3B & 3C.3 | **Sangat Tinggi** (meneruskan estetika terang, garis aksen `4px`, dan kartu bersih) | Sedang (header & blok gelap menggeser nuansa ringan Wave 3B/3C.3) |
| Bebas kesan *admin dashboard* generik | **Sangat Tinggi** (terasa seperti platform riset publik modern) | Rendah–Sedang (cenderung menyerupai panel BI/admin) |
| Keterbacaan bagi 5 persona (P1 s.d. P5) | **Sangat Tinggi** (ramah awam sekaligus presisi bagi peneliti) | Sedang (lebih condong ke pengguna analis lanjutan) |
| Efisiensi ruang vertikal di Laptop & Mobile | **Tinggi** (header tunggal `64px`, konten lega) | Sedang (terpotong header gelap + bilah kontrol ganda) |
| Fokus pada data, peta & metodologi | **Sangat Tinggi** (tidak ada elemen krom antarmuka yang bersaing dengan peta/grafik) | Sedang (krom gelap menarik perhatian dari data) |

### Keputusan Arah Visual Terpilih
**Konsep A — *Editorial Civic Intelligence*** ditetapkan sebagai arah visual resmi **Lampung Insight**, dengan adopsi terukur satu keunggulan Konsep B **hanya pada halaman `/peta-interaktif`** (tata letak kerja terbagi 65/35 di layar desktop untuk kanvas peta + panel detail/tabel agar eksplorasi geografis tetap maksimal). Keputusan ini 100% konsisten dengan sistem desain Wave 3A dan Wave 3D.1.
