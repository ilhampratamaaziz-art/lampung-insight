# Performa & Pengukuran Bundle Visualisasi — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/CHART_PERFORMANCE.md`  
**Tanggal Pengukuran:** 26 November 2026

---

## 1. Strategi Optimasi yang Diterapkan

1. **Tree-Shaking `echarts/core`:** Hanya 3 tipe grafik (`LineChart`, `BarChart`, `ScatterChart`), 5 komponen (`Grid`, `Tooltip`, `Legend`, `MarkLine`, `Aria`), dan 1 renderer (`CanvasRenderer`) yang didaftarkan.
2. **Isolasi Route-Level (Code Splitting):** Beranda (`/`), `/peta-interaktif/`, dan `/metodologi/` tidak mengimpor komponen ECharts, sehingga `0` kanvas ECharts dijalankan pada ketiga rute tersebut.
3. **Memoisasi & Stabilitas Instance:** Seluruh objek `LampungChartOption` dibungkus `useMemo`. `EChartsRenderer` menginisialisasi instance ECharts sekali saat *mount*, memperbarui opsi melalui `setOption(..., { notMerge: true })` tanpa membongkar kanvas saat filter berubah, dan membersihkan `ResizeObserver` + `chart.dispose()` saat *unmount*.
4. **Data Pra-Kompilasi Statis:** Seluruh transformasi DAL (`web/lib/charts/chart-data.ts`) berjalan pada waktu build statis di Server Components tanpa *fetch* API runtime.

---

## 2. Hasil Pengukuran Aktual (Wave 4D vs Wave 4E)

| Metrik Terukur | Baseline Wave 4D | Aktual Wave 4E | Selisih |
|---|---:|---:|---:|
| Total berkas `web/out/` | `83` berkas | `83` berkas | `0` |
| Ukuran total `web/out/` | `4,577,499` B (`4.37 MiB`) | `5,545,787` B (`5.29 MiB`) | `+968,288` B (`+0.92 MiB`) |
| Total seluruh JS chunk (`_next/static/chunks/*.js`, 8 berkas) | — | `1,232,364` B (`1,203.48 KiB`) | Termasuk chunk tree-shaken ECharts `619.02 KiB` (uncompressed; ~180–200 KiB gzip) |
| Durasi `npm.cmd run build` (termasuk 8 gates + Turbopack + TS + SSG) | `8,783 ms` | `24,009 ms` | `+15,226 ms` |
| Waktu muat & render 3–5 kanvas ECharts per halaman (Chrome lokal) | — | `659–681 ms` (termasuk jeda stabilisasi QA 650 ms; inisialisasi efektif `< 40 ms`) | Sangat responsif |
| Vulnerabilitas `npm.cmd audit` | `0` | **`0`** | `0` |
