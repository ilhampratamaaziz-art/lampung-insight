/**
 * Deterministic Data Integration Test Suite — Lampung Insight (Wave 4C)
 * Covers all 5 mandatory verification groups from Wave 4C Section 14:
 *   14.1 Valid dataset acceptance (225 / 15 / 5 / 3 / 75)
 *   14.2 Invalid dataset rejection (10 negative test fixtures + Gate 5/8 guardrails)
 *   14.3 Read-only Data Access Layer (DAL) behavior, statistics, formatters & immutability
 *   14.4 Geographic 2025 integration behavior (15 features, 45 values, geometry & disclaimer)
 *   14.5 Build fail-closed & deterministic reproducibility verification
 *
 * Uses isolated in-memory / OS temporary fixtures for all negative tests.
 * Never mutates authoritative production source files.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

const WEB_ROOT = process.env.LAMPUNG_WEB_ROOT || process.cwd();
const DATA_ROOT = path.resolve(WEB_ROOT, "..", "data");
const DAL_DIST = process.env.LAMPUNG_DAL_DIST;

assert.ok(
  DAL_DIST && fs.existsSync(DAL_DIST),
  "LAMPUNG_DAL_DIST must be provided by scripts/run-data-tests.mjs"
);

const dal = await import(pathToFileURL(path.join(DAL_DIST, "index.mjs")).href);
const { prepareData } = await import(
  pathToFileURL(path.join(WEB_ROOT, "scripts", "prepare-data.mjs")).href
);

function sha256File(filePath) {
  return crypto
    .createHash("sha256")
    .update(fs.readFileSync(filePath))
    .digest("hex");
}

function buildValidValidationInput() {
  const csvPath = path.join(DATA_ROOT, "processed", "lampung_insight_dataset.csv");
  const csvText = fs.readFileSync(csvPath, "utf8");
  const parsed = dal.parseCsvText(csvText);

  const pubGeoPath = path.join(
    WEB_ROOT,
    "public",
    "geojson",
    "lampung_indicators_2025.geojson"
  );
  const pubMetaPath = path.join(
    WEB_ROOT,
    "public",
    "data",
    "metadata-public.json"
  );
  const pubDocPath = path.join(
    WEB_ROOT,
    "public",
    "data",
    "sumber-dan-metodologi.md"
  );
  const pubCsvPath = path.join(
    WEB_ROOT,
    "public",
    "data",
    "lampung_insight_dataset.csv"
  );

  const joinedGeoJson = JSON.parse(fs.readFileSync(pubGeoPath, "utf8"));
  const publicMetadata = JSON.parse(fs.readFileSync(pubMetaPath, "utf8"));
  const publicCsvContent = fs.readFileSync(pubCsvPath, "utf8");
  const publicDocContent = fs.readFileSync(pubDocPath, "utf8");

  return {
    currentBuildYear: 2026,
    sourceFiles: [
      {
        path: "data/processed/lampung_insight_dataset.csv",
        exists: true,
        readable: true,
        actualSha256: sha256File(csvPath),
        expectedSha256: dal.AUTHORITATIVE_SHA256_BASELINES.integratedCsv,
      },
    ],
    metadataReadable: true,
    csvHeaders: parsed.headers,
    csvRows: parsed.rows.map((r) => ({ ...r })),
    csvRawLineColumnCounts: parsed.rawLineRows.map((cells) => cells.length),
    individualParityMismatches: 0,
    publicMetadata,
    joinedGeoJson,
    publicCsvContent,
    publicCsvMatchesAuthoritative: true,
    publicFilesInventory: [
      {
        relativePath: "data/lampung_insight_dataset.csv",
        content: publicCsvContent,
        sizeBytes: Buffer.byteLength(publicCsvContent, "utf8"),
      },
      {
        relativePath: "data/metadata-public.json",
        content: JSON.stringify(publicMetadata),
        sizeBytes: Buffer.byteLength(JSON.stringify(publicMetadata), "utf8"),
      },
      {
        relativePath: "data/sumber-dan-metodologi.md",
        content: publicDocContent,
        sizeBytes: Buffer.byteLength(publicDocContent, "utf8"),
      },
      {
        relativePath: "geojson/lampung_indicators_2025.geojson",
        content: JSON.stringify(joinedGeoJson),
        sizeBytes: Buffer.byteLength(JSON.stringify(joinedGeoJson), "utf8"),
      },
    ],
    generatedFilesPresent: [
      {
        path: "web/lib/data/generated/dataset.generated.json",
        exists: true,
        reproducible: true,
      },
      {
        path: "web/lib/data/generated/summary.generated.json",
        exists: true,
        reproducible: true,
      },
      {
        path: "web/lib/data/generated/metadata.generated.json",
        exists: true,
        reproducible: true,
      },
      {
        path: "web/lib/data/generated/geo-2025-summary.generated.json",
        exists: true,
        reproducible: true,
      },
    ],
  };
}

describe("14.1 Valid dataset acceptance", () => {
  it("accepts the authoritative 225-record BPS dataset across all 8 validation gates", () => {
    const input = buildValidValidationInput();
    const report = dal.runAllValidationGates(input);

    assert.equal(report.passed, true);
    assert.equal(report.gateCount, 8);
    assert.equal(report.passedGates, 8);
    assert.equal(report.failedGates, 0);
    assert.equal(report.totalIssues, 0);
    assert.equal(report.metrics.totalObservations, 225);
    assert.equal(report.metrics.distinctRegions, 15);
    assert.equal(report.metrics.distinctYears, 5);
    assert.equal(report.metrics.distinctIndicators, 3);
    assert.equal(report.metrics.missingObservations, 0);
    assert.equal(report.metrics.duplicateCombinations, 0);
    assert.equal(report.metrics.geoFeatureCount, 15);
    assert.equal(report.metrics.geoMatchedIndicatorValues, 45);
  });
});

describe("14.2 Invalid dataset rejection (isolated in-memory negative fixtures)", () => {
  it("rejects missing required field (blank nilai must not convert to 0)", () => {
    const input = buildValidValidationInput();
    input.csvRows[0] = { ...input.csvRows[0], nilai: "" };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    const g2 = report.gates.find((g) => g.gate === "G2");
    assert.equal(g2.passed, false);
    assert.ok(g2.issues.some((i) => i.code === "G2_MISSING_VALUE"));
  });

  it("rejects duplicate (kabupaten_kota, tahun, indikator) combination", () => {
    const input = buildValidValidationInput();
    input.csvRows[1] = { ...input.csvRows[0] };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    const g4 = report.gates.find((g) => g.gate === "G4");
    assert.equal(g4.passed, false);
    assert.ok(g4.issues.some((i) => i.code === "G4_DUPLICATE_COMBINATION"));
  });

  it("rejects invalid year (future year > build year and non-integer year)", () => {
    const inputFuture = buildValidValidationInput();
    inputFuture.csvRows[0] = { ...inputFuture.csvRows[0], tahun: "2030" };
    const r1 = dal.runAllValidationGates(inputFuture);
    assert.equal(r1.passed, false);
    assert.ok(
      r1.gates
        .find((g) => g.gate === "G5")
        .issues.some((i) => i.code === "G5_YEAR_EXCEEDS_BUILD_YEAR")
    );

    const inputFloat = buildValidValidationInput();
    inputFloat.csvRows[0] = { ...inputFloat.csvRows[0], tahun: "2025.5" };
    const r2 = dal.runAllValidationGates(inputFloat);
    assert.equal(r2.passed, false);
    assert.ok(
      r2.gates
        .find((g) => g.gate === "G2")
        .issues.some((i) => i.code === "G2_INVALID_YEAR_TYPE")
    );
  });

  it("rejects non-numeric value", () => {
    const input = buildValidValidationInput();
    input.csvRows[5] = { ...input.csvRows[5], nilai: "N/A" };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G2")
        .issues.some((i) => i.code === "G2_NON_NUMERIC_VALUE")
    );
    assert.ok(
      report.gates
        .find((g) => g.gate === "G5")
        .issues.some((i) => i.code === "G5_NON_FINITE_NUMERIC")
    );
  });

  it("rejects poverty percentage outside 0–100 (both >100 and <0)", () => {
    const idxPov = buildValidValidationInput().csvRows.findIndex(
      (r) => r.indikator === "Persentase Penduduk Miskin"
    );
    const inputHigh = buildValidValidationInput();
    inputHigh.csvRows[idxPov] = { ...inputHigh.csvRows[idxPov], nilai: "105.25" };
    const rHigh = dal.runAllValidationGates(inputHigh);
    assert.equal(rHigh.passed, false);
    assert.ok(
      rHigh.gates
        .find((g) => g.gate === "G5")
        .issues.some((i) => i.code === "G5_POVERTY_OUT_OF_RANGE")
    );

    const inputNeg = buildValidValidationInput();
    inputNeg.csvRows[idxPov] = { ...inputNeg.csvRows[idxPov], nilai: "-2.10" };
    const rNeg = dal.runAllValidationGates(inputNeg);
    assert.equal(rNeg.passed, false);
    assert.ok(
      rNeg.gates
        .find((g) => g.gate === "G5")
        .issues.some((i) => i.code === "G5_POVERTY_OUT_OF_RANGE")
    );
  });

  it("rejects missing source reference", () => {
    const input = buildValidValidationInput();
    input.csvRows[10] = { ...input.csvRows[10], sumber: "   " };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G6")
        .issues.some((i) => i.code === "G6_MISSING_ROW_SOURCE")
    );
  });

  it("rejects unknown region", () => {
    const input = buildValidValidationInput();
    input.csvRows[0] = { ...input.csvRows[0], kabupaten_kota: "Kota Fiktif" };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G3")
        .issues.some((i) => i.code === "G3_UNKNOWN_REGION")
    );
  });

  it("rejects unsupported indicator (e.g. old methodology or poor headcount)", () => {
    const input = buildValidValidationInput();
    input.csvRows[0] = {
      ...input.csvRows[0],
      indikator: "Jumlah Penduduk Miskin",
    };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G3")
        .issues.some((i) => i.code === "G3_UNSUPPORTED_INDICATOR")
    );
  });

  it("rejects invalid unit for indicator", () => {
    const input = buildValidValidationInput();
    const idxRls = input.csvRows.findIndex(
      (r) => r.indikator === "Rata-rata Lama Sekolah (Metode Baru)"
    );
    input.csvRows[idxRls] = { ...input.csvRows[idxRls], satuan: "persen" };
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G5")
        .issues.some((i) => i.code === "G5_INVALID_UNIT")
    );
  });

  it("rejects incorrect total observation count (224 rows)", () => {
    const input = buildValidValidationInput();
    input.csvRows.pop();
    const report = dal.runAllValidationGates(input);
    assert.equal(report.passed, false);
    assert.ok(
      report.gates
        .find((g) => g.gate === "G3")
        .issues.some((i) => i.code === "G3_TOTAL_COUNT_MISMATCH")
    );
    assert.ok(
      report.gates
        .find((g) => g.gate === "G4")
        .issues.some((i) => i.code === "G4_MISSING_COMBINATION")
    );
  });

  it("does NOT impose unsupported arbitrary numeric bounds on RLS or UHH in Gate 5", () => {
    const sampleRows = [
      {
        kabupaten_kota: "Metro",
        tahun: "2025",
        indikator: "Rata-rata Lama Sekolah (Metode Baru)",
        nilai: "28.50",
        satuan: "tahun",
        sumber: "BPS Web API, domain 1800, var_id 243",
      },
      {
        kabupaten_kota: "Metro",
        tahun: "2025",
        indikator: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
        nilai: "105.00",
        satuan: "tahun",
        sumber: "BPS Web API, domain 1800, var_id 241, metode LF SP2020",
      },
    ];
    const g5 = dal.runGate5NumericDomainIntegrity(sampleRows, 2026);
    assert.equal(g5.passed, true);
  });

  it("rejects public asset leaks (raw JSON, local Windows path, API key, CSV formula injection)", () => {
    const g8 = dal.runGate8PublicAssetBuildIntegrity({
      publicCsvContent:
        "kabupaten_kota,tahun,indikator,nilai,satuan,sumber\n=SUM(A1),2025,Persentase Penduduk Miskin,9.93,persen,BPS",
      publicCsvMatchesAuthoritative: true,
      publicFilesInventory: [
        {
          relativePath: "data/kemiskinan_2021_2023_raw.json",
          content: '{"path":"C:\\\\Users\\\\example\\\\secret","BPS_API_KEY":"abcdef123456"}',
          sizeBytes: 64,
        },
      ],
      generatedFilesPresent: [],
    });
    assert.equal(g8.passed, false);
    assert.ok(g8.issues.some((i) => i.code === "G8_CSV_FORMULA_INJECTION"));
    assert.ok(g8.issues.some((i) => i.code === "G8_PROHIBITED_INTERNAL_PUBLIC_FILE"));
    assert.ok(g8.issues.some((i) => i.code === "G8_LOCAL_WINDOWS_PATH"));
    assert.ok(g8.issues.some((i) => i.code === "G8_SECRET_BPS_API_KEY"));
  });
});

describe("14.3 Read-only Data Access Layer (DAL) behavior", () => {
  it("queries all observations, by indicator, by year, by region, and combined filters", () => {
    const all = dal.getAllObservations();
    assert.equal(all.status, "ok");
    assert.equal(all.count, 225);

    for (const id of ["kemiskinan", "rls", "uhh"]) {
      const res = dal.getObservationsByIndicator(id);
      assert.equal(res.status, "ok");
      assert.equal(res.count, 75);
    }

    for (const yr of [2021, 2022, 2023, 2024, 2025]) {
      const res = dal.getObservationsByYear(yr);
      assert.equal(res.status, "ok");
      assert.equal(res.count, 45);
    }

    const regions = dal.getAvailableRegions();
    assert.equal(regions.length, 15);
    for (const reg of regions) {
      const res = dal.getObservationsByRegion(reg);
      assert.equal(res.status, "ok");
      assert.equal(res.count, 15);
    }

    const pov2025 = dal.getObservationsByIndicatorAndYear("kemiskinan", 2025);
    assert.equal(pov2025.status, "ok");
    assert.equal(pov2025.count, 15);

    // Verify exact 2-decimal precision preservation ("10.10" for Tanggamus 2025 poverty)
    const tanggamusPov = dal.getObservation("Tanggamus", "kemiskinan", 2025);
    assert.equal(tanggamusPov.status, "ok");
    assert.equal(tanggamusPov.record.nilai, 10.1);
    assert.equal(tanggamusPov.record.rawValuePrecision, "10.10");
    assert.equal(
      dal.formatIndicatorValue(
        tanggamusPov.record.nilai,
        "kemiskinan",
        tanggamusPov.record.rawValuePrecision
      ),
      "10,10%"
    );
  });

  it("handles unsupported indicator, unknown region, and unavailable year explicitly without substitution", () => {
    const badInd = dal.getObservationsByIndicator("hls");
    assert.equal(badInd.status, "unsupported_indicator");
    assert.equal(badInd.count, 0);
    assert.deepEqual(badInd.data, []);

    const badReg = dal.getObservationsByRegion("Kota Bandar Lampung");
    assert.equal(badReg.status, "unknown_region");
    assert.equal(badReg.count, 0);

    const badYr2020 = dal.getObservationsByYear(2020);
    assert.equal(badYr2020.status, "unavailable_year");
    assert.equal(badYr2020.count, 0);

    const badYr2026 = dal.getObservationsByYear(2026);
    assert.equal(badYr2026.status, "unavailable_year");
    assert.equal(badYr2026.count, 0);

    const noPrev2021 = dal.compareWithPreviousYear("Metro", "uhh", 2021);
    assert.equal(noPrev2021.status, "unavailable");
    assert.equal(noPrev2021.absoluteChange, null);
  });

  it("computes deterministic descriptive statistics matching verified Wave 2E values", () => {
    const pov2025 = dal.getObservationsByIndicatorAndYear("kemiskinan", 2025);
    const stats = dal.summarizeObservations(pov2025.data);
    assert.equal(stats.count, 15);
    assert.equal(stats.validCount, 15);
    assert.equal(stats.missingCount, 0);
    assert.ok(Math.abs(stats.mean - 9.546) < 1e-6);
    assert.equal(stats.min, 5.92);
    assert.equal(stats.max, 15.78);
    assert.equal(stats.range, 9.86);
    assert.deepEqual(stats.minRegions, ["Mesuji"]);
    assert.deepEqual(stats.maxRegions, ["Lampung Utara"]);

    // Safe empty input handling (never converts empty to 0)
    assert.equal(dal.calculateMean([]), null);
    assert.equal(dal.calculateMin([null, undefined]), null);
    assert.equal(dal.calculateMax([]), null);
    assert.equal(dal.calculateRange([]), null);
    assert.equal(dal.formatIdNumber(null), "Tidak tersedia");

    // Verify year-over-year & 2021->2025 comparison
    const pesawaranChange = dal.compareYears(
      "Pesawaran",
      "kemiskinan",
      2021,
      2025
    );
    assert.equal(pesawaranChange.status, "ok");
    assert.equal(pesawaranChange.absoluteChange, -4.18);
    assert.equal(
      dal.formatIndicatorChange(pesawaranChange.absoluteChange, "kemiskinan"),
      "\u22124,18 pp"
    );

    const latestMetroUhh = dal.getLatestObservation("Metro", "uhh");
    assert.equal(latestMetroUhh.status, "ok");
    assert.equal(latestMetroUhh.record.tahun, 2025);
    assert.equal(latestMetroUhh.record.nilai, 75.86);
  });

  it("enforces read-only immutability and exposes sanitized metadata & provenance", () => {
    const all = dal.getAllObservations();
    assert.throws(() => {
      // @ts-expect-error intentional runtime immutability verification
      all.data.push(all.data[0]);
    }, TypeError);
    assert.throws(() => {
      // @ts-expect-error intentional runtime immutability verification
      all.data[0].nilai = 999;
    }, TypeError);

    const prov = dal.getDataProvenance();
    assert.equal(prov.validationStatus, "LOLOS");
    assert.equal(prov.sources.length, 3);
    assert.equal(dal.getDatasetSummary().totalObservations, 225);
    assert.equal(dal.getAllIndicators().length, 3);
    assert.equal(dal.getPublicDownloadCatalog().length, 4);
  });
});

describe("14.4 Geographic 2025 integration behavior", () => {
  it("verifies 15 MultiPolygon features, exact BPS IDs, 45 values, PUM normalization, and disclaimer", () => {
    const geoPath = path.join(
      WEB_ROOT,
      "public",
      "geojson",
      "lampung_indicators_2025.geojson"
    );
    const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));

    assert.equal(geo.type, "FeatureCollection");
    assert.equal(geo.features.length, 15);
    assert.equal(geo.metadata.referenceYear, 2025);
    assert.equal(geo.metadata.matchedIndicatorValues, 45);
    assert.equal(geo.metadata.geometrySimplified, false);
    assert.ok(geo.metadata.legalBoundaryDisclaimer.includes("Wilkerstat 2025"));

    const codes = new Set();
    let matchedValues = 0;

    for (const ft of geo.features) {
      assert.equal(ft.geometry.type, "MultiPolygon");
      assert.ok(ft.geometry.coordinates.length > 0);
      // Sample first coordinate within Lampung WGS84 bounding box
      const [lon, lat] = ft.geometry.coordinates[0][0][0];
      assert.ok(lon > 103 && lon < 107, `Unexpected longitude ${lon}`);
      assert.ok(lat > -7 && lat < -3, `Unexpected latitude ${lat}`);

      const code = ft.properties.kode_wilayah;
      assert.equal(ft.id, code);
      assert.equal(codes.has(code), false);
      codes.add(code);
      assert.equal(ft.properties.tahun, 2025);

      const name = ft.properties.kabupaten_kota;
      const pov = dal.getObservation(name, "kemiskinan", 2025).record;
      const rls = dal.getObservation(name, "rls", 2025).record;
      const uhh = dal.getObservation(name, "uhh", 2025).record;

      assert.equal(ft.properties.kemiskinan_2025, pov.nilai);
      assert.equal(ft.properties.rls_2025, rls.nilai);
      assert.equal(ft.properties.uhh_2025, uhh.nilai);
      matchedValues += 3;
    }

    assert.equal(codes.size, 15);
    assert.equal(matchedValues, 45);

    // Pringsewu PUM normalized to "18.10" without modifying source CSV
    const pringsewu = dal.getRegion2025GeoProperties("1810");
    assert.ok(pringsewu);
    assert.equal(pringsewu.kabupaten_kota, "Pringsewu");
    assert.equal(pringsewu.kode_kemendagri_pum, "18.10");
  });
});

describe("14.5 Build fail-closed & deterministic reproducibility behavior", () => {
  it("exits 0 when all 8 validation gates pass on the real workspace", () => {
    const res = spawnSync(
      process.execPath,
      [path.join(WEB_ROOT, "scripts", "validate-data.mjs"), "--json"],
      { cwd: WEB_ROOT, encoding: "utf8" }
    );
    assert.equal(res.status, 0);
    const json = JSON.parse(res.stdout);
    assert.equal(json.passed, true);
    assert.equal(json.passedGates, 8);
  });

  it("produces 100% reproducible byte-for-byte identical outputs across repeated prepare runs", () => {
    const tmpA = fs.mkdtempSync(path.join(os.tmpdir(), "li-repro-a-"));
    const tmpB = fs.mkdtempSync(path.join(os.tmpdir(), "li-repro-b-"));
    try {
      const runA = prepareData({
        dataRoot: DATA_ROOT,
        webRoot: tmpA,
        quiet: true,
      });
      const runB = prepareData({
        dataRoot: DATA_ROOT,
        webRoot: tmpB,
        quiet: true,
      });
      assert.deepEqual(runA.generatedFiles, runB.generatedFiles);
      assert.deepEqual(runA.publicFiles, runB.publicFiles);
    } finally {
      fs.rmSync(tmpA, { recursive: true, force: true });
      fs.rmSync(tmpB, { recursive: true, force: true });
    }
  });

  it("fails closed with non-zero exit code when a required gate fails on an isolated corrupted fixture", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "li-failclosed-"));
    const fakeData = path.join(tmpRoot, "data");
    const fakeWeb = path.join(tmpRoot, "web");
    try {
      fs.mkdirSync(path.join(fakeData, "processed"), { recursive: true });
      fs.writeFileSync(
        path.join(fakeData, "processed", "lampung_insight_dataset.csv"),
        "kabupaten_kota,tahun,indikator,nilai,satuan,sumber\nBandar Lampung,2025,Persentase Penduduk Miskin,999.99,persen,corrupted\n",
        "utf8"
      );
      fs.mkdirSync(path.join(fakeWeb, "public", "data"), { recursive: true });

      const res = spawnSync(
        process.execPath,
        [
          path.join(WEB_ROOT, "scripts", "validate-data.mjs"),
          "--data-root",
          fakeData,
          "--web-root",
          fakeWeb,
          "--json",
        ],
        { cwd: WEB_ROOT, encoding: "utf8" }
      );

      assert.notEqual(res.status, 0);
      const report = JSON.parse(res.stdout);
      assert.equal(report.passed, false);
      assert.ok(report.failedGates >= 1);
      assert.equal(
        report.gates.find((g) => g.gate === "G1").passed,
        false
      );
      assert.equal(
        report.gates.find((g) => g.gate === "G5").passed,
        false
      );
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
