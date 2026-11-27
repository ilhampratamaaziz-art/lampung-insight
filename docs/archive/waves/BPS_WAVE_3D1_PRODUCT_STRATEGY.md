# Strategi Produk — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_PRODUCT_STRATEGY.md`  
**Fase:** Wave 3D.1 — Fase 2 (Product Strategy)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_FINAL_EDA_REPORT.md`, `BPS_CORRELATION_ANALYSIS_REPORT.md`, `BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md`

---

## 1. Masalah Inti yang Diselesaikan Lampung Insight

Data statistik resmi mengenai pembangunan daerah di Provinsi Lampung sebenarnya telah dipublikasikan secara terbuka oleh Badan Pusat Statistik (BPS). Namun, bagi masyarakat umum, pelajar, peneliti, jurnalis, hingga pemangku kepentingan daerah, pemanfaatan data tersebut dalam praktik sehari-hari sering terkendala oleh lima hambatan utama:

1. **Fragmentasi antarindikator dan antartahun:** Tabel Kemiskinan, Rata-rata Lama Sekolah (RLS), dan Umur Harapan Hidup (UHH) umumnya tersebar pada seri publikasi atau endpoint API yang terpisah sehingga memerlukan upaya manual untuk menyusun perbandingan longitudinal 2021–2025 pada 15 kabupaten/kota.
2. **Hambatan pembacaan pola spasial dan peringkat:** Tabel numerik mentah menyulitkan pembaca untuk melihat sebaran geografis, perbedaan antara wilayah perkotaan (Bandar Lampung dan Metro) dan wilayah kabupaten, serta dinamika kesenjangan antarwilayah.
3. **Risiko salah tafsir metodologis:** Tanpa konteks yang menyertai data, pengguna mudah mencampuradukkan rata-rata sederhana 15 kabupaten/kota dengan agregat provinsi tertimbang penduduk, menyamakan korelasi deskriptif dengan hubungan sebab-akibat, atau mengabaikan sensitivitas observasi perkotaan pada hubungan Kemiskinan–RLS.
4. **Keterbatasan keterlacakan (*traceability*) visualisasi publik:** Banyak infografis media sosial atau laporan sekunder menampilkan angka tanpa merujuk satuan baku, tahun referensi, seri metodologi (seperti seri Maret untuk Kemiskinan dan LF SP2020 untuk UHH), maupun batas sumber data.
5. **Ketiadaan antarmuka eksplorasi publik yang ringan dan terverifikasi:** Pengguna non-teknis memerlukan wadah eksplorasi interaktif berbasis web yang cepat, mudah dipahami, dapat diakses lintas perangkat, dan 100% setia pada angka sumber BPS.

**Lampung Insight** hadir sebagai jembatan analitik dan visual antara statistik resmi BPS dan kebutuhan pemahaman publik berbasis bukti (*evidence-based understanding*) atas kondisi pembangunan 15 kabupaten/kota di Provinsi Lampung.

---

## 2. Visi Produk (*Product Vision*)

> **"Menjadi platform eksplorasi dan visualisasi statistik regional yang tepercaya, transparan, dan mudah diakses untuk membantu setiap orang memahami kondisi serta perbandingan pembangunan antarkabupaten/kota di Provinsi Lampung secara berbasis bukti."**

Lima pilar utama yang menopang visi ini:

1. **Informasi statistik regional yang andal:** Setiap angka bersumber dari data resmi BPS yang telah melewati validasi silang dan pemeriksaan integritas SHA-256 tanpa perubahan nilai diam-diam.
2. **Transparansi data dan metodologi:** Setiap grafik, peta, dan kartu ringkasan selalu disertai tahun referensi, satuan resmi, asal sumber, serta catatan keterbatasan metodologis.
3. **Visualisasi yang mudah dipahami:** Kompleksitas statistik 225 observasi dan geometri 15 wilayah diterjemahkan menjadi antarmuka yang bersih, terstruktur, dan bebas distraksi dekoratif.
4. **Perbandingan antarwilayah yang adil:** Memudahkan perbandingan lintas 15 kabupaten/kota dan tren historis 2021–2025 tanpa menciptakan skor komposit yang artifisial.
5. **Pemahaman pembangunan berbasis bukti:** Mendorong literasi data dengan memisahkan secara tegas antara pola deskriptif dan klaim kausalitas.

---

## 3. Misi Produk (*Product Mission*)

Misi **Lampung Insight** adalah mentransformasikan data statistik resmi BPS Provinsi Lampung—yang saat ini mencakup indikator Kemiskinan, Pendidikan (Rata-rata Lama Sekolah Metode Baru), dan Kesehatan (Umur Harapan Hidup Saat Lahir seri LF SP2020) periode 2021–2025—menjadi informasi publik yang terstruktur, visual, spasial, dan dapat diverifikasi melalui:

- **Kurasi dan integrasi tervalidasi:** Menyatukan seri indikator resmi dan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dalam satu struktur data yang konsisten dan terdokumentasi.
- **Penyajian visual multidimensi:** Menyediakan ringkasan indikator, grafik tren historis 2021–2025, peringkat dan perubahan antarwilayah, peta koroplet geospasial 2025, serta analisis hubungan antarindikator lengkap dengan uji sensitivitas.
- **Edukasi metodologis yang jujur:** Menjelaskan definisi indikator, metode klasifikasi peta (*Fisher–Jenks*), batasan rata-rata sederhana 15 wilayah, status batas statistik Wilkerstat, serta prinsip non-kausalitas secara lugas di samping setiap visualisasi.
- **Aksesibilitas terbuka lintas pengguna:** Merancang pengalaman web yang responsif, ramah pembaca layar (*screen reader*), dan dapat dipakai mulai dari masyarakat umum hingga peneliti akademik.

---

## 4. Proposisi Nilai Inti (*Core Value Proposition*)

Nilai unik yang membedakan **Lampung Insight** bagi penggunanya adalah kombinasi enam kapabilitas terintegrasi berikut:

| Pilar Nilai | Manfaat Nyata bagi Pengguna | Bukti Pendukung dari Aset Proyek |
|---|---|---|
| **Integrasi 3 Dimensi Sosial-Ekonomi** | Melihat Kemiskinan, Pendidikan (RLS), dan Kesehatan (UHH) dalam satu platform terpadu dengan struktur navigasi konsisten | `lampung_insight_dataset.csv` (`225` observasi, `0` *missing*) |
| **Perspektif Historis 5 Tahun (15 Wilayah)** | Menelusuri perubahan 2021–2025, peringkat tahunan, pergerakan posisi, dan kesenjangan (*max–min gap*) pada seluruh 15 kabupaten/kota | `21` berkas CSV analitik Wave 2A–2D |
| **Visualisasi Geografis Tervalidasi** | Mengeksplorasi sebaran spasial indikator tahun 2025 pada peta koroplet yang akurat secara topologi dan terklasifikasi *Fisher–Jenks* (`GVF ≥ 0,975`) | 3 GeoJSON tergabung 2025 + `region_name_mapping.csv` |
| **Transparansi Metodologi & Keterlacakan** | Setiap angka dapat ditelusuri balik hingga ke `domain_id=1800`, `var_id`, satuan resmi, tahun referensi, dan kamus data | `data/metadata.json`, `geospatial_source_manifest.json` |
| **Analisis Keterkaitan dengan Uji Sensitivitas** | Memahami asosiasi antarindikator beserta dampak observasi perkotaan bertanda IQR (Bandar Lampung & Metro) tanpa menyesatkan pembaca | `pooled_correlation.csv`, `correlation_sensitivity.csv`, `change_correlation.csv` |
| **Informasi Publik yang Aksesibel** | Antarmuka minimalis, responsif di ponsel hingga desktop, kontras warna WCAG 2.2 AA, dan tabel data pendamping bagi pengguna non-visual | Identitas desain Wave 3A & prinsip aksesibilitas Wave 3D.1 |

### Batasan Proposisi Nilai (*Explicit Non-Claims*)

Lampung Insight secara eksplisit **TIDAK**:
- Menggantikan portal resmi BPS (`bps.go.id` maupun `lampung.bps.go.id`) sebagai penerbit statistik resmi negara.
- Memberikan keputusan kebijakan resmi pemerintah, rekomendasi alokasi anggaran, atau evaluasi kinerja hukum kepala daerah.
- Menyediakan indeks kesejahteraan komposit atau peringkat "kabupaten terbaik secara menyeluruh".
- Menyediakan data *real-time* atau proyeksi/peramalan angka di luar periode tervalidasi BPS (`2021–2025`).

---

## 5. Pemosisian Produk (*Product Positioning*)

### Pernyataan Pemosisian (*Positioning Statement*)

> **Untuk** masyarakat umum, pelajar, peneliti, jurnalis, dan pemerhati kebijakan publik yang membutuhkan gambaran cepat namun akurat mengenai pembangunan 15 kabupaten/kota di Provinsi Lampung, **Lampung Insight** adalah **platform independen eksplorasi dan visualisasi statistik regional** yang mengolah serta menyajikan data resmi BPS dengan sitasi penuh, konteks spasial, dan keterbukaan metodologis—**berbeda** dari tabel mentah yang sulit dibandingkan maupun infografis populer yang minim verifikasi, karena setiap tampilan visual terikat langsung pada dataset tervalidasi beserta batas interpretasinya.

### Prinsip Pemosisian Independen (Kepatuhan Ketentuan BPS)

1. **Independen dan non-afiliasi:** Situs web menampilkan penafian jelas di *footer* dan halaman *Metodologi & Sumber Data* bahwa Lampung Insight merupakan inisiatif eksplorasi dan visualisasi data independen yang menggunakan data publik resmi BPS dengan sitasi penuh.
2. **Tanpa klaim dukungan resmi (*No BPS Endorsement*):** Seluruh elemen merek, tata bahasa, dan metadata dilarang menggunakan logo resmi BPS atau frasa yang dapat ditafsirkan sebagai produk resmi atau dukungan kelembagaan dari BPS maupun Pemerintah Provinsi Lampung.
3. **Kejelasan status batas peta:** Memposisikan peta sebagai visualisasi sebaran statistik menggunakan BPS Wilkerstat 2025 Periode 1, bukan peta batas administratif hukum definitif.

---

## 6. Tujuan Produk vs Tujuan Organisasi/Proyek (*Product Goals vs Organizational Goals*)

Pemisahan tegas antara **Tujuan Produk** (berfokus pada keberhasilan dan pengalaman pengguna di dalam platform) dan **Tujuan Organisasi/Proyek** (berfokus pada keberlanjutan, tata kelola, dan dampak inisiatif) mencegah percampuran metrik teknis dengan tujuan publik.

### 6.1 Tujuan Produk Terukur (*Measurable Product Goals — Rilis Awal v1*)

| ID | Tujuan Produk | Indikator Keberhasilan Terukur (*Success Metric*) | Target Rilis v1 | Metode Pengukuran |
|---|---|---|---|---|
| **PG-01** | Menemukan nilai indikator suatu wilayah secara cepat | Waktu rata-rata pengguna menemukan nilai Kemiskinan, RLS, atau UHH untuk 1 kabupaten/kota tertentu pada tahun referensi terpilih | `≤ 20` detik (dan `≤ 3` klik dari Beranda) | Uji kegunaan (*usability testing*) skenario terstruktur pada Wave 4G |
| **PG-02** | Membandingkan 2 atau lebih kabupaten/kota secara akurat | Persentase peserta uji yang mampu membandingkan nilai 2025 dan perubahan 2021–2025 dari minimal 2 wilayah tanpa salah baca satuan | `≥ 90%` tingkat keberhasilan tugas (*task completion rate*) | Uji kegunaan berbasis tugas di halaman Indikator & Analisis Data |
| **PG-03** | Memahami tren historis 2021–2025 dan arah perubahannya | Persentase peserta uji yang mampu mengidentifikasi tren 2021–2025 serta membedakan rata-rata sederhana 15 wilayah dari agregat provinsi tertimbang | `≥ 85%` pemahaman benar pada kuesioner pasca-tugas | Uji pemahaman (*comprehension check*) terhadap label & anotasi grafik |
| **PG-04** | Mengeksplorasi sebaran geografis 2025 melalui peta interaktif | Kemampuan pengguna memilih indikator, melihat nilai 15 wilayah via *hover*/klik (termasuk wilayah kecil seperti Metro & Bandar Lampung), dan membaca legenda *Fisher–Jenks* | `100%` dari 15 wilayah dapat diseleksi via klik, keyboard, dan tabel pendamping; waktu interaksi `< 200 ms` | Pengujian fungsional, keyboard, dan profil performa Wave 4G |
| **PG-05** | Mengidentifikasi sumber dan keterbatasan setiap statistik | Persentase tampilan kartu ringkasan, grafik, dan peta yang menampilkan atribusi sumber BPS, tahun referensi, satuan, serta tautan metodologi | `100%` komponen data memenuhi daftar periksa atribusi & penyangkalan | Audit QA otomatis dan tinjauan konten sebelum rilis |
| **PG-06** | Memahami hubungan antarindikator secara bertanggung jawab | Persentase pengguna halaman Analisis Data yang memahami bahwa koefisien korelasi tidak menunjukkan sebab-akibat dan menyadari hasil uji sensitivitas | `100%` tampilan korelasi menyertakan catatan non-kausalitas & panel sensitivitas | Tinjauan UX & pengujian konten pada halaman Analisis Data |

### 6.2 Tujuan Organisasi / Inisiatif Proyek (*Business / Organizational Goals*)

| ID | Tujuan Organisasi / Proyek | Ukuran Keberhasilan | Kaitan dengan Strategi |
|---|---|---|---|
| **OG-01** | **Kredibilitas dan Kepatuhan Tata Kelola Data** | `0` ketidaksesuaian angka (*zero value discrepancy*) antara situs web dan `lampung_insight_dataset.csv`, serta `100%` kepatuhan terhadap *Terms of Use* BPS | Menjaga reputasi Lampung Insight sebagai rujukan publik independen yang dapat dipertanggungjawabkan |
| **OG-02** | **Efisiensi Biaya Operasional dan Pemeliharaan** | Biaya *hosting* rilis awal serendah mungkin (arsitektur *static-first* tanpa biaya server basis data 24/7 yang tidak perlu) dan waktu pembaruan dataset tahunan `< 1` hari kerja melalui pipeline tervalidasi | Memastikan keberlanjutan proyek publik/akademik jangka panjang |
| **OG-03** | **Kesiapan Adopsi Terbuka dan Reproduksibilitas** | Seluruh skema data, kontrak antarmuka, dan dokumentasi metodologi terdokumentasi rapi sehingga pengembang baru dapat memahami proyek tanpa ketergantungan pada satu individu | Memudahkan kolaborasi riset, audit eksternal, dan pengembangan fase lanjutan |
| **OG-04** | **Kesiapan Ekspansi Terukur di Masa Depan** | Arsitektur mampu diperluas ke indikator BPS tambahan (mis. IPM, TPT, PDRB per kapita) atau cakupan tahun baru (`2026+`) tanpa merombak desain inti | Mendukung evolusi produk setelah rilis v1 disetujui dan digunakan publik |

---

## 7. Keputusan Strategis dan Pertanyaan Terbuka

### Keputusan Strategis yang Ditetapkan di Wave 3D.1
1. Rilis awal (v1) difokuskan secara penuh pada **3 indikator tervalidasi (2021–2025)** dan **peta koroplet 2025** untuk menjamin 100% kejujuran data.
2. Bahasa antarmuka utama adalah **Bahasa Indonesia baku dan lugas** (dengan istilah statistik/teknis standar tetap dijelaskan secara ringkas).
3. Pendekatan produk mengutamakan **kedalaman konteks dan transparansi** dibandingkan jumlah fitur yang berlebihan (*feature bloat*).

### Pertanyaan Terbuka (*Open Questions*) yang Memerlukan Keputusan Pemilik Proyek
1. **Identitas pengelola resmi (*publisher entity*):** Siapa nama institusi, tim riset, atau pengelola independen yang akan dicantumkan pada *footer* kontak dan kebijakan pembaruan?
2. **Cakupan unduhan data publik:** Apakah pengguna v1 diperbolehkan mengunduh langsung salinan CSV terproses dan GeoJSON 2025 dari situs web, atau cukup disediakan tautan atribusi ke portal BPS beserta pratinjau tabel? *(Dalam blueprint ini dirancang sebagai kandidat fitur Should Have dengan verifikasi kepatuhan ketentuan BPS).*
3. **Analitik penggunaan (*privacy-friendly web analytics*):** Apakah pemilik proyek menginginkan pengukuran kunjungan anonim tanpa pelacakan personal (mis. agregat kunjungan halaman) setelah situs rilis?
