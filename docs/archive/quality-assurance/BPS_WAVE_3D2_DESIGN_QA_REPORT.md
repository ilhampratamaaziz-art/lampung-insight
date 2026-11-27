# Laporan Penjaminan Mutu Desain (*Design QA Report*) — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_DESIGN_QA_REPORT.md`  
**Fase:** Wave 3D.2 — Fase 17 (Design Quality Assurance)  
**Tanggal Audit:** 26 November 2026  
**Ruang Lingkup:** Audit menyeluruh 4 pilar QA (Visual QA, Data QA, UX QA, Governance QA) atas seluruh `16` dokumen desain Wave 3D.2 serta verifikasi integritas SHA-256 terhadap `110` berkas proyek eksisting.

---

## Ringkasan Hasil Design QA

| Pilar QA | Jumlah Kriteria | Lolos | Gagal / Temuan Pemblokir | Status |
|---|---:|---:|---:|---|
| **1. Visual QA** | `8` | `8` | `0` | **LOLOS** |
| **2. Data QA** | `7` | `7` | `0` | **LOLOS** |
| **3. UX QA** | `7` | `7` | `0` | **LOLOS** |
| **4. Governance QA** | `6` | `6` | `0` | **LOLOS** |
| **Integritas Berkas Eksisting (SHA-256)** | `110` berkas | `110` utuh | `0` berubah / `0` hilang | **LOLOS** |

---

## 1. Visual QA

| No. | Kriteria Pemeriksaan | Bukti Verifikasi pada Dokumen Wave 3D.2 | Hasil |
|---:|---|---|---|
| V-01 | Konsistensi spasi | Skala spasi berbasis `4px` (`4` s.d. `80px`), jarak antarseksi (`48/36/28px`), dan padding kartu (`24/16px`) seragam di seluruh 7 halaman (`DESIGN_SYSTEM_SPECIFICATION`, `WIREFRAME_AND_PROTOTYPE_SPECIFICATION`) | **LOLOS** |
| V-02 | Konsistensi tipografi | `Plus Jakarta Sans` (Display/H1–H3/KPI `tabular-nums`), `Inter` (Body/UI/Tabel/Grafik), dan `Segoe UI` (*fallback*) konsisten di seluruh dokumen | **LOLOS** |
| V-03 | Penggunaan warna tepat | Palet Wave 3A (`#102B46`, `#2875B8`, `#16865A`, `#D99A35`, `#F4F7FA`, `#263746`) dijaga utuh; seluruh teks Kesehatan memakai varian aksesibel `#8A5A0A`/`#683D05` (`≥ 5,9:1`); peta memakai palet *sequential* Wave 3C.3 | **LOLOS** |
| V-04 | Kejelasan hierarki | Tepat `1` `H1` per halaman, hierarki `H1 → H2 → H3`, bilah aksen vertikal `4px` konsisten dengan Wave 3B & 3C.3 | **LOLOS** |
| V-05 | Keseimbangan tata letak | Kontainer editorial `1280px` (6 halaman), `1440px` (`Peta Interaktif` 65/35), lebar baca prosa `740px` (`/metodologi`) | **LOLOS** |
| V-06 | Keterbacaan label | Label 15 kabupaten/kota tidak dipotong (*no ellipsis*), satuan selalu mendampingi judul/sumbu/kolom, font minimum `12px` | **LOLOS** |
| V-07 | Tidak ada komponen tumpang tindih | *Auto-flip* tooltip, `scroll-margin-top: 84px` untuk *sticky header*, tinggi *skeleton* tetap (`CLS ≤ 0,10`), *overflow-x* terisolasi di wadah tabel | **LOLOS** |
| V-08 | Bebas *visual clutter* | Arah terpilih *Konsep A: Editorial Civic Intelligence* menolak *admin dashboard* generik, gradasi mencolok, efek 3D, dan dekorasi statistik | **LOLOS** |

---

## 2. Data QA

| No. | Kriteria Pemeriksaan | Bukti Verifikasi pada Dokumen Wave 3D.2 | Hasil |
|---:|---|---|---|
| D-01 | Ketepatan nama indikator | Persis sesuai BPS: *Persentase Penduduk Miskin* (Seri Maret), *Rata-rata Lama Sekolah (Metode Baru)* (dibedakan dari HLS), *Umur Harapan Hidup Saat Lahir (UHH) — LF SP2020* (dibedakan dari SP2010) | **LOLOS** |
| D-02 | Ketepatan satuan | Kemiskinan: `Persen (%)` & perubahan `poin persentase (pp)`; RLS & UHH: `Tahun`; format angka Indonesia (`id-ID`) mempertahankan 2 desimal asli | **LOLOS** |
| D-03 | Ketepatan tahun referensi | Tabular `2021–2025` (`225` observasi), peta `2025` saja (`45` kombinasi); tidak ada klaim *real-time* atau jadwal rilis fiktif | **LOLOS** |
| D-04 | Ketepatan angka statistik | Seluruh angka terverifikasi langsung dari CSV EDA & PNG Wave 3B/3C.3 (mis. mean 2025 `9,55%`, `8,54`, `74,62`; perubahan `−2,60 pp`, `+0,36`, `+0,90`; gap `9,86`, `3,89`, `1,70`; korelasi `−0,4361`, `+0,6765`, `−0,2223` → sensitivitas `+0,4273`; seluruh rata-rata dilabeli *rata-rata sederhana 15 kabupaten/kota*) | **LOLOS** |
| D-05 | Ketersediaan peta tepat | Peta hanya mengaktifkan `2025`; tahun `2021–2024` ditandai nonaktif / belum tersedia di peta (tercatat sebagai prioritas pasca-v1 Keputusan Gate 1 #6) | **LOLOS** |
| D-06 | Ambang klasifikasi peta eksak | Menggunakan 100% ambang *Fisher–Jenks* 5 kelas aktual Wave 3C.3 (`Kemiskinan 5,92%–15,78% GVF 0,9815`; `RLS 7,30–11,19 GVF 0,9932`; `UHH 74,16–75,86 GVF 0,9753`) tanpa ambang rekaan | **LOLOS** |
| D-07 | Atribusi sumber tepat | `BPS Prov. Lampung (domain 1800, var_id 36/243/241)` dan `BPS Wilkerstat 2025 Periode 1 (sig.bps.go.id/peta-wilkerstat, diakses 26 Nov 2026)` hadir konsisten di setiap komponen data | **LOLOS** |

---

## 3. UX QA

| No. | Kriteria Pemeriksaan | Bukti Verifikasi pada Dokumen Wave 3D.2 | Hasil |
|---:|---|---|---|
| U-01 | Kejelasan navigasi | 7 destinasi disetujui tampil satu baris di Desktop/Laptop, *drawer* aksesibel di Tablet/Mobile, `aria-current="page"`, *Skip Link*, dan *Breadcrumb* | **LOLOS** |
| U-02 | Keterjangkauan (*Discoverability*) | Hero Beranda menyampaikan nilai produk dalam `≤ 5` detik, tombol pintas wilayah kecil (`Kota Metro`, `Kota Bandar Lampung`), dan tautan silang konsisten antarhalaman | **LOLOS** |
| U-03 | Konsistensi interaksi | 8 status interaksi (*Default, Hover, Focus, Active, Disabled, Loading, Error, Success*) dan 6 status grafik didefinisikan seragam | **LOLOS** |
| U-04 | Status galat (*Error States*) | *Error Boundary* terisolasi per modul; jika kanvas peta gagal dimuat, Tabel 15 Wilayah tetap aktif penuh | **LOLOS** |
| U-05 | Status kosong (*Empty States*) | Dirancang untuk pencarian wilayah 0 hasil, perbandingan `< 2` wilayah, dan keadaan awal peta *No Region Selected* | **LOLOS** |
| U-06 | Kegunaan seluler (*Mobile Usability*) | Adaptasi 4 viewport (`1440`, `1280`, `768`, `375px`), `0 px` *horizontal page overflow*, target sentuh `≥ 44 × 44 px`, tidak menyembunyikan data penting | **LOLOS** |
| U-07 | Aksesibilitas keyboard & WCAG 2.2 AA | Navigasi keyboard penuh, *Region Combobox* + *Tabel 15 Wilayah* sebagai alternatif peta, *"Lihat Tabel Data"* pada setiap grafik, non-color cues (`●■◆▲+`, `K1–K5`), `prefers-reduced-motion` | **LOLOS** |

---

## 4. Governance QA (Kepatuhan Penuh *Approval Gate 1*)

| No. | Kriteria Pemeriksaan | Bukti Verifikasi pada Dokumen Wave 3D.2 | Hasil |
|---:|---|---|---|
| G-01 | Identitas platform independen | Menggunakan **Lampung Insight — Independent Regional Data Visualization Platform** dan teks footer persis Keputusan #1 dengan identitas penerbit netral (tidak mengarang organisasi/instansi) | **LOLOS** |
| G-02 | Tidak menyiratkan dukungan BPS | Larangan logo BPS & penafian non-afiliasi eksplisit pada Header, Footer, Beranda, dan `/metodologi` | **LOLOS** |
| G-03 | Penyangkalan batas statistik tepat | Kalimat persis *"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."* tercantum pada seluruh spesifikasi peta | **LOLOS** |
| G-04 | Kebijakan unduhan publik tepat | Unduhan publik v1 hanya menyediakan CSV terproses, GeoJSON 2025 terproses, dan metadata terkurasi; **0** paparan `data/raw/`, API key, atau kredensial (Keputusan #2) | **LOLOS** |
| G-05 | Tanpa pelacakan analitik pengunjung | Tidak ada skrip analitik pengunjung maupun *tracking cookie* pada rilis v1 (Keputusan #5) | **LOLOS** |
| G-06 | Tanpa klaim data/prototipe palsu | Prioritas pasca-v1 (`2021–2024` geospasial & BIG) ditandai sebagai rencana masa depan; dokumentasi *wireframe* secara jujur menyatakan tidak ada prototipe interaktif hidup yang dibuat pada Wave 3D.2 | **LOLOS** |

---

## 5. Kesimpulan QA Desain

Seluruh `28` butir pemeriksaan pada empat pilar QA (Visual, Data, UX, Governance) dan `110` berkas integritas SHA-256 dinyatakan **LOLOS tanpa temuan pemblokir**. Spesifikasi desain Wave 3D.2 siap diserahterimakan untuk tinjauan persetujuan akhir menuju Wave 3D.3.
