# Spesifikasi Wireframe Low-Fidelity & High-Fidelity (7 Halaman) — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_WIREFRAME_AND_PROTOTYPE_SPECIFICATION.md`  
**Fase:** Wave 3D.2 — Fase 15 (Design Prototype and Wireframe Documentation)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** Seluruh spesifikasi halaman (`HOMEPAGE` s.d. `METHODOLOGY`), `DESIGN_SYSTEM_SPECIFICATION`, `RESPONSIVE_DESIGN_SPECIFICATION`, `ACCESSIBILITY_SPECIFICATION`

---

## 1. Status Artefak dan Pengungkapan Keterbatasan Lingkungan Desain (*Explicit Honesty Statement*)

Sesuai ketentuan Bagian 20 dan Bagian 27 Wave 3D.2, dokumen ini membedakan secara tegas jenis artefak yang dihasilkan:

- **Artefak yang Dihasilkan pada Wave 3D.2:** Dokumentasi spesifikasi *wireframe low-fidelity* (diagram tata letak ASCII terstruktur untuk **Desktop `1440px`**, **Tablet `768px`**, dan **Mobile `375px`**) serta spesifikasi antarmuka *high-fidelity* siap implementasi (hierarki komponen, token warna hex, skala tipografi, spasi presisi, status interaksi, dan alur layar Mermaid) untuk seluruh **7 halaman utama**.
- **Keterbatasan Lingkungan Desain (*Explicit Limitation*):** Lingkungan kerja saat ini **tidak** menghasilkan berkas prototipe interaktif hidup (*clickable Figma/HTML prototype*) maupun gambar *mockup* sintetis AI (karena *mockup* sintetis berisiko mengarang angka statistik yang melanggar QA Data). Seluruh visualisasi rujukan eksisting tetap bersumber pada `6` PNG/SVG Wave 3B dan `3` PNG/SVG Wave 3C.3 yang telah tervalidasi.
- **Kesiapan Implementasi:** Spesifikasi pada dokumen ini dirancang cukup rinci sehingga tim pengembang Wave 4 dapat langsung membangun antarmuka secara konsisten tanpa membutuhkan penjelasan lisan tambahan.

---

## 2. Diagram Alur Layar Antar 7 Halaman (*Screen Transition Flow*)

```mermaid
flowchart TD
    H["1. Beranda (/)"] -->|Kartu Kemiskinan / Nav| P2["2. Kemiskinan (/kemiskinan)"]
    H -->|Kartu Pendidikan / Nav| P3["3. Pendidikan (/pendidikan)"]
    H -->|Kartu Kesehatan / Nav| P4["4. Kesehatan (/kesehatan)"]
    H -->|CTA Peta / Quick Region| P5["5. Peta Interaktif (/peta-interaktif)"]
    H -->|CTA Bandingkan / Tren| P6["6. Analisis Data (/analisis-data)"]
    H -->|Transparansi / Footer| P7["7. Metodologi & Sumber (/metodologi)"]

    P2 -->|Buka Peta Kemiskinan| P5
    P3 -->|Buka Peta Pendidikan| P5
    P4 -->|Buka Peta Kesehatan| P5
    P5 -->|Bandingkan Wilayah Terpilih| P6
    P2 -->|Sumber & Definisi| P7
    P3 -->|Sumber & Definisi| P7
    P4 -->|Catatan LF SP2020| P7
    P5 -->|Disclaimer Wilkerstat & Unduhan| P7
    P6 -->|Metodologi Korelasi & IQR| P7
```

---

## 3. Spesifikasi Wireframe & High-Fidelity per Halaman (Desktop · Tablet · Mobile)

Seluruh 7 halaman berbagi kerangka global (*Global Shell*): `Header (64px, #FFFFFF, border #D7E0E8)` → `DataContextStrip (36px, #EDF2F7)` → `Breadcrumb (kecuali Beranda)` → `<main>` → `Footer (3 kol desktop / 1 kol mobile, border-top 2px #102B46)`.

---

### Halaman 1 — Beranda (`/`)

- **Hierarki Komponen:** `AppShell` → `HeroSection (7/5)` → `IndicatorOverviewGrid (3× KPICard)` → `RegionalOverviewBar (RegionCombobox + 15 RegionChips)` → `HighlightsGrid (3× EditorialCard)` → `PreviewSplit (TrendPreviewCard 55% + MapPreviewCard 45%)` → `TransparencyBand (3× PillarItem)` → `FinalCTABanner (#102B46)`.
- **Hierarki Visual, Spasi, Tipografi & Warna:** Kanvas `#F4F7FA`; jarak antarseksi `48px` (desktop) / `36px` (tablet) / `28px` (mobile); Hero `Display 40px/28px #102B46`, lead `17px #263746`, Primary CTA `#102B46` teks `#FFFFFF`; 3 KPI Card padding `24px`, bilah kiri `4px` (`#2875B8` / `#16865A` / `#D99A35`), angka `36px tabular-nums`, teks Kesehatan `#8A5A0A`.
- **Status Interaksi:** Kartu KPI *hover* (`border #2875B8 + shadow Level 1`); tab pratinjau menyinkronkan grafik tren & peta 2025 (`< 200ms`); *Quick Region* melompat ke `/peta-interaktif?wilayah=<kode>`.

```text
DESKTOP (1440px · 12 Kol · 1280px)        TABLET (768px · 8 Kol)          MOBILE (375px · 4 Kol)
+------------------------------------+    +--------------------------+    +--------------------+
| [Hero 7 kol]       | [Cakupan 5k]  |    | [Hero 100% + 4 Metrik]   |    | [Hero + 2 CTA 100%]|
+------------------------------------+    +--------------------------+    +--------------------+
| [KPI Kem] | [KPI RLS] | [KPI UHH]  |    | [KPI Kem]  | [KPI RLS]   |    | [KPI Kemiskinan]   |
+------------------------------------+    | [KPI Kesehatan (100%)]   |    | [KPI Pendidikan]   |
| [15 Kab/Kota: Combobox + Chips]    |    +--------------------------+    | [KPI Kesehatan]    |
+------------------------------------+    | [15 Kab/Kota Combobox]   |    +--------------------+
| [Sorotan 1] | [Sorot 2] | [Sorot 3]|    +--------------------------+    | [Combobox + Lipat] |
+------------------------------------+    | [Sorotan 1 / 2 / 3]      |    +--------------------+
| [Tren 21-25 (55%)] | [Peta 25(45%)]|    +--------------------------+    | [Sorotan 1..3]     |
+------------------------------------+    | [Pratinjau Tren (100%)]  |    | [Tren 240px]       |
| [Transparansi 3 Pilar + Metodologi]|    | [Pratinjau Peta (100%)]  |    | [Peta 260px]       |
+------------------------------------+    +--------------------------+    | [Transparansi]     |
| [Final CTA Navy #102B46]           |    | [Transparansi + FinalCTA]|    | [Final CTA 100%]   |
+------------------------------------+    +--------------------------+    +--------------------+
```

---

### Halaman 2 — Kemiskinan (`/kemiskinan`), Halaman 3 — Pendidikan (`/pendidikan`), & Halaman 4 — Kesehatan (`/kesehatan`)

Ketiga halaman indikator berbagi arsitektur modular simetris yang konsisten dengan penyesuaian tema warna, catatan metodologi khusus, dan jenis grafik peringkat (Batang Horizontal mulai `0` untuk Kemiskinan & Pendidikan; **Cleveland Dot Plot** untuk Kesehatan).

- **Hierarki Komponen:** `AppShell` → `PageHeader (4px accent + H1 + Badges)` → `DefinitionCallout` → *(Khusus Kesehatan: `LFSP2020AlertBox`)* → `SummaryKPIGrid (4× KPICard)` → `TrendChartCard (Multi-Select Wilayah + ECharts Line + TableToggle)` → `RankingChartCard (YearSelector 2021–2025 + ECharts Bar/Dot + TableToggle)` → `ChangeComparisonCard (ECharts Lollipop 2021–2025)` → `EmbeddedMapSection (Leaflet 65% + ClassSummary 35% + WilkerstatDisclaimer)` → `RegionalDataTable (15 baris + Search + Sort)` → *(Khusus Pendidikan: `InterpretationNotesCard`)* → `SourceMethodCard` → `DownloadPanel (CSV + GeoJSON 2025 + Metadata)`.
- **Penerapan Warna per Halaman:**
  - **Kemiskinan:** Aksen `#2875B8`, teks aksen `#1E5D94`, peta `#E3EFF8 → #0F385E`, seri **Maret**.
  - **Pendidikan:** Aksen `#16865A`, teks aksen `#0F6B47`, peta `#E2F3EC → #0A472F`, **RLS Metode Baru ≠ HLS**.
  - **Kesehatan:** Bilah/grafis `#D99A35`, teks aksen **`#8A5A0A`/`#683D05`** (WCAG AA), peta `#FBF0D9 → #683D05`, **LF SP2020 ≠ SP2010**.
- **Spasi, Tipografi & Interaksi:** `H1 32px/24px`, `H2 24px/20px`, kartu padding `24px/16px`, jarak seksi `48px/28px`. Filter tahun mengubah grafik peringkat instan; *multi-select* tren menyorot 1–5 wilayah; tombol unduh men-trigger file terproses dengan umpan balik `aria-live`.

```text
DESKTOP (1440px · 1280px)                 TABLET (768px)                  MOBILE (375px)
+------------------------------------+    +--------------------------+    +--------------------+
| Breadcrumb + H1 (4px Accent)       |    | H1 + Context Badges      |    | H1 + Badges        |
| [Definisi + Catatan Seri/LF SP2020]|    | [Definisi / LF SP2020]   |    | [Definisi/Catatan] |
| [KPI 1] [KPI 2] [KPI 3] [KPI 4]    |    | [KPI 1]    | [KPI 2]     |    | [KPI 1..4 Stack]   |
+------------------------------------+    | [KPI 3]    | [KPI 4]     |    +--------------------+
| [Tren 2021-2025 (340px) + Filter]  |    +--------------------------+    | [Tren 260px]       |
| [Peringkat 15 Wil (520px) + Tahun] |    | [Tren 300px]             |    | [Peringkat 520px]  |
| [Perubahan 2021-2025 Lollipop]     |    | [Peringkat 520px]        |    | [Perubahan 480px]  |
+------------------------------------+    | [Perubahan 480px]        |    +--------------------+
| [Peta 2025 (65%)] | [Kelas (35%)]  |    | [Peta 2025 (340px)]      |    | [Peta 300px]       |
+------------------------------------+    | [Ringkasan Kelas (100%)] |    | [Kelas + Tabel]    |
| [Tabel 15 Wilayah (2021-2025)]     |    +--------------------------+    | [Tabel Scroll-X]   |
| [Sumber] + [Unduh: CSV|GeoJSON|Met]|    | [Tabel Scroll-X + Unduh] |    | [Unduh 3 Tombol]   |
+------------------------------------+    +--------------------------+    +--------------------+
```

---

### Halaman 5 — Peta Interaktif (`/peta-interaktif`)

- **Hierarki Komponen:** `AppShell (max-width 1440px)` → `MapHeader` → `MapControlBar (IndicatorSegmented + YearSelector[2025 aktif / 21-24 disabled] + RegionCombobox + SmallRegionPills + ResetBtn)` → `MapWorkspace (65% MapCanvasCard[FisherJenksLegend + LeafletCanvas + ZoomControls + ScaleBar] | 35% SidePanelCard[Tab: RegionDetailPanel / CompanionTable15])` → `WilkerstatDisclaimerBar` → `MapDownloadBar (GeoJSON 2025 + Joined CSV + Metadata)`.
- **Penerapan Warna, Tipografi & Spasi:** Latar perairan `#EAF2F8`, batas poligon `#FFFFFF` (`1,2px`), batas *hover* `#102B46` (`2,2px`), batas *selected* `#102B46` (`3px`); legenda 5 pil eksak Wave 3C.3 (`K1–K5`); tinggi kanvas `560px` desktop, `440px` tablet, `320px` mobile; panel kanan berbatas `1px solid #D7E0E8` padding `20px`.
- **Status Interaksi:** 5 status lengkap (*Loading*, *No Region Selected*, *Data Unavailable* untuk 2021–2024, *Invalid Selection*, *Geometry Loading Error* dengan *fallback* Tabel 15 Wilayah).

```text
DESKTOP (1440px · Split 65/35)            TABLET (768px)                  MOBILE (375px)
+------------------------------------+    +--------------------------+    +--------------------+
| H1 + [Indikator] [2025*] [CariWil] |    | H1 + Kontrol 2 Baris     |    | H1 + Indikator 100%|
+------------------------------------+    +--------------------------+    | [Combobox] [Metro] |
| [Legenda K1 K2 K3 K4 K5] | [Tabs:] |    | [Legenda K1..K5]         |    +--------------------+
|                          | Detail/ |    | [Kanvas Peta 440px]      |    | [Legenda 2 Baris]  |
|  [Kanvas Peta 560px]     | Tabel15 |    +--------------------------+    | [Kanvas Peta 320px]|
|  (Tanpa Basemap · Wilker)| [Profil |    | [Tab: Detail | Tabel 15] |    +--------------------+
|  [+] [-] [Reset]  0-50km | 3 Ind.] |    | [Panel Detail / Tabel]   |    | [Detail Wilayah]   |
+------------------------------------+    +--------------------------+    | [Tabel 15 Wilayah] |
| [Disclaimer Wilkerstat + Unduhan]  |    | [Disclaimer + Unduhan]   |    | [Disclaimer+Unduh] |
+------------------------------------+    +--------------------------+    +--------------------+
```

---

### Halaman 6 — Analisis Data (`/analisis-data`)

- **Hierarki Komponen:** `AppShell (1280px)` → `AnalysisHeader + AnchorPills` → `ComparisonModule (MultiRegionSelector 2-4 + SideBySideTable + 3× SmallMultipleTrend)` → `NonCausalityWarningBanner` → `CorrelationModule (ModeTabs[Pooled/Tahunan/Perubahan] + CorrelationMatrixCards + SensitivityDumbbellChart)` → `ScatterModule (PairSelector + IQRHighlightToggle + EChartsScatter[NoRegressionLine] + SensitivityNote)` → `HistoricalChangeAndGapModule (Tab Lollipop / Tab Gap 2021–2025)` → `LimitationsCard` → `FullDataTable225 (Filter + Pagination 15/30/45/225)` → `DownloadPanel`.
- **Penerapan Warna & Tipografi:** Banner peringatan `#FDF6E7`/`#7A4E08`; simbol *scatter* 5 tahun (`●■◆▲+`) + ring IQR `#8A5A0A`; *dumbbell* Navy `#102B46` vs Amber `#D99A35`/`#683D05`; nol skor komposit.

```text
DESKTOP (1440px · 1280px)                 TABLET (768px)                  MOBILE (375px)
+------------------------------------+    +--------------------------+    +--------------------+
| H1 + [Anchor Pills: 6 Seksi]       |    | H1 + Anchor Pills        |    | H1 + Pills Scroll-X|
+------------------------------------+    +--------------------------+    +--------------------+
| [Pilih 2-4 Wilayah + Matriks]      |    | [Pilih Wilayah + Tabel-X]|    | [Chip + Tabel-X]   |
| [Tren Kem] | [Tren RLS] | [Tren UHH]|   | [Tren Kem] | [Tren RLS]  |    | [Tren Kem / RLS /  |
+------------------------------------+    | [Tren UHH (100%)]        |    |  UHH Bertumpuk]    |
| [!] BANNER NON-KAUSALITAS WAJIB    |    +--------------------------+    +--------------------+
| [Matriks Korelasi] | [Dumbbell IQR]|    | [!] BANNER NON-KAUSAL    |    | [!] BANNER WAJIB   |
| [Scatter (65%)]    | [Catatan(35%)]|    | [Matriks] + [Dumbbell]   |    | [Matriks + Dumbb.] |
+------------------------------------+    | [Scatter + Catatan]      |    | [Scatter 280px]    |
| [Perubahan & Rentang 2021-2025]    |    +--------------------------+    | [Perubahan & Gap]  |
| [Keterbatasan] + [Tabel 225 + Und] |    | [Keterbatasan+Tabel+Und] |    | [Tabel + Unduhan]  |
+------------------------------------+    +--------------------------+    +--------------------+
```

---

### Halaman 7 — Metodologi & Sumber Data (`/metodologi`)

- **Hierarki Komponen:** `AppShell (1280px)` → `MethodologyHeader + FreshnessBanner (Non-Real-Time)` → `MethodologyFlowCard (6 Langkah Sumber→Publik)` → `DocSplitLayout (25% StickyTOC | 75% ProseColumn[11 Seksi #tentang s.d. #unduhan + CrosswalkTable15 + CopyableCitationBlock + PublicDownloadTable])`.
- **Tipografi & Warna:** Lebar kolom baca maks `740px` (`~70ch`), `Body 15px` `line-height 1,6`, kode BPS & SHA-256 dalam `font.mono`, blok sitasi latar `#EDF2F7` dengan tombol *"Salin Sitasi"* (`Success #E8F6F0/#0F5E3F`).

```text
DESKTOP (1440px · 25/75 Split)            TABLET (768px)                  MOBILE (375px)
+------------------------------------+    +--------------------------+    +--------------------+
| H1 + [Status Data Statis 2021-2025]|    | H1 + Status Statis       |    | H1 + Status Statis |
| [Diagram Alur 6 Tahap Metodologi]  |    | [Alur 6 Tahap (2 baris)] |    | [Alur Vertikal]    |
+----------+-------------------------+    +--------------------------+    +--------------------+
| Sticky   | 1. Tentang Independen   |    | [Akordeon Daftar Isi v]  |    | [Akordeon TOC v]   |
| TOC 25%  | 2. Sumber Resmi BPS     |    +--------------------------+    +--------------------+
| (11 Item)| 3-8. Definisi s.d. Stat |    | Seksi 1 s.d. 11          |    | Seksi 1 s.d. 11    |
|          | 9. Keterbatasan & Update|    | (Tabel Scroll-X +        |    | (Tabel Scroll-X +  |
|          | 10. Sitasi [Salin]      |    |  Blok Sitasi + Unduhan)  |    |  Sitasi + Unduhan) |
|          | 11. Unduhan Publik (v1) |    |                          |    |                    |
+----------+-------------------------+    +--------------------------+    +--------------------+
```
