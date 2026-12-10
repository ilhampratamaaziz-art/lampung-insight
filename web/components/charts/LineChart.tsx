"use client";

import { useId, useMemo, useState } from "react";
import type { IndicatorTrendChartData } from "@/lib/charts/chart-data";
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
import { Button } from "@/components/ui";
import type { IndicatorAccent } from "@/types/ui.types";

export interface IndicatorTrendChartProps {
  readonly data: IndicatorTrendChartData;
  readonly accent: IndicatorAccent;
  readonly methodBadge: string;
}

export function IndicatorTrendChart({
  data,
  accent,
  methodBadge,
}: IndicatorTrendChartProps) {
  const selectId = useId();
  const [selectedRegion, setSelectedRegion] = useState<string>("");

  const palette = INDICATOR_CHART_PALETTE[data.indicatorId];

  const selectedSeries = useMemo(
    () => data.regionSeries.find((r) => r.region === selectedRegion) ?? null,
    [data.regionSeries, selectedRegion]
  );

  const scaleConfig = useMemo(() => {
    if (data.indicatorId === "uhh") {
      return {
        min: 73,
        max: 76.5,
        disclosure:
          "Sumbu Y dimulai dari 73,0 tahun untuk memperjelas pergerakan antarwilayah pada rentang aktual 73,40–75,86 tahun.",
      };
    }
    if (data.indicatorId === "rls") {
      return {
        min: 6,
        max: 12,
        disclosure:
          "Sumbu Y dimulai dari 6,0 tahun agar perubahan tahunan pada rentang aktual 7,08–11,19 tahun terbaca jelas.",
      };
    }
    return {
      min: 0,
      max: 22,
      disclosure: undefined,
    };
  }, [data.indicatorId]);

  const option = useMemo<LampungChartOption>(() => {
    const yearLabels = data.years.map(String);
    const meanValues = data.annualPoints.map((p) => p.mean);
    const maxValues = data.annualPoints.map((p) => p.max);
    const minValues = data.annualPoints.map((p) => p.min);

    const series: LampungChartOption["series"] = [
      {
        name: "Rata-rata 15 Kab/Kota",
        type: "line",
        data: meanValues,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: {
          color: CHART_COLORS.navy,
          width: 3,
          type: "dashed",
        },
        itemStyle: {
          color: CHART_COLORS.navy,
          borderColor: CHART_COLORS.surface,
          borderWidth: 1.5,
        },
        z: 4,
      },
      {
        name: "Tertinggi Wilayah",
        type: "line",
        data: maxValues,
        symbol: "triangle",
        symbolSize: 7,
        lineStyle: {
          color: CHART_COLORS.axisLine,
          width: 1.5,
          type: "dotted",
        },
        itemStyle: {
          color: CHART_COLORS.textSecondary,
        },
        z: 2,
      },
      {
        name: "Terendah Wilayah",
        type: "line",
        data: minValues,
        symbol: "rect",
        symbolSize: 6,
        lineStyle: {
          color: CHART_COLORS.axisLine,
          width: 1.5,
          type: "dotted",
        },
        itemStyle: {
          color: CHART_COLORS.textSecondary,
        },
        z: 2,
      },
    ];

    if (selectedSeries) {
      series.push({
        name: selectedSeries.region,
        type: "line",
        data: [...selectedSeries.values],
        symbol: "diamond",
        symbolSize: 10,
        lineStyle: {
          color: palette.primary,
          width: 3,
          type: "solid",
        },
        itemStyle: {
          color: palette.primary,
          borderColor: palette.border,
          borderWidth: 1.5,
        },
        areaStyle: {
          color: palette.primary,
          opacity: 0.08,
        },
        z: 5,
      });
    }

    return {
      grid: {
        top: 56,
        right: 20,
        bottom: 40,
        left: 58,
      },
      legend: {
        top: 6,
        left: 0,
        type: "scroll",
        itemGap: 14,
        textStyle: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 12,
        },
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "axis",
        formatter: (params: unknown) => {
          const items = Array.isArray(params) ? params : [params];
          const first = items[0] as
            | { dataIndex?: number; axisValueLabel?: string }
            | undefined;
          const idx = first?.dataIndex ?? 0;
          const pt = data.annualPoints[idx];
          const yearLabel = escapeTooltipHtml(
            String(first?.axisValueLabel ?? pt?.year ?? "")
          );
          const lines: string[] = [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">Tahun ${yearLabel} — ${escapeTooltipHtml(data.shortLabel)}</div>`,
          ];
          if (pt) {
            lines.push(
              `<div>Rata-rata 15 Kab/Kota: <strong>${formatChartValueWithUnit(pt.mean, data.displayUnit, 2)}</strong></div>`
            );
            lines.push(
              `<div style="color:${CHART_COLORS.textSecondary};">Tertinggi (${escapeTooltipHtml(pt.maxRegion)}): <strong>${formatChartValueWithUnit(pt.max, data.displayUnit, 2)}</strong></div>`
            );
            lines.push(
              `<div style="color:${CHART_COLORS.textSecondary};">Terendah (${escapeTooltipHtml(pt.minRegion)}): <strong>${formatChartValueWithUnit(pt.min, data.displayUnit, 2)}</strong></div>`
            );
          }
          if (selectedSeries) {
            const val = selectedSeries.values[idx];
            lines.push(
              `<div style="margin-top:4px;padding-top:4px;border-top:1px solid ${CHART_COLORS.gridLine};color:${palette.dark};"><strong>${escapeTooltipHtml(selectedSeries.region)}:</strong> ${formatChartValueWithUnit(val, data.displayUnit, 2)}</div>`
            );
          }
          return lines.join("");
        },
      },
      xAxis: {
        type: "category",
        data: yearLabels,
        axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 12,
          fontWeight: 500,
        },
      },
      yAxis: {
        type: "value",
        name: data.displayUnit,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          padding: [0, 0, 0, -24],
        },
        min: scaleConfig.min,
        max: scaleConfig.max,
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          formatter: (val: number) =>
            data.displayUnit === "%"
              ? `${formatChartNumber(val, 0)}%`
              : formatChartNumber(val, 1),
        },
      },
      series,
    };
  }, [data, selectedSeries, palette, scaleConfig]);

  if (data.annualPoints.length === 0) {
    return <ChartEmptyState />;
  }

  const firstPt = data.annualPoints[0]!;
  const latestPt = data.annualPoints[data.annualPoints.length - 1]!;

  const accessibleSummary = `Rata-rata sederhana 15 kabupaten/kota untuk ${data.officialName} bergerak dari ${formatChartValueWithUnit(firstPt.mean, data.displayUnit, 2)} pada ${firstPt.year} menjadi ${formatChartValueWithUnit(latestPt.mean, data.displayUnit, 2)} pada ${latestPt.year} (rentang ${latestPt.year}: ${formatChartValueWithUnit(latestPt.min, data.displayUnit, 2)} di ${latestPt.minRegion} hingga ${formatChartValueWithUnit(latestPt.max, data.displayUnit, 2)} di ${latestPt.maxRegion}).`;

  return (
    <ChartContainer
      title={`Tren ${data.officialName} (${data.periodLabel})`}
      subtitle={`Rata-rata sederhana 15 kabupaten/kota beserta batas minimum–maksimum wilayah. Pilih satu kabupaten/kota untuk membandingkan lintasan wilayah secara langsung.`}
      unitLabel={data.displayUnit}
      periodLabel={data.periodLabel}
      methodBadge={methodBadge}
      scaleDisclosure={scaleConfig.disclosure}
      accent={accent}
      readingGuide={
        data.indicatorId === "kemiskinan"
          ? "Garis yang bergerak turun menandakan perbaikan (penduduk miskin berkurang); perubahan dinyatakan dalam pp (persentase poin = selisih langsung antar angka persen)."
          : data.indicatorId === "rls"
            ? "Garis yang bergerak naik menandakan perbaikan (Rata-rata Lama Sekolah bertambah dalam satuan tahun)."
            : "Garis yang bergerak naik menandakan perbaikan (Umur Harapan Hidup bertambah dalam satuan tahun)."
      }
      sourceAttribution={`${data.sourceLabel}. Nilai dihitung dari 75 observasi data resmi BPS.`}
      contextualNote="Rata-rata aritmetika dari 15 kabupaten/kota, bukan angka agregat resmi tingkat provinsi. Garis putus-putus menandai rata-rata 15 wilayah; garis utuh menandai kabupaten/kota yang dipilih."
      accessibleSummary={accessibleSummary}
      accessibleTableLabel={`Lihat tabel ringkasan tren tahunan ${data.shortLabel} (${data.periodLabel})`}
      controls={
        <>
          <div className="flex w-full min-w-0 flex-col gap-1 sm:min-w-55 sm:flex-1">
            <label
              htmlFor={selectId}
              className="text-xs font-semibold text-li-navy"
            >
              Bandingkan dengan Kabupaten/Kota
            </label>
            <select
              id={selectId}
              name="compareRegion"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="min-h-11 rounded-xl border border-li-border-strong bg-li-surface px-3 text-sm text-li-text transition-colors hover:border-li-blue"
            >
              <option value="">Tampilkan rata-rata &amp; rentang saja</option>
              {data.regionSeries.map((reg) => (
                <option key={reg.bpsCode} value={reg.region}>
                  {reg.region} ({reg.bpsCode})
                </option>
              ))}
            </select>
          </div>
          {selectedRegion && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedRegion("")}
            >
              Reset Pilihan
            </Button>
          )}
        </>
      }
      accessibleTable={
        <div className="overflow-x-auto">
          <table className="w-full min-w-lg border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-3 py-2">
                  Tahun
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Rata-rata 15 Kab/Kota
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Minimum (Wilayah)
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Maksimum (Wilayah)
                </th>
                {selectedSeries && (
                  <th scope="col" className="px-3 py-2 text-right">
                    {selectedSeries.region}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border">
              {data.annualPoints.map((pt, i) => (
                <tr key={pt.year}>
                  <th scope="row" className="px-3 py-2 font-semibold text-li-navy tabular-nums">
                    {pt.year}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatChartValueWithUnit(pt.mean, data.displayUnit, 2)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatChartValueWithUnit(pt.min, data.displayUnit, 2)} ({pt.minRegion})
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatChartValueWithUnit(pt.max, data.displayUnit, 2)} ({pt.maxRegion})
                  </td>
                  {selectedSeries && (
                    <td className="px-3 py-2 text-right font-semibold text-li-navy tabular-nums">
                      {formatChartValueWithUnit(
                        selectedSeries.values[i],
                        data.displayUnit,
                        2
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    >
      <EChartsRenderer
        option={option}
        height={340}
        ariaLabel={`Grafik garis tren ${data.officialName} tahun ${data.periodLabel}. ${accessibleSummary}`}
      />
    </ChartContainer>
  );
}
