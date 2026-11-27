# BPS FINAL SUBSTANCE AUDIT REPORT — LAMPUNG INSIGHT

**Proyek:** Lampung Insight — Platform Dashboard Analitik Pembangunan Provinsi Lampung  
**Lingkup Audit:** Final Substance Audit terhadap klaim analitik pada frontend (`web/`) dan laporan handoff ([BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md](BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md))  
**Tanggal Audit:** 2026-11-27  
**Status Akhir:** **PASS — SELURUH KLAIM TERVERIFIKASI & VALIDASI LULUS 100%**  
**Sumber Otoritatif yang Diaudit (Read-Only, Tidak Diubah):**
- `data/processed/lampung_insight_dataset.csv` (`225` observasi; SHA-256: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`)
- `data/analysis/regional_gap.csv` (`15` baris gap tahunan Wave 2C)
- `data/analysis/regional_indicator_changes.csv` (`45` baris perubahan wilayah 2021–2025 Wave 2B)
- `BPS_FINAL_EDA_REPORT.md` (Sintesis Wave 2A–2E)

---

## 1. Ringkasan Hasil Audit Klaim (4 Pokok Wajib)

| No | Pokok Audit | Temuan terhadap Dataset Asli | Status Klaim Awal | Tindakan yang Dilakukan |
|---:|---|---|---|---|
| 1 | **RLS — Gap Maksimum–Minimum (2021–2025)** | Gap tahunan: `3,89` (2021), `3,89` (2022), `3,89` (2023), **`3,80` (2024)**, dan kembali **`3,89` tahun (2025)**. Tidak konstan sepanjang 5 tahun karena sempat menyempit `0,09 tahun` pada 2024. | **TIDAK TEPAT** (*"tetap 3,89 tahun sepanjang 2021–2025"*, *"Gap tetap"*, *"stagnan"*) | **Direvisi menyeluruh** di seluruh frontend & laporan menjadi *"Gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)"*. |
| 2 | **UHH (LF SP2020) — Pelebaran Gap Tahunan** | Gap tahunan: **`1,33` (2021) → `1,36` (2022) → `1,43` (2023) → `1,53` (2024) → `1,70` tahun (2025)**. Terbukti meningkat ketat pada setiap tahun (`gap[t] > gap[t-1]` untuk seluruh 4 transisi tahunan). | **TERVERIFIKASI BENAR** | **Dipertahankan** dan diperkuat dengan pencantuman eksplisit kelima nilai gap tahunan (`1,33; 1,36; 1,43; 1,53; 1,70 tahun`) di konfigurasi insight, cerita analitik, peta, dan laporan. |
| 3 | **Kemiskinan — Penurunan di Seluruh 15 Wilayah** | Seluruh **15/15 kabupaten/kota** mencatat nilai 2025 lebih rendah daripada 2021 (`delta` berkisar `−4,18 pp` di Pesawaran hingga `−1,60 pp` di Tulang Bawang Barat), bahkan menurun secara monoton pada setiap tahun (`2021 > 2022 > 2023 > 2024 > 2025` untuk 15/15 wilayah). | **TERVERIFIKASI BENAR** | **Dipertahankan** dan dilengkapi tabel bukti penuh 15 wilayah × 5 tahun di Bagian 2.3 di bawah. |
| 4 | **Konsistensi Jumlah File Diubah pada Laporan Handoff** | Bagian 2.2 [BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md](BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md) sebelumnya bertajuk *(11 File)* tetapi mendaftar 12 item (11 file aplikasi + 1 file pengujian `web/tests/integration/components.test.tsx`). | **TIDAK KONSISTEN** | **Diperbaiki** dengan memisahkan secara eksplisit menjadi **Bagian 2.2 File Aplikasi yang Diubah (11 File)** dan **Bagian 2.3 File Pengujian yang Diubah (1 File)**, total 8 file baru + 11 file aplikasi + 1 file pengujian = 20 file di dalam `web/`. |

---

## 2. Bukti Nilai Sumber Otoritatif (Verifiable Source Proofs)

Seluruh angka di bawah dihitung ulang secara independen dari `data/processed/lampung_insight_dataset.csv` (`225` baris) dan dicocokkan 100% terhadap `data/analysis/regional_gap.csv`, `data/analysis/regional_indicator_changes.csv`, dan `BPS_FINAL_EDA_REPORT.md`.

### 2.1 Bukti Tahunan Gap RLS (Metode Baru, `var_id=243`, satuan: tahun)

| Tahun | n Wilayah | Nilai Minimum (Wilayah) | Nilai Maksimum (Wilayah) | Gap (`Maks − Min`) | Mean Sederhana 15 Kab/Kota |
|---:|---:|---|---|---:|---:|
| 2021 | 15 | 7,08 (Mesuji) | 10,97 (Metro) | **3,89** | 8,183333 |
| 2022 | 15 | 7,09 (Mesuji) | 10,98 (Metro) | **3,89** | 8,268667 |
| 2023 | 15 | 7,11 (Mesuji) | 11,00 (Metro) | **3,89** | 8,339333 |
| **2024** | **15** | **7,21 (Mesuji)** | **11,01 (Metro)** | **3,80** *(menyempit −0,09)* | **8,396000** |
| 2025 | 15 | 7,30 (Mesuji) | 11,19 (Metro) | **3,89** *(kembali +0,09)* | 8,543333 |

**Kesimpulan Audit RLS:** Karena pada tahun 2024 gap sempat turun menjadi `3,80 tahun`, pernyataan *"tetap 3,89 tahun sepanjang 2021–2025"* tidak akurat. Pernyataan yang tepat secara faktual adalah **"Gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)"**.

---

### 2.2 Bukti Tahunan Gap UHH Saat Lahir (LF SP2020, `var_id=241`, satuan: tahun)

| Tahun | n Wilayah | Nilai Minimum (Wilayah) | Nilai Maksimum (Wilayah) | Gap (`Maks − Min`) | Perubahan Tahunan Gap | Mean Sederhana 15 Kab/Kota |
|---:|---:|---|---|---:|---:|---:|
| 2021 | 15 | 73,40 (Mesuji) | 74,73 (Metro) | **1,33** | — | 73,718667 |
| 2022 | 15 | 73,56 (Mesuji) | 74,92 (Metro) | **1,36** | **+0,03** | 73,896000 |
| 2023 | 15 | 73,71 (Mesuji) | 75,14 (Metro) | **1,43** | **+0,07** | 74,073333 |
| 2024 | 15 | 73,90 (Mesuji) | 75,43 (Metro) | **1,53** | **+0,10** | 74,290667 |
| 2025 | 15 | 74,16 (Mesuji) | 75,86 (Metro) | **1,70** | **+0,17** | 74,617333 |

**Kesimpulan Audit UHH:** Gap maksimum–minimum terbukti **meningkat ketat pada setiap tahun** sepanjang seri 2021–2025 (`1,33 < 1,36 < 1,43 < 1,53 < 1,70 tahun`; total pelebaran `+0,37 tahun`). Klaim dipertahankan dan kelima nilai tahunan disertakan langsung sebagai bukti yang dapat diperiksa.

---

### 2.3 Bukti 15 Kabupaten/Kota — Penurunan Persentase Penduduk Miskin (Seri Maret, `var_id=36`, satuan: %)

| Kabupaten/Kota | 2021 | 2022 | 2023 | 2024 | 2025 | Perubahan 2021–2025 (pp) | Turun 2021→2025? | Turun Monoton Tiap Tahun? |
|---|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Lampung Barat | 12,82 | 11,71 | 11,17 | 10,68 | 9,93 | −2,89 | Ya | Ya |
| Tanggamus | 11,81 | 10,98 | 10,52 | 10,28 | 10,10 | −1,71 | Ya | Ya |
| Lampung Selatan | 14,19 | 13,14 | 12,79 | 12,57 | 12,05 | −2,14 | Ya | Ya |
| Lampung Timur | 15,08 | 13,98 | 13,80 | 13,19 | 12,15 | −2,93 | Ya | Ya |
| Lampung Tengah | 11,99 | 10,96 | 10,65 | 10,37 | 9,59 | −2,40 | Ya | Ya |
| Lampung Utara | 19,63 | 18,41 | 17,17 | 16,92 | 15,78 | −3,85 | Ya | Ya |
| Way Kanan | 13,09 | 11,76 | 11,02 | 10,43 | 9,36 | −3,73 | Ya | Ya |
| Tulang Bawang | 9,67 | 8,42 | 8,04 | 7,88 | 7,54 | −2,13 | Ya | Ya |
| Pesawaran | 15,11 | 13,85 | 12,89 | 11,86 | 10,93 | **−4,18** *(terbesar)* | Ya | Ya |
| Pringsewu | 10,11 | 9,34 | 9,14 | 8,32 | 7,60 | −2,51 | Ya | Ya |
| Mesuji | 7,54 | 6,84 | 6,73 | 6,31 | 5,92 | −1,62 | Ya | Ya |
| Tulang Bawang Barat | 8,32 | 7,44 | 7,25 | 7,22 | 6,72 | **−1,60** *(terkecil)* | Ya | Ya |
| Pesisir Barat | 14,81 | 13,84 | 13,49 | 12,64 | 12,13 | −2,68 | Ya | Ya |
| Bandar Lampung | 9,11 | 8,21 | 7,77 | 7,37 | 6,95 | −2,16 | Ya | Ya |
| Metro | 8,93 | 7,87 | 7,28 | 6,78 | 6,44 | −2,49 | Ya | Ya |

**Catatan Tambahan Gap Kemiskinan (2021–2025):** Gap maksimum–minimum (Lampung Utara − Mesuji) adalah `12,09` (2021), `11,57` (2022), `10,44` (2023), `10,61` (2024 — sedikit melebar sementara), dan `9,86 pp` (2025; total menyempit `−2,23 pp`). Klaim bahwa **seluruh 15/15 kabupaten/kota menurun antara 2021–2025** terbukti **100% BENAR** (bahkan 15/15 menurun setiap tahun secara monoton).

*(Verifikasi tambahan lintas indikator pada dataset asli: seluruh 15/15 wilayah juga meningkat pada RLS 2021→2025 dan 15/15 meningkat pada UHH LF SP2020 2021→2025.)*

---

## 3. Daftar Perubahan yang Dilakukan & Pemeriksaan Konsistensi Lintas Halaman

Pemindaian teks otomatis terhadap seluruh file `web/app/**`, `web/components/**`, `web/config/**`, dan `BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md` pasca-perbaikan mengonfirmasi **`0` sisa kemunculan** klaim RLS tidak tepat (`"tetap 3,89 tahun sepanjang"`, `"Gap tetap"`, `"stagnan 3,89"`, `"tidak menyempit"`, `"belum menyempit"`).

| File yang Diubah | Bagian / Lokasi | Sebelum | Sesudah | Rute Terdampak |
|---|---|---|---|---|
| `web/config/insights-recommendations.config.ts` | `insight-pendidikan` (`title`, `headlineUnit`, `dataEvidence`) | *"tidak menyempit"*, *"Gap tetap pada 2021 & 2025"*, *"tetap 3,89 tahun"* | *"kembali ke 3,89 tahun pada 2025"*, *"Tercatat 3,89 pada 2021 & kembali 3,89 pada 2025 (sempat 3,80 pada 2024)"*, *"gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)"* | Beranda (`/`), Analisis Data (`/analisis-data/`) |
| `web/config/insights-recommendations.config.ts` | `rec-pendidikan-kabupaten` (`dataBasis`) | *"Gap RLS tetap 3,89 tahun sepanjang 2021–2025..."* | *"Gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)..."* | Beranda (`/`), Analisis Data (`/analisis-data/`) |
| `web/config/insights-recommendations.config.ts` | `INDICATOR_ANALYTICAL_STORIES.rls.periodChange` | *"...tetapi gap maksimum–minimum tetap 3,89 tahun di titik awal & akhir."* | *"...tetapi gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024)."* | Pendidikan (`/pendidikan/`) |
| `web/config/insights-recommendations.config.ts` | `SPATIAL_INSIGHT_BY_INDICATOR.rls.cautionNote` | Belum mencantumkan rincian 2021/2024/2025 | Menambahkan *"(gap 3,89 tahun pada 2021 & kembali 3,89 tahun pada 2025; sempat 3,80 pada 2024)"* | Peta Interaktif (`/peta-interaktif/`) |
| `web/config/insights-recommendations.config.ts` | `insight-kesehatan`, `rec-kesehatan-gap`, `INDICATOR_ANALYTICAL_STORIES.uhh`, `SPATIAL_INSIGHT_BY_INDICATOR.uhh` | Hanya menampilkan `1,33 → 1,70 tahun` | Mempertahankan klaim pelebaran setiap tahun disertai 5 bukti nilai tahunan eksplisit: **`1,33; 1,36; 1,43; 1,53; 1,70 tahun`** | Beranda (`/`), Kesehatan (`/kesehatan/`), Analisis Data (`/analisis-data/`), Peta Interaktif (`/peta-interaktif/`) |
| `web/app/page.tsx` | Hero narasi (baris 200–203), Scorecard (baris 266), Ringkasan Gap Wave 2E (baris 499) | *"jarak pendidikan kota–kabupaten belum menyempit"*, *"Gap tetap 3,89 Thn"*, *"tetap 3,89 Tahun (tidak berubah pada titik awal–akhir)"* | *"gap pendidikan kota–kabupaten kembali 3,89 tahun pada 2025"*, *"Gap 3,89 (2021) & kembali 3,89 Thn (2025)"*, *"tercatat 3,89 Tahun pada 2021 dan kembali 3,89 Tahun pada 2025"* | Beranda (`/`) |
| `web/app/analisis-data/page.tsx` | Kartu Ringkasan Gap (baris 315) | *"Tidak berubah (0,00 Tahun)"* | *"Sama pada 2021 & 2025 (0,00 Tahun)"* | Analisis Data (`/analisis-data/`) |
| `BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md` | Tabel Rubrik #1, Bagian 2.2–2.3, Ringkasan Insight 2 & 3 | *"stagnan 3,89 Tahun"*, *"gap tetap 3,89 Tahun"*, judul *"File yang Diubah (11 File)"* berisi 12 item | Direvisi konsisten dengan bukti RLS (2021/2024/2025) & 5 nilai tahunan UHH; dipisahkan menjadi **2.2 File Aplikasi yang Diubah (11 File)** dan **2.3 File Pengujian yang Diubah (1 File)** | Dokumentasi Handoff |

**Catatan atas `web/config/approved-eda.config.ts` & Halaman `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`:**
- `web/config/approved-eda.config.ts` baris 89 telah memuat redaksi akurat sejak Wave 4D (*"tidak berubah antara titik awal dan akhir (tetap 3,89 tahun pada 2021 dan 2025, sempat menyempit ke 3,80 tahun pada 2024)"*) sehingga tidak memerlukan modifikasi agar transkripsi verbatim Wave 2E tetap utuh.
- `web/app/kemiskinan/page.tsx`, `web/app/pendidikan/page.tsx`, dan `web/app/kesehatan/page.tsx` otomatis mewarisi pembaruan `INDICATOR_ANALYTICAL_STORIES` melalui `IndicatorDetailTemplate.tsx`, sementara teks `regionalComparisonIntro` masing-masing sudah sesuai dengan temuan audit.

**Konfirmasi Larangan (Zero Violation):**
- `0` perubahan pada `225` observasi, CSV/JSON sumber, GeoJSON 2025, baseline SHA-256, statistik Wave 2A–2E, grafik ECharts tervalidasi, dan klasifikasi Fisher–Jenks.
- `0` perubahan pada desain visual, tata letak, maupun interaksi yang sudah selesai.
- `0` klaim kausalitas baru dan `0` angka buatan di luar sumber resmi.

---

## 4. Hasil Pengujian & Validasi Akhir (Pasca-Revisi)

Seluruh pengujian dijalankan setelah revisi terakhir selesai diterapkan:

| Pengujian | Perintah / Verifikasi | Hasil Aktual | Status |
|---|---|---|---|
| TypeScript Check | `npm.cmd run typecheck` | `0` error | **PASS** |
| ESLint Check | `npm.cmd run lint` | `0` error, `0` warning | **PASS** |
| Data Test Suite | `npm.cmd run test:data` | **21/21 PASS** (5 suites) | **PASS** |
| Pre-Build Validation Gates | `npm.cmd run data:validate` | **8/8 Gates PASS** (`0` fatal issues) | **PASS** |
| Unit & Integration Tests | `npm.cmd run test:unit` | **38/38 PASS** (4 test files) | **PASS** |
| Production Static Build | `npm.cmd run build` | **10/10 rute statis**, `0` Turbopack warning | **PASS** |
| E2E Playwright Suite (7 Rute) | `npm.cmd run test:e2e` | **5/5 PASS** (CSP ketat, `0` console/page error, `/metodologi/` `0` ECharts/Leaflet, 4/4 unduhan HTTP 200, simulasi gagal jaringan GeoJSON, `0 px` horizontal overflow di 6 viewport) | **PASS** |
| Accessibility WCAG 2.2 AA | `npm.cmd run test:a11y` | **3/3 PASS** (**`0` Critical & `0` Serious `axe-core`** di 7 rute + mobile drawer + wilayah peta terpilih, navigasi keyboard & touch target `≥44px`) | **PASS** |
| Integritas SHA-256 & Paritas GeoJSON | `verify_wave4g_integrity.mjs` | **43/43 baseline historis PASS (`0` fail)**; `225` baris CSV; `15` fitur GeoJSON; **45/45 paritas nilai 2025**; `web/out/` `97` berkas (`5,82 MiB`), `0` kebocoran | **PASS** |
| Pemindaian Konsistensi Klaim | Skrip audit regex seluruh `web/` & laporan | **`0` sisa klaim RLS tidak tepat** di seluruh frontend dan laporan | **PASS** |

---

## 5. Hal yang Belum Dapat Diverifikasi pada Tahap Audit Ini

Sesuai prinsip transparansi dan kejujuran pelaporan, poin berikut **belum dapat diverifikasi** di lingkungan lokal saat ini dan tetap dicatat secara terbuka:

1. **Verifikasi Build Lingkungan Node.js 22 LTS:** Lingkungan lokal menjalankan Node.js `v26.12.1`; pengujian build akhir pada runtime Node.js `22 LTS` (`NODE_VERSION=22`) belum dapat dijalankan secara lokal dan perlu dikonfirmasi pada preview build Cloudflare Pages.
2. **Data Mikro di Luar 3 Indikator BPS:** Validasi lapangan tingkat kecamatan/desa, struktur sektor kerja, APBD, APM/APK jenjang menengah, kapasitas PKBM, serta data AKB/AKI dan fasilitas kesehatan tidak tersedia di dalam dataset 225 observasi BPS dan memerlukan konfirmasi pemilik proyek/instansi daerah.
3. **Pengujian Manual Screen Reader:** Kepatuhan WCAG 2.2 AA telah lulus `0` pelanggaran Critical/Serious melalui `axe-core` dan pengujian keyboard otomatis, tetapi pembacaan suara manual dengan NVDA (Windows) atau VoiceOver belum dilakukan di sesi otomatis ini.
4. **Identitas Kontak & Domain Produksi Final:** Placeholder kontak pengelola di `web/config/site.config.ts` dan variabel lingkungan `NEXT_PUBLIC_SITE_URL` masih menunggu penetapan resmi pemilik proyek sebelum deployment publik.
