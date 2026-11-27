# Grafik Tren Indikator (2021–2025) — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/INDICATOR_TREND_CHARTS.md`  
**Komponen:** `web/components/charts/LineChart.tsx` (`IndicatorTrendChart`)  
**Transformer Data:** `buildIndicatorTrendData()` di `web/lib/charts/chart-data.ts`  
**Halaman Pengguna:** `/kemiskinan/`, `/pendidikan/`, `/kesehatan/`

---

## 1. Spesifikasi Seri & Interaksi

Setiap grafik tren menampilkan deret waktu lima tahun (`2021–2025`) yang seluruh nilainya dihitung langsung dari Wave 4C DAL dan cocok eksak hingga 6 desimal terhadap `BPS_FINAL_EDA_REPORT.md` (Wave 2B):

- **Rata-rata 15 Kab/Kota:** Garis putus-putus navy (`#102B46`), simbol lingkaran.
- **Tertinggi & Terendah Wilayah:** Garis titik lembut (`#94A6B8`) dengan simbol segitiga (maksimum) dan persegi (minimum) untuk menunjukkan sebaran rentang antarwilayah tiap tahun.
- **Overlay Kabupaten/Kota Terpilih (Interaktif):** Pengguna dapat memilih salah satu dari 15 kabupaten/kota melalui `<select>` aksesibel untuk membandingkan lintasan wilayah tersebut (garis utuh warna aksen + simbol belah ketupat) bersama tombol **Reset Pilihan**.
- **Tanpa Ekstrapolasi:** Tidak ada peramalan (*forecasting*) atau proyeksi di luar 2021–2025.

---

## 2. Kepatuhan Pengamanan Metodologi

| Halaman | Rata-rata 2021 → 2025 (DAL = Wave 2B) | Pengungkapan Wajib |
|---|---|---|
| `/kemiskinan/` | `12,15%` (`12,147333`) → `9,55%` (`9,546000`), `−2,601333 pp` | Seri Maret (`var_id=36`), sumbu Y mulai `0%`, catatan rata-rata aritmetika 15 kab/kota (bukan agregat provinsi) |
| `/pendidikan/` | `8,18` (`8,183333`) → `8,54` (`8,543333`) Tahun, `+0,360000 Tahun` | Metode Baru (`var_id=243`), catatan skala Y mulai `6,0 Tahun`, catatan rata-rata 15 kab/kota |
| `/kesehatan/` | `73,72` (`73,718667`) → `74,62` (`74,617333`) Tahun, `+0,898666 Tahun` | LF SP2020 (`var_id=241`), catatan skala Y mulai `73,0 Tahun`, catatan rata-rata 15 kab/kota |
