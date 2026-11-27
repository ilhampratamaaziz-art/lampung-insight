# Lampung Insight

**Independent Regional Data Visualization Platform — Provinsi Lampung (2021–2025)**  
Dikembangkan untuk **AI & Coding Dashboard Challenge 2026** dengan tema *"Data for Better Future: From Data to Insight, From Insight to Solution."*

> **Status Independen:** Lampung Insight merupakan platform visualisasi data independen yang menyajikan dan menganalisis data resmi Badan Pusat Statistik (BPS) secara transparan. Platform ini bukan situs web resmi dan tidak berafiliasi dengan BPS atau instansi pemerintah.

---

## Ringkasan Proyek

**Lampung Insight** menyajikan analisis komparatif, tren lima tahunan, pemetaan koroplet interaktif, korelasi antarindikator, serta insight dan rekomendasi berbasis bukti untuk seluruh **15 kabupaten/kota** di Provinsi Lampung periode **2021–2025** (`225` observasi tervalidasi):

| Indikator Resmi BPS | ID Variabel (`domain 1800`) | Satuan | Metodologi / Cakupan |
|---|---:|---|---|
| **Persentase Penduduk Miskin** | `36` | Persen (`%`) | Seri tahunan BPS; pembanding resmi mengacu pada periode **Maret** |
| **Rata-rata Lama Sekolah (Metode Baru)** | `243` | Tahun | Metode Baru penghitungan IPM BPS usia 25+ |
| **Umur Harapan Hidup Saat Lahir (UHH)** | `241` | Tahun | Metode Baru berbasis **Long Form SP2020 (LF SP2020)** |

Peta koroplet interaktif dikunci pada tahun referensi **2025** menggunakan **Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1** dari BPS RI (`15` fitur `MultiPolygon` *lossless*, klasifikasi *Fisher–Jenks* `k = 5`, tanpa *basemap* eksternal).

### Tujuh Rute Publik Aplikasi Web

- `/` — Beranda (*Executive Overview* KPI 2025, eksplorasi cepat wilayah, sorotan temuan EDA)
- `/kemiskinan/` — Tren, peringkat 15 wilayah, tabel interaktif, dan rekomendasi Kemiskinan
- `/pendidikan/` — Tren, peringkat, kesenjangan, dan rekomendasi Rata-rata Lama Sekolah (RLS)
- `/kesehatan/` — Tren, *Cleveland Dot Plot*, kesenjangan, dan rekomendasi UHH (LF SP2020)
- `/peta-interaktif/` — Peta koroplet interaktif Leaflet (`15` kabupaten/kota, `2025`, 3 lapisan indikator)
- `/analisis-data/` — Kesenjangan regional, pembanding multi-wilayah, korelasi `75` observasi & uji sensitivitas IQR
- `/metodologi/` — Transparansi sumber BPS, *crosswalk* kode wilayah, kamus data, sitasi, dan 4 aset unduhan publik

---

## Menjalankan Aplikasi Secara Lokal

### Prasyarat

- **Node.js:** `>= 20.9.0` (target produksi **Node.js 22 LTS**, lihat `web/.nvmrc`)
- **Package Manager:** `npm` (terkunci melalui `web/package-lock.json`)
- **Catatan Windows PowerShell:** Apabila kebijakan eksekusi lokal memblokir `npm.ps1`, gunakan **`npm.cmd`** sebagai pengganti `npm`.

### Instalasi & Perintah Utama

Jalankan seluruh perintah dari direktori `web/`:

```bash
cd web
npm install
npm run dev
```

Aplikasi berjalan secara lokal di `http://localhost:3000`.

### Validasi, Pengujian & Build Produksi

```bash
cd web

# Persiapan & validasi 8 gerbang data pra-build (fail-closed)
npm run data:prepare
npm run data:validate
npm run test:data

# Pemeriksaan kode & pengujian otomatis
npm run typecheck
npm run lint
npm run test:unit
npm run test:e2e
npm run test:a11y

# Production static export (menjalankan data:prepare -> data:validate -> next build ke web/out/)
npm run build

# Rantai verifikasi kualitas menyeluruh
npm run check
```

Panduan teknis aplikasi web lebih lengkap tersedia di [web/README.md](web/README.md).

---

## Struktur Proyek

```text
lampung-insight/
├── README.md                            # Ringkasan utama & panduan cepat proyek
├── FRONTEND_REDESIGN_HANDOFF.md         # Paket kontrak & serah terima kanonik untuk frontend designer
├── FINAL_PRODUCT_AUDIT_REPORT.md        # Laporan audit produk menyeluruh & kesiapan kompetisi
├── WAVE_5A_IMPLEMENTATION_REPORT.md     # Laporan implementasi Wave 5A (polish publik & dokumentasi)
├── WAVE_5B_IMPLEMENTATION_REPORT.md     # Laporan implementasi Wave 5B (above-the-fold, arsitektur & deep-link)
├── WAVE_5C_IMPLEMENTATION_REPORT.md     # Laporan implementasi Wave 5C (aksesibilitas, SEO & cleanup)
├── WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md# Laporan audit kelengkapan produk pra-redesign (Wave 6A)
├── WAVE_6B_IMPLEMENTATION_REPORT.md     # Laporan penyelesaian produk & persiapan handoff (Wave 6B)
├── DOCUMENTATION_CLEANUP_REPORT.md      # Laporan penataan & audit dokumentasi
├── web/                                 # Aplikasi Next.js 16 (Static Export, React 19, Tailwind v4, ECharts, Leaflet)
│   ├── README.md                        # Panduan teknis & daftar skrip npm aplikasi web
│   ├── ARCHITECTURE.md                  # Ringkasan arsitektur paket web (disinkronkan Wave 6B)
│   ├── DESIGN_FOUNDATION.md             # Fondasi token desain Tailwind v4 (disinkronkan Wave 6B)
│   ├── AGENTS.md                        # Instruksi Next.js 16 untuk AI coding tools
│   ├── docs/                            # 31 dokumentasi teknis aktif (DAL, kontrak data, 8 gerbang validasi, SOP, deploy)
│   ├── app/                             # 7 rute App Router + layout, 404, error boundaries, robots.ts & sitemap.ts
│   ├── components/                      # Komponen UI, layout, grafik ECharts, peta Leaflet
│   ├── lib/                             # Data Access Layer (DAL), validasi, konfigurasi grafik, peta & URL state
│   ├── public/                          # Aset statis publik (_headers, og-image.png, CSV/JSON/MD unduhan, GeoJSON 2025)
│   ├── scripts/                         # Skrip prepare-data, validate-data, pengujian & Lighthouse
│   └── tests/                           # Tes integrasi data, Vitest unit/integration, Playwright E2E & WCAG a11y
├── data/                                # Dataset otoritatif BPS (read-only), EDA CSV, GeoJSON & visualisasi statis
│   ├── raw/                             # Arsip mentah BPS & Wilkerstat (internal, tidak pernah masuk web/public)
│   ├── processed/                       # Dataset terpadu 225 observasi, CSV validasi & GeoJSON terproses
│   ├── analysis/                        # 23 berkas CSV hasil analisis EDA Wave 2 & audit Wave 3C.3
│   └── visualizations/                  # Paket visualisasi statis Wave 3B & koroplet geografis Wave 3C.3
├── docs/                                # Indeks dokumentasi pusat, laporan sintesis inti & arsip historis terstruktur
│   ├── README.md                        # Indeks utama seluruh dokumentasi proyek
│   └── archive/                         # Arsip terstruktur: waves/, audits/, quality-assurance/, historical-reports/
└── scripts/                             # Skrip reproduksibilitas visualisasi statis & koroplet Wave 3B–3C.3
```

---

## Peta Dokumentasi Cepat

Gunakan [**Indeks Dokumentasi Pusat (`docs/README.md`)**](docs/README.md) untuk menavigasi seluruh dokumen proyek. Rujukan cepat terpenting:

| Topik | Dokumen Utama |
|---|---|
| **Indeks Lengkap Dokumentasi** | [docs/README.md](docs/README.md) |
| **Panduan Pengembangan & Perintah Web** | [web/README.md](web/README.md) |
| **Arsitektur Sistem & Rute** | [web/ARCHITECTURE.md](web/ARCHITECTURE.md) · [Peta Rute & Komponen](web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) · [Arsitektur ECharts](web/docs/ECHARTS_ARCHITECTURE.md) · [Peta Interaktif](web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md) |
| **Sumber Data & Metodologi Publik** | [Sumber Data & Metodologi Publik](web/public/data/sumber-dan-metodologi.md) · [Dokumentasi Data Publik](web/docs/PUBLIC_DATA_DOCUMENTATION.md) |
| **Kamus Data & Lapisan Akses Data** | [Kontrak & Skema Data](web/docs/DATA_CONTRACT.md) · [Data Access Layer](web/docs/DATA_ACCESS_LAYER.md) · [Integrasi Geografis 2025](web/docs/GEOGRAPHIC_DATA_INTEGRATION.md) |
| **Validasi Data & Integritas** | [8 Gerbang Validasi Pra-Build](web/docs/VALIDATION_GATES.md) · [Laporan Validasi Terpadu Akhir](docs/BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) |
| **Hasil EDA & Substansi Analitik** | [Laporan Akhir EDA (Wave 2E)](docs/BPS_FINAL_EDA_REPORT.md) · [Audit Substansi Akhir](docs/BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) |
| **Serah Terima Redesign Frontend** | [Frontend Redesign Handoff & Protected Contracts](FRONTEND_REDESIGN_HANDOFF.md) · [Fondasi Desain Aktual](web/DESIGN_FOUNDATION.md) · [Arsitektur Aktual](web/ARCHITECTURE.md) |
| **Kesiapan Kompetisi, QA & Deploy** | [Laporan Audit Produk Akhir](FINAL_PRODUCT_AUDIT_REPORT.md) · [Wave 5A](WAVE_5A_IMPLEMENTATION_REPORT.md) · [Wave 5B](WAVE_5B_IMPLEMENTATION_REPORT.md) · [Wave 5C](WAVE_5C_IMPLEMENTATION_REPORT.md) · [Audit Wave 6A](WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md) · [Implementasi Wave 6B](WAVE_6B_IMPLEMENTATION_REPORT.md) · [Panduan Cloudflare Pages](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) · [SOP Pembaruan Data BPS](web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md) |
| **Catatan Arsip Visual & Pembersihan** | [Laporan Penataan Dokumentasi](DOCUMENTATION_CLEANUP_REPORT.md) *(paket arsip lokal `WEBSITE_AUDIT_SCREENSHOTS/` dan `_CLEANUP_REVIEW/` tidak lagi disertakan dalam direktori repositori)* |
