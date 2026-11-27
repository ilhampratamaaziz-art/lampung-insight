# Indeks Dokumentasi — Lampung Insight

Dokumen ini menjadi **indeks tunggal** seluruh dokumentasi proyek **Lampung Insight**. Seluruh tautan di bawah mengarah langsung ke dokumen asli yang tersedia (tanpa duplikasi isi atau berkas kosong).

> **Ringkasan Proyek & Panduan Cepat:** Lihat [README.md](../README.md) di root proyek.

---

## 1. Peta Cepat Dokumentasi Inti

| Kebutuhan Pembaca / Juri / Pengembang | Dokumen Kanonik |
|---|---|
| **Gambaran Umum & Quickstart** | [README.md](../README.md) · [web/README.md](../web/README.md) |
| **Arsitektur Aplikasi & Visualisasi** | [web/ARCHITECTURE.md](../web/ARCHITECTURE.md) · [Peta Rute & Komponen](../web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) · [Arsitektur ECharts](../web/docs/ECHARTS_ARCHITECTURE.md) · [Implementasi Peta Interaktif](../web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md) |
| **Sumber Data & Metodologi** | [Sumber Data & Metodologi Publik](../web/public/data/sumber-dan-metodologi.md) · [Dokumentasi Data Publik](../web/docs/PUBLIC_DATA_DOCUMENTATION.md) · [SOP Pembaruan Data BPS](../web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md) |
| **Kamus Data, Kontrak & Geospasial** | [Kontrak & Skema Data](../web/docs/DATA_CONTRACT.md) · [Data Access Layer](../web/docs/DATA_ACCESS_LAYER.md) · [Integrasi Geografis 2025](../web/docs/GEOGRAPHIC_DATA_INTEGRATION.md) |
| **Validasi Data & Gerbang Pra-Build** | [8 Gerbang Validasi Pra-Build](../web/docs/VALIDATION_GATES.md) · [Pengujian Integrasi Data](../web/docs/DATA_INTEGRATION_TESTS.md) · [Laporan Validasi Terpadu Akhir](BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) |
| **Analisis EDA & Audit Substansi** | [Laporan Akhir EDA (Wave 2E)](BPS_FINAL_EDA_REPORT.md) · [Audit Substansi Akhir](BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) |
| **Serah Terima Redesign Frontend** | [FRONTEND_REDESIGN_HANDOFF.md](../FRONTEND_REDESIGN_HANDOFF.md) · [web/DESIGN_FOUNDATION.md](../web/DESIGN_FOUNDATION.md) · [web/ARCHITECTURE.md](../web/ARCHITECTURE.md) |
| **Kesiapan Kompetisi & QA Terbaru** | [Audit Produk Akhir](../FINAL_PRODUCT_AUDIT_REPORT.md) · [Wave 5A](../WAVE_5A_IMPLEMENTATION_REPORT.md) · [Wave 5B](../WAVE_5B_IMPLEMENTATION_REPORT.md) · [Wave 5C](../WAVE_5C_IMPLEMENTATION_REPORT.md) · [Wave 6A](../WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md) · [Wave 6B](../WAVE_6B_IMPLEMENTATION_REPORT.md) · [Laporan Final QA Audit](FINAL_QA_AUDIT_REPORT.md) |
| **Deployment & Operasional** | [Panduan Deployment Cloudflare Pages](../web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) · [Audit Pra-Deployment Gate 4](archive/audits/BPS_GATE_4_PREFLIGHT_AUDIT_REPORT.md) |

---

## 2. Laporan Sintesis Inti & Evaluasi Terbaru (`docs/`)

Lima laporan inti yang merangkum fondasi data, hasil EDA, audit substansi, kesiapan kompetisi, dan verifikasi QA final:

1. [BPS_FINAL_EDA_REPORT.md](BPS_FINAL_EDA_REPORT.md) — Sintesis akhir EDA Wave 2A–2D untuk 3 indikator BPS (`225` observasi, tren 2021–2025, perbandingan 15 wilayah, korelasi & uji sensitivitas IQR).
2. [BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md](BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) — Laporan validasi terpadu akhir dataset gabungan (`225` baris, `0` duplikat, `0` nilai hilang, verifikasi *cross-check* BPS).
3. [BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md](BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md) — Laporan penyelarasan frontend terhadap 7 kriteria rubrik *AI & Coding Dashboard Challenge 2026*.
4. [BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md](BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) — Audit ketepatan seluruh klaim analitik (RLS, UHH 2021–2025, Kemiskinan 15 wilayah) terhadap dataset asli.
5. [FINAL_QA_AUDIT_REPORT.md](FINAL_QA_AUDIT_REPORT.md) — Laporan Final QA & Micro-Refinement terbaru (`2026-11-27`: P0 Mobile UX, 5 viewport, 18 screenshot regresi, Lighthouse Desktop `100` & Mobile `94–99`).

---

## 3. Dokumentasi Teknis Aktif Aplikasi Web (`web/` & `web/docs/`)

Dokumentasi teknis aktif dipertahankan di dalam paket `web/` agar selaras dengan kode sumber, pengujian, dan tautan internal `web/README.md`.

### Paket Inti `web/`
- [web/README.md](../web/README.md) — Ringkasan stack, prasyarat Node.js, daftar lengkap perintah `npm`, dan rute publik.
- [web/ARCHITECTURE.md](../web/ARCHITECTURE.md) — Arsitektur Next.js 16 static export (`output: "export"`), batasan teknis, dan isolasi aset data.
- [web/DESIGN_FOUNDATION.md](../web/DESIGN_FOUNDATION.md) — Fondasi Tailwind CSS v4, palet token warna WCAG 2.2 AA, dan tipografi.
- [web/AGENTS.md](../web/AGENTS.md) — Aturan otomatis Next.js 16 untuk AI coding tools *(dipertahankan di lokasi aslinya)*.
- [web/public/data/sumber-dan-metodologi.md](../web/public/data/sumber-dan-metodologi.md) — Aset publik yang digenerasi oleh `prepare-data.mjs` dan divalidasi oleh Gate 8 *(jangan dipindahkan)*.

### Dokumentasi Operasional & Integrasi (`web/docs/` — 31 berkas)

- **Data, Kontrak, Validasi & Operasional:**
  - [DATA_CONTRACT.md](../web/docs/DATA_CONTRACT.md) · [DATA_ACCESS_LAYER.md](../web/docs/DATA_ACCESS_LAYER.md) · [GEOGRAPHIC_DATA_INTEGRATION.md](../web/docs/GEOGRAPHIC_DATA_INTEGRATION.md)
  - [VALIDATION_GATES.md](../web/docs/VALIDATION_GATES.md) · [DATA_INTEGRATION_TESTS.md](../web/docs/DATA_INTEGRATION_TESTS.md) · [PUBLIC_DATA_DOCUMENTATION.md](../web/docs/PUBLIC_DATA_DOCUMENTATION.md)
  - [OPERATIONS_AND_BPS_UPDATE_SOP.md](../web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md) · [DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](../web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md)
- **Komponen UI, Sistem Desain & Aksesibilitas:**
  - [CORE_COMPONENT_LIBRARY.md](../web/docs/CORE_COMPONENT_LIBRARY.md) · [DESIGN_TOKENS_IMPLEMENTATION.md](../web/docs/DESIGN_TOKENS_IMPLEMENTATION.md) · [GLOBAL_STYLES_SPECIFICATION.md](../web/docs/GLOBAL_STYLES_SPECIFICATION.md)
  - [HEADER_AND_NAVIGATION.md](../web/docs/HEADER_AND_NAVIGATION.md) · [FOOTER_AND_ATTRIBUTION.md](../web/docs/FOOTER_AND_ATTRIBUTION.md) · [LAYOUT_COMPONENTS.md](../web/docs/LAYOUT_COMPONENTS.md)
  - [ACCESSIBILITY_IMPLEMENTATION.md](../web/docs/ACCESSIBILITY_IMPLEMENTATION.md) · [COMPONENT_SHOWCASE.md](../web/docs/COMPONENT_SHOWCASE.md)
- **Halaman, Rute & SEO:**
  - [WAVE_4D_ROUTE_AND_COMPONENT_MAP.md](../web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) · [SEO_AND_METADATA.md](../web/docs/SEO_AND_METADATA.md)
  - [HOMEPAGE_IMPLEMENTATION.md](../web/docs/HOMEPAGE_IMPLEMENTATION.md) · [INDICATOR_PAGES_IMPLEMENTATION.md](../web/docs/INDICATOR_PAGES_IMPLEMENTATION.md) · [ANALYSIS_PAGE_IMPLEMENTATION.md](../web/docs/ANALYSIS_PAGE_IMPLEMENTATION.md)
  - [MAP_PAGE_SHELL.md](../web/docs/MAP_PAGE_SHELL.md) · [METHODOLOGY_PAGE_IMPLEMENTATION.md](../web/docs/METHODOLOGY_PAGE_IMPLEMENTATION.md)
- **Grafik ECharts & Peta Interaktif Leaflet:**
  - [ECHARTS_ARCHITECTURE.md](../web/docs/ECHARTS_ARCHITECTURE.md) · [CHART_DESIGN_SYSTEM.md](../web/docs/CHART_DESIGN_SYSTEM.md) · [CHART_ACCESSIBILITY.md](../web/docs/CHART_ACCESSIBILITY.md) · [CHART_PERFORMANCE.md](../web/docs/CHART_PERFORMANCE.md)
  - [INDICATOR_TREND_CHARTS.md](../web/docs/INDICATOR_TREND_CHARTS.md) · [REGIONAL_COMPARISON_CHARTS.md](../web/docs/REGIONAL_COMPARISON_CHARTS.md) · [CORRELATION_AND_SENSITIVITY_CHARTS.md](../web/docs/CORRELATION_AND_SENSITIVITY_CHARTS.md)
  - [INTERACTIVE_MAP_IMPLEMENTATION.md](../web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md)

---

## 4. Dokumentasi Visualisasi Data, Audit Visual & Tata Kelola Proyek

Dokumen pendamping yang melekat pada folder aset masing-masing *(dipertahankan di lokasi aslinya)*:

- **Visualisasi Penelitian (`data/visualizations/`):**
  - [Visualisasi Statis Wave 3B (`data/visualizations/static/README.md`)](../data/visualizations/static/README.md)
  - [Peta Koroplet Geografis Wave 3C.3 (`data/visualizations/geographic/README.md`)](../data/visualizations/geographic/README.md) *(bagian dari baseline SHA-256)*
- **Laporan Audit, Handoff & Gelombang Terbaru di Root:**
  - [FRONTEND_REDESIGN_HANDOFF.md](../FRONTEND_REDESIGN_HANDOFF.md) — Dokumen kanonik serah terima frontend & daftar kontrak terlindungi sebelum redesign.
  - [FINAL_PRODUCT_AUDIT_REPORT.md](../FINAL_PRODUCT_AUDIT_REPORT.md) — Audit produk menyeluruh (fungsional, visual, data, teknis, performa, dan *roadmap* kesiapan kompetisi).
  - [WAVE_5A_IMPLEMENTATION_REPORT.md](../WAVE_5A_IMPLEMENTATION_REPORT.md) · [WAVE_5B_IMPLEMENTATION_REPORT.md](../WAVE_5B_IMPLEMENTATION_REPORT.md) · [WAVE_5C_IMPLEMENTATION_REPORT.md](../WAVE_5C_IMPLEMENTATION_REPORT.md) — Laporan implementasi lengkap Wave 5A–5C.
  - [WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md](../WAVE_6A_PRODUCT_COMPLETENESS_AUDIT.md) · [WAVE_6B_IMPLEMENTATION_REPORT.md](../WAVE_6B_IMPLEMENTATION_REPORT.md) — Audit kelengkapan produk pra-redesign (Wave 6A) & laporan implementasi persiapan handoff (Wave 6B).
  - [DOCUMENTATION_CLEANUP_REPORT.md](../DOCUMENTATION_CLEANUP_REPORT.md) — Laporan penataan dan inventarisasi dokumentasi proyek.
- **Catatan Arsip Paket Eksternal (Tidak Lagi Disertakan di Direktori Proyek):**
  - Paket audit tangkapan layar lokal (`WEBSITE_AUDIT_SCREENSHOTS/`: `AUDIT_SUMMARY.md`, `WEBSITE_INVENTORY.md`, `PAGE_FEATURE_MATRIX.md`, `INTERACTION_AUDIT.md`, `SCREENSHOT_INDEX.md`) sudah tidak disertakan pada direktori proyek; ringkasan hasil QA tetap tersedia pada [FINAL_QA_AUDIT_REPORT.md](FINAL_QA_AUDIT_REPORT.md) dan [FINAL_PRODUCT_AUDIT_REPORT.md](../FINAL_PRODUCT_AUDIT_REPORT.md).
  - Paket catatan pembersihan terdahulu (`_CLEANUP_REVIEW/`: `PROTECTED_FILES.md`, `CLEANUP_REPORT.md`, `RESTORE_GUIDE.md`) sudah tidak disertakan pada direktori proyek; riwayat penataan dokumentasi tercatat pada [DOCUMENTATION_CLEANUP_REPORT.md](../DOCUMENTATION_CLEANUP_REPORT.md).

---

## 5. Arsip Historis Terstruktur (`docs/archive/`)

Seluruh laporan Wave 1–4G, audit integritas, pengujian QA, dan catatan investigasi historis disimpan utuh tanpa penghapusan:

### 5.1 Laporan Gelombang, Spesifikasi & Implementasi (`archive/waves/` — 63 berkas)

Mencakup sinkronisasi Wave 1.6, spesifikasi & laporan Wave 3A–3C.3, cetak biru desain & arsitektur Wave 3D.1–3D.3, serta laporan implementasi dan laporan final **Wave 4A–4G**.

- **Laporan Final Utama per Gelombang:**
  - [Wave 1.6 Documentation Sync](archive/waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md)
  - [Wave 3A Visualization Spec](archive/waves/BPS_WAVE_3A_VISUALIZATION_SPEC.md) · [Wave 3B Visualization Report](archive/waves/BPS_WAVE_3B_VISUALIZATION_REPORT.md)
  - [Wave 3C.2 Geographic Acquisition](archive/waves/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md) · [Wave 3C.3 Join Validation](archive/waves/BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md)
  - [Wave 3D.1 Final](archive/waves/BPS_WAVE_3D1_FINAL_REPORT.md) · [Wave 3D.2 Final](archive/waves/BPS_WAVE_3D2_FINAL_REPORT.md) · [Wave 3D.3 Final](archive/waves/BPS_WAVE_3D3_FINAL_REPORT.md)
  - [Wave 4A Final](archive/waves/BPS_WAVE_4A_FINAL_REPORT.md) · [Wave 4B Final](archive/waves/BPS_WAVE_4B_FINAL_REPORT.md) · [Wave 4C Final](archive/waves/BPS_WAVE_4C_FINAL_REPORT.md) · [Wave 4D Final](archive/waves/BPS_WAVE_4D_FINAL_REPORT.md) · [Wave 4E Final](archive/waves/BPS_WAVE_4E_FINAL_REPORT.md) · [Wave 4F Final](archive/waves/BPS_WAVE_4F_FINAL_REPORT.md) · [Wave 4G Final](archive/waves/BPS_WAVE_4G_FINAL_REPORT.md)

### 5.2 Audit, Integritas SHA-256, Validasi & Preflight (`archive/audits/` — 23 berkas)

Mencakup audit fondasi pra-implementasi, audit integritas SHA-256, validasi gerbang/grafik/peta, dan audit pra-deployment Gate 4:

- [Gate 4 Preflight Audit](archive/audits/BPS_GATE_4_PREFLIGHT_AUDIT_REPORT.md)
- [Wave 4G Security & Integrity (43 SHA-256 Baselines)](archive/audits/BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md) · [Wave 4G Preflight](archive/audits/BPS_WAVE_4G_PREFLIGHT_REPORT.md)
- [Wave 3C.3 Integrity Audit](archive/audits/BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md) · [Wave 3D.3 Final Readiness Review](archive/audits/BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md)
- [Wave 4C Validation](archive/audits/BPS_WAVE_4C_VALIDATION_REPORT.md) · [Wave 4E Chart Validation](archive/audits/BPS_WAVE_4E_CHART_VALIDATION_REPORT.md) · [Wave 4F Map Validation](archive/audits/BPS_WAVE_4F_MAP_VALIDATION_REPORT.md)
- Serta laporan `FOUNDATION_AUDIT` dan `INTEGRITY_REPORT` untuk Wave 3D.1–4F.

### 5.3 Penjaminan Mutu, Pengujian & Refinement (`archive/quality-assurance/` — 12 berkas)

- [Full Website QA & Live Testing Report](archive/quality-assurance/BPS_FULL_WEBSITE_QA_REPORT.md)
- [Targeted Modern UI/UX Refinement Report (P1–P3)](archive/quality-assurance/BPS_TARGETED_UI_REFINEMENT_REPORT.md)
- [Wave 4G Accessibility & Performance (WCAG 2.2 AA & Lighthouse)](archive/quality-assurance/BPS_WAVE_4G_ACCESSIBILITY_PERFORMANCE_REPORT.md) · [Wave 4G Test & Validation](archive/quality-assurance/BPS_WAVE_4G_TEST_VALIDATION_REPORT.md)
- [Wave 3C.3 Visual QA](archive/quality-assurance/BPS_WAVE_3C3_VISUAL_QA_REPORT.md) · [Wave 3D.2 Design QA](archive/quality-assurance/BPS_WAVE_3D2_DESIGN_QA_REPORT.md) · QA Reports Wave 4A–4F.

### 5.4 Laporan Historis Akuisisi, EDA Tahap Awal & Investigasi (`archive/historical-reports/` — 14 berkas)

- **Wave 1 (Uji Domain, Discovery & Ekstraksi BPS):** [BPS_DOMAIN_TEST.md](archive/historical-reports/BPS_DOMAIN_TEST.md), [BPS_POVERTY_DISCOVERY.md](archive/historical-reports/BPS_POVERTY_DISCOVERY.md), [BPS_POVERTY_EXTRACTION_REPORT.md](archive/historical-reports/BPS_POVERTY_EXTRACTION_REPORT.md), [BPS_RLS_DISCOVERY.md](archive/historical-reports/BPS_RLS_DISCOVERY.md), [BPS_RLS_EXTRACTION_REPORT.md](archive/historical-reports/BPS_RLS_EXTRACTION_REPORT.md), [BPS_AHH_DISCOVERY.md](archive/historical-reports/BPS_AHH_DISCOVERY.md), [BPS_AHH_EXTRACTION_REPORT.md](archive/historical-reports/BPS_AHH_EXTRACTION_REPORT.md), [BPS_AHH_CROSSCHECK_INVESTIGATION.md](archive/historical-reports/BPS_AHH_CROSSCHECK_INVESTIGATION.md).
- **Wave 2A–2D (Laporan EDA Per Tahap, disintesis ke `docs/BPS_FINAL_EDA_REPORT.md`):** [BPS_EDA_READINESS_REPORT.md](archive/historical-reports/BPS_EDA_READINESS_REPORT.md), [BPS_INDICATOR_TREND_ANALYSIS_REPORT.md](archive/historical-reports/BPS_INDICATOR_TREND_ANALYSIS_REPORT.md), [BPS_REGIONAL_COMPARISON_REPORT.md](archive/historical-reports/BPS_REGIONAL_COMPARISON_REPORT.md), [BPS_CORRELATION_ANALYSIS_REPORT.md](archive/historical-reports/BPS_CORRELATION_ANALYSIS_REPORT.md).
- **Wave 3C.1 (Investigasi Akses BIG yang Berstatus BLOCKED — digantikan oleh Wave 3C.2 Wilkerstat):** [BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md](archive/historical-reports/BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md), [BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md](archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md).
