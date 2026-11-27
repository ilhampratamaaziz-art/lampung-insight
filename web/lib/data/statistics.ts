/**
 * Deterministic descriptive statistical helpers for Lampung Insight (Wave 4C).
 *
 * Scope strictly limited to generic descriptive operations:
 * - Mean (simple arithmetic mean; NOT population-weighted provincial aggregate)
 * - Minimum, Maximum, Range (max - min)
 * - Latest available observation
 * - Explicit year-over-year / two-year absolute comparison when both years exist
 *
 * Strictly excludes inferential statistics, p-values, regression, causal modeling,
 * and recalculation of approved Wave 2E analytical outputs.
 */

import type {
  DatasetRecord,
  DescriptiveStatsSummary,
  RegionName,
  SingleObservationResult,
  YearComparisonResult,
} from "@/types/data.types";
import { INDICATOR_DEFINITIONS } from "@/lib/data/constants";
import {
  getObservation,
  getObservationsByRegionAndIndicator,
} from "@/lib/data/queries";
import { resolveIndicatorId } from "@/lib/data/indicators";

function extractFiniteNumbers(
  values: readonly (number | null | undefined)[]
): number[] {
  const valid: number[] = [];
  for (const v of values) {
    if (typeof v === "number" && Number.isFinite(v)) {
      valid.push(v);
    }
  }
  return valid;
}

/**
 * Simple arithmetic mean of finite numeric values.
 * Returns null for empty input or all-missing input (never substitutes 0).
 */
export function calculateMean(
  values: readonly (number | null | undefined)[]
): number | null {
  const valid = extractFiniteNumbers(values);
  if (valid.length === 0) return null;
  let sum = 0;
  for (const v of valid) {
    sum += v;
  }
  return sum / valid.length;
}

/**
 * Minimum finite numeric value. Returns null if no valid numeric value exists.
 */
export function calculateMin(
  values: readonly (number | null | undefined)[]
): number | null {
  const valid = extractFiniteNumbers(values);
  if (valid.length === 0) return null;
  let minVal = valid[0]!;
  for (let i = 1; i < valid.length; i += 1) {
    const current = valid[i]!;
    if (current < minVal) minVal = current;
  }
  return minVal;
}

/**
 * Maximum finite numeric value. Returns null if no valid numeric value exists.
 */
export function calculateMax(
  values: readonly (number | null | undefined)[]
): number | null {
  const valid = extractFiniteNumbers(values);
  if (valid.length === 0) return null;
  let maxVal = valid[0]!;
  for (let i = 1; i < valid.length; i += 1) {
    const current = valid[i]!;
    if (current > maxVal) maxVal = current;
  }
  return maxVal;
}

/**
 * Descriptive range (max - min) of finite numeric values.
 * Uses integer-scaled subtraction at 6 decimals to avoid binary float artifacts
 * (e.g., 15.78 - 5.92 = 9.86) while preserving source precision.
 */
export function calculateRange(
  values: readonly (number | null | undefined)[]
): number | null {
  const minVal = calculateMin(values);
  const maxVal = calculateMax(values);
  if (minVal === null || maxVal === null) return null;
  return Number((maxVal - minVal).toFixed(6));
}

/**
 * Computes deterministic descriptive summary over a slice of DatasetRecord items.
 * Never mutates input array and never converts missing values to 0.
 */
export function summarizeObservations(
  records: readonly DatasetRecord[]
): DescriptiveStatsSummary {
  const validRecords = records.filter(
    (r): r is DatasetRecord & { readonly nilai: number } =>
      r.nilai !== null && Number.isFinite(r.nilai)
  );
  const numericValues = validRecords.map((r) => r.nilai);
  const mean = calculateMean(numericValues);
  const min = calculateMin(numericValues);
  const max = calculateMax(numericValues);
  const range = calculateRange(numericValues);

  const minRegions: RegionName[] =
    min === null
      ? []
      : validRecords
          .filter((r) => r.nilai === min)
          .map((r) => r.kabupaten_kota);
  const maxRegions: RegionName[] =
    max === null
      ? []
      : validRecords
          .filter((r) => r.nilai === max)
          .map((r) => r.kabupaten_kota);

  return Object.freeze({
    count: records.length,
    validCount: validRecords.length,
    missingCount: records.length - validRecords.length,
    mean,
    min,
    max,
    range,
    minRegions: Object.freeze(minRegions),
    maxRegions: Object.freeze(maxRegions),
  });
}

/**
 * Returns the latest available observation (highest year with a non-null finite value)
 * for a given region and indicator.
 */
export function getLatestObservation(
  regionName: string,
  indicator: string
): SingleObservationResult {
  const series = getObservationsByRegionAndIndicator(regionName, indicator);
  if (series.status !== "ok") {
    return Object.freeze({
      status: series.status,
      record: null,
      message: series.message,
    });
  }
  const validDesc = [...series.data]
    .filter((r) => r.nilai !== null && Number.isFinite(r.nilai))
    .sort((a, b) => b.tahun - a.tahun);

  const latest = validDesc[0];
  if (!latest) {
    return Object.freeze({
      status: "missing_value",
      record: null,
      message: `Tidak ada nilai observasi terhingga untuk ${regionName} (${indicator}).`,
    });
  }

  return Object.freeze({
    status: "ok",
    record: latest,
  });
}

/**
 * Computes exact absolute change (toValue - fromValue) between two specific years
 * ONLY when both observations exist and have finite numeric values.
 */
export function compareYears(
  regionName: string,
  indicator: string,
  fromYear: number,
  toYear: number
): YearComparisonResult {
  const resolved = resolveIndicatorId(indicator);
  if (!resolved) {
    return Object.freeze({
      status: "unavailable",
      region: regionName,
      indicatorId: "kemiskinan",
      fromYear,
      toYear,
      fromValue: null,
      toValue: null,
      absoluteChange: null,
      changeUnit: "poin persentase (pp)",
      message: `Indikator tidak didukung: '${indicator}'.`,
    });
  }

  const def = INDICATOR_DEFINITIONS[resolved];
  const fromObs = getObservation(regionName, resolved, fromYear);
  const toObs = getObservation(regionName, resolved, toYear);

  if (
    fromObs.status !== "ok" ||
    toObs.status !== "ok" ||
    fromObs.record?.nilai === null ||
    fromObs.record?.nilai === undefined ||
    toObs.record?.nilai === null ||
    toObs.record?.nilai === undefined
  ) {
    return Object.freeze({
      status: "unavailable",
      region: regionName,
      indicatorId: resolved,
      fromYear,
      toYear,
      fromValue: fromObs.record?.nilai ?? null,
      toValue: toObs.record?.nilai ?? null,
      absoluteChange: null,
      changeUnit: def.changeUnit,
      message: `Perbandingan tahun ${fromYear} ke ${toYear} tidak tersedia karena salah satu atau kedua observasi tidak ada.`,
    });
  }

  const diff = Number((toObs.record.nilai - fromObs.record.nilai).toFixed(6));

  return Object.freeze({
    status: "ok",
    region: toObs.record.kabupaten_kota,
    indicatorId: resolved,
    fromYear,
    toYear,
    fromValue: fromObs.record.nilai,
    toValue: toObs.record.nilai,
    absoluteChange: diff,
    changeUnit: def.changeUnit,
  });
}

/**
 * Convenience helper for previous-year comparison (year - 1 -> year).
 * Returns status "unavailable" for 2021 because 2020 is outside the approved 2021–2025 dataset.
 */
export function compareWithPreviousYear(
  regionName: string,
  indicator: string,
  targetYear: number
): YearComparisonResult {
  return compareYears(regionName, indicator, targetYear - 1, targetYear);
}

/**
 * Computes deterministic fractional average ranks (1-based) for finite numeric entries.
 * - Ignores empty input and non-finite (`null`, `undefined`, `NaN`, `±Infinity`) entries safely.
 * - Handles ties via standard fractional average rank: `(startIdx + endIdx) / 2 + 1`.
 * - Produces identical 1..N ranks when all valid values are distinct.
 */
export function calculateAverageRanks<K extends string>(
  entries: readonly {
    readonly key: K;
    readonly value: number | null | undefined;
  }[],
  direction: "lower" | "higher"
): ReadonlyMap<K, number> {
  const valid: { readonly key: K; readonly value: number }[] = [];
  for (const entry of entries) {
    if (typeof entry.value === "number" && Number.isFinite(entry.value)) {
      valid.push({ key: entry.key, value: entry.value });
    }
  }

  const rankMap = new Map<K, number>();
  if (valid.length === 0) return rankMap;

  const sorted = [...valid].sort((a, b) =>
    direction === "lower"
      ? a.value - b.value || a.key.localeCompare(b.key, "id-ID")
      : b.value - a.value || a.key.localeCompare(b.key, "id-ID")
  );

  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1]!.value === sorted[i]!.value) {
      j += 1;
    }
    const avgRank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k += 1) {
      rankMap.set(sorted[k]!.key, avgRank);
    }
    i = j + 1;
  }

  return rankMap;
}
