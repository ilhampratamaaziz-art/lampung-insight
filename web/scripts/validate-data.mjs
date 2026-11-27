#!/usr/bin/env node
/**
 * Fail-closed Pre-Build Validation Runner for Lampung Insight (Wave 4C).
 * Executes all 8 approved validation gates automatically before `next build`.
 *
 * Exit code:
 *   0 -> All 8 gates PASSED
 *   1 -> One or more gates FAILED (stops production build immediately)
 *
 * Supports `--data-root <dir>` and `--web-root <dir>` for isolated negative testing
 * without ever mutating authoritative source files.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_WEB_ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_ROOT = path.resolve(DEFAULT_WEB_ROOT, "..", "data");

const CANONICAL_CSV_HEADERS = [
  "kabupaten_kota",
  "tahun",
  "indikator",
  "nilai",
  "satuan",
  "sumber",
];

const APPROVED_YEARS = [2021, 2022, 2023, 2024, 2025];

const INDICATOR_SPECS = {
  "Persentase Penduduk Miskin": {
    id: "kemiskinan",
    varId: "36",
    unit: "persen",
  },
  "Rata-rata Lama Sekolah (Metode Baru)": {
    id: "rls",
    varId: "243",
    unit: "tahun",
  },
  "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)": {
    id: "uhh",
    varId: "241",
    unit: "tahun",
  },
};

const REGION_BY_CODE = {
  "1801": "Lampung Barat",
  "1802": "Tanggamus",
  "1803": "Lampung Selatan",
  "1804": "Lampung Timur",
  "1805": "Lampung Tengah",
  "1806": "Lampung Utara",
  "1807": "Way Kanan",
  "1808": "Tulang Bawang",
  "1809": "Pesawaran",
  "1810": "Pringsewu",
  "1811": "Mesuji",
  "1812": "Tulang Bawang Barat",
  "1813": "Pesisir Barat",
  "1871": "Bandar Lampung",
  "1872": "Metro",
};

const APPROVED_REGION_NAMES = new Set(Object.values(REGION_BY_CODE));

const SOURCE_BASELINES = [
  {
    rel: "processed/lampung_insight_dataset.csv",
    sha256: "fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe",
  },
  {
    rel: "processed/kemiskinan_validation.csv",
    sha256: "78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03",
  },
  {
    rel: "processed/rls_validation.csv",
    sha256: "405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b",
  },
  {
    rel: "processed/ahh_validation.csv",
    sha256: "d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b",
  },
  {
    rel: "metadata.json",
    sha256: "1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637",
  },
  {
    rel: "raw/kemiskinan/kemiskinan_2021_2023_raw.json",
    sha256: "b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126",
  },
  {
    rel: "raw/kemiskinan/kemiskinan_2024_2025_raw.json",
    sha256: "358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b",
  },
  {
    rel: "raw/rls/rls_2021_2023_raw.json",
    sha256: "a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96",
  },
  {
    rel: "raw/rls/rls_2024_2025_raw.json",
    sha256: "939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989",
  },
  {
    rel: "raw/ahh/ahh_2021_2023_raw.json",
    sha256: "80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205",
  },
  {
    rel: "raw/ahh/ahh_2024_2025_raw.json",
    sha256: "01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652",
  },
  {
    rel: "raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson",
    sha256: "7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d",
  },
  {
    rel: "processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson",
    sha256: "9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6",
  },
  {
    rel: "processed/geospatial/region_name_mapping.csv",
    sha256: "935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3",
  },
];

const SECRET_AND_LEAK_PATTERNS = [
  {
    code: "SECRET_BPS_API_KEY",
    regex: /BPS_API_KEY["']?\s*[:=]\s*["']?[A-Za-z0-9_-]{8,}/i,
    label: "BPS API key literal",
  },
  {
    code: "SECRET_PRIVATE_KEY",
    regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    label: "Private key block",
  },
  {
    code: "SECRET_BEARER_TOKEN",
    regex: /Bearer\s+[A-Za-z0-9._-]{16,}/,
    label: "Bearer token",
  },
  {
    code: "LOCAL_WINDOWS_PATH",
    regex: /[A-Za-z]:\\{1,2}Users\\{1,2}|[A-Za-z]:\/Users\//i,
    label: "Local Windows machine path",
  },
  {
    code: "LOCAL_UNIX_PATH",
    regex: /\/Users\/[A-Za-z0-9._-]+\/|\/home\/[A-Za-z0-9._-]+\//,
    label: "Local Unix machine path",
  },
  {
    code: "RAW_INTERNAL_PATH_EXPOSURE",
    regex: /data\/raw\/[a-z0-9_/-]+\.json/i,
    label: "Internal raw BPS JSON path reference",
  },
];

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    buf,
    sha256: crypto.createHash("sha256").update(buf).digest("hex"),
  };
}

function parseCsvText(csvText) {
  const content = csvText.startsWith("\uFEFF") ? csvText.slice(1) : csvText;
  const records = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const next = content[i + 1];
    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      records.push(row);
      row = [];
      field = "";
      i += 1;
    } else if (ch === "\n") {
      row.push(field);
      records.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }
  const nonEmpty = records.filter(
    (r) => !(r.length === 1 && r[0].trim() === "")
  );
  const headers = nonEmpty[0] ?? [];
  const rawLines = nonEmpty.slice(1);
  const rows = rawLines.map((cells) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = cells[i] ?? "";
    }
    return obj;
  });
  return { headers, rows, rawLines };
}

function hasFormulaInjection(cell) {
  if (!cell || cell.length === 0) return false;
  const ch = cell[0];
  return (
    ch === "=" ||
    ch === "+" ||
    ch === "-" ||
    ch === "@" ||
    ch === "\t" ||
    ch === "\r"
  );
}

function walkFiles(dirPath, baseDir = dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, baseDir));
    } else if (entry.name !== ".gitkeep") {
      out.push({
        fullPath: full,
        relPath: path.relative(baseDir, full).replace(/\\/g, "/"),
      });
    }
  }
  return out;
}

export function runCliValidation(options = {}) {
  const dataRoot = options.dataRoot ?? DEFAULT_DATA_ROOT;
  const webRoot = options.webRoot ?? DEFAULT_WEB_ROOT;
  const currentBuildYear = options.currentBuildYear ?? new Date().getFullYear();

  const gates = [];
  const addGate = (id, name, issues, passSummary) => {
    gates.push({
      gate: id,
      name,
      passed: issues.length === 0,
      issues,
      summary:
        issues.length === 0
          ? passSummary
          : `${name} GAGAL (${issues.length} temuan fatal).`,
    });
  };

  // ---------------- GATE 1: File & Source Integrity ----------------
  const g1Issues = [];
  let integratedCsvBuf = null;
  let sourceMetadata = null;
  for (const item of SOURCE_BASELINES) {
    const fullPath = path.join(dataRoot, item.rel);
    if (!fs.existsSync(fullPath)) {
      g1Issues.push({
        gate: "G1",
        file: `data/${item.rel}`,
        message: `Berkas sumber wajib tidak ditemukan: data/${item.rel}`,
        remediation: "Pulihkan berkas sumber tervalidasi sebelum melanjutkan build.",
      });
      continue;
    }
    try {
      const { buf, sha256 } = sha256File(fullPath);
      if (sha256 !== item.sha256) {
        g1Issues.push({
          gate: "G1",
          file: `data/${item.rel}`,
          message: `Hash SHA-256 tidak cocok (ekspektasi ${item.sha256}, aktual ${sha256}).`,
          remediation:
            "HENTIKAN build dan investigasi perubahan berkas sumber otoritatif.",
        });
      }
      if (item.rel === "processed/lampung_insight_dataset.csv") {
        integratedCsvBuf = buf;
      }
      if (item.rel === "metadata.json") {
        sourceMetadata = JSON.parse(buf.toString("utf8"));
      }
    } catch (err) {
      g1Issues.push({
        gate: "G1",
        file: `data/${item.rel}`,
        message: `Gagal membaca berkas sumber: ${err.message}`,
        remediation: "Periksa izin akses dan keutuhan format berkas sumber.",
      });
    }
  }
  addGate(
    "G1",
    "Gate 1 — File and Source Integrity",
    g1Issues,
    `Seluruh ${SOURCE_BASELINES.length} berkas sumber otoritatif ada, terbaca, dan cocok SHA-256 baseline.`
  );

  // Parse integrated CSV if readable
  const parsed = integratedCsvBuf
    ? parseCsvText(integratedCsvBuf.toString("utf8"))
    : { headers: [], rows: [], rawLines: [] };

  // ---------------- GATE 2: Schema Integrity ----------------
  const g2Issues = [];
  const headersOk =
    parsed.headers.length === CANONICAL_CSV_HEADERS.length &&
    CANONICAL_CSV_HEADERS.every((h, idx) => parsed.headers[idx] === h);
  if (!headersOk) {
    g2Issues.push({
      gate: "G2",
      file: "data/processed/lampung_insight_dataset.csv",
      message: `Header CSV tidak sesuai kontrak 6 kolom baku: [${parsed.headers.join(", ")}]`,
      remediation: `Gunakan header tepat: ${CANONICAL_CSV_HEADERS.join(",")}`,
    });
  }
  parsed.rawLines.forEach((cells, idx) => {
    if (cells.length !== CANONICAL_CSV_HEADERS.length) {
      g2Issues.push({
        gate: "G2",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: `row:${idx + 2}`,
        message: `Jumlah kolom baris ${idx + 2} adalah ${cells.length}, seharusnya 6.`,
        remediation: "Periksa format RFC 4180 pada baris CSV.",
      });
    }
  });
  parsed.rows.forEach((row, idx) => {
    const ref = `row:${idx + 2}`;
    for (const col of CANONICAL_CSV_HEADERS) {
      const val = (row[col] ?? "").trim();
      if (val.length === 0) {
        g2Issues.push({
          gate: "G2",
          file: "data/processed/lampung_insight_dataset.csv",
          recordRef: ref,
          message: `Kolom wajib '${col}' kosong pada ${ref}.`,
          remediation: "Pastikan seluruh 6 kolom terisi; jangan ganti kosong menjadi 0.",
        });
      }
    }
    if (!/^\d+$/.test((row.tahun ?? "").trim())) {
      g2Issues.push({
        gate: "G2",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Kolom 'tahun' bukan integer valid pada ${ref}: '${row.tahun ?? ""}'`,
        remediation: "Gunakan tahun integer 4 digit.",
      });
    }
    if (!/^-?\d+(\.\d+)?$/.test((row.nilai ?? "").trim())) {
      g2Issues.push({
        gate: "G2",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Kolom 'nilai' bukan numerik valid pada ${ref}: '${row.nilai ?? ""}'`,
        remediation: "Gunakan nilai numerik desimal terhingga.",
      });
    }
  });
  addGate(
    "G2",
    "Gate 2 — Schema Integrity",
    g2Issues,
    `Header 6 kolom baku dan tipe seluruh ${parsed.rows.length} baris valid.`
  );

  // ---------------- GATE 3: Observation Integrity ----------------
  const g3Issues = [];
  const seenRegions = new Set();
  const seenYears = new Set();
  const seenIndicators = new Set();
  const indCounts = new Map();

  parsed.rows.forEach((row, idx) => {
    const ref = `row:${idx + 2}`;
    const reg = (row.kabupaten_kota ?? "").trim();
    const ind = (row.indikator ?? "").trim();
    const yr = Number((row.tahun ?? "").trim());
    if (reg) {
      seenRegions.add(reg);
      if (!APPROVED_REGION_NAMES.has(reg)) {
        g3Issues.push({
          gate: "G3",
          file: "data/processed/lampung_insight_dataset.csv",
          recordRef: ref,
          message: `Wilayah tidak dikenal: '${reg}'`,
          remediation: "Gunakan tepat 15 nama kabupaten/kota Lampung sesuai crosswalk BPS.",
        });
      }
    }
    if (Number.isInteger(yr)) {
      seenYears.add(yr);
      if (!APPROVED_YEARS.includes(yr)) {
        g3Issues.push({
          gate: "G3",
          file: "data/processed/lampung_insight_dataset.csv",
          recordRef: ref,
          message: `Tahun di luar cakupan 2021–2025: ${yr}`,
          remediation: "Verifikasi cakupan tahun kontrak.",
        });
      }
    }
    if (ind) {
      seenIndicators.add(ind);
      indCounts.set(ind, (indCounts.get(ind) ?? 0) + 1);
      if (!INDICATOR_SPECS[ind]) {
        g3Issues.push({
          gate: "G3",
          file: "data/processed/lampung_insight_dataset.csv",
          recordRef: ref,
          message: `Indikator tidak disetujui: '${ind}'`,
          remediation: "Gunakan hanya 3 indikator BPS yang disetujui.",
        });
      }
    }
  });
  if (parsed.rows.length !== 225) {
    g3Issues.push({
      gate: "G3",
      file: "data/processed/lampung_insight_dataset.csv",
      message: `Total observasi ${parsed.rows.length}, seharusnya tepat 225.`,
      remediation: "Pastikan 15 wilayah × 5 tahun × 3 indikator = 225 observasi.",
    });
  }
  if (seenRegions.size !== 15 || seenYears.size !== 5 || seenIndicators.size !== 3) {
    g3Issues.push({
      gate: "G3",
      file: "data/processed/lampung_insight_dataset.csv",
      message: `Dimensi observasi tidak sesuai (wilayah=${seenRegions.size}/15, tahun=${seenYears.size}/5, indikator=${seenIndicators.size}/3).`,
      remediation: "Periksa kelengkapan wilayah, tahun, dan indikator.",
    });
  }
  for (const indName of Object.keys(INDICATOR_SPECS)) {
    const cnt = indCounts.get(indName) ?? 0;
    if (cnt !== 75) {
      g3Issues.push({
        gate: "G3",
        file: "data/processed/lampung_insight_dataset.csv",
        message: `Observasi indikator '${indName}' = ${cnt}, seharusnya 75.`,
        remediation: "Periksa kelengkapan 15 wilayah × 5 tahun untuk indikator tersebut.",
      });
    }
  }
  addGate(
    "G3",
    "Gate 3 — Observation Integrity",
    g3Issues,
    `Tepat 225 observasi (15 wilayah × 5 tahun × 3 indikator; 75 observasi per indikator).`
  );

  // ---------------- GATE 4: Uniqueness, Completeness & Cross-Parity ----------------
  const g4Issues = [];
  const rowMap = new Map();
  parsed.rows.forEach((row, idx) => {
    const key = `${(row.kabupaten_kota ?? "").trim()}||${(row.tahun ?? "").trim()}||${(row.indikator ?? "").trim()}`;
    if (rowMap.has(key)) {
      g4Issues.push({
        gate: "G4",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: `row:${idx + 2}`,
        message: `Duplikasi kombinasi (kabupaten_kota, tahun, indikator): ${key}`,
        remediation: "Hapus baris duplikat di pipeline ekstraksi sumber.",
      });
    } else {
      rowMap.set(key, row);
    }
  });
  for (const regName of APPROVED_REGION_NAMES) {
    for (const yr of APPROVED_YEARS) {
      for (const indName of Object.keys(INDICATOR_SPECS)) {
        const key = `${regName}||${yr}||${indName}`;
        if (!rowMap.has(key)) {
          g4Issues.push({
            gate: "G4",
            file: "data/processed/lampung_insight_dataset.csv",
            recordRef: key,
            message: `Kombinasi observasi hilang: ${key}`,
            remediation: "Lengkapi dari sumber BPS resmi; dilarang mengisi dengan 0.",
          });
        }
      }
    }
  }
  // Cross-parity against 3 individual validation CSVs
  for (const indCsv of [
    "processed/kemiskinan_validation.csv",
    "processed/rls_validation.csv",
    "processed/ahh_validation.csv",
  ]) {
    const full = path.join(dataRoot, indCsv);
    if (!fs.existsSync(full)) continue;
    const indParsed = parseCsvText(fs.readFileSync(full, "utf8"));
    for (const row of indParsed.rows) {
      const key = `${(row.kabupaten_kota ?? "").trim()}||${(row.tahun ?? "").trim()}||${(row.indikator ?? "").trim()}`;
      const mainRow = rowMap.get(key);
      if (
        !mainRow ||
        mainRow.nilai.trim() !== row.nilai.trim() ||
        mainRow.satuan.trim() !== row.satuan.trim() ||
        mainRow.sumber.trim() !== row.sumber.trim()
      ) {
        g4Issues.push({
          gate: "G4",
          file: `data/${indCsv}`,
          recordRef: key,
          message: `Ketidakcocokan paritas silang dengan dataset terpadu pada ${key}.`,
          remediation: "Audit konsistensi dataset terpadu terhadap CSV validasi individual.",
        });
      }
    }
  }
  addGate(
    "G4",
    "Gate 4 — Uniqueness and Completeness",
    g4Issues,
    `0 duplikat, 0 kombinasi hilang, dan paritas silang 225/225 cocok terhadap 3 CSV validasi individual.`
  );

  // ---------------- GATE 5: Numeric & Domain Integrity ----------------
  const g5Issues = [];
  parsed.rows.forEach((row, idx) => {
    const ref = `row:${idx + 2}`;
    const yr = Number((row.tahun ?? "").trim());
    const val = Number((row.nilai ?? "").trim());
    const ind = (row.indikator ?? "").trim();
    const unit = (row.satuan ?? "").trim();

    if (!Number.isInteger(yr) || yr > currentBuildYear) {
      g5Issues.push({
        gate: "G5",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Tahun tidak valid atau melebihi tahun build (${currentBuildYear}): ${row.tahun}`,
        remediation: "Gunakan tahun integer terverifikasi tidak melebihi tahun berjalan.",
      });
    }
    if (!Number.isFinite(val)) {
      g5Issues.push({
        gate: "G5",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Nilai tidak terhingga/NaN pada ${ref}: '${row.nilai}'`,
        remediation: "Perbaiki nilai non-numerik pada sumber.",
      });
    } else if (ind === "Persentase Penduduk Miskin" && (val < 0 || val > 100)) {
      g5Issues.push({
        gate: "G5",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Persentase Penduduk Miskin di luar rentang 0–100%: ${val}`,
        remediation: "Pastikan variabel adalah persentase (var_id=36), bukan jumlah absolut.",
      });
    }
    const spec = INDICATOR_SPECS[ind];
    if (spec && unit !== spec.unit) {
      g5Issues.push({
        gate: "G5",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Satuan untuk '${ind}' adalah '${unit}', seharusnya '${spec.unit}'.`,
        remediation: "Gunakan satuan baku BPS sesuai indikator.",
      });
    }
  });
  addGate(
    "G5",
    "Gate 5 — Numeric and Domain Integrity",
    g5Issues,
    `Seluruh 225 nilai numerik terhingga, kemiskinan dalam 0–100%, tahun integer ≤ ${currentBuildYear}, dan satuan valid (tanpa batas sewenang-wenang untuk RLS/UHH).`
  );

  // ---------------- GATE 6: Metadata & Provenance Integrity ----------------
  const g6Issues = [];
  parsed.rows.forEach((row, idx) => {
    const ref = `row:${idx + 2}`;
    const ind = (row.indikator ?? "").trim();
    const src = (row.sumber ?? "").trim();
    const spec = INDICATOR_SPECS[ind];
    if (!src) {
      g6Issues.push({
        gate: "G6",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Kolom sumber kosong pada ${ref}.`,
        remediation: "Pertahankan referensi sumber BPS pada setiap baris.",
      });
      return;
    }
    if (!src.includes("1800")) {
      g6Issues.push({
        gate: "G6",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Sumber tidak mencantumkan domain 1800 pada ${ref}.`,
        remediation: "Pastikan sumber merujuk domain 1800 (Provinsi Lampung).",
      });
    }
    if (spec && !src.includes(spec.varId)) {
      g6Issues.push({
        gate: "G6",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Sumber tidak mencantumkan var_id ${spec.varId} untuk '${ind}' pada ${ref}.`,
        remediation: `Verifikasi var_id=${spec.varId} pada sumber baris.`,
      });
    }
    if (spec?.id === "uhh" && !src.toUpperCase().includes("LF SP2020")) {
      g6Issues.push({
        gate: "G6",
        file: "data/processed/lampung_insight_dataset.csv",
        recordRef: ref,
        message: `Sumber UHH pada ${ref} tidak mencantumkan metodologi LF SP2020.`,
        remediation: "Jangan substitusi UHH LF SP2020 dengan seri SP2010.",
      });
    }
  });
  const pubMetaPath = path.join(webRoot, "public", "data", "metadata-public.json");
  if (!fs.existsSync(pubMetaPath)) {
    g6Issues.push({
      gate: "G6",
      file: "web/public/data/metadata-public.json",
      message: "Berkas metadata publik tidak ditemukan.",
      remediation: "Jalankan npm run data:prepare sebelum validasi.",
    });
  } else {
    try {
      const pubMeta = JSON.parse(fs.readFileSync(pubMetaPath, "utf8"));
      if (!Array.isArray(pubMeta.indicators) || pubMeta.indicators.length !== 3) {
        g6Issues.push({
          gate: "G6",
          file: "web/public/data/metadata-public.json",
          message: "Metadata publik harus memuat tepat 3 definisi indikator BPS.",
          remediation: "Bangun ulang metadata publik dengan prepare-data.mjs.",
        });
      }
      if (!pubMeta.sourceAttribution || !pubMeta.geographicDisclaimer) {
        g6Issues.push({
          gate: "G6",
          file: "web/public/data/metadata-public.json",
          message: "Atribusi BPS atau penyangkalan geografis kosong pada metadata publik.",
          remediation: "Lengkapi atribusi BPS dan penyangkalan Wilkerstat.",
        });
      }
    } catch (err) {
      g6Issues.push({
        gate: "G6",
        file: "web/public/data/metadata-public.json",
        message: `Metadata publik bukan JSON valid: ${err.message}`,
        remediation: "Bangun ulang metadata-public.json.",
      });
    }
  }
  if (!sourceMetadata || !sourceMetadata.ahh_indicator_extraction?.overall_status) {
    g6Issues.push({
      gate: "G6",
      file: "data/metadata.json",
      message: "Struktur provenance data/metadata.json tidak lengkap.",
      remediation: "Periksa keutuhan data/metadata.json.",
    });
  }
  addGate(
    "G6",
    "Gate 6 — Metadata and Provenance Integrity",
    g6Issues,
    `Seluruh 225 baris memuat provenance BPS (domain 1800, var_id 36/243/241, LF SP2020) dan metadata publik terverifikasi.`
  );

  // ---------------- GATE 7: Geographic Integrity ----------------
  const g7Issues = [];
  const joinedGeoPath = path.join(
    webRoot,
    "public",
    "geojson",
    "lampung_indicators_2025.geojson"
  );
  let matchedGeoValues = 0;
  if (!fs.existsSync(joinedGeoPath)) {
    g7Issues.push({
      gate: "G7",
      file: "web/public/geojson/lampung_indicators_2025.geojson",
      message: "GeoJSON gabungan 2025 tidak ditemukan.",
      remediation: "Jalankan npm run data:prepare untuk membangun GeoJSON 2025.",
    });
  } else {
    try {
      const geo = JSON.parse(fs.readFileSync(joinedGeoPath, "utf8"));
      if (geo.type !== "FeatureCollection") {
        g7Issues.push({
          gate: "G7",
          file: "web/public/geojson/lampung_indicators_2025.geojson",
          message: `Tipe GeoJSON adalah '${geo.type}', seharusnya 'FeatureCollection'.`,
          remediation: "Pastikan struktur FeatureCollection valid.",
        });
      }
      const features = Array.isArray(geo.features) ? geo.features : [];
      if (features.length !== 15) {
        g7Issues.push({
          gate: "G7",
          file: "web/public/geojson/lampung_indicators_2025.geojson",
          message: `Jumlah fitur GeoJSON = ${features.length}, seharusnya tepat 15.`,
          remediation: "Gabungkan seluruh 15 kabupaten/kota Wilkerstat 2025 Periode 1.",
        });
      }
      if (!geo.metadata?.legalBoundaryDisclaimer) {
        g7Issues.push({
          gate: "G7",
          file: "web/public/geojson/lampung_indicators_2025.geojson",
          message: "Penyangkalan batas statistik Wilkerstat tidak ada pada metadata GeoJSON.",
          remediation: "Sertakan penyangkalan Wilkerstat pada metadata GeoJSON.",
        });
      }
      const seenCodes = new Set();
      for (const ft of features) {
        const p = ft.properties ?? {};
        const code = p.kode_wilayah;
        const expectedRegion = REGION_BY_CODE[code];
        if (!expectedRegion) {
          g7Issues.push({
            gate: "G7",
            file: "web/public/geojson/lampung_indicators_2025.geojson",
            recordRef: `feature:${code}`,
            message: `Kode wilayah BPS tidak dikenal pada GeoJSON: '${code}'`,
            remediation: "Gunakan crosswalk resmi 1801–1872.",
          });
          continue;
        }
        if (seenCodes.has(code)) {
          g7Issues.push({
            gate: "G7",
            file: "web/public/geojson/lampung_indicators_2025.geojson",
            recordRef: `feature:${code}`,
            message: `Duplikasi kode wilayah BPS pada GeoJSON: ${code}`,
            remediation: "Pastikan setiap kode BPS muncul tepat satu kali.",
          });
          continue;
        }
        seenCodes.add(code);
        if (p.kabupaten_kota !== expectedRegion) {
          g7Issues.push({
            gate: "G7",
            file: "web/public/geojson/lampung_indicators_2025.geojson",
            recordRef: `feature:${code}`,
            message: `Nama wilayah '${p.kabupaten_kota}' tidak cocok crosswalk '${expectedRegion}'.`,
            remediation: "Gunakan nama kanonik dari region_name_mapping.csv.",
          });
        }
        if (p.tahun !== 2025) {
          g7Issues.push({
            gate: "G7",
            file: "web/public/geojson/lampung_indicators_2025.geojson",
            recordRef: `feature:${code}`,
            message: `Tahun GeoJSON = ${p.tahun}, harus terkunci pada 2025.`,
            remediation: "Kunci bundel geospasial v1 pada tahun 2025.",
          });
        }
        if (
          ft.geometry?.type !== "MultiPolygon" ||
          !Array.isArray(ft.geometry?.coordinates) ||
          ft.geometry.coordinates.length === 0
        ) {
          g7Issues.push({
            gate: "G7",
            file: "web/public/geojson/lampung_indicators_2025.geojson",
            recordRef: `feature:${code}`,
            message: `Geometri pada fitur ${code} bukan MultiPolygon valid.`,
            remediation: "Gunakan wilkerstat_kabupaten_2025_1_18_repaired.geojson.",
          });
        }
        const checks = [
          ["kemiskinan_2025", "Persentase Penduduk Miskin"],
          ["rls_2025", "Rata-rata Lama Sekolah (Metode Baru)"],
          ["uhh_2025", "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)"],
        ];
        for (const [prop, indName] of checks) {
          const expectedRow = rowMap.get(`${expectedRegion}||2025||${indName}`);
          const expectedNum = expectedRow ? Number(expectedRow.nilai) : NaN;
          if (
            typeof p[prop] !== "number" ||
            !Number.isFinite(p[prop]) ||
            Math.abs(p[prop] - expectedNum) > 1e-9
          ) {
            g7Issues.push({
              gate: "G7",
              file: "web/public/geojson/lampung_indicators_2025.geojson",
              recordRef: `feature:${code}.${prop}`,
              message: `Nilai ${prop}=${p[prop]} tidak cocok dengan CSV 2025 (${expectedNum}).`,
              remediation: "Gabungkan ulang dari nilai 2025 otoritatif tanpa pembulatan.",
            });
          } else {
            matchedGeoValues += 1;
          }
        }
      }
      if (matchedGeoValues !== 45) {
        g7Issues.push({
          gate: "G7",
          file: "web/public/geojson/lampung_indicators_2025.geojson",
          message: `Total kecocokan nilai indikator 2025 = ${matchedGeoValues}, seharusnya 45.`,
          remediation: "Pastikan 15 wilayah × 3 indikator 2025 cocok seluruhnya.",
        });
      }
    } catch (err) {
      g7Issues.push({
        gate: "G7",
        file: "web/public/geojson/lampung_indicators_2025.geojson",
        message: `Gagal mem-parse GeoJSON 2025: ${err.message}`,
        remediation: "Bangun ulang GeoJSON gabungan 2025.",
      });
    }
  }
  addGate(
    "G7",
    "Gate 7 — Geographic Integrity",
    g7Issues,
    `15 fitur MultiPolygon Wilkerstat 2025 Periode 1, ${matchedGeoValues}/45 kecocokan nilai 2025, 0 unmatched, dan penyangkalan batas statistik terverifikasi.`
  );

  // ---------------- GATE 8: Public Asset & Build Integrity ----------------
  const g8Issues = [];
  const requiredPublicFiles = [
    "data/lampung_insight_dataset.csv",
    "data/metadata-public.json",
    "data/sumber-dan-metodologi.md",
    "geojson/lampung_indicators_2025.geojson",
  ];
  const requiredGeneratedFiles = [
    "lib/data/generated/dataset.generated.json",
    "lib/data/generated/summary.generated.json",
    "lib/data/generated/metadata.generated.json",
    "lib/data/generated/geo-2025-summary.generated.json",
  ];

  for (const rel of requiredPublicFiles) {
    const full = path.join(webRoot, "public", rel);
    if (!fs.existsSync(full)) {
      g8Issues.push({
        gate: "G8",
        file: `web/public/${rel}`,
        message: `Aset publik wajib tidak ditemukan: web/public/${rel}`,
        remediation: "Jalankan npm run data:prepare sebelum build.",
      });
    }
  }
  for (const rel of requiredGeneratedFiles) {
    const full = path.join(webRoot, rel);
    if (!fs.existsSync(full)) {
      g8Issues.push({
        gate: "G8",
        file: `web/${rel}`,
        message: `Berkas data terkompilasi wajib tidak ditemukan: web/${rel}`,
        remediation: "Jalankan npm run data:prepare sebelum build.",
      });
    }
  }

  // Verify public CSV byte-for-byte identical & zero formula injection
  const publicCsvPath = path.join(
    webRoot,
    "public",
    "data",
    "lampung_insight_dataset.csv"
  );
  if (fs.existsSync(publicCsvPath) && integratedCsvBuf) {
    const pubCsvBuf = fs.readFileSync(publicCsvPath);
    if (!pubCsvBuf.equals(integratedCsvBuf)) {
      g8Issues.push({
        gate: "G8",
        file: "web/public/data/lampung_insight_dataset.csv",
        message:
          "CSV publik tidak identik byte-per-byte dengan data/processed/lampung_insight_dataset.csv.",
        remediation: "Salin ulang langsung dari sumber CSV otoritatif.",
      });
    }
    const pubParsed = parseCsvText(pubCsvBuf.toString("utf8"));
    pubParsed.rawLines.forEach((cells, rIdx) => {
      cells.forEach((cell, cIdx) => {
        if (hasFormulaInjection(cell)) {
          g8Issues.push({
            gate: "G8",
            file: "web/public/data/lampung_insight_dataset.csv",
            recordRef: `row:${rIdx + 2}:col:${cIdx + 1}`,
            message: `Potensi injeksi formula spreadsheet terdeteksi pada sel '${cell}'.`,
            remediation: "Periksa karakter awal berbahaya (=, +, -, @) pada CSV publik.",
          });
        }
      });
    });
  }

  // Scan all files under public/data and public/geojson for prohibited files, secrets, and local paths
  const publicScanFiles = [
    ...walkFiles(path.join(webRoot, "public", "data"), path.join(webRoot, "public")),
    ...walkFiles(
      path.join(webRoot, "public", "geojson"),
      path.join(webRoot, "public")
    ),
  ];

  for (const item of publicScanFiles) {
    if (
      item.relPath.includes("_raw.json") ||
      item.relPath.includes("data/raw") ||
      item.relPath.endsWith("_validation.csv")
    ) {
      g8Issues.push({
        gate: "G8",
        file: `web/public/${item.relPath}`,
        message: `Berkas internal/mentah tidak boleh dipublikasikan di web/public/: ${item.relPath}`,
        remediation: "Hapus berkas mentah/internal dari web/public/.",
      });
    }
    const text = fs.readFileSync(item.fullPath, "utf8");
    for (const rule of SECRET_AND_LEAK_PATTERNS) {
      if (rule.regex.test(text)) {
        g8Issues.push({
          gate: "G8",
          file: `web/public/${item.relPath}`,
          message: `Kebocoran ${rule.label} (${rule.code}) pada web/public/${item.relPath}.`,
          remediation:
            "Sanitasi aset publik agar bebas kredensial, path lokal mesin, dan path raw internal.",
        });
      }
    }
  }

  addGate(
    "G8",
    "Gate 8 — Public Asset and Build Integrity",
    g8Issues,
    `Seluruh 4 aset publik dan 4 berkas data terkompilasi hadir, identik dengan sumber, bebas raw JSON/rahasia/path lokal/injeksi formula CSV.`
  );

  const failedGates = gates.filter((g) => !g.passed);
  return {
    passed: failedGates.length === 0,
    gateCount: 8,
    passedGates: 8 - failedGates.length,
    failedGates: failedGates.length,
    totalIssues: gates.reduce((acc, g) => acc + g.issues.length, 0),
    gates,
  };
}

function parseCliArgs(argv) {
  const opts = {
    dataRoot: DEFAULT_DATA_ROOT,
    webRoot: DEFAULT_WEB_ROOT,
    json: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === "--data-root" && argv[i + 1]) {
      opts.dataRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--web-root" && argv[i + 1]) {
      opts.webRoot = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === "--json") {
      opts.json = true;
    }
  }
  return opts;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  const opts = parseCliArgs(process.argv);
  const result = runCliValidation(opts);

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("============================================================");
    console.log("LAMPUNG INSIGHT — 8 FAIL-CLOSED PRE-BUILD VALIDATION GATES");
    console.log("============================================================");
    for (const gate of result.gates) {
      const tag = gate.passed ? "PASS" : "FAIL";
      console.log(`[${tag}] ${gate.name}`);
      console.log(`       ${gate.summary}`);
      for (const issue of gate.issues.slice(0, 10)) {
        const ref = issue.recordRef ? ` (${issue.recordRef})` : "";
        console.error(
          `       -> ERROR [${issue.gate}] ${issue.file}${ref}: ${issue.message}`
        );
        console.error(`          Remediasi: ${issue.remediation}`);
      }
      if (gate.issues.length > 10) {
        console.error(
          `       -> ... dan ${gate.issues.length - 10} temuan fatal lainnya.`
        );
      }
    }
    console.log("------------------------------------------------------------");
    console.log(
      `RESULT: ${result.passed ? "LOLOS" : "GAGAL"} (${result.passedGates}/8 gates passed, ${result.totalIssues} fatal issues)`
    );
    console.log("============================================================");
  }

  if (!result.passed) {
    process.exit(1);
  }
}
