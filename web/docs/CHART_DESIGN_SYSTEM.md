# Sistem Desain Grafik — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/CHART_DESIGN_SYSTEM.md`  
**Implementasi:** `web/lib/charts/chart-theme.ts`, `web/components/charts/ChartContainer.tsx`, `web/components/charts/ChartHeader.tsx`, `web/components/charts/ChartStates.tsx`

---

## 1. Pemetaan Warna Semantik (Editorial Civic Intelligence)

Seluruh grafik mengacu langsung pada token warna Wave 3A/3D.2/4B:

| Indikator / Peran | Warna Utama | Warna Gelap / Teks Kontras WCAG AA | Bentuk Simbol Pembeda |
|---|---|---|---|
| **Kemiskinan (`kemiskinan`)** | `#2875B8` (Biru Primer) | `#1E5D94` | Lingkaran (`circle`) |
| **Pendidikan / RLS (`rls`)** | `#16865A` (Hijau Primer) | `#0F6B47` | Persegi (`rect`) |
| **Kesehatan / UHH (`uhh`)** | `#D99A35` (Amber) | Batas `#683D05` · Teks `#8A5A0A` | Segitiga (`triangle`) |
| **Rata-rata 15 Kab/Kota** | `#102B46` (Navy) | `#102B46` | Garis putus-putus (`dashed`) + lingkaran |
| **Observasi IQR / Sensitivitas** | `#D99A35` berbatas `#683D05` | `#8A5A0A` / `#B84A39` | Belah ketupat (`diamond`) |

Warna tidak pernah menjadi satu-satunya pembeda: setiap seri dipasangkan dengan pola garis berbeda (*solid*, *dashed*, *dotted*), bentuk simbol berbeda (*circle*, *triangle*, *rect*, *diamond*), legenda Bahasa Indonesia, dan ringkasan teks aksesibel.

---

## 2. Anatomi Wajib `ChartContainer`

Setiap grafik dibungkus dalam elemen `<figure>` yang konsisten memuat:
1. Lencana satuan, periode, dan metodologi/koefisien.
2. Judul deskriptif dan subjudul penjelas.
3. Lencana **Catatan Skala** apabila sumbu tidak dimulai dari nol (mis. UHH `73,0–76,5 Tahun` dan RLS tren `6,0–12,0 Tahun`).
4. Panel kontrol interaktif (`min-h-[44px]`, aksesibel keyboard) bila grafik mendukung filter/toggle.
5. Kanvas ECharts responsif dengan tooltip lokal Indonesia (`id-ID`, koma desimal, tanda minus tipografis `−`).
6. Ringkasan pembacaan teks (`Ringkasan Pembacaan`) dan catatan metodologi kontekstual.
7. Alternatif tabel data kolapsibel (`<details><summary>`) untuk aksesibilitas penuh.
8. `<figcaption>` atribusi sumber resmi BPS.

---

## 3. Aturan Skala & Status Grafik

- Grafik batang horizontal Kemiskinan dan RLS menggunakan **sumbu dasar nol (`min: 0`)**.
- Grafik perbandingan UHH menggunakan **Cleveland Dot Plot** pada skala kontekstual (`73,0–76,2 Tahun`) yang disetujui pada Wave 3D.2 dan diungkapkan secara eksplisit pada tajuk grafik.
- Status `Loading` (`ChartLoadingState`), `Empty` (`ChartEmptyState`), dan `Error` (`ChartErrorState`) tersedia tanpa pernah menampilkan data sampel palsu.
