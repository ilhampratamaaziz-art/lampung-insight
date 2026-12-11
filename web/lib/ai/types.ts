/**
 * Strict, JSON-serializable type contracts for Lampung Insight AI (Phase 2A).
 *
 * Design principles:
 * - Zero `any` policy — all data, evidence, intent, and verification payloads are strictly typed.
 * - Provider-agnostic — zero dependency on any LLM SDK while staying directly compatible
 *   with future structured JSON responses (e.g., Gemini responseSchema in Phase 2B).
 * - Compute-Before-Narrate — every analytical result carries structured evidence records
 *   and explicit epistemic/methodological boundaries.
 */

import type {
  ApprovedYear,
  ChangeUnit,
  DisplayUnit,
  IndicatorDefinition,
  IndicatorId,
  OfficialIndicatorName,
  QueryStatus,
  RegionCategory,
  RegionCode,
  RegionDefinition,
  RegionName,
  SourceUnit,
} from "@/types/data.types";

export type AiCapability =
  | "data_assistant"
  | "insight_generator"
  | "regional_comparison"
  | "anomaly_detection"
  | "relationship_analysis"
  | "development_recommendation";

export type AnalysisType =
  | "exact_metric"
  | "regional_trend"
  | "ranking_profile"
  | "regional_comparison"
  | "anomaly_detection"
  | "relationship_analysis"
  | "development_recommendation";

export type EpistemicClassification =
  | "descriptive_fact"
  | "correlation_only"
  | "statistical_outlier_valid"
  | "priority_signal"
  | "scope_boundary";

export interface EvidenceItem {
  readonly evidenceId: string;
  readonly indicatorId: IndicatorId;
  readonly indicatorOfficialName: OfficialIndicatorName;
  readonly bpsVariableId: 36 | 243 | 241;
  readonly regionCode: RegionCode | "MEAN_15" | "ALL_15" | "PAIR_SET";
  readonly regionName: string;
  readonly period: string;
  readonly numericValue: number;
  readonly formattedValue: string;
  readonly unit: string;
  readonly calculationMethod: string;
  readonly source: string;
}

export interface ProvenanceMetadata {
  readonly datasetVersion: string;
  readonly sourceCsvSha256: string;
  readonly sourceInstitution: string;
  readonly coveragePeriod: "2021–2025";
  readonly regionCount: 15;
  readonly methodologyNotes: readonly string[];
  readonly limitations: readonly string[];
}

/* ==========================================================================
 * 1. Exact Metric Lookup
 * ========================================================================== */

export interface ExactMetricRequest {
  readonly indicator: string;
  readonly region: string;
  readonly year: number;
}

export interface ExactMetricResult {
  readonly kind: "exact_metric";
  readonly status: QueryStatus | "missing_value";
  readonly indicator: IndicatorDefinition | null;
  readonly region: RegionDefinition | null;
  readonly year: number;
  readonly value: number | null;
  readonly rawPrecision: string | null;
  readonly formattedValue: string;
  readonly sourceUnit: SourceUnit | null;
  readonly displayUnit: DisplayUnit | null;
  readonly source: string | null;
  readonly evidence: readonly EvidenceItem[];
  readonly message: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 2. Regional Trend Analysis (2021–2025)
 * ========================================================================== */

export type TrendClassification =
  | "improvement"
  | "stagnation"
  | "reversal"
  | "mixed_improvement"
  | "mixed_deterioration";

export interface TrendAnnualPoint {
  readonly year: ApprovedYear;
  readonly value: number;
  readonly rawPrecision: string | null;
  readonly formattedValue: string;
}

export interface TrendYoYStep {
  readonly fromYear: ApprovedYear;
  readonly toYear: ApprovedYear;
  readonly fromValue: number;
  readonly toValue: number;
  readonly absoluteChange: number;
  readonly relativePercentChange: number | null;
  readonly formattedAbsoluteChange: string;
  readonly changeUnit: ChangeUnit;
  readonly directionOutcome: "improvement" | "stagnation" | "reversal";
}

export interface RegionalTrendRequest {
  readonly indicator: string;
  /**
   * Region name or 4-digit BPS code, or `"all"` / omitted to compute the
   * unweighted simple arithmetic mean across all 15 kabupaten/kota.
   */
  readonly region?: string;
  readonly fromYear?: number;
  readonly toYear?: number;
}

export interface RegionalTrendResult {
  readonly kind: "regional_trend";
  readonly status: "ok" | "unavailable";
  readonly indicator: IndicatorDefinition | null;
  readonly scopeType: "region" | "simple_mean_15";
  readonly region: RegionDefinition | null;
  readonly scopeLabel: string;
  readonly isSimpleMean: boolean;
  readonly fromYear: number;
  readonly toYear: number;
  readonly annualSeries: readonly TrendAnnualPoint[];
  readonly yoyChanges: readonly TrendYoYStep[];
  readonly absoluteChange: number | null;
  readonly averageAnnualChange: number | null;
  /**
   * Relative percentage change `(to - from) / |from| * 100`.
   * Strictly separated from `absoluteChange` (which is in `poin persentase (pp)`
   * for Kemiskinan and `Tahun` for RLS/UHH).
   */
  readonly relativePercentChange: number | null;
  readonly formattedAbsoluteChange: string;
  readonly formattedAverageAnnualChange: string;
  readonly changeUnit: ChangeUnit | null;
  readonly classification: TrendClassification | null;
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 3. Regional Ranking Profile (Tie-Safe Fractional Average Ranks)
 * ========================================================================== */

export interface RankingEntry {
  readonly region: RegionDefinition;
  readonly value: number;
  readonly rawPrecision: string | null;
  readonly formattedValue: string;
  readonly rank: number;
  readonly isTied: boolean;
  readonly distanceFromMean: number;
  readonly formattedDistanceFromMean: string;
  readonly baselineValue: number | null;
  readonly baselineRank: number | null;
  /**
   * Positive number indicates rank improvement (moving closer to rank #1),
   * calculated as `baselineRank - rank`.
   */
  readonly rankMovement: number | null;
  readonly valueChangeFromBaseline: number | null;
  readonly formattedValueChange: string | null;
}

export interface RankingGapComparison {
  readonly baselineYear: ApprovedYear;
  readonly targetYear: ApprovedYear;
  readonly baselineGap: number;
  readonly targetGap: number;
  readonly gapChange: number;
  readonly trendLabel: "narrowed" | "widened" | "unchanged";
  readonly annualGaps: readonly {
    readonly year: ApprovedYear;
    readonly min: number;
    readonly max: number;
    readonly gap: number;
  }[];
  readonly widenedEveryYear: boolean;
}

export interface RankingProfileRequest {
  readonly indicator: string;
  readonly year?: number;
  readonly baselineYear?: number;
}

export interface RankingProfileResult {
  readonly kind: "ranking_profile";
  readonly status: "ok" | "unavailable";
  readonly indicator: IndicatorDefinition | null;
  readonly year: number;
  readonly baselineYear: number | null;
  readonly rankRule: string;
  readonly simpleMean: number | null;
  readonly min: number | null;
  readonly max: number | null;
  readonly gap: number | null;
  readonly entries: readonly RankingEntry[];
  readonly topRegions: readonly RegionName[];
  readonly bottomRegions: readonly RegionName[];
  readonly largestRankGain: readonly {
    readonly regionName: RegionName;
    readonly rankMovement: number;
  }[];
  readonly largestRankDrop: readonly {
    readonly regionName: RegionName;
    readonly rankMovement: number;
  }[];
  readonly gapComparison: RankingGapComparison | null;
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 4. Multi-Region Comparison (2–15 Regions, Strict Unit Separation)
 * ========================================================================== */

export interface RegionComparisonMetricCell {
  readonly region: RegionDefinition;
  readonly value: number;
  readonly rawPrecision: string | null;
  readonly formattedValue: string;
  readonly rankInProvince: number;
  readonly distanceFromProvincialMean: number;
  readonly change2021To2025: number | null;
  readonly formattedChange2021To2025: string | null;
}

export interface IndicatorComparisonSlice {
  readonly indicator: IndicatorDefinition;
  readonly year: ApprovedYear;
  readonly unit: DisplayUnit;
  readonly changeUnit: ChangeUnit;
  readonly provincialSimpleMean: number;
  readonly comparedRegions: readonly RegionComparisonMetricCell[];
  readonly bestAmongCompared: readonly RegionName[];
  readonly worstAmongCompared: readonly RegionName[];
  readonly spreadBetweenCompared: number;
  readonly formattedSpread: string;
  readonly pairwiseDifference: {
    readonly regionA: RegionName;
    readonly regionB: RegionName;
    readonly differenceAMinusB: number;
    readonly formattedDifference: string;
  } | null;
}

export interface RegionalComparisonRequest {
  readonly regions: readonly string[];
  readonly indicators?: readonly string[];
  readonly year?: number;
}

export interface RegionalComparisonResult {
  readonly kind: "regional_comparison";
  readonly status: "ok" | "unavailable";
  readonly year: number;
  readonly regions: readonly RegionDefinition[];
  readonly kabupatenCount: number;
  readonly kotaCount: number;
  readonly includesUrbanRuralMix: boolean;
  readonly slices: readonly IndicatorComparisonSlice[];
  readonly unitSeparationNote: string;
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 5. Anomaly Detection (Tukey 1.5x / 3.0x IQR + YoY Jumps & Reversals)
 * ========================================================================== */

export interface TukeyFences {
  readonly sampleSize: number;
  readonly q1: number;
  readonly q3: number;
  readonly iqr: number;
  readonly lowerFence15: number;
  readonly upperFence15: number;
  readonly lowerFence30: number;
  readonly upperFence30: number;
  readonly quartileMethod: "R-7 linear interpolation (p * (n - 1))";
}

export interface IqrAnomalyItem {
  readonly region: RegionDefinition;
  readonly year: ApprovedYear;
  readonly value: number;
  readonly rawPrecision: string | null;
  readonly formattedValue: string;
  readonly direction: "high" | "low";
  readonly severity: "mild_1_5x_iqr" | "extreme_3_0x_iqr";
  readonly distanceBeyondFence15: number;
  readonly epistemicClassification: "statistical_outlier_valid_bps";
  readonly isDataValidationError: false;
  readonly explanation: string;
}

export interface YoYAnomalyItem {
  readonly region: RegionDefinition;
  readonly fromYear: ApprovedYear;
  readonly toYear: ApprovedYear;
  readonly fromValue: number;
  readonly toValue: number;
  readonly absoluteChange: number;
  readonly formattedChange: string;
  readonly changeUnit: ChangeUnit;
  readonly anomalyType: "major_yoy_jump" | "direction_reversal";
  readonly epistemicClassification: "statistical_outlier_valid_bps";
  readonly isDataValidationError: false;
  readonly explanation: string;
}

export interface AnomalyDetectionRequest {
  readonly indicator: string;
  readonly scope?: "pooled_75" | "year_15";
  readonly year?: number;
}

export interface AnomalyDetectionResult {
  readonly kind: "anomaly_detection";
  readonly status: "ok" | "unavailable";
  readonly indicator: IndicatorDefinition | null;
  readonly scope: "pooled_75" | "year_15";
  readonly year: ApprovedYear | null;
  readonly fences: TukeyFences | null;
  readonly iqrAnomalies: readonly IqrAnomalyItem[];
  readonly yoyFences: TukeyFences | null;
  readonly yoyAnomalies: readonly YoYAnomalyItem[];
  readonly dataValidationErrorCount: 0;
  readonly epistemicBoundaryNote: string;
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 6. Relationship Analysis (3 Valid Pairs Only, Descriptive Correlation Only)
 * ========================================================================== */

export interface CorrelationPairStats {
  readonly sampleSize: number;
  readonly pearsonR: number | null;
  readonly spearmanRho: number | null;
}

export interface AnnualCorrelationSlice {
  readonly year: ApprovedYear;
  readonly sampleSize: number;
  readonly pearsonR: number | null;
  readonly spearmanRho: number | null;
}

export interface IqrSensitivityComparison {
  readonly fullN: number;
  readonly sensitivityN: number;
  readonly excludedCount: number;
  readonly excludedObservations: readonly {
    readonly regionName: RegionName;
    readonly regionCode: RegionCode;
    readonly year: ApprovedYear;
    readonly flaggedBy: readonly IndicatorId[];
  }[];
  readonly pearsonFull: number | null;
  readonly pearsonSensitivity: number | null;
  readonly spearmanFull: number | null;
  readonly spearmanSensitivity: number | null;
  readonly pearsonSignReversed: boolean;
  readonly spearmanSignReversed: boolean;
  readonly sensitivitySummary: string;
}

export interface RelationshipAnalysisRequest {
  readonly indicatorA: string;
  readonly indicatorB: string;
  readonly causationRequested?: boolean;
}

export interface RelationshipAnalysisResult {
  readonly kind: "relationship_analysis";
  readonly status: "ok" | "unsupported_pair" | "unavailable";
  readonly indicatorA: IndicatorDefinition | null;
  readonly indicatorB: IndicatorDefinition | null;
  readonly pairLabel: string;
  readonly causationAllowed: false;
  readonly causationRequested: boolean;
  readonly epistemicClassification: "descriptive_correlation_only";
  readonly pooled: CorrelationPairStats | null;
  readonly annual: readonly AnnualCorrelationSlice[];
  readonly annualPearsonRange: { readonly min: number; readonly max: number } | null;
  readonly annualSpearmanRange: { readonly min: number; readonly max: number } | null;
  readonly change2021To2025: CorrelationPairStats | null;
  readonly sensitivity: IqrSensitivityComparison | null;
  readonly warnings: readonly string[];
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * 7. Evidence-Grounded Recommendations (Priority Signals Only)
 * ========================================================================== */

export interface PriorityRecommendationSignal {
  readonly id: string;
  readonly indicatorId: IndicatorId;
  readonly priorityLevel: "tinggi" | "sedang_terarah";
  readonly title: string;
  readonly targetRegions: readonly {
    readonly regionCode: RegionCode;
    readonly regionName: RegionName;
    readonly category: RegionCategory;
    readonly metric2025: string;
    readonly change2021To2025: string;
    readonly rank2025: number;
  }[];
  readonly dataBasis: string;
  readonly suggestedInvestigationAreas: readonly string[];
  readonly framingDisclaimer: string;
  readonly requiredExternalData: readonly string[];
  readonly evidenceIds: readonly string[];
}

export interface EvidenceRecommendationsRequest {
  readonly indicator?: string;
  readonly regions?: readonly string[];
}

export interface EvidenceRecommendationsResult {
  readonly kind: "development_recommendation";
  readonly status: "ok" | "unavailable";
  readonly referenceYear: 2025;
  readonly scopeLabel: string;
  readonly signals: readonly PriorityRecommendationSignal[];
  readonly policyFramingNotice: string;
  readonly evidence: readonly EvidenceItem[];
  readonly message?: string;
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * Unified Analysis Bundle
 * ========================================================================== */

export type AnalysisEngineResult =
  | ExactMetricResult
  | RegionalTrendResult
  | RankingProfileResult
  | RegionalComparisonResult
  | AnomalyDetectionResult
  | RelationshipAnalysisResult
  | EvidenceRecommendationsResult;

export interface AiAnalysisBundle {
  readonly capability: AiCapability;
  readonly analysisType: AnalysisType;
  readonly result: AnalysisEngineResult;
  readonly evidence: readonly EvidenceItem[];
  readonly provenance: ProvenanceMetadata;
}

/* ==========================================================================
 * Intent Router & Scope Guard Contracts
 * ========================================================================== */

export interface PageContextHint {
  readonly pathname?: string;
  readonly defaultIndicator?: IndicatorId;
  readonly activeRegions?: readonly RegionCode[];
  readonly activeYear?: ApprovedYear;
}

export interface ParsedEntities {
  readonly indicators: readonly IndicatorId[];
  readonly regions: readonly RegionDefinition[];
  readonly years: readonly ApprovedYear[];
  readonly invalidYears: readonly number[];
  readonly unsupportedVariables: readonly string[];
  readonly unsupportedGranularity: readonly string[];
  readonly unknownRegionMentions: readonly string[];
  readonly wantsSimpleMean: boolean;
  readonly wantsAllRegions: boolean;
  readonly causationRequested: boolean;
}

export type OutOfScopeReason =
  | "unsupported_variable"
  | "unsupported_year"
  | "unsupported_granularity"
  | "unknown_region"
  | "forecast_or_prediction"
  | "prohibited_series_substitution"
  | "unsupported_relationship_pair"
  | "out_of_domain_topic";

export type ClarificationReason =
  | "empty_query"
  | "missing_indicator"
  | "missing_pair_indicator"
  | "insufficient_comparison_regions"
  | "ambiguous_intent";

export interface RoutedIntentResult {
  readonly status: "routed";
  readonly intent: AiCapability;
  readonly analysisType: AnalysisType;
  readonly entities: ParsedEntities;
  readonly normalizedQuery: string;
  readonly confidence: "high" | "medium";
}

export interface OutOfScopeRouteResult {
  readonly status: "out_of_scope";
  readonly reason: OutOfScopeReason;
  readonly detectedTerms: readonly string[];
  readonly entities: ParsedEntities;
  readonly message: string;
  readonly suggestedValidQueries: readonly string[];
}

export interface ClarificationRouteResult {
  readonly status: "clarification_required";
  readonly reason: ClarificationReason;
  readonly detectedIntent: AiCapability | null;
  readonly partialEntities: ParsedEntities;
  readonly message: string;
  readonly clarifyingQuestions: readonly string[];
}

export interface GreetingRouteResult {
  readonly status: "greeting";
  readonly greetingKind: "general" | "how_are_you" | "time_of_day" | "salam" | "thanks";
  readonly greetingLead: string;
  readonly timeOfDayLabel?: "pagi" | "siang" | "sore" | "malam";
}

export interface MethodologyGuideRouteResult {
  readonly status: "methodology_guide";
  readonly topic:
    | "fisher_jenks"
    | "general_methodology"
    | "typology"
    | "indicator_methodology"
    | "causality";
  readonly indicatorId?: IndicatorId;
  readonly indicatorIds?: readonly IndicatorId[];
}

export type IntentRouteResult =
  | RoutedIntentResult
  | OutOfScopeRouteResult
  | ClarificationRouteResult
  | GreetingRouteResult
  | MethodologyGuideRouteResult;

/* ==========================================================================
 * Narrator & Structured Numeric Verifier Contracts
 * ========================================================================== */

export interface VerifiedKeyFinding {
  readonly title: string;
  readonly detail: string;
  readonly classification: EpistemicClassification;
}

export interface VerifiedComparisonTable {
  readonly caption: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export interface VerifiedRecommendationCard {
  readonly targetArea: string;
  readonly evidenceBasis: string;
  readonly suggestedInvestigation: string;
  readonly requiredExternalData: readonly string[];
}

export interface AiVerifiedResponse {
  readonly status: "ok" | "out_of_scope" | "clarification_required" | "degraded_deterministic";
  readonly capability: AiCapability | null;
  readonly mode:
    | "deterministic_primary"
    | "llm_grounded"
    | "deterministic_fallback"
    | "scope_refusal"
    | "clarification";
  readonly summary: string;
  readonly keyFindings: readonly VerifiedKeyFinding[];
  readonly evidence: readonly EvidenceItem[];
  readonly comparisonTable?: VerifiedComparisonTable;
  readonly recommendations?: readonly VerifiedRecommendationCard[];
  readonly provenance: ProvenanceMetadata;
  readonly followUpSuggestions: readonly string[];
}

/**
 * Provider-agnostic structured claim payload designed to validate future LLM
 * JSON outputs (e.g., Gemini structured output in Phase 2B) without importing
 * any LLM SDK.
 */
export interface StructuredClaim {
  readonly claimId: string;
  readonly indicatorId: IndicatorId;
  readonly regionCode: RegionCode | "MEAN_15" | "ALL_15" | "PAIR_SET";
  readonly regionName: string;
  readonly period: string;
  readonly numericValue: number;
  readonly unit: string;
  readonly calculationMethod: string;
  readonly evidenceRef: string;
  readonly statement: string;
}

export interface CandidateNarrative {
  readonly summary: string;
  readonly keyFindings: readonly VerifiedKeyFinding[];
  readonly claims: readonly StructuredClaim[];
  readonly followUpSuggestions?: readonly string[];
}

export type ClaimRejectionCode =
  | "MISSING_EVIDENCE_REF"
  | "INDICATOR_MISMATCH"
  | "REGION_MISMATCH"
  | "PERIOD_MISMATCH"
  | "UNIT_MISMATCH"
  | "METHOD_MISMATCH"
  | "VALUE_MISMATCH"
  | "INVALID_NUMERIC_VALUE"
  | "EMPTY_CLAIMS_FOR_QUANTITATIVE_BUNDLE"
  | "FORBIDDEN_CAUSAL_CLAIM"
  | "FORBIDDEN_METHODOLOGY_CLAIM"
  | "LLM_UNEXPECTED_CLARIFICATION"
  | "UNGROUNDED_PROSE_NUMBER"
  | "INVALID_STRUCTURE";

export interface ClaimVerificationIssue {
  readonly code: ClaimRejectionCode;
  readonly claimId?: string;
  readonly evidenceRef?: string;
  readonly message: string;
}

export interface NarrativeVerificationResult {
  readonly verified: boolean;
  readonly mode: "llm_grounded" | "deterministic_fallback";
  readonly verifiedClaims: readonly StructuredClaim[];
  readonly rejectedClaims: readonly StructuredClaim[];
  readonly issues: readonly ClaimVerificationIssue[];
  readonly finalResponse: AiVerifiedResponse;
}
