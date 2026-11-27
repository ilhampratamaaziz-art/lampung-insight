# Aksesibilitas Visualisasi Data — Lampung Insight (Wave 4E)

**Dokumen:** `web/docs/CHART_ACCESSIBILITY.md`  
**Target Kepatuhan:** WCAG 2.2 AA

---

## 1. Prinsip Aksesibilitas Multi-Lapisan

Grafik kanvas tidak pernah menjadi satu-satunya cara mengakses informasi statistik. Setiap satu dari **14 grafik ECharts** pada Lampung Insight menerapkan lapisan aksesibilitas berikut:

1. **Dukungan ARIA ECharts (`AriaComponent`):** `aria: { enabled: true, label: { description: ariaLabel } }` diaktifkan pada setiap kanvas, disertai atribut `role="img"` dan `aria-label` deskriptif berbahasa Indonesia.
2. **Ringkasan Teks Terlihat (`Ringkasan Pembacaan`):** Setiap `ChartContainer` menyajikan kalimat ringkasan temuan angka utama di bawah grafik sehingga pengguna pembaca layar maupun pengguna seluler langsung menangkap inti data.
3. **Alternatif Tabel Data Kolapsibel (`<details>`):** Seluruh `14/14` grafik menyertakan elemen `<details><summary>` (`min-h-[44px]`, dapat dioperasikan keyboard `Enter`/`Space`) berisi tabel HTML semantik (`<th scope="col">`, `<th scope="row">`), melengkapi tabel lengkap 15×5 pada halaman indikator.
4. **Independen dari Warna:** Perbedaan seri selalu didukung oleh variasi bentuk simbol (`circle`, `triangle`, `rect`, `diamond`), gaya garis (`solid`, `dashed`, `dotted`), legenda teks Bahasa Indonesia, dan label langsung.
5. **Kontras Warna Teruji:** Teks aksen amber pada grafik UHH memakai `#8A5A0A` (`5,9:1`) dan garis batas titik `#683D05` (`8,8:1`), bukan `#D99A35` langsung untuk teks.
6. **Kontrol Aksesibel Keyboard & Sentuh:** Seluruh `<select>`, tombol `Reset`, dan tombol toggle `Pearson/Spearman` (`aria-pressed`) memiliki tinggi minimal `44px`, label `<label htmlFor>` eksplisit, dan indikator fokus `:focus-visible`.
7. **Preferensi Gerak Terkurangi (`prefers-reduced-motion`):** `EChartsRenderer` memeriksa `window.matchMedia("(prefers-reduced-motion: reduce)")` dan menonaktifkan animasi grafik (`animation: false`) saat pengguna mengaktifkan pengurangan gerak.
