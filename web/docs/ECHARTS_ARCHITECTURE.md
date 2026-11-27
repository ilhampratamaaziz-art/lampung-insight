# Arsitektur Apache ECharts — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/ECHARTS_ARCHITECTURE.md`  
**Pustaka Visualisasi:** `echarts@6.1.0` (dipasang eksak via `npm.cmd install --save-exact echarts@6.1.0`, `0` vulnerabilitas)  
**Kompatibilitas Build:** Next.js 16.4.6 App Router · Static Export (`output: "export"`)

---

## 1. Batas Server Component vs Client Component

Seluruh halaman rute (`/`, `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`, `/peta-interaktif/`, `/analisis-data/`, `/metodologi/`) tetap dipertahankan sebagai **React Server Components**. Pemisahan tanggung jawab dibagi secara ketat:

1. **Lapisan Transformasi Data Server-Safe (`web/lib/charts/chart-data.ts`):** Membaca data tervalidasi secara eksklusif dari Wave 4C DAL (`@/lib/data`) saat build statis dan menghasilkan objek props serializable tanpa mengimpor modul browser ECharts.
2. **Registrasi Inti Tree-Shaken (`web/lib/charts/echarts-core.ts`):** Hanya diimpor di sisi klien. Mendaftarkan tepat modul minimum yang digunakan melalui `echarts/core`:
   - Jenis grafik: `LineChart`, `BarChart`, `ScatterChart`
   - Komponen: `GridComponent`, `TooltipComponent`, `LegendComponent`, `MarkLineComponent`, `AriaComponent`
   - Renderer: `CanvasRenderer`
   - Modul tidak terpakai (pie, radar, gauge, geo/map, 3D) **tidak didaftarkan**.
3. **Batas Kanvas Klien (`web/components/charts/EChartsRenderer.tsx`):** Komponen `'use client'` yang menginisialisasi ECharts sekali di dalam `useEffect` pasca-*mount* (bebas *hydration error*), memperbarui opsi secara halus tanpa membongkar ulang instance saat pengguna mengganti filter, mendengarkan perubahan ukuran melalui `ResizeObserver`, menghormati `prefers-reduced-motion`, dan memanggil `observer.disconnect()` serta `chart.dispose()` saat *unmount*.

---

## 2. Daftar Modul Visualisasi (`web/components/charts/` & `web/lib/charts/`)

| Berkas | Jenis | Tanggung Jawab |
|---|---|---|
| `web/lib/charts/echarts-core.ts` | Client core | Registrasi selektif `echarts/core` & tipe ketat `LampungChartOption` (nol `any`) |
| `web/lib/charts/chart-theme.ts` | Shared | Palet Editorial Civic Intelligence, format angka `id-ID`, sanitasi HTML tooltip |
| `web/lib/charts/chart-data.ts` | Server-safe | Transformasi deterministik dari `@/lib/data` untuk 14 grafik aktif |
| `web/components/charts/ChartHeader.tsx` | Shared UI | Judul, subjudul, lencana satuan, periode, metodologi, dan pengungkapan skala |
| `web/components/charts/ChartStates.tsx` | Shared UI | Status `Loading`, `Empty`, dan `Error` tanpa data palsu |
| `web/components/charts/ChartContainer.tsx` | Shared UI | Pembungkus `<figure>` lengkap dengan kontrol, catatan konteks, tabel aksesibel `<details>`, dan atribusi BPS |
| `web/components/charts/EChartsRenderer.tsx` | Client | Kanvas ECharts *hydration-safe* dengan `ResizeObserver` & `dispose()` |
| `web/components/charts/LineChart.tsx` | Client | `IndicatorTrendChart` (tren 2021–2025 + overlay kabupaten/kota) |
| `web/components/charts/BarChart.tsx` | Client | `RegionalComparisonChart` (horizontal bar berbasis 0 & Cleveland Dot Plot UHH + filter tahun/sorotan) |
| `web/components/charts/DumbbellChart.tsx` | Client | `RegionalGapDumbbellChart` & `SensitivityDumbbellChart` |
| `web/components/charts/ScatterChart.tsx` | Client | `CorrelationScatterChart` (75 titik wilayah-tahun tanpa garis regresi) |
