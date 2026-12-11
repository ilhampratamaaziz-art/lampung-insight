/**
 * Structured Numeric & Epistemic Claim Verifier for Lampung Insight AI (Phase 2A).
 *
 * Design Goals:
 * - Primary verification operates on typed `StructuredClaim` records traced to
 *   explicit `evidenceRef` entries in `AiAnalysisBundle` (indicator, region,
 *   period, numeric value, unit, and calculation method) — NOT regex-only prose scraping.
 * - Secondary prose safety check audits narrative text against forbidden causal
 *   or methodological misrepresentations and ungrounded numeric figures.
 * - Fail-closed fallback: any rejected claim or unverified narrative automatically
 *   downgrades to deterministic narration via `narrateAnalysisBundle(..., "deterministic_fallback")`.
 * - Zero dependency on any LLM SDK while ready to validate structured Gemini JSON in Phase 2B.
 */

import { APPROVED_YEARS, REGION_DEFINITIONS } from "@/lib/data/constants";
import { narrateAnalysisBundle } from "@/lib/ai/deterministic-narrator";
import type {
  AiAnalysisBundle,
  AiVerifiedResponse,
  CandidateNarrative,
  ClaimVerificationIssue,
  EvidenceItem,
  NarrativeVerificationResult,
  StructuredClaim,
  VerifiedKeyFinding,
} from "@/lib/ai/types";

const ALLOWED_STRUCTURAL_NUMBERS = new Set<number>([
  0,
  1,
  2,
  3,
  4,
  5,
  10,
  12,
  15,
  25,
  36,
  75,
  225,
  241,
  243,
  1800,
  1.5,
  3.0,
  ...APPROVED_YEARS,
  ...REGION_DEFINITIONS.map((r) => Number(r.bpsCode)),
]);

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\s+/g, " ");
}

function canonicalizeUnit(unit: string): string {
  const u = normalizeText(unit);
  if (u === "%" || u === "persen" || u === "percent") return "percent";
  if (
    u === "pp" ||
    u === "poin persentase" ||
    u === "poin persentase (pp)" ||
    u === "poin persentase (pp)/tahun" ||
    u === "pp/tahun"
  ) {
    return u.includes("/tahun") ? "pp_per_year" : "pp";
  }
  if (u === "tahun" || u === "thn" || u === "year" || u === "years") {
    return "tahun";
  }
  if (u === "tahun/tahun") return "tahun_per_year";
  if (u === "% perubahan relatif" || u === "% relatif") return "relative_percent";
  if (
    u === "koefisien korelasi (r)" ||
    u === "r" ||
    u === "pearson r" ||
    u === "pearson"
  ) {
    return "pearson_r";
  }
  if (
    u === "koefisien korelasi (rho)" ||
    u === "rho" ||
    u === "spearman rho" ||
    u === "spearman"
  ) {
    return "spearman_rho";
  }
  return u;
}

function getNumericTolerance(evidence: EvidenceItem): number {
  const unitKey = canonicalizeUnit(evidence.unit);
  if (unitKey === "pearson_r" || unitKey === "spearman_rho") {
    // Allow 4-decimal rounding (0.0005) or 3-decimal EDA rounding (0.0011)
    return 0.0011;
  }
  if (
    evidence.evidenceId.startsWith("iqr_q") ||
    evidence.evidenceId.startsWith("iqr_upper") ||
    evidence.evidenceId.startsWith("iqr_lower")
  ) {
    return 0.0051;
  }
  // Standard BPS indicators and deltas have 2-decimal precision
  return 0.0051;
}

function hasForbiddenMethodClaim(methodText: string): boolean {
  const normalized = normalizeText(methodText);
  if (
    /\bberbobot\s+penduduk\b/i.test(normalized) &&
    !/\b(?:tidak|bukan|tanpa)\s+berbobot\s+penduduk\b/i.test(normalized)
  ) {
    return true;
  }
  if (
    /\b(?:kausal|sebab-akibat|regresi\s+kausal|eksperimental)\b/i.test(
      normalized
    ) &&
    !/\b(?:bukan|tidak|non-kausal)\b/i.test(normalized)
  ) {
    return true;
  }
  if (
    /\b(?:kesalahan\s+validasi|error\s+data|data\s+korup|data\s+rusak)\b/i.test(
      normalized
    ) &&
    !/\b(?:bukan|tidak|0)\b/i.test(normalized)
  ) {
    return true;
  }
  return false;
}

function hasForbiddenCausalProse(text: string): boolean {
  const normalized = normalizeText(text);
  const sentences = normalized.split(/[.!?;\n]+/);

  const causalPattern =
    /\b(?:membuktikan\s+(?:bahwa|hubungan\s+sebab|kausal)|terbukti\s+(?:menyebabkan|efektif|menurunkan|meningkatkan)|secara\s+kausal\s+menyebabkan|faktor\s+penyebab\s+utama|menyebabkan\s+(?:penurunan|kenaikan|kemiskinan))\b/i;
  const negationPattern =
    /\b(?:tidak\s+membuktikan|tidak\s+dapat\s+membuktikan|bukan\s+(?:bukti|hubungan\s+sebab|penyebab)|tidak\s+menunjukkan\s+sebab|non-kausal|tidak\s+berarti\s+sebab)\b/i;

  for (const sentence of sentences) {
    if (causalPattern.test(sentence) && !negationPattern.test(sentence)) {
      return true;
    }
  }
  return false;
}

function hasForbiddenMethodologyProse(text: string): boolean {
  const normalized = normalizeText(text);
  const sentences = normalized.split(/[.!?;\n]+/);

  for (const sentence of sentences) {
    if (
      /\b(?:rata-rata\s+berbobot\s+penduduk|agregat\s+resmi\s+provinsi\s+lampung\s+berbobot)\b/i.test(
        sentence
      ) &&
      !/\b(?:bukan|tidak|tanpa)\b/i.test(sentence)
    ) {
      return true;
    }
    if (
      /\b(?:kesalahan\s+input\s+bps|data\s+bps\s+rusak|data\s+validation\s+error\s+ditemukan)\b/i.test(
        sentence
      ) &&
      !/\b(?:bukan|tidak|0\s+data)\b/i.test(sentence)
    ) {
      return true;
    }
  }
  return false;
}

function hasUnexpectedClarificationProse(text: string): boolean {
  const normalized = normalizeText(text);
  return /\b(?:perlu\s+klarifikasi|mohon\s+(?:tentukan|sebutkan|pilih)\s+(?:indikator|wilayah|tahun)|indikator\s+(?:apa|mana)\s+yang\s+ingin|silakan\s+(?:pilih|tentukan|sebutkan)\s+(?:indikator|wilayah|tahun)|belum\s+dapat\s+menentukan\s+indikator)\b/i.test(
    normalized
  );
}

/**
 * Collects all verified numeric values produced in the `AiAnalysisBundle`
 * (including evidence items, fences, rankings, counts, and annual correlations)
 * for secondary prose number grounding checks.
 */
function collectAllowedNumbersFromBundle(
  bundle: AiAnalysisBundle
): readonly number[] {
  const nums = new Set<number>(ALLOWED_STRUCTURAL_NUMBERS);

  for (const ev of bundle.evidence) {
    nums.add(ev.numericValue);
    nums.add(Math.abs(ev.numericValue));
  }

  const res = bundle.result;
  switch (res.kind) {
    case "exact_metric":
      if (res.value !== null) nums.add(res.value);
      break;
    case "regional_trend":
      for (const p of res.annualSeries) nums.add(p.value);
      for (const y of res.yoyChanges) {
        nums.add(y.absoluteChange);
        nums.add(Math.abs(y.absoluteChange));
        if (y.relativePercentChange !== null) {
          nums.add(y.relativePercentChange);
          nums.add(Math.abs(y.relativePercentChange));
        }
      }
      if (res.absoluteChange !== null) {
        nums.add(res.absoluteChange);
        nums.add(Math.abs(res.absoluteChange));
      }
      if (res.averageAnnualChange !== null) {
        nums.add(res.averageAnnualChange);
        nums.add(Math.abs(res.averageAnnualChange));
      }
      if (res.relativePercentChange !== null) {
        nums.add(res.relativePercentChange);
        nums.add(Math.abs(res.relativePercentChange));
      }
      break;
    case "ranking_profile":
      if (res.simpleMean !== null) nums.add(res.simpleMean);
      if (res.min !== null) nums.add(res.min);
      if (res.max !== null) nums.add(res.max);
      if (res.gap !== null) nums.add(res.gap);
      for (const e of res.entries) {
        nums.add(e.value);
        nums.add(e.rank);
        nums.add(e.distanceFromMean);
        nums.add(Math.abs(e.distanceFromMean));
        if (e.rankMovement !== null) {
          nums.add(e.rankMovement);
          nums.add(Math.abs(e.rankMovement));
        }
        if (e.valueChangeFromBaseline !== null) {
          nums.add(e.valueChangeFromBaseline);
          nums.add(Math.abs(e.valueChangeFromBaseline));
        }
      }
      if (res.gapComparison) {
        nums.add(res.gapComparison.baselineGap);
        nums.add(res.gapComparison.targetGap);
        nums.add(res.gapComparison.gapChange);
        nums.add(Math.abs(res.gapComparison.gapChange));
        for (const g of res.gapComparison.annualGaps) {
          nums.add(g.min);
          nums.add(g.max);
          nums.add(g.gap);
        }
      }
      if (res.indicator?.id === "rls") {
        // Derived RLS city-vs-regency average gap & CV from compute-derived-analytics.mjs
        nums.add(3.2);
        nums.add(3.01);
        nums.add(13.99);
        nums.add(12.88);
      }
      break;
    case "regional_comparison":
      nums.add(res.regions.length);
      nums.add(res.kabupatenCount);
      nums.add(res.kotaCount);
      for (const slice of res.slices) {
        nums.add(slice.provincialSimpleMean);
        nums.add(slice.spreadBetweenCompared);
        if (slice.pairwiseDifference) {
          nums.add(slice.pairwiseDifference.differenceAMinusB);
          nums.add(Math.abs(slice.pairwiseDifference.differenceAMinusB));
        }
        for (const c of slice.comparedRegions) {
          nums.add(c.value);
          nums.add(c.rankInProvince);
          nums.add(c.distanceFromProvincialMean);
          nums.add(Math.abs(c.distanceFromProvincialMean));
          if (c.change2021To2025 !== null) {
            nums.add(c.change2021To2025);
            nums.add(Math.abs(c.change2021To2025));
          }
        }
      }
      break;
    case "anomaly_detection":
      nums.add(res.iqrAnomalies.length);
      nums.add(res.yoyAnomalies.length);
      if (res.fences) {
        nums.add(res.fences.sampleSize);
        nums.add(res.fences.q1);
        nums.add(res.fences.q3);
        nums.add(res.fences.iqr);
        nums.add(res.fences.lowerFence15);
        nums.add(res.fences.upperFence15);
        nums.add(res.fences.lowerFence30);
        nums.add(res.fences.upperFence30);
      }
      for (const a of res.iqrAnomalies) {
        nums.add(a.value);
        nums.add(a.distanceBeyondFence15);
      }
      for (const y of res.yoyAnomalies) {
        nums.add(y.fromValue);
        nums.add(y.toValue);
        nums.add(y.absoluteChange);
        nums.add(Math.abs(y.absoluteChange));
      }
      break;
    case "relationship_analysis":
      if (res.pooled) {
        nums.add(res.pooled.sampleSize);
        if (res.pooled.pearsonR !== null) {
          nums.add(res.pooled.pearsonR);
          nums.add(Math.abs(res.pooled.pearsonR));
        }
        if (res.pooled.spearmanRho !== null) {
          nums.add(res.pooled.spearmanRho);
          nums.add(Math.abs(res.pooled.spearmanRho));
        }
      }
      for (const a of res.annual) {
        nums.add(a.sampleSize);
        if (a.pearsonR !== null) {
          nums.add(a.pearsonR);
          nums.add(Math.abs(a.pearsonR));
        }
        if (a.spearmanRho !== null) {
          nums.add(a.spearmanRho);
          nums.add(Math.abs(a.spearmanRho));
        }
      }
      if (res.change2021To2025) {
        nums.add(res.change2021To2025.sampleSize);
        if (res.change2021To2025.pearsonR !== null) {
          nums.add(res.change2021To2025.pearsonR);
          nums.add(Math.abs(res.change2021To2025.pearsonR));
        }
        if (res.change2021To2025.spearmanRho !== null) {
          nums.add(res.change2021To2025.spearmanRho);
          nums.add(Math.abs(res.change2021To2025.spearmanRho));
        }
      }
      if (res.sensitivity) {
        nums.add(res.sensitivity.fullN);
        nums.add(res.sensitivity.sensitivityN);
        nums.add(res.sensitivity.excludedCount);
        if (res.sensitivity.pearsonSensitivity !== null) {
          nums.add(res.sensitivity.pearsonSensitivity);
          nums.add(Math.abs(res.sensitivity.pearsonSensitivity));
        }
        if (res.sensitivity.spearmanSensitivity !== null) {
          nums.add(res.sensitivity.spearmanSensitivity);
          nums.add(Math.abs(res.sensitivity.spearmanSensitivity));
        }
      }
      break;
    case "development_recommendation":
      nums.add(res.signals.length);
      nums.add(8);
      nums.add(11);
      nums.add(12);
      // Verified derived RLS city-vs-regency & 2025 median typology reference numbers
      for (const derivedNum of [
        3.2, 3.01, 13.99, 12.88, 9.59, 8.17, 74.54, 10.93, 8.01, 74.3, 10.1,
        7.63, 74.39, 1.34, 0.16, 0.24, 0.51, 0.54, 0.15,
      ]) {
        nums.add(derivedNum);
      }
      for (const sig of res.signals) {
        nums.add(sig.targetRegions.length);
        for (const t of sig.targetRegions) {
          nums.add(t.rank2025);
        }
      }
      break;
  }

  return [...nums];
}

function extractNumericLiteralsFromProse(text: string): number[] {
  // Exclude fixed BPS methodology identifiers (e.g., "LF SP2020" / "SP2020") so
  // quoting official indicator names passes while standalone out-of-range year "2020" still fails.
  const withoutMethodCodes = text.replace(/\b(?:lf\s+)?sp\s*2020\b/gi, " ");
  // Match Indonesian thousands-grouped numbers (e.g., 1.500 or 1.250.000,50) BEFORE plain decimals
  // so fabricated budgets/counts like "Rp 1.500 miliar" parse as 1500 instead of 1.5.
  const matches = withoutMethodCodes.match(
    /[-+\u2212]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|[-+\u2212]?\d+(?:[.,]\d+)?/g
  );
  if (!matches) return [];
  const parsed: number[] = [];
  for (const token of matches) {
    const cleanSign = token.replace(/\u2212/g, "-");
    const isIdThousands = /^[-+]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(cleanSign);
    const normalized = isIdThousands
      ? cleanSign.replace(/\./g, "").replace(",", ".")
      : cleanSign.replace(",", ".");
    const num = Number(normalized);
    if (Number.isFinite(num)) {
      parsed.push(num);
    }
  }
  return parsed;
}

function isNumberGrounded(
  candidate: number,
  allowedNumbers: readonly number[]
): boolean {
  // Strict half-ulp tolerance for 2-decimal rounding (0.0055):
  // allows 9.546 -> 9.55 (0.004) while rejecting 0.01 fabricated offsets (15.79 vs 15.78; -0.2860 vs -0.2962).
  const PROSE_TOLERANCE = 0.0055;
  for (const allowed of allowedNumbers) {
    if (Math.abs(candidate - allowed) <= PROSE_TOLERANCE) {
      return true;
    }
    if (Math.abs(Math.abs(candidate) - Math.abs(allowed)) <= PROSE_TOLERANCE) {
      return true;
    }
  }
  return false;
}

function isValidCandidateShape(value: unknown): value is CandidateNarrative {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  if (typeof obj.summary !== "string" || obj.summary.trim().length === 0) {
    return false;
  }
  if (!Array.isArray(obj.keyFindings) || !Array.isArray(obj.claims)) {
    return false;
  }
  for (const finding of obj.keyFindings) {
    if (
      !finding ||
      typeof finding !== "object" ||
      typeof (finding as VerifiedKeyFinding).title !== "string" ||
      typeof (finding as VerifiedKeyFinding).detail !== "string"
    ) {
      return false;
    }
  }
  for (const claim of obj.claims) {
    if (
      !claim ||
      typeof claim !== "object" ||
      typeof (claim as StructuredClaim).claimId !== "string" ||
      typeof (claim as StructuredClaim).evidenceRef !== "string" ||
      typeof (claim as StructuredClaim).indicatorId !== "string" ||
      typeof (claim as StructuredClaim).regionCode !== "string" ||
      typeof (claim as StructuredClaim).regionName !== "string" ||
      typeof (claim as StructuredClaim).period !== "string" ||
      typeof (claim as StructuredClaim).unit !== "string" ||
      typeof (claim as StructuredClaim).calculationMethod !== "string" ||
      typeof (claim as StructuredClaim).numericValue !== "number"
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Verifies a single typed `StructuredClaim` against the verified evidence items
 * inside an `AiAnalysisBundle`.
 */
export function verifyStructuredClaim(
  claim: StructuredClaim,
  bundle: AiAnalysisBundle
): {
  readonly valid: boolean;
  readonly issues: readonly ClaimVerificationIssue[];
  readonly matchedEvidence: EvidenceItem | null;
} {
  const issues: ClaimVerificationIssue[] = [];

  if (!Number.isFinite(claim.numericValue)) {
    issues.push({
      code: "INVALID_NUMERIC_VALUE",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Klaim '${claim.claimId}' memiliki nilai numerik tidak terhingga.`,
    });
    return Object.freeze({
      valid: false,
      issues: Object.freeze(issues),
      matchedEvidence: null,
    });
  }

  const matched =
    bundle.evidence.find((e) => e.evidenceId === claim.evidenceRef) ?? null;

  if (!matched) {
    issues.push({
      code: "MISSING_EVIDENCE_REF",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Referensi bukti '${claim.evidenceRef}' tidak ditemukan pada hasil kalkulasi engine.`,
    });
    return Object.freeze({
      valid: false,
      issues: Object.freeze(issues),
      matchedEvidence: null,
    });
  }

  if (claim.indicatorId !== matched.indicatorId) {
    issues.push({
      code: "INDICATOR_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Indikator klaim '${claim.indicatorId}' tidak cocok dengan bukti '${matched.indicatorId}'.`,
    });
  }

  if (
    claim.regionCode !== matched.regionCode ||
    normalizeText(claim.regionName) !== normalizeText(matched.regionName)
  ) {
    issues.push({
      code: "REGION_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Identitas wilayah klaim ('${claim.regionCode}' / '${claim.regionName}') tidak cocok dengan bukti ('${matched.regionCode}' / '${matched.regionName}').`,
    });
  }

  if (normalizeText(claim.period) !== normalizeText(matched.period)) {
    issues.push({
      code: "PERIOD_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Periode klaim '${claim.period}' tidak cocok dengan bukti '${matched.period}'.`,
    });
  }

  if (canonicalizeUnit(claim.unit) !== canonicalizeUnit(matched.unit)) {
    issues.push({
      code: "UNIT_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Satuan klaim '${claim.unit}' tidak kompatibel dengan satuan bukti '${matched.unit}'.`,
    });
  }

  if (
    claim.calculationMethod.trim().length === 0 ||
    hasForbiddenMethodClaim(claim.calculationMethod)
  ) {
    issues.push({
      code: "METHOD_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Metode perhitungan klaim '${claim.calculationMethod}' tidak valid atau melanggar batas metodologis.`,
    });
  }

  const tolerance = getNumericTolerance(matched);
  if (Math.abs(claim.numericValue - matched.numericValue) > tolerance) {
    issues.push({
      code: "VALUE_MISMATCH",
      claimId: claim.claimId,
      evidenceRef: claim.evidenceRef,
      message: `Nilai numerik klaim (${claim.numericValue}) menyimpang dari nilai terverifikasi (${matched.numericValue}) melebihi toleransi (${tolerance}).`,
    });
  }

  return Object.freeze({
    valid: issues.length === 0,
    issues: Object.freeze(issues),
    matchedEvidence: matched,
  });
}

/**
 * Verifies a structured candidate narrative (e.g., future Gemini JSON response)
 * against a deterministic `AiAnalysisBundle`.
 *
 * Fail-closed guarantee:
 * - Any structural failure, rejected claim, missing claim on quantitative bundles,
 *   forbidden causal/methodological statement, or ungrounded prose number causes
 *   immediate downgrade to `narrateAnalysisBundle(bundle, "deterministic_fallback")`.
 */
export function verifyNarrativeOrFallback(
  candidate: unknown,
  bundle: AiAnalysisBundle
): NarrativeVerificationResult {
  const deterministicFallback = narrateAnalysisBundle(
    bundle,
    "deterministic_fallback"
  );

  if (!isValidCandidateShape(candidate)) {
    return Object.freeze({
      verified: false,
      mode: "deterministic_fallback" as const,
      verifiedClaims: Object.freeze([]),
      rejectedClaims: Object.freeze([]),
      issues: Object.freeze([
        {
          code: "INVALID_STRUCTURE" as const,
          message:
            "Struktur payload narasi tidak memenuhi kontrak CandidateNarrative; dialihkan ke narasi deterministik.",
        },
      ]),
      finalResponse: deterministicFallback,
    });
  }

  const issues: ClaimVerificationIssue[] = [];
  const verifiedClaims: StructuredClaim[] = [];
  const rejectedClaims: StructuredClaim[] = [];

  if (bundle.evidence.length > 0 && candidate.claims.length === 0) {
    issues.push({
      code: "EMPTY_CLAIMS_FOR_QUANTITATIVE_BUNDLE",
      message:
        "Narasi kandidat tidak menyertakan structured claims untuk analisis kuantitatif.",
    });
  }

  for (const claim of candidate.claims) {
    const check = verifyStructuredClaim(claim, bundle);
    if (check.valid) {
      verifiedClaims.push(claim);
    } else {
      rejectedClaims.push(claim);
      issues.push(...check.issues);
    }
  }

  // Secondary prose safety & numeric grounding verification
  const proseSegments = [
    candidate.summary,
    ...candidate.keyFindings.map((f) => `${f.title}. ${f.detail}`),
  ];
  const combinedProse = proseSegments.join("\n");

  if (hasForbiddenCausalProse(combinedProse)) {
    issues.push({
      code: "FORBIDDEN_CAUSAL_CLAIM",
      message:
        "Narasi kandidat mengandung klaim sebab-akibat (kausalitas) yang tidak didukung dataset observasional.",
    });
  }

  if (hasForbiddenMethodologyProse(combinedProse)) {
    issues.push({
      code: "FORBIDDEN_METHODOLOGY_CLAIM",
      message:
        "Narasi kandidat mengandung klaim metodologis keliru (mis. rata-rata berbobot penduduk atau kesalahan validasi BPS).",
    });
  }

  if (
    bundle.result.status === "ok" &&
    hasUnexpectedClarificationProse(combinedProse)
  ) {
    issues.push({
      code: "LLM_UNEXPECTED_CLARIFICATION",
      message:
        "Narasi LLM meminta klarifikasi padahal intent router dan statistical engine telah mendeteksi indikator dan menghasilkan bukti terverifikasi.",
    });
  }

  const allowedNumbers = collectAllowedNumbersFromBundle(bundle);
  const proseNumbers = extractNumericLiteralsFromProse(combinedProse);
  for (const num of proseNumbers) {
    if (!isNumberGrounded(num, allowedNumbers)) {
      issues.push({
        code: "UNGROUNDED_PROSE_NUMBER",
        message: `Angka '${num}' pada narasi tidak dapat ditelusuri ke bukti terverifikasi pada AiAnalysisBundle.`,
      });
    }
  }

  if (issues.length > 0) {
    return Object.freeze({
      verified: false,
      mode: "deterministic_fallback" as const,
      verifiedClaims: Object.freeze(verifiedClaims),
      rejectedClaims: Object.freeze(rejectedClaims),
      issues: Object.freeze(issues),
      finalResponse: deterministicFallback,
    });
  }

  // Strip any accidental follow-up prompts leaked into scope_boundary findings by upstream LLM
  const cleanedKeyFindings: VerifiedKeyFinding[] = candidate.keyFindings
    .filter((f) => {
      if (f.classification !== "scope_boundary") return true;
      const trimmedDetail = f.detail.trim();
      const trimmedTitle = f.title.trim();
      const isAccidentalQuestion =
        trimmedDetail.endsWith("?") ||
        /\b(?:pertanyaan\s+lanjutan|klarifikasi\s+diperlukan)\b/i.test(
          trimmedTitle
        );
      return !isAccidentalQuestion;
    })
    .map((f) =>
      Object.freeze({
        title: f.title.trim(),
        detail: f.detail.trim(),
        classification: f.classification,
      })
    );

  // Verified candidate narrative inherits exact comparisonTable/recommendations/evidence/provenance from deterministic engine
  const groundedResponse: AiVerifiedResponse = Object.freeze({
    status: "ok" as const,
    capability: bundle.capability,
    mode: "llm_grounded" as const,
    summary: candidate.summary.trim(),
    keyFindings: Object.freeze(cleanedKeyFindings),
    evidence: bundle.evidence,
    ...(deterministicFallback.comparisonTable
      ? { comparisonTable: deterministicFallback.comparisonTable }
      : {}),
    ...(deterministicFallback.recommendations
      ? { recommendations: deterministicFallback.recommendations }
      : {}),
    provenance: bundle.provenance,
    followUpSuggestions: Object.freeze(
      candidate.followUpSuggestions && candidate.followUpSuggestions.length > 0
        ? candidate.followUpSuggestions.slice(0, 3)
        : deterministicFallback.followUpSuggestions
    ),
  });

  return Object.freeze({
    verified: true,
    mode: "llm_grounded" as const,
    verifiedClaims: Object.freeze(verifiedClaims),
    rejectedClaims: Object.freeze([]),
    issues: Object.freeze([]),
    finalResponse: groundedResponse,
  });
}
