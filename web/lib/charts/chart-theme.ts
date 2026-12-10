/**
 * Swiss Editorial Data Design visual theme & Indonesian formatting helpers
 * for Apache ECharts visualizations.
 * Preserves WCAG 2.2 AA contrast, distinct colorblind-safe symbols, and exact
 * unit-tested tokens while aligning with the Deep Navy & Editorial Blue palette.
 */

import type { TooltipComponentOption } from "echarts/components";
import type { IndicatorId } from "@/types/data.types";

export const CHART_COLORS = {
  navy: "#0B2D5B",
  navyMuted: "#114386",
  poverty: "#1976D2",
  povertyDark: "#1158A6",
  povertySoft: "rgba(25, 118, 210, 0.14)",
  education: "#10B981",
  educationDark: "#047857",
  educationSoft: "rgba(16, 185, 129, 0.14)",
  health: "#F59E0B",
  healthBorder: "#683D05",
  healthText: "#8A5A0A",
  healthSoft: "rgba(255, 193, 7, 0.18)",
  vizDark: "#0B2D5B",
  vizMedium: "#1976D2",
  vizLight: "#64A8EC",
  vizPale: "#E6F1FF",
  vizNeutral: "#AAB7C4",
  textPrimary: "#142744",
  textSecondary: "#4C6078",
  gridLine: "#E2E8F0",
  axisLine: "#CBD5E1",
  surface: "#FFFFFF",
  canvas: "#F7F9FC",
  sigerGold: "#D69A37",
  highlightCoral: "#EF4444",
} as const;

export interface IndicatorChartPalette {
  readonly primary: string;
  readonly dark: string;
  readonly soft: string;
  readonly border: string;
  readonly symbol: "circle" | "rect" | "triangle";
}

export const INDICATOR_CHART_PALETTE: Readonly<
  Record<IndicatorId, IndicatorChartPalette>
> = Object.freeze({
  kemiskinan: {
    primary: CHART_COLORS.poverty,
    dark: CHART_COLORS.povertyDark,
    soft: CHART_COLORS.povertySoft,
    border: CHART_COLORS.povertyDark,
    symbol: "circle",
  },
  rls: {
    primary: CHART_COLORS.education,
    dark: CHART_COLORS.educationDark,
    soft: CHART_COLORS.educationSoft,
    border: CHART_COLORS.educationDark,
    symbol: "rect",
  },
  uhh: {
    primary: CHART_COLORS.health,
    dark: CHART_COLORS.healthText,
    soft: CHART_COLORS.healthSoft,
    border: CHART_COLORS.healthBorder,
    symbol: "triangle",
  },
});

export const INDICATOR_SPARK_COLORS: Readonly<Record<IndicatorId, string>> =
  Object.freeze({
    kemiskinan: CHART_COLORS.poverty,
    rls: CHART_COLORS.education,
    uhh: CHART_COLORS.health,
  });

export const CHART_FONT_FAMILY =
  'var(--font-plus-jakarta-sans), "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';

const TYPOGRAPHIC_MINUS = "\u2212";

export function formatChartNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Tidak tersedia";
  }
  const absFormatted = Math.abs(value).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return value < 0 ? `${TYPOGRAPHIC_MINUS}${absFormatted}` : absFormatted;
}

export function formatChartValueWithUnit(
  value: number | null | undefined,
  unit: "%" | "Tahun" | "pp",
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Tidak tersedia";
  }
  const numText = formatChartNumber(value, decimals);
  return unit === "%" ? `${numText}%` : `${numText} ${unit}`;
}

export function formatChartSignedChange(
  value: number | null | undefined,
  unit: "pp" | "Tahun",
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Tidak tersedia";
  }
  const absFormatted = Math.abs(value).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = value > 0 ? "+" : value < 0 ? TYPOGRAPHIC_MINUS : "";
  return `${sign}${absFormatted} ${unit}`;
}

export function escapeTooltipHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const SHARED_TOOLTIP_STYLE: TooltipComponentOption = {
  backgroundColor: CHART_COLORS.surface,
  borderColor: "#B8C7DC",
  borderWidth: 1,
  padding: [11, 14],
  textStyle: {
    color: CHART_COLORS.textPrimary,
    fontFamily: CHART_FONT_FAMILY,
    fontSize: 12,
  },
  extraCssText:
    "box-shadow: 0 12px 28px rgba(11, 45, 91, 0.14); border-top: 3px solid #0B2D5B; border-radius: 12px; max-width: 280px; white-space: normal;",
};
