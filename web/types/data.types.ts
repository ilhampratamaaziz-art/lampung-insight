/**
 * Strict canonical data contracts for Lampung Insight (Wave 4C).
 * Aligned with BPS_WAVE_3D3_DATA_CONTRACT.md and authoritative BPS Lampung datasets.
 * Zero `any` policy — all records and queries are strictly typed and read-only.
 */

export type IndicatorId = "kemiskinan" | "rls" | "uhh";

export type IndicatorRouteSlug = "kemiskinan" | "pendidikan" | "kesehatan";

export type OfficialIndicatorName =
  | "Persentase Penduduk Miskin"
  | "Rata-rata Lama Sekolah (Metode Baru)"
  | "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)";

export type SourceUnit = "persen" | "tahun";

export type DisplayUnit = "%" | "Tahun";

export type ChangeUnit = "poin persentase (pp)" | "Tahun";

export type ApprovedYear = 2021 | 2022 | 2023 | 2024 | 2025;

export type RegionCode =
  | "1801"
  | "1802"
  | "1803"
  | "1804"
  | "1805"
  | "1806"
  | "1807"
  | "1808"
  | "1809"
  | "1810"
  | "1811"
  | "1812"
  | "1813"
  | "1871"
  | "1872";

export type RegionName =
  | "Lampung Barat"
  | "Tanggamus"
  | "Lampung Selatan"
  | "Lampung Timur"
  | "Lampung Tengah"
  | "Lampung Utara"
  | "Way Kanan"
  | "Tulang Bawang"
  | "Pesawaran"
  | "Pringsewu"
  | "Mesuji"
  | "Tulang Bawang Barat"
  | "Pesisir Barat"
  | "Bandar Lampung"
  | "Metro";

export type RegionCategory = "Kabupaten" | "Kota";

/**
 * Explicit distinction between:
 * - "present": valid finite numeric observation (including numeric 0 when legitimate)
 * - "missing": genuine missing/blank/null value (never converted to 0)
 * - "unavailable": requested region/year/indicator combination does not exist in dataset
 * - "invalid": malformed or out-of-contract value rejected by validation gates
 */
export type ObservationValueState =
  | "present"
  | "missing"
  | "unavailable"
  | "invalid";

/**
 * Unvalidated row shape read directly from CSV or test fixtures prior to validation.
 */
export interface RawDatasetRow {
  readonly kabupaten_kota?: string | null;
  readonly tahun?: string | number | null;
  readonly indikator?: string | null;
  readonly nilai?: string | number | null;
  readonly satuan?: string | null;
  readonly sumber?: string | null;
}

/**
 * Canonical six-column statistical record enriched with explicit internal lookup keys
 * and preserved string decimal precision.
 */
export interface DatasetRecord {
  readonly kabupaten_kota: RegionName;
  readonly tahun: ApprovedYear;
  readonly indikator: OfficialIndicatorName;
  readonly nilai: number | null;
  readonly satuan: SourceUnit;
  readonly sumber: string;
  readonly indicatorId: IndicatorId;
  readonly regionCode: RegionCode;
  readonly rawValuePrecision: string | null;
  readonly valueState: ObservationValueState;
}

export interface IndicatorDefinition {
  readonly id: IndicatorId;
  readonly routeSlug: IndicatorRouteSlug;
  readonly officialName: OfficialIndicatorName;
  readonly shortLabel: string;
  readonly bpsVariableId: 36 | 243 | 241;
  readonly bpsDomainId: 1800;
  readonly sourceUnit: SourceUnit;
  readonly displayUnit: DisplayUnit;
  readonly changeUnit: ChangeUnit;
  readonly methodology: string;
  readonly referencePeriod: string;
  readonly decimalPrecision: 2;
  readonly preferredDirection: "lower" | "higher";
  readonly expectedObservations: 75;
  readonly prohibitedSubstitutions: readonly string[];
  readonly officialCrossCheckStatus: "verified";
}

export interface RegionDefinition {
  readonly bpsCode: RegionCode;
  readonly kemendagriPumCode: string;
  readonly canonicalName: RegionName;
  readonly administrativeName: string;
  readonly wilkerstatName: string;
  readonly category: RegionCategory;
  readonly kdprov: "18";
  readonly kdkab: string;
  readonly mappingRule: string;
  readonly verificationStatus: string;
}

export interface IndicatorRangeSummary {
  readonly indicatorId: IndicatorId;
  readonly officialName: OfficialIndicatorName;
  readonly count: number;
  readonly unit: SourceUnit;
  readonly displayUnit: DisplayUnit;
  readonly min: number;
  readonly max: number;
  readonly minRaw: string;
  readonly maxRaw: string;
}

export interface DatasetSummary {
  readonly datasetVersion: string;
  readonly sourceCsvSha256: string;
  readonly sourceCollectionDate: string;
  readonly totalObservations: number;
  readonly regionCount: number;
  readonly yearCount: number;
  readonly indicatorCount: number;
  readonly years: readonly ApprovedYear[];
  readonly observationsPerIndicator: Readonly<Record<IndicatorId, number>>;
  readonly missingObservations: number;
  readonly duplicateCombinations: number;
  readonly indicatorRanges: Readonly<Record<IndicatorId, IndicatorRangeSummary>>;
}

export type QueryStatus =
  | "ok"
  | "unavailable_year"
  | "unknown_region"
  | "unsupported_indicator"
  | "empty";

export interface QueryResult<T> {
  readonly status: QueryStatus;
  readonly data: readonly T[];
  readonly count: number;
  readonly message?: string;
}

export interface SingleObservationResult {
  readonly status: QueryStatus | "missing_value";
  readonly record: DatasetRecord | null;
  readonly message?: string;
}

export interface DescriptiveStatsSummary {
  readonly count: number;
  readonly validCount: number;
  readonly missingCount: number;
  readonly mean: number | null;
  readonly min: number | null;
  readonly max: number | null;
  readonly range: number | null;
  readonly minRegions: readonly RegionName[];
  readonly maxRegions: readonly RegionName[];
}

export interface YearComparisonResult {
  readonly status: "ok" | "unavailable";
  readonly region: RegionName | string;
  readonly indicatorId: IndicatorId;
  readonly fromYear: number;
  readonly toYear: number;
  readonly fromValue: number | null;
  readonly toValue: number | null;
  readonly absoluteChange: number | null;
  readonly changeUnit: ChangeUnit;
  readonly message?: string;
}

export type ValidationGateId =
  | "G1"
  | "G2"
  | "G3"
  | "G4"
  | "G5"
  | "G6"
  | "G7"
  | "G8";

export type ValidationSeverity = "error" | "info";

export interface ValidationIssue {
  readonly gate: ValidationGateId;
  readonly severity: ValidationSeverity;
  readonly code: string;
  readonly file: string;
  readonly recordRef?: string;
  readonly message: string;
  readonly remediation: string;
}

export interface ValidationGateResult {
  readonly gate: ValidationGateId;
  readonly name: string;
  readonly passed: boolean;
  readonly checkedCount: number;
  readonly issues: readonly ValidationIssue[];
  readonly summary: string;
}

export interface DataQualityMetrics {
  readonly totalObservations: number;
  readonly distinctRegions: number;
  readonly distinctYears: number;
  readonly distinctIndicators: number;
  readonly missingObservations: number;
  readonly duplicateCombinations: number;
  readonly geoFeatureCount: number;
  readonly geoMatchedIndicatorValues: number;
}

export interface DataQualityResult {
  readonly passed: boolean;
  readonly gateCount: 8;
  readonly passedGates: number;
  readonly failedGates: number;
  readonly totalIssues: number;
  readonly gates: readonly ValidationGateResult[];
  readonly metrics: DataQualityMetrics;
}

export type GeoJSONPosition = readonly [number, number];

export interface GeoJSONMultiPolygon {
  readonly type: "MultiPolygon";
  readonly coordinates: readonly (readonly (readonly GeoJSONPosition[])[])[];
}

export interface JoinedGeoFeatureProperties {
  readonly kode_wilayah: RegionCode;
  readonly kdprov: "18";
  readonly kdkab: string;
  readonly kode_kemendagri_pum: string;
  readonly kabupaten_kota: RegionName;
  readonly nama_wilayah_administratif: string;
  readonly nama_wilkerstat_asli: string;
  readonly kategori_wilayah: RegionCategory;
  readonly tahun: 2025;
  readonly kemiskinan_2025: number;
  readonly kemiskinan_2025_presisi: string;
  readonly kemiskinan_satuan: "persen";
  readonly kemiskinan_satuan_tampilan: "%";
  readonly kemiskinan_sumber: string;
  readonly rls_2025: number;
  readonly rls_2025_presisi: string;
  readonly rls_satuan: "tahun";
  readonly rls_satuan_tampilan: "Tahun";
  readonly rls_sumber: string;
  readonly uhh_2025: number;
  readonly uhh_2025_presisi: string;
  readonly uhh_satuan: "tahun";
  readonly uhh_satuan_tampilan: "Tahun";
  readonly uhh_sumber: string;
  readonly sumber_geometri: string;
  readonly periode_geometri: "2025_1 (2025 - Periode 1)";
  readonly catatan_metodologi_batas: string;
}

export interface JoinedGeoFeature {
  readonly type: "Feature";
  readonly id: RegionCode;
  readonly properties: JoinedGeoFeatureProperties;
  readonly geometry: GeoJSONMultiPolygon;
}

export interface JoinedGeoFeatureCollection {
  readonly type: "FeatureCollection";
  readonly name: string;
  readonly crs: {
    readonly type: "name";
    readonly properties: {
      readonly name: "urn:ogc:def:crs:OGC:1.3:CRS84";
    };
  };
  readonly metadata: {
    readonly datasetVersion: string;
    readonly referenceYear: 2025;
    readonly featureCount: 15;
    readonly matchedIndicatorValues: 45;
    readonly geometrySource: string;
    readonly geometryPeriod: "2025_1 (2025 - Periode 1)";
    readonly geometrySimplified: false;
    readonly legalBoundaryDisclaimer: string;
    readonly dataSourceAttribution: string;
  };
  readonly features: readonly JoinedGeoFeature[];
}

export interface GeneratedDatasetPayload {
  readonly datasetVersion: string;
  readonly sourceCsvSha256: string;
  readonly sourceCollectionDate: string;
  readonly records: readonly DatasetRecord[];
}

export interface GeneratedGeoSummaryPayload {
  readonly datasetVersion: string;
  readonly referenceYear: 2025;
  readonly featureCount: 15;
  readonly matchedRegionCount: 15;
  readonly unmatchedRegionCount: 0;
  readonly duplicateRegionCount: 0;
  readonly matchedIndicatorValues: 45;
  readonly geometrySource: string;
  readonly geometryPeriod: "2025_1 (2025 - Periode 1)";
  readonly crs: "EPSG:4326";
  readonly geometryType: "MultiPolygon";
  readonly geometrySimplified: false;
  readonly repairedSourceGeoJsonSha256: string;
  readonly publicGeoJsonSha256: string;
  readonly legalBoundaryDisclaimer: string;
  readonly regions: readonly JoinedGeoFeatureProperties[];
}
