# Implementasi Halaman Beranda (`/`) — Lampung Insight (Wave 4D)

**Dokumen:** `web/docs/HOMEPAGE_IMPLEMENTATION.md`  
**Berkas Rute:** `web/app/page.tsx` (React Server Component)  
**Ekspor Statis:** `web/out/index.html` (`78,770` B)

---

## 1. Struktur Seksi Beranda

Halaman Beranda menggantikan pratinjau teknis Wave 4B menjadi pintu masuk utama publik Lampung Insight dengan lima seksi terstruktur:

1. **Hero Section:** Menampilkan identitas `Lampung Insight`, lencana tahun terbaru dinamis (`YearLabel` dari `getAvailableYears()`), tajuk utama *"Memahami Pembangunan Lampung Melalui Data."*, deskripsi cakupan 15 kabupaten/kota BPS, dua tombol CTA utama (*Jelajahi Data* → `#ringkasan-indikator`, *Lihat Peta Interaktif* → `/peta-interaktif/`), serta tautan *Baca Metodologi* → `/metodologi/`. Status bahwa kanvas peta interaktif dijadwalkan pada Wave 4F dinyatakan secara jujur.
2. **Ringkasan Tiga Indikator Utama (`#ringkasan-indikator`):** Tiga kartu interaktif untuk **Kemiskinan** (`var_id 36`), **Pendidikan / RLS** (`var_id 243`), dan **Kesehatan / UHH LF SP2020** (`var_id 241`). Setiap angka rata-rata sederhana tahun terbaru (`9,55%`, `8,54 Tahun`, `74,62 Tahun` untuk `2025`) serta rentang wilayah terendah–tertinggi dihitung programatis melalui `getObservationsByIndicatorAndYear()` dan `summarizeObservations()` dari `@/lib/data`.
3. **Sorotan Temuan Data (`#sorotan-data`):** Merangkum perubahan rata-rata sederhana dan gap maksimum–minimum `2021–2025` yang dihitung dari DAL dan selaras dengan `BPS_FINAL_EDA_REPORT.md` (`−2,601333 pp`, `+0,360000 tahun`, `+0,898666 tahun`; gap kemiskinan menyempit `−2,23 pp`, RLS tetap `3,89 Tahun`, UHH melebar `+0,37 Tahun`), lengkap dengan catatan bahwa angka merupakan rata-rata sederhana 15 kabupaten/kota (bukan agregat provinsi berbobot penduduk) dan bersifat deskriptif (non-kausal).
4. **Cakupan Geografis 15 Kabupaten/Kota (`#cakupan-wilayah`):** Daftar ringkas 13 kabupaten dan 2 kota Provinsi Lampung dari `getAllRegions()`, diurutkan berdasarkan kode wilayah resmi BPS (`1801`–`1872`), bukan urutan peringkat wilayah.
5. **Transparansi Sumber & Identitas Platform (`#identitas-dan-sumber`):** Memuat deskripsi identitas independen wajib, pemberitahuan non-afiliasi BPS, pernyataan bahwa dataset berupa snapshot statis (bukan *real-time*), serta komponen `DataSourceNote` dengan penyangkalan Wilkerstat.

---

## 2. Kepatuhan Pengecualian Beranda

- Tidak ada angka statistik yang di-*hardcode*.
- Tidak ada indikator pembaruan *real-time*, berita rekaan, prakiraan/forecast, statistik buatan pengguna, maupun peringkat wilayah yang tidak diverifikasi.
