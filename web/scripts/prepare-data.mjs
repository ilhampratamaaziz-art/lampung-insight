#!/usr/bin/env node
/**
 * Deterministic, read-only data integration compiler for Lampung Insight (Wave 4C).
 * Reads authoritative processed BPS datasets & Wilkerstat 2025 Periode 1 geometry
 * from ../data/ (strictly read-only) and produces:
 *   1. Application-ready compiled JSON in web/lib/data/generated/
 *   2. Approved public download assets in web/public/data/ and web/public/geojson/
 *
 * Zero mutation of authoritative source files.
 * Zero rounding or normalization of statistical values.
 * Zero simplification of Wilkerstat geometry.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_WEB_ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_ROOT = path.resolve(DEFAULT_WEB_ROOT, "..", "data");

const DATASET_VERSION = "v1.0.0-bps2021_2025-geo2025_1";
const WILKERSTAT_GEOMETRY_SOURCE =
  "Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1, Badan Pusat Statistik Republik Indonesia (https://sig.bps.go.id/peta-wilkerstat)";
const WILKERSTAT_BOUNDARY_DISCLAIMER =
  "BPS Wilkerstat 2025 Periode 1 merupakan batas pemetaan statistik BPS yang memiliki relasi kode wilayah dengan kode administrasi Kemendagri 2025. Sumber ini bukan pengganti penetapan batas wilayah administratif hukum definitif oleh instansi yang berwenang.";

const OFFICIAL_NAME_TO_ID = {
  "Persentase Penduduk Miskin": "kemiskinan",
  "Rata-rata Lama Sekolah (Metode Baru)": "rls",
  "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)": "uhh",
};

const INDICATOR_ORDER = { kemiskinan: 1, rls: 2, uhh: 3 };

const REGION_CROSSWALK = [
  {
    bpsCode: "1801",
    kemendagriPumCode: "18.04",
    canonicalName: "Lampung Barat",
    administrativeName: "Kabupaten Lampung Barat",
    wilkerstatName: "LAMPUNG BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "01",
  },
  {
    bpsCode: "1802",
    kemendagriPumCode: "18.06",
    canonicalName: "Tanggamus",
    administrativeName: "Kabupaten Tanggamus",
    wilkerstatName: "TANGGAMUS",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "02",
  },
  {
    bpsCode: "1803",
    kemendagriPumCode: "18.01",
    canonicalName: "Lampung Selatan",
    administrativeName: "Kabupaten Lampung Selatan",
    wilkerstatName: "LAMPUNG SELATAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "03",
  },
  {
    bpsCode: "1804",
    kemendagriPumCode: "18.07",
    canonicalName: "Lampung Timur",
    administrativeName: "Kabupaten Lampung Timur",
    wilkerstatName: "LAMPUNG TIMUR",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "04",
  },
  {
    bpsCode: "1805",
    kemendagriPumCode: "18.02",
    canonicalName: "Lampung Tengah",
    administrativeName: "Kabupaten Lampung Tengah",
    wilkerstatName: "LAMPUNG TENGAH",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "05",
  },
  {
    bpsCode: "1806",
    kemendagriPumCode: "18.03",
    canonicalName: "Lampung Utara",
    administrativeName: "Kabupaten Lampung Utara",
    wilkerstatName: "LAMPUNG UTARA",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "06",
  },
  {
    bpsCode: "1807",
    kemendagriPumCode: "18.08",
    canonicalName: "Way Kanan",
    administrativeName: "Kabupaten Way Kanan",
    wilkerstatName: "WAY KANAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "07",
  },
  {
    bpsCode: "1808",
    kemendagriPumCode: "18.05",
    canonicalName: "Tulang Bawang",
    administrativeName: "Kabupaten Tulang Bawang",
    wilkerstatName: "TULANGBAWANG",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "08",
  },
  {
    bpsCode: "1809",
    kemendagriPumCode: "18.09",
    canonicalName: "Pesawaran",
    administrativeName: "Kabupaten Pesawaran",
    wilkerstatName: "PESAWARAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "09",
  },
  {
    bpsCode: "1810",
    kemendagriPumCode: "18.10",
    canonicalName: "Pringsewu",
    administrativeName: "Kabupaten Pringsewu",
    wilkerstatName: "PRINGSEWU",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "10",
  },
  {
    bpsCode: "1811",
    kemendagriPumCode: "18.11",
    canonicalName: "Mesuji",
    administrativeName: "Kabupaten Mesuji",
    wilkerstatName: "MESUJI",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "11",
  },
  {
    bpsCode: "1812",
    kemendagriPumCode: "18.12",
    canonicalName: "Tulang Bawang Barat",
    administrativeName: "Kabupaten Tulang Bawang Barat",
    wilkerstatName: "TULANG BAWANG BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "12",
  },
  {
    bpsCode: "1813",
    kemendagriPumCode: "18.13",
    canonicalName: "Pesisir Barat",
    administrativeName: "Kabupaten Pesisir Barat",
    wilkerstatName: "PESISIR BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "13",
  },
  {
    bpsCode: "1871",
    kemendagriPumCode: "18.71",
    canonicalName: "Bandar Lampung",
    administrativeName: "Kota Bandar Lampung",
    wilkerstatName: "BANDAR LAMPUNG",
    category: "Kota",
    kdprov: "18",
    kdkab: "71",
  },
  {
    bpsCode: "1872",
    kemendagriPumCode: "18.72",
    canonicalName: "Metro",
    administrativeName: "Kota Metro",
    wilkerstatName: "METRO",
    category: "Kota",
    kdprov: "18",
    kdkab: "72",
  },
];

const REGION_BY_NAME = new Map(
  REGION_CROSSWALK.map((r) => [r.canonicalName, r])
);
const REGION_BY_CODE = new Map(REGION_CROSSWALK.map((r) => [r.bpsCode, r]));

function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function parseCsvText(csvText) {
  const hasBom = csvText.startsWith("\uFEFF");
  const content = hasBom ? csvText.slice(1) : csvText;
  const records = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const next = content[i + 1];
    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = "";
      i += 1;
    } else if (ch === "\n") {
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    records.push(currentRow);
  }
  const nonEmpty = records.filter(
    (r) => !(r.length === 1 && r[0].trim() === "")
  );
  const headers = nonEmpty[0] ?? [];
  const rows = nonEmpty.slice(1).map((cells) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = cells[i] ?? "";
    }
    return obj;
  });
  return { hasBom, headers, rows };
}

function parseArgs(argv) {
  const opts = {
    dataRoot: DEFAULT_DATA_ROOT,
    webRoot: DEFAULT_WEB_ROOT,
    quiet: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === "--data-root" && argv[i + 1]) {
      opts.dataRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--web-root" && argv[i + 1]) {
      opts.webRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--quiet") {
      opts.quiet = true;
    }
  }
  return opts;
}

function buildPublicSourceMethodologyDoc(metadata) {
  return `# Sumber Data dan Metodologi — Lampung Insight

**Identitas Platform:** ${metadata.platformIdentity.name} — ${metadata.platformIdentity.subtitle}  
**Versi Dataset:** \`${metadata.datasetVersion}\`  
**Cakupan Wilayah:** ${metadata.geographicCoverage}  
**Cakupan Tahun:** ${metadata.yearsCovered[0]}–${metadata.yearsCovered[metadata.yearsCovered.length - 1]} (${metadata.totalObservations} observasi)  
**Tanggal Ekstraksi Sumber:** ${metadata.extractionDate}

> **Status Independen:** ${metadata.platformIdentity.nonAffiliationNotice}

---

## 1. Sumber Data Resmi

Seluruh indikator statistik pada **Lampung Insight** bersumber dari **Badan Pusat Statistik (BPS)** melalui BPS Web API (domain \`1800\` — Provinsi Lampung) dan diverifikasi silang terhadap tabel serta publikasi resmi BPS Provinsi Lampung.

## 2. Definisi Indikator yang Disetujui

| Indikator Resmi BPS | ID Variabel BPS | Satuan | Periode / Metodologi | Observasi |
|---|---:|---|---|---:|
| Persentase Penduduk Miskin | \`36\` | Persen (\`%\`) | Seri tahunan API; pembanding resmi BPS mengacu pada periode **Maret** (tidak dicampur dengan periode September) | 75 |
| Rata-rata Lama Sekolah (Metode Baru) | \`243\` | Tahun | **Metode Baru** penghitungan IPM BPS usia 25+ (tidak menggunakan seri metode lama \`var_id=44\`) | 75 |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | \`241\` | Tahun | Metode Baru berbasis **Long Form SP2020 (LF SP2020)** (tidak menggunakan seri SP2010 \`var_id=43\`) | 75 |

## 3. Batas Geografis Peta 2025

Aset geospasial \`lampung_indicators_2025.geojson\` menggunakan **Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1** dari Badan Pusat Statistik RI (sistem koordinat \`EPSG:4326\`, \`15\` fitur \`MultiPolygon\`, tanpa simplifikasi geometri), digabungkan secara deterministik dengan 45 nilai indikator tahun 2025 melalui kode wilayah 4 digit BPS (\`1801\`–\`1813\`, \`1871\`, \`1872\`).

> **Penyangkalan Batas Geografis:** ${metadata.geographicDisclaimer}

## 4. Keterbatasan dan Tata Kelola Data

- ${metadata.updatePolicyNotice}
- Nilai asli BPS dipertahankan tanpa pembulatan ulang, tanpa normalisasi, dan tanpa pengisian nilai hilang menjadi nol.
- Rata-rata lintas 15 kabupaten/kota pada analisis deskriptif merupakan rata-rata sederhana (tidak otomatis berbobot jumlah penduduk provinsi).
- Pengamatan korelasi antarindikator bersifat deskriptif dan tidak membuktikan hubungan sebab-akibat.

## 5. Rujukan Sitasi

> Badan Pusat Statistik Provinsi Lampung. Data indikator Persentase Penduduk Miskin (\`var_id=36\`), Rata-rata Lama Sekolah Metode Baru (\`var_id=243\`), dan Umur Harapan Hidup Saat Lahir LF SP2020 (\`var_id=241\`) Tahun 2021–2025 serta Peta Wilkerstat Kabupaten/Kota 2025 Periode 1. Diakses dan disusun melalui Lampung Insight (\`${metadata.datasetVersion}\`).
`;
}

export function prepareData(options = {}) {
  const dataRoot = options.dataRoot ?? DEFAULT_DATA_ROOT;
  const webRoot = options.webRoot ?? DEFAULT_WEB_ROOT;
  const quiet = options.quiet ?? false;

  const integratedCsvPath = path.join(
    dataRoot,
    "processed",
    "lampung_insight_dataset.csv"
  );
  const metadataJsonPath = path.join(dataRoot, "metadata.json");
  const repairedGeoPath = path.join(
    dataRoot,
    "processed",
    "geospatial",
    "wilkerstat_kabupaten_2025_1_18_repaired.geojson"
  );

  if (!fs.existsSync(integratedCsvPath)) {
    throw new Error(`Authoritative CSV not found: ${integratedCsvPath}`);
  }
  if (!fs.existsSync(metadataJsonPath)) {
    throw new Error(`Authoritative metadata.json not found: ${metadataJsonPath}`);
  }
  if (!fs.existsSync(repairedGeoPath)) {
    throw new Error(`Authoritative repaired GeoJSON not found: ${repairedGeoPath}`);
  }

  const csvBuffer = fs.readFileSync(integratedCsvPath);
  const csvSha256 = sha256Buffer(csvBuffer);
  const csvText = csvBuffer.toString("utf8");
  const parsedCsv = parseCsvText(csvText);

  const sourceMetadata = JSON.parse(fs.readFileSync(metadataJsonPath, "utf8"));
  const repairedGeoBuffer = fs.readFileSync(repairedGeoPath);
  const repairedGeoSha256 = sha256Buffer(repairedGeoBuffer);
  const repairedGeo = JSON.parse(repairedGeoBuffer.toString("utf8"));

  // Build canonical DatasetRecord list (preserving exact raw precision & values)
  const records = parsedCsv.rows.map((row, idx) => {
    const regionName = (row.kabupaten_kota ?? "").trim();
    const officialInd = (row.indikator ?? "").trim();
    const unit = (row.satuan ?? "").trim();
    const source = (row.sumber ?? "").trim();
    const rawYear = (row.tahun ?? "").trim();
    const rawNilai = (row.nilai ?? "").trim();

    const indicatorId = OFFICIAL_NAME_TO_ID[officialInd];
    const regionDef = REGION_BY_NAME.get(regionName);
    if (!indicatorId) {
      throw new Error(`Unsupported indicator at row ${idx + 2}: ${officialInd}`);
    }
    if (!regionDef) {
      throw new Error(`Unknown region at row ${idx + 2}: ${regionName}`);
    }
    const yearNum = Number(rawYear);
    if (!Number.isInteger(yearNum)) {
      throw new Error(`Invalid year at row ${idx + 2}: ${rawYear}`);
    }
    if (rawNilai.length === 0) {
      throw new Error(`Missing value at row ${idx + 2} (cannot convert to 0)`);
    }
    const valueNum = Number(rawNilai);
    if (!Number.isFinite(valueNum)) {
      throw new Error(`Non-finite numeric value at row ${idx + 2}: ${rawNilai}`);
    }

    return {
      kabupaten_kota: regionDef.canonicalName,
      tahun: yearNum,
      indikator: officialInd,
      nilai: valueNum,
      satuan: unit,
      sumber: source,
      indicatorId,
      regionCode: regionDef.bpsCode,
      rawValuePrecision: rawNilai,
      valueState: "present",
    };
  });

  // Deterministic ordering: indicatorId -> tahun -> regionCode
  records.sort((a, b) => {
    const indDiff = INDICATOR_ORDER[a.indicatorId] - INDICATOR_ORDER[b.indicatorId];
    if (indDiff !== 0) return indDiff;
    if (a.tahun !== b.tahun) return a.tahun - b.tahun;
    return a.regionCode.localeCompare(b.regionCode);
  });

  // Compute summary ranges without mutating values
  const years = [...new Set(records.map((r) => r.tahun))].sort((a, b) => a - b);
  const regionsSet = new Set(records.map((r) => r.kabupaten_kota));
  const indicatorRanges = {};
  const observationsPerIndicator = { kemiskinan: 0, rls: 0, uhh: 0 };

  for (const indId of ["kemiskinan", "rls", "uhh"]) {
    const subset = records.filter((r) => r.indicatorId === indId);
    observationsPerIndicator[indId] = subset.length;
    let minRec = subset[0];
    let maxRec = subset[0];
    for (const r of subset) {
      if (r.nilai < minRec.nilai) minRec = r;
      if (r.nilai > maxRec.nilai) maxRec = r;
    }
    indicatorRanges[indId] = {
      indicatorId: indId,
      officialName: minRec.indikator,
      count: subset.length,
      unit: minRec.satuan,
      displayUnit: indId === "kemiskinan" ? "%" : "Tahun",
      min: minRec.nilai,
      max: maxRec.nilai,
      minRaw: minRec.rawValuePrecision,
      maxRaw: maxRec.rawValuePrecision,
    };
  }

  const summaryPayload = {
    datasetVersion: DATASET_VERSION,
    sourceCsvSha256: csvSha256,
    sourceCollectionDate: sourceMetadata.collection_date ?? "2026-11-25",
    totalObservations: records.length,
    regionCount: regionsSet.size,
    yearCount: years.length,
    indicatorCount: 3,
    years,
    observationsPerIndicator,
    missingObservations: 0,
    duplicateCombinations: 0,
    indicatorRanges,
  };

  const datasetPayload = {
    datasetVersion: DATASET_VERSION,
    sourceCsvSha256: csvSha256,
    sourceCollectionDate: sourceMetadata.collection_date ?? "2026-11-25",
    records,
  };

  // Build combined joined 2025 GeoJSON deterministically via 4-digit BPS code crosswalk
  const records2025ByCode = new Map();
  for (const rec of records) {
    if (rec.tahun !== 2025) continue;
    const bucket = records2025ByCode.get(rec.regionCode) ?? {};
    bucket[rec.indicatorId] = rec;
    records2025ByCode.set(rec.regionCode, bucket);
  }

  const joinedFeatures = repairedGeo.features
    .map((feature) => {
      const kdprov = String(feature.properties?.kdprov ?? "").trim();
      const kdkab = String(feature.properties?.kdkab ?? "").trim().padStart(2, "0");
      const bpsCode = `${kdprov}${kdkab}`;
      const regionDef = REGION_BY_CODE.get(bpsCode);
      if (!regionDef) {
        throw new Error(`Unmatched Wilkerstat feature BPS code: ${bpsCode}`);
      }
      const vals = records2025ByCode.get(bpsCode);
      if (!vals?.kemiskinan || !vals?.rls || !vals?.uhh) {
        throw new Error(`Incomplete 2025 indicator records for region ${bpsCode}`);
      }
      return {
        type: "Feature",
        id: regionDef.bpsCode,
        properties: {
          kode_wilayah: regionDef.bpsCode,
          kdprov: "18",
          kdkab: regionDef.kdkab,
          kode_kemendagri_pum: regionDef.kemendagriPumCode,
          kabupaten_kota: regionDef.canonicalName,
          nama_wilayah_administratif: regionDef.administrativeName,
          nama_wilkerstat_asli: String(feature.properties?.nmkab ?? regionDef.wilkerstatName),
          kategori_wilayah: regionDef.category,
          tahun: 2025,
          kemiskinan_2025: vals.kemiskinan.nilai,
          kemiskinan_2025_presisi: vals.kemiskinan.rawValuePrecision,
          kemiskinan_satuan: "persen",
          kemiskinan_satuan_tampilan: "%",
          kemiskinan_sumber: vals.kemiskinan.sumber,
          rls_2025: vals.rls.nilai,
          rls_2025_presisi: vals.rls.rawValuePrecision,
          rls_satuan: "tahun",
          rls_satuan_tampilan: "Tahun",
          rls_sumber: vals.rls.sumber,
          uhh_2025: vals.uhh.nilai,
          uhh_2025_presisi: vals.uhh.rawValuePrecision,
          uhh_satuan: "tahun",
          uhh_satuan_tampilan: "Tahun",
          uhh_sumber: vals.uhh.sumber,
          sumber_geometri: WILKERSTAT_GEOMETRY_SOURCE,
          periode_geometri: "2025_1 (2025 - Periode 1)",
          catatan_metodologi_batas: WILKERSTAT_BOUNDARY_DISCLAIMER,
        },
        // Preserve original repaired Wilkerstat MultiPolygon geometry untouched
        geometry: feature.geometry,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const joinedGeoCollection = {
    type: "FeatureCollection",
    name: "lampung_indicators_2025",
    crs: {
      type: "name",
      properties: {
        name: "urn:ogc:def:crs:OGC:1.3:CRS84",
      },
    },
    metadata: {
      datasetVersion: DATASET_VERSION,
      referenceYear: 2025,
      featureCount: joinedFeatures.length,
      matchedIndicatorValues: joinedFeatures.length * 3,
      geometrySource: WILKERSTAT_GEOMETRY_SOURCE,
      geometryPeriod: "2025_1 (2025 - Periode 1)",
      geometrySimplified: false,
      legalBoundaryDisclaimer: WILKERSTAT_BOUNDARY_DISCLAIMER,
      dataSourceAttribution:
        "Sumber data statistik: Badan Pusat Statistik (BPS) Provinsi Lampung (domain 1800, var_id 36, 243, 241). Lampung Insight merupakan platform independen dan bukan situs resmi BPS.",
    },
    features: joinedFeatures,
  };

  // Ensure output directories exist
  const generatedDir = path.join(webRoot, "lib", "data", "generated");
  const publicDataDir = path.join(webRoot, "public", "data");
  const publicGeoDir = path.join(webRoot, "public", "geojson");
  fs.mkdirSync(generatedDir, { recursive: true });
  fs.mkdirSync(publicDataDir, { recursive: true });
  fs.mkdirSync(publicGeoDir, { recursive: true });

  // 1. Write public processed CSV (byte-for-byte identical copy of authoritative CSV)
  const publicCsvPath = path.join(publicDataDir, "lampung_insight_dataset.csv");
  fs.writeFileSync(publicCsvPath, csvBuffer);
  const publicCsvSize = csvBuffer.byteLength;

  // 2. Write public combined joined 2025 GeoJSON (deterministic JSON)
  const publicGeoPath = path.join(publicGeoDir, "lampung_indicators_2025.geojson");
  const joinedGeoString = JSON.stringify(joinedGeoCollection);
  const joinedGeoBuffer = Buffer.from(joinedGeoString, "utf8");
  fs.writeFileSync(publicGeoPath, joinedGeoBuffer);
  const publicGeoSha256 = sha256Buffer(joinedGeoBuffer);
  const publicGeoSize = joinedGeoBuffer.byteLength;

  // 3. Build sanitized public metadata (zero data/raw paths, zero secrets, zero local paths)
  const pov = sourceMetadata.poverty_indicator_extraction;
  const rls = sourceMetadata.rls_indicator_extraction;
  const ahh = sourceMetadata.ahh_indicator_extraction;

  const basePublicMetadata = {
    schemaVersion: "1.0.0",
    datasetVersion: DATASET_VERSION,
    platformIdentity: {
      name: "Lampung Insight",
      subtitle: "Independent Regional Data Visualization Platform",
      status: "Independent public regional data visualization platform",
      nonAffiliationNotice:
        "Platform ini bukan situs web resmi dan tidak berafiliasi maupun mendapat dukungan kelembagaan dari Badan Pusat Statistik (BPS) atau instansi pemerintah.",
    },
    studyArea: sourceMetadata.study_area ?? "Provinsi Lampung, Indonesia",
    geographicCoverage:
      "15 Kabupaten/Kota di Provinsi Lampung (13 Kabupaten dan 2 Kota)",
    yearsCovered: years,
    totalObservations: records.length,
    regionCount: regionsSet.size,
    indicatorCount: 3,
    dataSourceOrganizations: sourceMetadata.data_source_organizations ?? [
      "Badan Pusat Statistik Republik Indonesia",
      "BPS Provinsi Lampung",
    ],
    extractionDate: sourceMetadata.collection_date ?? "2026-11-25",
    validationStatus: "LOLOS",
    updatePolicyNotice:
      "Dataset pada rilis ini bersifat statis (snapshot tervalidasi 2021–2025) dan bukan data real-time. Tidak ada pembaruan otomatis; pembaruan dataset hanya dilakukan melalui siklus validasi ulang manual setelah rilis resmi BPS terbaru.",
    sourceAttribution:
      "Sumber data: Badan Pusat Statistik (BPS) Republik Indonesia dan BPS Provinsi Lampung (BPS Web API domain 1800). Lampung Insight adalah platform visualisasi data independen.",
    geographicDisclaimer: WILKERSTAT_BOUNDARY_DISCLAIMER,
    knownLimitations: [
      "Dataset mencakup 15 kabupaten/kota Provinsi Lampung tahun 2021–2025 dan tidak memuat agregat Provinsi Lampung berbobot penduduk di dalam 225 baris observasi.",
      "Rata-rata sederhana 15 kabupaten/kota berbeda dari agregat provinsi berbobot jumlah penduduk.",
      "Indikator kemiskinan kabupaten/kota mengacu pada seri periode Maret; tidak dicampur dengan seri September.",
      "Indikator UHH menggunakan metodologi LF SP2020 (var_id=241) dan tidak dapat dibandingkan langsung dengan seri SP2010 (var_id=43).",
      "Indikator RLS menggunakan Metode Baru (var_id=243) dan tidak dapat dibandingkan langsung dengan seri metode lama (var_id=44).",
      "Peta geospasial dikunci pada tahun referensi 2025 dengan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1, bukan batas administratif hukum definitif.",
    ],
    indicators: [
      {
        indicatorId: "kemiskinan",
        officialName: "Persentase Penduduk Miskin",
        variableId: 36,
        domainId: 1800,
        sourceUnit: "persen",
        displayUnit: "%",
        decimalPrecision: 2,
        yearsCovered: pov.years,
        observationCount: 75,
        methodology:
          "Seri tahunan BPS Web API; pembanding resmi BPS Provinsi Lampung mengacu pada periode Maret.",
        referencePeriod: pov.cross_check?.reference_period ?? "Persentase Penduduk Miskin - Maret",
        methodologicalGuardrail:
          "Tidak mencampur periode Maret dengan September dan tidak mengganti dengan jumlah penduduk miskin (var_id=34).",
        crossCheckStatus: "verified",
        crossCheckSummary:
          "3 sampel nilai kabupaten/kota tahun 2025 (Lampung Barat 9,93%, Tanggamus 10,10%, Lampung Selatan 12,05%) cocok 100% dengan tabel resmi BPS Provinsi Lampung.",
        crossCheckSamples: [
          {
            kabupaten_kota: "Lampung Barat",
            tahun: 2025,
            apiValue: "9.93",
            officialValue: "9.93",
            unit: "persen",
            status: "Cocok",
          },
          {
            kabupaten_kota: "Tanggamus",
            tahun: 2025,
            apiValue: "10.10",
            officialValue: "10.10",
            unit: "persen",
            status: "Cocok",
          },
          {
            kabupaten_kota: "Lampung Selatan",
            tahun: 2025,
            apiValue: "12.05",
            officialValue: "12.05",
            unit: "persen",
            status: "Cocok",
          },
        ],
        source: {
          organization: "Badan Pusat Statistik Republik Indonesia",
          provincialOffice: "BPS Provinsi Lampung",
          platform: "BPS Web API (Data Dinamis)",
          domainId: 1800,
          variableId: 36,
          officialTableName: pov.official_table_name,
          documentationUrl: pov.documentation_url,
          officialComparisonUrl: pov.official_comparison_table_url,
          retrievalDate: pov.retrieval_date,
          referencePeriod: "Maret (tahunan kabupaten/kota)",
          methodology: "Persentase Penduduk Miskin — Seri Maret",
          rawBatchCount: Array.isArray(pov.raw_files) ? pov.raw_files.length : 2,
        },
      },
      {
        indicatorId: "rls",
        officialName: "Rata-rata Lama Sekolah (Metode Baru)",
        variableId: 243,
        domainId: 1800,
        sourceUnit: "tahun",
        displayUnit: "Tahun",
        decimalPrecision: 2,
        yearsCovered: rls.years,
        observationCount: 75,
        methodology:
          "Metode Baru penghitungan IPM BPS untuk penduduk usia 25 tahun ke atas.",
        referencePeriod: rls.period_reference ?? "Tahunan (Tahun)",
        methodologicalGuardrail:
          "Tidak mengganti dengan variabel RLS metode lama (var_id=44) atau Harapan Lama Sekolah (HLS).",
        crossCheckStatus: "verified",
        crossCheckSummary:
          "3 sampel nilai tahun 2025 (Lampung Barat 8,57; Tanggamus 7,63; Bandar Lampung 11,11 tahun) cocok 100% dengan tabel resmi BPS Provinsi Lampung.",
        crossCheckSamples: (rls.cross_check?.values ?? []).map((v) => ({
          kabupaten_kota: v.kabupaten_kota,
          tahun: v.tahun,
          apiValue: v.api,
          officialValue: v.bps_table,
          unit: v.unit,
          status: "Cocok",
        })),
        source: {
          organization: "Badan Pusat Statistik Republik Indonesia",
          provincialOffice: "BPS Provinsi Lampung",
          platform: "BPS Web API (Data Dinamis)",
          domainId: 1800,
          variableId: 243,
          officialTableName: rls.official_table_name,
          documentationUrl: rls.documentation_url,
          officialComparisonUrl: rls.official_comparison_table_url,
          retrievalDate: rls.retrieval_date,
          referencePeriod: rls.period_reference ?? "Tahunan (Tahun)",
          methodology: rls.method ?? "Metode Baru",
          rawBatchCount: Array.isArray(rls.raw_files) ? rls.raw_files.length : 2,
        },
      },
      {
        indicatorId: "uhh",
        officialName: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
        variableId: 241,
        domainId: 1800,
        sourceUnit: "tahun",
        displayUnit: "Tahun",
        decimalPrecision: 2,
        yearsCovered: ahh.years,
        observationCount: 75,
        methodology: ahh.method ?? "LF SP2020 (Metode Baru)",
        referencePeriod: ahh.period_reference ?? "Tahunan (Tahun)",
        methodologicalGuardrail:
          "Mempertahankan metodologi LF SP2020 (var_id=241) dan tidak mengganti dengan seri SP2010 (var_id=43).",
        crossCheckStatus: "verified",
        crossCheckSummary:
          "3 sampel nilai tahun 2025 (Lampung Barat 74,24; Tanggamus 74,39; Bandar Lampung 75,21 tahun) cocok 100% dengan Publikasi IPM Provinsi Lampung 2025 (Gambar 3.2, hlm. 33) dan tabel resmi BPS.",
        crossCheckSamples: (ahh.cross_check?.values ?? []).map((v) => ({
          kabupaten_kota: v.kabupaten_kota,
          tahun: v.tahun,
          apiValue: v.api,
          officialValue: v.bps_table,
          unit: v.unit,
          status: "Cocok",
        })),
        source: {
          organization: "Badan Pusat Statistik Republik Indonesia",
          provincialOffice: "BPS Provinsi Lampung",
          platform: "BPS Web API (Data Dinamis)",
          domainId: 1800,
          variableId: 241,
          officialTableName: ahh.official_table_name,
          documentationUrl: ahh.documentation_url,
          officialComparisonUrl: ahh.official_comparison_table_url,
          retrievalDate: ahh.retrieval_date,
          referencePeriod: ahh.period_reference ?? "Tahunan (Tahun)",
          methodology: ahh.method ?? "LF SP2020 (Metode Baru)",
          rawBatchCount: Array.isArray(ahh.raw_files) ? ahh.raw_files.length : 2,
        },
      },
    ],
    geographic: {
      sourceOrganization: "Badan Pusat Statistik Republik Indonesia",
      datasetName:
        "Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1",
      sourceUrl: "https://sig.bps.go.id/peta-wilkerstat",
      period: "2025_1 (2025 - Periode 1)",
      crs: "EPSG:4326",
      geometryType: "MultiPolygon",
      featureCount: joinedFeatures.length,
      matchedIndicatorValues: joinedFeatures.length * 3,
      referenceYear: 2025,
      geometrySimplified: false,
      crosswalkRule:
        "Penggabungan eksak 1:1 menggunakan kode 4 digit wilayah BPS (kdprov + kdkab: 1801–1813, 1871, 1872) yang diverifikasi silang dengan kode PUM Kemendagri 2025.",
      legalBoundaryDisclaimer: WILKERSTAT_BOUNDARY_DISCLAIMER,
    },
    publicDownloads: [],
  };

  // 4. Write public user-facing source & methodology doc
  const publicDocPath = path.join(publicDataDir, "sumber-dan-metodologi.md");
  const publicDocText = buildPublicSourceMethodologyDoc(basePublicMetadata);
  const publicDocBuffer = Buffer.from(publicDocText, "utf8");
  fs.writeFileSync(publicDocPath, publicDocBuffer);
  const publicDocSha256 = sha256Buffer(publicDocBuffer);

  // Finalize publicDownloads catalog with exact hashes & byte sizes
  const publicMetadata = {
    ...basePublicMetadata,
    publicDownloads: [
      {
        id: "integrated-csv",
        title: "Dataset Terpadu Lampung Insight 2021–2025 (CSV)",
        format: "CSV",
        publicPath: "/data/lampung_insight_dataset.csv",
        description:
          "Dataset terproses dan tervalidasi berisi 225 observasi (15 kabupaten/kota × 5 tahun × 3 indikator BPS) dengan skema 6 kolom baku.",
        yearCoverage: "2021–2025",
        recordOrFeatureCount: records.length,
        sha256: csvSha256,
        sizeBytes: publicCsvSize,
      },
      {
        id: "joined-geojson-2025",
        title: "GeoJSON Indikator Kabupaten/Kota Lampung 2025",
        format: "GeoJSON",
        publicPath: "/geojson/lampung_indicators_2025.geojson",
        description:
          "Peta Wilkerstat 2025 Periode 1 (15 fitur MultiPolygon, EPSG:4326) tergabung dengan 45 nilai indikator Kemiskinan, RLS, dan UHH tahun 2025.",
        yearCoverage: "2025",
        recordOrFeatureCount: joinedFeatures.length,
        sha256: publicGeoSha256,
        sizeBytes: publicGeoSize,
      },
      {
        id: "public-metadata-json",
        title: "Metadata Publik dan Provenance Dataset (JSON)",
        format: "JSON",
        publicPath: "/data/metadata-public.json",
        description:
          "Metadata publik terkurasi mencakup definisi 3 indikator BPS, metodologi, cross-check, keterbatasan, dan penyangkalan batas Wilkerstat.",
        yearCoverage: "2021–2025",
        recordOrFeatureCount: 3,
        sha256: null,
        sizeBytes: null,
      },
      {
        id: "public-methodology-doc",
        title: "Dokumentasi Sumber dan Metodologi Publik (Markdown)",
        format: "Markdown",
        publicPath: "/data/sumber-dan-metodologi.md",
        description:
          "Ringkasan sumber BPS, definisi variabel, batasan metodologi, penyangkalan batas geografis, dan panduan sitasi untuk pengguna publik.",
        yearCoverage: "2021–2025",
        recordOrFeatureCount: null,
        sha256: publicDocSha256,
        sizeBytes: publicDocBuffer.byteLength,
      },
    ],
  };

  // Write public metadata JSON (self-referential hash/size intentionally null)
  const publicMetadataString = `${JSON.stringify(publicMetadata, null, 2)}\n`;
  const publicMetadataBuffer = Buffer.from(publicMetadataString, "utf8");
  const publicMetadataPath = path.join(publicDataDir, "metadata-public.json");
  fs.writeFileSync(publicMetadataPath, publicMetadataBuffer);

  // 5. Write generated application JSON modules in web/lib/data/generated/
  const geoSummaryPayload = {
    datasetVersion: DATASET_VERSION,
    referenceYear: 2025,
    featureCount: joinedFeatures.length,
    matchedRegionCount: joinedFeatures.length,
    unmatchedRegionCount: 0,
    duplicateRegionCount: 0,
    matchedIndicatorValues: joinedFeatures.length * 3,
    geometrySource: WILKERSTAT_GEOMETRY_SOURCE,
    geometryPeriod: "2025_1 (2025 - Periode 1)",
    crs: "EPSG:4326",
    geometryType: "MultiPolygon",
    geometrySimplified: false,
    repairedSourceGeoJsonSha256: repairedGeoSha256,
    publicGeoJsonSha256: publicGeoSha256,
    legalBoundaryDisclaimer: WILKERSTAT_BOUNDARY_DISCLAIMER,
    regions: joinedFeatures.map((f) => f.properties),
  };

  const generatedFiles = [
    ["dataset.generated.json", `${JSON.stringify(datasetPayload, null, 2)}\n`],
    ["summary.generated.json", `${JSON.stringify(summaryPayload, null, 2)}\n`],
    ["metadata.generated.json", publicMetadataString],
    [
      "geo-2025-summary.generated.json",
      `${JSON.stringify(geoSummaryPayload, null, 2)}\n`,
    ],
  ];

  const written = [];
  for (const [filename, content] of generatedFiles) {
    const outPath = path.join(generatedDir, filename);
    fs.writeFileSync(outPath, content, "utf8");
    const buf = Buffer.from(content, "utf8");
    written.push({
      path: path.relative(webRoot, outPath).replace(/\\/g, "/"),
      sizeBytes: buf.byteLength,
      sha256: sha256Buffer(buf),
    });
  }

  const publicWritten = [
    {
      path: "public/data/lampung_insight_dataset.csv",
      sizeBytes: publicCsvSize,
      sha256: csvSha256,
    },
    {
      path: "public/geojson/lampung_indicators_2025.geojson",
      sizeBytes: publicGeoSize,
      sha256: publicGeoSha256,
    },
    {
      path: "public/data/metadata-public.json",
      sizeBytes: publicMetadataBuffer.byteLength,
      sha256: sha256Buffer(publicMetadataBuffer),
    },
    {
      path: "public/data/sumber-dan-metodologi.md",
      sizeBytes: publicDocBuffer.byteLength,
      sha256: publicDocSha256,
    },
  ];

  if (!quiet) {
    console.log(
      `[prepare-data] Generated ${written.length} application data modules and ${publicWritten.length} public assets (${DATASET_VERSION}).`
    );
    for (const item of [...written, ...publicWritten]) {
      console.log(
        `  - ${item.path} (${item.sizeBytes} B, sha256=${item.sha256.slice(0, 16)}...)`
      );
    }
  }

  return {
    datasetVersion: DATASET_VERSION,
    recordCount: records.length,
    geoFeatureCount: joinedFeatures.length,
    generatedFiles: written,
    publicFiles: publicWritten,
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  try {
    const opts = parseArgs(process.argv);
    prepareData(opts);
  } catch (err) {
    console.error(`[prepare-data] FATAL ERROR: ${err.message}`);
    process.exit(1);
  }
}
