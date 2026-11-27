# Laporan Quality Assurance, Performa, dan Keamanan — Lampung Insight (Wave 4C)

**Dokumen:** `BPS_WAVE_4C_QA_REPORT.md`  
**Fase:** Wave 4C — Fase 8, 9, dan 10 (Tests, Build/Export QA, Performance & Security)  
**Tanggal Pengujian:** 26 November 2026  
**Status Akhir QA:** **LOLOS**

---

## 1. Matriks Hasil Pemeriksaan Teknis

| Pemeriksaan | Perintah | Exit Code | Hasil Aktual |
|---|---|---:|---|
| Data Preparation | `npm.cmd run data:prepare` | `0` | 4 modul aplikasi + 4 aset publik dihasilkan deterministik |
| 8 Fail-Closed Gates | `npm.cmd run data:validate` | `0` | **LOLOS** (`8/8` gerbang lulus, `0` temuan fatal) |
| Data Integration Tests | `npm.cmd run test:data` | `0` | **21/21 lulus** (`5` suite, `0` gagal, `867.29 ms`) |
| TypeScript Strict Check | `npm.cmd run typecheck` | `0` | `tsc --noEmit` lulus dengan `0` galat |
| ESLint Check | `npm.cmd run lint` | `0` | `eslint .` lulus dengan `0` galat dan `0` peringatan |
| Production Build & Static Export | `npm.cmd run build` | `0` | Otomatis menjalankan `data:prepare` → `data:validate` → `next build`; rute statis `/`, `/_not-found`, `/icon.svg` berhasil diekspor ke `web/out/` |
| Dependency Security Audit | `npm.cmd audit` | `0` | `found 0 vulnerabilities` (`0` dependensi baru ditambahkan) |

---

## 2. Pengukuran Performa & Ukuran Berkas Aktual

Seluruh angka di bawah diukur langsung pasca-build tanpa estimasi:

| Aset / Metrik | Lokasi / Keterangan | Ukuran Aktual |
|---|---|---:|
| Dataset CSV Otoritatif | `data/processed/lampung_insight_dataset.csv` | `27,930` B (`27.28 KiB`) |
| Dataset CSV Publik | `web/public/data/lampung_insight_dataset.csv` | `27,930` B (identik 100% byte-per-byte) |
| Generated Dataset JSON | `web/lib/data/generated/dataset.generated.json` | `82,694` B (`80.76 KiB`) |
| Generated Summary JSON | `web/lib/data/generated/summary.generated.json` | `1,335` B (`1.30 KiB`) |
| Generated Metadata JSON | `web/lib/data/generated/metadata.generated.json` | `12,495` B (`12.20 KiB`) |
| Generated Geo 2025 Summary JSON | `web/lib/data/generated/geo-2025-summary.generated.json` | `23,199` B (`22.66 KiB`) |
| Public Metadata JSON | `web/public/data/metadata-public.json` | `12,495` B (`12.20 KiB`) |
| Public Methodology Markdown | `web/public/data/sumber-dan-metodologi.md` | `3,236` B (`3.16 KiB`) |
| Joined 2025 GeoJSON Publik | `web/public/geojson/lampung_indicators_2025.geojson` | `1,692,979` B (`1.61 MiB`, tanpa simplifikasi) |
| Total Durasi `npm.cmd run build` | Mencakup `data:prepare` + `data:validate` + `next build` (compile `939 ms`, TS `1,764 ms`, SSG `924 ms`) | **`7,859 ms` (`7.86 s`)** |
| Total Output Static Export (`web/out/`) | `47` berkas (termasuk `1.61 MiB` GeoJSON penuh 2025) | **`2,846,274` B (`2.71 MiB`)** |

*Catatan performa:* Tidak ada pengorbanan presisi angka maupun penghapusan atribusi/metadata demi mengecilkan ukuran berkas. Geometri Wilkerstat dipertahankan tanpa simplifikasi sesuai batasan Wave 4C Bagian 12.4; optimasi TopoJSON/simplifikasi terpisah untuk kanvas peta web ditangani sesuai rencana pada Wave 4F jika diperlukan.

---

## 3. Verifikasi Ekspor Statis (`web/out/`) & Keamanan

Hasil pemindaian menyeluruh terhadap seluruh **47 berkas** di `web/out/`:

- **Aset publik terverifikasi hadir di `web/out/`:**
  - `web/out/data/lampung_insight_dataset.csv`
  - `web/out/data/metadata-public.json`
  - `web/out/data/sumber-dan-metodologi.md`
  - `web/out/geojson/lampung_indicators_2025.geojson`
- **Rute dev-only (`/ui-preview`) di `web/out/`:** **Tidak ada** (`pageExtensions` produksi bekerja benar).
- **Pemindaian kebocoran keamanan & rahasia pada seluruh teks di `web/out/`:**
  - Literal `BPS_API_KEY` / kredensial: **0 temuan**
  - Blok *private key* / *Bearer token*: **0 temuan**
  - Path lokal mesin (`C:\Users\...`, `/Users/...`): **0 temuan**
  - Berkas raw BPS (`*_raw.json`, `data/raw/`): **0 temuan**
  - Injeksi formula spreadsheet pada CSV publik (`=`, `+`, `-`, `@`, `\t`, `\r`): **0 temuan**
  - Pemuatan data jarak jauh (*remote runtime fetch*) atau HTML *injection* tidak aman: **0 temuan**

---

## 4. Verifikasi Kompatibilitas Wave 4B & Kepatuhan Ruang Lingkup

- Seluruh komponen UI dan layout Wave 4B (`web/components/ui/`, `web/components/layout/`, `web/app/page.tsx`, `web/app/layout.tsx`) tetap utuh dan terkompilasi tanpa galat TypeScript maupun ESLint.
- Verifikasi dependensi `web/package.json`: hanya `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1` pada `dependencies`; **tidak ada** `echarts`, `leaflet`, pustaka ORM/DB, auth, maupun analitik pengunjung.
- Tidak ada halaman akhir Wave 4D–4F, tidak ada grafik, dan tidak ada peta interaktif yang dibuat pada Wave 4C.
