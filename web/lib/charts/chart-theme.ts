/**
 * Swiss Editorial Data Design visual theme & Indonesian formatting helpers
 * for Apache ECharts visualizations.
 * Preserves WCAG 2.2 AA contrast, distinct colorblind-safe symbols, and exact
 * unit-tested tokens while aligning with the Deep Navy & Editorial Blue palette.
 */

import type { TooltipComponentOption } from "echarts/components";
import type { IndicatorId } from "@/types/data.types";

export const CHART_COLORS = {
  navy: "#102B4E",
  navyMuted: "#174A78",
  poverty: "#286A9B",
  povertyDark: "#174A78",
  povertySoft: "rgba(52, 126, 174, 0.14)",
  education: "#27856A",
  educationDark: "#1A6650",
  educationSoft: "rgba(39, 133, 106, 0.14)",
  health: "#D69A37",
  healthBorder: "#683D05",
  healthText: "#8A5A0A",
  healthSoft: "rgba(214, 154, 55, 0.18)",
  vizDark: "#174A78",
  vizMedium: "#347EAE",
  vizLight: "#76A9CE",
  vizPale: "#BBD5E8",
  vizNeutral: "#AAB7C4",
  textPrimary: "#172B42",
  textSecondary: "#53667A",
  gridLine: "#E3EAF1",
  axisLine: "#BBD5E8",
  surface: "#FFFFFF",
  canvas: "#F5F8FC",
  highlightCoral: "#C75B5B",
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

export const CHART_FONT_FAMILY =
  'var(--font-inter), "Inter", "Segoe UI", Arial, sans-serif';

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
  borderColor: "#DCE5EE",
  borderWidth: 1,
  padding: [11, 14],
  textStyle: {
    color: CHART_COLORS.textPrimary,
    fontFamily: CHART_FONT_FAMILY,
    fontSize: 12,
  },
  extraCssText:
    "box-shadow: 0 8px 24px rgba(16, 43, 78, 0.12); border-radius: 12px; max-width: 280px; white-space: normal;",
};
