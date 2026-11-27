# Audit Fondasi Pra-Implementasi — Lampung Insight (Wave 4B)

**Dokumen:** `BPS_WAVE_4B_FOUNDATION_AUDIT.md`  
**Fase:** Wave 4B — Audit Wajib Pra-Implementasi UI Bersama  
**Tanggal Audit:** 26 November 2026  
**Direktori Aplikasi:** `C:\Users\LENOVO\Downloads\UIN2\lampung-insight\web`

---

## 1. Status Fondasi Wave 4A dan Berkas Dilindungi

Pemeriksaan langsung terhadap proyek pasca-Wave 4A mengonfirmasi kondisi awal yang bersih dan stabil:

- **Berkas dilindungi di luar `web/` dan `.venv`:** **`151` berkas** (`146` berkas Wave 1–3D.3 + `5` laporan akar Wave 4A) telah direkam pada *snapshot* SHA-256 pra-Wave 4B (`wave4b_preflight_hashes.json`). Seluruhnya berstatus **DILINDUNGI (*Read-Only*)**.
- **Baseline aplikasi `web/` (Wave 4A):**
  - `next@16.4.6` (App Router, Turbopack), `react@19.3.1`, `react-dom@19.3.1`.
  - `typescript@5.9.3` (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, alias `@/*`).
  - `tailwindcss@4.3.5` + `@tailwindcss/postcss@4.3.5` + `postcss@8.5.33`.
  - `eslint@9.39.5` + `eslint-config-next@16.4.6` (*flat config*).
  - `next.config.ts`: `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`.
  - `.nvmrc`: `22` (Node 22 LTS); `npm.cmd run check` dan `npm.cmd audit --omit=dev` (`0 vulnerabilities`) lolos penuh.
- **Status Git:** Belum terdapat repositori `.git` pada direktori proyek maupun induk; `web/.gitignore` sudah mengecualikan `node_modules/`, `.next/`, `out/`, dan `.env*`.

---

## 2. Penguncian Spesifikasi Wave 3D.2 & Wave 3D.3 untuk Wave 4B

Seluruh implementasi Wave 4B mengacu ketat pada:
1. **Arah Visual (`BPS_WAVE_3D2_VISUAL_DIRECTION.md`):** **Konsep A — *Editorial Civic Intelligence*** (permukaan terang `#F4F7FA`/`#FFFFFF`, batas halus `#D7E0E8`, bilah aksen `4px`, tanpa kesan *admin dashboard*, tanpa gradasi mencolok atau bayangan berlebihan).
2. **Palet & Kontras WCAG 2.2 AA (`BPS_WAVE_3D2_DESIGN_SYSTEM_SPECIFICATION.md`):**
   - Inti: Navy `#102B46`, Blue `#2875B8`, Green `#16865A`, Amber `#D99A35` *(grafis saja)*, Light Gray `#F4F7FA`, Dark Gray `#263746`.
   - Varian aksesibel: Dark Amber `#8A5A0A`, Deep Amber `#683D05`, Accessible Blue `#1E5D94`, Accessible Green `#0F6B47`, Secondary Gray `#526575`.
   - Semantik antarmuka: Info (`#EBF4FB`/`#9DC4E4`/`#164B78`), Success (`#E8F6F0`/`#97D3BA`/`#0F5E3F`), Warning (`#FDF6E7`/`#E8C47A`/`#7A4E08`), Error (`#FDF0EF`/`#E6A9A4`/`#9B2C24`).
3. **Tata Letak Global & Identitas Independen (`BPS_WAVE_3D2_GLOBAL_LAYOUT_SPECIFICATION.md`):**
   - Header *sticky* (`height: 64px`), wordmark tipografi bersih **Lampung Insight** (*Independent Regional Data Visualization Platform*, tanpa logo BPS/pemda), 7 destinasi navigasi (`Beranda`, `Kemiskinan`, `Pendidikan`, `Kesehatan`, `Peta Interaktif`, `Analisis Data`, `Metodologi`), dan laci navigasi mobile aksesibel (`≥ 44×44 px`, `Escape`, *focus management*).
   - Footer wajib memuat deskripsi persis *Approval Gate 1*: *"Lampung Insight merupakan platform independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung yang menggunakan data resmi dari Badan Pusat Statistik (BPS)."* dengan penerbit netral dan *placeholder* kontak netral.
4. **Strategi Eksklusi *Build-Time* `/ui-preview`:** Menggunakan mekanisme resmi `pageExtensions` pada `web/next.config.ts` (`["dev.tsx", "tsx", "ts"]` pada mode pengembangan vs `["tsx", "ts"]` pada produksi) dengan berkas rute **`web/app/ui-preview/page.dev.tsx`** sehingga `/ui-preview` aktif penuh saat `next dev`, tetap diperiksa `tsc` & `eslint`, namun **dikecualikan 100%** dari `web/out/` saat `next build`.
5. **Strategi Tipografi Resmi:** Memanfaatkan `next/font/google` bawaan Next.js untuk mengunduh & menyimpan lokal (*self-host* saat build) **Plus Jakarta Sans** dan **Inter** (lisensi terbuka resmi SIL OFL) dengan *fallback* aman **`Segoe UI`, `Arial`, `sans-serif`** tanpa permintaan font jarak jauh saat runtime.

---

## 3. Daftar Berkas Berizin untuk Dimodifikasi/Ditambahkan pada Wave 4B

- **Di dalam `web/`:** `next.config.ts` (penambahan `pageExtensions` eksklusi dev-only), `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/ui-preview/page.dev.tsx`, `config/site.config.ts`, `types/ui.types.ts`, `lib/cn.ts`, `components/layout/*.tsx`, `components/ui/*.tsx`, dan `web/docs/*.md` (`8` dokumen).
- **Di direktori akar:** `5` dokumen laporan `BPS_WAVE_4B_*.md`.
- **Dilarang disentuh:** Seluruh `151` berkas dilindungi, `components/charts/`, `components/maps/`, `lib/data/`, `public/data/`, `public/geojson/`, dan instalasi `echarts`/`leaflet`.
