# Grafik Korelasi & Uji Sensitivitas — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/CORRELATION_AND_SENSITIVITY_CHARTS.md`  
**Komponen:** `web/components/charts/ScatterChart.tsx` (`CorrelationScatterChart`) & `web/components/charts/DumbbellChart.tsx` (`SensitivityDumbbellChart`)  
**Halaman Pengguna:** `/analisis-data/`

---

## 1. Tiga Diagram Pencar Korelasi (`CorrelationScatterChart`)

Seluruh 75 titik pada masing-masing diagram pencar merupakan pasangan observasi wilayah-tahun aktual (`15 kabupaten/kota × 5 tahun: 2021–2025`) dari Wave 4C DAL. **Garis regresi tidak ditampilkan secara sengaja** agar tidak menyiratkan model prediktif atau hubungan sebab-akibat.

| Grafik | Jumlah Titik | Pearson (Wave 2D) | Spearman (Wave 2D) | Catatan Khusus |
|---|---:|---:|---:|---|
| **Kemiskinan – UHH** | `75` | `r = −0,436` | `ρ = −0,414` | Asosiasi negatif deskriptif pada level pooled; korelasi perubahan 2021–2025 bernilai `+0,188` |
| **RLS – UHH** | `75` | `r = +0,677` | `ρ = +0,541` | Asosiasi positif pada level pooled; melemah pada sensitivitas IQR (`+0,331`) |
| **Kemiskinan – RLS** | `75` | `r = −0,222` | `ρ = +0,031` | **10 observasi RLS bertanda IQR** (Bandar Lampung & Metro 2021–2025) dibedakan bentuk belah ketupat amber tanpa dihapus dari dataset utama |

Setiap diagram pencar mencantumkan keterangan wajib: *"Korelasi menunjukkan hubungan statistik, bukan hubungan sebab-akibat"* serta tooltip wilayah, tahun, nilai X, dan nilai Y terformat `id-ID`.

---

## 2. Grafik Dumbbell Uji Sensitivitas (`SensitivityDumbbellChart`)

Membandingkan koefisien korelasi **Dataset Utama (Penuh, `n = 75`, lingkaran biru tua)** terhadap **Uji Sensitivitas Sementara tanpa observasi bertanda IQR (belah ketupat amber)** dengan garis referensi nol vertikal dan tombol *toggle* **Pearson (`r`)** / **Spearman (`ρ`)**:

- **Kemiskinan – RLS (`n: 75 → 65`, `−10` IQR):** Pearson berbalik dari **`−0,2223` → `+0,4273`** (disorot dengan batang penghubung warna koral `#B84A39`), Spearman **`+0,0309` → `+0,3800`**.
- **Kemiskinan – UHH (`n: 75 → 73`, `−2` IQR):** Pearson `−0,4361` → `−0,3855`, Spearman `−0,4136` → `−0,3709`.
- **RLS – UHH (`n: 75 → 65`, `−10` IQR):** Pearson `+0,6765` → `+0,3306`, Spearman `+0,5405` → `+0,3418`.

Dataset utama **tidak pernah dimodifikasi**; seluruh 225 observasi tetap dipertahankan utuh.
