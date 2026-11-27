# BPS WAVE 3C.2 — GEOGRAPHIC DATA ACQUISITION REPORT

**Project:** Lampung Insight — BPS-Based Regional Socioeconomic Data Visualization  
**Wave:** Wave 3C.2 (Official Administrative Boundary Data Collection)  
**Project Directory:** `C:\Users\LENOVO\Downloads\UIN2\lampung-insight`  
**Inspection & Retrieval Date:** 26 November 2026 (`Asia/Jakarta`, UTC+07:00)  

| Stage / Scope | Explicit Status | Evidence Summary |
|---|---|---|
| Primary Candidate (`BIG BATAS_KABKOTA_AR_2026` — Priority 1–3) | **BLOCKED** | `geoservices.big.go.id:443` now completes TCP + TLS 1.2 handshakes (~0.38–0.94 s), but all HTTP upstream requests time out after 45.4 s with zero HTTP headers; `data.go.id` exposes only catalog metadata (`URL Bermasalah`) and an unresolved June/August/December 2026 date contradiction; Ina-Geoportal package downloads require authenticated user login. |
| Official Government Fallback (`BPS WebGIS Wilkerstat kabupaten_2025_1` — Priority 4) | **SOURCE VERIFIED** | Verified official publisher: Badan Pusat Statistik Republik Indonesia (`https://sig.bps.go.id/peta-wilkerstat`), edition `2025 - Periode 1` (`2025_1`) bridged 1:1 to Kemendagri `2025` codes, governed by published BPS Terms of Use (`https://www.bps.go.id/id/term-of-use`). |
| Geographic File Preservation (`data/raw/geospatial/`) | **SOURCE ACQUIRED** | Complete unsimplified 15-feature Lampung GeoJSON (`wilkerstat_kabupaten_2025_1_18.geojson`, `2,007,605` bytes, SHA-256 `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d`) preserved unmodified alongside official code-relation crosswalks, license texts, and `geospatial_source_manifest.json`. |
| Geometry & Topology QA (`data/processed/geospatial/`) | **GEOMETRY VALIDATED** | Raw file parsed and audited (15 `MultiPolygon` features, `EPSG:4326`, 86 polygons, 94 rings, 106,708 vertices, geodesic area `33,633.39 km²`). `0.0001°` GeoServer quantization artifacts (17,461 duplicate vertices, micro-spikes, 16 micro-crossings, 1 zero-area interior ring, CW exterior winding) documented and repaired in separate copy `wilkerstat_kabupaten_2025_1_18_repaired.geojson` (`0` self-intersections, `0` duplicate vertices, `Δarea = +0.0029 km²`). |
| 15 Regency/Municipality Coverage & Crosswalk | **COVERAGE VERIFIED** | All 15 target Lampung regencies/cities confirmed (`kdprov = "18"`, `nmprov = "LAMPUNG"`, 0 missing, 0 extra provinces, 0 duplicates) and deterministically mapped to `lampung_insight_dataset.csv` in `region_name_mapping.csv`. |
| Overall Wave 3C.2 Gate Decision | **SOURCE ACQUIRED / NEEDS REVIEW** | All 10 technical acceptance criteria are met via Priority 4 official BPS boundaries. Marked **NEEDS REVIEW** for explicit user sign-off on adopting BPS *Wilayah Kerja Statistik* (`kabupaten_2025_1`, aligned with Kemendagri 2025) versus manually supplying BIG *Batas Wilayah Administrasi* (`BATAS_KABKOTA_AR_2026`) prior to Wave 3D join. |

---

## 1. Executive Summary

Wave 3C.2 continued the geospatial boundary acquisition for Lampung Insight following the network blockages documented in Wave 3C.1-R and Wave 3C.1-S. Following the strict four-tier source priority hierarchy:

1. **Priority 1–3 (BIG `BATAS_KABKOTA_AR_2026`) Re-Verification:**  
   Unlike Wave 3C.1-S—where TCP connections to `geoservices.big.go.id:443` (`202.4.179.120`) timed out at the transport layer—live testing on 26 November 2026 confirmed that DNS, TCP (`937.7 ms` initial, `~380–410 ms` subsequent), and TLSv1.2 handshakes to `geoservices.big.go.id:443` now succeed. However, every HTTP GET request (`/`, `/rbi/rest/info?f=pjson`, `/MapServer?f=pjson`, `/MapServer/0?f=pjson`, and `returnCountOnly=true` query) timed out after `45.4 s` waiting for upstream HTTP response headers, indicating an upstream ArcGIS Server outage behind BIG's TLS reverse proxy. Inspection of `geoportal.big.go.id/indekspetarbi/` (`HTTP 200`) recovered verbatim BIG Open Data Terms and confirmed reference to the June 2026 boundary edition, but provides only the RBI map-sheet index rather than downloadable `BATAS_KABKOTA_AR_2026` polygons, while `tanahair.indonesia.go.id` requires authenticated login and timed out serving SPA JavaScript bundles. Inspection of `data.go.id/dataset/dataset/batas_kabkota_ar_2026` (`HTTP 200`) extracted the complete harvested CSW JSON record, confirming no direct static boundary file is attached and documenting an unresolved edition date contradiction (`Juni 2026` vs `Desember 2026` vs `21 Agustus 2026`).
2. **Priority 4 (Official Indonesian Government Fallback) Acquisition:**  
   Systematic evaluation of alternative `.go.id` government geospatial portals rejected four candidates due to access restrictions or missing license/edition provenance (`geoportal.lampungprov.go.id`, `pesisirbaratkab.ina-sdi.or.id`, `gis.dukcapil.kemendagri.go.id`, and `gis.bnpb.go.id`), and verified **Badan Pusat Statistik Republik Indonesia's official Geoportal Statistik Indonesia (`https://sig.bps.go.id/peta-wilkerstat`)**. Through its public unauthenticated JSON/GeoJSON endpoint (`/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18`), we acquired the complete, unsimplified `MultiPolygon` boundary dataset (`kabupaten_2025_1`, `2,007,605` bytes) covering all 15 Kabupaten/Kota in Lampung Province, accompanied by BPS's official BPS–Kemendagri 2025 code-relation table (`bps_kode_relasi_regencies_18_2025_1.json`) and explicit open-reuse Terms of Use (`https://www.bps.go.id/id/term-of-use`).
3. **Validation, Non-Destructive Repair, and Scope Compliance:**  
   The original raw GeoJSON is preserved byte-for-byte in `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`. Full computational geometry validation identified `0.0001°` (~11.1 m) GeoServer coordinate-grid quantization artifacts in the raw export; in strict compliance with Section 8E, a separate repaired RFC 7946–compliant copy was written to `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` and revalidated to zero topological defects. Explicit deterministic name mapping (`data/processed/geospatial/region_name_mapping.csv`) reconciled all 15 regions—including `BANDAR LAMPUNG` / `Kota Bandar Lampung` → `Bandar Lampung`, `METRO` / `Kota Metro` → `Metro`, and `TULANGBAWANG` → `Tulang Bawang`. Zero protected BPS datasets, validation CSVs, raw JSONs, or prior Wave 1–3C.1 files were modified. No spatial joins or thematic maps were generated.

---

## 2. Source Discovery

All four acquisition priority tiers were tested live on 26 November 2026 using standard unauthenticated HTTPS GET requests without bypassing any access control, firewall, or authentication gate:

| Priority Tier | Candidate Source / Portal | Publisher | Endpoint / URL Tested | Result & Disposition |
|---|---|---|---|---|
| **Priority 1** | BIG GeoServices ArcGIS REST (`BATAS_KABKOTA_AR`) | Badan Informasi Geospasial (BIG) | `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0?f=pjson` (+ `/MapServer?f=pjson`, `/query?...&returnCountOnly=true`, `/rbi/rest/info?f=pjson`, `/`) | **BLOCKED** — DNS (`202.4.179.120`), TCP:443, and TLSv1.2 succeed in `0.38–0.94 s`, but all HTTP reads time out at `45.4 s` with 0 bytes returned. |
| **Priority 2** | BIG Geoportal — Indeks Peta RBI | Badan Informasi Geospasial (BIG) | `https://geoportal.big.go.id/indekspetarbi/` | **METADATA ONLY** — `HTTP 200` (`559,965` B); provides official BIG Open Data Terms and June 2026 edition note, but serves RBI sheet index rather than `BATAS_KABKOTA_AR_2026` polygons (and its own layers reference `geoservices.big.go.id`). |
| **Priority 2** | BIG Geoportal Home & Ina-Geoportal TanahAir | Badan Informasi Geospasial (BIG) | `https://geoportal.big.go.id/` and `https://tanahair.indonesia.go.id/portal-web` | **BLOCKED** — HTML shells return `HTTP 200` (`9,699` B and `909` B), static JS bundles time out (`WinError 10060` at `~30 s`), and TanahAir file downloads require authenticated user login. |
| **Priority 3** | Satu Data Indonesia Catalog (`BATAS_KABKOTA_AR_2026`) | Kementerian PPN/Bappenas & BIG (CSW Harvester) | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | **CATALOG METADATA ONLY** — `HTTP 200` (`81,318` B); primary resource points to unreachable `geoservices.big.go.id` (`URL Bermasalah`) and two unnamed resources point to `https://www.big.go.id/`. No downloadable geographic file exists on the catalog record. |
| **Priority 4A** | Geoportal Provinsi Lampung (`METADATA BATAS KABUPATEN/KOTA AR`) | Pusdatin Bangda Bappeda Provinsi Lampung | `https://geoportal.lampungprov.go.id/gis/rest/services/KATEGORI_BATAS_WILAYAH/BATAS_KEBUPATEN_AREA/MapServer?f=pjson` (catalog ID `ca1bd399-18a4-4853-b605-6798820380ad`) | **REJECTED / BLOCKED** — Returns `HTTP 403 Forbidden (Akses Terbatas)`; catalog record marked `"private": true`, `"has_access": false`, `"review_status": "rejected"`, edition `2016-12-21`. |
| **Priority 4B** | Ina-SDI Kabupaten Pesisir Barat (`Batas_KabKota_Lampung`) | Pemkab Pesisir Barat (`BIMTEK`) | `http://pesisirbaratkab.ina-sdi.or.id/geoserver/ows?service=WFS&version=1.0.0&request=GetCapabilities` (catalog ID `a152929d-a4d9-41b7-95b7-58c543c4862a`) | **REJECTED / BLOCKED** — Connection timeout (`WinError 10060`) / catalog `status_code: 403`; tagged `BIMTEK` (training upload), conflicting dates (`2007-09-01` vs `tahun 2020`), empty license (`licence: []`). |
| **Priority 4C** | WebGIS Ditjen Dukcapil Kemendagri (`AGR_VISUAL_KAB_FIX`, `AGR_VISUAL_KAB_202401`) | Kementerian Dalam Negeri | `https://gis.dukcapil.kemendagri.go.id/arcgis/rest/services/AGR_VISUAL_KAB_FIX/MapServer/3?f=pjson` | **REJECTED (Criteria 4 & 5)** — Service metadata reachable (`HTTP 200`), but `description: ""` and `copyrightText: ""` are blank, portal root `/` times out (`29.1 s`), and no open-reuse license or attribution terms are verifiable. |
| **Priority 4D** | BNPB GIS Basemap (`batas_administrasi`, `Batas_Kabupaten_514_edit`) | Badan Nasional Penanggulangan Bencana (BNPB) | `https://gis.bnpb.go.id/server/rest/services/Basemap/batas_administrasi/MapServer/2?f=pjson` | **REJECTED (Criteria 3, 4 & 5)** — Service metadata reachable (`HTTP 200`), but `description: ""`, `copyrightText: ""`, no documented boundary edition/date, and no open-reuse license or attribution terms are published. |
| **Priority 4E** | **WebGIS BPS — Geoportal Statistik Indonesia (`Peta Wilkerstat`)** | **Badan Pusat Statistik Republik Indonesia (BPS)** | `https://sig.bps.go.id/peta-wilkerstat` → `https://sig.bps.go.id/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18` | **ACCEPTED & ACQUIRED** — Passes all 7 Priority 4 acceptance criteria: verifiable national agency publisher (BPS RI), Kabupaten/Kota level, documented `2025 - Periode 1` (`2025_1`) edition bridged to Kemendagri `2025`, explicit open license & attribution at `bps.go.id/id/term-of-use`, complete 15-region Lampung coverage, and full-resolution `MultiPolygon` geometry (`2,007,605` B, `HTTP 200`). |

*(Note: WebGIS BPS also exposes `/api/v1/peta-tematik/batas-kabupaten/2025` [`11,153,040` B national GeoJSON], which explicitly states in its UI modal that geometries are simplified with tolerance `0.0075°` [~830 m], reducing Kota Metro to 24 vertices. We rejected the simplified thematic layer for raw archival and instead acquired the unsimplified full-resolution Wilkerstat layer `/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18`, where Kota Metro has 7,706 raw / 4,716 unique vertices.)*

---

## 3. Source Provenance

### 3.1 Acquired Source (Priority 4 — BPS Geoportal Statistik Indonesia)

- **Publisher:** Badan Pusat Statistik Republik Indonesia (BPS — Statistics Indonesia), Direktorat Metodologi Statistik dan Sains Data, Jl. Dr. Sutomo 6–8, Jakarta 10710 (`bpshq@bps.go.id`).
- **Portal Name & URL:** WebGIS BPS — Geoportal Statistik Indonesia (`https://sig.bps.go.id/peta-wilkerstat`).
- **Dataset / Layer Identifier:** `wilkerstat:kabupaten_2025_1` (Feature ID prefix `kabupaten_2025_1.fid--...`).
- **Edition / Reference Period:** `2025 - Periode 1` (`2025_1`).
- **Official Administrative Crosswalk:** Bridged 1:1 to Kementerian Dalam Negeri (Kemendagri) `2025` administrative codes (`nama_bridging: "BPS - Kemendagri"`, `updated_at: "2026-09-22T09:09:12.000000Z"`) via `https://sig.bps.go.id/api/v1/kode-relasi/period-mapping` and `https://sig.bps.go.id/api/v1/kode-relasi/regencies/18?periode_bps=2025_1`.
- **Direct Data Endpoint:** `https://sig.bps.go.id/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18`
- **Institutional Alignment:** Published by the exact same national statistical authority (BPS RI) that produced `data/processed/lampung_insight_dataset.csv` (`domain_id=1800`, 2021–2025), ensuring native alignment of statistical enumeration/reporting units for the 2025 observation end-year.

### 3.2 Blocked Primary Candidate (Priority 1–3 — BIG `BATAS_KABKOTA_AR_2026`)

- **Publisher:** Badan Informasi Geospasial (BIG) — Originator: *Direktorat Pemetaan Batas Wilayah dan Nama Rupabumi*; Custodian: *Direktorat Kelembagaan dan Jaringan Informasi Geospasial*.
- **Catalog URL:** `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` (Dataset ID: `1897ac11-744b-466e-bea4-17602ec7c3bc`; CSW GUID: `TASWIL5000020260612KABKOTA`; Harvest Source: `Badan Informasi Geospasial - CSW`).
- **Primary Service Resource:** `BATAS_KABKOTA_AR` (Resource ID: `ddf13e07-ad3d-48bc-81ee-8748148df09c`, Protocol: `ESRI:ArcGIS:MapServer`, URL: `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer`).
- **Documented Legal Lineage (from catalog metadata):**
  1. `ADMINISTRASI_LN` (Kabupaten/Kota boundary lines).
  2. Shoreline per *Keputusan Kepala BIG Nomor 235 Tahun 2025* (2025 Edition).
  3. International boundaries: August 2018 edition; RI–Malaysia MoU No. 33 & 34; RI–PNG JTSC-SDM 34 December 2019.
  4. Island & administrative code allocation: *Kepmendagri Nomor 300.2.2-2138 Tahun 2025*, *Kepmendagri Nomor 300.2.2-2430 Tahun 2025*, and *Berita Acara Kesepakatan Nomor 002/TOPONIMI/VI/2025*.

---

## 4. Acquisition Methods

### 4.1 Automated Programmatic Methods Executed

1. **Priority 1 Diagnostics (`http.client.HTTPSConnection` & `socket`):** Resolved DNS for `geoservices.big.go.id` (`202.4.179.120`), verified TCP:443 + TLS 1.2 handshake, and tested five documented REST paths (`/`, `/rbi/rest/info?f=pjson`, `/MapServer?f=pjson`, `/MapServer/0?f=pjson`, and `/MapServer/0/query?where=WADMPR%3D%27Lampung%27&returnCountOnly=true&f=json`) with a 45-second socket read timeout. All five timed out before returning HTTP status headers.
2. **Priority 2 & 3 Portal Inspection (`urllib.request`):** Retrieved HTML and Next.js RSC streams from `geoportal.big.go.id/indekspetarbi/` and `data.go.id/dataset/dataset/batas_kabkota_ar_2026`; extracted the complete embedded CKAN/CSW JSON metadata (`data_go_id_batas_kabkota_ar_2026_catalog_metadata.json`) and BIG Open Data Terms (`big_open_data_terms_id.txt`).
3. **Priority 4 Acquisition (`urllib.request.urlopen`):** Retrieved the Lampung Kabupaten/Kota GeoJSON (`wilkerstat_kabupaten_2025_1_18.geojson`) via plain unauthenticated HTTPS GET (`Access-Control-Allow-Origin: *`) from `https://sig.bps.go.id/api/v1/wilkerstat/child-regions/kabupaten/2025_1?kodeInduk=18`, along with official BPS–Kemendagri crosswalk JSON files and verbatim BPS Terms of Use (`bps_term_of_use_id.txt`).

### 4.2 Manual Download Instructions for Primary BIG Dataset (Priority 2 Fallback Reference)

Because Ina-Geoportal (`tanahair.indonesia.go.id`) requires personal user authentication and its SPA bundle timed out from this environment, if the project owner wishes to manually supply the official BIG `BATAS_KABKOTA_AR_2026` package later, follow these exact steps:

1. In a standard browser, sign in to BIG's official Ina-Geoportal at `https://tanahair.indonesia.go.id/portal-web/` using a registered Ina-Geoportal account.
2. Navigate to **Unduh Data** → **Batas Wilayah** (or **Peta RBI / Batas Wilayah Administrasi Kabupaten/Kota Edisi Juni 2026**).
3. Select the national `BATAS_KABKOTA_AR_2026` package (or Provinsi Lampung subset if distributed per province in GeoPackage/Shapefile/GeoJSON format).
4. Save the downloaded archive **unchanged** using BIG's exact original filename (e.g., `BATAS_KABKOTA_AR_2026.zip` or `Provinsi_Lampung.zip`) into `C:\Users\LENOVO\Downloads\UIN2\lampung-insight\data\raw\geospatial\` without renaming or re-zipping, so its SHA-256 checksum and edition metadata can be verified before use.

---

## 5. Download Results

| File Role | Saved Path (Relative to Project Root) | HTTP Status | Format | Size (Bytes) | Retrieval Timestamp (UTC) |
|---|---|---:|---|---:|---|
| **Primary Raw Boundary GeoJSON** | [wilkerstat_kabupaten_2025_1_18.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson) | `200 OK` | GeoJSON (`FeatureCollection`) | `2,007,605` | `2026-11-26T04:48:44Z` |
| **BPS–Kemendagri Lampung Crosswalk** | [bps_kode_relasi_regencies_18_2025_1.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_kode_relasi_regencies_18_2025_1.json) | `200 OK` | JSON | `1,778` | `2026-11-26T04:48:44Z` |
| **BPS–Kemendagri Period Mapping** | [bps_kode_relasi_period_mapping.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_kode_relasi_period_mapping.json) | `200 OK` | JSON | `1,213` | `2026-11-26T04:48:44Z` |
| **BPS Official Terms of Use (ID)** | [bps_term_of_use_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_term_of_use_id.txt) | `200 OK` | UTF-8 Text | `5,205` | `2026-11-26T04:49:33Z` |
| **BIG Open Data Terms Excerpt (ID)** | [big_open_data_terms_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/big_open_data_terms_id.txt) | `200 OK` | UTF-8 Text | `1,059` | `2026-11-26T04:25:15Z` |
| **BIG `data.go.id` Extracted CSW Metadata** | [data_go_id_batas_kabkota_ar_2026_catalog_metadata.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/data_go_id_batas_kabkota_ar_2026_catalog_metadata.json) | `200 OK` | JSON | `10,843` | `2026-11-26T04:25:18Z` |

*(Note: The WebGIS BPS GeoJSON endpoint did not send an HTTP `Content-Disposition` filename header [`null`]; the file was named `wilkerstat_kabupaten_2025_1_18.geojson` directly from its GeoServer layer prefix `kabupaten_2025_1` and query parameter `kodeInduk=18`, with both facts recorded in `geospatial_source_manifest.json`.)*

---

## 6. Source Date Investigation

### 6.1 Investigation of Primary Candidate (`BATAS_KABKOTA_AR_2026`) Date Discrepancy

Extracting the complete Next.js RSC / CKAN payload from `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` and comparing it against `https://geoportal.big.go.id/indekspetarbi/` revealed the exact origin of the conflicting dates:

| Source / Metadata Field | Source URL | Exact Recorded Value / Wording |
|---|---|---|
| `data.go.id` Catalog Description (`notes`) | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | *"Geodatabase data batas wilayah administrasi kabupaten/kota edisi Juni 2026 (merupakan pemutakhiran dari geodatabase batas wilayah administrasi kabupaten/kota bulan Desember tahun 2026)."* |
| `data.go.id` Harvested CSW `guid` | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | `"TASWIL5000020260612KABKOTA"` |
| `data.go.id` Harvested CSW `dataset-reference-date` | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | `[{"type": "creation", "value": "2026-06-10T00:00:00"}, {"type": "publication", "value": "2026-06-10T00:00:00"}, {"type": "revision", "value": "2026-06-12T00:00:00"}]` |
| `data.go.id` Harvested CSW `metadata-date` | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | `"2026-06-12T00:00:00"` |
| `data.go.id` Catalog `metadata_created` / `article:published_time` | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | `"2026-08-21T04:04:00.978114"` / `"2026-08-21T04:04:00.979543"` (UI: `Dataset Dipublikasi 21-08-2026`) |
| `data.go.id` Catalog `metadata_modified` | `https://data.go.id/dataset/dataset/batas_kabkota_ar_2026` | `"2026-08-21T04:04:00.978126"` (UI: `Dataset Dimodifikasi 21-08-2026`) |
| BIG Geoportal (`indekspetarbi` footnote) | `https://geoportal.big.go.id/indekspetarbi/` | *"* Luas daratan berdasarkan geometri batas administrasi edisi Juni 2026 yang dihitung menggunakan metode geodesic dalam sistem proyeksi cylindrical equal area."* |
| BIG MapServer Layer 0 Metadata | `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0` | Unreachable during Wave 3C.2 (HTTP timeout); Wave 3C.1-R/S noted `Description` and `Copyright Text` were empty. |

**Reconciliation Assessment:**
- The `2026-08-21` catalog publication date vs `Juni 2026` dataset edition **is** explained by CSW harvesting: BIG's internal CSW metadata (`TASWIL5000020260612KABKOTA`) records dataset creation/publication on `10 June 2026` and revision on `12 June 2026`, and `data.go.id` harvested that CSW record on `21 August 2026`.
- However, the prose phrase *"merupakan pemutakhiran dari geodatabase batas wilayah administrasi kabupaten/kota bulan Desember tahun 2026"* **cannot be independently reconciled** without official BIG clarification, because December 2026 lies chronologically *after* June 2026 (`2026-06-12`), *after* August 2026 (`2026-08-21`), and *after* the current inspection date (`26 November 2026`), while all cited legal instruments in the same paragraph date from 2025 or earlier. Per instructions, this date contradiction is **not silently corrected** and remains documented as unresolved.

### 6.2 Acquired Source (`BPS WebGIS Wilkerstat kabupaten_2025_1`) Dates & Edition

- **UI Edition Selector (`https://sig.bps.go.id/peta-wilkerstat`):** `<option value="2025_1" selected> 2025 - Periode 1 </option>` (latest published Wilkerstat Kabupaten/Kota edition on WebGIS BPS).
- **GeoServer Layer & Feature ID Prefix:** `wilkerstat:kabupaten_2025_1` (`kabupaten_2025_1.fid--...`).
- **BPS–Kemendagri Period Bridging (`bps_kode_relasi_period_mapping.json`):** `periode_bps: "2025_1"` ↔ `periode_kl: "2025"` (`nama_bridging: "BPS - Kemendagri"`, `created_at` & `updated_at`: `"2026-09-22T09:09:12.000000Z"`).
- **GeoJSON Response `timeStamp`:** `"2026-11-26T04:48:43.391Z"` (server generation timestamp at retrieval).
- **Standalone Layer Publication Date:** `not verified` (not separately exposed in the JSON response).

---

## 7. License and Attribution

### 7.1 Acquired Source — BPS Official Terms of Use (`https://www.bps.go.id/id/term-of-use`)

Verbatim rights grant verified on 26 November 2026 (saved in [bps_term_of_use_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_term_of_use_id.txt)):

- **License Scope:** Free of charge, worldwide, continuous, and non-exclusive (*"secara gratis, di seluruh dunia, terus-menerus, dan non-eksklusif"*) covering statistical datasets, publications, official reports, charts/graphs, information, documentation, application systems, and embedded content.
- **Permitted Uses:**
  1. Commercial and non-commercial data use (*"penggunaan data, baik untuk kepentingan komersial maupun nonkomersial"*).
  2. Copying, distributing, and/or transmitting content (*"penyalinan, pendistribusian, dan/atau pentransmisian konten"*).
  3. Utilizing content and/or services for development, modification, or extraction for third parties by any means (*"pemanfaatan konten dan/atau layanan untuk pengembangan, pengubahan, atau pengekstraksian kepada pihak ketiga dengan cara apa pun"*).
- **Mandatory Conditions & Restrictions:**
  1. Lawful use in compliance with Indonesian laws and BPS Terms of Use.
  2. **Mandatory Attribution:** Must credit BPS and include the **content title**, **access date**, **author (if applicable)**, and **direct link** to the original content on the BPS website.
  3. Acknowledgment that content may be updated or withdrawn at BPS's discretion without BPS liability.
  4. **No Implied Endorsement:** Must not imply that BPS endorses, sponsors, or is affiliated with downstream applications or interpretations.
  5. WebGIS BPS layer metadata (`peta-wilkerstat-VRQqxLQh.js`) additionally specifies map layer attribution `"BPS Wilkerstat"`.

**Prepared Reusable Attribution Statement** (saved in [attribution.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/attribution.txt)):

> Sumber batas wilayah: *Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota Periode 2025 - Periode 1 (`kabupaten_2025_1`)*, WebGIS Badan Pusat Statistik Republik Indonesia (https://sig.bps.go.id/peta-wilkerstat), diakses 26 November 2026. Digunakan sesuai Syarat dan Ketentuan BPS (https://www.bps.go.id/id/term-of-use); BPS tidak bertanggung jawab atas pengolahan atau interpretasi lanjutan oleh pihak ketiga.

### 7.2 Primary Candidate Reference — BIG Open Data Terms (`https://geoportal.big.go.id/indekspetarbi/`)

Saved in [big_open_data_terms_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/big_open_data_terms_id.txt) for future reference if `BATAS_KABKOTA_AR_2026` becomes reachable: permits educational, research, commercial, and non-commercial reuse/redistribution with mandatory attribution to ***"Badan Informasi Geospasial / BIG"***, *"as-is"* disclaimer, and a strict prohibition against **selling raw data directly without value-added processing** (*"dilarang memperjualbelikan data mentah ini secara langsung tanpa memberikan nilai tambah"*). Note also that `data.go.id` labels the dataset `"Terbuka"` in the UI while its internal CKAN field stores `"isopen": false, "license_title": null`.

---

## 8. Raw and Processed Geospatial File Inventory

All new files created in Wave 3C.2:

1. [wilkerstat_kabupaten_2025_1_18.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson) — Preserved unmodified raw GeoJSON for all 15 Lampung Kabupaten/Kota (`2,007,605` B).
2. [bps_kode_relasi_regencies_18_2025_1.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_kode_relasi_regencies_18_2025_1.json) — Official BPS–Kemendagri 2025 Lampung Kabupaten/Kota crosswalk (`1,778` B).
3. [bps_kode_relasi_period_mapping.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_kode_relasi_period_mapping.json) — Official BPS–Kemendagri period bridging metadata (`1,213` B).
4. [bps_term_of_use_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/bps_term_of_use_id.txt) — Verbatim BPS Terms of Use (`5,205` B).
5. [big_open_data_terms_id.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/big_open_data_terms_id.txt) — Verbatim BIG Open Data Terms (`1,059` B).
6. [data_go_id_batas_kabkota_ar_2026_catalog_metadata.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/data_go_id_batas_kabkota_ar_2026_catalog_metadata.json) — Extracted CKAN/CSW metadata for `BATAS_KABKOTA_AR_2026` (`10,843` B).
7. [attribution.txt](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/attribution.txt) — Reusable Indonesian & English attribution statements (`1,350` B).
8. [source_urls.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/source_urls.json) — Complete record of blocked Priority 1–3 and acquired Priority 4 URLs (`1,360` B).
9. [geospatial_source_manifest.json](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/raw/geospatial/geospatial_source_manifest.json) — Required source provenance & integrity manifest (`5,183` B).
10. [wilkerstat_kabupaten_2025_1_18_repaired.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson) — Separate topologically repaired, RFC 7946–compliant copy (`1,675,630` B).
11. [geometry_repair_comparison.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/geometry_repair_comparison.csv) — Feature-by-feature before/after geometry repair metrics (`1,391` B).
12. [region_name_mapping.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/region_name_mapping.csv) — Explicit reviewed mapping between geospatial attributes, Kemendagri PUM names, and BPS dataset labels (`2,998` B).

---

## 9. SHA-256 Checksums

| File Path (Relative to `lampung-insight/`) | Size (Bytes) | SHA-256 Checksum |
|---|---:|---|
| `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` | `2,007,605` | `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d` |
| `data/raw/geospatial/geospatial_source_manifest.json` | `5,183` | `3ccf57f36aa5c448b100a2c4f6688f68bb91f9862ec653354d5ba9721bde4045` |
| `data/raw/geospatial/bps_kode_relasi_regencies_18_2025_1.json` | `1,778` | `3a45b69a6625e717e09c52742b40da9f988c3771d04b8b2f72ee977baa64920d` |
| `data/raw/geospatial/bps_kode_relasi_period_mapping.json` | `1,213` | `a254d71ceebce8aa1ccc284890afa7a929ebc45c29eb14a1c903da099d3074ca` |
| `data/raw/geospatial/bps_term_of_use_id.txt` | `5,205` | `e1c5f5a1ba3050d229f8fe9d638e437a26a6c784777529ce3d6a602ef66e631b` |
| `data/raw/geospatial/big_open_data_terms_id.txt` | `1,059` | `16a4cf1c08a39a9df1d94b62d160fed4cd0edbb1baea38b3affbe6bd5a9702f1` |
| `data/raw/geospatial/data_go_id_batas_kabkota_ar_2026_catalog_metadata.json` | `10,843` | `3dcedc2bf90a41555fe2beed46024f8a8d416efe70da1620a556daa7282cbaa8` |
| `data/raw/geospatial/attribution.txt` | `1,350` | `fab80301465cdedf4fc76d07e67b302af7b04b0b4e549bf799d4b45af5e7d491` |
| `data/raw/geospatial/source_urls.json` | `1,360` | `819abb0739b73764d8122851491c7b3711a9c0b3cc50c85a82e7816c5452dc84` |
| `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` | `1,675,630` | `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6` |
| `data/processed/geospatial/geometry_repair_comparison.csv` | `1,391` | `3bac8389d4817972d4addf998f270e41de273d7aff61f2d73cff842923d27c95` |
| `data/processed/geospatial/region_name_mapping.csv` | `2,998` | `935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3` |

---

## 10. Geometry Metadata

| Property | Raw Preserved File (`wilkerstat_kabupaten_2025_1_18.geojson`) | Repaired Copy (`wilkerstat_kabupaten_2025_1_18_repaired.geojson`) |
|---|---|---|
| GeoJSON Top-Level Type | `FeatureCollection` | `FeatureCollection` |
| Declared CRS | `urn:ogc:def:crs:EPSG::4326` (WGS 84) | `urn:ogc:def:crs:EPSG::4326` (WGS 84) |
| Feature Count | `15` | `15` |
| Geometry Type | `MultiPolygon` (all 15 features) | `MultiPolygon` (all 15 features) |
| Component Polygons | `86` | `101` (pinch-loops cleanly decomposed into OGC simple polygons) |
| Linear Rings (Exterior / Holes) | `94` (`86` exterior, `8` interior) | `108` (`101` exterior, `7` interior; 1 zero-area degenerate ring removed) |
| Total Coordinate Vertices | `106,708` | `89,010` |
| Coordinate Precision | 4 decimal places (`0.0001°` ≈ 11.1 m) | 4 decimal places (`0.0001°`; up to 8 dp at 16 noded crossings) |
| Spatial Extent `[minLon, minLat, maxLon, maxLat]` | `[103.5895, -6.1686, 105.9169, -3.7238]` | `[103.5895, -6.1686, 105.9169, -3.7238]` |
| Total WGS84 Geodesic Area | `33,633.39 km²` | `33,633.39 km²` (`Δ = +0.0029 km²`, `< 0.00001%`) |
| Feature Attributes | `kdprov`, `kdkab`, `nmprov`, `nmkab` | `kdprov`, `kdkab`, `nmprov`, `nmkab` |

---

## 11. Geographic Coverage

All 15 required administrative areas of Lampung Province are present, with zero missing regions, zero extra features from neighboring provinces (South Sumatra or Bengkulu), and zero duplicate regency/city records:

| No. | Required Target Region | `kdprov` | `kdkab` | Source `nmkab` | Kemendagri PUM (`2025`) | Polygons (Raw → Rep.) | Geodesic Area (`km²`) | Bounding Box `[minLon, minLat, maxLon, maxLat]` |
|---:|---|---|---|---|---|---:|---:|---|
| 1 | Lampung Barat | `18` | `01` | `LAMPUNG BARAT` | `18.04` | `1 → 1` | `2,230.61` | `[103.8180, -5.3724, 104.6334, -4.8030]` |
| 2 | Tanggamus | `18` | `02` | `TANGGAMUS` | `18.06` | `3 → 5` | `2,755.39` | `[104.3195, -5.9353, 105.1728, -5.0840]` |
| 3 | Lampung Selatan | `18` | `03` | `LAMPUNG SELATAN` | `18.01` | `30 → 36` | `2,229.93` | `[105.1101, -6.1686, 105.8276, -5.1749]` |
| 4 | Lampung Timur | `18` | `04` | `LAMPUNG TIMUR` | `18.07` | `1 → 2` | `3,861.87` | `[105.2806, -5.6212, 105.9020, -4.6198]` |
| 5 | Lampung Tengah | `18` | `05` | `LAMPUNG TENGAH` | `18.02` | `1 → 1` | `4,587.03` | `[104.5572, -5.2674, 105.8191, -4.4811]` |
| 6 | Lampung Utara | `18` | `06` | `LAMPUNG UTARA` | `18.03` | `1 → 1` | `2,517.39` | `[104.4957, -5.0889, 105.1270, -4.5279]` |
| 7 | Way Kanan | `18` | `07` | `WAY KANAN` | `18.08` | `1 → 1` | `3,635.34` | `[104.2873, -4.9550, 105.0677, -4.1916]` |
| 8 | Tulang Bawang | `18` | `08` | `TULANGBAWANG` | `18.05` | `1 → 2` | `3,105.13` | `[105.1559, -4.6849, 105.9169, -4.1108]` |
| 9 | Pesawaran | `18` | `09` | `PESAWARAN` | `18.09` | `36 → 36` | `1,309.22` | `[104.9342, -5.8403, 105.3954, -5.1220]` |
| 10 | Pringsewu | `18` | `10` | `PRINGSEWU` | `18.10` | `1 → 1` | `611.40` | `[104.7715, -5.5764, 105.0935, -5.1579]` |
| 11 | Mesuji | `18` | `11` | `MESUJI` | `18.11` | `1 → 1` | `2,195.01` | `[105.0429, -4.2269, 105.7599, -3.7238]` |
| 12 | Tulang Bawang Barat | `18` | `12` | `TULANG BAWANG BARAT` | `18.12` | `2 → 2` | `1,287.42` | `[104.9289, -4.7273, 105.2673, -4.1385]` |
| 13 | Pesisir Barat | `18` | `13` | `PESISIR BARAT` | `18.13` | `3 → 4` | `3,050.72` | `[103.5895, -5.9433, 104.6991, -4.7721]` |
| 14 | Kota Bandar Lampung | `18` | `71` | `BANDAR LAMPUNG` | `18.71` | `3 → 7` | `183.68` | `[105.1755, -5.5184, 105.3587, -5.3309]` |
| 15 | Kota Metro | `18` | `72` | `METRO` | `18.72` | `1 → 1` | `73.25` | `[105.2622, -5.1788, 105.3592, -5.0545]` |

---

## 12. Validation Results

### A. File Integrity
- **Status:** **PASS**
- `wilkerstat_kabupaten_2025_1_18.geojson` opens cleanly as UTF-8 JSON (`2,007,605` bytes), is non-empty, is not an HTML error page or truncated payload, has `totalFeatures == numberMatched == numberReturned == 15`, and has recorded SHA-256 `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d`.

### B. Geometry Structure (Raw vs Repaired)
- **Empty geometries:** `0`
- **Null geometries:** `0`
- **Unclosed linear rings:** `0`
- **Out-of-bounds / non-finite coordinates:** `0`
- **Raw topological findings (`wilkerstat_kabupaten_2025_1_18.geojson`):** Because BPS GeoServer rounds exported coordinates to `0.0001°` (~11.1 m), all 15 features contained consecutive duplicate vertices (`17,461` total), zero-area `0.0001°` backtrack spikes (`A → B → A`), pinch-vertices, `16` residual micro-segment crossings across 5 features, `1` degenerate zero-area interior ring in Lampung Selatan (`422` total raw segment-touch flags), and Shapefile-style clockwise exterior ring orientation (`86` CW exterior, `7` CCW non-zero holes).

### C. Administrative Coverage
- **Status:** **PASS (`COVERAGE VERIFIED`)**
- All 15 Lampung Kabupaten/Kota (`1801`–`1813`, `1871`, `1872`) exist; `0` missing; `0` non-Lampung features; `0` duplicate administrative codes or names.

### D. Geographic Sanity Checks (Beyond Coordinate Ranges)
- **Status:** **PASS**
- **WGS84 Authalic/Ellipsoidal Area Check:** Computed total land area across the 15 polygons is **`33,633.39 km²`**, matching official statutory Lampung Province area (~`33,570.26 km²` per Kepmendagri 2025) within **`0.19%`**. Individual municipalities also match official areas closely (e.g., Kota Metro `73.25 km²` vs ~`73.21 km²`; Kota Bandar Lampung `183.68 km²` vs ~`183.75 km²`; Pringsewu `611.40 km²` vs ~`617.19 km²`; Lampung Tengah largest at `4,587.03 km²`).
- **Insular & Relative Position Check:** MultiPolygon component counts accurately reflect Lampung's real geography: Pesawaran (`36` polygons covering Legundi, Pahawang, Kelagian, etc. in Teluk Lampung), Lampung Selatan (`30` raw / `36` simple polygons covering Sebesi, Sebuku, Krakatau archipelago in Sunda Strait), Pesisir Barat (`Pulau Pisang` + west Indian Ocean coast `minLon = 103.5895°`), Mesuji northernmost (`maxLat = -3.7238°` bordering South Sumatra), and Kota Metro (`[105.2622, -5.1788, 105.3592, -5.0545]`) properly situated between Lampung Tengah and Lampung Timur.

### E. Non-Destructive Geometry Repairs & Revalidation
Per Section 8E, the raw file was preserved untouched and a separate repaired copy was generated at [wilkerstat_kabupaten_2025_1_18_repaired.geojson](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson) (full metrics in [geometry_repair_comparison.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/geometry_repair_comparison.csv)):

1. **Operations Applied:** (a) Removed `17,461` consecutive duplicate vertices; (b) iteratively pruned zero-area `180°` backtrack spikes and removed `1` zero-area degenerate interior ring in Lampung Selatan; (c) noded `16` micro-segment crossings and split pinch-vertices into valid OGC simple polygon rings (`86 → 101` polygons); (d) normalized ring winding to RFC 7946 (`CCW` exterior rings, `CW` interior holes).
2. **Changed Feature Count:** `15` of `15` features updated.
3. **Revalidation Results on Repaired Copy:**
   - Consecutive duplicate vertices: **`0`** (down from `17,461`)
   - Unclosed rings: **`0`**
   - Ring self-intersections: **`0`** (down from `422`)
   - Exterior–interior ring intersections: **`0`**
   - Invalid geometries: **`0`**
   - Total geodesic area difference: **`+0.0029 km²`** across `33,633.39 km²` (max single-region difference `+0.00239 km²` on Bandar Lampung; `0.0000 km²` on 8 of 15 regions).

---

## 13. Region Name Mapping Results

Saved at [region_name_mapping.csv](file:///C:/Users/LENOVO/Downloads/UIN2/lampung-insight/data/processed/geospatial/region_name_mapping.csv). Every mapping was reviewed deterministically using 4-digit BPS administrative codes (`kdprov + kdkab`) cross-checked against `bps_kode_relasi_regencies_18_2025_1.json` and `lampung_insight_dataset.csv`—with **zero fuzzy matching** and **zero unmatched features**:

| `bps_kabkota_code` | `source_region_name` (`nmkab`) | `bps_region_name` (`lampung_insight_dataset.csv`) | `target_administrative_name` | `kemendagri_pum_code` | `mapping_rule` | `verification_status` |
|---|---|---|---|---|---|---|
| `1801` | `LAMPUNG BARAT` | `Lampung Barat` | `Lampung Barat` | `18.04` | `exact_bps_code_1801_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1802` | `TANGGAMUS` | `Tanggamus` | `Tanggamus` | `18.06` | `exact_bps_code_1802_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1803` | `LAMPUNG SELATAN` | `Lampung Selatan` | `Lampung Selatan` | `18.01` | `exact_bps_code_1803_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1804` | `LAMPUNG TIMUR` | `Lampung Timur` | `Lampung Timur` | `18.07` | `exact_bps_code_1804_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1805` | `LAMPUNG TENGAH` | `Lampung Tengah` | `Lampung Tengah` | `18.02` | `exact_bps_code_1805_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1806` | `LAMPUNG UTARA` | `Lampung Utara` | `Lampung Utara` | `18.03` | `exact_bps_code_1806_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1807` | `WAY KANAN` | `Way Kanan` | `Way Kanan` | `18.08` | `exact_bps_code_1807_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| **`1808`** | **`TULANGBAWANG`** | **`Tulang Bawang`** | **`Tulang Bawang`** | **`18.05`** | `explicit_bps_code_1808_orthographic_spacing_map (TULANGBAWANG -> Tulang Bawang)` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1809` | `PESAWARAN` | `Pesawaran` | `Pesawaran` | `18.09` | `exact_bps_code_1809_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1810` | `PRINGSEWU` | `Pringsewu` | `Pringsewu` | `18.10` | `exact_bps_code_1810_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1811` | `MESUJI` | `Mesuji` | `Mesuji` | `18.11` | `exact_bps_code_1811_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1812` | `TULANG BAWANG BARAT` | `Tulang Bawang Barat` | `Tulang Bawang Barat` | `18.12` | `exact_bps_code_1812_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| `1813` | `PESISIR BARAT` | `Pesisir Barat` | `Pesisir Barat` | `18.13` | `exact_bps_code_1813_case_normalized` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| **`1871`** | **`BANDAR LAMPUNG`** | **`Bandar Lampung`** | **`Kota Bandar Lampung`** | **`18.71`** | `explicit_bps_code_1871_municipality_label_reconciled (Kota Bandar Lampung / BANDAR LAMPUNG -> Bandar Lampung)` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |
| **`1872`** | **`METRO`** | **`Metro`** | **`Kota Metro`** | **`18.72`** | `explicit_bps_code_1872_municipality_label_reconciled (Kota Metro / METRO -> Metro)` | `VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK` |

**Special Naming Cases Noted:**
- **Bandar Lampung vs Kota Bandar Lampung (`1871`):** GeoJSON `nmkab` uses `BANDAR LAMPUNG`; BPS dataset `kabupaten_kota` uses `Bandar Lampung`; Kemendagri PUM (`18.71`) uses `KOTA BANDAR LAMPUNG`. Disambiguated cleanly via `kdkab = "71"` (urban municipality range `71–79`).
- **Metro vs Kota Metro (`1872`):** GeoJSON `nmkab` uses `METRO`; BPS dataset uses `Metro`; Kemendagri PUM (`18.72`) uses `KOTA METRO`. Disambiguated via `kdkab = "72"`.
- **Tulang Bawang (`1808`) vs Tulang Bawang Barat (`1812`):** GeoJSON `nmkab` omits the space in `TULANGBAWANG` (`1808`), whereas both BPS `kode-relasi` (`KAB. TULANG BAWANG`), Kemendagri (`18.05` `KABUPATEN TULANG BAWANG`), and `lampung_insight_dataset.csv` (`Tulang Bawang`) include the space; `TULANG BAWANG BARAT` (`1812`) includes spaces in all sources. Explicit mapping prevents join failure on `1808`.
- **Pesisir Barat (`1813`) & Way Kanan (`1807`):** Exact multi-word match after case normalization, confirmed by codes `1813` (`18.13`) and `1807` (`18.08`).

---

## 14. Known Limitations

1. **Primary BIG Service Still Upstream-Blocked:** `geoservices.big.go.id` remains non-responsive at the HTTP application layer (`45.4 s` read timeout after TLS 1.2 handshake), preventing direct comparison between BIG's `BATAS_KABKOTA_AR_2026` polygons and BPS's `kabupaten_2025_1` polygons.
2. **Unresolved BIG Catalog Edition Wording:** The `data.go.id` description of `BATAS_KABKOTA_AR_2026` still states *"edisi Juni 2026 (merupakan pemutakhiran dari ... bulan Desember tahun 2026)"* alongside CSW dates `2026-06-10`/`2026-06-12` and catalog date `2026-08-21`.
3. **Statistical Working Boundary vs Definitive Legal Boundary:** BPS `Peta Wilkerstat` (`kabupaten_2025_1`) is BPS's authoritative statistical enumeration/mapping boundary synchronized 1:1 with Kemendagri 2025 Kabupaten/Kota codes—ideal for thematic mapping of BPS socioeconomic indicators, but legally distinct from definitive administrative boundary demarcation (*batas wilayah administrasi definitif*) issued by Kemendagri/BIG.
4. **4-Decimal Coordinate Quantization (`0.0001°`):** Coordinates exported by BPS GeoServer have `0.0001°` (~11.1 m) precision. Downstream GIS joins and rendering in Wave 3D should use `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (which eliminates all grid-rounding spikes and self-intersections) while retaining `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` as the immutable archival master.

---

## 15. Dataset Integrity Results

Post-acquisition verification confirmed **zero modifications** to all protected BPS datasets, raw JSON extracts, specifications, and prior Wave reports, and **zero credentials or API keys** stored or exposed anywhere:

| Protected Project File | Verified SHA-256 Checksum | Baseline Match |
|---|---|---|
| `data/processed/lampung_insight_dataset.csv` | `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` | **EXACT MATCH** |
| `data/processed/kemiskinan_validation.csv` | `78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03` | **UNCHANGED** |
| `data/processed/rls_validation.csv` | `405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b` | **UNCHANGED** |
| `data/processed/ahh_validation.csv` | `d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b` | **UNCHANGED** |
| `data/raw/ahh/ahh_2021_2023_raw.json` | `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205` | **UNCHANGED** |
| `data/raw/ahh/ahh_2024_2025_raw.json` | `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652` | **UNCHANGED** |
| `data/raw/kemiskinan/kemiskinan_2021_2023_raw.json` | `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126` | **UNCHANGED** |
| `data/raw/kemiskinan/kemiskinan_2024_2025_raw.json` | `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b` | **UNCHANGED** |
| `data/raw/rls/rls_2021_2023_raw.json` | `a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96` | **UNCHANGED** |
| `data/raw/rls/rls_2024_2025_raw.json` | `939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989` | **UNCHANGED** |
| `BPS_WAVE_3A_VISUALIZATION_SPEC.md` | `7e587c924f67b01229c72b1b19f1cc1550b6ecdde413981a2d405895f9f843ee` | **UNCHANGED** |
| `BPS_WAVE_3B_VISUALIZATION_REPORT.md` | `e1ce110dc9ebf63949f9399a0240008febc2db83c4b302c575d111852006f2ad` | **UNCHANGED** |
| `BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md` | `29b16fdd83f614c8531f131c29678342531979d20fd51d1978414759435405cc` | **UNCHANGED** |
| `BPS_WAVE_3C_1S_SERVICE_ACCESS_REPORT.md` | `bca6af09b6f97025fb8c947c1778963865fa849a669837791049ef72959ac3d5` | **UNCHANGED** |

---

## 16. Final Status

- **Primary Candidate (`BIG BATAS_KABKOTA_AR_2026`):** **BLOCKED**
- **Official Fallback (`BPS WebGIS Wilkerstat kabupaten_2025_1`):** **SOURCE VERIFIED** · **SOURCE ACQUIRED** · **GEOMETRY VALIDATED** · **COVERAGE VERIFIED**
- **Wave 3C.2 Gate Status:** **SOURCE ACQUIRED — NEEDS REVIEW** (All 10 technical acceptance criteria satisfied via Priority 4 official BPS Geoportal boundaries; awaiting explicit user approval of the Priority 4 BPS Wilkerstat `2025_1` boundary source before initiating Wave 3D geographic join or choropleth generation.)
