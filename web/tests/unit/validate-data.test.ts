import { describe, expect, it } from "vitest";
import {
  CANONICAL_CSV_HEADERS,
  INDICATOR_DEFINITIONS,
  REGION_DEFINITIONS,
} from "@/lib/data/constants";
import {
  loadAllDatasetRecords,
  loadGeographic2025Summary,
  loadPublicMetadataPayload,
} from "@/lib/data/dataset";
import {
  runAllValidationGates,
  runGate1FileSourceIntegrity,
  runGate2SchemaIntegrity,
  runGate3ObservationIntegrity,
  runGate4UniquenessCompleteness,
  runGate5NumericDomainIntegrity,
  runGate6MetadataProvenanceIntegrity,
  runGate7GeographicIntegrity,
  runGate8PublicAssetBuildIntegrity,
} from "@/lib/data/validate-data";
import type {
  JoinedGeoFeatureCollection,
  RawDatasetRow,
} from "@/types/data.types";

function buildValidRows(): RawDatasetRow[] {
  return loadAllDatasetRecords().map((r) => ({
    kabupaten_kota: r.kabupaten_kota,
    tahun: String(r.tahun),
    indikator: r.indikator,
    nilai: r.rawValuePrecision ?? String(r.nilai ?? ""),
    satuan: r.satuan,
    sumber: r.sumber,
  }));
}

function buildValidGeoCollection(): JoinedGeoFeatureCollection {
  const geo = loadGeographic2025Summary();
  return {
    type: "FeatureCollection",
    name: "lampung_indicators_2025",
    crs: {
      type: "name",
      properties: {
        name: "urn:ogc:def:crs:OGC:1.3:CRS84",
      },
    },
    metadata: {
      datasetVersion: geo.datasetVersion,
      referenceYear: 2025,
      geometrySource: geo.geometrySource,
      geometryPeriod: geo.geometryPeriod,
      geometrySimplified: false,
      legalBoundaryDisclaimer: geo.legalBoundaryDisclaimer,
      dataSourceAttribution: "BPS Provinsi Lampung (domain 1800)",
      featureCount: 15,
      matchedIndicatorValues: 45,
    },
    features: geo.regions.map((props) => ({
      type: "Feature",
      id: props.kode_wilayah,
      properties: { ...props },
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [
            [
              [105.0, -5.0],
              [105.1, -5.0],
              [105.1, -5.1],
              [105.0, -5.0],
            ],
          ],
        ],
      },
    })),
  };
}

describe("8 Fail-Closed Pre-Build Validation Gates (lib/data/validate-data.ts)", () => {
  it("passes all 8 gates on clean authoritative inputs", () => {
    const rows = buildValidRows();
    const geo = buildValidGeoCollection();
    const meta = loadPublicMetadataPayload();
    const res = runAllValidationGates({
      currentBuildYear: 2026,
      sourceFiles: [
        {
          path: "data/processed/lampung_insight_dataset.csv",
          exists: true,
          readable: true,
          expectedSha256: "abc",
          actualSha256: "abc",
        },
      ],
      metadataReadable: true,
      csvHeaders: [...CANONICAL_CSV_HEADERS],
      csvRows: rows,
      csvRawLineColumnCounts: rows.map(() => 6),
      individualParityMismatches: 0,
      publicMetadata: meta,
      joinedGeoJson: geo,
      publicCsvContent:
        '"kabupaten_kota","tahun","indikator","nilai","satuan","sumber"\n"Metro","2025","Persentase Penduduk Miskin","6.44","persen","BPS 1800 var_id=36"\n',
      publicCsvMatchesAuthoritative: true,
      publicFilesInventory: [
        { relativePath: "data/lampung_insight_dataset.csv", content: "ok", sizeBytes: 10 },
        { relativePath: "data/metadata-public.json", content: "{}", sizeBytes: 2 },
        { relativePath: "data/sumber-dan-metodologi.md", content: "# ok", sizeBytes: 4 },
        { relativePath: "geojson/lampung_indicators_2025.geojson", content: "{}", sizeBytes: 2 },
      ],
      generatedFilesPresent: [
        { path: "lib/data/generated/dataset.generated.json", exists: true, reproducible: true },
      ],
    });
    expect(res.passed).toBe(true);
    expect(res.passedGates).toBe(8);
    expect(res.failedGates).toBe(0);
    expect(res.metrics.totalObservations).toBe(225);
    expect(res.metrics.geoMatchedIndicatorValues).toBe(45);
  });

  it("Gate 1 rejects empty source list, missing, unreadable, hash mismatch, and bad metadata", () => {
    expect(runGate1FileSourceIntegrity([], false).passed).toBe(false);
    const res = runGate1FileSourceIntegrity(
      [
        { path: "a", exists: false, readable: false },
        { path: "b", exists: true, readable: false },
        {
          path: "c",
          exists: true,
          readable: true,
          expectedSha256: "111",
          actualSha256: "222",
        },
      ],
      false
    );
    expect(res.passed).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G1_SOURCE_MISSING",
        "G1_SOURCE_UNREADABLE",
        "G1_SHA256_MISMATCH",
        "G1_METADATA_UNREADABLE",
      ])
    );
  });

  it("Gate 2 rejects bad headers, wrong column counts, missing strings, bad year, missing/non-numeric value", () => {
    const res = runGate2SchemaIntegrity(
      ["wrong"],
      [
        {
          kabupaten_kota: "",
          tahun: "2025.5",
          indikator: "",
          nilai: "",
          satuan: "",
          sumber: "",
        },
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: "Persentase Penduduk Miskin",
          nilai: "abc",
          satuan: "persen",
          sumber: "BPS",
        },
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: "Persentase Penduduk Miskin",
          nilai: Number.NaN,
          satuan: "persen",
          sumber: "BPS",
        },
      ],
      [5, 6, 6]
    );
    expect(res.passed).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G2_SCHEMA_HEADER_MISMATCH",
        "G2_ROW_COLUMN_COUNT_MISMATCH",
        "G2_MISSING_REQUIRED_FIELD",
        "G2_INVALID_YEAR_TYPE",
        "G2_MISSING_VALUE",
        "G2_NON_NUMERIC_VALUE",
      ])
    );
  });

  it("Gate 3 & Gate 4 reject unknown region, unapproved year, unsupported indicator, count mismatch, duplicates, and parity mismatch", () => {
    const g3 = runGate3ObservationIntegrity([
      {
        kabupaten_kota: "Unknown",
        tahun: 2029,
        indikator: "IPM",
        nilai: 70,
        satuan: "poin",
        sumber: "BPS",
      },
    ]);
    expect(g3.result.passed).toBe(false);
    expect(g3.result.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G3_UNKNOWN_REGION",
        "G3_UNAPPROVED_YEAR",
        "G3_UNSUPPORTED_INDICATOR",
        "G3_TOTAL_COUNT_MISMATCH",
      ])
    );

    const rows = buildValidRows();
    rows[1] = { ...rows[0]! };
    const g4 = runGate4UniquenessCompleteness(rows, 2);
    expect(g4.result.passed).toBe(false);
    expect(g4.duplicateCombinations).toBe(1);
    expect(g4.missingObservations).toBe(1);
    expect(g4.result.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G4_DUPLICATE_COMBINATION",
        "G4_MISSING_COMBINATION",
        "G4_INDIVIDUAL_CSV_PARITY_MISMATCH",
      ])
    );
  });

  it("Gate 5 rejects future years, non-integer years, non-finite numbers, poverty >100/<0, and wrong units without arbitrary RLS/UHH bounds", () => {
    const res = runGate5NumericDomainIntegrity(
      [
        {
          kabupaten_kota: "Metro",
          tahun: "bad",
          indikator: "Persentase Penduduk Miskin",
          nilai: "bad",
          satuan: "tahun",
          sumber: "BPS",
        },
        {
          kabupaten_kota: "Metro",
          tahun: 2027,
          indikator: "Persentase Penduduk Miskin",
          nilai: 105,
          satuan: "persen",
          sumber: "BPS",
        },
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: "Indikator Lain",
          nilai: 12,
          satuan: "rupiah",
          sumber: "BPS",
        },
        // Valid extreme RLS should NOT fail Gate 5 (no arbitrary limits)
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: INDICATOR_DEFINITIONS.rls.officialName,
          nilai: 18.5,
          satuan: "tahun",
          sumber: "BPS",
        },
      ],
      2026
    );
    expect(res.passed).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G5_YEAR_NOT_INTEGER",
        "G5_NON_FINITE_NUMERIC",
        "G5_INVALID_UNIT",
        "G5_YEAR_EXCEEDS_BUILD_YEAR",
        "G5_POVERTY_OUT_OF_RANGE",
        "G5_UNRECOGNIZED_UNIT",
      ])
    );
  });

  it("Gate 6 rejects missing provenance, domain 1800, var_id, LF SP2020, and broken public metadata", () => {
    const badMeta = {
      ...loadPublicMetadataPayload(),
      indicators: [],
      sourceAttribution: "   ",
    };
    const res = runGate6MetadataProvenanceIntegrity(
      [
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: INDICATOR_DEFINITIONS.kemiskinan.officialName,
          nilai: 6.44,
          satuan: "persen",
          sumber: "",
        },
        {
          kabupaten_kota: "Metro",
          tahun: 2025,
          indikator: INDICATOR_DEFINITIONS.uhh.officialName,
          nilai: 75.86,
          satuan: "tahun",
          sumber: "BPS SP2010",
        },
      ],
      badMeta
    );
    expect(res.passed).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G6_MISSING_ROW_SOURCE",
        "G6_MISSING_DOMAIN_1800",
        "G6_VARIABLE_ID_MISMATCH",
        "G6_UHH_METHODOLOGY_MISSING",
        "G6_METADATA_INDICATOR_COUNT",
        "G6_EMPTY_ATTRIBUTION",
      ])
    );
    expect(runGate6MetadataProvenanceIntegrity([], null).passed).toBe(false);
  });

  it("Gate 7 rejects missing/malformed GeoJSON, bad codes, duplicates, non-2025 year, empty geometry, missing disclaimer, and value mismatches", () => {
    const rows = buildValidRows();
    expect(runGate7GeographicIntegrity(rows, null).result.passed).toBe(false);

    const geo = buildValidGeoCollection();
    const mutated = {
      ...geo,
      type: "Feature" as unknown as "FeatureCollection",
      metadata: { ...geo.metadata, legalBoundaryDisclaimer: "" },
      features: [
        ...geo.features.slice(0, 14),
        {
          ...geo.features[0]!,
          properties: {
            ...geo.features[0]!.properties,
            kode_wilayah: "9999" as unknown as "1801",
          },
        },
        {
          ...geo.features[0]!, // duplicate 1801
        },
      ],
    };
    mutated.features[1] = {
      ...mutated.features[1]!,
      properties: {
        ...mutated.features[1]!.properties,
        kabupaten_kota: "Salah Nama" as unknown as "Tanggamus",
        tahun: 2024 as unknown as 2025,
        catatan_metodologi_batas: "",
        kemiskinan_2025: 99.99,
      },
      geometry: { type: "MultiPolygon", coordinates: [] },
    };

    const res = runGate7GeographicIntegrity(rows, mutated);
    expect(res.result.passed).toBe(false);
    expect(res.result.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G7_INVALID_GEOJSON_TYPE",
        "G7_FEATURE_COUNT_MISMATCH",
        "G7_DISCLAIMER_MISSING",
        "G7_INVALID_REGION_CODE",
        "G7_DUPLICATE_REGION_CODE",
        "G7_REGION_NAME_CROSSWALK_MISMATCH",
        "G7_MAP_YEAR_NOT_2025",
        "G7_INVALID_GEOMETRY",
        "G7_FEATURE_DISCLAIMER_MISSING",
        "G7_VALUE_JOIN_MISMATCH",
        "G7_MISSING_REGION_FEATURE",
      ])
    );
    expect(REGION_DEFINITIONS).toHaveLength(15);
  });

  it("Gate 8 rejects missing CSV, divergence, CSV formula injection, missing assets, raw JSON, leaks, and non-reproducible artifacts", () => {
    expect(
      runGate8PublicAssetBuildIntegrity({ publicCsvContent: "" }).passed
    ).toBe(false);

    const res = runGate8PublicAssetBuildIntegrity({
      publicCsvContent: '"=cmd","ok"\n',
      publicCsvMatchesAuthoritative: false,
      publicFilesInventory: [
        {
          relativePath: "data/kemiskinan_raw.json",
          content: "BPS_API_KEY=secret123456 C:\\Users\\example\\secret data/raw/a.json",
          sizeBytes: 50,
        },
      ],
      generatedFilesPresent: [
        { path: "lib/data/generated/summary.generated.json", exists: false, reproducible: false },
      ],
    });
    expect(res.passed).toBe(false);
    expect(res.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        "G8_PUBLIC_CSV_DIVERGENCE",
        "G8_CSV_FORMULA_INJECTION",
        "G8_REQUIRED_PUBLIC_ASSET_MISSING",
        "G8_PROHIBITED_INTERNAL_PUBLIC_FILE",
        "G8_SECRET_BPS_API_KEY",
        "G8_LOCAL_WINDOWS_PATH",
        "G8_RAW_INTERNAL_PATH_EXPOSURE",
        "G8_GENERATED_DATA_INVALID",
      ])
    );
  });
});
