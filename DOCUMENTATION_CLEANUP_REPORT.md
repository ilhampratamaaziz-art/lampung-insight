# Laporan Penataan & Organisasi Dokumentasi (*Documentation Cleanup Report*) — Lampung Insight

**Direktori Proyek:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight`  
**Tanggal Pelaksanaan:** 27 November 2026  
**Prinsip Pelaksanaan:** Non-destruktif (**0 penghapusan permanen**), tanpa mengubah kode aplikasi, dataset, GeoJSON, konfigurasi, maupun isi/angka/tanggal laporan historis.

---

## 1. Jumlah File Markdown Sebelum dan Sesudah

Penghitungan mencakup seluruh berkas `.md` proyek (di luar `node_modules/`, `.next/`, `out/`, dan `.venv/`). Sebagai transparansi penuh, lingkungan virtual Python `.venv/` memuat `11` berkas lisensi/atribusi pustaka pihak ketiga (`numpy` dan `python-dateutil`) yang berada di luar ruang lingkup dokumentasi proyek dan **tidak disentuh sama sekali**.

| Lokasi Direktori | Sebelum | Sesudah | Perubahan | Keterangan |
|---|---:|---:|---:|---|
| Root proyek (`.`) | **117** | **2** | **−115** | Tersisa hanya [README.md](README.md) dan laporan ini (`DOCUMENTATION_CLEANUP_REPORT.md`) |
| `docs/` *(tingkat atas)* | 0 | **6** | +6 | 5 laporan sintesis inti/terbaru + 1 indeks pusat [docs/README.md](docs/README.md) |
| `docs/archive/waves/` | 0 | **63** | +63 | Laporan & spesifikasi Wave 1.6, 3A–3C.3, 3D.1–3D.3, dan 4A–4G |
| `docs/archive/audits/` | 0 | **23** | +23 | Audit fondasi, integritas SHA-256, validasi & preflight Gate 4 |
| `docs/archive/quality-assurance/` | 0 | **12** | +12 | Laporan QA, pengujian, aksesibilitas/performa & refinement |
| `docs/archive/historical-reports/` | 0 | **14** | +14 | Catatan uji domain, *discovery*, ekstraksi Wave 1, EDA Wave 2A–2D & investigasi 3C.1 |
| `web/` *(akar paket web)* | 4 | **4** | 0 | `README.md`, `ARCHITECTURE.md`, `DESIGN_FOUNDATION.md`, `AGENTS.md` dipertahankan |
| `web/docs/` | 31 | **31** | 0 | Dokumentasi teknis & operasional aktif paket web dipertahankan |
| `web/public/data/` | 1 | **1** | 0 | `sumber-dan-metodologi.md` (aset publik tervalidasi Gate 8) dipertahankan |
| `data/visualizations/static/` | 1 | **1** | 0 | `README.md` di dalam `data/` (dilindungi) dipertahankan |
| `data/visualizations/geographic/` | 1 | **1** | 0 | `README.md` di dalam `data/` (SHA-256 baseline) dipertahankan |
| `WEBSITE_AUDIT_SCREENSHOTS/` | 5 | **5** | 0 | Dokumentasi audit visual terikat 86+ screenshot relatif dipertahankan |
| `_CLEANUP_REVIEW/` | 3 | **3** | 0 | Catatan pemulihan & registri berkas terlindungi dipertahankan |
| **Total File Markdown Proyek** | **163** | **166** | **+3** | **0 file dihapus**; +3 berkas baru wajib (`README.md`, `docs/README.md`, `DOCUMENTATION_CLEANUP_REPORT.md`) |
| *Berkas lisensi pihak ketiga di `.venv/`* | *11* | *11* | *0* | *Di luar cakupan proyek, tidak disentuh* |
| **Total Keseluruhan Pohon Folder** | **174** | **177** | **+3** | Seluruh informasi 100% utuh |

**Ringkasan Dampak Kebersihan Root:** Berkas Markdown yang tersebar di direktori root berkurang dari **117 berkas** menjadi hanya **2 berkas** (**pengurangan kekacauan root sebesar 98,3%**).

---

## 2. Daftar Lengkap File yang Dipindahkan (117 Berkas)

Seluruh pemindahan dicatat terlebih dahulu ke manifes sebelum dieksekusi menggunakan pemindahan atomik (*rename*) tanpa penghapusan. Seluruh **4 berkas Wave 3A–3C.3 yang masuk baseline SHA-256 Wave 4G** dipindahkan tanpa mengubah satu byte pun sehingga hash SHA-256 historisnya tetap **100% identik**.

| # | Lokasi Awal (Root) | Lokasi Tujuan | Kategori |
|---:|---|---|---|
| 1 | `BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md` | [docs/BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md](docs/BPS_COMPETITION_REDESIGN_HANDOFF_REPORT.md) | Dokumentasi Inti (`docs/`) |
| 2 | `BPS_FINAL_EDA_REPORT.md` | [docs/BPS_FINAL_EDA_REPORT.md](docs/BPS_FINAL_EDA_REPORT.md) | Dokumentasi Inti (`docs/`) |
| 3 | `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` | [docs/BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md](docs/BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md) | Dokumentasi Inti (`docs/`) |
| 4 | `BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md` | [docs/BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md](docs/BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md) | Dokumentasi Inti (`docs/`) |
| 5 | `FINAL_QA_AUDIT_REPORT.md` | [docs/FINAL_QA_AUDIT_REPORT.md](docs/FINAL_QA_AUDIT_REPORT.md) | Dokumentasi Inti (`docs/`) |
| 6 | `BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md` | [docs/archive/waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md](docs/archive/waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 7 | `BPS_WAVE_3A_VISUALIZATION_SPEC.md` | [docs/archive/waves/BPS_WAVE_3A_VISUALIZATION_SPEC.md](docs/archive/waves/BPS_WAVE_3A_VISUALIZATION_SPEC.md) *(SHA-256 baseline 100% utuh)* | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 8 | `BPS_WAVE_3B_STATIC_VISUALIZATION_PLAN.md` | [docs/archive/waves/BPS_WAVE_3B_STATIC_VISUALIZATION_PLAN.md](docs/archive/waves/BPS_WAVE_3B_STATIC_VISUALIZATION_PLAN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 9 | `BPS_WAVE_3B_VISUALIZATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_3B_VISUALIZATION_REPORT.md](docs/archive/waves/BPS_WAVE_3B_VISUALIZATION_REPORT.md) *(SHA-256 baseline 100% utuh)* | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 10 | `BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md` | [docs/archive/waves/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md](docs/archive/waves/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md) *(SHA-256 baseline 100% utuh)* | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 11 | `BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md](docs/archive/waves/BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md) *(SHA-256 baseline 100% utuh)* | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 12 | `BPS_WAVE_3D1_DATA_ARCHITECTURE.md` | [docs/archive/waves/BPS_WAVE_3D1_DATA_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D1_DATA_ARCHITECTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 13 | `BPS_WAVE_3D1_DESIGN_SYSTEM.md` | [docs/archive/waves/BPS_WAVE_3D1_DESIGN_SYSTEM.md](docs/archive/waves/BPS_WAVE_3D1_DESIGN_SYSTEM.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 14 | `BPS_WAVE_3D1_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_3D1_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_3D1_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 15 | `BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md` | [docs/archive/waves/BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 16 | `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md` | [docs/archive/waves/BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md](docs/archive/waves/BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 17 | `BPS_WAVE_3D1_PRODUCT_ROADMAP.md` | [docs/archive/waves/BPS_WAVE_3D1_PRODUCT_ROADMAP.md](docs/archive/waves/BPS_WAVE_3D1_PRODUCT_ROADMAP.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 18 | `BPS_WAVE_3D1_PRODUCT_STRATEGY.md` | [docs/archive/waves/BPS_WAVE_3D1_PRODUCT_STRATEGY.md](docs/archive/waves/BPS_WAVE_3D1_PRODUCT_STRATEGY.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 19 | `BPS_WAVE_3D1_RISK_REGISTER.md` | [docs/archive/waves/BPS_WAVE_3D1_RISK_REGISTER.md](docs/archive/waves/BPS_WAVE_3D1_RISK_REGISTER.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 20 | `BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md` | [docs/archive/waves/BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 21 | `BPS_WAVE_3D1_USER_REQUIREMENTS.md` | [docs/archive/waves/BPS_WAVE_3D1_USER_REQUIREMENTS.md](docs/archive/waves/BPS_WAVE_3D1_USER_REQUIREMENTS.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 22 | `BPS_WAVE_3D1_UX_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D1_UX_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D1_UX_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 23 | `BPS_WAVE_3D2_ACCESSIBILITY_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D2_ACCESSIBILITY_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_ACCESSIBILITY_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 24 | `BPS_WAVE_3D2_ANALYSIS_PAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_ANALYSIS_PAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_ANALYSIS_PAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 25 | `BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md` | [docs/archive/waves/BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md](docs/archive/waves/BPS_WAVE_3D2_DATA_VISUALIZATION_STANDARD.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 26 | `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 27 | `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md` | [docs/archive/waves/BPS_WAVE_3D2_DEVELOPER_HANDOFF.md](docs/archive/waves/BPS_WAVE_3D2_DEVELOPER_HANDOFF.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 28 | `BPS_WAVE_3D2_EDUCATION_PAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_EDUCATION_PAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_EDUCATION_PAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 29 | `BPS_WAVE_3D2_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_3D2_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_3D2_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 30 | `BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 31 | `BPS_WAVE_3D2_HEALTH_PAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_HEALTH_PAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_HEALTH_PAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 32 | `BPS_WAVE_3D2_HOMEPAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_HOMEPAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_HOMEPAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 33 | `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 34 | `BPS_WAVE_3D2_METHODOLOGY_PAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_METHODOLOGY_PAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_METHODOLOGY_PAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 35 | `BPS_WAVE_3D2_POVERTY_PAGE_DESIGN.md` | [docs/archive/waves/BPS_WAVE_3D2_POVERTY_PAGE_DESIGN.md](docs/archive/waves/BPS_WAVE_3D2_POVERTY_PAGE_DESIGN.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 36 | `BPS_WAVE_3D2_RESPONSIVE_DESIGN_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D2_RESPONSIVE_DESIGN_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_RESPONSIVE_DESIGN_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 37 | `BPS_WAVE_3D2_VISUAL_DIRECTION.md` | [docs/archive/waves/BPS_WAVE_3D2_VISUAL_DIRECTION.md](docs/archive/waves/BPS_WAVE_3D2_VISUAL_DIRECTION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 38 | `BPS_WAVE_3D2_WIREFRAME_AND_PROTOTYPE_SPECIFICATION.md` | [docs/archive/waves/BPS_WAVE_3D2_WIREFRAME_AND_PROTOTYPE_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_WIREFRAME_AND_PROTOTYPE_SPECIFICATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 39 | `BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md` | [docs/archive/waves/BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md](docs/archive/waves/BPS_WAVE_3D3_ACCESSIBILITY_IMPLEMENTATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 40 | `BPS_WAVE_3D3_APPLICATION_STRUCTURE.md` | [docs/archive/waves/BPS_WAVE_3D3_APPLICATION_STRUCTURE.md](docs/archive/waves/BPS_WAVE_3D3_APPLICATION_STRUCTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 41 | `BPS_WAVE_3D3_DATA_ACCESS_LAYER.md` | [docs/archive/waves/BPS_WAVE_3D3_DATA_ACCESS_LAYER.md](docs/archive/waves/BPS_WAVE_3D3_DATA_ACCESS_LAYER.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 42 | `BPS_WAVE_3D3_DATA_CONTRACT.md` | [docs/archive/waves/BPS_WAVE_3D3_DATA_CONTRACT.md](docs/archive/waves/BPS_WAVE_3D3_DATA_CONTRACT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 43 | `BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md` | [docs/archive/waves/BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md](docs/archive/waves/BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 44 | `BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md` | [docs/archive/waves/BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md](docs/archive/waves/BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 45 | `BPS_WAVE_3D3_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_3D3_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_3D3_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 46 | `BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md` | [docs/archive/waves/BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D3_GEOSPATIAL_ARCHITECTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 47 | `BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md` | [docs/archive/waves/BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md](docs/archive/waves/BPS_WAVE_3D3_PERFORMANCE_STRATEGY.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 48 | `BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md` | [docs/archive/waves/BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md](docs/archive/waves/BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 49 | `BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md` | [docs/archive/waves/BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md](docs/archive/waves/BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 50 | `BPS_WAVE_3D3_TECHNICAL_RISK_REGISTER.md` | [docs/archive/waves/BPS_WAVE_3D3_TECHNICAL_RISK_REGISTER.md](docs/archive/waves/BPS_WAVE_3D3_TECHNICAL_RISK_REGISTER.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 51 | `BPS_WAVE_3D3_TESTING_AND_QA_STRATEGY.md` | [docs/archive/waves/BPS_WAVE_3D3_TESTING_AND_QA_STRATEGY.md](docs/archive/waves/BPS_WAVE_3D3_TESTING_AND_QA_STRATEGY.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 52 | `BPS_WAVE_3D3_URL_AND_STATE_ARCHITECTURE.md` | [docs/archive/waves/BPS_WAVE_3D3_URL_AND_STATE_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D3_URL_AND_STATE_ARCHITECTURE.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 53 | `BPS_WAVE_3D3_VISUALIZATION_ENGINEERING.md` | [docs/archive/waves/BPS_WAVE_3D3_VISUALIZATION_ENGINEERING.md](docs/archive/waves/BPS_WAVE_3D3_VISUALIZATION_ENGINEERING.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 54 | `BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md` | [docs/archive/waves/BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md](docs/archive/waves/BPS_WAVE_3D3_WAVE_4_IMPLEMENTATION_ROADMAP.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 55 | `BPS_WAVE_4A_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4A_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4A_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 56 | `BPS_WAVE_4A_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4A_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4A_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 57 | `BPS_WAVE_4B_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4B_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4B_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 58 | `BPS_WAVE_4B_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4B_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4B_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 59 | `BPS_WAVE_4C_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4C_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4C_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 60 | `BPS_WAVE_4C_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4C_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4C_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 61 | `BPS_WAVE_4D_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4D_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4D_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 62 | `BPS_WAVE_4D_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4D_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4D_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 63 | `BPS_WAVE_4E_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4E_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4E_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 64 | `BPS_WAVE_4E_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4E_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4E_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 65 | `BPS_WAVE_4F_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4F_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4F_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 66 | `BPS_WAVE_4F_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4F_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4F_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 67 | `BPS_WAVE_4G_FINAL_REPORT.md` | [docs/archive/waves/BPS_WAVE_4G_FINAL_REPORT.md](docs/archive/waves/BPS_WAVE_4G_FINAL_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 68 | `BPS_WAVE_4G_IMPLEMENTATION_REPORT.md` | [docs/archive/waves/BPS_WAVE_4G_IMPLEMENTATION_REPORT.md](docs/archive/waves/BPS_WAVE_4G_IMPLEMENTATION_REPORT.md) | Arsip Wave 1.6 & 3A–4G (`docs/archive/waves/`) |
| 69 | `BPS_GATE_4_PREFLIGHT_AUDIT_REPORT.md` | [docs/archive/audits/BPS_GATE_4_PREFLIGHT_AUDIT_REPORT.md](docs/archive/audits/BPS_GATE_4_PREFLIGHT_AUDIT_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 70 | `BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md` | [docs/archive/audits/BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md](docs/archive/audits/BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 71 | `BPS_WAVE_3D1_PROJECT_AUDIT.md` | [docs/archive/audits/BPS_WAVE_3D1_PROJECT_AUDIT.md](docs/archive/audits/BPS_WAVE_3D1_PROJECT_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 72 | `BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 73 | `BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md` | [docs/archive/audits/BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md](docs/archive/audits/BPS_WAVE_3D3_FINAL_READINESS_REVIEW.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 74 | `BPS_WAVE_3D3_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_3D3_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_3D3_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 75 | `BPS_WAVE_4A_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_4A_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_4A_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 76 | `BPS_WAVE_4A_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4A_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4A_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 77 | `BPS_WAVE_4B_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_4B_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_4B_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 78 | `BPS_WAVE_4B_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4B_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4B_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 79 | `BPS_WAVE_4C_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_4C_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_4C_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 80 | `BPS_WAVE_4C_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4C_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4C_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 81 | `BPS_WAVE_4C_VALIDATION_REPORT.md` | [docs/archive/audits/BPS_WAVE_4C_VALIDATION_REPORT.md](docs/archive/audits/BPS_WAVE_4C_VALIDATION_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 82 | `BPS_WAVE_4D_DATA_PRESENTATION_REPORT.md` | [docs/archive/audits/BPS_WAVE_4D_DATA_PRESENTATION_REPORT.md](docs/archive/audits/BPS_WAVE_4D_DATA_PRESENTATION_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 83 | `BPS_WAVE_4D_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_4D_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_4D_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 84 | `BPS_WAVE_4D_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4D_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4D_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 85 | `BPS_WAVE_4E_CHART_VALIDATION_REPORT.md` | [docs/archive/audits/BPS_WAVE_4E_CHART_VALIDATION_REPORT.md](docs/archive/audits/BPS_WAVE_4E_CHART_VALIDATION_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 86 | `BPS_WAVE_4E_FOUNDATION_AUDIT.md` | [docs/archive/audits/BPS_WAVE_4E_FOUNDATION_AUDIT.md](docs/archive/audits/BPS_WAVE_4E_FOUNDATION_AUDIT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 87 | `BPS_WAVE_4E_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4E_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4E_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 88 | `BPS_WAVE_4F_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4F_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4F_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 89 | `BPS_WAVE_4F_MAP_VALIDATION_REPORT.md` | [docs/archive/audits/BPS_WAVE_4F_MAP_VALIDATION_REPORT.md](docs/archive/audits/BPS_WAVE_4F_MAP_VALIDATION_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 90 | `BPS_WAVE_4G_PREFLIGHT_REPORT.md` | [docs/archive/audits/BPS_WAVE_4G_PREFLIGHT_REPORT.md](docs/archive/audits/BPS_WAVE_4G_PREFLIGHT_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 91 | `BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md` | [docs/archive/audits/BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md](docs/archive/audits/BPS_WAVE_4G_SECURITY_INTEGRITY_REPORT.md) | Arsip Audit, Integritas & Preflight (`docs/archive/audits/`) |
| 92 | `BPS_FULL_WEBSITE_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_FULL_WEBSITE_QA_REPORT.md](docs/archive/quality-assurance/BPS_FULL_WEBSITE_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 93 | `BPS_TARGETED_UI_REFINEMENT_REPORT.md` | [docs/archive/quality-assurance/BPS_TARGETED_UI_REFINEMENT_REPORT.md](docs/archive/quality-assurance/BPS_TARGETED_UI_REFINEMENT_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 94 | `BPS_WAVE_3C3_VISUAL_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_3C3_VISUAL_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_3C3_VISUAL_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 95 | `BPS_WAVE_3D2_DESIGN_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_3D2_DESIGN_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_3D2_DESIGN_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 96 | `BPS_WAVE_4A_BUILD_AND_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4A_BUILD_AND_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4A_BUILD_AND_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 97 | `BPS_WAVE_4B_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4B_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4B_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 98 | `BPS_WAVE_4C_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4C_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4C_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 99 | `BPS_WAVE_4D_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4D_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4D_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 100 | `BPS_WAVE_4E_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4E_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4E_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 101 | `BPS_WAVE_4F_QA_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4F_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4F_QA_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 102 | `BPS_WAVE_4G_ACCESSIBILITY_PERFORMANCE_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4G_ACCESSIBILITY_PERFORMANCE_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4G_ACCESSIBILITY_PERFORMANCE_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 103 | `BPS_WAVE_4G_TEST_VALIDATION_REPORT.md` | [docs/archive/quality-assurance/BPS_WAVE_4G_TEST_VALIDATION_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_4G_TEST_VALIDATION_REPORT.md) | Arsip QA, Pengujian & Refinement (`docs/archive/quality-assurance/`) |
| 104 | `BPS_AHH_CROSSCHECK_INVESTIGATION.md` | [docs/archive/historical-reports/BPS_AHH_CROSSCHECK_INVESTIGATION.md](docs/archive/historical-reports/BPS_AHH_CROSSCHECK_INVESTIGATION.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 105 | `BPS_AHH_DISCOVERY.md` | [docs/archive/historical-reports/BPS_AHH_DISCOVERY.md](docs/archive/historical-reports/BPS_AHH_DISCOVERY.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 106 | `BPS_AHH_EXTRACTION_REPORT.md` | [docs/archive/historical-reports/BPS_AHH_EXTRACTION_REPORT.md](docs/archive/historical-reports/BPS_AHH_EXTRACTION_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 107 | `BPS_CORRELATION_ANALYSIS_REPORT.md` | [docs/archive/historical-reports/BPS_CORRELATION_ANALYSIS_REPORT.md](docs/archive/historical-reports/BPS_CORRELATION_ANALYSIS_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 108 | `BPS_DOMAIN_TEST.md` | [docs/archive/historical-reports/BPS_DOMAIN_TEST.md](docs/archive/historical-reports/BPS_DOMAIN_TEST.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 109 | `BPS_EDA_READINESS_REPORT.md` | [docs/archive/historical-reports/BPS_EDA_READINESS_REPORT.md](docs/archive/historical-reports/BPS_EDA_READINESS_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 110 | `BPS_INDICATOR_TREND_ANALYSIS_REPORT.md` | [docs/archive/historical-reports/BPS_INDICATOR_TREND_ANALYSIS_REPORT.md](docs/archive/historical-reports/BPS_INDICATOR_TREND_ANALYSIS_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 111 | `BPS_POVERTY_DISCOVERY.md` | [docs/archive/historical-reports/BPS_POVERTY_DISCOVERY.md](docs/archive/historical-reports/BPS_POVERTY_DISCOVERY.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 112 | `BPS_POVERTY_EXTRACTION_REPORT.md` | [docs/archive/historical-reports/BPS_POVERTY_EXTRACTION_REPORT.md](docs/archive/historical-reports/BPS_POVERTY_EXTRACTION_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 113 | `BPS_REGIONAL_COMPARISON_REPORT.md` | [docs/archive/historical-reports/BPS_REGIONAL_COMPARISON_REPORT.md](docs/archive/historical-reports/BPS_REGIONAL_COMPARISON_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 114 | `BPS_RLS_DISCOVERY.md` | [docs/archive/historical-reports/BPS_RLS_DISCOVERY.md](docs/archive/historical-reports/BPS_RLS_DISCOVERY.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 115 | `BPS_RLS_EXTRACTION_REPORT.md` | [docs/archive/historical-reports/BPS_RLS_EXTRACTION_REPORT.md](docs/archive/historical-reports/BPS_RLS_EXTRACTION_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 116 | `BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md` | [docs/archive/historical-reports/BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md](docs/archive/historical-reports/BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |
| 117 | `BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md` | [docs/archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md](docs/archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md) | Arsip Historis Akuisisi, EDA Awal & Investigasi (`docs/archive/historical-reports/`) |

---

## 3. Daftar Dokumen yang Dipertahankan di Root

Hanya **2 dokumen Markdown** yang ditempatkan di root proyek agar juri dan pengembang langsung menemukan pintu masuk utama:

1. [README.md](README.md) — **Dokumentasi utama proyek** *(sebelumnya belum tersedia di root; dibuat ringkas berdasarkan fakta terverifikasi dari kode dan `web/README.md`)* berisi ringkasan proyek, cakupan 3 indikator BPS (2021–2025, 225 observasi), 7 rute publik, instruksi instalasi dan menjalankan website, struktur direktori, serta peta cepat ke [docs/README.md](docs/README.md).
2. [DOCUMENTATION_CLEANUP_REPORT.md](DOCUMENTATION_CLEANUP_REPORT.md) — **Laporan hasil penataan dan validasi dokumentasi ini**.

*(Catatan: Berkas `docs/` tidak ditambah dokumen kosong atau salinan berulang dari `ARCHITECTURE.md`, `DATA_CONTRACT.md`, `VALIDATION_GATES.md`, maupun `sumber-dan-metodologi.md`. Seluruh topik inti dipetakan langsung dari [docs/README.md](docs/README.md) ke berkas kanonik aslinya.)*

---

## 4. Duplikasi dan Tumpang Tindih yang Ditemukan

### 4.1 Pemeriksaan Duplikat Identik (SHA-256)
- **Hasil pemindaian hash SHA-256 pada seluruh 163 berkas Markdown proyek:** **`0` berkas duplikat identik secara byte**. Tidak ada dua berkas dengan isi sama persis.

### 4.2 Tumpang Tindih Konseptual / Generasi Dokumen (Sengaja Tidak Digabung)
Audit isi menemukan 6 kelompok tumpang tindih topik antara cetak biru perencanaan (*blueprint* Wave 3D) dan dokumentasi implementasi aktual (`web/docs/`), serta antara laporan bertahap dan laporan sintesis. Sesuai prinsip penataan (**jangan menggabungkan laporan yang memiliki tujuan atau bukti berbeda**), seluruhnya tetap disimpan terpisah dan peran kanoniknya diperjelas melalui [docs/README.md](docs/README.md):

| Topik | Dokumen Historis / Tahap Awal (Arsip) | Dokumen Kanonik Aktif | Alasan Tidak Digabung |
|---|---|---|---|
| **Arsitektur Teknis** | [BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md](docs/archive/waves/BPS_WAVE_3D1_TECHNICAL_ARCHITECTURE.md), [BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md](docs/archive/waves/BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md) | [web/ARCHITECTURE.md](web/ARCHITECTURE.md), [web/README.md](web/README.md), [WAVE_4D_ROUTE_AND_COMPONENT_MAP.md](web/docs/WAVE_4D_ROUTE_AND_COMPONENT_MAP.md) | Dokumen Wave 3D merupakan cetak biru pra-implementasi; dokumen di `web/` mencatat implementasi nyata Wave 4A–4G |
| **Kontrak Data & DAL** | [BPS_WAVE_3D3_DATA_CONTRACT.md](docs/archive/waves/BPS_WAVE_3D3_DATA_CONTRACT.md), [BPS_WAVE_3D3_DATA_ACCESS_LAYER.md](docs/archive/waves/BPS_WAVE_3D3_DATA_ACCESS_LAYER.md) | [web/docs/DATA_CONTRACT.md](web/docs/DATA_CONTRACT.md), [web/docs/DATA_ACCESS_LAYER.md](web/docs/DATA_ACCESS_LAYER.md), [web/docs/VALIDATION_GATES.md](web/docs/VALIDATION_GATES.md) | Wave 3D.3 adalah spesifikasi target; Wave 4C mendokumentasikan tipe TypeScript dan 8 gerbang aktual |
| **Sistem Desain & Aksesibilitas** | [BPS_WAVE_3D1_DESIGN_SYSTEM.md](docs/archive/waves/BPS_WAVE_3D1_DESIGN_SYSTEM.md), [BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md](docs/archive/waves/BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md), [BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md](docs/archive/waves/BPS_WAVE_3D3_DESIGN_SYSTEM_IMPLEMENTATION.md) | [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md), [web/docs/DESIGN_TOKENS_IMPLEMENTATION.md](web/docs/DESIGN_TOKENS_IMPLEMENTATION.md), [web/docs/ACCESSIBILITY_IMPLEMENTATION.md](web/docs/ACCESSIBILITY_IMPLEMENTATION.md) | Mencatat evolusi desain dari konsep (3D.1–3D.3) hingga implementasi token Tailwind v4 (4A–4B) |
| **Deployment Cloudflare Pages** | [BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md](docs/archive/waves/BPS_WAVE_3D3_DEPLOYMENT_BLUEPRINT.md) | [web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md](web/docs/DEPLOYMENT_READINESS_CLOUDFLARE_PAGES.md) | Panduan Wave 4G memuat hasil uji CSP `_headers` dan parameter build aktual pasca-implementasi |
| **EDA Wave 2A–2D vs 2E** | [BPS_EDA_READINESS_REPORT.md](docs/archive/historical-reports/BPS_EDA_READINESS_REPORT.md), [BPS_INDICATOR_TREND_ANALYSIS_REPORT.md](docs/archive/historical-reports/BPS_INDICATOR_TREND_ANALYSIS_REPORT.md), [BPS_REGIONAL_COMPARISON_REPORT.md](docs/archive/historical-reports/BPS_REGIONAL_COMPARISON_REPORT.md), [BPS_CORRELATION_ANALYSIS_REPORT.md](docs/archive/historical-reports/BPS_CORRELATION_ANALYSIS_REPORT.md) | [docs/BPS_FINAL_EDA_REPORT.md](docs/BPS_FINAL_EDA_REPORT.md) | Laporan 2A–2D memuat tabel perhitungan dan diagnostik rinci tiap tahap; 2E adalah sintesis utama |
| **Investigasi Geospasial 3C.1 vs 3C.2** | [BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md](docs/archive/historical-reports/BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md), [BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md](docs/archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md) *(status `BLOCKED`)* | [BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md](docs/archive/waves/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md) *(status `LOLOS`)* | Menyimpan jejak audit mengapa sumber beralih dari BIG yang terblokir ke BPS Wilkerstat 2025 Periode 1 |

---

## 5. File yang Tidak Dipindahkan (Dipertahankan di Lokasi Awal untuk Review & Keamanan)

Sebanyak **46 berkas Markdown proyek** (plus 11 berkas lisensi pihak ketiga di `.venv/`) **sengaja tidak dipindahkan** dari direktori aslinya karena keterikatan dengan konfigurasi alat, gerbang validasi build, proteksi folder `data/`, tautan relatif antardokumen/gambar, atau registri pemulihan:

| Kelompok / Lokasi | Jumlah | Berkas | Alasan Dipertahankan di Lokasi Awal |
|---|---:|---|---|
| **Instruksi AI Coding Tools (`web/`)** | 1 | [web/AGENTS.md](web/AGENTS.md) | Dibuat dan dikelola otomatis oleh Next.js 16 (`generate-agent-files.js`); wajib tetap di direktori `web/` agar dibaca AI coding tools. |
| **Aset Unduhan Publik & Gate 8 (`web/public/data/`)** | 1 | [web/public/data/sumber-dan-metodologi.md](web/public/data/sumber-dan-metodologi.md) | Digenerasi oleh `web/scripts/prepare-data.mjs`, diverifikasi oleh Gate 8 (`validate-data.mjs`), uji E2E `app.spec.ts`, dan baseline SHA-256 (`1c4d4508...`). |
| **Dokumentasi Visualisasi di `data/`** | 2 | [data/visualizations/geographic/README.md](data/visualizations/geographic/README.md), [data/visualizations/static/README.md](data/visualizations/static/README.md) | Berada di dalam direktori `data/` yang tidak boleh disentuh; `geographic/README.md` masuk baseline SHA-256 (`35a5e5fc...`), sedangkan `static/README.md` memiliki 12 tautan relatif ke aset PNG/SVG sefolder. |
| **Paket Dokumentasi Teknis Web (`web/` & `web/docs/`)** | 34 | [web/README.md](web/README.md), [web/ARCHITECTURE.md](web/ARCHITECTURE.md), [web/DESIGN_FOUNDATION.md](web/DESIGN_FOUNDATION.md), dan 31 berkas di `web/docs/` | Terikat erat dengan paket aplikasi `web/` (`web/README.md` memuat 5 tautan relatif ke `./docs/*.md`, dan terdaftar di `_CLEANUP_REVIEW/PROTECTED_FILES.md`). Dipertahankan agar tidak merusak referensi internal paket web serta telah diindeks penuh di [docs/README.md](docs/README.md). |
| **Paket Audit Visual (`WEBSITE_AUDIT_SCREENSHOTS/`)** | 5 | `AUDIT_SUMMARY.md`, `WEBSITE_INVENTORY.md`, `PAGE_FEATURE_MATRIX.md`, `INTERACTION_AUDIT.md`, `SCREENSHOT_INDEX.md` *(arsip eksternal — folder tidak lagi disertakan di direktori proyek)* | Pada saat penataan awal, paket dipertahankan mandiri karena `SCREENSHOT_INDEX.md` memuat 86 tautan gambar relatif; pada pembaruan Wave 5A tautan aktif dinonaktifkan secara jujur karena folder tersebut sudah tidak ada di repositori. |
| **Paket Review Pembersihan Sebelumnya (`_CLEANUP_REVIEW/`)** | 3 | `CLEANUP_REPORT.md`, `PROTECTED_FILES.md`, `RESTORE_GUIDE.md` *(arsip eksternal — folder tidak lagi disertakan di direktori proyek)* | Pada saat penataan awal, paket dipertahankan bersama panduan pemulihan terdahulu; pada pembaruan Wave 5A tautan aktif dinonaktifkan secara jujur karena folder tersebut sudah tidak ada di repositori. |
| **Lisensi Pustaka Python (`.venv/`)** | *11* | *10 berkas `LICENSE.md` `numpy` + 1 `AUTHORS.md` `python-dateutil`* | *Bagian dari lingkungan virtual Python pihak ketiga; di luar ruang lingkup dokumentasi proyek.* |

---

## 6. Hasil Pemeriksaan Tautan Dokumentasi

### 6.1 Pembaruan Tautan Relatif Akibat Pemindahan
Dari 117 berkas yang dipindahkan, hanya **3 berkas** yang tautan relatifnya bergeser lokasi, sehingga diperbarui secara presisi (**42 tautan relatif diperbarui** tanpa mengubah satu pun angka, tanggal, atau hasil analisis):

- [docs/BPS_FINAL_EDA_REPORT.md](docs/BPS_FINAL_EDA_REPORT.md): **35 tautan diperbarui** (`30` tautan `data/...` → `../data/...` dan `5` tautan laporan pendamping → `archive/waves/...` & `archive/historical-reports/...`; tautan ke `BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` tetap valid sefolder).
- [docs/BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md](docs/BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md): **5 tautan diperbarui** (menuju `archive/historical-reports/...` dan `archive/waves/...`).
- [docs/archive/historical-reports/BPS_EDA_READINESS_REPORT.md](docs/archive/historical-reports/BPS_EDA_READINESS_REPORT.md): **2 tautan diperbarui** (`../../BPS_FINAL_INTEGRATED_VALIDATION_REPORT.md` dan `../waves/BPS_WAVE_1_6_DOCUMENTATION_SYNC_REPORT.md`).
- Berkas dengan tautan sefolder ([docs/BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md](docs/BPS_FINAL_SUBSTANCE_AUDIT_REPORT.md), [docs/archive/waves/BPS_WAVE_3A_VISUALIZATION_SPEC.md](docs/archive/waves/BPS_WAVE_3A_VISUALIZATION_SPEC.md), dan [docs/archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md](docs/archive/historical-reports/BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md)) tetap **100% valid tanpa perubahan byte**.

### 6.2 Hasil Verifikasi Otomatis Pasca-Penataan
Pemindaian menyeluruh atas seluruh berkas Markdown proyek pasca-penataan:

- **Tautan Markdown relatif internal saat penataan awal (166 berkas proyek):** **`466/466` VALID (`0` tautan rusak)**. *(Pembaruan Wave 5A: setelah folder `WEBSITE_AUDIT_SCREENSHOTS/` dan `_CLEANUP_REVIEW/` tidak lagi disertakan di direktori proyek, 8 tautan pada tabel Bagian 5 di atas dinonaktifkan menjadi catatan arsip non-tautan agar seluruh tautan relatif aktif pada laporan ini tetap 100% valid tanpa mengubah angka statistik historis penataan.)*
- **Catatan Transparansi Tautan Historis `file:///C:/Users/LENOVO/...` (52 tautan pra-eksisting):** Audit menemukan `52` tautan URI mesin lama (`file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/...`) yang sudah ada sejak Wave 3C.2–3C.3 pada 4 laporan arsip:
  - [BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md](docs/archive/waves/BPS_WAVE_3C_GEOGRAPHIC_DATA_ACQUISITION_REPORT.md) (`24` tautan; termasuk baseline SHA-256 `7b62adbe...`)
  - [BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md](docs/archive/audits/BPS_WAVE_3C3_INTEGRITY_AUDIT_REPORT.md) (`12` tautan)
  - [BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md](docs/archive/waves/BPS_WAVE_3C3_JOIN_VALIDATION_REPORT.md) (`10` tautan; termasuk baseline SHA-256 `cda6c57b...`)
  - [BPS_WAVE_3C3_VISUAL_QA_REPORT.md](docs/archive/quality-assurance/BPS_WAVE_3C3_VISUAL_QA_REPORT.md) (`6` tautan)
  
  Keempat laporan historis tersebut **sengaja tidak dimodifikasi** agar bukti audit historis dan baseline SHA-256 tetap utuh 100% (*byte-for-byte identical*).

---

## 7. Hasil Typecheck dan Production Build

Dijalankan dari `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web` setelah seluruh penataan selesai:

| Pemeriksaan | Perintah | Hasil Aktual | Status |
|---|---|---|---|
| **TypeScript Strict Check** | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` error | **PASS** |
| **Data Preparation** | `npm.cmd run data:prepare` | `4` modul JSON DAL + `4` aset publik dihasilkan dengan SHA-256 identik 100% | **PASS** |
| **8 Fail-Closed Validation Gates** | `npm.cmd run data:validate` | **`8/8` gates PASS** (`0` fatal issues; 14 sumber otoritatif cocok SHA-256, 225 observasi utuh, 45/45 paritas GeoJSON 2025) | **PASS** |
| **Production Static Build** | `npm.cmd run build` (`Next.js 16.4.6 Turbopack`) | `Compiled successfully in 2.7s`, TypeScript `4.0s`, **`10/10` rute statis** selesai dalam `1610ms`, `0` error/warning | **PASS** |

Rute statis terkompilasi: `/`, `/_not-found`, `/analisis-data`, `/icon.svg`, `/kemiskinan`, `/kesehatan`, `/metodologi`, `/pendidikan`, `/peta-interaktif`.

---

## 8. Konfirmasi Integritas Kode Aplikasi & Dataset

Verifikasi kriptografis (SHA-256 *before vs after*) memastikan **tidak ada satu pun perubahan pada kode aplikasi, konfigurasi, maupun dataset**:

- **Snapshot 224 Berkas Terlindungi (`data/`, `scripts/`, `web/app/`, `web/components/`, `web/config/`, `web/lib/`, `web/public/`, `web/scripts/`, `web/tests/`, `web/types/`, dan seluruh berkas konfigurasi proyek):** **`224/224` COCOK 100% (`0` berubah, `0` hilang)**.
- **43 Historical SHA-256 Baselines (Wave 4G):** **`43/43` COCOK 100%** — seluruh `39/39` berkas dataset mentah/terproses, GeoJSON, visualisasi geografis, aset publik, modul terkompilasi, dan skrip tetap utuh di lokasi aslinya, sementara `4/4` laporan Wave 3A–3C.3 yang terarsip di `docs/archive/waves/` mempertahankan hash SHA-256 **identik byte-per-byte**.
- **Dataset Utama (`data/processed/lampung_insight_dataset.csv`):** `225` observasi utuh, SHA-256 `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`.
- **Penghapusan Permanen:** **`0` berkas**.
