# Arsitektur URL, Filter, dan Manajemen State — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_URL_AND_STATE_ARCHITECTURE.md`  
**Fase:** Wave 3D.3 — Fase 10 (URL, Filter, and State Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_INFORMATION_ARCHITECTURE.md`, `BPS_WAVE_3D2_INTERACTIVE_MAP_DESIGN.md`, `BPS_WAVE_3D3_TECHNICAL_ARCHITECTURE_FINAL.md`

---

## 1. Filosofi State Sederhana (*Zero Heavy Global Store*)

Karena **Lampung Insight** bersifat *read-only static-first* tanpa sesi pengguna atau mutasi backend, manajemen state dijaga sesederhana mungkin:
- **State yang layak dibagikan (*Shareable Exploration State*):** Disimpan di **URL Query Parameters** dan di-parse melalui satu modul *whitelist* terpusat `web/lib/url/query-params.ts`.
- **State UI sementara (*Ephemeral UI State*):** Seperti status buka/tutup menu mobile, *hover* tooltip, kotak ketik pencarian combobox, atau toggle *"Lihat Tabel Data"* disimpan pada `useState` lokal komponen.
- **Tanpa Redux / Zustand / MobX:** Menghindari kompleksitas *boilerplate* dan tambahan ukuran bundel JS yang tidak diperlukan.
- **Kewajiban Next.js `output: 'export'`:** Setiap komponen klien yang memanggil `useSearchParams()` **wajib** dibungkus `<Suspense fallback={<SectionSkeleton />}>` di dalam halaman *Server Component* agar ekspor statis berhasil tanpa galat build.

---

## 2. Daftar Putih Parameter URL Resmi (*Query Parameter Whitelist*)

| Rute | Parameter Valid | Domain / Nilai Diizinkan | Nilai Default (*Missing*) | Perilaku Nilai Tidak Valid |
|---|---|---|---|---|
| `/kemiskinan`, `/pendidikan`, `/kesehatan` | `tahun` | `2021`, `2022`, `2023`, `2024`, `2025` | `2025` (grafik peringkat) | Jatuh balik ke `2025` + bersihkan URL diam-diam/toast info |
| `/kemiskinan`, `/pendidikan`, `/kesehatan` | `sorot` | 1–5 kode wilayah valid (`1801`–`1813`, `1871`, `1872`), dipisah koma | `[]` (hanya rata-rata & pita min–maks) | Buang kode tak dikenal, deduplikasi, potong maks 5 kode |
| `/peta-interaktif` | `indikator` | `kemiskinan`, `pendidikan`, `kesehatan` | `kemiskinan` | Jatuh balik ke `kemiskinan` + toast info *"Invalid Selection"* |
| `/peta-interaktif` | `wilayah` | 1 kode wilayah valid (`1801`–`1813`, `1871`, `1872`) | `null` (*No Region Selected*) | Jatuh balik ke `null` + toast info *"Parameter wilayah tidak dikenali"* |
| `/peta-interaktif` | `kelas` | `K1`, `K2`, `K3`, `K4`, `K5` | `null` (semua kelas) | Abaikan nilai tak valid |
| `/peta-interaktif` | `tahun` *(TERKUNCI)* | **Hanya `2025`** pada rilis v1 | `2025` | Jika pengguna memasukkan `?tahun=2021..2024` secara manual, **WAJIB DITOLAK** dengan *Info Alert*: *"Data peta geospasial tervalidasi saat ini hanya tersedia untuk tahun 2025"* dan URL dinormalisasi ke `2025` (tidak pernah menyiratkan peta historis tersedia) |
| `/analisis-data` | `bandingkan` | 2–4 kode wilayah valid dipisah koma | Preset `1871,1872,1811,1806` (Bandar Lampung, Metro, Mesuji, Lampung Utara) | Buang kode tak valid; jika tersisa `< 2`, tampilkan *Empty State* panduan atau kembali ke preset |
| `/analisis-data` | `mode` | `pooled`, `annual`, `change` | `pooled` (`n=75`) | Jatuh balik ke `pooled` |
| `/analisis-data` | `tahun` | `2021`–`2025` *(hanya relevan saat `mode=annual`)* | `2025` | Jatuh balik ke `2025` |
| `/analisis-data` | `pasangan` | `kemiskinan-rls`, `kemiskinan-uhh`, `rls-uhh` | `kemiskinan-rls` | Jatuh balik ke `kemiskinan-rls` |
| `/analisis-data` | `iqr` | `0`, `1` (sorot observasi bertanda IQR di *scatter plot*) | `0` | Jatuh balik ke `0` |
| `/metodologi` | Hash `#section` | `#tentang`, `#sumber`, `#definisi`, `#cakupan`, `#pengumpulan`, `#validasi`, `#geospasial`, `#statistik`, `#keterbatasan`, `#atribusi`, `#unduhan` | Puncak halaman | Menggulir normal ke atas halaman |

---

## 3. Perilaku Sinkronisasi URL, Navigasi Browser, Berbagi, dan Reset

1. **Sinkronisasi URL & Riwayat Browser (*Back/Forward*):**
   - Perubahan pemilihan besar yang bermakna sebagai "tampilan berbeda" (mis. ganti indikator di `/peta-interaktif` atau klik memilih wilayah baru) menggunakan `router.push(nextUrl, { scroll: false })` sehingga tombol **Back** dan **Forward** browser memulihkan pilihan sebelumnya secara alami.
   - Perubahan mikro berfrekuensi tinggi (mis. mengetik di kotak pencarian tabel atau menggeser paginasi) **tidak** membanjiri riwayat browser (tetap lokal atau memakai `router.replace(..., { scroll: false })`).
2. **Keadaan Dapat Dibagikan (*Shareable State*):** Setiap tautan yang disalin dari bilah alamat browser (mis. `/peta-interaktif?indikator=pendidikan&wilayah=1872` atau `/analisis-data?bandingkan=1871,1872,1811&mode=pooled&iqr=1`) memulihkan tampilan yang 100% identik di perangkat penerima (jurnalis, dosen, mahasiswa).
3. **Perilaku Reset (*Reset Behavior*):** Tombol *"Reset Pilihan"* / *"Reset Filter"* (serta tombol `Escape` pada Peta Interaktif) mengembalikan state lokal ke *default* dan membersihkan *query string* ke URL kanonik bersih (`/peta-interaktif` atau `/analisis-data`) melalui `router.replace`, diikuti pengumuman `aria-live="polite"`.
4. **Hidrasi Aman (*Zero Hydration Mismatch*):** Karena `output: 'export'` tidak membaca `window.location.search` saat build SSG, komponen membaca default statis pada render awal di dalam `<Suspense>` lalu menyelaraskan parameter URL secara bersih pada klien tanpa memicu *hydration warning* React.
