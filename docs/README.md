# Indeks Dokumentasi — Lampung Insight

Dokumen ini menjadi indeks utama seluruh dokumentasi aktif pada paket *source code* **Lampung Insight**. Seluruh tautan mengarah langsung ke dokumen yang tersedia di repositori ini.

> **Ringkasan Proyek, Cara Menjalankan & Lisensi:** Lihat [README.md](../README.md) di root proyek.

---

## 1. Peta Cepat Dokumentasi Inti

| Kebutuhan Pembaca / Juri / Pengembang | Dokumen Kanonik |
|---|---|
| **Gambaran Umum, Quickstart, Lisensi & Penggunaan AI** | [README.md](../README.md) · [web/README.md](../web/README.md) |
| **Arsitektur Aplikasi, Desain & Visualisasi** | [web/ARCHITECTURE.md](../web/ARCHITECTURE.md) · [web/DESIGN_FOUNDATION.md](../web/DESIGN_FOUNDATION.md) · [Peta Rute & Komponen](../web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) · [Arsitektur ECharts](../web/docs/ECHARTS_ARCHITECTURE.md) · [Implementasi Peta Interaktif](../web/docs/INTERACTIVE_MAP_IMPLEMENTATION.md) |
| **Sumber Data, Metodologi & Catatan Spearman** | [Sumber Data & Metodologi Publik](../web/public/data/sumber-dan-metodologi.md) · [Catatan Arsip `data/analysis/README.md`](../data/analysis/README.md) · [Dokumentasi Data Publik](../web/docs/PUBLIC_DATA_DOCUMENTATION.md) · [SOP Pembaruan Data BPS](../web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md) |
| **Kamus Data, Kontrak & Geospasial** | [Kontrak & Skema Data](../web/docs/DATA_CONTRACT.md) · [Data Access Layer](../web/docs/DATA_ACCESS_LAYER.md) · [Integrasi Geografis 2025](../web/docs/GEOGRAPHIC_DATA_INTEGRATION.md) |
| **Validasi Data & Gerbang Pra-Build** | [8 Gerbang Validasi Pra-Build](../web/docs/VALIDATION_GATES.md) · [Pengujian Integrasi Data](../web/docs/DATA_INTEGRATION_TESTS.md) · [Laporan Validasi Terpadu Akhir](BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) |
| **Analisis EDA & Audit Substansi** | [Laporan Akhir EDA (2021–2025)](BPS_FINAL_EDA_REPORT.md) · [Audit Substansi Akhir](BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) |
| **Deployment Cloudflare Pages** | [Panduan Deployment Cloudflare Pages](../web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) |

---

## 2. Laporan Substantif Inti (`docs/`)

Tiga laporan inti yang mendokumentasikan fondasi data BPS, sintesis eksplorasi data, dan verifikasi substansi klaim analitik:

1. [BPS_FINAL_EDA_REPORT.md](BPS_FINAL_EDA_REPORT.md) — Sintesis eksplorasi data untuk 3 indikator BPS (`225` observasi, tren 2021–2025, perbandingan 15 wilayah, korelasi & uji sensitivitas IQR; lihat [data/analysis/README.md](../data/analysis/README.md) untuk catatan pembaruan perhitungan Spearman perubahan di produksi).
2. [BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md](BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) — Laporan validasi terpadu dataset gabungan (`225` baris, `0` duplikat, `0` nilai hilang, verifikasi *cross-check* BPS).
3. [BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md](BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) — Audit ketepatan klaim analitik (RLS, UHH 2021–2025, dan Kemiskinan 15 wilayah) terhadap dataset asli.

---

## 3. Dokumentasi Teknis Aktif Aplikasi Web (`web/` & `web/docs/`)

### Paket Inti `web/`
- [web/README.md](../web/README.md) — Ringkasan stack, prasyarat Node.js, daftar perintah `npm`, dan rute publik.
- [web/ARCHITECTURE.md](../web/ARCHITECTURE.md) — Arsitektur Next.js 16 static export (`output: "export"`), integrasi Cloudflare Pages Function `/api/ai`, dan isolasi aset data.
- [web/DESIGN_FOUNDATION.md](../web/DESIGN_FOUNDATION.md) — Fondasi Tailwind CSS v4, palet token warna WCAG 2.2 AA, dan tipografi.
- [web/public/data/sumber-dan-metodologi.md](../web/public/data/sumber-dan-metodologi.md) — Aset publik yang digenerasi oleh `prepare-data.mjs` dan divalidasi oleh Gate 8.

### Dokumentasi Operasional & Integrasi (`web/docs/`)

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

## 4. Dokumentasi Pendamping Aset Data (`data/`)

- [Catatan Arsip Analisis & Metode Spearman (`data/analysis/README.md`)](../data/analysis/README.md)
- [Visualisasi Statis (`data/visualizations/static/README.md`)](../data/visualizations/static/README.md)
- [Peta Koroplet Geografis (`data/visualizations/geographic/README.md`)](../data/visualizations/geographic/README.md) *(bagian dari baseline SHA-256)*
