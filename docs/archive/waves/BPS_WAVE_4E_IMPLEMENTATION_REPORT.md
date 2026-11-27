# Laporan Implementasi Wave 4E — Lampung Insight

**Dokumen:** `BPS_WAVE_4E_IMPLEMENTATION_REPORT.md`  
**Proyek:** Lampung Insight (*Independent Regional Data Visualization Platform*)  
**Fase:** Wave 4E — Statistical Data Visualization, Apache ECharts 6.1.0 Implementation & Finalization Audit  
**Lokasi Proyek Aktual:** `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight` (frontend Next.js di `web/`)  
**Tanggal Pembaruan & Verifikasi:** 26 November 2026  
**Dependensi Visualisasi:** `echarts@6.1.0` (`--save-exact`, `0` vulnerabilitas, `0` Leaflet, `0` backend/DB/auth)  
**Status Git:** Direktori bukan repositori Git (`.git` tidak ditemukan di seluruh level direktori; tidak dilakukan `git init`)  
**Catatan Identitas & Referensi:** Tidak ditemukan berkas, skrip, atau referensi bernama `task-907` maupun `PRICEWISE` di dalam direktori proyek; proyek aktual adalah **Lampung Insight** (Next.js `16.4.6` App Router dengan `output: "export"`, bukan Vite).

---

## 1. Ringkasan Implementasi

Wave 4E mengintegrasikan **14 visualisasi statistik interaktif berbasis Apache ECharts 6.1.0** (*tree-shaken* melalui `echarts/core`) secara modular pada halaman indikator (`/kemiskinan/`, `/pendidikan/`, `/kesehatan/`) dan halaman analisis (`/analisis-data/`), serta dokumentasi mesin visualisasi pada `/metodologi/`. Seluruh 7 halaman publik tetap dipertahankan sebagai **React Server Components**, seluruh angka data berasal secara deterministik dari **Wave 4C Data Access Layer (`@/lib/data`)** dan keluaran tervalidasi **Wave 2A–2E**, serta kompatibel 100% dengan static export (`web/out/`).

Pada tahap finalisasi dan verifikasi ulang di lingkungan `ADVAN`, audit kode dan uji Browser QA mendalam menangkap dan memperbaiki **1 bug fungsional tooltip** pada `SensitivityDumbbellChart` serta **3 kendala keterbacaan/tumpang tindih visual responsif** pada `BarChart.tsx`, `DumbbellChart.tsx`, dan `ScatterChart.tsx` — seluruhnya terbatas ketat pada direktori `web/components/charts/` (scope Wave 4E), tanpa mengubah dataset maupun artefak terlindungi Wave 4C.

---

## 2. Daftar Lengkap Berkas Implementasi Wave 4E

### 2.1 Pustaka Konfigurasi & Transformasi Data Grafik (`web/lib/charts/`) — *4 Berkas*
- `web/lib/charts/echarts-core.ts` — Registrasi selektif `echarts/core` (`LineChart`, `BarChart`, `ScatterChart`, `GridComponent`, `TooltipComponent`, `LegendComponent`, `MarkLineComponent`, `AriaComponent`, `CanvasRenderer`) dan tipe ketat `LampungChartOption` (0 `any`).
- `web/lib/charts/chart-theme.ts` — Token warna *Editorial Civic Intelligence*, pemetaan warna & simbol non-warna (`circle`, `rect`, `triangle`, `diamond`), pemformatan angka `id-ID` (koma desimal, tanda minus tipografis `−`), sanitasi HTML tooltip (`escapeTooltipHtml`), dan gaya tooltip bersama (`SHARED_TOOLTIP_STYLE`).
- `web/lib/charts/chart-data.ts` — Transformasi data deterministik *server-safe* langsung dari Wave 4C DAL (`@/lib/data`) untuk tren tahunan (`buildIndicatorTrendData`), perbandingan 15 wilayah (`buildRegionalComparisonData`), gap Wave 2C (`buildRegionalGapData` & `buildAllRegionalGapsData`), 3 diagram pencar 75 titik (`buildCorrelationScatterData`), serta uji sensitivitas IQR Wave 2D (`buildSensitivityComparisonData`).
- `web/lib/charts/index.ts` — *Barrel export*.

### 2.2 Komponen Grafik Reusable (`web/components/charts/`) — *9 Berkas*
- `web/components/charts/ChartHeader.tsx` — Judul, subjudul, lencana satuan/periode/metodologi, serta lencana pengungkapan skala non-nol.
- `web/components/charts/ChartStates.tsx` — Status `ChartLoadingState`, `ChartEmptyState`, dan `ChartErrorState` tanpa data fiktif.
- `web/components/charts/ChartContainer.tsx` — Pembungkus `<figure>` lengkap dengan kontrol interaktif (`min-h-[44px]`), `Ringkasan Pembacaan`, catatan metodologi, alternatif tabel kolapsibel `<details>`, dan `<figcaption>` atribusi BPS.
- `web/components/charts/EChartsRenderer.tsx` — Batas Client Component (`"use client"`) *hydration-safe* dengan inisialisasi tunggal `useEffect`, pembaruan `setOption(..., { notMerge: true })`, `ResizeObserver`, `prefers-reduced-motion`, `chart.dispose()` saat *unmount*, serta hook `useIsCompactChartViewport()` berbasis React 19 `useSyncExternalStore`.
- `web/components/charts/LineChart.tsx` — `IndicatorTrendChart` (tren 2021–2025 + pemilih overlay 15 kabupaten/kota + tombol `Reset Pilihan`).
- `web/components/charts/BarChart.tsx` — `RegionalComparisonChart` (horizontal bar berbasis 0 untuk Kemiskinan & RLS; Cleveland Dot Plot skala kontekstual `73,0–76,2 Tahun` untuk UHH LF SP2020; pemilih tahun `2021–2025`, sorotan wilayah, tombol `Reset`, dan garis referensi rata-rata 15 wilayah).
- `web/components/charts/DumbbellChart.tsx` — `RegionalGapDumbbellChart` (lintasan gap 2021–2025 per indikator & dumbbell 3 indikator pada `/analisis-data/`) serta `SensitivityDumbbellChart` (perbandingan dataset penuh vs pengecualian sementara observasi IQR dengan toggle `Pearson (r)` / `Spearman (ρ)`).
- `web/components/charts/ScatterChart.tsx` — `CorrelationScatterChart` (75 titik wilayah-tahun tanpa garis regresi; 10 titik IQR RLS Bandar Lampung & Metro dibedakan bentuk belah ketupat).
- `web/components/charts/index.ts` — *Barrel export*.

### 2.3 Integrasi Halaman & Konfigurasi (`web/app/`, `web/components/pages/`, `web/package.json`)
- `web/components/pages/IndicatorDetailTemplate.tsx` — Integrasi 3 grafik interaktif (Tren, Perbandingan 15 Wilayah, Gap) untuk `/kemiskinan/`, `/pendidikan/`, dan `/kesehatan/`.
- `web/app/kemiskinan/page.tsx`, `web/app/pendidikan/page.tsx`, `web/app/kesehatan/page.tsx` — Halaman indikator Server Component aktif dengan 3 grafik masing-masing.
- `web/app/analisis-data/page.tsx` — Integrasi 5 grafik interaktif (1 Dumbbell Gap 3 Indikator, 3 Scatter Plot Korelasi 75 titik, 1 Dumbbell Uji Sensitivitas IQR).
- `web/app/metodologi/page.tsx` — Seksi `#mesin-visualisasi` yang mendokumentasikan Apache ECharts 6.1.0, keterlacakan DAL, definisi agregasi, dan batas interpretasi.
- `web/app/page.tsx` (Beranda) dan `web/app/peta-interaktif/page.tsx` (kerangka peta Wave 4F) — Dipertahankan bersih tanpa kanvas ECharts dan tanpa Leaflet sesuai batas ruang lingkup Wave 4E.
- `web/package.json` & `web/package-lock.json` — Dependensi produksi: `echarts@6.1.0`, `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`.

---

## 3. Perbaikan dalam Ruang Lingkup Wave 4E pada Sesi Finalisasi

Keempat berkas berikut diperbaiki setelah audit kode dan uji Browser QA pada `web/out/`:

| Berkas yang Diubah | Masalah yang Ditemukan (Akar Masalah) | Perbaikan yang Diterapkan | Hasil Verifikasi Ulang |
|---|---|---|---|
| `web/components/charts/DumbbellChart.tsx` | 1) **Bug tooltip `SensitivityDumbbellChart` (baris 396–400):** `connectorSeries` (`_link_0..2`) muncul pertama di `params` dengan `dataIndex: 0`, sehingga hover pada ketiga baris selalu menampilkan `RLS – UHH` (`+0,677 → +0,331`) bukan pasangan sebenarnya.<br>2) **Tumpang tindih mobile `375px`:** Legenda `SensitivityDumbbellChart` bertabrakan dengan label `0 (Nol)` dan label sumbu X menempel (`1012`, `+0,3+0,6`).<br>3) Tanda `+` konsisten pada tabel aksesibel `mainPearson` positif. | Menambahkan `tooltip: { show: false }` pada seri konektor/spacer, menyelesaikan indeks baris tooltip lewat `axisValue` / seri scatter non-internal (`!seriesName.startsWith("_")`), mengadaptasi tata letak `grid`/`legend`/`axisLabel` responsif melalui `useIsCompactChartViewport()` (`hideOverlap: true`, `splitNumber`), dan melengkapi tanda `+` pada tabel aksesibel. | Hover ketiga baris `SensitivityDumbbellChart` kini menampilkan pasangan & angka eksak (`Kemiskinan – RLS: −0,222 → +0,427`, `Kemiskinan – UHH: −0,436 → −0,386`, `RLS – UHH: +0,677 → +0,331`); tangkapan layar `375px` bersih tanpa tumpang tindih. |
| `web/components/charts/BarChart.tsx` | 1) Label garis referensi rata-rata (`position: "insideEndTop"`) terputar vertikal dan menimpa 5 batang teratas pada desktop maupun mobile.<br>2) Pada `375px`, margin `left: 146` menyisakan area batang sempit dan label sumbu X saling bertabrakan (`3%6%9%12%15%`). | Memindahkan label garis rata-rata ke horizontal di atas garis (`position: "end"`, `rotate: 0`, `distance: 6`, `grid.top: 42`) dan menerapkan margin serta `splitNumber: 3` + `hideOverlap: true` pada viewport kompak (`≤ 520px`). | Tangkapan layar `1440px` (`kemiskinan`, `kesehatan`) dan `375px` menampilkan label rata-rata bersih di atas garis dan sumbu X `0% 5% 10% 15% 20%` tanpa tabrakan. |
| `web/components/charts/EChartsRenderer.tsx` | Kebutuhan deteksi viewport kompak (`≤ 520px`) yang bebas *hydration mismatch* dan patuh aturan React 19 `react-hooks/set-state-in-effect`. | Menambahkan hook `useIsCompactChartViewport()` berbasis `useSyncExternalStore` (server snapshot `false`, sinkronisasi `matchMedia` di klien). | `0` galat ESLint, `0` peringatan, `0` *hydration error* pada 28/28 render, dan adaptasi otomatis saat resize langsung (`1440 → 768 → 375 → 1440`). |
| `web/components/charts/ScatterChart.tsx` | Pencegahan tabrakan label tick sumbu X/Y pada viewport sempit. | Menambahkan `hideOverlap: true` pada `xAxis.axisLabel` dan `yAxis.axisLabel`. | `0` tabrakan label, `0` galat build/QA. |

---

## 4. Ringkasan Bukti Eksekusi Pasca-Perbaikan

Seluruh perintah dijalankan di `C:\Users\ADVAN\Downloads\UIN2\UIN2\lampung-insight\web`:

| Perintah Eksekusi | Exit Code | Hasil Aktual |
|---|---:|---|
| `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | `0` galat |
| `npm.cmd run lint` (`eslint .`) | `0` | `0` galat, `0` peringatan |
| `npm.cmd run test:data` | `0` | **21/21 PASS** (`5` suite, `0` gagal, `2328.21 ms`) |
| `npm.cmd run data:validate` | `0` | **8/8 PASS** (`0` temuan fatal) |
| `npm.cmd run build` | `0` | **PASS** (`33,081 ms`; `web/out/`: `83` berkas, `5,546,970` B / `5.29 MiB`) |
| `npm.cmd audit` | `0` | `found 0 vulnerabilities` |
| Browser QA 28 Render (Chrome Headless CDP atas `web/out/`) | `0` | **28/28 PASS** (`0` galat konsol/hidrasi/jaringan, `0px` overflow) |

---

## 5. Kesimpulan & Batas Ruang Lingkup

Implementasi Wave 4E telah diaudit, diperbaiki dalam ruang lingkup komponen chart, dan terverifikasi penuh. Seluruh **43/43 berkas ber-baseline SHA-256 historis** (termasuk dataset utama `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` dan 8 artefak Wave 4C) serta **176/176 berkas terlindungi** tetap `100%` tidak berubah. Wave 4F (Leaflet & peta koroplet interaktif) dan deployment **tidak dimulai**.
