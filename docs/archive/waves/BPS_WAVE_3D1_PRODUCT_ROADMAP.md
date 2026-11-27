# Peta Jalan Pengembangan Produk (*Product Roadmap*) — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_PRODUCT_ROADMAP.md`  
**Fase:** Wave 3D.1 — Fase 10 (Product Roadmap)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** Seluruh dokumen Wave 3D.1 (`PROJECT_AUDIT` s.d. `NON_FUNCTIONAL_REQUIREMENTS`)

> **Pemberitahuan Tata Kelola Penting:** Seluruh tahapan setelah Wave 3D.1 di bawah ini merupakan **usulan peta jalan pengembangan (*proposed stages*)**, **BUKAN** otorisasi otomatis untuk dieksekusi. Setiap perpindahan gelombang (*stage gate*) wajib menunggu tinjauan dan persetujuan eksplisit dari pemilik proyek.

---

## 1. Alur Tahapan dan Gerbang Persetujuan (*Stage-Gate Overview*)

```mermaid
flowchart LR
    W3D1["Wave 3D.1<br/>Strategi, Kebutuhan &<br/>Arsitektur (Saat Ini)"] --> G1{{"Gate 1:<br/>Persetujuan<br/>Blueprint"}}
    G1 --> W3D2["Wave 3D.2<br/>Wireframe & Desain<br/>High-Fidelity"]
    W3D2 --> G2{{"Gate 2:<br/>Persetujuan<br/>UI/UX"}}
    G2 --> W3D3["Wave 3D.3<br/>Perencanaan Teknis &<br/>Kesiapan Dev"]
    W3D3 --> G3{{"Gate 3:<br/>Persetujuan<br/>Implementasi"}}
    G3 --> W4A["Wave 4A<br/>Setup, Data Pipeline &<br/>Design System"]
    W4A --> W4B["Wave 4B<br/>Beranda & Navigasi"]
    W4B --> W4C["Wave 4C<br/>3 Halaman Indikator"]
    W4B --> W4D["Wave 4D<br/>Peta Interaktif 2025"]
    W4C --> W4E["Wave 4E<br/>Analisis Data"]
    W4D --> W4E
    W4B --> W4F["Wave 4F<br/>Metodologi & Sumber"]
    W4E --> W4G["Wave 4G<br/>QA, A11y, Optimasi &<br/>Kesiapan Deploy"]
    W4F --> W4G
    W4G --> G4{{"Gate 4:<br/>Persetujuan<br/>Rilis Publik v1"}}
```

---

## 2. Rincian Tahapan Usulan (*Proposed Stages*)

---

### Tahap 1 — Wave 3D.1: Product Strategy, User Requirements & Website Architecture *(Tahap Aktif)*

- **Tujuan:** Membangun cetak biru (*blueprint*) menyeluruh mencakup audit aset, strategi produk, 5 persona & kebutuhan pengguna, arsitektur informasi 7 halaman, spesifikasi UX, sistem desain Wave 3A, arsitektur teknis, tata kelola data, NFR, peta jalan, dan manajemen risiko.
- **Ruang Lingkup:** Perencanaan dan dokumentasi saja (`12` dokumen Markdown di direktori akar proyek); tanpa penulisan kode, instalasi paket, atau perubahan dataset.
- **Ketergantungan:** Penyelesaian tervalidasi Wave 1, Wave 1.6, Wave 2A–2E, Wave 3A, Wave 3B, Wave 3C.2, dan Wave 3C.3.
- **Keluaran (*Deliverables*):** `BPS_WAVE_3D1_PROJECT_AUDIT.md` hingga `BPS_WAVE_3D1_FINAL_REPORT.md` (`12` berkas).
- **Kriteria Penerimaan:** Seluruh 12 dokumen lengkap dan saling konsisten; 0 berkas lama berubah (SHA-256 terverifikasi); 0 kode aplikasi dibuat; seluruh pertanyaan terbuka dicatat transparan.
- **Risiko Utama:** Asumsi tersembunyi mengenai data atau fitur di luar aset tervalidasi (dimitigasi lewat audit langsung dan daftar pertanyaan terbuka).
- **Estimasi Kompleksitas:** **Sedang–Tinggi** (sintesis multidisiplin produk, UX, kartografi, arsitektur, dan tata kelola data).
- **Persetujuan Wajib (*Gate 1*):** Persetujuan eksplisit pemilik proyek atas cetak biru Wave 3D.1 serta keputusan atas pertanyaan terbuka (entitas penerbit, kebijakan unduhan publik, pilihan hosting statis, dan penggunaan basemap/tanpa basemap).

---

### Tahap 2 — Wave 3D.2: UI/UX Wireframes and High-Fidelity Design Specification *(Usulan)*

- **Tujuan:** Mengubah *wireframe low-fidelity* dan token desain Wave 3D.1 menjadi spesifikasi antarmuka *high-fidelity* yang siap diimplementasikan secara presisi oleh pengembang frontend.
- **Ruang Lingkup:** Rancangan layar *high-fidelity* (Desktop `1440px`, Tablet `768px`, Mobile `375px`) untuk 7 halaman utama, *microcopy* Bahasa Indonesia final (termasuk teks peringatan metodologis & atribusi), spesifikasi interaksi tooltip/legenda/filter, serta verifikasi visual kontras warna WCAG 2.2 AA.
- **Ketergantungan:** Persetujuan eksplisit Wave 3D.1 (*Gate 1*).
- **Keluaran:** Paket spesifikasi UI *high-fidelity* (Figma/dokumen spesifikasi visual), matriks *microcopy* terverifikasi, panduan status kosong/galat/loading, dan laporan uji kontras token.
- **Kriteria Penerimaan:** Seluruh 7 halaman memiliki spesifikasi responsif 3 ukuran layar; 100% warna teks lolos kontras WCAG AA (`≥ 4,5:1`); konsisten penuh dengan Wave 3A & Wave 3C.3; tanpa elemen data fiktif.
- **Risiko Utama:** Desain terlalu dekoratif sehingga mengorbankan keterbacaan tabel/grafik atau memicu perubahan spesifikasi teknis.
- **Estimasi Kompleksitas:** **Sedang**.
- **Persetujuan Wajib (*Gate 2*):** Persetujuan pemilik proyek atas desain *high-fidelity* dan *microcopy* metodologis sebelum perencanaan implementasi teknis.

---

### Tahap 3 — Wave 3D.3: Technical Implementation Planning and Development Readiness *(Usulan)*

- **Tujuan:** Menyiapkan rencana implementasi teknis rinci, kontrak skema JSON/TypeScript final, strategi optimasi TopoJSON, rencana pengujian otomatis, dan kesiapan lingkungan pengembangan sebelum baris pertama kode aplikasi ditulis.
- **Ruang Lingkup:** Penetapan struktur direktori aplikasi web (mis. subdirektori `web/` agar terisolasi bersih dari `data/` dan `scripts/`), definisi kontrak JSON Schema & TypeScript, spesifikasi teknis skrip 8 gerbang validasi pra-build, ambang simplifikasi TopoJSON yang teruji topologi, konfigurasi CI/CD, dan penyiapan daftar tugas Wave 4A–4G.
- **Ketergantungan:** Persetujuan eksplisit Wave 3D.2 (*Gate 2*) serta keputusan penyedia hosting statis.
- **Keluaran:** Dokumen rencana implementasi teknis, spesifikasi kontrak data formal, spesifikasi pipeline validasi pra-build, dan rencana uji QA/A11y/performa.
- **Kriteria Penerimaan:** Setiap halaman & grafik memiliki pemetaan eksplisit ke kontrak JSON; strategi optimasi geometri `≤ 200 KB` terdefinisi dengan metode verifikasi topologi; catatan kompatibilitas lingkungan Windows (`npm.cmd`) terdokumentasi.
- **Risiko Utama:** *Scope creep* teknis (penambahan pustaka atau backend tidak perlu) atau ketidakcocokan kontrak antara pipeline Python dan tipe TypeScript.
- **Estimasi Kompleksitas:** **Sedang**.
- **Persetujuan Wajib (*Gate 3*):** Persetujuan eksplisit pemilik proyek untuk memasuki tahap pengodean dan instalasi dependensi (Wave 4).

---

### Tahap 4 — Wave 4A: Project Setup, Data Pipeline, and Design System Implementation *(Usulan)*

- **Tujuan:** Menginisialisasi aplikasi Next.js (App Router, SSG, TypeScript ketat, Tailwind CSS), membangun pipeline kompilasi & 8 gerbang validasi data pra-build, dan mengimplementasikan komponen inti Sistem Desain.
- **Ruang Lingkup:** Inisialisasi proyek web terisolasi, *self-hosted fonts* (`Inter`, `Plus Jakarta Sans`), token warna & tipografi Wave 3A, komponen UI dasar (Button, Card, Table, Badge, Callout, Skeleton, EmptyState, ErrorBoundary), serta skrip validasi SHA-256 + kompilasi JSON/TopoJSON.
- **Ketergantungan:** Persetujuan *Gate 3* (Wave 3D.3).
- **Keluaran:** Proyek web terkonfigurasi bersih, bundel JSON/TopoJSON hasil build yang lolos 8 gerbang validasi, pustaka komponen UI dasar beserta unit test utilitas format angka ID.
- **Kriteria Penerimaan:** `tsc --noEmit` nol galat; seluruh 8 gerbang validasi data lolos 100%; ukuran TopoJSON terkompresi `≤ 200 KB` dengan 15 fitur utuh; `0` file lama di `data/` termodifikasi; `npm.cmd audit` 0 kerentanan High/Critical.
- **Risiko Utama:** Konflik dependensi Node/Next.js atau penyimpangan topologi saat kuantisasi TopoJSON.
- **Estimasi Kompleksitas:** **Sedang–Tinggi**.
- **Persetujuan Wajib:** Tinjauan & persetujuan hasil Wave 4A sebelum pembuatan halaman.

---

### Tahap 5 — Wave 4B: Homepage (`Beranda`) and Core Navigation *(Usulan)*

- **Tujuan:** Membangun kerangka navigasi global (Header, Mobile Drawer, Breadcrumb, Footer dengan atribusi & penafian BPS) serta halaman `Beranda` (`/`) secara lengkap.
- **Ruang Lingkup:** Navigasi 7 rute utama, *Skip Link*, Hero dengan lencana periode data statis `2021–2025`, 3 Kartu KPI 2025 (berlabel *"Rata-rata sederhana 15 kabupaten/kota"*), *Quick Region Finder*, pratinjau grafik tren, pratinjau peta 2025, dan blok transparansi sumber.
- **Ketergantungan:** Penyelesaian Wave 4A.
- **Keluaran:** Rute `/` fungsional penuh beserta tata letak global untuk seluruh 7 rute.
- **Kriteria Penerimaan:** Seluruh angka Beranda cocok 100% dengan `annual_summary.csv` & `indicator_extremes.csv`; navigasi keyboard & mobile drawer lolos uji aksesibilitas; tidak ada klaim *real-time*.
- **Risiko Utama:** Pergeseran tata letak (*CLS*) saat memuat pratinjau grafik/peta (dimitigasi dengan *skeleton* bertinggi tetap).
- **Estimasi Kompleksitas:** **Sedang**.
- **Persetujuan Wajib:** Tinjauan visual & fungsional Beranda sebelum berlanjut ke Wave 4C/4D.

---

### Tahap 6 — Wave 4C: Indicator Pages (`Kemiskinan`, `Pendidikan`, `Kesehatan`) and Charts *(Usulan)*

- **Tujuan:** Mengimplementasikan tiga halaman indikator (`/kemiskinan`, `/pendidikan`, `/kesehatan`) beserta seluruh grafik ECharts interaktif (`C-02`, `C-03`, `C-04`) dan peta koroplet 2025 tertanam.
- **Ruang Lingkup:** Templat halaman indikator modular yang digunakan ulang untuk 3 indikator, grafik tren 2021–2025 dengan pemilih sorot 1–5 wilayah, grafik peringkat tahunan (`2021–2025`), grafik perubahan 2021–2025 + pergerakan peringkat, panel metodologi khusus (seri Maret, Metode Baru + konteks perkotaan, LF SP2020 + pengungkapan skala non-nol UHH), dan tabel data alternatif.
- **Ketergantungan:** Penyelesaian Wave 4B.
- **Keluaran:** 3 rute indikator lengkap dengan visualisasi interaktif dan tabel pendamping aksesibel.
- **Kriteria Penerimaan:** Seluruh 225 observasi tampil presisi 2 desimal sesuai sumber; arah peringkat benar di setiap halaman; kontras warna Amber/Oker Kesehatan memenuhi WCAG AA.
- **Risiko Utama:** Label 15 nama kabupaten/kota terpotong di layar mobile atau salah satuan `pp` vs `%`.
- **Estimasi Kompleksitas:** **Tinggi**.
- **Persetujuan Wajib:** Verifikasi akurasi angka & visualisasi oleh pemilik proyek.

---

### Tahap 7 — Wave 4D: Interactive Geographic Map (`Peta Interaktif`) *(Usulan)*

- **Tujuan:** Membangun halaman `/peta-interaktif` berbasis Leaflet dengan pemilih 3 indikator, klasifikasi *Fisher–Jenks* 5 kelas, interaksi *hover*/klik, panel detail 1 wilayah, dan tabel pendamping 15 wilayah yang tersinkronisasi penuh.
- **Ruang Lingkup:** Integrasi TopoJSON tunggal + `map-2025-attributes.json`, legenda interaktif `K1–K5`, tombol pintas fokus wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`), penguncian tahun tervalidasi `2025` dengan keterangan tegas tentang belum tersedianya peta 2021–2024, *fallback* tabel bila kanvas gagal, serta pita atribusi & penyangkalan Wilkerstat permanen.
- **Ketergantungan:** Penyelesaian Wave 4A & 4B (dapat berjalan paralel sebagian dengan Wave 4C).
- **Keluaran:** Rute `/peta-interaktif` fungsional penuh di desktop, tablet, dan mobile.
- **Kriteria Penerimaan:** Seluruh 15 wilayah (termasuk pulau pesisir & kota kecil) dapat diseleksi melalui klik, dropdown, keyboard, dan tabel; peralihan indikator `< 200 ms`; 45 nilai 2025 cocok 100% dengan `lampung_indicator_2025_joined.csv`.
- **Risiko Utama:** Kesulitan menyentuh poligon kecil (`Kota Metro`) di layar ponsel (dimitigasi dengan *Region Combobox*, tombol pintas fokus, dan tabel pendamping).
- **Estimasi Kompleksitas:** **Tinggi**.
- **Persetujuan Wajib:** Uji QA spasial & keterbacaan lintas perangkat.

---

### Tahap 8 — Wave 4E: Data Analysis (`Analisis Data`) and Regional Comparison *(Usulan)*

- **Tujuan:** Mengimplementasikan halaman `/analisis-data` yang mencakup perbandingan berdampingan 2–4 wilayah (tanpa skor komposit), grafik kesenjangan 2021–2025 (`C-06`), matriks korelasi + *scatter plot* (`C-07`), panel uji sensitivitas IQR (`C-08`), dan tabel eksplorasi 225 observasi.
- **Ruang Lingkup:** Pemilih 2–4 wilayah dengan *empty state*, 3 mode korelasi (*Pooled* `n=75`, Tahunan `n=15`, Perubahan `n=15`), penandaan simbol berbeda (`○` vs `◇`) untuk observasi bertanda IQR, kotak peringatan non-kausalitas wajib, dan tabel filterable 225 baris.
- **Ketergantungan:** Penyelesaian Wave 4C & 4D.
- **Keluaran:** Rute `/analisis-data` fungsional penuh dengan seluruh keluaran EDA Wave 2B–2D.
- **Kriteria Penerimaan:** Nilai Pearson `r`, Spearman `ρ`, `p-value`, dan hasil uji sensitivitas (`−0,2223` → `+0,4273` pada Kemiskinan–RLS) cocok 100% dengan CSV `data/analysis/`; 0 skor komposit; peringatan non-kausalitas terlihat jelas.
- **Risiko Utama:** Kelebihan kepadatan informasi (*information overload*) di mobile (dimitigasi dengan navigasi jangkar cepat dan susunan modular).
- **Estimasi Kompleksitas:** **Tinggi**.
- **Persetujuan Wajib:** Tinjauan metodologis dan UX oleh pemilik proyek.

---

### Tahap 9 — Wave 4F: Methodology and Data Sources (`Metodologi & Sumber Data`) *(Usulan)*

- **Tujuan:** Membangun pusat transparansi platform (`/metodologi`) yang memuat 9 bagian dokumentasi wajib, tombol salin sitasi BPS, kamus data, dan tabel *crosswalk* kode wilayah BPS ↔ Kemendagri PUM.
- **Ruang Lingkup:** Tata letak dokumentasi dengan *sticky TOC*, seluruh teks sumber/definisi/validasi/Wilkerstat/keterbatasan/pembaruan/atribusi/non-afiliasi, indikator versi dataset & kesegaran statis, serta opsional tautan unduh CSV tervalidasi (hanya jika disetujui pemilik proyek di Gate 1).
- **Ketergantungan:** Penyelesaian Wave 4B.
- **Keluaran:** Rute `/metodologi` lengkap dengan seluruh tautan jangkar (`#sumber-bps`, `#wilkerstat`, `#kamus-data`, dll.) aktif dari halaman lain.
- **Kriteria Penerimaan:** 100% tautan jangkar dari 6 halaman lain mengarah ke bagian tepat; teks atribusi & penafian mematuhi *Terms of Use* BPS; fitur salin sitasi berfungsi dengan umpan balik `aria-live`.
- **Risiko Utama:** Istilah metodologis terlalu teknis bagi pelajar/publik (dimitigasi dengan ringkasan bahasa lugas di awal tiap bagian).
- **Estimasi Kompleksitas:** **Rendah–Sedang**.
- **Persetujuan Wajib:** Tinjauan redaksional & kepatuhan hukum/atribusi oleh pemilik proyek.

---

### Tahap 10 — Wave 4G: Testing, Optimization, and Deployment Preparation *(Usulan)*

- **Tujuan:** Melaksanakan pengujian menyeluruh (fungsional, kesesuaian data 100%, aksesibilitas WCAG 2.2 AA, performa Core Web Vitals, responsivitas 4 perangkat, keamanan header & dependensi) dan menyiapkan paket *deployment* produksi.
- **Ruang Lingkup:** Suite E2E Playwright (7 halaman + simulasi gagal jaringan), audit `axe-core` & uji keyboard/screen reader manual, Lighthouse CI (Desktop & Mobile), verifikasi header keamanan di lingkungan *staging*, dan dokumentasi prosedur pembaruan data tahunan.
- **Ketergantungan:** Penyelesaian Wave 4C, 4D, 4E, dan 4F.
- **Keluaran:** Laporan QA menyeluruh Wave 4G, artefak build produksi `out/` terverifikasi, konfigurasi header keamanan hosting, dan panduan operasional pembaruan dataset.
- **Kriteria Penerimaan:** Seluruh target NFR pada `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md` terpenuhi (`0` *Critical/Serious a11y issues*, LCP `≤ 2,5s`, `0` diskrepansi nilai data, `0` *High/Critical npm audit*).
- **Risiko Utama:** Temuan regresi performa/aksesibilitas pada peta atau grafik ECharts di perangkat seluler rendah.
- **Estimasi Kompleksitas:** **Sedang–Tinggi**.
- **Persetujuan Wajib (*Gate 4*):** Persetujuan eksplisit pemilik proyek untuk publikasi (*go-live*) ke domain produksi.

---

## 3. Kandidat Evolusi Pasca-Rilis v1 (*Future Backlog — Di Luar Ruang Lingkup v1*)

Usulan berikut **tidak** termasuk dalam rilis v1 dan hanya akan dipertimbangkan pada fase terpisah setelah evaluasi pasca-peluncuran dan persetujuan eksplisit:
1. **Integrasi Geospasial Historis (`2021–2024`):** Memerlukan validasi terpisah atas keselarasan batas & kode wilayah historis serta penafian penggunaan batas 2025 untuk tahun terdahulu.
2. **Pembaruan Dataset Tahunan BPS (`2026+`):** Mengikuti alur pembaruan 5 langkah pada `BPS_WAVE_3D1_DATA_ARCHITECTURE.md`.
3. **Evaluasi Ulang Batas BIG (`BATAS_KABKOTA_AR`):** Apabila server geospasial BIG pulih atau berkas resmi BIG disuplai secara manual dan terverifikasi.
4. **Penambahan Indikator BPS Baru:** Mis. Indeks Pembangunan Manusia (IPM), Tingkat Pengangguran Terbuka (TPT), atau PDRB per kapita (hanya setelah melewati siklus pengumpulan & validasi setara Wave 1–2E).
