"use client";

import { useMemo } from "react";
import type { CorrelationScatterChartData } from "@/lib/charts/chart-data";
import {
  CHART_COLORS,
  CHART_FONT_FAMILY,
  INDICATOR_CHART_PALETTE,
  SHARED_TOOLTIP_STYLE,
  escapeTooltipHtml,
  formatChartNumber,
  formatChartValueWithUnit,
} from "@/lib/charts/chart-theme";
import type { LampungChartOption } from "@/lib/charts/echarts-core";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartEmptyState } from "@/components/charts/ChartStates";
import { EChartsRenderer } from "@/components/charts/EChartsRenderer";
import type { IndicatorAccent } from "@/types/ui.types";

export interface CorrelationScatterChartProps {
  readonly data: CorrelationScatterChartData;
  readonly accent?: IndicatorAccent;
}

/**
 * Interactive 75-point pooled region-year correlation scatter plot (Wave 4E).
 * - Strictly NO regression line (prevents misleading causal inference).
 * - Visually distinguishes the 10 verified IQR-flagged urban RLS observations by
 *   diamond symbol on Poverty–RLS while keeping all 75 points intact in the main dataset.
 */
export function CorrelationScatterChart({
  data,
  accent = "navy",
}: CorrelationScatterChartProps) {
  const palette = INDICATOR_CHART_PALETTE[data.xIndicatorId];

  const option = useMemo<LampungChartOption>(() => {
    if (data.points.length === 0) return {};

    const regularPoints = data.points.filter((p) => !p.isIqrFlagged);
    const iqrPoints = data.points.filter((p) => p.isIqrFlagged);

    const xVals = data.points.map((p) => p.x);
    const yVals = data.points.map((p) => p.y);
    const xMin = Math.floor(Math.min(...xVals) - 0.5);
    const xMax = Math.ceil(Math.max(...xVals) + 0.5);
    const yMin =
      data.yIndicatorId === "uhh"
        ? 73.2
        : Math.floor(Math.min(...yVals) - 0.5);
    const yMax =
      data.yIndicatorId === "uhh" ? 76.1 : Math.ceil(Math.max(...yVals) + 0.5);

    const series: LampungChartOption["series"] = [
      {
        name:
          iqrPoints.length > 0
            ? `Observasi Wilayah-Tahun (${regularPoints.length} titik)`
            : `Observasi Wilayah-Tahun (n = ${data.observationCount})`,
        type: "scatter",
        symbol: "circle",
        symbolSize: 10,
        itemStyle: {
          color: palette.primary,
          borderColor: CHART_COLORS.surface,
          borderWidth: 1.5,
          opacity: 0.88,
        },
        data: regularPoints.map((pt) => ({
          value: [pt.x, pt.y],
          meta: pt,
        })),
      },
    ];

    if (iqrPoints.length > 0) {
      series.push({
        name: `Bertanda IQR RLS — Bandar Lampung & Metro (${iqrPoints.length} titik)`,
        type: "scatter",
        symbol: "diamond",
        symbolSize: 12,
        itemStyle: {
          color: CHART_COLORS.health,
          borderColor: CHART_COLORS.healthBorder,
          borderWidth: 1.5,
          opacity: 0.96,
          shadowBlur: 6,
          shadowColor: "rgba(214, 154, 55, 0.28)",
        },
        data: iqrPoints.map((pt) => ({
          value: [pt.x, pt.y],
          meta: pt,
        })),
      });
    }

    return {
      grid: {
        top: iqrPoints.length > 0 ? 54 : 44,
        right: 22,
        bottom: 52,
        left: 64,
      },
      legend: {
        top: 6,
        left: 0,
        type: "scroll",
        textStyle: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "item",
        formatter: (param: unknown) => {
          const item = param as {
            data?: { meta?: CorrelationScatterChartData["points"][number] };
          };
          const pt = item?.data?.meta;
          if (!pt) return "";
          const lines = [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">${escapeTooltipHtml(pt.region)} (${pt.year})</div>`,
            `<div>${escapeTooltipHtml(data.xLabel)}: <strong>${formatChartValueWithUnit(pt.x, data.xUnit, 2)}</strong></div>`,
            `<div>${escapeTooltipHtml(data.yLabel)}: <strong>${formatChartValueWithUnit(pt.y, data.yUnit, 2)}</strong></div>`,
          ];
          if (pt.iqrNote) {
            lines.push(
              `<div style="margin-top:4px;padding-top:4px;border-top:1px solid ${CHART_COLORS.gridLine};color:${CHART_COLORS.healthText};font-size:11px;">${escapeTooltipHtml(pt.iqrNote)}</div>`
            );
          }
          return lines.join("");
        },
      },
      xAxis: {
        type: "value",
        min: xMin,
        max: xMax,
        name: data.xLabel,
        nameLocation: "middle",
        nameGap: 30,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          hideOverlap: true,
          formatter: (v: number) => formatChartNumber(v, 0),
        },
      },
      yAxis: {
        type: "value",
        min: yMin,
        max: yMax,
        name: data.yUnit,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          hideOverlap: true,
          formatter: (v: number) =>
            formatChartNumber(v, data.yIndicatorId === "uhh" ? 1 : 0),
        },
      },
      series,
    };
  }, [data, palette]);

  if (data.points.length === 0) {
    return <ChartEmptyState />;
  }

  return (
    <ChartContainer
      title={data.title}
      subtitle={data.subtitle}
      unitLabel={`${data.xUnit} vs ${data.yUnit}`}
      periodLabel={`Gabungan ${data.observationCount} data wilayah-tahun (2021–2025)`}
      methodBadge={`Pearson ${data.pearsonLabel} · Spearman ${data.spearmanLabel}`}
      accent={accent}
      readingGuide="Setiap titik mewakili satu kabupaten/kota pada satu tahun; arah naik berarti dua indikator cenderung searah, arah turun berarti berlawanan arah (penurunan kemiskinan dan kenaikan RLS/UHH berarti perbaikan; bukan sebab-akibat)."
      sourceAttribution="Data resmi BPS Provinsi Lampung & analisis korelasi SigerScope (75 observasi wilayah-tahun, 2021–2025). Tidak menyertakan garis regresi."
      contextualNote={`Korelasi menunjukkan hubungan statistik, bukan hubungan sebab-akibat. ${data.interpretationNote}`}
      accessibleSummary={`Diagram pencar ${data.observationCount} titik observasi wilayah-tahun dengan koefisien Pearson ${data.pearsonLabel} dan Spearman ${data.spearmanLabel}. ${
        data.iqrFlaggedCount > 0
          ? `Sebanyak ${data.iqrFlaggedCount} observasi RLS bertanda IQR (Bandar Lampung & Metro 2021–2025) tetap dipertahankan dan dibedakan bentuk belah ketupat.`
          : ""
      }`}
      accessibleTableLabel={`Lihat ringkasan statistik & sampel observasi (${data.observationCount} titik)`}
      accessibleTable={
        <div className="space-y-2 text-xs text-li-secondary">
          <p>
            <strong className="text-li-navy">Ringkasan Pasangan:</strong>{" "}
            Pearson <strong className="text-li-navy">{data.pearsonLabel}</strong>{" "}
            · Spearman{" "}
            <strong className="text-li-navy">{data.spearmanLabel}</strong> ·
            Jumlah observasi:{" "}
            <strong className="text-li-navy">{data.observationCount}</strong>{" "}
            (15 kabupaten/kota × 5 tahun: 2021–2025).
          </p>
          <p>
            Seluruh 225 observasi mentah penyusun titik scatter tersedia lengkap
            pada tabel masing-masing halaman indikator serta berkas unduhan{" "}
            <code>lampung_insight_dataset.csv</code>.
          </p>
        </div>
      }
    >
      <EChartsRenderer
        option={option}
        height={340}
        ariaLabel={`${data.title}. Gabungan ${data.observationCount} data wilayah-tahun, Pearson ${data.pearsonLabel}. Korelasi menunjukkan hubungan statistik, bukan hubungan sebab-akibat.`}
      />
    </ChartContainer>
  );
}
