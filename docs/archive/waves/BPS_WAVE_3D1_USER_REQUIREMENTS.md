# Persona Pengguna dan Spesifikasi Kebutuhan — Lampung Insight (Wave 3D.1)

**Dokumen:** `BPS_WAVE_3D1_USER_REQUIREMENTS.md`  
**Fase:** Wave 3D.1 — Fase 3 (User Personas and Requirements)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_PROJECT_AUDIT.md`, `BPS_WAVE_3D1_PRODUCT_STRATEGY.md`

---

## 1. Gambaran Umum Segmen Pengguna

Lampung Insight melayani lima kelompok pengguna utama dengan tingkat literasi statistik dan kedalaman kebutuhan yang berbeda—mulai dari pembaca awam yang membutuhkan ringkasan cepat di ponsel hingga peneliti yang memerlukan keterlacakan `var_id` BPS, uji sensitivitas korelasi, dan kamus data.

| Kode | Persona | Tingkat Literasi Data | Halaman Utama yang Paling Sering Diakses | Prioritas Rilis v1 |
|---|---|---|---|---|
| **P1** | Masyarakat Umum | Dasar – Menengah | Beranda, Peta Interaktif, Kemiskinan/Pendidikan/Kesehatan | Tinggi |
| **P2** | Pelajar dan Mahasiswa | Dasar – Menengah | Beranda, Kemiskinan, Pendidikan, Kesehatan, Metodologi | Tinggi |
| **P3** | Peneliti dan Akademisi | Tinggi | Analisis Data, Metodologi & Sumber Data, Peta Interaktif | Tinggi |
| **P4** | Pemangku Kepentingan Pemerintah & Kebijakan Publik | Menengah – Tinggi | Beranda, Kemiskinan/Pendidikan/Kesehatan, Peta Interaktif, Analisis Data | Tinggi |
| **P5** | Jurnalis dan Pegiat Data | Menengah – Tinggi | Beranda, Analisis Data, Peta Interaktif, Metodologi & Sumber Data | Tinggi |

---

## 2. Profil Lengkap 5 Persona Pengguna

### Persona 1 (P1) — Masyarakat Umum (*General Public*)

- **Profil Pengguna:** Warga Provinsi Lampung atau masyarakat Indonesia berusia 18–55 tahun (pekerja swasta, wirausaha, ibu rumah tangga, tokoh komunitas) yang mengakses informasi mayoritas lewat ponsel pintar (*mobile*) maupun laptop. Tidak memiliki latar belakang statistik formal dan membaca data untuk rasa ingin tahu atau pemahaman konteks daerah tempat tinggalnya.
- **Tujuan Utama:** Mengetahui kondisi terkini kabupaten/kota tempat tinggalnya pada aspek kemiskinan, pendidikan, dan kesehatan, serta membandingkannya secara sederhana dengan kabupaten/kota lain di Lampung.
- **Masalah (*Problems*):**
  - Tabel angka statistik resmi terlalu padat dan tidak langsung menjelaskan arti istilah seperti "Rata-rata Lama Sekolah (Metode Baru)" atau "UHH LF SP2020".
  - Sulit melihat posisi daerahnya dibandingkan 14 daerah lain tanpa menghitung atau mengurutkan manual.
  - Khawatir tertipu infografis media sosial yang tidak mencantumkan tahun dan sumber data.
- **Kebutuhan Informasi:** Ringkasan angka terbaru (2025) yang jelas, penjelasan definisi indikator dalam bahasa populer, perbandingan sederhana antarwilayah, peta sebaran yang mudah diklik/disentuh, dan penandaan jelas mengenai tahun serta sumber BPS.
- **Aksi yang Diharapkan:** Membuka Beranda, meninjau 3 kartu indikator, mengklik peta kabupaten/kota domisilinya pada Peta Interaktif, melihat tren 2021–2025 daerahnya, lalu membandingkannya dengan 1–2 wilayah tetangga.
- **Kriteria Keberhasilan:** Pengguna mampu menemukan nilai Kemiskinan, RLS, dan UHH kabupaten/kotanya pada tahun 2025 dalam waktu `≤ 20` detik dan memahami artinya tanpa perlu membaca dokumen teknis panjang.

### Persona 2 (P2) — Pelajar dan Mahasiswa (*Students*)

- **Profil Pengguna:** Siswa SMA/MA serta mahasiswa S1/D3/D4 (ekonomi, geografi, sosiologi, kesehatan masyarakat, statistika, ilmu komputer) di Lampung maupun luar Lampung yang mengakses melalui laptop atau ponsel saat mengerjakan tugas kuliah, makalah, skripsi, atau proyek analisis data.
- **Tujuan Utama:** Mempelajari indikator pembangunan daerah, memahami perbedaan capaian antarwilayah, serta memperoleh referensi data terverifikasi dan sitasi sumber BPS yang benar untuk tugas akademik.
- **Masalah (*Problems*):**
  - Sering salah memahami satuan (`persen` vs `poin persentase` untuk perubahan kemiskinan; `tahun` untuk RLS dan UHH).
  - Kesulitan mencari definisi resmi BPS dan cara mengutip sumber data secara tepat.
  - Membutuhkan perbandingan cepat tren 5 tahun antar beberapa kabupaten/kota untuk bahan bahasan tugas.
- **Kebutuhan Informasi:** Definisi indikator beserta seri metodologi (Maret, Metode Baru, LF SP2020), grafik tren 2021–2025, tabel peringkat 15 wilayah, perbandingan antarkabupaten/kota, contoh format sitasi sumber BPS, serta kamus data.
- **Aksi yang Diharapkan:** Menjelajahi halaman Kemiskinan, Pendidikan, dan Kesehatan; memilih beberapa kabupaten/kota pada fitur perbandingan; membaca bagian metodologi untuk menyalin definisi dan sumber referensi resmi.
- **Kriteria Keberhasilan:** Pelajar/mahasiswa dapat menjelaskan dengan tepat definisi ketiga indikator, membandingkan minimal 2 kabupaten/kota lintas tahun 2021–2025, dan menyalin sitasi BPS yang akurat beserta tahun referensinya.

### Persona 3 (P3) — Peneliti dan Akademisi (*Researchers and Academics*)

- **Profil Pengguna:** Dosen, peneliti lembaga riset, mahasiswa pascasarjana, dan analis sosial-ekonomi yang menuntut presisi numerik (2 desimal asli), kejelasan metode agregasi, transparansi keterbatasan statistik, dan kemampuan meninjau seluruh 225 observasi serta metrik korelasi.
- **Tujuan Utama:** Menelaah tren historis 2021–2025, menganalisis disparitas antarwilayah, memeriksa hubungan antarindikator beserta uji sensitivitas (*IQR flags*), memverifikasi proses validasi dan *provenance* data, serta mengakses dataset terproses jika tersedia dan diizinkan.
- **Masalah (*Problems*):**
  - Portal visualisasi publik sering membulatkan angka secara tidak konsisten, menyembunyikan metode klasifikasi peta, atau mencampuradukkan rata-rata wilayah dengan rata-rata tertimbang populasi.
  - Analisis korelasi pada dashboard publik kerap disajikan tanpa nilai *p-value*, perbandingan Pearson vs Spearman, maupun analisis sensitivitas terhadap observasi ekstrem perkotaan (Bandar Lampung dan Metro).
  - Asal-usul batas peta dan keselarasan kode wilayah (kode BPS 4-digit vs Kemendagri PUM) jarang didokumentasikan secara terbuka.
- **Kebutuhan Informasi:** Tabel lengkap 225 observasi (filterable), statistik perubahan dan kesenjangan 2021–2025, matriks korelasi (*pooled*, tahunan, perubahan) lengkap dengan uji sensitivitas (`n=75` vs `n=65`/`n=73`), rincian validasi Wave 1–3C.3, kamus data, informasi `domain_id`/`var_id`, serta akses unduh data tervalidasi (jika diizinkan ketentuan BPS dan disetujui pemilik proyek).
- **Aksi yang Diharapkan:** Membuka halaman Analisis Data untuk mengeksplorasi *scatter plot* dan perbandingan korelasi penuh vs sensitivitas, memeriksa halaman Metodologi & Sumber Data (termasuk kamus data dan pemetaan kode wilayah), serta memverifikasi angka per kabupaten/kota di tabel data.
- **Kriteria Keberhasilan:** Peneliti dapat memverifikasi asal-usul setiap angka hingga `domain_id` dan `var_id` BPS, memahami alasan pembalikan tanda korelasi Kemiskinan–RLS pada uji sensitivitas, dan mengonfirmasi tidak adanya manipulasi data.

### Persona 4 (P4) — Pemangku Kepentingan Pemerintah dan Kebijakan Publik (*Government & Public Policy Stakeholders*)

> **Batasan Penting:** Lampung Insight **bukan** sistem pendukung keputusan resmi pemerintah (*official government decision-making system*), melainkan referensi eksplorasi statistik independen berbasis data publik BPS yang dapat dimanfaatkan sebagai bahan bacaan awal atau pelengkap konteks.

- **Profil Pengguna:** Staf perencana daerah, analis kebijakan publik, anggota DPRD/staf ahli, organisasi masyarakat sipil (*CSO*), atau pegiat pembangunan daerah yang membutuhkan gambaran cepat ketimpangan wilayah dan perkembangan 5 tahun terakhir di Provinsi Lampung.
- **Tujuan Utama:** Meninjau capaian dan disparitas antar-15 kabupaten/kota, mengidentifikasi wilayah dengan nilai tertinggi/terendah maupun perubahan terbesar/terkecil selama 2021–2025, dan memperoleh bukti statistik yang transparan untuk bahan diskusi publik.
- **Masalah (*Problems*):**
  - Penyusunan ringkasan perbandingan lintas 15 kabupaten/kota secara manual dari beberapa publikasi BPS memakan waktu.
  - Perlu kehati-hatian agar bahan paparan tidak mengutip batas statistik Wilkerstat sebagai batas administratif hukum definitif atau mengklaim hubungan sebab-akibat yang tidak terbukti.
- **Kebutuhan Informasi:** Ringkasan kesenjangan (*max–min gap*) 2021–2025 (mis. kesenjangan Kemiskinan menyempit dari `12,09` ke `9,86` pp sementara kesenjangan UHH melebar dari `1,33` ke `1,70` tahun), peringkat 2025 dan pergerakan peringkat 2021–2025, peta sebaran 2025 dengan kelas *Fisher–Jenks*, serta catatan metodologis yang tegas.
- **Aksi yang Diharapkan:** Meninjau ringkasan lintas indikator di Beranda, membuka halaman Kemiskinan/Pendidikan/Kesehatan untuk memeriksa peringkat dan perubahan 2021–2025, serta mengeksplorasi Peta Interaktif 2025 untuk memetakan klaster geografis.
- **Kriteria Keberhasilan:** Pemangku kepentingan dapat meninjau perbedaan capaian dan perubahan 5 tahun seluruh 15 wilayah secara transparan dalam satu sesi eksplorasi dengan pemahaman utuh atas batasan data BPS.

### Persona 5 (P5) — Jurnalis dan Pegiat Data (*Journalists and Data Enthusiasts*)

- **Profil Pengguna:** Jurnalis data media lokal/nasional, editor infografis, dan pegiat visualisasi data publik yang bekerja dengan tenggat waktu ketat dan membutuhkan angka terverifikasi, rujukan grafik yang rapi, serta kepastian periode publikasi dan sumber.
- **Tujuan Utama:** Menemukan temuan statistik yang akurat dan layak berita (seperti kabupaten dengan penurunan kemiskinan terbesar atau perbandingan kota vs kabupaten pada RLS), memverifikasi sumber dan periode survei, serta memperoleh rujukan visualisasi yang bersih.
- **Masalah (*Problems*):**
  - Tenggat waktu liputan meningkatkan risiko kesalahan kutip tahun referensi (mis. menganggap data Maret 2025 sebagai rata-rata setahun penuh atau mencampur seri UHH lama dengan LF SP2020).
  - Sulit melakukan verifikasi cepat apakah sebuah nilai ekstrem (seperti RLS Kota Metro `11,19` tahun atau Kemiskinan Lampung Utara `15,78%`) merupakan data valid atau galat input.
- **Kebutuhan Informasi:** Sorotan statistik terverifikasi, peringkat ekstrem (tertinggi/terendah) per tahun, pergerakan peringkat 2021–2025, penandaan tegas tahun referensi & seri metodologi, status verifikasi observasi ekstrem, serta tautan langsung ke sumber resmi BPS dan pratinjau grafik statis/interaktif.
- **Aksi yang Diharapkan:** Membuka Beranda untuk melihat sorotan utama, menyaring tahun 2021–2025 pada grafik peringkat, mengecek panel metodologi untuk memastikan periode rilis dan tautan BPS, serta mengonfirmasi konteks korelasi sebelum menulis narasi.
- **Kriteria Keberhasilan:** Jurnalis dapat memverifikasi angka, tahun referensi, seri indikator, dan tautan sumber resmi BPS dalam waktu `< 60` detik dengan akurasi kutipan 100%.

---

## 3. Cerita Pengguna (*User Stories*) dan Kriteria Penerimaan (*Acceptance Criteria*)

Seluruh cerita pengguna ditulis dalam format baku: *"Sebagai [tipe pengguna], saya ingin [aksi], agar saya dapat [manfaat]."* (setara dengan *"As a [user type], I want to [action], so that I can [benefit]."*).

### 3.1 Kelompok A — Ringkasan Beranda dan Navigasi Inti

| ID | User Story | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| **US-01** | Sebagai **Masyarakat Umum**, saya ingin melihat ringkasan tiga indikator utama Provinsi Lampung pada tahun referensi terbaru yang terverifikasi (2025) di halaman Beranda, agar saya dapat langsung memahami gambaran umum kondisi pembangunan Lampung. | **Must Have** | 1. Menampilkan 3 kartu ringkasan: Persentase Penduduk Miskin (`9,55%` / rata-rata sederhana `9,546000%`, Δ `−2,60` pp sejak 2021), RLS (`8,54` tahun / `8,543333`, Δ `+0,36` tahun), dan UHH LF SP2020 (`74,62` tahun / `74,617333`, Δ `+0,90` tahun).<br>2. Setiap kartu melabeli secara eksplisit **"Rata-rata sederhana 15 kab./kota (2025)"** bukan agregat tertimbang populasi.<br>3. Menampilkan tahun referensi `2025` (rentang data `2021–2025`) dan tidak pernah menampilkan klaim *real-time* atau data tahun di luar dataset.<br>4. Setiap kartu memuat tautan langsung menuju halaman indikator terkait dan atribusi sumber BPS. |
| **US-02** | Sebagai **Masyarakat Umum**, saya ingin menavigasi dengan jelas antar 7 halaman utama melalui menu navigasi atas (desktop) dan menu laci responsif (ponsel), agar saya dapat berpindah antar topik tanpa kebingungan. | **Must Have** | 1. Seluruh 7 halaman (`Beranda`, `Kemiskinan`, `Pendidikan`, `Kesehatan`, `Peta Interaktif`, `Analisis Data`, `Metodologi & Sumber Data`) dapat dijangkau dalam `1` klik dari bilah navigasi utama.<br>2. Status halaman aktif ditandai secara visual dan atribut `aria-current="page"`.<br>3. Dapat dioperasikan penuh via keyboard (`Tab`, `Enter`, `Escape`) dan memiliki tautan *"Lewati ke konten utama"* (*skip link*). |
| **US-03** | Sebagai **Jurnalis dan Pegiat Data**, saya ingin melihat sorotan statistik terverifikasi (nilai tertinggi, terendah, dan perubahan 2021–2025) beserta pratinjau tren dan peta di Beranda, agar saya dapat segera mengidentifikasi temuan penting dan menelusuri detailnya. | **Must Have** | 1. Menampilkan sorotan faktual 2025 (mis. Kemiskinan terendah Mesuji `5,92%`, tertinggi Lampung Utara `15,78%`; RLS tertinggi Metro `11,19` tahun, terendah Mesuji `7,30` tahun; UHH tertinggi Metro `75,86` tahun, terendah Mesuji `74,16` tahun).<br>2. Pratinjau tren (2021–2025) dan pratinjau peta 2025 memiliki tombol aksi jelas menuju halaman Analisis Data dan Peta Interaktif.<br>3. Seluruh angka cocok 100% dengan `lampung_insight_dataset.csv`. |

### 3.2 Kelompok B — Eksplorasi Halaman Indikator (Kemiskinan, Pendidikan, Kesehatan)

| ID | User Story | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| **US-04** | Sebagai **Pelajar dan Mahasiswa**, saya ingin melihat grafik tren historis 2021–2025 pada masing-masing halaman indikator (Kemiskinan, Pendidikan, Kesehatan) beserta kemampuan menyorot satu atau lebih kabupaten/kota, agar saya dapat mempelajari pola perubahan daerah dari waktu ke waktu. | **Must Have** | 1. Menampilkan grafik garis tren rata-rata sederhana 15 kabupaten/kota (2021–2025) serta rentang minimum–maksimum tahunan.<br>2. Pengguna dapat memilih 1–5 kabupaten/kota untuk ditampilkan garis trennya dibandingkan rata-rata 15 wilayah.<br>3. Tooltip menampilkan nama wilayah, tahun, nilai presisi 2 desimal asli, dan satuan baku (`%` atau `Tahun`).<br>4. Sumber BPS (`domain_id`, `var_id`) dan catatan rata-rata sederhana tampil di bawah grafik. |
| **US-05** | Sebagai **Pemangku Kepentingan Pemerintah & Kebijakan Publik**, saya ingin melihat peringkat lengkap seluruh 15 kabupaten/kota pada tahun yang dipilih (`2021–2025`) beserta perubahan 2021–2025 pada setiap halaman indikator, agar saya dapat mengidentifikasi wilayah dengan capaian tertinggi, terendah, dan perubahan terbesar. | **Must Have** | 1. Grafik batang horizontal peringkat 15 wilayah mendukung pemilih tahun (`2021`, `2022`, `2023`, `2024`, `2025`; *default* `2025`).<br>2. Arah peringkat mengikuti standar Wave 3A/3B secara eksplisit: Kemiskinan terendah = Peringkat 1; RLS & UHH tertinggi = Peringkat 1, disertai catatan arah peringkat.<br>3. Menampilkan grafik atau kolom perubahan absolut 2021–2025 (`poin persentase` untuk Kemiskinan; `tahun` untuk RLS & UHH) dan pergerakan peringkat (`ranking_movement.csv`).<br>4. Nilai tertinggi dan terendah pada tahun terpilih disorot secara jelas dengan label teks (tidak hanya warna). |
| **US-06** | Sebagai **Pelajar dan Mahasiswa**, saya ingin membaca penjelasan definisi indikator dan seri metodologinya langsung di halaman indikator terkait (termasuk penjelasan seri Maret untuk Kemiskinan, Metode Baru untuk RLS, dan LF SP2020 untuk UHH), agar saya tidak salah menafsirkan makna angka. | **Must Have** | 1. Setiap halaman indikator memuat panel *"Definisi & Metodologi Indikator"* yang ringkas namun akurat sesuai `data/metadata.json`.<br>2. Halaman Kesehatan menjelaskan secara khusus seri **Long Form SP2020 (LF SP2020)** dan peringatan agar tidak dibandingkan langsung dengan seri UHH pra-LF SP2020.<br>3. Menyediakan tautan menuju halaman `Metodologi & Sumber Data` untuk detail lengkap. |
| **US-07** | Sebagai **Masyarakat Umum**, saya ingin melihat peta koroplet tahun 2025 yang tertanam di setiap halaman indikator, agar saya dapat melihat sebaran spasial indikator tersebut tanpa harus berpindah halaman terlebih dahulu. | **Must Have** | 1. Menampilkan peta koroplet 2025 khusus indikator halaman tersebut dengan klasifikasi *Fisher–Jenks* 5 kelas dan palet warna *sequential* Wave 3C.3.<br>2. Melabeli secara eksplisit **"Tahun Referensi Peta: 2025"** dan mencantumkan atribusi BPS Wilkerstat 2025 Periode 1 beserta penyangkalan batas statistik.<br>3. Menyediakan tombol *"Buka di Peta Interaktif"* untuk eksplorasi layar penuh. |

### 3.3 Kelompok C — Eksplorasi Geospasial (`Peta Interaktif`)

| ID | User Story | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| **US-08** | Sebagai **Masyarakat Umum**, saya ingin memilih indikator (Kemiskinan, Pendidikan, atau Kesehatan) pada halaman Peta Interaktif untuk melihat sebaran geografis 15 kabupaten/kota tahun 2025, agar saya dapat memahami perbedaan antarwilayah secara visual. | **Must Have** | 1. Pemilih indikator beralih secara mulus antar 3 indikator tervalidasi dengan memperbarui warna poligon, legenda 5 kelas *Fisher–Jenks*, dan ringkasan statistik.<br>2. Pemilih tahun hanya menampilkan tahun yang memiliki integrasi geospasial tervalidasi (**hanya `2025` pada rilis v1**), dengan keterangan jelas bahwa data geospasial 2021–2024 belum tersedia (bukan elemen *dropdown* palsu).<br>3. Peta menampilkan seluruh 15 kabupaten/kota (termasuk pulau pesisir dan wilayah kecil seperti Kota Metro & Kota Bandar Lampung) tanpa pemotongan wilayah. |
| **US-09** | Sebagai **Pemangku Kepentingan Pemerintah & Kebijakan Publik**, saya ingin mengarahkan kursor (*hover*) atau mengklik suatu kabupaten/kota di peta—atau memilihnya dari daftar/pencarian wilayah—agar saya dapat membuka panel detail berisi profil 3 indikator 2025 dan tren singkat 2021–2025 wilayah tersebut. | **Must Have** | 1. *Hover* menampilkan tooltip ringkas: nama wilayah (`Kabupaten`/`Kota`), kode wilayah BPS, nilai 2025 (2 desimal), satuan, dan kelas *Fisher–Jenks*.<br>2. Klik pada poligon (atau pemilihan via dropdown/tabel pendamping untuk akses keyboard & wilayah kecil) membuka panel detail wilayah berisi nilai 2025 ketiga indikator, peringkat 2025, perubahan 2021–2025, dan tautan ke perbandingan wilayah.<br>3. Setiap peta secara permanen menampilkan atribusi BPS Wilkerstat 2025 Periode 1, tanggal akses, tautan `sig.bps.go.id`, dan penyangkalan batas pemetaan statistik (bukan batas hukum definitif). |
| **US-10** | Sebagai **Pengguna Pembaca Layar / Keyboard**, saya ingin mengakses seluruh data yang tampil di peta melalui tabel data pendamping yang terhubung dengan seleksi peta, agar saya dapat menafsirkan sebaran geografis tanpa bergantung pada penglihatan warna atau pointer mouse. | **Must Have** | 1. Di samping atau di bawah peta tersedia tabel lengkap 15 wilayah yang dapat diurutkan (nama, nilai, peringkat, kelas *Fisher–Jenks* `K1–K5`).<br>2. Memilih baris pada tabel menyorot wilayah terkait di peta dan membuka panel detail wilayah.<br>3. Legenda menggunakan kode kelas (`K1`–`K5`) dan rentang numerik eksplisit sehingga tidak bergantung pada persepsi warna semata. |

### 3.4 Kelompok D — Analisis Data & Perbandingan Antarwilayah (`Analisis Data`)

| ID | User Story | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| **US-11** | Sebagai **Pemangku Kepentingan Pemerintah & Kebijakan Publik**, saya ingin membandingkan 2 hingga 4 kabupaten/kota secara berdampingan (*side-by-side*) lintas tiga indikator dan periode 2021–2025, agar saya dapat melihat profil perbandingan dan laju perubahan antarwilayah secara adil tanpa skor komposit. | **Must Have** | 1. Pengguna dapat memilih minimal 2 dan maksimal 4 kabupaten/kota secara bersamaan.<br>2. Menampilkan perbandingan per indikator secara terpisah (nilai 2021, nilai 2025, perubahan absolut, perubahan relatif %, peringkat 2021 vs 2025, dan grafik tren mini).<br>3. Tidak pernah menggabungkan 3 indikator menjadi satu skor indeks komposit atau peringkat total.<br>4. Menyediakan status kosong (*empty state*) yang ramah jika pengguna menghapus seluruh pilihan wilayah. |
| **US-12** | Sebagai **Peneliti dan Akademisi**, saya ingin menelaah matriks korelasi, diagram pencar (*scatter plot*), dan perbandingan hasil korelasi penuh vs uji sensitivitas antarindikator, agar saya dapat memahami hubungan statistik lintas wilayah dengan penuh kehati-hatian metodologis. | **Must Have** | 1. Menampilkan matriks korelasi Pearson (`r`) dan Spearman (`ρ`) untuk mode *Pooled* (`n=75`), Tahunan (`n=15`, pemilih tahun `2021–2025`), dan Perubahan 2021–2025 (`n=15`) bersumber langsung dari `pooled_correlation.csv`, `annual_correlation.csv`, dan `change_correlation.csv`.<br>2. Menampilkan *scatter plot* interaktif untuk 3 pasangan indikator dengan penandaan bentuk/simbol khusus (bukan hanya warna) bagi observasi bertanda IQR (Bandar Lampung & Metro pada RLS; Metro 2024–2025 pada UHH).<br>3. Menyediakan tombol/tab uji sensitivitas (`correlation_sensitivity.csv`) yang menampilkan perubahan koefisien secara eksplisit (termasuk pembalikan arah Pearson Kemiskinan–RLS dari `−0,2223` menjadi `+0,4273`).<br>4. Menampilkan kotak peringatan metodologis yang tegas: **korelasi deskriptif tidak membuktikan sebab-akibat** dan pengamatan *pooled* tidak saling independen. |
| **US-13** | Sebagai **Peneliti dan Akademisi**, saya ingin melihat dinamika kesenjangan antarwilayah (*regional gap* 2021–2025) dan tabel eksplorasi 225 observasi yang dapat disaring menurut wilayah, indikator, dan tahun, agar saya dapat memeriksa angka mentah tervalidasi secara langsung. | **Should Have** | 1. Grafik kesenjangan (*max–min gap*) 2021–2025 menampilkan perkembangan selisih nilai ekstrem tiap indikator (`regional_gap.csv`).<br>2. Tabel data tervalidasi mendukung filter indikator, tahun (`2021–2025`), pencarian nama wilayah, dan pengurutan kolom dengan tampilan presisi 2 desimal asli. |

### 3.5 Kelompok E — Transparansi, Metodologi, dan Ekspor Data (`Metodologi & Sumber Data`)

| ID | User Story | Prioritas | Kriteria Penerimaan (*Acceptance Criteria*) |
|---|---|---|---|
| **US-14** | Sebagai **Jurnalis dan Pegiat Data**, saya ingin memeriksa seluruh sumber data BPS (termasuk `domain_id`, `var_id`, tanggal akses, tautan resmi), sumber geometri Wilkerstat, ringkasan proses validasi, keterbatasan metodologis, dan kamus data di satu halaman khusus, agar saya dapat memverifikasi kredibilitas platform sebelum mengutipnya. | **Must Have** | 1. Halaman `Metodologi & Sumber Data` memuat 9 komponen wajib: sumber data, definisi indikator, periode koleksi, ringkasan proses validasi Wave 1–3C.3, sumber & status batas geografis Wilkerstat, keterbatasan metodologis, kebijakan pembaruan, teks atribusi & penafian non-afiliasi BPS, serta kamus data (*data dictionary*).<br>2. Menampilkan penanda kesegaran data statis secara jelas: *"Periode Referensi Tervalidasi: 2021–2025 (Peta Geospasial: 2025)"*.<br>3. Menyediakan tombol salin cepat (*copy citation*) untuk format sitasi sumber BPS. |
| **US-15** | Sebagai **Peneliti dan Akademisi**, saya ingin mengunduh berkas CSV terproses yang tervalidasi (dan/atau pratinjau visualisasi statis PNG/SVG Wave 3B & 3C.3) disertai atribusi dan metadata sumber, agar saya dapat memanfaatkannya untuk keperluan riset sesuai ketentuan penggunaan BPS. | **Should Have** | 1. Tautan unduh hanya menyediakan berkas tervalidasi (`lampung_insight_dataset.csv`, `lampung_indicator_2025_joined.csv`, atau paket CSV per indikator) beserta teks atribusi wajib BPS.<br>2. Pelaksanaan fitur unduh GeoJSON/CSV di rilis publik diverifikasi terlebih dahulu terhadap keputusan pemilik proyek (Pertanyaan Terbuka #2 pada `BPS_WAVE_3D1_PRODUCT_STRATEGY.md`). |
| **US-16** | Sebagai **Jurnalis dan Pegiat Data**, saya ingin menyalin tautan berbagi (*shareable URL*) dengan parameter filter wilayah/indikator yang sedang saya lihat (mis. perbandingan 2 kabupaten), agar rekan redaksi dapat membuka tampilan yang sama persis. | **Could Have** | 1. Parameter filter pada halaman Analisis Data dan Peta Interaktif tersinkronisasi dengan *query string* URL yang divalidasi secara ketat (*whitelist*).<br>2. Jika parameter URL tidak valid, aplikasi jatuh balik (*fallback*) secara aman ke kondisi *default* tanpa galat. |
| **US-17** | Sebagai **Pelajar dan Mahasiswa**, saya ingin melihat galeri arsip visualisasi statis resolusi tinggi (6 grafik Wave 3B dan 3 peta Wave 3C.3) sebagai referensi cetak/laporan, agar saya memiliki alternatif gambar siap baca yang sudah tervalidasi QA. | **Could Have** | 1. Galeri menampilkan metadata, judul, resolusi, dan catatan sumber tiap gambar PNG/SVG hasil Wave 3B dan Wave 3C.3.<br>2. Tidak menggantikan grafik/peta interaktif utama dan dimuat secara *lazy loading*. |

---

## 4. Prioritisasi Kebutuhan (*MoSCoW Matrix*)

| Kategori MoSCoW | Cakupan Fitur pada Lampung Insight | ID User Story Terkait | Justifikasi Produk |
|---|---|---|---|
| **Must Have** *(Wajib ada pada rilis awal v1)* | - 7 halaman utama terstruktur + navigasi responsif & aksesibel WCAG 2.2 AA<br>- Ringkasan 3 indikator 2025 di Beranda (rata-rata sederhana 15 wilayah, bukan agregat tertimbang)<br>- Grafik tren 2021–2025, peringkat tahunan (`2021–2025`), dan perubahan 2021–2025 pada 3 halaman indikator<br>- Peta koroplet 2025 (*Fisher–Jenks* 5 kelas) tertanam di halaman indikator & halaman Peta Interaktif penuh dengan panel detail wilayah + tabel pendamping<br>- Perbandingan 2–4 wilayah berdampingan (tanpa skor komposit)<br>- Matriks korelasi + *scatter plot* + uji sensitivitas IQR + peringatan non-kausalitas<br>- Halaman Metodologi & Sumber Data lengkap (termasuk atribusi BPS, penyangkalan Wilkerstat, kamus data, non-afiliasi) | US-01 s.d. US-12, US-14 | Menjawab seluruh tujuan inti produk (`PG-01` s.d. `PG-06`) dan menjaga kepatuhan penuh terhadap akurasi statistik serta ketentuan BPS |
| **Should Have** *(Sangat disarankan di v1 jika kapasitas terpenuhi, atau iterasi v1.1)* | - Grafik kesenjangan (*regional gap* 2021–2025) & tabel eksplorasi interaktif seluruh 225 observasi dengan pencarian/filter<br>- Tombol salin sitasi BPS otomatis<br>- Unduhan CSV tervalidasi & metadata (setelah persetujuan tata kelola pemilik proyek) | US-13, US-14 (salin sitasi), US-15 | Memperkuat kegunaan bagi peneliti, mahasiswa, dan jurnalis tanpa menambah kompleksitas arsitektur server |
| **Could Have** *(Nilai tambah opsional untuk rilis lanjutan)* | - Sinkronisasi filter ke *shareable URL query parameters*<br>- Galeri arsip visualisasi statis resolusi tinggi (Wave 3B & 3C.3)<br>- Mode cetak rapi (*print stylesheet*) untuk ringkasan profil 1 wilayah | US-16, US-17 | Meningkatkan kenyamanan berbagi referensi namun bukan penghambat peluncuran v1 |
| **Won't Have (Initial Release / v1)** *(Secara sadar dikeluarkan dari v1)* | - Data *real-time* atau integrasi langsung (*live proxy*) ke BPS Web API dari browser pengguna<br>- Peta koroplet historis tahun `2021–2024` *(sebelum proses integrasi & validasi geospasial historis disetujui pada gelombang tersendiri)*<br>- Indeks kesejahteraan komposit / skor gabungan antarindikator<br>- Mesin rekomendasi kebijakan otomatis / peramalan (*forecasting/ML*)<br>- Sistem akun pengguna, login, komentar publik, atau CMS dinamis<br>- Batas level kecamatan/desa atau batas hukum BIG (hingga sumber BIG tersedia resmi dan tervalidasi)<br>- Mode gelap (*dark mode*) kustom yang belum diaudit kontras kartografinya | — | Menjaga kejujuran data, mencegah *scope creep*, menghindari *over-engineering*, dan memastikan seluruh klaim produk 100% didukung aset tervalidasi |

---

## 5. Matriks Keterlacakan Persona ke Kebutuhan (*Traceability Matrix*)

| Persona | Must Have Utama | Should Have | Ukuran Kepuasan Inti |
|---|---|---|---|
| **P1 — Masyarakat Umum** | US-01, US-02, US-04, US-07, US-08, US-09, US-10 | — | Menemukan dan memahami kondisi wilayahnya `≤ 20` detik |
| **P2 — Pelajar & Mahasiswa** | US-02, US-04, US-05, US-06, US-11, US-14 | US-13, US-15 | Membandingkan wilayah & menyalin definisi/sitasi BPS tanpa galat |
| **P3 — Peneliti & Akademisi** | US-05, US-06, US-11, US-12, US-14 | US-13, US-15 | Memverifikasi 2 desimal asli, sensitivitas korelasi, & *provenance* data |
| **P4 — Pemangku Kepentingan Kebijakan** | US-01, US-05, US-08, US-09, US-11, US-14 | US-13 | Mengidentifikasi disparitas & tren 15 wilayah dengan konteks batasan jelas |
| **P5 — Jurnalis & Pegiat Data** | US-03, US-05, US-09, US-12, US-14 | US-13, US-15 | Verifikasi angka, seri metodologi, & sumber BPS dalam `< 60` detik |
