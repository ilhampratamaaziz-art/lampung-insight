/**
 * Presentation-only formatting utilities for Lampung Insight (Wave 4C).
 * Keeps raw numeric data strictly separated from Indonesian (id-ID) display formatting.
 * Uses typographic minus sign (−, U+2212) for negative numbers and explicit
 * "Tidak tersedia" label for null/missing values (never converts null to 0).
 */

import type { IndicatorId } from "@/types/data.types";
import { INDICATOR_DEFINITIONS } from "@/lib/data/constants";

const TYPOGRAPHIC_MINUS = "\u2212";

export function formatIdNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Tidak tersedia";
  }
  const isNegative = value < 0;
  const formatted = Math.abs(value).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return isNegative ? `${TYPOGRAPHIC_MINUS}${formatted}` : formatted;
}

/**
 * Formats the numeric portion of an indicator observation using Indonesian
 * formatting (comma decimal, dot thousands separator, typographic minus)
 * while preserving exact raw string decimal precision when available.
 */
export function formatIndicatorNumeric(
  value: number | null | undefined,
  indicatorId: IndicatorId,
  rawPrecision?: string | null
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Tidak tersedia";
  }
  const def = INDICATOR_DEFINITIONS[indicatorId];
  if (rawPrecision && /^-?\d+(\.\d+)?$/.test(rawPrecision.trim())) {
    const trimmed = rawPrecision.trim();
    const isNegative = trimmed.startsWith("-");
    const unsigned = isNegative ? trimmed.slice(1) : trimmed;
    const [intPart = "0", decPart] = unsigned.split(".");
    const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    const formatted =
      decPart !== undefined ? `${groupedInt},${decPart}` : groupedInt;
    return isNegative ? `${TYPOGRAPHIC_MINUS}${formatted}` : formatted;
  }
  return formatIdNumber(value, def.decimalPrecision);
}

/**
 * Formats an indicator observation using either its exact preserved raw string
 * precision (e.g., "10.10" -> "10,10%") or finite numeric value.
 */
export function formatIndicatorValue(
  value: number | null | undefined,
  indicatorId: IndicatorId,
  rawPrecision?: string | null
): string {
  const numberText = formatIndicatorNumeric(value, indicatorId, rawPrecision);
  if (numberText === "Tidak tersedia") {
    return numberText;
  }
  const def = INDICATOR_DEFINITIONS[indicatorId];
  return def.displayUnit === "%"
    ? `${numberText}%`
    : `${numberText} ${def.displayUnit}`;
}

/**
 * Formats an absolute change value with explicit sign (+ or typographic −)
 * and indicator-specific change unit ("poin persentase (pp)" or "Tahun").
 */
export function formatIndicatorChange(
  change: number | null | undefined,
  indicatorId: IndicatorId,
  decimals = 2
): string {
  if (change === null || change === undefined || !Number.isFinite(change)) {
    return "Tidak tersedia";
  }
  const def = INDICATOR_DEFINITIONS[indicatorId];
  const absFormatted = Math.abs(change).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = change > 0 ? "+" : change < 0 ? TYPOGRAPHIC_MINUS : "";
  const shortUnit = def.id === "kemiskinan" ? "pp" : "Tahun";
  return `${sign}${absFormatted} ${shortUnit}`;
}

export function formatYear(year: number | null | undefined): string {
  if (year === null || year === undefined || !Number.isInteger(year)) {
    return "Tidak tersedia";
  }
  return String(year);
}

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

/**
 * Formats an ISO calendar date (`YYYY-MM-DD`) into localized Indonesian date text
 * (e.g., `"2026-11-25"` -> `"25 November 2026"`) without timezone-shift ambiguity.
 */
export function formatIsoDateId(isoDate: string | null | undefined): string {
  if (!isoDate || !isoDate.trim()) {
    return "Tidak tersedia";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return isoDate.trim();
  }
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = INDONESIAN_MONTHS[monthIdx];
  if (!monthName || day < 1 || day > 31) {
    return isoDate.trim();
  }
  return `${day} ${monthName} ${year}`;
}
