/**
 * Eight Fail-Closed Pre-Build Validation Gates for Lampung Insight (Wave 4C).
 * Pure, deterministic TypeScript validation engine implementing all 8 gates
 * specified in Wave 4C Section 11 and BPS_WAVE_3D3_DATA_CONTRACT.md.
 *
 * Rules:
 * - Never silently repairs invalid or missing data.
 * - Never downgrades a failed gate to a warning.
 * - Never converts blank/null values into 0.
 * - Enforces 0-100 specifically on poverty percentages without imposing
 *   unsupported arbitrary numeric bounds on RLS or UHH.
 */

import type {
  DataQualityResult,
  JoinedGeoFeatureCollection,
  RawDatasetRow,
  ValidationGateId,
  ValidationGateResult,
  ValidationIssue,
} from "@/types/data.types";
import type { DataMetadata } from "@/types/metadata.types";
import {
  APPROVED_YEARS,
  CANONICAL_CSV_HEADERS,
  EXPECTED_COUNTS,
  INDICATOR_DEFINITIONS,
  INDICATOR_EXPECTED_UNIT,
  OFFICIAL_NAME_TO_INDICATOR_ID,
  REGION_CODE_TO_DEFINITION,
  REGION_DEFINITIONS,
  isOfficialIndicatorName,
  isRegionCode,
  isRegionName,
} from "@/lib/data/constants";
import { hasSpreadsheetFormulaInjection } from "@/lib/data/csv-parser";

export interface SourceFileCheckInput {
  readonly path: string;
  readonly exists: boolean;
  readonly readable: boolean;
  readonly actualSha256?: string;
  readonly expectedSha256?: string;
}

export interface PublicAssetFileCheckInput {
  readonly relativePath: string;
  readonly content: string;
  readonly sizeBytes: number;
  readonly sha256?: string;
}

export interface ValidationPipelineInput {
  readonly currentBuildYear?: number;
  readonly sourceFiles: readonly SourceFileCheckInput[];
  readonly metadataReadable: boolean;
  readonly csvHeaders: readonly string[];
  readonly csvRows: readonly RawDatasetRow[];
  readonly csvRawLineColumnCounts?: readonly number[];
  readonly individualParityMismatches?: number;
  readonly publicMetadata?: DataMetadata | null;
  readonly joinedGeoJson?: JoinedGeoFeatureCollection | null;
  readonly publicCsvContent?: string | null;
  readonly publicCsvMatchesAuthoritative?: boolean;
  readonly publicFilesInventory?: readonly PublicAssetFileCheckInput[];
  readonly generatedFilesPresent?: readonly {
    readonly path: string;
    readonly exists: boolean;
    readonly reproducible: boolean;
  }[];
}

const SECRET_AND_LOCAL_PATH_PATTERNS: readonly {
  readonly code: string;
  readonly pattern: RegExp;
  readonly label: string;
}[] = [
  {
    code: "SECRET_BPS_API_KEY",
    pattern: /BPS_API_KEY["']?\s*[:=]\s*["']?[A-Za-z0-9_-]{8,}/i,
    label: "BPS API key literal",
  },
  {
    code: "SECRET_PRIVATE_KEY",
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    label: "Private key block",
  },
  {
    code: "SECRET_BEARER_TOKEN",
    pattern: /Bearer\s+[A-Za-z0-9._-]{16,}/,
    label: "Bearer token",
  },
  {
    code: "LOCAL_WINDOWS_PATH",
    pattern: /[A-Za-z]:\\{1,2}Users\\{1,2}|[A-Za-z]:\/Users\//i,
    label: "Local Windows user path",
  },
  {
    code: "LOCAL_UNIX_USER_PATH",
    pattern: /\/Users\/[A-Za-z0-9._-]+\/|\/home\/[A-Za-z0-9._-]+\//,
    label: "Local Unix user path",
  },
  {
    code: "RAW_INTERNAL_PATH_EXPOSURE",
    pattern: /data\/raw\/[a-z0-9_/-]+\.json/i,
    label: "Internal raw BPS JSON path reference",
  },
];

function makeGate(
  gate: ValidationGateId,
  name: string,
  checkedCount: number,
  issues: readonly ValidationIssue[],
  passSummary: string
): ValidationGateResult {
  const passed = issues.filter((i) => i.severity === "error").length === 0;
  return {
    gate,
    name,
    passed,
    checkedCount,
    issues,
    summary: passed
      ? passSummary
      : `${name} GAGAL dengan ${issues.length} temuan fatal.`,
  };
}

function parseStrictNumeric(raw: string | number | null | undefined): {
  readonly ok: boolean;
  readonly value: number | null;
  readonly missing: boolean;
} {
  if (raw === null || raw === undefined) {
    return { ok: false, value: null, missing: true };
  }
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) {
      return { ok: false, value: null, missing: false };
    }
    return { ok: true, value: raw, missing: false };
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, value: null, missing: true };
  }
  // Reject non-decimal/hex/whitespace-tricky strings
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return { ok: false, value: null, missing: false };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { ok: false, value: null, missing: false };
  }
  return { ok: true, value: parsed, missing: false };
}

function parseStrictInteger(raw: string | number | null | undefined): {
  readonly ok: boolean;
  readonly value: number | null;
} {
  if (raw === null || raw === undefined) {
    return { ok: false, value: null };
  }
  if (typeof raw === "number") {
    return Number.isInteger(raw)
      ? { ok: true, value: raw }
      : { ok: false, value: null };
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, value: null };
  }
  const parsed = Number(trimmed);
  return Number.isInteger(parsed)
    ? { ok: true, value: parsed }
    : { ok: false, value: null };
}

/**
 * Gate 1 — File and Source Integrity
 */
export function runGate1FileSourceIntegrity(
  sourceFiles: readonly SourceFileCheckInput[],
  metadataReadable: boolean
): ValidationGateResult {
  const issues: ValidationIssue[] = [];

  if (sourceFiles.length === 0) {
    issues.push({
      gate: "G1",
      severity: "error",
      code: "G1_NO_SOURCE_FILES",
      file: "data/",
      message: "Daftar pemeriksaan berkas sumber otoritatif kosong.",
      remediation:
        "Pastikan seluruh berkas CSV terproses, 6 raw JSON BPS, metadata.json, dan aset Wilkerstat terdaftar untuk verifikasi Gate 1.",
    });
  }

  for (const sf of sourceFiles) {
    if (!sf.exists) {
      issues.push({
        gate: "G1",
        severity: "error",
        code: "G1_SOURCE_MISSING",
        file: sf.path,
        message: `Berkas sumber wajib tidak ditemukan: ${sf.path}`,
        remediation:
          "Pulihkan berkas sumber tervalidasi dari arsip otoritatif tanpa mengganti dengan berkas lain.",
      });
      continue;
    }
    if (!sf.readable) {
      issues.push({
        gate: "G1",
        severity: "error",
        code: "G1_SOURCE_UNREADABLE",
        file: sf.path,
        message: `Berkas sumber tidak dapat dibaca: ${sf.path}`,
        remediation: "Periksa izin akses baca pada berkas sumber tersebut.",
      });
      continue;
    }
    if (
      sf.expectedSha256 !== undefined &&
      sf.actualSha256 !== sf.expectedSha256
    ) {
      issues.push({
        gate: "G1",
        severity: "error",
        code: "G1_SHA256_MISMATCH",
        file: sf.path,
        message: `Hash SHA-256 tidak cocok untuk ${sf.path}. Ekspektasi: ${sf.expectedSha256}, aktual: ${sf.actualSha256 ?? "(kosong)"}.`,
        remediation:
          "HENTIKAN build. Investigasi perubahan berkas sumber; jangan ubah baseline hash tanpa audit formal.",
      });
    }
  }

  if (!metadataReadable) {
    issues.push({
      gate: "G1",
      severity: "error",
      code: "G1_METADATA_UNREADABLE",
      file: "data/metadata.json",
      message: "Berkas data/metadata.json tidak valid atau tidak dapat dibaca.",
      remediation: "Verifikasi keutuhan JSON pada data/metadata.json.",
    });
  }

  return makeGate(
    "G1",
    "Gate 1 — File and Source Integrity",
    sourceFiles.length + 1,
    issues,
    `Seluruh ${sourceFiles.length} berkas sumber otoritatif ada, terbaca, dan SHA-256 cocok dengan baseline.`
  );
}

/**
 * Gate 2 — Schema Integrity
 */
export function runGate2SchemaIntegrity(
  csvHeaders: readonly string[],
  csvRows: readonly RawDatasetRow[],
  csvRawLineColumnCounts?: readonly number[]
): ValidationGateResult {
  const issues: ValidationIssue[] = [];
  const file = "data/processed/lampung_insight_dataset.csv";

  const headersMatch =
    csvHeaders.length === CANONICAL_CSV_HEADERS.length &&
    CANONICAL_CSV_HEADERS.every((h, idx) => csvHeaders[idx] === h);

  if (!headersMatch) {
    issues.push({
      gate: "G2",
      severity: "error",
      code: "G2_SCHEMA_HEADER_MISMATCH",
      file,
      message: `Header CSV tidak sesuai kontrak 6 kolom baku. Ekspektasi: [${CANONICAL_CSV_HEADERS.join(", ")}], aktual: [${csvHeaders.join(", ")}].`,
      remediation:
        "Pastikan CSV menggunakan tepat 6 kolom kanonik dalam urutan baku tanpa kolom tambahan atau hilang.",
    });
  }

  if (csvRawLineColumnCounts) {
    csvRawLineColumnCounts.forEach((colCount, idx) => {
      if (colCount !== CANONICAL_CSV_HEADERS.length) {
        issues.push({
          gate: "G2",
          severity: "error",
          code: "G2_ROW_COLUMN_COUNT_MISMATCH",
          file,
          recordRef: `row:${idx + 2}`,
          message: `Jumlah kolom pada baris ${idx + 2} adalah ${colCount}, seharusnya ${CANONICAL_CSV_HEADERS.length}.`,
          remediation:
            "Periksa pemisah koma atau tanda kutip RFC 4180 pada baris CSV sumber.",
        });
      }
    });
  }

  csvRows.forEach((row, idx) => {
    const rowRef = `row:${idx + 2}`;
    const requiredStringFields: readonly (keyof RawDatasetRow)[] = [
      "kabupaten_kota",
      "indikator",
      "satuan",
      "sumber",
    ];
    for (const field of requiredStringFields) {
      const val = row[field];
      if (typeof val !== "string" || val.trim().length === 0) {
        issues.push({
          gate: "G2",
          severity: "error",
          code: "G2_MISSING_REQUIRED_FIELD",
          file,
          recordRef: rowRef,
          message: `Kolom wajib '${field}' kosong atau hilang pada ${rowRef}.`,
          remediation:
            "Pastikan seluruh 6 kolom wajib terisi; jangan lakukan pengisian otomatis.",
        });
      }
    }

    const yearCheck = parseStrictInteger(row.tahun);
    if (!yearCheck.ok) {
      issues.push({
        gate: "G2",
        severity: "error",
        code: "G2_INVALID_YEAR_TYPE",
        file,
        recordRef: rowRef,
        message: `Kolom 'tahun' bukan bilangan bulat valid pada ${rowRef}: '${String(row.tahun ?? "")}'.`,
        remediation: "Gunakan tahun bilangan bulat 4 digit yang valid.",
      });
    }

    const numericCheck = parseStrictNumeric(row.nilai);
    if (numericCheck.missing) {
      issues.push({
        gate: "G2",
        severity: "error",
        code: "G2_MISSING_VALUE",
        file,
        recordRef: rowRef,
        message: `Kolom 'nilai' kosong/null pada ${rowRef} (dilarang mengganti dengan 0).`,
        remediation:
          "Sertakan nilai BPS tervalidasi; jangan ubah nilai kosong menjadi nol.",
      });
    } else if (!numericCheck.ok) {
      issues.push({
        gate: "G2",
        severity: "error",
        code: "G2_NON_NUMERIC_VALUE",
        file,
        recordRef: rowRef,
        message: `Kolom 'nilai' bukan numerik terhingga valid pada ${rowRef}: '${String(row.nilai ?? "")}'.`,
        remediation:
          "Pastikan kolom nilai hanya memuat angka desimal terhingga valid.",
      });
    }
  });

  return makeGate(
    "G2",
    "Gate 2 — Schema Integrity",
    csvRows.length + 1,
    issues,
    `Header 6 kolom baku dan tipe seluruh ${csvRows.length} baris observasi valid.`
  );
}

/**
 * Gate 3 — Observation Integrity
 */
export function runGate3ObservationIntegrity(
  csvRows: readonly RawDatasetRow[]
): {
  readonly result: ValidationGateResult;
  readonly distinctRegions: number;
  readonly distinctYears: number;
  readonly distinctIndicators: number;
} {
  const issues: ValidationIssue[] = [];
  const file = "data/processed/lampung_insight_dataset.csv";

  const regions = new Set<string>();
  const years = new Set<number>();
  const indicators = new Set<string>();
  const perIndicatorCounts = new Map<string, number>();

  csvRows.forEach((row, idx) => {
    const rowRef = `row:${idx + 2}`;
    const region = typeof row.kabupaten_kota === "string" ? row.kabupaten_kota.trim() : "";
    const indicator = typeof row.indikator === "string" ? row.indikator.trim() : "";
    const yearParsed = parseStrictInteger(row.tahun);

    if (region.length > 0) {
      regions.add(region);
      if (!isRegionName(region)) {
        issues.push({
          gate: "G3",
          severity: "error",
          code: "G3_UNKNOWN_REGION",
          file,
          recordRef: rowRef,
          message: `Wilayah tidak dikenal pada ${rowRef}: '${region}'.`,
          remediation:
            "Gunakan tepat 15 nama kabupaten/kota resmi Provinsi Lampung sesuai crosswalk BPS.",
        });
      }
    }

    if (yearParsed.ok && yearParsed.value !== null) {
      years.add(yearParsed.value);
      if (!APPROVED_YEARS.includes(yearParsed.value as 2021 | 2022 | 2023 | 2024 | 2025)) {
        issues.push({
          gate: "G3",
          severity: "error",
          code: "G3_UNAPPROVED_YEAR",
          file,
          recordRef: rowRef,
          message: `Tahun di luar cakupan disetujui (2021–2025) pada ${rowRef}: ${yearParsed.value}.`,
          remediation:
            "Pastikan cakupan observasi sesuai kontrak 2021–2025 sebelum memperbarui spesifikasi.",
        });
      }
    }

    if (indicator.length > 0) {
      indicators.add(indicator);
      perIndicatorCounts.set(
        indicator,
        (perIndicatorCounts.get(indicator) ?? 0) + 1
      );
      if (!isOfficialIndicatorName(indicator)) {
        issues.push({
          gate: "G3",
          severity: "error",
          code: "G3_UNSUPPORTED_INDICATOR",
          file,
          recordRef: rowRef,
          message: `Indikator tidak disetujui pada ${rowRef}: '${indicator}'.`,
          remediation:
            "Gunakan hanya 3 nama resmi BPS yang disetujui (Kemiskinan, RLS Metode Baru, UHH LF SP2020).",
        });
      }
    }
  });

  if (csvRows.length !== EXPECTED_COUNTS.totalObservations) {
    issues.push({
      gate: "G3",
      severity: "error",
      code: "G3_TOTAL_COUNT_MISMATCH",
      file,
      message: `Total observasi adalah ${csvRows.length}, seharusnya tepat ${EXPECTED_COUNTS.totalObservations}.`,
      remediation:
        "Periksa kelengkapan 15 wilayah × 5 tahun × 3 indikator = 225 observasi.",
    });
  }

  if (regions.size !== EXPECTED_COUNTS.regions) {
    issues.push({
      gate: "G3",
      severity: "error",
      code: "G3_REGION_COUNT_MISMATCH",
      file,
      message: `Jumlah wilayah unik adalah ${regions.size}, seharusnya tepat ${EXPECTED_COUNTS.regions}.`,
      remediation: "Pastikan seluruh 15 kabupaten/kota Provinsi Lampung tercakup.",
    });
  }

  if (years.size !== EXPECTED_COUNTS.years) {
    issues.push({
      gate: "G3",
      severity: "error",
      code: "G3_YEAR_COUNT_MISMATCH",
      file,
      message: `Jumlah tahun unik adalah ${years.size}, seharusnya tepat ${EXPECTED_COUNTS.years}.`,
      remediation: "Pastikan cakupan tahun 2021–2025 lengkap.",
    });
  }

  if (indicators.size !== EXPECTED_COUNTS.indicators) {
    issues.push({
      gate: "G3",
      severity: "error",
      code: "G3_INDICATOR_COUNT_MISMATCH",
      file,
      message: `Jumlah indikator unik adalah ${indicators.size}, seharusnya tepat ${EXPECTED_COUNTS.indicators}.`,
      remediation: "Pastikan tepat 3 indikator BPS yang disetujui tersedia.",
    });
  }

  for (const officialName of Object.keys(OFFICIAL_NAME_TO_INDICATOR_ID)) {
    const count = perIndicatorCounts.get(officialName) ?? 0;
    if (count !== EXPECTED_COUNTS.observationsPerIndicator) {
      issues.push({
        gate: "G3",
        severity: "error",
        code: "G3_INDICATOR_OBSERVATION_COUNT_MISMATCH",
        file,
        message: `Jumlah observasi indikator '${officialName}' adalah ${count}, seharusnya tepat ${EXPECTED_COUNTS.observationsPerIndicator}.`,
        remediation: "Verifikasi kelengkapan 15 wilayah × 5 tahun per indikator.",
      });
    }
  }

  return {
    result: makeGate(
      "G3",
      "Gate 3 — Observation Integrity",
      csvRows.length,
      issues,
      `Tepat ${csvRows.length} observasi (${regions.size} wilayah, ${years.size} tahun, ${indicators.size} indikator × 75 observasi).`
    ),
    distinctRegions: regions.size,
    distinctYears: years.size,
    distinctIndicators: indicators.size,
  };
}

/**
 * Gate 4 — Uniqueness and Completeness
 */
export function runGate4UniquenessCompleteness(
  csvRows: readonly RawDatasetRow[],
  individualParityMismatches = 0
): {
  readonly result: ValidationGateResult;
  readonly duplicateCombinations: number;
  readonly missingObservations: number;
} {
  const issues: ValidationIssue[] = [];
  const file = "data/processed/lampung_insight_dataset.csv";

  const seen = new Map<string, number>();
  let duplicateCombinations = 0;

  csvRows.forEach((row, idx) => {
    const region = typeof row.kabupaten_kota === "string" ? row.kabupaten_kota.trim() : "";
    const indicator = typeof row.indikator === "string" ? row.indikator.trim() : "";
    const yearParsed = parseStrictInteger(row.tahun);
    const key = `${region}||${yearParsed.value ?? String(row.tahun ?? "")}||${indicator}`;

    const prev = seen.get(key);
    if (prev !== undefined) {
      duplicateCombinations += 1;
      issues.push({
        gate: "G4",
        severity: "error",
        code: "G4_DUPLICATE_COMBINATION",
        file,
        recordRef: `row:${idx + 2}`,
        message: `Kombinasi duplikat (kabupaten_kota, tahun, indikator) '${key}' pada baris ${idx + 2} (sudah muncul di baris ${prev}).`,
        remediation:
          "Hapus duplikasi pada pipeline ekstraksi sumber dan validasi ulang.",
      });
    } else {
      seen.set(key, idx + 2);
    }
  });

  let missingObservations = 0;
  for (const reg of REGION_DEFINITIONS) {
    for (const yr of APPROVED_YEARS) {
      for (const officialName of Object.keys(OFFICIAL_NAME_TO_INDICATOR_ID)) {
        const expectedKey = `${reg.canonicalName}||${yr}||${officialName}`;
        if (!seen.has(expectedKey)) {
          missingObservations += 1;
          issues.push({
            gate: "G4",
            severity: "error",
            code: "G4_MISSING_COMBINATION",
            file,
            recordRef: expectedKey,
            message: `Kombinasi observasi hilang: (${reg.canonicalName}, ${yr}, ${officialName}).`,
            remediation:
              "Periksa dataset sumber; dilarang mengisi observasi hilang dengan nol atau interpolasi.",
          });
        }
      }
    }
  }

  if (individualParityMismatches > 0) {
    issues.push({
      gate: "G4",
      severity: "error",
      code: "G4_INDIVIDUAL_CSV_PARITY_MISMATCH",
      file,
      message: `Ditemukan ${individualParityMismatches} ketidakcocokan antara dataset terpadu dan CSV validasi individual.`,
      remediation:
        "Audit ulang lampung_insight_dataset.csv terhadap kemiskinan/rls/ahh_validation.csv.",
    });
  }

  return {
    result: makeGate(
      "G4",
      "Gate 4 — Uniqueness and Completeness",
      EXPECTED_COUNTS.totalObservations,
      issues,
      "Seluruh 225 kombinasi (kabupaten_kota, tahun, indikator) unik (0 duplikat, 0 hilang) dan cocok 100% dengan CSV validasi individual."
    ),
    duplicateCombinations,
    missingObservations,
  };
}

/**
 * Gate 5 — Numeric and Domain Integrity
 * Strictly follows Wave 4C Section 11:
 * - Finite numeric values (no NaN, no Infinity)
 * - Poverty percentage within 0..100
 * - Year is integer and <= currentBuildYear
 * - Valid units per indicator
 * - Does NOT impose unsupported arbitrary numerical limits on RLS or UHH.
 */
export function runGate5NumericDomainIntegrity(
  csvRows: readonly RawDatasetRow[],
  currentBuildYear: number = new Date().getFullYear()
): ValidationGateResult {
  const issues: ValidationIssue[] = [];
  const file = "data/processed/lampung_insight_dataset.csv";

  csvRows.forEach((row, idx) => {
    const rowRef = `row:${idx + 2}`;
    const indicator = typeof row.indikator === "string" ? row.indikator.trim() : "";
    const unit = typeof row.satuan === "string" ? row.satuan.trim() : "";
    const yearParsed = parseStrictInteger(row.tahun);
    const numParsed = parseStrictNumeric(row.nilai);

    if (!yearParsed.ok || yearParsed.value === null) {
      issues.push({
        gate: "G5",
        severity: "error",
        code: "G5_YEAR_NOT_INTEGER",
        file,
        recordRef: rowRef,
        message: `Tahun pada ${rowRef} bukan bilangan bulat valid.`,
        remediation: "Pastikan tahun berupa integer valid.",
      });
    } else if (yearParsed.value > currentBuildYear) {
      issues.push({
        gate: "G5",
        severity: "error",
        code: "G5_YEAR_EXCEEDS_BUILD_YEAR",
        file,
        recordRef: rowRef,
        message: `Tahun ${yearParsed.value} pada ${rowRef} melebihi tahun aktual saat build (${currentBuildYear}).`,
        remediation:
          "Tolak observasi tahun masa depan yang belum terverifikasi.",
      });
    }

    if (!numParsed.ok || numParsed.value === null) {
      issues.push({
        gate: "G5",
        severity: "error",
        code: "G5_NON_FINITE_NUMERIC",
        file,
        recordRef: rowRef,
        message: `Nilai pada ${rowRef} bukan numerik terhingga valid ('${String(row.nilai ?? "")}').`,
        remediation: "Perbaiki sumber nilai non-numerik/NaN/Infinity.",
      });
    } else if (
      indicator === "Persentase Penduduk Miskin" &&
      (numParsed.value < 0 || numParsed.value > 100)
    ) {
      issues.push({
        gate: "G5",
        severity: "error",
        code: "G5_POVERTY_OUT_OF_RANGE",
        file,
        recordRef: rowRef,
        message: `Persentase Penduduk Miskin pada ${rowRef} bernilai ${numParsed.value}, berada di luar rentang valid 0–100%.`,
        remediation:
          "Periksa kesalahan satuan atau pemetaan variabel BPS (pastikan var_id=36, bukan jumlah penduduk miskin var_id=34).",
      });
    }

    if (isOfficialIndicatorName(indicator)) {
      const indId = OFFICIAL_NAME_TO_INDICATOR_ID[indicator];
      const expectedUnit = INDICATOR_EXPECTED_UNIT[indId];
      if (unit !== expectedUnit) {
        issues.push({
          gate: "G5",
          severity: "error",
          code: "G5_INVALID_UNIT",
          file,
          recordRef: rowRef,
          message: `Satuan pada ${rowRef} untuk '${indicator}' adalah '${unit}', seharusnya '${expectedUnit}'.`,
          remediation:
            "Pastikan satuan cocok 1:1 dengan definisi BPS (persen untuk kemiskinan, tahun untuk RLS dan UHH).",
        });
      }
    } else if (unit !== "persen" && unit !== "tahun") {
      issues.push({
        gate: "G5",
        severity: "error",
        code: "G5_UNRECOGNIZED_UNIT",
        file,
        recordRef: rowRef,
        message: `Satuan tidak valid pada ${rowRef}: '${unit}'.`,
        remediation: "Gunakan hanya satuan disetujui ('persen' atau 'tahun').",
      });
    }
  });

  return makeGate(
    "G5",
    "Gate 5 — Numeric and Domain Integrity",
    csvRows.length,
    issues,
    `Seluruh ${csvRows.length} nilai numerik terhingga, kemiskinan dalam 0–100%, tahun integer ≤ ${currentBuildYear}, dan satuan valid (tanpa batas sewenang-wenang untuk RLS/UHH).`
  );
}

/**
 * Gate 6 — Metadata and Provenance Integrity
 */
export function runGate6MetadataProvenanceIntegrity(
  csvRows: readonly RawDatasetRow[],
  publicMetadata?: DataMetadata | null
): ValidationGateResult {
  const issues: ValidationIssue[] = [];
  const file = "data/processed/lampung_insight_dataset.csv";

  csvRows.forEach((row, idx) => {
    const rowRef = `row:${idx + 2}`;
    const indicator = typeof row.indikator === "string" ? row.indikator.trim() : "";
    const source = typeof row.sumber === "string" ? row.sumber.trim() : "";

    if (source.length === 0) {
      issues.push({
        gate: "G6",
        severity: "error",
        code: "G6_MISSING_ROW_SOURCE",
        file,
        recordRef: rowRef,
        message: `Referensi sumber kosong pada ${rowRef}.`,
        remediation: "Setiap baris observasi wajib mempertahankan kolom sumber BPS.",
      });
      return;
    }

    if (!source.includes("1800")) {
      issues.push({
        gate: "G6",
        severity: "error",
        code: "G6_MISSING_DOMAIN_1800",
        file,
        recordRef: rowRef,
        message: `Referensi domain 1800 tidak tercantum pada sumber ${rowRef}: '${source}'.`,
        remediation: "Pertahankan referensi domain BPS Lampung (1800).",
      });
    }

    if (isOfficialIndicatorName(indicator)) {
      const indId = OFFICIAL_NAME_TO_INDICATOR_ID[indicator];
      const def = INDICATOR_DEFINITIONS[indId];
      const varToken = String(def.bpsVariableId);
      if (!source.includes(varToken)) {
        issues.push({
          gate: "G6",
          severity: "error",
          code: "G6_VARIABLE_ID_MISMATCH",
          file,
          recordRef: rowRef,
          message: `Sumber pada ${rowRef} tidak memuat var_id ${varToken} untuk '${indicator}'.`,
          remediation: `Pastikan sumber merujuk variabel resmi var_id=${varToken}.`,
        });
      }
      if (indId === "uhh" && !source.toUpperCase().includes("LF SP2020")) {
        issues.push({
          gate: "G6",
          severity: "error",
          code: "G6_UHH_METHODOLOGY_MISSING",
          file,
          recordRef: rowRef,
          message: `Sumber UHH pada ${rowRef} tidak mencantumkan metodologi LF SP2020.`,
          remediation:
            "Jangan mengganti UHH LF SP2020 dengan seri historis SP2010.",
        });
      }
    }
  });

  if (publicMetadata !== undefined) {
    if (!publicMetadata) {
      issues.push({
        gate: "G6",
        severity: "error",
        code: "G6_PUBLIC_METADATA_MISSING",
        file: "web/public/data/metadata-public.json",
        message: "Metadata publik tidak tersedia untuk verifikasi provenance.",
        remediation: "Jalankan pipeline kompilasi metadata publik.",
      });
    } else {
      if (publicMetadata.indicators.length !== EXPECTED_COUNTS.indicators) {
        issues.push({
          gate: "G6",
          severity: "error",
          code: "G6_METADATA_INDICATOR_COUNT",
          file: "web/public/data/metadata-public.json",
          message: `Metadata publik memiliki ${publicMetadata.indicators.length} indikator, seharusnya ${EXPECTED_COUNTS.indicators}.`,
          remediation: "Pastikan ketiga indikator BPS terdokumentasi di metadata publik.",
        });
      }
      if (publicMetadata.sourceAttribution.trim().length === 0) {
        issues.push({
          gate: "G6",
          severity: "error",
          code: "G6_EMPTY_ATTRIBUTION",
          file: "web/public/data/metadata-public.json",
          message: "Atribusi sumber BPS pada metadata publik kosong.",
          remediation: "Cantumkan atribusi BPS dan status platform independen.",
        });
      }
    }
  }

  return makeGate(
    "G6",
    "Gate 6 — Metadata and Provenance Integrity",
    csvRows.length + (publicMetadata ? 1 : 0),
    issues,
    `Seluruh ${csvRows.length} baris mempertahankan sumber BPS (domain 1800, var_id 36/243/241, LF SP2020) dan provenance metadata terverifikasi.`
  );
}

/**
 * Gate 7 — Geographic Integrity
 */
export function runGate7GeographicIntegrity(
  csvRows: readonly RawDatasetRow[],
  joinedGeoJson: JoinedGeoFeatureCollection | null | undefined
): {
  readonly result: ValidationGateResult;
  readonly geoFeatureCount: number;
  readonly geoMatchedIndicatorValues: number;
} {
  const issues: ValidationIssue[] = [];
  const file = "web/public/geojson/lampung_indicators_2025.geojson";

  if (!joinedGeoJson) {
    issues.push({
      gate: "G7",
      severity: "error",
      code: "G7_GEOJSON_MISSING",
      file,
      message: "Berkas GeoJSON gabungan 2025 tidak ditemukan atau tidak valid.",
      remediation:
        "Jalankan pipeline integrasi geospasial dari wilkerstat_kabupaten_2025_1_18_repaired.geojson.",
    });
    return {
      result: makeGate(
        "G7",
        "Gate 7 — Geographic Integrity",
        0,
        issues,
        "Gagal: GeoJSON tidak tersedia."
      ),
      geoFeatureCount: 0,
      geoMatchedIndicatorValues: 0,
    };
  }

  if (joinedGeoJson.type !== "FeatureCollection") {
    issues.push({
      gate: "G7",
      severity: "error",
      code: "G7_INVALID_GEOJSON_TYPE",
      file,
      message: `Tipe GeoJSON adalah '${String(joinedGeoJson.type)}', seharusnya 'FeatureCollection'.`,
      remediation: "Pastikan keluaran geospasial berupa FeatureCollection valid.",
    });
  }

  const features = joinedGeoJson.features ?? [];
  if (features.length !== EXPECTED_COUNTS.geoFeatures) {
    issues.push({
      gate: "G7",
      severity: "error",
      code: "G7_FEATURE_COUNT_MISMATCH",
      file,
      message: `Jumlah fitur GeoJSON adalah ${features.length}, seharusnya tepat ${EXPECTED_COUNTS.geoFeatures}.`,
      remediation:
        "Pastikan seluruh 15 kabupaten/kota Wilkerstat 2025 Periode 1 tergabung.",
    });
  }

  if (
    !joinedGeoJson.metadata?.legalBoundaryDisclaimer ||
    joinedGeoJson.metadata.legalBoundaryDisclaimer.trim().length === 0
  ) {
    issues.push({
      gate: "G7",
      severity: "error",
      code: "G7_DISCLAIMER_MISSING",
      file,
      message:
        "Penyangkalan batas pemetaan statistik Wilkerstat tidak tercantum pada metadata GeoJSON.",
      remediation:
        "Pertahankan penyangkalan resmi bahwa Wilkerstat bukan batas administratif hukum definitif.",
    });
  }

  // Build expected 2025 lookup from canonical CSV rows
  const expected2025 = new Map<
    string,
    { kemiskinan?: number; rls?: number; uhh?: number }
  >();
  for (const row of csvRows) {
    const yr = parseStrictInteger(row.tahun);
    if (!yr.ok || yr.value !== 2025) continue;
    const region = typeof row.kabupaten_kota === "string" ? row.kabupaten_kota.trim() : "";
    const ind = typeof row.indikator === "string" ? row.indikator.trim() : "";
    const num = parseStrictNumeric(row.nilai);
    if (!isRegionName(region) || !isOfficialIndicatorName(ind) || !num.ok || num.value === null) {
      continue;
    }
    const indId = OFFICIAL_NAME_TO_INDICATOR_ID[ind];
    const entry = expected2025.get(region) ?? {};
    entry[indId] = num.value;
    expected2025.set(region, entry);
  }

  const seenCodes = new Set<string>();
  let matchedIndicatorValues = 0;

  for (const feature of features) {
    const props = feature.properties;
    const code = props?.kode_wilayah;
    const ref = `feature:${String(code ?? feature.id ?? "unknown")}`;

    if (!code || !isRegionCode(code)) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_INVALID_REGION_CODE",
        file,
        recordRef: ref,
        message: `Kode wilayah BPS tidak valid pada ${ref}: '${String(code ?? "")}'.`,
        remediation: "Gunakan kode wilayah BPS 4 digit terverifikasi (1801–1872).",
      });
      continue;
    }

    if (seenCodes.has(code)) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_DUPLICATE_REGION_CODE",
        file,
        recordRef: ref,
        message: `Duplikasi fitur geografis dengan kode wilayah '${code}'.`,
        remediation: "Pastikan relasi 1:1 antara kode wilayah BPS dan fitur GeoJSON.",
      });
      continue;
    }
    seenCodes.add(code);

    const def = REGION_CODE_TO_DEFINITION[code];
    if (props.kabupaten_kota !== def.canonicalName) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_REGION_NAME_CROSSWALK_MISMATCH",
        file,
        recordRef: ref,
        message: `Nama wilayah pada kode ${code} adalah '${String(props.kabupaten_kota)}', seharusnya '${def.canonicalName}'.`,
        remediation: "Gunakan crosswalk kode 4 digit BPS dari region_name_mapping.csv.",
      });
    }

    if (props.tahun !== 2025) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_MAP_YEAR_NOT_2025",
        file,
        recordRef: ref,
        message: `Tahun pada fitur ${code} adalah ${String(props.tahun)}, harus terkunci pada 2025.`,
        remediation: "Kunci bundel geospasial v1 pada tahun referensi 2025.",
      });
    }

    if (
      !feature.geometry ||
      feature.geometry.type !== "MultiPolygon" ||
      !Array.isArray(feature.geometry.coordinates) ||
      feature.geometry.coordinates.length === 0
    ) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_INVALID_GEOMETRY",
        file,
        recordRef: ref,
        message: `Geometri pada fitur ${code} bukan MultiPolygon valid atau kosong.`,
        remediation:
          "Gunakan geometri terperbaiki wilkerstat_kabupaten_2025_1_18_repaired.geojson.",
      });
    }

    if (
      !props.catatan_metodologi_batas ||
      props.catatan_metodologi_batas.trim().length === 0
    ) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_FEATURE_DISCLAIMER_MISSING",
        file,
        recordRef: ref,
        message: `Properti catatan_metodologi_batas kosong pada fitur ${code}.`,
        remediation: "Sertakan penyangkalan batas statistik Wilkerstat pada setiap fitur.",
      });
    }

    const exp = expected2025.get(def.canonicalName);
    if (!exp) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_UNMATCHED_JOIN_REGION",
        file,
        recordRef: ref,
        message: `Tidak ditemukan nilai 2025 pada CSV utama untuk wilayah '${def.canonicalName}'.`,
        remediation: "Periksa kelengkapan observasi tahun 2025 pada dataset utama.",
      });
      continue;
    }

    const pairs: readonly [string, number | undefined, number | undefined][] = [
      ["kemiskinan_2025", props.kemiskinan_2025, exp.kemiskinan],
      ["rls_2025", props.rls_2025, exp.rls],
      ["uhh_2025", props.uhh_2025, exp.uhh],
    ];

    for (const [propName, actualVal, expectedVal] of pairs) {
      if (
        typeof actualVal !== "number" ||
        !Number.isFinite(actualVal) ||
        expectedVal === undefined ||
        Math.abs(actualVal - expectedVal) > 1e-9
      ) {
        issues.push({
          gate: "G7",
          severity: "error",
          code: "G7_VALUE_JOIN_MISMATCH",
          file,
          recordRef: `${ref}.${propName}`,
          message: `Nilai ${propName} pada ${def.canonicalName} (${String(actualVal)}) tidak cocok dengan CSV utama (${String(expectedVal)}).`,
          remediation:
            "Gabungkan ulang menggunakan nilai 2025 mentah tanpa pembulatan.",
        });
      } else {
        matchedIndicatorValues += 1;
      }
    }
  }

  for (const reg of REGION_DEFINITIONS) {
    if (!seenCodes.has(reg.bpsCode)) {
      issues.push({
        gate: "G7",
        severity: "error",
        code: "G7_MISSING_REGION_FEATURE",
        file,
        recordRef: `kode:${reg.bpsCode}`,
        message: `Fitur wilayah ${reg.canonicalName} (${reg.bpsCode}) tidak ditemukan di GeoJSON 2025.`,
        remediation: "Pastikan seluruh 15 kode BPS Lampung hadir di GeoJSON.",
      });
    }
  }

  if (matchedIndicatorValues !== EXPECTED_COUNTS.geoIndicatorMatches) {
    issues.push({
      gate: "G7",
      severity: "error",
      code: "G7_MATCHED_VALUE_COUNT_MISMATCH",
      file,
      message: `Jumlah kecocokan nilai indikator-wilayah 2025 adalah ${matchedIndicatorValues}, seharusnya tepat ${EXPECTED_COUNTS.geoIndicatorMatches}.`,
      remediation: "Verifikasi 15 wilayah × 3 indikator = 45 kecocokan 2025.",
    });
  }

  return {
    result: makeGate(
      "G7",
      "Gate 7 — Geographic Integrity",
      features.length + matchedIndicatorValues,
      issues,
      `Tepat ${features.length} fitur MultiPolygon Wilkerstat 2025 Periode 1, ${matchedIndicatorValues} kecocokan nilai 2025, 0 unmatched, dan penyangkalan batas statistik terverifikasi.`
    ),
    geoFeatureCount: features.length,
    geoMatchedIndicatorValues: matchedIndicatorValues,
  };
}

/**
 * Gate 8 — Public Asset and Build Integrity
 */
export function runGate8PublicAssetBuildIntegrity(input: {
  readonly publicCsvContent?: string | null;
  readonly publicCsvMatchesAuthoritative?: boolean;
  readonly publicFilesInventory?: readonly PublicAssetFileCheckInput[];
  readonly generatedFilesPresent?: readonly {
    readonly path: string;
    readonly exists: boolean;
    readonly reproducible: boolean;
  }[];
}): ValidationGateResult {
  const issues: ValidationIssue[] = [];
  let checkedCount = 0;

  if (!input.publicCsvContent || input.publicCsvContent.length === 0) {
    issues.push({
      gate: "G8",
      severity: "error",
      code: "G8_PUBLIC_CSV_MISSING",
      file: "web/public/data/lampung_insight_dataset.csv",
      message: "CSV publik terproses tidak ditemukan atau kosong.",
      remediation: "Jalankan pipeline pembuatan berkas unduhan publik.",
    });
  } else {
    checkedCount += 1;
    if (input.publicCsvMatchesAuthoritative === false) {
      issues.push({
        gate: "G8",
        severity: "error",
        code: "G8_PUBLIC_CSV_DIVERGENCE",
        file: "web/public/data/lampung_insight_dataset.csv",
        message:
          "CSV publik tidak cocok dengan berkas otoritatif data/processed/lampung_insight_dataset.csv.",
        remediation:
          "Salin ulang CSV publik langsung dari sumber otoritatif tanpa modifikasi nilai.",
      });
    }
    // Verify no spreadsheet formula injection in public CSV
    const lines = input.publicCsvContent
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    lines.forEach((line, lineIdx) => {
      // Quick scan per unquoted/quoted field start
      const cells: string[] = [];
      let cur = "";
      let inQ = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          inQ = !inQ;
        } else if (ch === "," && !inQ) {
          cells.push(cur);
          cur = "";
        } else {
          cur += ch;
        }
      }
      cells.push(cur);
      cells.forEach((cell, cIdx) => {
        if (hasSpreadsheetFormulaInjection(cell)) {
          issues.push({
            gate: "G8",
            severity: "error",
            code: "G8_CSV_FORMULA_INJECTION",
            file: "web/public/data/lampung_insight_dataset.csv",
            recordRef: `row:${lineIdx + 1}:col:${cIdx + 1}`,
            message: `Potensi injeksi formula spreadsheet terdeteksi pada sel '${cell}'.`,
            remediation: "Audit sumber CSV untuk karakter awal berbahaya (=, +, -, @).",
          });
        }
      });
    });
  }

  const requiredPublicPaths = [
    "data/lampung_insight_dataset.csv",
    "data/metadata-public.json",
    "data/sumber-dan-metodologi.md",
    "geojson/lampung_indicators_2025.geojson",
  ];

  const inventory = input.publicFilesInventory ?? [];
  const inventoryPaths = new Set(inventory.map((f) => f.relativePath));

  for (const reqPath of requiredPublicPaths) {
    checkedCount += 1;
    if (!inventoryPaths.has(reqPath)) {
      issues.push({
        gate: "G8",
        severity: "error",
        code: "G8_REQUIRED_PUBLIC_ASSET_MISSING",
        file: `web/public/${reqPath}`,
        message: `Aset publik wajib tidak ditemukan: web/public/${reqPath}`,
        remediation: "Jalankan npm run data:prepare sebelum build.",
      });
    }
  }

  for (const pubFile of inventory) {
    checkedCount += 1;
    // Block any raw BPS JSON files in public/
    if (
      pubFile.relativePath.includes("_raw.json") ||
      pubFile.relativePath.includes("data/raw/") ||
      pubFile.relativePath.endsWith("_validation.csv")
    ) {
      issues.push({
        gate: "G8",
        severity: "error",
        code: "G8_PROHIBITED_INTERNAL_PUBLIC_FILE",
        file: `web/public/${pubFile.relativePath}`,
        message: `Berkas internal/mentah tidak diizinkan berada di direktori publik: ${pubFile.relativePath}`,
        remediation:
          "Hapus berkas mentah/internal dari web/public/; hanya aset publik daftar putih yang diizinkan.",
      });
    }

    for (const rule of SECRET_AND_LOCAL_PATH_PATTERNS) {
      if (rule.pattern.test(pubFile.content)) {
        issues.push({
          gate: "G8",
          severity: "error",
          code: `G8_${rule.code}`,
          file: `web/public/${pubFile.relativePath}`,
          message: `Terdeteksi kebocoran ${rule.label} pada berkas publik ${pubFile.relativePath}.`,
          remediation:
            "Sanitasi berkas publik agar bebas kredensial, path lokal mesin, dan rujukan data/raw/.",
        });
      }
    }
  }

  for (const gen of input.generatedFilesPresent ?? []) {
    checkedCount += 1;
    if (!gen.exists || !gen.reproducible) {
      issues.push({
        gate: "G8",
        severity: "error",
        code: "G8_GENERATED_DATA_INVALID",
        file: gen.path,
        message: `Berkas data aplikasi terkompilasi tidak ada atau tidak reprodusibel: ${gen.path}`,
        remediation: "Jalankan npm run data:prepare untuk membangun ulang aset deterministik.",
      });
    }
  }

  return makeGate(
    "G8",
    "Gate 8 — Public Asset and Build Integrity",
    checkedCount,
    issues,
    `Seluruh aset publik wajib hadir, identik dengan sumber otoritatif, bebas raw JSON/rahasia/path lokal/injeksi formula CSV, dan data aplikasi reprodusibel.`
  );
}

/**
 * Runs all eight fail-closed validation gates and returns structured diagnostics.
 */
export function runAllValidationGates(
  input: ValidationPipelineInput
): DataQualityResult {
  const g1 = runGate1FileSourceIntegrity(
    input.sourceFiles,
    input.metadataReadable
  );
  const g2 = runGate2SchemaIntegrity(
    input.csvHeaders,
    input.csvRows,
    input.csvRawLineColumnCounts
  );
  const g3 = runGate3ObservationIntegrity(input.csvRows);
  const g4 = runGate4UniquenessCompleteness(
    input.csvRows,
    input.individualParityMismatches ?? 0
  );
  const g5 = runGate5NumericDomainIntegrity(
    input.csvRows,
    input.currentBuildYear
  );
  const g6 = runGate6MetadataProvenanceIntegrity(
    input.csvRows,
    input.publicMetadata
  );
  const g7 = runGate7GeographicIntegrity(input.csvRows, input.joinedGeoJson);
  const g8 = runGate8PublicAssetBuildIntegrity({
    publicCsvContent: input.publicCsvContent,
    publicCsvMatchesAuthoritative: input.publicCsvMatchesAuthoritative,
    publicFilesInventory: input.publicFilesInventory,
    generatedFilesPresent: input.generatedFilesPresent,
  });

  const gates: readonly ValidationGateResult[] = [
    g1,
    g2,
    g3.result,
    g4.result,
    g5,
    g6,
    g7.result,
    g8,
  ];
  const passedGates = gates.filter((g) => g.passed).length;
  const failedGates = gates.length - passedGates;
  const totalIssues = gates.reduce((sum, g) => sum + g.issues.length, 0);

  return {
    passed: failedGates === 0,
    gateCount: 8,
    passedGates,
    failedGates,
    totalIssues,
    gates,
    metrics: {
      totalObservations: input.csvRows.length,
      distinctRegions: g3.distinctRegions,
      distinctYears: g3.distinctYears,
      distinctIndicators: g3.distinctIndicators,
      missingObservations: g4.missingObservations,
      duplicateCombinations: g4.duplicateCombinations,
      geoFeatureCount: g7.geoFeatureCount,
      geoMatchedIndicatorValues: g7.geoMatchedIndicatorValues,
    },
  };
}
