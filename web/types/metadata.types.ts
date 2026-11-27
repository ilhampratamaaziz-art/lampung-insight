/**
 * Metadata and provenance type contracts for Lampung Insight (Wave 4C).
 * Public metadata types strictly exclude internal raw JSON file paths, API keys,
 * credentials, and local machine paths.
 */

import type {
  ApprovedYear,
  DisplayUnit,
  IndicatorId,
  OfficialIndicatorName,
  SourceUnit,
} from "@/types/data.types";

export interface DataSource {
  readonly organization: string;
  readonly provincialOffice: string;
  readonly platform: string;
  readonly domainId: 1800;
  readonly variableId: 36 | 243 | 241;
  readonly officialTableName: string;
  readonly documentationUrl: string;
  readonly officialComparisonUrl: string;
  readonly retrievalDate: string;
  readonly referencePeriod: string;
  readonly methodology: string;
  readonly rawBatchCount: number;
}

export interface CrossCheckSample {
  readonly kabupaten_kota: string;
  readonly tahun: ApprovedYear;
  readonly apiValue: string;
  readonly officialValue: string;
  readonly unit: SourceUnit;
  readonly status: "Cocok";
}

export interface IndicatorProvenance {
  readonly indicatorId: IndicatorId;
  readonly officialName: OfficialIndicatorName;
  readonly variableId: 36 | 243 | 241;
  readonly domainId: 1800;
  readonly sourceUnit: SourceUnit;
  readonly displayUnit: DisplayUnit;
  readonly decimalPrecision: 2;
  readonly yearsCovered: readonly ApprovedYear[];
  readonly observationCount: 75;
  readonly methodology: string;
  readonly referencePeriod: string;
  readonly methodologicalGuardrail: string;
  readonly crossCheckStatus: "verified";
  readonly crossCheckSummary: string;
  readonly crossCheckSamples: readonly CrossCheckSample[];
  readonly source: DataSource;
}

export interface GeographicProvenance {
  readonly sourceOrganization: string;
  readonly datasetName: string;
  readonly sourceUrl: string;
  readonly period: "2025_1 (2025 - Periode 1)";
  readonly crs: "EPSG:4326";
  readonly geometryType: "MultiPolygon";
  readonly featureCount: 15;
  readonly matchedIndicatorValues: 45;
  readonly referenceYear: 2025;
  readonly geometrySimplified: false;
  readonly crosswalkRule: string;
  readonly legalBoundaryDisclaimer: string;
}

export interface PublicDownloadCatalogEntry {
  readonly id: string;
  readonly title: string;
  readonly format: "CSV" | "GeoJSON" | "JSON" | "Markdown";
  readonly publicPath: string;
  readonly description: string;
  readonly yearCoverage: string;
  readonly recordOrFeatureCount: number | null;
  readonly sha256: string | null;
  readonly sizeBytes: number | null;
}

export interface DataMetadata {
  readonly schemaVersion: "1.0.0";
  readonly datasetVersion: string;
  readonly platformIdentity: {
    readonly name: string;
    readonly subtitle: string;
    readonly status: string;
    readonly nonAffiliationNotice: string;
  };
  readonly studyArea: string;
  readonly geographicCoverage: string;
  readonly yearsCovered: readonly ApprovedYear[];
  readonly totalObservations: 225;
  readonly regionCount: 15;
  readonly indicatorCount: 3;
  readonly dataSourceOrganizations: readonly string[];
  readonly extractionDate: string;
  readonly validationStatus: "LOLOS";
  readonly updatePolicyNotice: string;
  readonly sourceAttribution: string;
  readonly geographicDisclaimer: string;
  readonly knownLimitations: readonly string[];
  readonly indicators: readonly IndicatorProvenance[];
  readonly geographic: GeographicProvenance;
  readonly publicDownloads: readonly PublicDownloadCatalogEntry[];
}
