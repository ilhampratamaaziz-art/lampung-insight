# Lampung Insight

**Interactive Regional Development Dashboard — Satu Provinsi, 15 Realitas. (2021–2025)**  
Dikembangkan untuk **AI & Coding Dashboard Challenge 2026** — *"Data for Better Future: From Data to Insight, From Insight to Solution."*

- **Subtema Kompetisi:** **Sosial dan Kependudukan** — *Lampung Insight mengangkat subtema Sosial dan Kependudukan dengan fokus pada analisis kesejahteraan masyarakat di Provinsi Lampung melalui indikator kemiskinan, pendidikan, dan kesehatan.*
- **Tim Pengembang:** Tim **Trio Ombak** — **Universitas Teknokrat Indonesia**
- **Situs Produksi:** https://lampung-insight.pages.dev/
- **Status Independen:** Lampung Insight adalah Interactive Regional Development Dashboard independen berbasis data resmi Badan Pusat Statistik (BPS). Platform ini bukan situs web resmi dan tidak berafiliasi dengan BPS atau instansi pemerintah.

---

## 1. Gambaran Singkat & Pertanyaan Analisis

Lampung Insight menyajikan analisis komparatif, tren lima tahunan, pemetaan koroplet interaktif, evaluasi kesenjangan & konvergensi, tipologi wilayah, korelasi deskriptif, serta asisten tanya-jawab data BPS untuk seluruh **15 kabupaten/kota** di Provinsi Lampung periode **2021–2025**.

Platform ini dirancang untuk menjawab empat pertanyaan utama pembangunan daerah:

1. **Bagaimana kondisi pembangunan di 15 kabupaten/kota Provinsi Lampung pada 2021–2025?**
2. **Apakah kesenjangan antarwilayah semakin menyempit atau justru melebar?**
3. **Wilayah mana yang menghadapi tantangan pembangunan pada lebih dari satu dimensi indikator?**
4. **Bagaimana keterkaitan deskriptif antara kemiskinan, pendidikan (RLS), dan kesehatan (UHH), serta bagaimana sensitivitasnya terhadap wilayah perkotaan ekstrem?**

### Tujuh Rute Publik Aplikasi Web

| Rute | Ringkasan Konten |
|---|---|
| `/` | Beranda — ringkasan eksekutif 2025, 4 pertanyaan analisis, eksplorasi cepat wilayah, dan sintesis temuan utama |
| `/kemiskinan/` | Tren 2021–2025, peringkat 15 wilayah, tabel interaktif, dan rekomendasi Kemiskinan |
| `/pendidikan/` | Tren, peringkat, kesenjangan kota–kabupaten, dan rekomendasi Rata-rata Lama Sekolah (RLS) |
| `/kesehatan/` | Tren, *Cleveland Dot Plot*, pelebaran gap, dan rekomendasi Umur Harapan Hidup (UHH) |
| `/peta-interaktif/` | Peta koroplet interaktif Leaflet (15 kabupaten/kota, tahun 2025, 3 indikator, *Fisher–Jenks* `k = 5`, tanpa basemap eksternal) |
| `/analisis-data/` | Kesenjangan (CV & gap), konvergensi 2021–2025, tipologi 3 dimensi berbasis median 2025, pembanding multi-wilayah, korelasi & uji sensitivitas IQR |
| `/metodologi/` | Transparansi sumber BPS, *crosswalk* kode wilayah, glosarium metodologi, sitasi, dan unduhan data publik serta data turunan |

---

## 2. Sumber Data Resmi BPS

Seluruh angka dasar pada dataset utama bersumber dari **Badan Pusat Statistik (BPS)** melalui BPS Web API (**domain `1800`** — Provinsi Lampung) dan diverifikasi silang terhadap tabel serta publikasi resmi BPS Provinsi Lampung:

- **Dataset Utama:** [`data/processed/lampung_insight_dataset.csv`](data/processed/lampung_insight_dataset.csv)
- **Total Observasi:** `225` baris (`15` kabupaten/kota × `5` tahun `2021–2025` × `3` indikator; `0` nilai hilang, `0` duplikat)
- **Tanggal Ekstraksi Sumber:** **25 November 2026**
- **SHA-256 Dataset Utama:** `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`

| Indikator Resmi BPS | `var_id` (`domain 1800`) | Satuan | Metodologi & Cakupan | Observasi |
|---|---:|---|---|---:|
| **Persentase Penduduk Miskin** | `36` | Persen (`%`) | Seri tahunan BPS; pembanding resmi mengacu pada periode **Maret** (tidak dicampur dengan periode September) | 75 |
| **Rata-rata Lama Sekolah (Metode Baru)** | `243` | Tahun | Metode Baru penghitungan IPM BPS usia 25+ | 75 |
| **Umur Harapan Hidup Saat Lahir (UHH)** | `241` | Tahun | Metode Baru berbasis **Long Form SP2020 (LF SP2020)** | 75 |

- **Batas Geografis Peta 2025:** **Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1** dari BPS RI (`EPSG:4326`, `15` fitur `MultiPolygon`, tanpa simplifikasi geometri), digabungkan secara deterministik ke `45` nilai indikator tahun `2025` melalui kode wilayah 4 digit BPS (`1801`–`1813`, `1871`, `1872`).

### Relevansi & Pemetaan SDGs / TPB (Konteks Analisis)

Ketiga indikator resmi BPS dan analisis kesenjangan antarwilayah pada Lampung Insight memiliki relevansi tematik terhadap empat Tujuan Pembangunan Berkelanjutan (*Sustainable Development Goals* / TPB). Pemetaan di bawah membedakan secara eksplisit antara indikator yang mengukur dimensi secara langsung dan indikator yang berperan sebagai **proksi atau konteks analisis**:

| Tujuan SDGs / TPB | Indikator / Analisis pada Lampung Insight | Peran dalam Pemetaan | Cakupan & Batas Interpretasi |
|---|---|---|---|
| **SDG 1 — Tanpa Kemiskinan** | Persentase Penduduk Miskin (`var_id=36`, Seri Maret) | **Ukuran langsung kemiskinan daerah (BPS)** | Mengukur proporsi penduduk dengan pengeluaran per kapita di bawah Garis Kemiskinan BPS di 15 kabupaten/kota; relevan dengan pemantauan kemiskinan daerah, namun tidak mencakup dimensi kemiskinan multidimensi atau seluruh target SDG 1. |
| **SDG 3 — Kehidupan Sehat dan Sejahtera** | Umur Harapan Hidup Saat Lahir (`var_id=241`, LF SP2020) | **Proksi / konteks makro kesehatan penduduk** | Menggambarkan capaian derajat kesehatan dan kondisi mortalitas secara agregat; digunakan sebagai konteks makro, bukan indikator resmi tunggal untuk target spesifik SDG 3 (seperti kematian ibu/balita atau penyakit menular). |
| **SDG 4 — Pendidikan Berkualitas** | Rata-rata Lama Sekolah Metode Baru (`var_id=243`, usia 25+) | **Proksi / konteks capaian pendidikan formal** | Menggambarkan akumulasi rata-rata tahun pendidikan formal penduduk dewasa; berperan sebagai proksi capaian pendidikan, bukan pengganti indikator resmi mutu pembelajaran, angka partisipasi, atau literasi pada target SDG 4. |
| **SDG 10 — Berkurangnya Kesenjangan** | Analisis Kesenjangan Antarwilayah (CV, Gap Maks–Min, selisih kota–kabupaten, konvergensi, dan tipologi median 2025) | **Konteks analitis ketimpangan spasial** | Dihitung secara deskriptif oleh Lampung Insight dari 3 indikator BPS lintas 15 kabupaten/kota untuk memetakan disparitas wilayah, bukan indeks ketimpangan pendapatan (Gini) maupun indikator resmi SDG 10. |

> **Batasan Klaim SDGs:** Pemetaan di atas disusun sebagai kerangka kontekstual untuk membantu pembaca dan pemangku kebijakan menghubungkan statistik daerah BPS dengan agenda pembangunan berkelanjutan. Lampung Insight **tidak mengklaim** bahwa indikator dan metrik turunan ini identik dengan seluruh metadata indikator resmi global/nasional TPB/SDGs, dan **tidak mengukur keseluruhan target SDGs**.

---

## 3. Struktur Folder

```text
lampung-insight/
├── README.md                          # Dokumentasi utama proyek & panduan serah terima
├── LICENSE                            # MIT License (berlaku untuk source code saja)
├── .gitignore                         # Aturan pengecualian build, dependensi, dan rahasia
├── .gitattributes                     # Penjaga integritas byte LF/CRLF untuk aset data
├── .dev.vars.example                  # Template kosong variabel lingkungan Cloudflare Functions
├── wrangler.local.example.jsonc       # Referensi konfigurasi lokal Wrangler (tidak dimuat otomatis)
├── requirements.txt                   # Dependensi Python historis untuk skrip visualisasi statis
├── data/                              # Dataset otoritatif BPS (read-only), EDA historis & aset geospasial
│   ├── metadata.json                  # Provenance & hash SHA-256 sumber mentah BPS
│   ├── raw/                           # Arsip respons mentah BPS & Wilkerstat (tidak dipublikasikan ke web/public)
│   ├── processed/                     # Dataset terpadu 225 observasi, CSV validasi, dan GeoJSON terproses
│   ├── analysis/                      # 23 CSV arsip EDA historis + README.md catatan metodologi Spearman
│   └── visualizations/                # Paket visualisasi statis & peta koroplet historis (PNG/SVG)
├── docs/                              # Indeks dokumentasi & 3 laporan substantif inti
│   ├── README.md                      # Indeks dokumentasi proyek
│   ├── BPS_FINAL_EDA_REPORT.md        # Laporan sintesis EDA 2021–2025
│   ├── BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md # Laporan validasi terpadu 225 observasi
│   └── BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md       # Audit ketepatan klaim analitik
├── functions/                         # Cloudflare Pages Functions untuk endpoint /api/ai
│   ├── api/ai.ts                      # Entrypoint POST /api/ai
│   └── _lib/                          # Orchestrator, provider opsional (Gemini/Groq), dan guard keamanan
├── scripts/                           # Skrip reproduksibilitas visualisasi statis historis (lihat catatan di bawah)
└── web/                               # Aplikasi web Next.js 16 (Static Export, React 19, Tailwind v4, ECharts, Leaflet)
    ├── .env.example                   # Template kosong konfigurasi publik build-time
    ├── .nvmrc                         # Target versi Node.js produksi (22)
    ├── app/                           # 7 rute App Router + layout, error boundaries, 404, robots & sitemap
    ├── components/                    # Komponen UI, layout, grafik ECharts, peta Leaflet, dan panel Tanya Data BPS
    ├── config/                        # Konfigurasi situs, referensi EDA, dan insight/rekomendasi
    ├── docs/                          # Dokumentasi teknis aktif aplikasi web (DAL, validasi, peta, deploy)
    ├── lib/                           # Data Access Layer (DAL), analitik turunan, mesin AI deterministik, peta & SEO
    ├── public/                        # Aset statis publik (_headers, gambar, data unduhan publik & turunan, GeoJSON 2025)
    ├── scripts/                       # Skrip data:prepare, analytics:compute, data:validate, audit HTML & smoke test
    └── tests/                         # Suite tes integrasi data, unit/integration (Vitest), E2E & WCAG (Playwright)
```

> **Catatan Skrip Visualisasi Historis (`scripts/`):** Berkas `scripts/generate_wave3c3_choropleths.py` dan `scripts/render_wave3c3_png.ps1` dipertahankan **utuh tanpa modifikasi** sebagai arsip skrip visualisasi statis historis. Kedua skrip tersebut masih memuat jalur lokal komputer pengembang awal pada variabel konstanta atas (`PROJ` / `SCRATCH_DIR`) sehingga perlu disesuaikan terlebih dahulu apabila ingin dijalankan ulang di mesin lain. Kedua skrip ini **tidak** dipakai oleh pipeline build maupun runtime aplikasi web (`web/`).

---

## 4. Cara Menjalankan & Memverifikasi

### Prasyarat Lingkungan

- **Node.js:** Minimum `>= 20.9.0` (target produksi **Node.js 22 LTS**, lihat [`web/.nvmrc`](web/.nvmrc)).
  - *Catatan Pengujian Node:* Pengujian dan verifikasi build lokal dijalankan di **Node.js `v26.12.1`**, sedangkan target produksi adalah **Node.js 22 LTS** (`.nvmrc = 22`). Build lokal pada Node 22 belum dijalankan tersendiri karena Node 22 tidak terpasang pada mesin pengujian lokal.
- **Package Manager:** `npm` (versi dependensi terkunci melalui `web/package-lock.json`).
- **Catatan Windows PowerShell:** Apabila kebijakan eksekusi lokal memblokir `npm.ps1`, gunakan `npm.cmd` sebagai pengganti `npm`.

### Instalasi, Pipeline Data, Pengujian & Build

Jalankan perintah berikut dari direktori `web/`:

```bash
cd web

# 1. Instalasi dependensi bersih sesuai lockfile
npm ci

# 2. Menyiapkan aset publik & modul DAL terkompilasi dari ../data/
npm run data:prepare

# 3. Menghitung ulang seluruh metrik analitik turunan (CV, konvergensi, tipologi, Spearman eksak)
npm run analytics:compute

# 4. Menjalankan 8 gerbang validasi pra-build (fail-closed)
npm run data:validate

# 5. Pengujian otomatis & pemeriksaan tipe/lint
npm run test:data
npm run test:unit
npm run typecheck
npm run typecheck:functions
npm run lint

# 6. Production static export ke web/out/
#    (otomatis menjalankan: data:prepare -> analytics:compute -> data:validate -> next build -> audit:consistency)
npm run build
```

### Menjalankan Server Pengembangan Lokal

- **Frontend saja (`http://localhost:3000`):**
  ```bash
  cd web
  npm run dev
  ```
- **Situs statis + endpoint lokal `/api/ai` (Cloudflare Pages Functions, mode deterministik tanpa kunci API):**
  ```bash
  # Jalankan dari root repositori setelah `npm run build` di web/
  ./web/node_modules/.bin/wrangler pages dev web/out
  ```
  Pada mode lokal tanpa berkas `.dev.vars`, `/api/ai` berjalan sepenuhnya dalam mode **deterministik** menggunakan mesin statistik lokal atas 225 observasi BPS.

---

## 5. Penjelasan Angka Turunan & Cara Menghitung Ulang

Seluruh angka turunan di halaman `/analisis-data/`, `/`, dan berkas unduhan `web/public/data/derived/` **dihitung secara deterministik oleh Lampung Insight dari CSV sumber BPS** (bukan rilis langsung BPS) melalui skrip [`web/scripts/compute-derived-analytics.mjs`](web/scripts/compute-derived-analytics.mjs):

1. **Kesenjangan Antarwilayah (2021–2025):**
   - **Gap Maksimum–Minimum:** `nilai_maks − nilai_min` lintas 15 kabupaten/kota pada tahun yang sama.
   - **Simpangan Baku Populasi ($\sigma$):** dihitung dengan pembagi $N = 15$ karena seluruh 15 kabupaten/kota Provinsi Lampung tercakup penuh.
   - **Koefisien Variasi (CV):** $(\sigma / \bar{x}) \times 100\%$.
2. **Konvergensi / Dinamika Perubahan (2021–2025):**
   - Membandingkan posisi awal (`2021`) terhadap perubahan absolut `nilai_2025 − nilai_2021` ($n = 15$) menggunakan Pearson $r$ dan Spearman $\rho$ deskriptif.
3. **Tipologi Wilayah 3 Dimensi (2025):**
   - Klasifikasi indikatif berbasis **median 2025** lintas 15 kabupaten/kota: Kemiskinan $> \text{median}$ (`9,59%`), RLS $< \text{median}$ (`8,17` tahun), dan UHH $< \text{median}$ (`74,54` tahun). Wilayah yang tepat berada pada nilai median tidak diklasifikasikan sebagai tertinggal pada dimensi tersebut.
4. **Korelasi Spearman Terpadu (Desimal Eksak + *Fractional Midranks*):**
   - Pengurangan `nilai_2025 − nilai_2021` dilakukan dengan penskalaan desimal berbasis 10 (`Math.round(nilai * 100)`) agar selisih yang secara matematis identik tidak terpecah oleh galat pembulatan biner IEEE-754, kemudian diberi peringkat rata-rata pecahan (*midranks*) untuk nilai seri (*ties*).
   - Perbedaan historis terhadap arsip `data/analysis/change_correlation.csv` dijelaskan secara transparan di [`data/analysis/README.md`](data/analysis/README.md).

**Cara menghitung ulang semua angka turunan dari CSV BPS:**

```bash
cd web
npm run analytics:compute
```

Perintah tersebut memperbarui [`web/lib/data/generated/derived-analytics.generated.json`](web/lib/data/generated/derived-analytics.generated.json) dan keempat berkas publik di `web/public/data/derived/` secara deterministik (dapat direproduksi identik byte-per-byte).

---

## 6. Asisten "Tanya Data BPS" (`/api/ai`)

Asisten analitik **Tanya Data BPS** diimplementasikan dengan arsitektur ***Compute-Before-Narrate*** pada `web/lib/ai/` dan Cloudflare Pages Function `functions/api/ai.ts`:

- **Provider Utama Produksi (`gemini-3.5-flash-lite`):** Pada rilis produksi `https://lampung-insight.pages.dev/`, setiap pertanyaan dalam cakupan dihitung terlebih dahulu secara deterministik dari 225 observasi BPS (`statistical-engine.ts`), lalu dinarasikan dalam Bahasa Indonesia oleh Google Gemini (`gemini-3.5-flash-lite`, `MAX_OUTPUT_TOKENS = 3072`, batas waktu `8.000 ms`).
- **Verifikator Numerik Ketat (`verifyNarrativeOrFallback`):** Setiap narasi LLM wajib menyertakan klaim terstruktur yang diverifikasi ulang terhadap `AiAnalysisBundle` (kecocokan nilai, satuan, periode, wilayah, larangan klaim kausalitas, serta penelusuran seluruh angka literal prosa). Respons yang lolos dikirim dengan header `X-Lampung-AI-Provider: gemini`, `X-Lampung-AI-Mode: llm_grounded`, dan `X-Lampung-AI-Verified: true`.
- **Fallback Deterministik Otomatis (`deterministic_fallback`):** Apabila provider utama gagal, melewati batas waktu, atau narasinya ditolak verifikator numerik (serta Tier 2 Groq opsional apabila `GROQ_API_KEY` dipasang), backend otomatis mundur ke narator deterministik berbasis 225 observasi BPS (`X-Lampung-AI-Mode: deterministic_fallback`).
- **Zero-LLM Scope Guard:** Pertanyaan di luar cakupan dataset/tahun 2021–2025 (`scope_refusal`) maupun pertanyaan yang memerlukan klarifikasi (`clarification`) langsung ditangani oleh `intent-router.ts` secara deterministik dengan **0 panggilan LLM**.
- **Lingkungan Lokal / Fork Tanpa Kunci API:** Rahasia server-side (`GEMINI_API_KEY` / `GROQ_API_KEY`) **tidak disertakan** dalam repositori maupun paket serah terima. Pada lingkungan lokal atau fork tanpa `.dev.vars` (lihat template kosong [`.dev.vars.example`](.dev.vars.example)), endpoint `/api/ai` tetap berjalan penuh menggunakan fallback deterministik tanpa memerlukan kunci API.

---

## 7. Keterbatasan Metodologis

- **Rata-rata Sederhana 15 Wilayah:** Rata-rata tahunan lintas 15 kabupaten/kota pada dashboard adalah rata-rata aritmetika sederhana, **bukan** agregat resmi Provinsi Lampung berbobot jumlah penduduk.
- **Bersifat Deskriptif (Non-Kausal):** Seluruh tren, peringkat, korelasi (pooled $n = 75$, tahunan $n = 15$, dan perubahan $n = 15$), serta tipologi bersifat deskriptif dan tidak membuktikan hubungan sebab-akibat maupun efektivitas kebijakan tertentu.
- **Ukuran Sampel Kecil:** Analisis lintas wilayah dan perubahan hanya mencakup $n = 15$ kabupaten/kota; nilai $p$-value nominal tidak dapat ditafsirkan sebagai bukti inferensial yang kuat.
- **Snapshot Statis 2021–2025:** Data bersifat statis sesuai tanggal ekstraksi **25 November 2026** (bukan *real-time*).
- **Batas Geografis Statistik:** Peta BPS Wilkerstat 2025 Periode 1 adalah batas pemetaan statistik dan bukan pengganti penetapan batas administratif hukum definitif.
- **Sensitivitas Batas Median Tipologi:** Klasifikasi tipologi 3 dimensi bersifat indikatif dan sensitif terhadap ambang median 2025.

---

## 8. Atribusi Data BPS & Lisensi

- **Lisensi Kode Sumber ([`LICENSE`](LICENSE)):** Seluruh kode sumber aplikasi dan skrip dalam repositori ini dilisensikan di bawah **MIT License**.
- **Ketentuan Penggunaan Data BPS:** Lisensi MIT **hanya berlaku untuk *source code*** dan **tidak** berlaku untuk data statistik maupun batas geografis BPS. Seluruh data indikator (`var_id` 36, 243, 241) dan Peta Wilkerstat 2025 Periode 1 merupakan milik **Badan Pusat Statistik Republik Indonesia** dan tunduk pada **Ketentuan Penggunaan BPS RI**: https://www.bps.go.id/id/term-of-use.
- **Rujukan Sitasi Data:** Badan Pusat Statistik Provinsi Lampung — Persentase Penduduk Miskin (`var_id=36`), Rata-rata Lama Sekolah Metode Baru (`var_id=243`), Umur Harapan Hidup Saat Lahir LF SP2020 (`var_id=241`) Tahun 2021–2025, serta Peta Wilkerstat Kabupaten/Kota 2025 Periode 1 (diakses 25–26 November 2026).

---

## 9. Penggunaan AI dalam Pengembangan

Sesuai prinsip transparansi kompetisi, pengembangan proyek ini memanfaatkan bantuan alat AI **Google Antigravity** (untuk *coding*, *debugging*, pengujian otomatis, penataan dokumentasi, dan perancangan kode analisis) serta **Claude** (untuk perencanaan dan peninjauan):

- **Yang dibantu alat AI:** perencanaan dan peninjauan teknis (Claude), serta penulisan dan refaktor kode frontend/backend (`Next.js`, `TypeScript`, `ECharts`, `Leaflet`, `Cloudflare Pages Functions`), *debugging*, penulisan suite pengujian otomatis (`Vitest`, `Playwright`, audit konsistensi HTML & aksesibilitas WCAG), perancangan kode analisis turunan deterministik, dan penataan dokumentasi teknis (Google Antigravity).
- **Status Runtime Fitur "Tanya Data BPS":** Pada rilis produksi `https://lampung-insight.pages.dev/`, fitur **Tanya Data BPS (`/api/ai`)** menerapkan arsitektur *Compute-Before-Narrate*: seluruh angka dihitung secara deterministik dari 225 observasi BPS sebelum dinarasikan oleh **Google Gemini (`gemini-3.5-flash-lite`)** dan diaudit oleh `numeric-verifier` (`llm_grounded`), dengan fallback deterministik otomatis apabila provider gagal atau ditolak verifikator, serta **0 panggilan LLM** untuk `scope_refusal` dan `clarification`. Pada lingkungan lokal/fork tanpa kunci API server-side, fitur ini tetap berjalan aman dalam mode fallback deterministik.
- **Yang TIDAK dilakukan alat AI:** alat AI **tidak pernah digunakan untuk membuat, memalsukan, mengisi nilai hilang, atau mengubah data BPS**. Seluruh 225 observasi diekstraksi langsung dari BPS Web API, diverifikasi silang dengan tabel/publikasi resmi BPS Provinsi Lampung, dikunci dengan hash SHA-256, dan divalidasi oleh 8 gerbang validasi *fail-closed* sebelum setiap build.
