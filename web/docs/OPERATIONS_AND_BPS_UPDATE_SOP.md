# SOP Pembaruan Data Tahunan BPS (5 Langkah) — Lampung Insight

**Dokumen:** `web/docs/OPERATIONS_AND_BPS_UPDATE_SOP.md`  
**Referensi Arsitektur:** `BPS_WAVE_3D1_DATA_ARCHITECTURE.md`, `BPS_WAVE_3D3_DATA_CONTRACT.md`, `BPS_WAVE_3D3_TECHNICAL_RISK_REGISTER.md` (`TR-14`)  
**Kebijakan Rilis v1:** Situs bersifat statis (*static-first*), **bukan data real-time**, dan hanya diperbarui melalui siklus validasi *offline* terverifikasi.

---

## Prasyarat Mutlak Sebelum Pembaruan

1. **Jangan pernah menaruh `BPS_API_KEY` di `web/`, `public/`, `out/`, maupun variabel `NEXT_PUBLIC_*`.** Simpan hanya pada `.env.local` *offline* (terdaftar di `.gitignore`).
2. **Jangan mencampur metodologi berbeda:** Kemiskinan wajib **Seri Maret** (`var_id=36`), Pendidikan wajib **RLS Metode Baru** (`var_id=243`), dan Kesehatan wajib **UHH LF SP2020** (`var_id=241`).
3. **Jangan mengisi nilai kosong dengan angka `0` atau interpolasi.**

---

## Prosedur Baku 5 Langkah Pembaruan Data BPS (Mis. Tahun 2026+)

### Langkah 1 — Akuisisi & Verifikasi Arsip Mentah (*Offline*)
- Unduh seri terbaru dari BPS Web API (`domain_id=1800`, `var_id=36/243/241`) atau publikasi resmi `lampung.bps.go.id` ke direktori internal `data/raw/{kemiskinan,rls,ahh}/` (berkas ini **tidak pernah** disalin ke `web/public/`).
- Cocokkan nama 15 kabupaten/kota terhadap crosswalk `data/processed/geospatial/region_name_mapping.csv` (kode BPS `1801`–`1813`, `1871`, `1872`; pastikan kode PUM Pringsewu tetap `"18.10"`).

### Langkah 2 — Pembentukan CSV Terproses, EDA & Pembaruan Metadata
- Perbarui 3 CSV validasi individual (`data/processed/{kemiskinan,rls,ahh}_validation.csv`) dan dataset gabungan 6 kolom (`data/processed/lampung_insight_dataset.csv`) tanpa mengubah skema kolom (`kabupaten_kota,tahun,indikator,nilai,satuan,sumber`).
- Jalankan ulang skrip EDA (`data/analysis/*.csv`) untuk memperbarui tren rata-rata sederhana 15 wilayah, gap regional, korelasi pooled/tahunan/perubahan, dan uji sensitivitas IQR (serta selaraskan `web/config/approved-eda.config.ts` bila cakupan tahun bertambah).
- Perbarui `data/metadata.json` dengan versi dataset SemVer baru (mis. `v1.1.0-bps2021_2026-geo2025_1`), tanggal ekstraksi, dan hash SHA-256 sumber baru.
- **Catatan Geospasial:** Jika batas Wilkerstat baru tersedia, ulangi validasi topologi (`0` *self-intersection*, `15` `MultiPolygon`); jika batas baru belum tersedia, tetap kunci peta pada tahun referensi geospasial tervalidasi dengan penafian eksplisit.

### Langkah 3 — Pembaruan Kontrak & Gerbang Validasi Pra-Build (*Fail-Closed*)
- Perbarui konstanta cakupan tahun, jumlah observasi ekspektasi, dan baseline SHA-256 resmi di `web/lib/data/constants.ts`, `web/scripts/prepare-data.mjs`, dan `web/scripts/validate-data.mjs`.
- Jalankan dari `web/`:
  ```powershell
  npm.cmd run data:prepare
  npm.cmd run data:validate
  npm.cmd run test:data
  ```
- **Aturan Berhenti Keras:** Bila 1 gerbang dari 8 gerbang validasi gagal (`exit code 1`), **hentikan proses** dan perbaiki sumber/skema terlebih dahulu — dilarang melewati gerbang validasi.

### Langkah 4 — Verifikasi Kualitas Menyeluruh (`check` + E2E + WCAG + Lighthouse)
- Jalankan seluruh suite pengujian Wave 4G di `web/`:
  ```powershell
  npm.cmd run check
  npm.cmd run test:e2e
  npm.cmd run test:a11y
  npm.cmd run audit:lighthouse
  npm.cmd audit --omit=dev
  ```
- Pastikan `0` error TypeScript/ESLint, `0` pelanggaran `axe-core` *Critical/Serious*, Core Web Vitals lolos, dan `0` berkas `data/raw/` atau path lokal di `web/out/`.

### Langkah 5 — Tinjauan Pratinjau (*Preview*), Publikasi & Prosedur *Rollback*
- Unggah/dorong ke cabang *Preview* Cloudflare Pages, verifikasi HTTP `200`, header keamanan (`CSP`, `HSTS`, `Cache-Control`), dan seluruh 4 tautan unduhan publik sebelum promosi ke produksi.
- **Prosedur *Rollback* Darurat (`< 5` menit):**
  1. Buka dasbor **Cloudflare Pages → Deployments** dan pilih **Rollback to this deployment** pada rilis statis *immutable* stabil sebelumnya.
  2. Sinkronkan repositori dengan `git revert` pada cabang `main` dan dokumentasikan insiden pada log rilis.
