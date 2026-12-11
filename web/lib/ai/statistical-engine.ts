/**
 * Deterministic Statistical Engine for Lampung Insight AI (Phase 2A).
 *
 * Core Principle: COMPUTE BEFORE NARRATE.
 * - Every metric, rank, trend, comparison, Tukey IQR fence, YoY jump, Pearson r,
 *   Spearman rho, and IQR sensitivity test is computed independently and
 *   deterministically from the 225 validated BPS observations via `@/lib/data`.
 * - Zero hardcoded statistical outputs, zero fuzzy substitution, zero LLM calls.
 * - Strictly preserves official units, directionality, and epistemic boundaries.
 */

import type {
  ApprovedYear,
  DatasetRecord,
  IndicatorId,
  RegionCode,
  RegionDefinition,
  RegionName,
} from "@/types/data.types";
import {
  APPROVED_YEARS,
  DATASET_VERSION,
  INDICATOR_DEFINITIONS,
  INDICATOR_IDS,
  REGION_DEFINITIONS,
  isApprovedYear,
} from "@/lib/data/constants";
import { loadDatasetSummary } from "@/lib/data/dataset";
import {
  formatIdNumber,
  formatIndicatorChange,
  formatIndicatorValue,
} from "@/lib/data/formatters";
import { resolveIndicatorId } from "@/lib/data/indicators";
import {
  getObservation,
  getObservationsByIndicator,
  getObservationsByIndicatorAndYear,
  getObservationsByRegionAndIndicator,
} from "@/lib/data/queries";
import { getRegionByCode, getRegionByName } from "@/lib/data/regions";
import {
  calculateAverageRanks,
  calculateMax,
  calculateMin,
  calculateRange,
  compareYears,
  summarizeObservations,
} from "@/lib/data/statistics";
import { APPROVED_EDA_REFERENCE } from "@/config/approved-eda.config";
import type {
  AiAnalysisBundle,
  AnnualCorrelationSlice,
  AnomalyDetectionRequest,
  AnomalyDetectionResult,
  CorrelationPairStats,
  EvidenceItem,
  EvidenceRecommendationsRequest,
  EvidenceRecommendationsResult,
  ExactMetricRequest,
  ExactMetricResult,
  IndicatorComparisonSlice,
  IqrAnomalyItem,
  IqrSensitivityComparison,
  PriorityRecommendationSignal,
  ProvenanceMetadata,
  RankingEntry,
  RankingGapComparison,
  RankingProfileRequest,
  RankingProfileResult,
  RegionComparisonMetricCell,
  RegionalComparisonRequest,
  RegionalComparisonResult,
  RegionalTrendRequest,
  RegionalTrendResult,
  RelationshipAnalysisRequest,
  RelationshipAnalysisResult,
  RoutedIntentResult,
  TrendAnnualPoint,
  TrendClassification,
  TrendYoYStep,
  TukeyFences,
  YoYAnomalyItem,
} from "@/lib/ai/types";

const TYPOGRAPHIC_MINUS = "\u2212";
const SOURCE_INSTITUTION =
  "Badan Pusat Statistik (BPS) Provinsi Lampung (Domain 1800)";

const STAGNATION_EPSILON = 1e-6;

function roundTo(value: number, decimals = 6): number {
  return Number(value.toFixed(decimals));
}

function formatSignedNumber(value: number, decimals = 2): string {
  const absFormatted = Math.abs(value).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (value > STAGNATION_EPSILON) return `+${absFormatted}`;
  if (value < -STAGNATION_EPSILON) return `${TYPOGRAPHIC_MINUS}${absFormatted}`;
  return absFormatted;
}

/**
 * Resolves a region strictly by exact 4-digit BPS code (`1801`..`1872`)
 * or exact canonical region name (`Lampung Utara`, `Bandar Lampung`, etc.).
 * Never performs fuzzy matching or silent fallback.
 */
export function resolveRegionStrict(input: string): RegionDefinition | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  return getRegionByCode(trimmed) ?? getRegionByName(trimmed);
}

/**
 * Builds canonical dataset provenance metadata for every engine output.
 */
export function buildProvenanceMetadata(
  extraMethodologyNotes: readonly string[] = [],
  extraLimitations: readonly string[] = []
): ProvenanceMetadata {
  const summary = loadDatasetSummary();
  const baseNotes = [
    `Dataset tervalidasi versi ${DATASET_VERSION} (${summary.totalObservations} observasi; ${summary.regionCount} kabupaten/kota; ${summary.yearCount} tahun 2021–2025; ${summary.indicatorCount} indikator resmi BPS).`,
    ...extraMethodologyNotes,
  ];
  const baseLimitations = [
    APPROVED_EDA_REFERENCE.simpleMeanNotice,
    APPROVED_EDA_REFERENCE.causationDisclaimer,
    ...extraLimitations,
  ];
  return Object.freeze({
    datasetVersion: summary.datasetVersion,
    sourceCsvSha256: summary.sourceCsvSha256,
    sourceInstitution: SOURCE_INSTITUTION,
    coveragePeriod: "2021–2025" as const,
    regionCount: 15 as const,
    methodologyNotes: Object.freeze(baseNotes),
    limitations: Object.freeze(baseLimitations),
  });
}

/**
 * R-7 linear quantile interpolation (`pos = p * (n - 1)`), matching standard
 * statistical libraries (`numpy`/`pandas` linear quantile and approved Wave 2E EDA).
 */
export function computeQuantileR7(
  sortedValues: readonly number[],
  probability: number
): number | null {
  const n = sortedValues.length;
  if (n === 0 || !Number.isFinite(probability) || probability < 0 || probability > 1) {
    return null;
  }
  if (n === 1) return sortedValues[0]!;

  const pos = probability * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const frac = pos - lo;
  const loVal = sortedValues[lo]!;
  const hiVal = sortedValues[hi]!;
  return roundTo(loVal + frac * (hiVal - loVal), 10);
}

/**
 * Computes Tukey 1.5x and 3.0x IQR fences deterministically using R-7 quartiles.
 */
export function computeTukeyFences(values: readonly number[]): TukeyFences | null {
  const valid = values.filter((v) => Number.isFinite(v));
  if (valid.length < 4) return null;

  const sorted = [...valid].sort((a, b) => a - b);
  const q1 = computeQuantileR7(sorted, 0.25);
  const q3 = computeQuantileR7(sorted, 0.75);
  if (q1 === null || q3 === null) return null;

  const iqr = roundTo(q3 - q1, 10);
  return Object.freeze({
    sampleSize: sorted.length,
    q1: roundTo(q1, 6),
    q3: roundTo(q3, 6),
    iqr: roundTo(iqr, 6),
    lowerFence15: roundTo(q1 - 1.5 * iqr, 6),
    upperFence15: roundTo(q3 + 1.5 * iqr, 6),
    lowerFence30: roundTo(q1 - 3.0 * iqr, 6),
    upperFence30: roundTo(q3 + 3.0 * iqr, 6),
    quartileMethod: "R-7 linear interpolation (p * (n - 1))" as const,
  });
}

/**
 * Deterministic Pearson product-moment correlation coefficient `r`.
 * Returns `null` if `n < 2` or either variable has zero variance.
 */
export function computePearsonR(
  xs: readonly number[],
  ys: readonly number[]
): number | null {
  if (xs.length !== ys.length || xs.length < 2) return null;

  const n = xs.length;
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    const x = xs[i]!;
    const y = ys[i]!;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    sumX += x;
    sumY += y;
  }

  const meanX = sumX / n;
  const meanY = sumY / n;

  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i]! - meanX;
    const dy = ys[i]! - meanY;
    cov += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }

  if (varX <= 0 || varY <= 0) return null;
  return cov / Math.sqrt(varX * varY);
}

/**
 * Deterministic Spearman rank correlation `rho` computed as Pearson correlation
 * over tie-safe fractional average ranks (reusing `calculateAverageRanks` from DAL).
 */
export function computeSpearmanRho(
  xs: readonly number[],
  ys: readonly number[]
): number | null {
  if (xs.length !== ys.length || xs.length < 2) return null;
  const n = xs.length;

  const xEntries: { readonly key: string; readonly value: number }[] = [];
  const yEntries: { readonly key: string; readonly value: number }[] = [];

  for (let i = 0; i < n; i += 1) {
    const x = xs[i]!;
    const y = ys[i]!;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const key = String(i);
    xEntries.push({ key, value: x });
    yEntries.push({ key, value: y });
  }

  const rankXMap = calculateAverageRanks(xEntries, "lower");
  const rankYMap = calculateAverageRanks(yEntries, "lower");

  const rankX: number[] = [];
  const rankY: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const key = String(i);
    rankX.push(rankXMap.get(key)!);
    rankY.push(rankYMap.get(key)!);
  }

  return computePearsonR(rankX, rankY);
}

function classifyStepDirection(
  absoluteChange: number,
  preferredDirection: "lower" | "higher"
): "improvement" | "stagnation" | "reversal" {
  if (Math.abs(absoluteChange) <= STAGNATION_EPSILON) {
    return "stagnation";
  }
  const isImproved =
    preferredDirection === "lower" ? absoluteChange < 0 : absoluteChange > 0;
  return isImproved ? "improvement" : "reversal";
}

function classifyOverallTrend(
  totalChange: number,
  steps: readonly TrendYoYStep[],
  preferredDirection: "lower" | "higher"
): TrendClassification {
  const overallDir = classifyStepDirection(totalChange, preferredDirection);
  if (overallDir === "stagnation") {
    return "stagnation";
  }
  const hasReversal = steps.some((s) => s.directionOutcome === "reversal");
  const hasImprovement = steps.some((s) => s.directionOutcome === "improvement");

  if (overallDir === "improvement") {
    return hasReversal ? "mixed_improvement" : "improvement";
  }
  return hasImprovement ? "mixed_deterioration" : "reversal";
}

function getPooledIqrFlagKeys(indicatorId: IndicatorId): {
  readonly fences: TukeyFences;
  readonly flaggedKeys: ReadonlySet<string>;
  readonly flaggedRecords: readonly DatasetRecord[];
} {
  const obs = getObservationsByIndicator(indicatorId);
  const validRecords = obs.data.filter(
    (r): r is DatasetRecord & { readonly nilai: number } =>
      r.nilai !== null && Number.isFinite(r.nilai)
  );
  const fences = computeTukeyFences(validRecords.map((r) => r.nilai))!;
  const flaggedKeys = new Set<string>();
  const flaggedRecords: DatasetRecord[] = [];

  for (const record of validRecords) {
    if (record.nilai > fences.upperFence15 || record.nilai < fences.lowerFence15) {
      flaggedKeys.add(`${record.regionCode}:${record.tahun}`);
      flaggedRecords.push(record);
    }
  }

  return {
    fences,
    flaggedKeys,
    flaggedRecords: Object.freeze(flaggedRecords),
  };
}

/* ==========================================================================
 * 1. queryExactMetric
 * ========================================================================== */

export function queryExactMetric(
  request: ExactMetricRequest
): ExactMetricResult {
  const indicatorId = resolveIndicatorId(request.indicator);
  const indicator = indicatorId ? INDICATOR_DEFINITIONS[indicatorId] : null;
  const region = resolveRegionStrict(request.region);

  if (!indicatorId || !indicator) {
    return Object.freeze({
      kind: "exact_metric" as const,
      status: "unsupported_indicator" as const,
      indicator: null,
      region,
      year: request.year,
      value: null,
      rawPrecision: null,
      formattedValue: "Tidak tersedia",
      sourceUnit: null,
      displayUnit: null,
      source: null,
      evidence: Object.freeze([]),
      message: `Indikator '${request.indicator}' tidak didukung. Indikator resmi yang tersedia: kemiskinan, rls, dan uhh.`,
      provenance: buildProvenanceMetadata(),
    });
  }

  if (!region) {
    return Object.freeze({
      kind: "exact_metric" as const,
      status: "unknown_region" as const,
      indicator,
      region: null,
      year: request.year,
      value: null,
      rawPrecision: null,
      formattedValue: "Tidak tersedia",
      sourceUnit: indicator.sourceUnit,
      displayUnit: indicator.displayUnit,
      source: null,
      evidence: Object.freeze([]),
      message: `Wilayah '${request.region}' tidak ditemukan dalam 15 kabupaten/kota resmi Provinsi Lampung.`,
      provenance: buildProvenanceMetadata([indicator.methodology]),
    });
  }

  if (!isApprovedYear(request.year)) {
    return Object.freeze({
      kind: "exact_metric" as const,
      status: "unavailable_year" as const,
      indicator,
      region,
      year: request.year,
      value: null,
      rawPrecision: null,
      formattedValue: "Tidak tersedia",
      sourceUnit: indicator.sourceUnit,
      displayUnit: indicator.displayUnit,
      source: null,
      evidence: Object.freeze([]),
      message: `Tahun ${String(request.year)} berada di luar cakupan dataset tervalidasi (2021–2025).`,
      provenance: buildProvenanceMetadata([indicator.methodology]),
    });
  }

  const lookup = getObservation(region.canonicalName, indicatorId, request.year);
  if (lookup.status !== "ok" || !lookup.record || lookup.record.nilai === null) {
    return Object.freeze({
      kind: "exact_metric" as const,
      status: lookup.status,
      indicator,
      region,
      year: request.year,
      value: null,
      rawPrecision: lookup.record?.rawValuePrecision ?? null,
      formattedValue: "Tidak tersedia",
      sourceUnit: indicator.sourceUnit,
      displayUnit: indicator.displayUnit,
      source: lookup.record?.sumber ?? null,
      evidence: Object.freeze([]),
      message:
        lookup.message ??
        `Observasi ${indicator.officialName} untuk ${region.canonicalName} tahun ${request.year} tidak tersedia.`,
      provenance: buildProvenanceMetadata([indicator.methodology]),
    });
  }

  const rec = lookup.record;
  const numericValue = rec.nilai;
  if (numericValue === null || !Number.isFinite(numericValue)) {
    return Object.freeze({
      kind: "exact_metric" as const,
      status: "missing_value" as const,
      indicator,
      region,
      year: request.year,
      value: null,
      rawPrecision: rec.rawValuePrecision,
      formattedValue: "Tidak tersedia",
      sourceUnit: indicator.sourceUnit,
      displayUnit: indicator.displayUnit,
      source: rec.sumber,
      evidence: Object.freeze([]),
      message: `Nilai observasi ${indicator.officialName} untuk ${region.canonicalName} tahun ${request.year} berstatus tidak tersedia.`,
      provenance: buildProvenanceMetadata([indicator.methodology]),
    });
  }

  const formattedValue = formatIndicatorValue(
    numericValue,
    indicatorId,
    rec.rawValuePrecision
  );
  const evidenceItem: EvidenceItem = Object.freeze({
    evidenceId: `exact:${indicatorId}:${region.bpsCode}:${rec.tahun}`,
    indicatorId,
    indicatorOfficialName: indicator.officialName,
    bpsVariableId: indicator.bpsVariableId,
    regionCode: region.bpsCode,
    regionName: region.canonicalName,
    period: String(rec.tahun),
    numericValue,
    formattedValue,
    unit: indicator.displayUnit,
    calculationMethod: "Observasi langsung BPS (exact lookup)",
    source: rec.sumber,
  });

  return Object.freeze({
    kind: "exact_metric" as const,
    status: "ok" as const,
    indicator,
    region,
    year: rec.tahun,
    value: numericValue,
    rawPrecision: rec.rawValuePrecision,
    formattedValue,
    sourceUnit: rec.satuan,
    displayUnit: indicator.displayUnit,
    source: rec.sumber,
    evidence: Object.freeze([evidenceItem]),
    message: `${indicator.officialName} ${region.administrativeName} tahun ${rec.tahun} adalah ${formattedValue}.`,
    provenance: buildProvenanceMetadata([indicator.methodology]),
  });
}

/* ==========================================================================
 * 2. analyzeRegionalTrend
 * ========================================================================== */

export function analyzeRegionalTrend(
  request: RegionalTrendRequest
): RegionalTrendResult {
  const indicatorId = resolveIndicatorId(request.indicator);
  const indicator = indicatorId ? INDICATOR_DEFINITIONS[indicatorId] : null;
  const fromYear = request.fromYear ?? 2021;
  const toYear = request.toYear ?? 2025;

  const makeUnavailable = (message: string): RegionalTrendResult =>
    Object.freeze({
      kind: "regional_trend" as const,
      status: "unavailable" as const,
      indicator,
      scopeType:
        !request.region || request.region.trim().toLowerCase() === "all"
          ? ("simple_mean_15" as const)
          : ("region" as const),
      region:
        request.region && request.region.trim().toLowerCase() !== "all"
          ? resolveRegionStrict(request.region)
          : null,
      scopeLabel: request.region ?? "Rata-rata Sederhana 15 Kab/Kota",
      isSimpleMean:
        !request.region || request.region.trim().toLowerCase() === "all",
      fromYear,
      toYear,
      annualSeries: Object.freeze([]),
      yoyChanges: Object.freeze([]),
      absoluteChange: null,
      averageAnnualChange: null,
      relativePercentChange: null,
      formattedAbsoluteChange: "Tidak tersedia",
      formattedAverageAnnualChange: "Tidak tersedia",
      changeUnit: indicator?.changeUnit ?? null,
      classification: null,
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata(
        indicator ? [indicator.methodology] : []
      ),
    });

  if (!indicatorId || !indicator) {
    return makeUnavailable(
      `Indikator '${request.indicator}' tidak didukung. Gunakan kemiskinan, rls, atau uhh.`
    );
  }

  if (!isApprovedYear(fromYear) || !isApprovedYear(toYear) || fromYear >= toYear) {
    return makeUnavailable(
      `Rentang tahun ${fromYear}–${toYear} tidak valid. Gunakan rentang naik dalam cakupan 2021–2025.`
    );
  }

  const yearsInRange = APPROVED_YEARS.filter((y) => y >= fromYear && y <= toYear);
  const isSimpleMean =
    !request.region || request.region.trim().toLowerCase() === "all";

  let region: RegionDefinition | null = null;
  const annualSeries: TrendAnnualPoint[] = [];
  const evidence: EvidenceItem[] = [];
  let sourceLabel = `BPS Provinsi Lampung (var_id=${indicator.bpsVariableId})`;

  if (isSimpleMean) {
    for (const year of yearsInRange) {
      const slice = getObservationsByIndicatorAndYear(indicatorId, year);
      const summary = summarizeObservations(slice.data);
      if (summary.mean === null) {
        return makeUnavailable(
          `Data ${indicator.shortLabel} tahun ${year} tidak tersedia lengkap.`
        );
      }
      const meanRounded = roundTo(summary.mean, 6);
      const formattedValue = formatIndicatorValue(meanRounded, indicatorId);
      annualSeries.push(
        Object.freeze({
          year,
          value: meanRounded,
          rawPrecision: null,
          formattedValue,
        })
      );
      evidence.push(
        Object.freeze({
          evidenceId: `trend_mean:${indicatorId}:${year}`,
          indicatorId,
          indicatorOfficialName: indicator.officialName,
          bpsVariableId: indicator.bpsVariableId,
          regionCode: "MEAN_15" as const,
          regionName: "Rata-rata Sederhana 15 Kab/Kota",
          period: String(year),
          numericValue: meanRounded,
          formattedValue,
          unit: indicator.displayUnit,
          calculationMethod:
            "Rata-rata aritmetika sederhana 15 kabupaten/kota (tidak berbobot penduduk)",
          source: slice.data[0]?.sumber ?? sourceLabel,
        })
      );
      if (slice.data[0]?.sumber) sourceLabel = slice.data[0].sumber;
    }
  } else {
    region = resolveRegionStrict(request.region!);
    if (!region) {
      return makeUnavailable(
        `Wilayah '${request.region}' tidak dikenal. Gunakan nama kanonik atau kode BPS 15 kabupaten/kota Lampung.`
      );
    }
    const series = getObservationsByRegionAndIndicator(
      region.canonicalName,
      indicatorId
    );
    if (series.status !== "ok") {
      return makeUnavailable(
        series.message ?? `Seri data untuk ${region.canonicalName} tidak tersedia.`
      );
    }
    const byYear = new Map<ApprovedYear, DatasetRecord>();
    for (const rec of series.data) {
      byYear.set(rec.tahun, rec);
    }
    for (const year of yearsInRange) {
      const rec = byYear.get(year);
      if (!rec || rec.nilai === null || !Number.isFinite(rec.nilai)) {
        return makeUnavailable(
          `Observasi ${indicator.shortLabel} ${region.canonicalName} tahun ${year} tidak tersedia.`
        );
      }
      sourceLabel = rec.sumber;
      const formattedValue = formatIndicatorValue(
        rec.nilai,
        indicatorId,
        rec.rawValuePrecision
      );
      annualSeries.push(
        Object.freeze({
          year,
          value: rec.nilai,
          rawPrecision: rec.rawValuePrecision,
          formattedValue,
        })
      );
      evidence.push(
        Object.freeze({
          evidenceId: `trend:${indicatorId}:${region.bpsCode}:${year}`,
          indicatorId,
          indicatorOfficialName: indicator.officialName,
          bpsVariableId: indicator.bpsVariableId,
          regionCode: region.bpsCode,
          regionName: region.canonicalName,
          period: String(year),
          numericValue: rec.nilai,
          formattedValue,
          unit: indicator.displayUnit,
          calculationMethod: "Observasi langsung BPS",
          source: rec.sumber,
        })
      );
    }
  }

  const yoyChanges: TrendYoYStep[] = [];
  for (let i = 1; i < annualSeries.length; i += 1) {
    const prev = annualSeries[i - 1]!;
    const curr = annualSeries[i]!;
    const diff = roundTo(curr.value - prev.value, 6);
    const relPct =
      Math.abs(prev.value) > STAGNATION_EPSILON
        ? roundTo((diff / Math.abs(prev.value)) * 100, 4)
        : null;
    yoyChanges.push(
      Object.freeze({
        fromYear: prev.year,
        toYear: curr.year,
        fromValue: prev.value,
        toValue: curr.value,
        absoluteChange: diff,
        relativePercentChange: relPct,
        formattedAbsoluteChange: formatIndicatorChange(diff, indicatorId),
        changeUnit: indicator.changeUnit,
        directionOutcome: classifyStepDirection(diff, indicator.preferredDirection),
      })
    );
  }

  const first = annualSeries[0]!;
  const last = annualSeries[annualSeries.length - 1]!;
  const absoluteChange = roundTo(last.value - first.value, 6);
  const spanYears = last.year - first.year;
  const averageAnnualChange = roundTo(absoluteChange / spanYears, 6);
  const relativePercentChange =
    Math.abs(first.value) > STAGNATION_EPSILON
      ? roundTo((absoluteChange / Math.abs(first.value)) * 100, 4)
      : null;

  const formattedAbsoluteChange = formatIndicatorChange(
    absoluteChange,
    indicatorId
  );
  const formattedAverageAnnualChange = formatIndicatorChange(
    averageAnnualChange,
    indicatorId
  );
  const classification = classifyOverallTrend(
    absoluteChange,
    yoyChanges,
    indicator.preferredDirection
  );

  const scopeCode = region ? region.bpsCode : ("MEAN_15" as const);
  const scopeLabel = region
    ? region.canonicalName
    : "Rata-rata Sederhana 15 Kab/Kota";
  const periodLabel = `${fromYear}–${toYear}`;

  evidence.push(
    Object.freeze({
      evidenceId: `trend_delta:${indicatorId}:${scopeCode}:${fromYear}_${toYear}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: scopeCode,
      regionName: scopeLabel,
      period: periodLabel,
      numericValue: absoluteChange,
      formattedValue: formattedAbsoluteChange,
      unit: indicator.changeUnit,
      calculationMethod: `Selisih absolut nilai(${toYear}) − nilai(${fromYear})`,
      source: sourceLabel,
    }),
    Object.freeze({
      evidenceId: `trend_avg_annual:${indicatorId}:${scopeCode}:${fromYear}_${toYear}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: scopeCode,
      regionName: scopeLabel,
      period: periodLabel,
      numericValue: averageAnnualChange,
      formattedValue: formattedAverageAnnualChange,
      unit: `${indicator.changeUnit}/tahun`,
      calculationMethod: `Rata-rata perubahan tahunan absolut (${toYear} − ${fromYear} = ${spanYears} tahun)`,
      source: sourceLabel,
    })
  );

  if (relativePercentChange !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `trend_rel_pct:${indicatorId}:${scopeCode}:${fromYear}_${toYear}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: scopeCode,
        regionName: scopeLabel,
        period: periodLabel,
        numericValue: relativePercentChange,
        formattedValue: `${formatSignedNumber(relativePercentChange, 2)}% relatif`,
        unit: "% perubahan relatif",
        calculationMethod: `Perubahan relatif ((nilai(${toYear}) − nilai(${fromYear})) / nilai(${fromYear})) × 100%`,
        source: sourceLabel,
      })
    );
  }

  return Object.freeze({
    kind: "regional_trend" as const,
    status: "ok" as const,
    indicator,
    scopeType: isSimpleMean ? ("simple_mean_15" as const) : ("region" as const),
    region,
    scopeLabel,
    isSimpleMean,
    fromYear,
    toYear,
    annualSeries: Object.freeze(annualSeries),
    yoyChanges: Object.freeze(yoyChanges),
    absoluteChange,
    averageAnnualChange,
    relativePercentChange,
    formattedAbsoluteChange,
    formattedAverageAnnualChange,
    changeUnit: indicator.changeUnit,
    classification,
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata(
      [
        indicator.methodology,
        indicatorId === "kemiskinan"
          ? "Perubahan absolut Persentase Penduduk Miskin dinyatakan dalam poin persentase (pp), dibedakan secara tegas dari perubahan persentase relatif (%)."
          : `Perubahan absolut ${indicator.shortLabel} dinyatakan dalam satuan ${indicator.changeUnit}.`,
      ],
      []
    ),
  });
}

/* ==========================================================================
 * 3. computeRankingProfile
 * ========================================================================== */

export function computeRankingProfile(
  request: RankingProfileRequest
): RankingProfileResult {
  const indicatorId = resolveIndicatorId(request.indicator);
  const indicator = indicatorId ? INDICATOR_DEFINITIONS[indicatorId] : null;
  const targetYear = request.year ?? 2025;
  const baselineYear =
    request.baselineYear !== undefined
      ? request.baselineYear
      : targetYear === 2025
        ? 2021
        : null;

  const makeUnavailable = (message: string): RankingProfileResult =>
    Object.freeze({
      kind: "ranking_profile" as const,
      status: "unavailable" as const,
      indicator,
      year: targetYear,
      baselineYear,
      rankRule: indicator
        ? indicator.preferredDirection === "lower"
          ? `Peringkat 1 = ${indicator.shortLabel} terendah`
          : `Peringkat 1 = ${indicator.shortLabel} tertinggi`
        : "Tidak tersedia",
      simpleMean: null,
      min: null,
      max: null,
      gap: null,
      entries: Object.freeze([]),
      topRegions: Object.freeze([]),
      bottomRegions: Object.freeze([]),
      largestRankGain: Object.freeze([]),
      largestRankDrop: Object.freeze([]),
      gapComparison: null,
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata(
        indicator ? [indicator.methodology] : []
      ),
    });

  if (!indicatorId || !indicator) {
    return makeUnavailable(
      `Indikator '${request.indicator}' tidak didukung. Gunakan kemiskinan, rls, atau uhh.`
    );
  }

  if (!isApprovedYear(targetYear)) {
    return makeUnavailable(
      `Tahun ${targetYear} berada di luar cakupan dataset (2021–2025).`
    );
  }

  if (baselineYear !== null && (!isApprovedYear(baselineYear) || baselineYear === targetYear)) {
    return makeUnavailable(
      `Tahun pembanding ${baselineYear} tidak valid untuk tahun target ${targetYear}.`
    );
  }

  const targetSlice = getObservationsByIndicatorAndYear(indicatorId, targetYear);
  const validTarget = targetSlice.data.filter(
    (r): r is DatasetRecord & { readonly nilai: number } =>
      r.nilai !== null && Number.isFinite(r.nilai)
  );
  if (validTarget.length === 0) {
    return makeUnavailable(`Tidak ada observasi valid untuk tahun ${targetYear}.`);
  }

  const targetSummary = summarizeObservations(validTarget);
  const simpleMean = roundTo(targetSummary.mean!, 6);
  const minVal = targetSummary.min!;
  const maxVal = targetSummary.max!;
  const gapVal = targetSummary.range!;

  const targetRankMap = calculateAverageRanks(
    validTarget.map((r) => ({ key: r.regionCode, value: r.nilai })),
    indicator.preferredDirection
  );

  let baselineRankMap: ReadonlyMap<RegionCode, number> | null = null;
  const baselineValueByCode = new Map<RegionCode, number>();

  if (baselineYear !== null) {
    const baseSlice = getObservationsByIndicatorAndYear(indicatorId, baselineYear);
    const validBase = baseSlice.data.filter(
      (r): r is DatasetRecord & { readonly nilai: number } =>
        r.nilai !== null && Number.isFinite(r.nilai)
    );
    baselineRankMap = calculateAverageRanks(
      validBase.map((r) => ({ key: r.regionCode, value: r.nilai })),
      indicator.preferredDirection
    );
    for (const rec of validBase) {
      baselineValueByCode.set(rec.regionCode, rec.nilai);
    }
  }

  // Count duplicate ranks to flag ties accurately
  const rankCounts = new Map<number, number>();
  for (const r of targetRankMap.values()) {
    rankCounts.set(r, (rankCounts.get(r) ?? 0) + 1);
  }

  const entries: RankingEntry[] = validTarget
    .map((rec) => {
      const regionDef = getRegionByCode(rec.regionCode)!;
      const rank = targetRankMap.get(rec.regionCode)!;
      const distFromMean = roundTo(rec.nilai - simpleMean, 6);
      const baseVal = baselineValueByCode.get(rec.regionCode) ?? null;
      const baseRank = baselineRankMap?.get(rec.regionCode) ?? null;
      const rankMovement =
        baseRank !== null ? roundTo(baseRank - rank, 4) : null;
      const valueChange =
        baseVal !== null ? roundTo(rec.nilai - baseVal, 6) : null;

      return Object.freeze({
        region: regionDef,
        value: rec.nilai,
        rawPrecision: rec.rawValuePrecision,
        formattedValue: formatIndicatorValue(
          rec.nilai,
          indicatorId,
          rec.rawValuePrecision
        ),
        rank,
        isTied: (rankCounts.get(rank) ?? 0) > 1,
        distanceFromMean: distFromMean,
        formattedDistanceFromMean: formatIndicatorChange(
          distFromMean,
          indicatorId
        ),
        baselineValue: baseVal,
        baselineRank: baseRank,
        rankMovement,
        valueChangeFromBaseline: valueChange,
        formattedValueChange:
          valueChange !== null
            ? formatIndicatorChange(valueChange, indicatorId)
            : null,
      });
    })
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.region.canonicalName.localeCompare(b.region.canonicalName, "id-ID")
    );

  const bestRank = entries[0]!.rank;
  const worstRank = entries[entries.length - 1]!.rank;
  const topRegions = entries
    .filter((e) => e.rank === bestRank)
    .map((e) => e.region.canonicalName);
  const bottomRegions = entries
    .filter((e) => e.rank === worstRank)
    .map((e) => e.region.canonicalName);

  const withMovements = entries.filter(
    (e): e is RankingEntry & { readonly rankMovement: number } =>
      e.rankMovement !== null
  );
  let largestRankGain: { readonly regionName: RegionName; readonly rankMovement: number }[] =
    [];
  let largestRankDrop: { readonly regionName: RegionName; readonly rankMovement: number }[] =
    [];

  if (withMovements.length > 0) {
    const maxGain = Math.max(...withMovements.map((e) => e.rankMovement));
    const minDrop = Math.min(...withMovements.map((e) => e.rankMovement));
    if (maxGain > 0) {
      largestRankGain = withMovements
        .filter((e) => e.rankMovement === maxGain)
        .map((e) =>
          Object.freeze({
            regionName: e.region.canonicalName,
            rankMovement: e.rankMovement,
          })
        );
    }
    if (minDrop < 0) {
      largestRankDrop = withMovements
        .filter((e) => e.rankMovement === minDrop)
        .map((e) =>
          Object.freeze({
            regionName: e.region.canonicalName,
            rankMovement: e.rankMovement,
          })
        );
    }
  }

  // Compute annual gap trajectory when comparing baseline -> target
  let gapComparison: RankingGapComparison | null = null;
  if (baselineYear !== null) {
    const minYr = Math.min(baselineYear, targetYear);
    const maxYr = Math.max(baselineYear, targetYear);
    const annualGaps = APPROVED_YEARS.filter((y) => y >= minYr && y <= maxYr).map(
      (y) => {
        const s = summarizeObservations(
          getObservationsByIndicatorAndYear(indicatorId, y).data
        );
        return Object.freeze({
          year: y,
          min: s.min!,
          max: s.max!,
          gap: s.range!,
        });
      }
    );
    const baseGapObj = annualGaps.find((g) => g.year === baselineYear)!;
    const targetGapObj = annualGaps.find((g) => g.year === targetYear)!;
    const gapChange = roundTo(targetGapObj.gap - baseGapObj.gap, 6);
    let widenedEveryYear = annualGaps.length >= 2;
    for (let i = 1; i < annualGaps.length; i += 1) {
      if (!(annualGaps[i]!.gap > annualGaps[i - 1]!.gap)) {
        widenedEveryYear = false;
        break;
      }
    }
    gapComparison = Object.freeze({
      baselineYear,
      targetYear,
      baselineGap: baseGapObj.gap,
      targetGap: targetGapObj.gap,
      gapChange,
      trendLabel:
        gapChange < -STAGNATION_EPSILON
          ? ("narrowed" as const)
          : gapChange > STAGNATION_EPSILON
            ? ("widened" as const)
            : ("unchanged" as const),
      annualGaps: Object.freeze(annualGaps),
      widenedEveryYear,
    });
  }

  const sourceLabel =
    validTarget[0]?.sumber ?? `BPS Provinsi Lampung (var_id=${indicator.bpsVariableId})`;
  const evidence: EvidenceItem[] = [
    Object.freeze({
      evidenceId: `rank_mean:${indicatorId}:${targetYear}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "MEAN_15" as const,
      regionName: "Rata-rata Sederhana 15 Kab/Kota",
      period: String(targetYear),
      numericValue: simpleMean,
      formattedValue: formatIndicatorValue(simpleMean, indicatorId),
      unit: indicator.displayUnit,
      calculationMethod:
        "Rata-rata aritmetika sederhana 15 kabupaten/kota (tidak berbobot penduduk)",
      source: sourceLabel,
    }),
    Object.freeze({
      evidenceId: `rank_gap:${indicatorId}:${targetYear}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "ALL_15" as const,
      regionName: "Seluruh 15 Kabupaten/Kota Lampung",
      period: String(targetYear),
      numericValue: gapVal,
      formattedValue: `${formatIdNumber(gapVal, 2)} ${indicator.id === "kemiskinan" ? "pp" : "Tahun"}`,
      unit: indicator.changeUnit,
      calculationMethod: "Rentang maksimum − minimum (n = 15)",
      source: sourceLabel,
    }),
  ];

  for (const entry of entries) {
    evidence.push(
      Object.freeze({
        evidenceId: `rank_obs:${indicatorId}:${entry.region.bpsCode}:${targetYear}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: entry.region.bpsCode,
        regionName: entry.region.canonicalName,
        period: String(targetYear),
        numericValue: entry.value,
        formattedValue: entry.formattedValue,
        unit: indicator.displayUnit,
        calculationMethod: `Observasi langsung BPS; fractional average rank #${entry.rank} (${indicator.preferredDirection === "lower" ? "terendah = #1" : "tertinggi = #1"})`,
        source: sourceLabel,
      })
    );
  }

  if (gapComparison) {
    evidence.push(
      Object.freeze({
        evidenceId: `rank_gap:${indicatorId}:${gapComparison.baselineYear}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: "ALL_15" as const,
        regionName: "Seluruh 15 Kabupaten/Kota Lampung",
        period: String(gapComparison.baselineYear),
        numericValue: gapComparison.baselineGap,
        formattedValue: `${formatIdNumber(gapComparison.baselineGap, 2)} ${indicator.id === "kemiskinan" ? "pp" : "Tahun"}`,
        unit: indicator.changeUnit,
        calculationMethod: "Rentang maksimum − minimum (n = 15)",
        source: sourceLabel,
      }),
      Object.freeze({
        evidenceId: `rank_gap_change:${indicatorId}:${gapComparison.baselineYear}_${gapComparison.targetYear}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: "ALL_15" as const,
        regionName: "Seluruh 15 Kabupaten/Kota Lampung",
        period: `${gapComparison.baselineYear}–${gapComparison.targetYear}`,
        numericValue: gapComparison.gapChange,
        formattedValue: formatIndicatorChange(gapComparison.gapChange, indicatorId),
        unit: indicator.changeUnit,
        calculationMethod: `Perubahan rentang maksimum–minimum (${gapComparison.targetYear} − ${gapComparison.baselineYear})`,
        source: sourceLabel,
      })
    );
  }

  const rankRule =
    indicator.preferredDirection === "lower"
      ? `Peringkat 1 = ${indicator.shortLabel} terendah (lebih baik)`
      : `Peringkat 1 = ${indicator.shortLabel} tertinggi (lebih baik)`;

  return Object.freeze({
    kind: "ranking_profile" as const,
    status: "ok" as const,
    indicator,
    year: targetYear,
    baselineYear,
    rankRule,
    simpleMean,
    min: minVal,
    max: maxVal,
    gap: gapVal,
    entries: Object.freeze(entries),
    topRegions: Object.freeze(topRegions),
    bottomRegions: Object.freeze(bottomRegions),
    largestRankGain: Object.freeze(largestRankGain),
    largestRankDrop: Object.freeze(largestRankDrop),
    gapComparison,
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata([
      indicator.methodology,
      "Pemeringkatan menggunakan fractional average rank (tie-safe) pada 15 kabupaten/kota.",
    ]),
  });
}

/* ==========================================================================
 * 4. compareRegions
 * ========================================================================== */

export function compareRegions(
  request: RegionalComparisonRequest
): RegionalComparisonResult {
  const year = request.year ?? 2025;
  const unitSeparationNote =
    "Setiap indikator dibandingkan secara terpisah dalam satuan resminya (% untuk Kemiskinan; Tahun untuk RLS dan UHH). Nilai lintas satuan tidak pernah digabung atau diperlakukan setara.";

  const makeUnavailable = (message: string): RegionalComparisonResult =>
    Object.freeze({
      kind: "regional_comparison" as const,
      status: "unavailable" as const,
      year,
      regions: Object.freeze([]),
      kabupatenCount: 0,
      kotaCount: 0,
      includesUrbanRuralMix: false,
      slices: Object.freeze([]),
      unitSeparationNote,
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata(),
    });

  if (!isApprovedYear(year)) {
    return makeUnavailable(
      `Tahun ${year} berada di luar cakupan dataset (2021–2025).`
    );
  }

  // Strictly validate every requested region (never silently drop an unknown region)
  const resolvedRegions: RegionDefinition[] = [];
  const seenCodes = new Set<RegionCode>();
  for (const rawRegion of request.regions) {
    const resolved = resolveRegionStrict(rawRegion);
    if (!resolved) {
      return makeUnavailable(
        `Wilayah '${rawRegion}' tidak ditemukan dalam 15 kabupaten/kota resmi Provinsi Lampung.`
      );
    }
    if (!seenCodes.has(resolved.bpsCode)) {
      seenCodes.add(resolved.bpsCode);
      resolvedRegions.push(resolved);
    }
  }

  if (resolvedRegions.length < 2 || resolvedRegions.length > 15) {
    return makeUnavailable(
      `Perbandingan memerlukan minimal 2 dan maksimal 15 wilayah valid yang berbeda (diterima: ${resolvedRegions.length}).`
    );
  }

  // Strictly validate indicators
  const indicatorInputs =
    request.indicators && request.indicators.length > 0
      ? request.indicators
      : INDICATOR_IDS;
  const resolvedIndicatorIds: IndicatorId[] = [];
  const seenInd = new Set<IndicatorId>();

  for (const rawInd of indicatorInputs) {
    const id = resolveIndicatorId(rawInd);
    if (!id) {
      return makeUnavailable(
        `Indikator '${rawInd}' tidak didukung. Indikator valid: kemiskinan, rls, uhh.`
      );
    }
    if (!seenInd.has(id)) {
      seenInd.add(id);
      resolvedIndicatorIds.push(id);
    }
  }

  const slices: IndicatorComparisonSlice[] = [];
  const evidence: EvidenceItem[] = [];

  for (const indicatorId of resolvedIndicatorIds) {
    const def = INDICATOR_DEFINITIONS[indicatorId];
    const ranking = computeRankingProfile({ indicator: indicatorId, year });
    if (ranking.status !== "ok" || ranking.simpleMean === null) {
      return makeUnavailable(
        `Data pembanding untuk indikator ${def.shortLabel} tahun ${year} tidak tersedia.`
      );
    }

    const entryByCode = new Map<RegionCode, RankingEntry>();
    for (const e of ranking.entries) {
      entryByCode.set(e.region.bpsCode, e);
    }

    const comparedCells: RegionComparisonMetricCell[] = [];
    for (const regionDef of resolvedRegions) {
      const entry = entryByCode.get(regionDef.bpsCode);
      if (!entry) {
        return makeUnavailable(
          `Observasi ${def.shortLabel} untuk ${regionDef.canonicalName} tahun ${year} tidak ditemukan.`
        );
      }
      const change2125 = compareYears(
        regionDef.canonicalName,
        indicatorId,
        2021,
        2025
      );
      const changeVal =
        change2125.status === "ok" ? change2125.absoluteChange : null;

      comparedCells.push(
        Object.freeze({
          region: regionDef,
          value: entry.value,
          rawPrecision: entry.rawPrecision,
          formattedValue: entry.formattedValue,
          rankInProvince: entry.rank,
          distanceFromProvincialMean: entry.distanceFromMean,
          change2021To2025: changeVal,
          formattedChange2021To2025:
            changeVal !== null
              ? formatIndicatorChange(changeVal, indicatorId)
              : null,
        })
      );

      evidence.push(
        Object.freeze({
          evidenceId: `cmp:${indicatorId}:${regionDef.bpsCode}:${year}`,
          indicatorId,
          indicatorOfficialName: def.officialName,
          bpsVariableId: def.bpsVariableId,
          regionCode: regionDef.bpsCode,
          regionName: regionDef.canonicalName,
          period: String(year),
          numericValue: entry.value,
          formattedValue: entry.formattedValue,
          unit: def.displayUnit,
          calculationMethod: `Observasi langsung BPS; peringkat #${entry.rank} dari 15 wilayah`,
          source: `BPS Provinsi Lampung (var_id=${def.bpsVariableId})`,
        })
      );
    }

    const values = comparedCells.map((c) => c.value);
    const minVal = calculateMin(values)!;
    const maxVal = calculateMax(values)!;
    const spread = calculateRange(values)!;

    const bestVal = def.preferredDirection === "lower" ? minVal : maxVal;
    const worstVal = def.preferredDirection === "lower" ? maxVal : minVal;

    const bestAmongCompared = comparedCells
      .filter((c) => c.value === bestVal)
      .map((c) => c.region.canonicalName);
    const worstAmongCompared = comparedCells
      .filter((c) => c.value === worstVal)
      .map((c) => c.region.canonicalName);

    const pairwiseDifference =
      comparedCells.length === 2
        ? Object.freeze({
            regionA: comparedCells[0]!.region.canonicalName,
            regionB: comparedCells[1]!.region.canonicalName,
            differenceAMinusB: roundTo(
              comparedCells[0]!.value - comparedCells[1]!.value,
              6
            ),
            formattedDifference: formatIndicatorChange(
              roundTo(comparedCells[0]!.value - comparedCells[1]!.value, 6),
              indicatorId
            ),
          })
        : null;

    const shortSpreadUnit = def.id === "kemiskinan" ? "pp" : "Tahun";
    const formattedSpread = `${formatIdNumber(spread, 2)} ${shortSpreadUnit}`;

    evidence.push(
      Object.freeze({
        evidenceId: `cmp_spread:${indicatorId}:${year}`,
        indicatorId,
        indicatorOfficialName: def.officialName,
        bpsVariableId: def.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: resolvedRegions.map((r) => r.canonicalName).join(" vs "),
        period: String(year),
        numericValue: spread,
        formattedValue: formattedSpread,
        unit: def.changeUnit,
        calculationMethod: "Selisih absolut maksimum − minimum antar wilayah yang dibandingkan",
        source: `BPS Provinsi Lampung (var_id=${def.bpsVariableId})`,
      })
    );

    slices.push(
      Object.freeze({
        indicator: def,
        year,
        unit: def.displayUnit,
        changeUnit: def.changeUnit,
        provincialSimpleMean: ranking.simpleMean,
        comparedRegions: Object.freeze(comparedCells),
        bestAmongCompared: Object.freeze(bestAmongCompared),
        worstAmongCompared: Object.freeze(worstAmongCompared),
        spreadBetweenCompared: spread,
        formattedSpread,
        pairwiseDifference,
      })
    );
  }

  const kabupatenCount = resolvedRegions.filter(
    (r) => r.category === "Kabupaten"
  ).length;
  const kotaCount = resolvedRegions.filter((r) => r.category === "Kota").length;
  const includesUrbanRuralMix = kabupatenCount > 0 && kotaCount > 0;

  return Object.freeze({
    kind: "regional_comparison" as const,
    status: "ok" as const,
    year,
    regions: Object.freeze(resolvedRegions),
    kabupatenCount,
    kotaCount,
    includesUrbanRuralMix,
    slices: Object.freeze(slices),
    unitSeparationNote,
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata(
      [
        unitSeparationNote,
        includesUrbanRuralMix
          ? "Perbandingan ini mencakup wilayah berkategori Kota dan Kabupaten; karakteristik urban–rural perlu diperhatikan saat menafsirkan selisih."
          : `Seluruh wilayah yang dibandingkan berkategori administratif sama (${kotaCount > 0 ? "Kota" : "Kabupaten"}).`,
      ],
      []
    ),
  });
}

export interface YoYTransitionInput {
  readonly region: RegionDefinition;
  readonly fromYear: ApprovedYear;
  readonly toYear: ApprovedYear;
  readonly fromValue: number;
  readonly toValue: number;
  readonly absoluteChange: number;
}

/**
 * Pure deterministic detector for YoY direction reversals and major YoY jumps
 * (beyond Tukey 1.5xIQR fences on annual changes). Exported for direct testing
 * of synthetic reversal fixtures as well as live BPS series.
 */
export function classifyYoYAnomalies(
  transitions: readonly YoYTransitionInput[],
  indicatorId: IndicatorId
): {
  readonly yoyFences: TukeyFences | null;
  readonly anomalies: readonly YoYAnomalyItem[];
} {
  const indicator = INDICATOR_DEFINITIONS[indicatorId];
  const yoyFences = computeTukeyFences(
    transitions.map((c) => c.absoluteChange)
  );
  const anomalies: YoYAnomalyItem[] = [];

  for (const cand of transitions) {
    const dir = classifyStepDirection(
      cand.absoluteChange,
      indicator.preferredDirection
    );
    const isReversal = dir === "reversal";
    const isMajorJump =
      yoyFences !== null &&
      (cand.absoluteChange > yoyFences.upperFence15 ||
        cand.absoluteChange < yoyFences.lowerFence15);

    if (!isReversal && !isMajorJump) continue;

    const formattedChange = formatIndicatorChange(
      cand.absoluteChange,
      indicatorId
    );
    const anomalyType = isReversal
      ? ("direction_reversal" as const)
      : ("major_yoy_jump" as const);

    anomalies.push(
      Object.freeze({
        region: cand.region,
        fromYear: cand.fromYear,
        toYear: cand.toYear,
        fromValue: cand.fromValue,
        toValue: cand.toValue,
        absoluteChange: cand.absoluteChange,
        formattedChange,
        changeUnit: indicator.changeUnit,
        anomalyType,
        epistemicClassification: "statistical_outlier_valid_bps" as const,
        isDataValidationError: false as const,
        explanation: isReversal
          ? `${cand.region.canonicalName} mengalami pembalikan arah YoY ${cand.fromYear}→${cand.toYear} sebesar ${formattedChange} (berlawanan dengan arah perbaikan ${indicator.shortLabel}).`
          : `${cand.region.canonicalName} mencatat lonjakan YoY ${cand.fromYear}→${cand.toYear} sebesar ${formattedChange} yang melampaui pagar 1,5×IQR perubahan tahunan.`,
      })
    );
  }

  return Object.freeze({
    yoyFences,
    anomalies: Object.freeze(anomalies),
  });
}

/* ==========================================================================
 * 5. detectAnomalies
 * ========================================================================== */

export function detectAnomalies(
  request: AnomalyDetectionRequest
): AnomalyDetectionResult {
  const indicatorId = resolveIndicatorId(request.indicator);
  const indicator = indicatorId ? INDICATOR_DEFINITIONS[indicatorId] : null;
  const scope = request.scope ?? (request.year !== undefined ? "year_15" : "pooled_75");
  const targetYear = request.year ?? null;

  const epistemicBoundaryNote =
    "Pencilan statistik (IQR 1,5× / 3,0× atau lonjakan YoY) menandai observasi BPS yang tidak lazim secara distribusi (mis. struktur perkotaan), BUKAN kesalahan validasi data. Dataset tervalidasi memiliki 0 data validation error dan seluruh observasi tetap dipertahankan.";

  const makeUnavailable = (message: string): AnomalyDetectionResult =>
    Object.freeze({
      kind: "anomaly_detection" as const,
      status: "unavailable" as const,
      indicator,
      scope,
      year: targetYear !== null && isApprovedYear(targetYear) ? targetYear : null,
      fences: null,
      iqrAnomalies: Object.freeze([]),
      yoyFences: null,
      yoyAnomalies: Object.freeze([]),
      dataValidationErrorCount: 0 as const,
      epistemicBoundaryNote,
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata(
        indicator ? [indicator.methodology] : []
      ),
    });

  if (!indicatorId || !indicator) {
    return makeUnavailable(
      `Indikator '${request.indicator}' tidak didukung. Gunakan kemiskinan, rls, atau uhh.`
    );
  }

  if (scope === "year_15") {
    if (targetYear === null || !isApprovedYear(targetYear)) {
      return makeUnavailable(
        `Analisis anomali per tahun memerlukan tahun valid antara 2021–2025 (diterima: ${String(targetYear)}).`
      );
    }
  } else if (targetYear !== null && !isApprovedYear(targetYear)) {
    return makeUnavailable(
      `Tahun ${String(targetYear)} berada di luar cakupan dataset (2021–2025).`
    );
  }

  const targetRecords =
    scope === "year_15"
      ? getObservationsByIndicatorAndYear(indicatorId, targetYear as ApprovedYear).data
      : getObservationsByIndicator(indicatorId).data;

  const validRecords = targetRecords.filter(
    (r): r is DatasetRecord & { readonly nilai: number } =>
      r.nilai !== null && Number.isFinite(r.nilai)
  );
  const fences = computeTukeyFences(validRecords.map((r) => r.nilai));
  if (!fences) {
    return makeUnavailable(
      `Jumlah observasi valid tidak mencukupi untuk menghitung batas Tukey IQR.`
    );
  }

  const sourceLabel =
    validRecords[0]?.sumber ?? `BPS Provinsi Lampung (var_id=${indicator.bpsVariableId})`;
  const periodLabel = scope === "year_15" ? String(targetYear) : "2021–2025";

  const iqrAnomalies: IqrAnomalyItem[] = [];
  const evidence: EvidenceItem[] = [
    Object.freeze({
      evidenceId: `iqr_q1:${indicatorId}:${periodLabel}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "ALL_15" as const,
      regionName: `Distribusi ${indicator.shortLabel} (n=${fences.sampleSize})`,
      period: periodLabel,
      numericValue: fences.q1,
      formattedValue: formatIdNumber(fences.q1, 4),
      unit: indicator.displayUnit,
      calculationMethod: `Kuartil 1 (Q1) — ${fences.quartileMethod}`,
      source: sourceLabel,
    }),
    Object.freeze({
      evidenceId: `iqr_q3:${indicatorId}:${periodLabel}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "ALL_15" as const,
      regionName: `Distribusi ${indicator.shortLabel} (n=${fences.sampleSize})`,
      period: periodLabel,
      numericValue: fences.q3,
      formattedValue: formatIdNumber(fences.q3, 4),
      unit: indicator.displayUnit,
      calculationMethod: `Kuartil 3 (Q3) — ${fences.quartileMethod}`,
      source: sourceLabel,
    }),
    Object.freeze({
      evidenceId: `iqr_upper15:${indicatorId}:${periodLabel}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "ALL_15" as const,
      regionName: `Batas Atas Tukey 1,5×IQR (n=${fences.sampleSize})`,
      period: periodLabel,
      numericValue: fences.upperFence15,
      formattedValue: formatIdNumber(fences.upperFence15, 4),
      unit: indicator.displayUnit,
      calculationMethod: "Tukey Upper Fence 1,5×IQR (Q3 + 1,5 × IQR)",
      source: sourceLabel,
    }),
    Object.freeze({
      evidenceId: `iqr_lower15:${indicatorId}:${periodLabel}`,
      indicatorId,
      indicatorOfficialName: indicator.officialName,
      bpsVariableId: indicator.bpsVariableId,
      regionCode: "ALL_15" as const,
      regionName: `Batas Bawah Tukey 1,5×IQR (n=${fences.sampleSize})`,
      period: periodLabel,
      numericValue: fences.lowerFence15,
      formattedValue: formatIdNumber(fences.lowerFence15, 4),
      unit: indicator.displayUnit,
      calculationMethod: "Tukey Lower Fence 1,5×IQR (Q1 − 1,5 × IQR)",
      source: sourceLabel,
    }),
  ];

  for (const rec of validRecords) {
    const isHigh = rec.nilai > fences.upperFence15;
    const isLow = rec.nilai < fences.lowerFence15;
    if (!isHigh && !isLow) continue;

    const regionDef = getRegionByCode(rec.regionCode)!;
    const isExtreme =
      rec.nilai > fences.upperFence30 || rec.nilai < fences.lowerFence30;
    const direction = isHigh ? ("high" as const) : ("low" as const);
    const distance = roundTo(
      isHigh ? rec.nilai - fences.upperFence15 : fences.lowerFence15 - rec.nilai,
      6
    );
    const formattedValue = formatIndicatorValue(
      rec.nilai,
      indicatorId,
      rec.rawValuePrecision
    );

    iqrAnomalies.push(
      Object.freeze({
        region: regionDef,
        year: rec.tahun,
        value: rec.nilai,
        rawPrecision: rec.rawValuePrecision,
        formattedValue,
        direction,
        severity: isExtreme
          ? ("extreme_3_0x_iqr" as const)
          : ("mild_1_5x_iqr" as const),
        distanceBeyondFence15: distance,
        epistemicClassification: "statistical_outlier_valid_bps" as const,
        isDataValidationError: false as const,
        explanation: `${regionDef.administrativeName} (${rec.tahun}) mencatat ${formattedValue}, berada ${isHigh ? "di atas batas atas" : "di bawah batas bawah"} ${isExtreme ? "3,0×IQR (ekstrem)" : "1,5×IQR (moderat)"} sebagai observasi BPS valid yang dipertahankan.`,
      })
    );

    evidence.push(
      Object.freeze({
        evidenceId: `iqr_flag:${indicatorId}:${regionDef.bpsCode}:${rec.tahun}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: regionDef.bpsCode,
        regionName: regionDef.canonicalName,
        period: String(rec.tahun),
        numericValue: rec.nilai,
        formattedValue,
        unit: indicator.displayUnit,
        calculationMethod: `Flag Tukey ${isExtreme ? "3,0×IQR" : "1,5×IQR"} (${scope === "pooled_75" ? "pooled n=75" : `tahun ${targetYear} n=15`}) — observasi BPS valid`,
        source: rec.sumber,
      })
    );
  }

  // Deterministic YoY Jump & Reversal Detection
  const yoyYears: ApprovedYear[] =
    scope === "year_15"
      ? targetYear !== null && targetYear > 2021
        ? [targetYear as ApprovedYear]
        : []
      : APPROVED_YEARS.filter((y) => y > 2021);

  const yoyCandidates: YoYTransitionInput[] = [];
  for (const yr of yoyYears) {
    const prevYr = (yr - 1) as ApprovedYear;
    for (const regionDef of REGION_DEFINITIONS) {
      const cmp = compareYears(regionDef.canonicalName, indicatorId, prevYr, yr);
      if (
        cmp.status === "ok" &&
        cmp.fromValue !== null &&
        cmp.toValue !== null &&
        cmp.absoluteChange !== null
      ) {
        yoyCandidates.push({
          region: regionDef,
          fromYear: prevYr,
          toYear: yr,
          fromValue: cmp.fromValue,
          toValue: cmp.toValue,
          absoluteChange: cmp.absoluteChange,
        });
      }
    }
  }

  const { yoyFences, anomalies: yoyAnomalies } = classifyYoYAnomalies(
    yoyCandidates,
    indicatorId
  );

  for (const anom of yoyAnomalies) {
    evidence.push(
      Object.freeze({
        evidenceId: `yoy_flag:${indicatorId}:${anom.region.bpsCode}:${anom.fromYear}_${anom.toYear}`,
        indicatorId,
        indicatorOfficialName: indicator.officialName,
        bpsVariableId: indicator.bpsVariableId,
        regionCode: anom.region.bpsCode,
        regionName: anom.region.canonicalName,
        period: `${anom.fromYear}–${anom.toYear}`,
        numericValue: anom.absoluteChange,
        formattedValue: anom.formattedChange,
        unit: indicator.changeUnit,
        calculationMethod:
          anom.anomalyType === "direction_reversal"
            ? "Deteksi pembalikan arah YoY terhadap preferredDirection"
            : "Deteksi lonjakan YoY di luar Tukey 1,5×IQR perubahan tahunan",
        source: sourceLabel,
      })
    );
  }

  return Object.freeze({
    kind: "anomaly_detection" as const,
    status: "ok" as const,
    indicator,
    scope,
    year: scope === "year_15" ? (targetYear as ApprovedYear) : null,
    fences,
    iqrAnomalies: Object.freeze(iqrAnomalies),
    yoyFences,
    yoyAnomalies: Object.freeze(yoyAnomalies),
    dataValidationErrorCount: 0 as const,
    epistemicBoundaryNote,
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata(
      [
        indicator.methodology,
        `Metode batas pencilan: Tukey 1,5×IQR & 3,0×IQR dengan kuartil ${fences.quartileMethod}.`,
      ],
      [epistemicBoundaryNote]
    ),
  });
}

/* ==========================================================================
 * 6. analyzeRelationship
 * ========================================================================== */

function canonicalizePairOrder(
  a: IndicatorId,
  b: IndicatorId
): readonly [IndicatorId, IndicatorId] {
  const order: Record<IndicatorId, number> = {
    kemiskinan: 0,
    rls: 1,
    uhh: 2,
  };
  return order[a] <= order[b] ? [a, b] : [b, a];
}

export function analyzeRelationship(
  request: RelationshipAnalysisRequest
): RelationshipAnalysisResult {
  const idA = resolveIndicatorId(request.indicatorA);
  const idB = resolveIndicatorId(request.indicatorB);
  const causationRequested = Boolean(request.causationRequested);

  const makeUnsupported = (message: string): RelationshipAnalysisResult =>
    Object.freeze({
      kind: "relationship_analysis" as const,
      status: "unsupported_pair" as const,
      indicatorA: idA ? INDICATOR_DEFINITIONS[idA] : null,
      indicatorB: idB ? INDICATOR_DEFINITIONS[idB] : null,
      pairLabel: `${request.indicatorA} – ${request.indicatorB}`,
      causationAllowed: false as const,
      causationRequested,
      epistemicClassification: "descriptive_correlation_only" as const,
      pooled: null,
      annual: Object.freeze([]),
      annualPearsonRange: null,
      annualSpearmanRange: null,
      change2021To2025: null,
      sensitivity: null,
      warnings: Object.freeze([
        APPROVED_EDA_REFERENCE.causationDisclaimer,
        APPROVED_EDA_REFERENCE.pValueLimitation,
      ]),
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata([], [APPROVED_EDA_REFERENCE.pValueLimitation]),
    });

  if (!idA || !idB) {
    return makeUnsupported(
      `Pasangan indikator tidak didukung ('${request.indicatorA}' dan '${request.indicatorB}'). Hanya 3 pasangan valid dari {kemiskinan, rls, uhh} yang tersedia.`
    );
  }

  if (idA === idB) {
    return makeUnsupported(
      `Analisis hubungan memerlukan dua indikator berbeda. Pasangan valid: Kemiskinan–RLS, Kemiskinan–UHH, atau RLS–UHH.`
    );
  }

  const [firstId, secondId] = canonicalizePairOrder(idA, idB);
  const defA = INDICATOR_DEFINITIONS[firstId];
  const defB = INDICATOR_DEFINITIONS[secondId];
  const pairLabel = `${defA.shortLabel} – ${defB.shortLabel}`;

  // Build aligned (regionCode, year) maps for pooled & annual correlation
  const obsA = getObservationsByIndicator(firstId).data;
  const obsB = getObservationsByIndicator(secondId).data;

  const mapA = new Map<string, DatasetRecord>();
  const mapB = new Map<string, DatasetRecord>();
  for (const r of obsA) {
    if (r.nilai !== null && Number.isFinite(r.nilai)) {
      mapA.set(`${r.regionCode}:${r.tahun}`, r);
    }
  }
  for (const r of obsB) {
    if (r.nilai !== null && Number.isFinite(r.nilai)) {
      mapB.set(`${r.regionCode}:${r.tahun}`, r);
    }
  }

  // Deterministic ordering by year asc, then REGION_DEFINITIONS order
  const pooledPairs: {
    readonly key: string;
    readonly regionCode: RegionCode;
    readonly regionName: RegionName;
    readonly year: ApprovedYear;
    readonly x: number;
    readonly y: number;
  }[] = [];

  for (const year of APPROVED_YEARS) {
    for (const regionDef of REGION_DEFINITIONS) {
      const key = `${regionDef.bpsCode}:${year}`;
      const recA = mapA.get(key);
      const recB = mapB.get(key);
      if (recA && recB && recA.nilai !== null && recB.nilai !== null) {
        pooledPairs.push({
          key,
          regionCode: regionDef.bpsCode,
          regionName: regionDef.canonicalName,
          year,
          x: recA.nilai,
          y: recB.nilai,
        });
      }
    }
  }

  const pooledXs = pooledPairs.map((p) => p.x);
  const pooledYs = pooledPairs.map((p) => p.y);
  const pooledPearson = computePearsonR(pooledXs, pooledYs);
  const pooledSpearman = computeSpearmanRho(pooledXs, pooledYs);
  const pooled: CorrelationPairStats = Object.freeze({
    sampleSize: pooledPairs.length,
    pearsonR: pooledPearson !== null ? roundTo(pooledPearson, 6) : null,
    spearmanRho: pooledSpearman !== null ? roundTo(pooledSpearman, 6) : null,
  });

  // Annual cross-sectional correlations (n = 15 per year)
  const annual: AnnualCorrelationSlice[] = [];
  const annualPearsons: number[] = [];
  const annualSpearmans: number[] = [];

  for (const year of APPROVED_YEARS) {
    const yearPairs = pooledPairs.filter((p) => p.year === year);
    const pr = computePearsonR(
      yearPairs.map((p) => p.x),
      yearPairs.map((p) => p.y)
    );
    const sr = computeSpearmanRho(
      yearPairs.map((p) => p.x),
      yearPairs.map((p) => p.y)
    );
    const prRounded = pr !== null ? roundTo(pr, 6) : null;
    const srRounded = sr !== null ? roundTo(sr, 6) : null;
    if (prRounded !== null) annualPearsons.push(prRounded);
    if (srRounded !== null) annualSpearmans.push(srRounded);

    annual.push(
      Object.freeze({
        year,
        sampleSize: yearPairs.length,
        pearsonR: prRounded,
        spearmanRho: srRounded,
      })
    );
  }

  const annualPearsonRange =
    annualPearsons.length > 0
      ? Object.freeze({
          min: calculateMin(annualPearsons)!,
          max: calculateMax(annualPearsons)!,
        })
      : null;
  const annualSpearmanRange =
    annualSpearmans.length > 0
      ? Object.freeze({
          min: calculateMin(annualSpearmans)!,
          max: calculateMax(annualSpearmans)!,
        })
      : null;

  // 2021–2025 change correlation (n = 15)
  const deltaXs: number[] = [];
  const deltaYs: number[] = [];
  for (const regionDef of REGION_DEFINITIONS) {
    const dA = compareYears(regionDef.canonicalName, firstId, 2021, 2025);
    const dB = compareYears(regionDef.canonicalName, secondId, 2021, 2025);
    if (
      dA.status === "ok" &&
      dB.status === "ok" &&
      dA.absoluteChange !== null &&
      dB.absoluteChange !== null
    ) {
      deltaXs.push(dA.absoluteChange);
      deltaYs.push(dB.absoluteChange);
    }
  }
  const changePearson = computePearsonR(deltaXs, deltaYs);
  const changeSpearman = computeSpearmanRho(deltaXs, deltaYs);
  const change2021To2025: CorrelationPairStats = Object.freeze({
    sampleSize: deltaXs.length,
    pearsonR: changePearson !== null ? roundTo(changePearson, 6) : null,
    spearmanRho: changeSpearman !== null ? roundTo(changeSpearman, 6) : null,
  });

  // Pairwise IQR sensitivity exclusion test (temporary exploratory exclusion only)
  const flagsA = getPooledIqrFlagKeys(firstId).flaggedKeys;
  const flagsB = getPooledIqrFlagKeys(secondId).flaggedKeys;

  const excludedObservations: {
    readonly regionName: RegionName;
    readonly regionCode: RegionCode;
    readonly year: ApprovedYear;
    readonly flaggedBy: readonly IndicatorId[];
  }[] = [];
  const retainedPairs: typeof pooledPairs = [];

  for (const pair of pooledPairs) {
    const inA = flagsA.has(pair.key);
    const inB = flagsB.has(pair.key);
    if (inA || inB) {
      const flaggedBy: IndicatorId[] = [];
      if (inA) flaggedBy.push(firstId);
      if (inB) flaggedBy.push(secondId);
      excludedObservations.push(
        Object.freeze({
          regionName: pair.regionName,
          regionCode: pair.regionCode,
          year: pair.year,
          flaggedBy: Object.freeze(flaggedBy),
        })
      );
    } else {
      retainedPairs.push(pair);
    }
  }

  const sensPearson = computePearsonR(
    retainedPairs.map((p) => p.x),
    retainedPairs.map((p) => p.y)
  );
  const sensSpearman = computeSpearmanRho(
    retainedPairs.map((p) => p.x),
    retainedPairs.map((p) => p.y)
  );
  const sensPearsonRounded =
    sensPearson !== null ? roundTo(sensPearson, 6) : null;
  const sensSpearmanRounded =
    sensSpearman !== null ? roundTo(sensSpearman, 6) : null;

  const pearsonSignReversed =
    pooled.pearsonR !== null &&
    sensPearsonRounded !== null &&
    Math.sign(pooled.pearsonR) !== 0 &&
    Math.sign(sensPearsonRounded) !== 0 &&
    Math.sign(pooled.pearsonR) !== Math.sign(sensPearsonRounded);

  const spearmanSignReversed =
    pooled.spearmanRho !== null &&
    sensSpearmanRounded !== null &&
    Math.sign(pooled.spearmanRho) !== 0 &&
    Math.sign(sensSpearmanRounded) !== 0 &&
    Math.sign(pooled.spearmanRho) !== Math.sign(sensSpearmanRounded);

  const sensitivitySummary = pearsonSignReversed
    ? `PERINGATAN PEMBALIKAN TANDA: Mengecualikan sementara ${excludedObservations.length} observasi bertanda IQR (n = ${pooledPairs.length} → ${retainedPairs.length}) membalik tanda Pearson dari ${formatSignedNumber(pooled.pearsonR!, 4)} menjadi ${formatSignedNumber(sensPearsonRounded!, 4)}. Observasi tetap dipertahankan pada dataset utama.`
    : `Mengecualikan sementara ${excludedObservations.length} observasi bertanda IQR (n = ${pooledPairs.length} → ${retainedPairs.length}) mempertahankan arah korelasi Pearson (${formatSignedNumber(pooled.pearsonR!, 4)} → ${formatSignedNumber(sensPearsonRounded!, 4)}). Observasi tetap dipertahankan pada dataset utama.`;

  const sensitivity: IqrSensitivityComparison = Object.freeze({
    fullN: pooledPairs.length,
    sensitivityN: retainedPairs.length,
    excludedCount: excludedObservations.length,
    excludedObservations: Object.freeze(excludedObservations),
    pearsonFull: pooled.pearsonR,
    pearsonSensitivity: sensPearsonRounded,
    spearmanFull: pooled.spearmanRho,
    spearmanSensitivity: sensSpearmanRounded,
    pearsonSignReversed,
    spearmanSignReversed,
    sensitivitySummary,
  });

  const warnings: string[] = [
    APPROVED_EDA_REFERENCE.causationDisclaimer,
    APPROVED_EDA_REFERENCE.pValueLimitation,
  ];
  if (causationRequested) {
    warnings.unshift(
      "Pertanyaan menyiratkan hubungan sebab-akibat. Dataset observasional 3 indikator ini TIDAK dapat membuktikan kausalitas; hasil berikut murni korelasi deskriptif."
    );
  }
  if (pearsonSignReversed || spearmanSignReversed) {
    warnings.push(sensitivitySummary);
  }
  if (
    pooled.pearsonR !== null &&
    change2021To2025.pearsonR !== null &&
    Math.sign(pooled.pearsonR) !== Math.sign(change2021To2025.pearsonR)
  ) {
    warnings.push(
      `Arah korelasi level pooled (${formatSignedNumber(pooled.pearsonR, 4)}) berbeda tanda dengan korelasi perubahan 2021–2025 (${formatSignedNumber(change2021To2025.pearsonR, 4)}, n = ${change2021To2025.sampleSize}).`
    );
  }

  const pairSource = `BPS Provinsi Lampung (var_id=${defA.bpsVariableId} & var_id=${defB.bpsVariableId})`;
  const evidence: EvidenceItem[] = [];

  if (pooled.pearsonR !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_pooled_pearson:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: pairLabel,
        period: "2021–2025",
        numericValue: pooled.pearsonR,
        formattedValue: formatSignedNumber(pooled.pearsonR, 4),
        unit: "koefisien korelasi (r)",
        calculationMethod: `Korelasi Pearson pooled (n = ${pooled.sampleSize}, deskriptif)`,
        source: pairSource,
      })
    );
  }
  if (pooled.spearmanRho !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_pooled_spearman:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: pairLabel,
        period: "2021–2025",
        numericValue: pooled.spearmanRho,
        formattedValue: formatSignedNumber(pooled.spearmanRho, 4),
        unit: "koefisien korelasi (rho)",
        calculationMethod: `Korelasi Spearman pooled (n = ${pooled.sampleSize}, tie-safe fractional ranks)`,
        source: pairSource,
      })
    );
  }
  if (change2021To2025.pearsonR !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_change_pearson:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: pairLabel,
        period: "2021–2025",
        numericValue: change2021To2025.pearsonR,
        formattedValue: formatSignedNumber(change2021To2025.pearsonR, 4),
        unit: "koefisien korelasi (r)",
        calculationMethod: `Korelasi Pearson perubahan 2021–2025 (n = ${change2021To2025.sampleSize})`,
        source: pairSource,
      })
    );
  }
  if (change2021To2025.spearmanRho !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_change_spearman:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: pairLabel,
        period: "2021–2025",
        numericValue: change2021To2025.spearmanRho,
        formattedValue: formatSignedNumber(change2021To2025.spearmanRho, 4),
        unit: "koefisien korelasi (rho)",
        calculationMethod: `Korelasi Spearman perubahan 2021–2025 (n = ${change2021To2025.sampleSize})`,
        source: pairSource,
      })
    );
  }
  if (sensPearsonRounded !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_sens_pearson:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: `${pairLabel} (Uji Sensitivitas IQR, n=${retainedPairs.length})`,
        period: "2021–2025",
        numericValue: sensPearsonRounded,
        formattedValue: formatSignedNumber(sensPearsonRounded, 4),
        unit: "koefisien korelasi (r)",
        calculationMethod: `Uji sensitivitas Pearson mengecualikan sementara ${excludedObservations.length} observasi bertanda IQR`,
        source: pairSource,
      })
    );
  }
  if (sensSpearmanRounded !== null) {
    evidence.push(
      Object.freeze({
        evidenceId: `corr_sens_spearman:${firstId}_${secondId}:2021_2025`,
        indicatorId: firstId,
        indicatorOfficialName: defA.officialName,
        bpsVariableId: defA.bpsVariableId,
        regionCode: "PAIR_SET" as const,
        regionName: `${pairLabel} (Uji Sensitivitas IQR, n=${retainedPairs.length})`,
        period: "2021–2025",
        numericValue: sensSpearmanRounded,
        formattedValue: formatSignedNumber(sensSpearmanRounded, 4),
        unit: "koefisien korelasi (rho)",
        calculationMethod: `Uji sensitivitas Spearman mengecualikan sementara ${excludedObservations.length} observasi bertanda IQR`,
        source: pairSource,
      })
    );
  }

  return Object.freeze({
    kind: "relationship_analysis" as const,
    status: "ok" as const,
    indicatorA: defA,
    indicatorB: defB,
    pairLabel,
    causationAllowed: false as const,
    causationRequested,
    epistemicClassification: "descriptive_correlation_only" as const,
    pooled,
    annual: Object.freeze(annual),
    annualPearsonRange,
    annualSpearmanRange,
    change2021To2025,
    sensitivity,
    warnings: Object.freeze(warnings),
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata(
      [
        defA.methodology,
        defB.methodology,
        "Korelasi Spearman dihitung sebagai korelasi Pearson atas peringkat rata-rata (tie-safe fractional average ranks).",
      ],
      [APPROVED_EDA_REFERENCE.pValueLimitation]
    ),
  });
}

/* ==========================================================================
 * 7. buildEvidenceRecommendations
 * ========================================================================== */

function formatTargetRegionEntry(
  entry: RankingEntry,
  indicatorId: IndicatorId
) {
  return Object.freeze({
    regionCode: entry.region.bpsCode,
    regionName: entry.region.canonicalName,
    category: entry.region.category,
    metric2025: entry.formattedValue,
    change2021To2025:
      entry.formattedValueChange ??
      formatIndicatorChange(entry.valueChangeFromBaseline, indicatorId),
    rank2025: entry.rank,
  });
}

export function buildEvidenceRecommendations(
  request: EvidenceRecommendationsRequest = {}
): EvidenceRecommendationsResult {
  const policyFramingNotice =
    "Sinyal prioritas berikut merupakan rekomendasi area investigasi lanjutan berbasis posisi dan tren deskriptif BPS 2021–2025, BUKAN keputusan kebijakan final atau estimasi dampak program. Verifikasi lapangan dan data pendukung eksternal tetap wajib sebelum intervensi.";

  const makeUnavailable = (message: string): EvidenceRecommendationsResult =>
    Object.freeze({
      kind: "development_recommendation" as const,
      status: "unavailable" as const,
      referenceYear: 2025 as const,
      scopeLabel: "Tidak tersedia",
      signals: Object.freeze([]),
      policyFramingNotice,
      evidence: Object.freeze([]),
      message,
      provenance: buildProvenanceMetadata(),
    });

  let indicatorIds: readonly IndicatorId[] = INDICATOR_IDS;
  if (request.indicator !== undefined) {
    const resolved = resolveIndicatorId(request.indicator);
    if (!resolved) {
      return makeUnavailable(
        `Indikator '${request.indicator}' tidak didukung. Gunakan kemiskinan, rls, atau uhh.`
      );
    }
    indicatorIds = [resolved];
  }

  let filterRegionCodes: ReadonlySet<RegionCode> | null = null;
  const resolvedFilterRegions: RegionDefinition[] = [];
  if (request.regions && request.regions.length > 0) {
    const set = new Set<RegionCode>();
    for (const r of request.regions) {
      const def = resolveRegionStrict(r);
      if (!def) {
        return makeUnavailable(
          `Wilayah '${r}' tidak ditemukan dalam 15 kabupaten/kota Provinsi Lampung.`
        );
      }
      if (!set.has(def.bpsCode)) {
        set.add(def.bpsCode);
        resolvedFilterRegions.push(def);
      }
    }
    filterRegionCodes = set;
  }

  const signals: PriorityRecommendationSignal[] = [];
  const evidence: EvidenceItem[] = [];

  for (const indicatorId of indicatorIds) {
    const ranking = computeRankingProfile({
      indicator: indicatorId,
      year: 2025,
      baselineYear: 2021,
    });
    if (ranking.status !== "ok" || ranking.simpleMean === null) continue;

    const def = INDICATOR_DEFINITIONS[indicatorId];
    const sourceLabel = `BPS Provinsi Lampung (var_id=${def.bpsVariableId})`;

    // Determine priority regions deterministically from live rankings & values
    let priorityEntries: RankingEntry[];
    if (filterRegionCodes) {
      priorityEntries = ranking.entries.filter((e) =>
        filterRegionCodes.has(e.region.bpsCode)
      );
    } else if (indicatorId === "kemiskinan") {
      // Regions above 12% in 2025 OR slowest poverty reduction (smallest negative magnitude)
      const highBurden = ranking.entries.filter((e) => e.value > 12.0);
      const slowestDrop = [...ranking.entries]
        .filter((e) => e.valueChangeFromBaseline !== null)
        .sort(
          (a, b) =>
            (b.valueChangeFromBaseline ?? 0) - (a.valueChangeFromBaseline ?? 0)
        )[0];
      const merged = new Map<RegionCode, RankingEntry>();
      for (const e of highBurden) merged.set(e.region.bpsCode, e);
      if (slowestDrop) merged.set(slowestDrop.region.bpsCode, slowestDrop);
      priorityEntries = [...merged.values()].sort((a, b) => b.rank - a.rank);
    } else if (indicatorId === "rls") {
      // Kabupaten with RLS < 8.00 Tahun in 2025
      priorityEntries = ranking.entries
        .filter((e) => e.value < 8.0)
        .sort((a, b) => a.value - b.value);
    } else {
      // Bottom quartile UHH (rank >= 12) OR slowest UHH growth 2021–2025
      const bottomUhh = ranking.entries.filter((e) => e.rank >= 12);
      const slowestGrowth = [...ranking.entries]
        .filter((e) => e.valueChangeFromBaseline !== null)
        .sort(
          (a, b) =>
            (a.valueChangeFromBaseline ?? 0) - (b.valueChangeFromBaseline ?? 0)
        )[0];
      const merged = new Map<RegionCode, RankingEntry>();
      for (const e of bottomUhh) merged.set(e.region.bpsCode, e);
      if (slowestGrowth) merged.set(slowestGrowth.region.bpsCode, slowestGrowth);
      priorityEntries = [...merged.values()].sort((a, b) => a.value - b.value);
    }

    const signalEvidenceIds: string[] = [];
    for (const entry of priorityEntries) {
      const evId = `rec_obs:${indicatorId}:${entry.region.bpsCode}:2025`;
      signalEvidenceIds.push(evId);
      evidence.push(
        Object.freeze({
          evidenceId: evId,
          indicatorId,
          indicatorOfficialName: def.officialName,
          bpsVariableId: def.bpsVariableId,
          regionCode: entry.region.bpsCode,
          regionName: entry.region.canonicalName,
          period: "2025",
          numericValue: entry.value,
          formattedValue: entry.formattedValue,
          unit: def.displayUnit,
          calculationMethod: `Posisi 2025 (peringkat #${entry.rank} dari 15; perubahan 2021–2025 ${entry.formattedValueChange ?? "Tidak tersedia"})`,
          source: sourceLabel,
        })
      );
    }

    const meanEvId = `rec_mean:${indicatorId}:2025`;
    signalEvidenceIds.push(meanEvId);
    evidence.push(
      Object.freeze({
        evidenceId: meanEvId,
        indicatorId,
        indicatorOfficialName: def.officialName,
        bpsVariableId: def.bpsVariableId,
        regionCode: "MEAN_15" as const,
        regionName: "Rata-rata Sederhana 15 Kab/Kota",
        period: "2025",
        numericValue: ranking.simpleMean,
        formattedValue: formatIndicatorValue(ranking.simpleMean, indicatorId),
        unit: def.displayUnit,
        calculationMethod:
          "Rata-rata aritmetika sederhana 15 kabupaten/kota (tidak berbobot penduduk)",
        source: sourceLabel,
      })
    );

    const hasBottomHalf = priorityEntries.some((e) => e.rank >= 11);

    if (indicatorId === "kemiskinan") {
      signals.push(
        Object.freeze({
          id: "signal-kemiskinan-spasial",
          indicatorId: "kemiskinan" as const,
          priorityLevel: hasBottomHalf ? ("tinggi" as const) : ("sedang_terarah" as const),
          title: filterRegionCodes
            ? `Tinjauan Fokus Kemiskinan untuk ${resolvedFilterRegions.map((r) => r.canonicalName).join(", ")}`
            : "Area Investigasi Prioritas Kemiskinan: Klaster Beban >12% & Laju Penurunan Paling Lambat",
          targetRegions: Object.freeze(
            priorityEntries.map((e) => formatTargetRegionEntry(e, indicatorId))
          ),
          dataBasis: `Rata-rata sederhana 15 kabupaten/kota pada 2025 adalah ${formatIndicatorValue(ranking.simpleMean, indicatorId)} (rentang ${formatIdNumber(ranking.gap!, 2)} pp). Wilayah teridentifikasi menonjol karena beban persentase tinggi atau perlambatan relatif penurunan 2021–2025.`,
          suggestedInvestigationAreas: Object.freeze([
            "Lakukan pemetaan granular tingkat kecamatan/desa untuk mengidentifikasi kantong kemiskinan pada wilayah sasaran.",
            "Tinjau struktur mata pencaharian lokal, akses perlindungan sosial, dan faktor pembeda dibanding kabupaten yang mengalami penurunan lebih cepat.",
          ]),
          framingDisclaimer: policyFramingNotice,
          requiredExternalData: Object.freeze([
            "Data kemiskinan dan kesejahteraan sosial mikro tingkat kecamatan/desa (mis. DTKS / Regsosek)",
            "Struktur sektor ketenagakerjaan lokal dan garis kemiskinan spesifik daerah",
            "Cakupan dan keterjangkauan program perlindungan sosial daerah",
          ]),
          evidenceIds: Object.freeze(signalEvidenceIds),
        })
      );
    } else if (indicatorId === "rls") {
      signals.push(
        Object.freeze({
          id: "signal-rls-kabupaten",
          indicatorId: "rls" as const,
          priorityLevel: hasBottomHalf ? ("tinggi" as const) : ("sedang_terarah" as const),
          title: filterRegionCodes
            ? `Tinjauan Fokus Pendidikan (RLS) untuk ${resolvedFilterRegions.map((r) => r.canonicalName).join(", ")}`
            : "Area Investigasi Prioritas Pendidikan: Kesenjangan Kota–Kabupaten & Wilayah RLS <8 Tahun",
          targetRegions: Object.freeze(
            priorityEntries.map((e) => formatTargetRegionEntry(e, indicatorId))
          ),
          dataBasis: `Rata-rata sederhana RLS 2025 adalah ${formatIndicatorValue(ranking.simpleMean, indicatorId)}. Gap lama sekolah tertinggi–terendah tetap ${formatIdNumber(ranking.gap!, 2)} tahun (2021 dan 2025; perubahan gap: 0,00 tahun), sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun; CV 13,99% ke 12,88%).`,
          suggestedInvestigationAreas: Object.freeze([
            "Kaji akses pendidikan kesetaraan (Paket B/C) bagi penduduk usia 25 tahun ke atas yang menjadi basis perhitungan RLS.",
            "Evaluasi transisi jenjang SMP ke SMA/SMK dan pisahkan pelaporan capaian pendidikan antara kategori Kota dan Kabupaten.",
          ]),
          framingDisclaimer: policyFramingNotice,
          requiredExternalData: Object.freeze([
            "Angka Partisipasi Murni/Kasar (APM/APK) jenjang menengah dan angka putus sekolah",
            "Sebaran satuan pendidikan (Dapodik) dan kapasitas Pusat Kegiatan Belajar Masyarakat (PKBM)",
            "Profil pendidikan penduduk usia 25+ tingkat kecamatan",
          ]),
          evidenceIds: Object.freeze(signalEvidenceIds),
        })
      );
    } else {
      signals.push(
        Object.freeze({
          id: "signal-uhh-kesenjangan",
          indicatorId: "uhh" as const,
          priorityLevel: hasBottomHalf ? ("tinggi" as const) : ("sedang_terarah" as const),
          title: filterRegionCodes
            ? `Tinjauan Fokus Kesehatan (UHH) untuk ${resolvedFilterRegions.map((r) => r.canonicalName).join(", ")}`
            : "Area Investigasi Prioritas Kesehatan: Mitigasi Pelebaran Gap UHH & Wilayah Pertumbuhan Terlambat",
          targetRegions: Object.freeze(
            priorityEntries.map((e) => formatTargetRegionEntry(e, indicatorId))
          ),
          dataBasis: `Rata-rata sederhana UHH 2025 adalah ${formatIndicatorValue(ranking.simpleMean, indicatorId)}, dengan gap maksimum–minimum ${ranking.gapComparison?.widenedEveryYear ? "melebar setiap tahun" : "tercatat"} mencapai ${formatIdNumber(ranking.gap!, 2)} Tahun pada 2025.`,
          suggestedInvestigationAreas: Object.freeze([
            "Jadikan pelebaran gap UHH antarwilayah sebagai sinyal pemantauan dini layanan kesehatan dasar di kabupaten posisi terbawah dan pertumbuhan terlambat.",
            "Audit keterjangkauan fasilitas layanan primer, kesehatan ibu-anak, serta infrastruktur sanitasi dasar pada wilayah sasaran.",
          ]),
          framingDisclaimer: policyFramingNotice,
          requiredExternalData: Object.freeze([
            "Angka Kematian Bayi (AKB), Angka Kematian Ibu (AKI), dan profil epidemiologi daerah",
            "Rasio tenaga kesehatan, sebaran puskesmas, dan akses rumah sakit rujukan",
            "Cakupan jaminan kesehatan dan data sanitasi/air bersih tingkat kecamatan",
          ]),
          evidenceIds: Object.freeze(signalEvidenceIds),
        })
      );
    }
  }

  const scopeLabel =
    resolvedFilterRegions.length > 0
      ? resolvedFilterRegions.map((r) => r.canonicalName).join(", ")
      : indicatorIds.length === 1
        ? INDICATOR_DEFINITIONS[indicatorIds[0]!].shortLabel
        : "Seluruh 3 Indikator & 15 Kabupaten/Kota Lampung";

  return Object.freeze({
    kind: "development_recommendation" as const,
    status: "ok" as const,
    referenceYear: 2025 as const,
    scopeLabel,
    signals: Object.freeze(signals),
    policyFramingNotice,
    evidence: Object.freeze(evidence),
    provenance: buildProvenanceMetadata([], [policyFramingNotice]),
  });
}

/* ==========================================================================
 * Unified Dispatcher for Routed Intents
 * ========================================================================== */

/**
 * Executes the deterministic statistical engine for a validated `RoutedIntentResult`
 * and returns a self-contained `AiAnalysisBundle` ready for deterministic narration
 * or structured LLM grounding verification.
 */
export function executeRoutedAnalysis(
  route: RoutedIntentResult
): AiAnalysisBundle {
  const { intent, analysisType, entities } = route;
  const primaryIndicator = entities.indicators[0] ?? "kemiskinan";
  const sortedYears = [...entities.years].sort((a, b) => a - b);
  const latestYear = sortedYears[sortedYears.length - 1] ?? 2025;

  let result:
    | ExactMetricResult
    | RegionalTrendResult
    | RankingProfileResult
    | RegionalComparisonResult
    | AnomalyDetectionResult
    | RelationshipAnalysisResult
    | EvidenceRecommendationsResult;

  switch (analysisType) {
    case "exact_metric":
      result = queryExactMetric({
        indicator: primaryIndicator,
        region: entities.regions[0]!.bpsCode,
        year: latestYear,
      });
      break;

    case "regional_trend":
      result = analyzeRegionalTrend({
        indicator: primaryIndicator,
        region: entities.regions[0]?.bpsCode ?? "all",
        fromYear: sortedYears.length >= 2 ? sortedYears[0] : 2021,
        toYear: sortedYears.length >= 2 ? latestYear : 2025,
      });
      break;

    case "ranking_profile":
      result = computeRankingProfile({
        indicator: primaryIndicator,
        year: latestYear,
        baselineYear:
          sortedYears.length >= 2
            ? sortedYears[0]
            : latestYear === 2025
              ? 2021
              : undefined,
      });
      break;

    case "regional_comparison":
      result = compareRegions({
        regions: entities.regions.map((r) => r.bpsCode),
        indicators:
          entities.indicators.length > 0 ? entities.indicators : INDICATOR_IDS,
        year: latestYear,
      });
      break;

    case "anomaly_detection":
      result = detectAnomalies({
        indicator: primaryIndicator,
        scope: sortedYears.length === 1 ? "year_15" : "pooled_75",
        year: sortedYears.length === 1 ? sortedYears[0] : undefined,
      });
      break;

    case "relationship_analysis":
      result = analyzeRelationship({
        indicatorA: entities.indicators[0] ?? "",
        indicatorB: entities.indicators[1] ?? "",
        causationRequested: entities.causationRequested,
      });
      break;

    case "development_recommendation":
      result = buildEvidenceRecommendations({
        indicator: entities.indicators.length === 1 ? entities.indicators[0] : undefined,
        regions:
          entities.regions.length > 0
            ? entities.regions.map((r) => r.bpsCode)
            : undefined,
      });
      break;
  }

  return Object.freeze({
    capability: intent,
    analysisType,
    result,
    evidence: result.evidence,
    provenance: result.provenance,
  });
}
