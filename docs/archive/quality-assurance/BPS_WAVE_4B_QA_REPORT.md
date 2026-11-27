# Laporan Penjaminan Mutu (*QA Report*) — Lampung Insight (Wave 4B)

**Dokumen:** `BPS_WAVE_4B_QA_REPORT.md`  
**Fase:** Wave 4B — Fase 12 (Quality Assurance)  
**Tanggal Pengujian:** 26 November 2026  
**Lingkungan Uji:** Windows host · `Node.js v26.13.0` · `npm.cmd 11.20.0` · Google Chrome *Headless* (`Emulation.setDeviceMetricsOverride`)

---

## 1. TypeScript, ESLint, Production Build & Eksklusi `/ui-preview` (17.1 – 17.3)

| Pengujian | Perintah Aktual | Kode Keluar | Hasil Terverifikasi | Status |
|---|---|---:|---|---|
| **TypeScript Strict** | `npm.cmd run typecheck` (`tsc --noEmit`) | `0` | `0` galat tipe pada seluruh 30+ berkas `.ts`/`.tsx` (termasuk `page.dev.tsx`) | **LOLOS** |
| **ESLint Flat Config** | `npm.cmd run lint` (`eslint .`) | `0` | `0` galat dan `0` peringatan (*warnings*) | **LOLOS** |
| **Production Build & Static Export** | `npm.cmd run build` (`next build`) | `0` | Kompilasi `1.703 ms`, TypeScript `2,1 s`, pra-render statis `4/4` (`709 ms`) → `43` berkas di `web/out/` | **LOLOS** |
| **Self-Hosted Font Bundling** | Inspeksi `web/out/_next/static/media/` | `0` | **`11` berkas `.woff2` lokal** (`Plus Jakarta Sans` & `Inter`) terkemas saat build | **LOLOS** |
| **Eksklusi `/ui-preview` dari `web/out/`** | Audit direktori & teks seluruh `43` berkas `web/out/` | `0` | `OUT preview paths: []` dan `OUT preview text refs: []` (`0` kebocoran rute/teks pratinjau) | **LOLOS** |
| **Ketersediaan `/ui-preview` di Dev** | `GET http://127.0.0.1:3099/ui-preview/` (`next dev`) | `0` | **`HTTP 200`** (`106.395 B`), seluruh 15 komponen & fixture netral terender utuh | **LOLOS** |

---

## 2. Responsive QA pada 4 Viewport Nyata (17.4)

Diukur langsung melalui Google Chrome *Headless* (`Emulation.setDeviceMetricsOverride`) pada rute `/` dan `/ui-preview/`:

| Viewport | `scrollWidth / innerWidth` | Overflow | Nav Desktop (7 Item) | Tombol `Menu` Mobile (`W×H`) | `H1` Tunggal | Landmarks (`main`/`footer`) | Status |
|---|---|---|---|---|---:|---|---|
| **Desktop (`1440×900`)** | `1425 / 1440` px | **`False`** | Terlihat | Tersembunyi | `1` | Ada | **LOLOS** |
| **Laptop (`1280×800`)** | `1265 / 1280` px | **`False`** | Terlihat | Tersembunyi | `1` | Ada | **LOLOS** |
| **Tablet (`768×1024`)** | `753 / 768` px | **`False`** | Tersembunyi | Terlihat (`92×44 px`) | `1` | Ada | **LOLOS** |
| **Mobile (`375×812`, mobile mode)** | **`375 / 375` px** | **`False`** | Tersembunyi | Terlihat (**`92×44 px`**) | `1` | Ada | **LOLOS** |

---

## 3. Accessibility & Interaction QA (17.5)

- **Mobile Navigation Drawer (`375×812`):** Klik tombol `Menu` membuka `role="dialog"` menampilkan seluruh **`7` destinasi navigasi**; menekan tombol **`Escape`** menutup laci bersih dan mengembalikan fokus ke tombol `Menu` (`opened: True, navItems: 7, closed: True, focusReturned: True`).
- **Tabs Keyboard & Klik:** Klik `Tab Contoh 2` memperbarui `role="tabpanel"` dengan benar (`tabSwitched: True`); dukungan `ArrowLeft`/`ArrowRight`/`Home`/`End` terimplementasi.
- **Target Sentuh (`≥ 44 × 44 px`):** Tinggi minimum seluruh tombol interaktif di `<main>` pada viewport `375×812` terukur **`minBtnH = 44 px`** (`Menu` = `92×44 px`).
- **Skip Link & Landmark:** `SkipLink` (`Lewati ke konten utama`), `<header>`, `<nav>`, `<main id="konten-utama">`, dan `<footer>` terverifikasi hadir pada HTML terender dan `web/out/index.html`.
- **Kontras Warna & Reduced Motion:** Seluruh teks Kesehatan menggunakan `#8A5A0A` (`5,9:1`) / `#683D05` (`8,8:1`); blok `@media (prefers-reduced-motion: reduce)` aktif di `globals.css`; seluruh status (`Badge`, `Alert`, `KPICard`) memadukan warna + label teks.
- **Catatan Transparan Pengujian Aksesibilitas:** (1) Dalam jendela Chrome *headless* tanpa fokus OS, pemanggilan `tipBtn.focus()` sintetis tidak memicu fokus aktif OS sehingga pengujian *hover/focus* visual interaktif `Tooltip` dan uji pembaca layar (NVDA/VoiceOver) penuh serta audit `@axe-core/playwright` dijadwalkan verifikasi lanjutannya pada Wave 4G. (2) Subagen *Chrome Remote Debugging* sempat terblokir karena profil Chrome pengguna tidak menyalakan `DevToolsActivePort`, sehingga verifikasi dijalankan lewat instansi Google Chrome *headless* terisolasi.

---

## 4. Visual QA (17.6)

Inspeksi visual langsung terhadap tangkapan layar Chrome (`1440×900`, `1280×800`, `768×1024`, dan `375×812`) mengonfirmasi:
- Palet warna tepat sesuai Wave 3A (`#102B46`, `#2875B8`, `#16865A`, `#D99A35` grafis, `#8A5A0A` teks, `#F4F7FA`, `#263746`).
- Tipografi `Plus Jakarta Sans` + `Inter` tampil tajam dengan hierarki visual editorial yang lapang, bilah aksen kiri `4px`, batas tipis `#D7E0E8`, nol *visual clutter*, nol elemen tumpang tindih, dan nol tanda kesalahan *hydration* Next.js.

---

## 5. Dependency QA (`npm.cmd audit` — 17.7)

- **Perintah:** `npm.cmd audit` pada `web/` (`368` paket diaudit, `0` dependensi baru ditambahkan di Wave 4B).
- **Jumlah Kerentanan:** **`0 vulnerabilities`** (`Critical: 0`, `High: 0`, `Moderate: 0`, `Low: 0`).
- **Status Paket:** Produksi (`next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`) dan pengembangan (`tailwindcss@4.3.5`, `typescript@5.9.3`, `eslint@9.39.5`, `eslint-config-next@16.4.6`) seluruhnya bebas kerentanan tercatat.
