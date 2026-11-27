# Spesifikasi Sistem Desain Siap Implementasi — Lampung Insight (Wave 3D.2)

**Dokumen:** `BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`  
**Fase:** Wave 3D.2 — Fase 3 (Design System Specification)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_DESIGN_SYSTEM.md`, `BPS_WAVE_3D2_DESIGN_FOUNDATION_AUDIT.md`, `BPS_WAVE_3D2_VISUAL_DIRECTION.md`  
**Batasan Ruang Lingkup:** Spesifikasi token desain dan perilaku komponen untuk acuan pengembang Wave 4. Tidak ada kode CSS/Tailwind atau komponen React yang dibuat pada fase ini.

---

## 1. Token Warna Siap Implementasi (*Color Design Tokens*)

### 1.1 Warna Merek dan Indikator (Terkunci dari Wave 3A & Varian Aksesibel WCAG 2.2 AA)

| Token CSS (Usulan) | Nilai Hex | Peran Penggunaan | Rasio Kontras di `#FFFFFF` |
|---|---|---|---|
| `--li-navy-900` | `#102B46` | Warna utama merek, heading `H1–H3`, tombol primer, batas poligon terpilih, garis rata-rata referensi | `14,6:1` (AAA) |
| `--li-navy-800` | `#1A3E63` | Status *hover* tombol primer, penekanan tautan gelap | `10,9:1` (AAA) |
| `--li-navy-700` | `#254F7A` | Status *active/pressed* tombol primer | `8,3:1` (AAA) |
| `--li-blue-600` | `#2875B8` | Warna jangkar indikator **Kemiskinan**, garis/batang grafik, indikator fokus & tab aktif | `4,9:1` (AA) |
| `--li-blue-700` | `#1E5D94` | Tautan teks interaktif & teks aksen Kemiskinan di atas latar terang | `6,8:1` (AA) |
| `--li-blue-100` | `#EBF4FB` | Latar lencana lembut Kemiskinan & sorotan baris terpilih | — |
| `--li-green-600` | `#16865A` | Warna jangkar indikator **Pendidikan (RLS)**, garis/batang grafik | `4,6:1` (AA) |
| `--li-green-700` | `#0F6B47` | Teks aksen Pendidikan di atas latar terang/putih | `6,5:1` (AA) |
| `--li-green-100` | `#E8F6F0` | Latar lencana lembut Pendidikan | — |
| `--li-amber-500` | `#D99A35` | Warna jangkar visual indikator **Kesehatan (UHH)** — **khusus elemen grafis/non-teks** | `2,5:1` *(bukan untuk teks!)* |
| `--li-amber-700` | `#8A5A0A` | Teks & label aksen Kesehatan aksesibel di atas putih/terang | `5,9:1` (AA) |
| `--li-amber-800` | `#683D05` | Teks Kesehatan kontras tinggi & kelas `K5` peta UHH | `8,8:1` (AAA) |
| `--li-amber-100` | `#FDF6E7` | Latar lencana lembut Kesehatan & banner peringatan metodologi | — |

### 1.2 Warna Netral, Permukaan, Garis, dan Perairan Peta

| Token CSS | Nilai Hex | Peran |
|---|---|---|
| `--li-bg-canvas` | `#F4F7FA` | Latar utama halaman (*Light Gray* Wave 3A) |
| `--li-bg-surface` | `#FFFFFF` | Kartu, wadah grafik, header, tabel, dialog, drawer |
| `--li-bg-subtle` | `#EDF2F7` | Header tabel, latar tab tidak aktif, blok sitasi/kode, hover baris ringan |
| `--li-bg-map-sea` | `#EAF2F8` | Latar perairan kanvas peta tanpa *basemap* eksternal (Keputusan Gate 1 #4) |
| `--li-text-heading` | `#102B46` | Teks judul & angka KPI |
| `--li-text-primary` | `#263746` | Teks isi utama (*Dark Gray* Wave 3A; kontras `12,1:1` di `#FFFFFF`) |
| `--li-text-secondary` | `#526575` | Subjudul, metadata, label sumbu, teks kaki komponen (`6,0:1` di `#FFFFFF`) |
| `--li-text-inverse` | `#FFFFFF` | Teks di atas tombol primer `#102B46` atau pil kelas peta gelap (`K4–K5`) |
| `--li-border-default` | `#D7E0E8` | Garis tepi kartu, batas tabel, pemisah seksi |
| `--li-border-strong` | `#94A6B8` | Batas input form, dropdown, tombol sekunder |
| `--li-gridline` | `#E6EDF3` | Garis kisi grafik & gratikul peta halus (`#D4E1EC` pada peta) |

### 1.3 Palet *Sequential* 5 Kelas Peta Koroplet (Terkunci dari Wave 3C.3)

| Indikator | `K1` (Terendah) | `K2` | `K3` | `K4` | `K5` (Tertinggi) | Warna Teks Label di Atas Pil |
|---|---|---|---|---|---|---|
| **Kemiskinan** | `#E3EFF8` | `#ABD0EB` | `#5FA2D3` | `#2875B8` | `#0F385E` | `K1–K3`: `#102B46` · `K4–K5`: `#FFFFFF` |
| **Pendidikan (RLS)** | `#E2F3EC` | `#A6DBC5` | `#52B38C` | `#16865A` | `#0A472F` | `K1–K3`: `#102B46` · `K4–K5`: `#FFFFFF` |
| **Kesehatan (UHH)** | `#FBF0D9` | `#F1CF8A` | `#DA9F39` | `#AC6D11` | `#683D05` | `K1–K3`: `#102B46` · `K4–K5`: `#FFFFFF` |

### 1.4 Token Warna Semantik Antarmuka (Non-Grafik)

| Status | Latar (`--bg`) | Batas (`--border`) | Teks/Ikon (`--fg`) |
|---|---|---|---|
| **Info** | `#EBF4FB` | `#9DC4E4` | `#164B78` |
| **Success** | `#E8F6F0` | `#97D3BA` | `#0F5E3F` |
| **Warning** | `#FDF6E7` | `#E8C47A` | `#7A4E08` |
| **Error** | `#FDF0EF` | `#E6A9A4` | `#9B2C24` |

---

## 2. Spesifikasi Tipografi Lengkap

### 2.1 Keluarga Huruf (*Self-Hosted Web Fonts*)
- `--li-font-heading`: `'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif`
- `--li-font-body`: `'Inter', 'Segoe UI', Arial, sans-serif`
- `--li-font-mono`: `ui-monospace, 'Cascadia Mono', Consolas, monospace`

### 2.2 Skala Tipografi Lengkap (Display, H1–H6, Body, Numerik, Tabel, Grafik)

| Peran Tipografi | Font Family | Ukuran Desktop (`≥1024px`) | Ukuran Mobile (`<768px`) | *Line Height* | *Weight* | *Letter Spacing* | Fitur Khusus |
|---|---|---|---|---|---|---|---|
| **Display (Hero Beranda)** | Heading | `40px` (`2.5rem`) | `28px` (`1.75rem`) | `1,18` | `700` | `-0,02em` | — |
| **H1 (Judul Halaman)** | Heading | `32px` (`2rem`) | `24px` (`1.5rem`) | `1,25` | `700` | `-0,015em` | 1 `H1` per halaman |
| **H2 (Judul Seksi)** | Heading | `24px` (`1.5rem`) | `20px` (`1.25rem`) | `1,30` | `700` | `-0,01em` | — |
| **H3 (Judul Kartu/Grafik)** | Heading | `18px` (`1.125rem`) | `17px` (`1.0625rem`) | `1,35` | `600` | `0` | — |
| **H4 (Subjudul Panel)** | Body | `16px` (`1rem`) | `15px` (`0.9375rem`) | `1,40` | `600` | `0` | — |
| **H5 (Judul Kelompok Filter)** | Body | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `1,40` | `600` | `+0,01em` | — |
| **H6 (Overline / Kategori)** | Body | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `1,35` | `700` | `+0,06em` | *Uppercase* |
| **Body Large (Lead Hero)** | Body | `17px` (`1.0625rem`) | `16px` (`1rem`) | `1,60` | `400` | `0` | Maks lebar `68ch` |
| **Body Default** | Body | `15px` (`0.9375rem`) | `15px` (`0.9375rem`) | `1,60` | `400` | `0` | Maks lebar `72ch` |
| **Label UI / Kontrol** | Body | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `1,40` | `500` | `0` | — |
| **Caption / Sumber** | Body | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `1,45` | `400–500` | `0` | Warna `#526575` |
| **Nilai Numerik KPI** | Heading | `36px` (`2.25rem`) | `28px` (`1.75rem`) | `1,10` | `700` | `-0,02em` | `tabular-nums` wajib |
| **Tipografi Tabel** | Body | Header `13px` (`600`), Sel `14px` (`400`) | Header `12px`, Sel `13px` | `1,45` | `400`/`600` | `0` | Kolom angka rata kanan + `tabular-nums` |
| **Label Grafik & Sumbu** | Body | Judul sumbu `12px` (`600`), Tick `12px` (`400`), Anotasi `12px` (`500`) | Tick `11px`, Anotasi `11px` | `1,35` | `400–600` | `0` | `tabular-nums` wajib |

---

## 3. Spasi, Kontainer, Grid, Radius, Garis, Bayangan, dan Breakpoints

- **Skala Spasi (Basis `4px`):** `4px` (`--li-s1`), `8px` (`s2`), `12px` (`s3`), `16px` (`s4`), `20px` (`s5`), `24px` (`s6`), `32px` (`s8`), `40px` (`s10`), `48px` (`s12`), `64px` (`s16`), `80px` (`s20`).
- **Lebar Kontainer:** `1280px` (editorial standar untuk 6 halaman), `1440px` (ruang kerja `Peta Interaktif`), `740px` (lebar kolom teks metodologi).
- **Sistem Grid & Gutter:**
  - Desktop (`≥ 1280px`) & Laptop (`1024–1279px`): `12` kolom, gutter `24px`, padding halaman `32px`.
  - Tablet (`768–1023px`): `8` kolom, gutter `20px`, padding halaman `24px`.
  - Mobile (`< 768px`): `4` kolom, gutter `16px`, padding halaman `16px`.
- **Jarak Antarseksi (*Section Spacing*):** `48px` (desktop/laptop), `36px` (tablet), `28px` (mobile).
- **Padding Kartu (*Card Padding*):** `24px` (desktop/tablet), `16px` (mobile).
- **Border Radius:** `4px` (lencana/pil kelas), `8px` (tombol, input, tooltip, alert), `12px` (kartu, wadah grafik, dialog/drawer), `9999px` (chip filter).
- **Border Styles:** `1px solid #D7E0E8` (default kartu/tabel), `1px solid #94A6B8` (input/kontrol), `4px solid <accent>` (bilah aksen kiri kartu KPI/judul indikator), `1px dashed #94A6B8` (*empty state*).
- **Shadow Levels:**
  - `Level 0`: `none` (kartu konten statis).
  - `Level 1`: `0 1px 2px rgba(16, 43, 70, 0.06)` (header *sticky*, kartu interaktif hover).
  - `Level 2`: `0 8px 24px rgba(16, 43, 70, 0.12)` (dropdown, tooltip, popover).
  - `Level 3`: `0 16px 40px rgba(16, 43, 70, 0.18)` (dialog modal, drawer mobile).
- **Responsive Breakpoints (Konsisten Wave 3D.1):** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1440px`.

---

## 4. Spesifikasi Lengkap 22 Komponen Antarmuka

| No. | Komponen | Spesifikasi Visual & Perilaku Inti |
|---:|---|---|
| 1 | **Header** | Tinggi `64px`, latar `#FFFFFF`, batas bawah `1px solid #D7E0E8`, *sticky top*, `shadow Level 1` saat digulir. |
| 2 | **Navigation** | 7 tautan utama horizontal di desktop (`gap: 4px`, padding tautan `8px 12px`), penanda aktif teks `#102B46` `600` + garis bawah `3px #2875B8` + `aria-current="page"`. |
| 3 | **Mobile Menu** | Tombol `44×44px` membuka *slide-over drawer* dari kanan (`max-width: 320px`, latar `#FFFFFF`, *backdrop* `rgba(16,43,70,0.45)`), fokus terperangkap (*focus trap*), tutup dengan tombol `×` atau `Escape`. |
| 4 | **Footer** | Latar `#FFFFFF` (dipisah batas atas `2px solid #102B46`), 3 kolom di desktop (Identitas Independen & Deskripsi Wajib Gate 1 | Navigasi 7 Halaman | Sumber BPS, Pembaruan & Kontak Netral), menumpuk 1 kolom di mobile. |
| 5 | **Buttons** | 4 varian: **Primary** (`#102B46` teks putih), **Secondary** (putih batas `#102B46` teks `#102B46`), **Outline Subtle** (putih batas `#D7E0E8` teks `#263746`), **Ghost** (transparan teks `#1E5D94`). Tinggi minimal `44px` (mobile) / `40px` (desktop padat), radius `8px`. |
| 6 | **Links** | Warna `#1E5D94`, garis bawah permanen pada teks paragraf (atau saat *hover/focus* di navigasi); tautan eksternal (`bps.go.id`, `sig.bps.go.id`) memakai ikon panah diagonal kecil + `rel="noopener noreferrer"`. |
| 7 | **Cards** | Latar `#FFFFFF`, batas `1px solid #D7E0E8`, radius `12px`, padding `24px` (`16px` mobile). Kartu dapat diklik menambahkan perubahan batas `#2875B8` dan `shadow Level 1`. |
| 8 | **KPI Cards** | Kartu dengan bilah aksen vertikal `4px` di kiri (sesuai indikator), overline nama indikator, angka `36px tabular-nums`, lencana arah perubahan 2021–2025 + satuan, baris catatan eksplisit *"Rata-rata sederhana 15 kab./kota"*, dan kaki sumber/tahun. |
| 9 | **Tables** | Header `#EDF2F7` *sticky*, baris `min-height: 44px`, pemisah `1px solid #D7E0E8`, kolom teks rata kiri, kolom angka/peringkat rata kanan (`tabular-nums`), ikon sortir 3 status (`none`/`asc`/`desc`) + `aria-sort`, wadah gulir horizontal halus di layar sempit. |
| 10 | **Filters** | Panel kontrol terkelompok rapi (`gap: 12px`) di atas grafik/tabel: label terlihat di atas kontrol, chip filter aktif dengan tombol hapus `×`, dan tombol *"Reset Filter"* saat ada filter aktif. |
| 11 | **Dropdowns / Combobox** | Tinggi `44px`, batas `1px solid #94A6B8`, radius `8px`, mendukung pengetikan pencarian (*combobox*) untuk 15 kabupaten/kota, navigasi panah atas/bawah + `Enter`/`Escape`. |
| 12 | **Tabs** | Gaya *segmented* (latar `#EDF2F7`, tab aktif `#FFFFFF` + `shadow Level 1`) atau *underline tabs* (`3px` aksen indikator), menggunakan peran ARIA `tablist`/`tab`/`tabpanel` dengan navigasi panah kiri/kanan. |
| 13 | **Tooltips** | Permukaan `#102B46` teks `#FFFFFF` (untuk tooltip singkat) atau `#FFFFFF` batas `1px solid #102B46` + `shadow Level 2` (untuk tooltip data multi-baris grafik/peta), `max-width: 280px`, `tabular-nums`, tidak memotong tepi layar (*auto-flip*). |
| 14 | **Dialogs (Modal)** | Dipakai bila diperlukan (mis. konfirmasi rincian atribut unduhan atau pratinjau penuh sitasi): `max-width: 560px`, latar `#FFFFFF`, radius `12px`, `shadow Level 3`, *focus trap*, tutup via `Escape` / klik luar. |
| 15 | **Drawers** | Dipakai untuk Mobile Menu dan *bottom/side detail sheet* wilayah pada Peta Interaktif di mobile/tablet (`max-height: 75vh`, *handle bar* visual, tombol tutup jelas `44×44px`). |
| 16 | **Breadcrumbs** | Tampil pada 6 halaman selain Beranda (`Beranda / Kemiskinan`), teks `13px #526575`, item terakhir `#102B46 600` (`aria-current="page"`), pembatas `/` dengan `aria-hidden="true"`. |
| 17 | **Pagination** | Dipakai pada Tabel Eksplorasi 225 Observasi di `/analisis-data` (opsi `15` / `30` / `45` / `Semua 225` baris per halaman; default `15` baris = 1 tahun × 15 wilayah), dilengkapi status *"Menampilkan 1–15 dari 225 observasi"*. |
| 18 | **Download Controls** *(Must Have — Gate 1 #2)* | Kartu/bar unduhan terstruktur menampilkan: nama berkas terproses (`CSV` / `GeoJSON 2025` / `Metadata JSON`), ukuran berkas aktual (mis. `28 KB` / `1,69 MB`), cakupan tahun & satuan, tombol unduh `44px`, serta pengingat ringkas atribusi wajib BPS. Tidak pernah menampilkan tautan berkas `data/raw/`. |
| 19 | **Source Attribution** | Komponen kaki standar di bawah setiap kartu/grafik/peta: teks `12px #526575` berisi sumber BPS (`domain_id=1800`, `var_id`), tahun referensi, satuan, tautan `/metodologi`, dan bila komponen berupa peta wajib menyertakan kalimat penyangkalan batas statistik Wilkerstat. |
| 20 | **Alert Messages** | Kotak info/peringatan berbatas kiri `4px` + latar semantik lembut (`Info`, `Warning`, `Error`, `Success`), ikon `20px`, judul ringkas, dan isi 1–3 kalimat. Digunakan untuk peringatan non-kausalitas, catatan LF SP2020, dan batas peta 2025. |
| 21 | **Loading Skeletons** | Blok abu-abu `#E6EDF3` berbentuk persis seperti konten yang akan dimuat (KPI card, grafik `360px`, peta `520px`, baris tabel) agar `CLS ≤ 0,10`; animasi *shimmer/pulse* dimatikan otomatis pada `prefers-reduced-motion`. |
| 22 | **Empty States** | Wadah berbatas putus-putus `#94A6B8`, ikon netral `32px #526575`, pesan kontekstual Bahasa Indonesia, dan 1 tombol pemulihan (*Reset Filter* / *Pilih Contoh Wilayah*). |

---

## 5. Matriks Status Interaksi (*8 Interaction States*)

Seluruh komponen interaktif (tombol, tautan, tab, dropdown, baris tabel klikable, poligon peta, kontrol unduh) mematuhi perilaku 8 status standar berikut:

| Status | Indikator Visual | Perilaku & Aksesibilitas |
|---|---|---|
| **1. Default** | Warna & batas sesuai spesifikasi dasar komponen | Kursor `pointer` pada elemen klikable; label jelas terbaca |
| **2. Hover** | Penggelapan latar/teks 1 tingkat (`#1A3E63` untuk primer, `#F4F7FA` untuk baris/outline), atau batas poligon peta `#102B46` `2,2px` | Transisi cepat `120ms ease-out`; tidak memicu loncatan tata letak (*no scale bounce*) |
| **3. Focus** | Cincin fokus kontras tinggi `2px solid #2875B8` + `outline-offset: 2px` (`:focus-visible`) | Wajib terlihat jelas pada seluruh navigasi keyboard; tidak pernah `outline: none` tanpa pengganti |
| **4. Active / Selected** | Latar lebih gelap (`#254F7A`) atau aksen `#2875B8` (`aria-pressed="true"` / `aria-selected="true"` / `aria-current="page"`); poligon terpilih berbatas `#102B46` `3px` | Menandai pilihan aktif secara visual + atribut ARIA |
| **5. Disabled** | Opasitas `0,45`, latar `#EDF2F7`, teks `#526575`, kursor `not-allowed` (termasuk opsi tahun `2021–2024` nonaktif pada pemilih tahun peta v1) | Atribut `disabled` atau `aria-disabled="true"` disertai penjelasan alasan nonaktif |
| **6. Loading** | *Skeleton* bertinggi tetap atau spinner kecil `16px` di dalam tombol unduh + teks *"Menyiapkan..."* | Atribut `aria-busy="true"`; menonaktifkan klik ganda saat proses berjalan |
| **7. Error** | Batas `#9B2C24`, latar `#FDF0EF`, teks/ikon galat jelas dalam Bahasa Indonesia | Atribut `role="alert"` + tombol *"Coba Lagi"* atau *fallback* tabel data |
| **8. Success** | Latar `#E8F6F0`, batas `#97D3BA`, teks `#0F5E3F` (mis. *"Sitasi tersalin"* / *"Unduhan dimulai"*) | Diumumkan non-intrusif melalui `aria-live="polite"` selama `3–4` detik |
