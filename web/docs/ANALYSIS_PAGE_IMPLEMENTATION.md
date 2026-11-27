# Implementasi Halaman Analisis Data (`/analisis-data/`) — Lampung Insight (Wave 4D)

**Dokumen:** `web/docs/ANALYSIS_PAGE_IMPLEMENTATION.md`  
**Berkas Rute:** `web/app/analisis-data/page.tsx` (React Server Component)  
**Konfigurasi Temuan Tervalidasi:** `web/config/approved-eda.config.ts` (bersumber verbatim dari `BPS_FINAL_EDA_REPORT.md`)  
**Ekspor Statis:** `web/out/analisis-data/index.html` (`87,155` B)

---

## 1. Seksi Analitik yang Disajikan

1. **Ringkasan Tren Indikator 2021–2025 (Wave 2B):**
   - Dihitung dari DAL dan terverifikasi identik dengan `BPS_FINAL_EDA_REPORT.md`:
     - Rata-rata sederhana Kemiskinan: turun `−2,601333` poin persentase (`12,147333` → `9,546000`).
     - Rata-rata sederhana RLS: naik `+0,360000` tahun (`8,183333` → `8,543333`).
     - Rata-rata sederhana UHH LF SP2020: naik `+0,898666` tahun (`73,718667` → `74,617333`).
   - Disertai peringatan pembedaan rata-rata sederhana 15 kab/kota terhadap angka resmi agregat Provinsi Lampung berbobot penduduk.
2. **Ringkasan Kesenjangan Antarwilayah / Gap (Wave 2C):**
   - Kemiskinan: menyempit `−2,23 pp` (`12,09` → `9,86 pp`).
   - RLS: tidak berubah (`3,89` → `3,89 Tahun`).
   - UHH LF SP2020: melebar `+0,37 Tahun` (`1,33` → `1,70 Tahun`).
3. **Ringkasan Korelasi Antarindikator & Uji Sensitivitas (Wave 2D):**
   - Menyajikan tabel korelasi *pooled* (`n = 75`), rentang tahunan (`n = 15`), dan korelasi perubahan `2021–2025` (`n = 15`):
     - Kemiskinan–UHH: Pearson `−0,436` (`−0,4361`), Spearman `−0,4136`.
     - RLS–UHH: Pearson `+0,677` (`+0,6765`), Spearman `+0,5405`.
     - Kemiskinan–RLS: lemah dan tidak konsisten (`−0,2223` Pearson vs `+0,0309` Spearman).
   - **Tabel Uji Sensitivitas IQR:** Menampilkan secara terbuka bahwa pengecualian sementara 10 observasi RLS bertanda IQR (Bandar Lampung & Metro 2021–2025) mengubah Pearson Kemiskinan–RLS dari **`−0,2223` menjadi `+0,4273`** (dan Spearman dari `+0,0309` menjadi `+0,3800`), sementara dataset utama tetap mempertahankan seluruh 225 observasi.
   - **Peringatan Keterbatasan Kritis:** Korelasi ≠ sebab-akibat, pengukuran berulang pada data *pooled*, ukuran sampel tahunan `n = 15`, serta sifat nominal *p-value*.
4. **Empat Wadah Grafik Wave 4E:** Tren indikator, gap antarwilayah, scatter plot hubungan (tanpa garis regresi), dan dumbbell uji sensitivitas (tanpa memasang Apache ECharts dan tanpa grafik palsu).
5. **Transparansi Metodologi:** Tautan langsung ke `/metodologi/` dan `DataSourceNote`.
