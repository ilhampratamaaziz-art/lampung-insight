# Integrasi Data Geografis 2025 — Lampung Insight (Wave 4C)

**Dokumen:** `web/docs/GEOGRAPHIC_DATA_INTEGRATION.md`  
**Sumber Geometri Otoritatif (Read-Only):** `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson`  
**Keluaran Publik Terpadu 2025:** `web/public/geojson/lampung_indicators_2025.geojson`  
**Ringkasan Aplikasi (DAL):** `web/lib/data/generated/geo-2025-summary.generated.json`

---

## 1. Sumber Geospasial yang Disetujui

Wave 4C **tidak** mengunduh, mengganti, maupun menyederhanakan batas geografis baru. Seluruh geometri diambil langsung dari aset tervalidasi Wave 3C.2/3C.3:

- **Sumber Resmi:** BPS Wilkerstat API (`https://sig.bps.go.id/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18`) — Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1.
- **Arsip Raw (Immutable, tidak dipublikasikan):** `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` (`2,007,605` B, SHA-256 `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d`).
- **Geometri Perbaikan (Input Read-Only):** `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (`1,675,630` B, SHA-256 `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6`, `15` fitur `MultiPolygon`, `EPSG:4326`, `0` *self-intersection*).
  *(Catatan audit: string hash pada teks spesifikasi Wave 4C Bagian 12.1 memiliki 63 karakter karena terlewat 1 huruf `c` pada transkripsi; hash 64 karakter di atas terverifikasi identik dengan laporan Wave 3C.2 dan Wave 3C.3).*

---

## 2. Mekanisme Penggabungan (*Crosswalk* Eksak Kode 4 Digit BPS)

Penggabungan data statistik tahun 2025 ke geometri **tidak menggunakan pencocokan nama aproksimatif**, melainkan kunci kode 4 digit BPS (`kode_wilayah = kdprov + kdkab`) berdasarkan `data/processed/geospatial/region_name_mapping.csv`:

| Kode BPS | Kode PUM Kemendagri | Nama Kanonik Dataset | Nama Wilkerstat | Kategori |
|---|---|---|---|---|
| `1801` | `18.04` | Lampung Barat | `LAMPUNG BARAT` | Kabupaten |
| `1802` | `18.06` | Tanggamus | `TANGGAMUS` | Kabupaten |
| `1803` | `18.01` | Lampung Selatan | `LAMPUNG SELATAN` | Kabupaten |
| `1804` | `18.07` | Lampung Timur | `LAMPUNG TIMUR` | Kabupaten |
| `1805` | `18.02` | Lampung Tengah | `LAMPUNG TENGAH` | Kabupaten |
| `1806` | `18.03` | Lampung Utara | `LAMPUNG UTARA` | Kabupaten |
| `1807` | `18.08` | Way Kanan | `WAY KANAN` | Kabupaten |
| `1808` | `18.05` | Tulang Bawang | `TULANGBAWANG` | Kabupaten |
| `1809` | `18.09` | Pesawaran | `PESAWARAN` | Kabupaten |
| `1810` | `18.10` *(dinormalisasi dari `"18.1"`)* | Pringsewu | `PRINGSEWU` | Kabupaten |
| `1811` | `18.11` | Mesuji | `MESUJI` | Kabupaten |
| `1812` | `18.12` | Tulang Bawang Barat | `TULANG BAWANG BARAT` | Kabupaten |
| `1813` | `18.13` | Pesisir Barat | `PESISIR BARAT` | Kabupaten |
| `1871` | `18.71` | Bandar Lampung | `BANDAR LAMPUNG` | Kota |
| `1872` | `18.72` | Metro | `METRO` | Kota |

---

## 3. Struktur GeoJSON Publik Gabungan 2025 (`lampung_indicators_2025.geojson`)

- **Lokasi:** `web/public/geojson/lampung_indicators_2025.geojson` (`1,692,979` B, SHA-256 `3e3f55370d43a89645121b9659bc4a7ef5c9b1c93da74a35459300c00a731184`).
- **Tipe & CRS:** `FeatureCollection`, `urn:ogc:def:crs:OGC:1.3:CRS84` (`EPSG:4326`), `15` fitur `MultiPolygon`.
- **Simplifikasi Geometri:** `false` (geometri asli perbaikan Wilkerstat dipertahankan 100% utuh).
- **Hasil Penggabungan Terverifikasi:**
  - `15` fitur geografis
  - `15` wilayah cocok (`0` *unmatched*, `0` duplikat ID)
  - `45` kecocokan nilai indikator tahun 2025 (`15 × 3`: `kemiskinan_2025`, `rls_2025`, `uhh_2025`) lengkap dengan properti presisi asli (`*_2025_presisi`), satuan sumber, satuan tampilan, dan referensi sumber BPS per indikator.
- **Kunci Tahun:** Seluruh fitur terkunci pada `tahun: 2025`.

---

## 4. Penyangkalan Batas Geografis Wajib

Teks penyangkalan berikut disertakan pada `metadata.legalBoundaryDisclaimer` koleksi GeoJSON, properti `catatan_metodologi_batas` setiap fitur, serta `metadata-public.json`:

> *BPS Wilkerstat 2025 Periode 1 merupakan batas pemetaan statistik BPS yang memiliki relasi kode wilayah dengan kode administrasi Kemendagri 2025. Sumber ini bukan pengganti penetapan batas wilayah administratif hukum definitif oleh instansi yang berwenang.*

---

## 5. Batas Ruang Lingkup Wave 4C

Wave 4C hanya menyiapkan, menggabungkan, dan memvalidasi aset data geospasial. Pemasangan Leaflet, pembuatan kanvas peta interaktif (`/peta-interaktif`), dan klasifikasi visual koroplet interaktif ditunda secara eksplisit ke **Wave 4F**.
