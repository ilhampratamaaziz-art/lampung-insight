"use client";

import { useId, useMemo, useState } from "react";
import type { RegionalComparisonChartData } from "@/lib/charts/chart-data";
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
import { Button } from "@/components/ui";
import {
  EChartsRenderer,
  useIsCompactChartViewport,
} from "@/components/charts/EChartsRenderer";
import type { IndicatorAccent } from "@/types/ui.types";

export interface RegionalComparisonChartProps {
  readonly data: RegionalComparisonChartData;
  readonly accent: IndicatorAccent;
  readonly methodBadge: string;
}

/**
 * Interactive 15-region comparison chart with year selector (2021–2025) & region highlight.
 * - Poverty & RLS: Horizontal Bar Chart with strict zero baseline (min: 0).
 * - UHH LF SP2020: Cleveland Dot Plot on contextual scale (73,0–76,2 Tahun) with explicit
 *   scale disclosure per approved Wave 3D.2 Health Page specification.
 */
export function RegionalComparisonChart({
  data,
  accent,
  methodBadge,
}: RegionalComparisonChartProps) {
  const yearSelectId = useId();
  const regionSelectId = useId();
  const [selectedYear, setSelectedYear] = useState<number>(data.latestYear);
  const [highlightRegion, setHighlightRegion] = useState<string>("");
  const isCompact = useIsCompactChartViewport();

  const palette = INDICATOR_CHART_PALETTE[data.indicatorId];
  const isClevelandDot = data.indicatorId === "uhh";
  const yearSlice = data.byYear[selectedYear];

  const option = useMemo<LampungChartOption>(() => {
    if (!yearSlice || yearSlice.items.length === 0) return {};

    // ECharts renders horizontal Y-axis from bottom to top, so reverse descending array
    // so the highest value appears cleanly at the top.
    const ordered = [...yearSlice.items].reverse();
    const regionNames = ordered.map((item) => item.region);

    const meanMarkLine = {
      symbol: ["none", "none"] as [string, string],
      silent: true,
      lineStyle: {
        color: CHART_COLORS.navy,
        type: "dashed" as const,
        width: 1.5,
      },
      label: {
        formatter: isCompact
          ? `Rata-rata: ${formatChartValueWithUnit(yearSlice.mean, data.displayUnit, 2)}`
          : `Rata-rata 15 wil: ${formatChartValueWithUnit(yearSlice.mean, data.displayUnit, 2)}`,
        position: "end" as const,
        distance: 6,
        rotate: 0,
        color: CHART_COLORS.navy,
        fontFamily: CHART_FONT_FAMILY,
        fontSize: isCompact ? 10 : 11,
        fontWeight: 600,
        backgroundColor: "#FDF8EC",
        borderColor: "#DFC07C",
        borderWidth: 1,
        padding: [3, 7],
        borderRadius: 6,
      },
      data: [{ xAxis: yearSlice.mean }],
    };

    const series: LampungChartOption["series"] = isClevelandDot
      ? [
          {
            name: "Garis Pandu",
            type: "bar",
            barWidth: 2,
            silent: true,
            itemStyle: { color: CHART_COLORS.gridLine },
            data: ordered.map((item) => item.value),
            z: 1,
          },
          {
            name: data.shortLabel,
            type: "scatter",
            symbolSize: 11,
            data: ordered.map((item) => {
              const isHighlighted = highlightRegion === item.region;
              return {
                value: item.value,
                itemStyle: {
                  color: isHighlighted ? CHART_COLORS.navy : palette.primary,
                  borderColor: isHighlighted
                    ? CHART_COLORS.sigerGold
                    : palette.border,
                  borderWidth: isHighlighted ? 2.5 : 1.5,
                  shadowBlur: isHighlighted ? 10 : 0,
                  shadowColor: isHighlighted
                    ? "rgba(11, 45, 91, 0.22)"
                    : "transparent",
                  opacity:
                    highlightRegion && !isHighlighted ? 0.42 : 1,
                },
              };
            }),
            label: {
              show: true,
              position: "right",
              distance: 8,
              color: CHART_COLORS.textPrimary,
              fontFamily: CHART_FONT_FAMILY,
              fontSize: 11,
              formatter: (p: { dataIndex?: number }) => {
                const it = ordered[p.dataIndex ?? 0];
                return it ? it.rawPrecision.replace(".", ",") : "";
              },
            },
            markLine: meanMarkLine,
            z: 4,
          },
        ]
      : [
          {
            name: data.shortLabel,
            type: "bar",
            barMaxWidth: 20,
            data: ordered.map((item) => {
              const isHighlighted = highlightRegion === item.region;
              return {
                value: item.value,
                itemStyle: {
                  color: isHighlighted ? CHART_COLORS.navy : palette.primary,
                  borderColor: isHighlighted
                    ? CHART_COLORS.sigerGold
                    : "transparent",
                  borderWidth: isHighlighted ? 1.5 : 0,
                  borderRadius: [0, 6, 6, 0],
                  shadowBlur: isHighlighted ? 8 : 0,
                  shadowColor: isHighlighted
                    ? "rgba(11, 45, 91, 0.16)"
                    : "transparent",
                  opacity:
                    highlightRegion && !isHighlighted ? 0.38 : 1,
                },
              };
            }),
            label: {
              show: true,
              position: "right",
              distance: 6,
              color: CHART_COLORS.textPrimary,
              fontFamily: CHART_FONT_FAMILY,
              fontSize: 11,
              formatter: (p: { dataIndex?: number }) => {
                const it = ordered[p.dataIndex ?? 0];
                if (!it) return "";
                const num = it.rawPrecision.replace(".", ",");
                return data.displayUnit === "%" ? `${num}%` : num;
              },
            },
            markLine: meanMarkLine,
          },
        ];

    return {
      grid: {
        top: 42,
        right: isCompact ? 48 : 68,
        bottom: 36,
        left: isCompact ? 112 : 146,
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const item = ordered[first?.dataIndex ?? 0];
          if (!item) return "";
          const diffFromMean = item.value - yearSlice.mean;
          const unitShort = data.indicatorId === "kemiskinan" ? "pp" : "Tahun";
          const sign = diffFromMean > 0 ? "+" : "";
          return [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:3px;">${escapeTooltipHtml(item.region)} (${item.bpsCode})</div>`,
            `<div>${escapeTooltipHtml(data.officialName)} (${selectedYear}): <strong>${formatChartValueWithUnit(item.value, data.displayUnit, 2)}</strong></div>`,
            `<div style="color:${CHART_COLORS.textSecondary};margin-top:2px;">Selisih thd rata-rata 15 wil: <strong>${sign}${formatChartNumber(diffFromMean, 2)} ${unitShort}</strong></div>`,
          ].join("");
        },
      },
      xAxis: {
        type: "value",
        min: isClevelandDot ? 73 : 0,
        max: isClevelandDot ? 76.2 : undefined,
        splitNumber: isCompact ? 3 : 5,
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
          hideOverlap: true,
          formatter: (val: number) =>
            data.displayUnit === "%"
              ? `${formatChartNumber(val, 0)}%`
              : formatChartNumber(val, isClevelandDot ? 1 : 0),
        },
      },
      yAxis: {
        type: "category",
        data: regionNames,
        axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
          width: isCompact ? 104 : 136,
          overflow: "truncate",
        },
      },
      series,
    };
  }, [yearSlice, isClevelandDot, data, highlightRegion, palette, selectedYear, isCompact]);

  if (!yearSlice || yearSlice.items.length === 0) {
    return (
      <ChartEmptyState
        title={`Data tahun ${selectedYear} tidak tersedia`}
        description="Pilih tahun dalam cakupan data (2021–2025)."
      />
    );
  }

  const highest = yearSlice.items[0]!;
  const lowest = yearSlice.items[yearSlice.items.length - 1]!;
  const highlightedObj = highlightRegion
    ? yearSlice.items.find((i) => i.region === highlightRegion)
    : null;

  const accessibleSummary = `Perbandingan deskriptif 15 kabupaten/kota pada tahun ${selectedYear}: tertinggi di ${highest.region} (${formatChartValueWithUnit(highest.value, data.displayUnit, 2)}) dan terendah di ${lowest.region} (${formatChartValueWithUnit(lowest.value, data.displayUnit, 2)}), dengan rata-rata sederhana 15 wilayah ${formatChartValueWithUnit(yearSlice.mean, data.displayUnit, 2)}.`;

  return (
    <ChartContainer
      title={`Perbandingan 15 Kabupaten/Kota — ${data.shortLabel} (${selectedYear})`}
      subtitle={`Diurutkan secara deskriptif dari nilai tertinggi ke terendah pada tahun ${selectedYear} beserta garis referensi rata-rata sederhana 15 wilayah.`}
      unitLabel={data.displayUnit}
      periodLabel={`Tahun ${selectedYear}`}
      methodBadge={methodBadge}
      scaleDisclosure={
        isClevelandDot
          ? "Menggunakan Cleveland Dot Plot berskala kontekstual 73,0–76,2 tahun agar selisih antarwilayah terbaca jelas tanpa distorsi panjang batang."
          : undefined
      }
      accent={accent}
      readingGuide={
        data.indicatorId === "kemiskinan"
          ? "Batang lebih pendek berarti persentase penduduk miskin lebih rendah (lebih baik); selisih antar angka persen dinyatakan dalam pp (persentase poin)."
          : data.indicatorId === "rls"
            ? "Batang lebih panjang berarti Rata-rata Lama Sekolah (RLS) lebih tinggi (lebih baik)."
            : "Titik lebih ke kanan berarti Umur Harapan Hidup (UHH) lebih tinggi (lebih baik)."
      }
      sourceAttribution={`${data.sourceLabel}. Perbandingan deskriptif dari 15 observasi tahun ${selectedYear}.`}
      contextualNote={
        data.indicatorId === "kemiskinan"
          ? "Perbandingan deskriptif tahun terpilih — bukan peringkat kinerja kebijakan. Pada indikator kemiskinan, nilai yang lebih tinggi menunjukkan persentase penduduk miskin yang lebih besar."
          : "Perbandingan deskriptif tahun terpilih — bukan peringkat kinerja kebijakan. Garis vertikal putus-putus menunjukkan rata-rata sederhana 15 kabupaten/kota (bukan agregat provinsi)."
      }
      accessibleSummary={accessibleSummary}
      accessibleTableLabel={`Lihat daftar nilai 15 kabupaten/kota tahun ${selectedYear}`}
      controls={
        <>
          <div className="flex w-full flex-col gap-1 sm:w-auto sm:min-w-35">
            <label
              htmlFor={yearSelectId}
              className="text-xs font-semibold text-li-navy"
            >
              Pilih Tahun
            </label>
            <select
              id={yearSelectId}
              name="year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="min-h-11 rounded-xl border border-li-border-strong bg-li-surface px-3 text-sm text-li-text tabular-nums transition-colors hover:border-li-blue"
            >
              {[...data.years].reverse().map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-1 sm:min-w-52.5 sm:flex-1">
            <label
              htmlFor={regionSelectId}
              className="text-xs font-semibold text-li-navy"
            >
              Sorot Kabupaten/Kota
            </label>
            <select
              id={regionSelectId}
              name="highlightRegion"
              value={highlightRegion}
              onChange={(e) => setHighlightRegion(e.target.value)}
              className="min-h-11 rounded-xl border border-li-border-strong bg-li-surface px-3 text-sm text-li-text transition-colors hover:border-li-blue"
            >
              <option value="">Semua wilayah (tanpa sorotan)</option>
              {yearSlice.items.map((item) => (
                <option key={item.bpsCode} value={item.region}>
                  {item.region} —{" "}
                  {formatChartValueWithUnit(item.value, data.displayUnit, 2)}
                </option>
              ))}
            </select>
          </div>

          {(selectedYear !== data.latestYear || highlightRegion !== "") && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedYear(data.latestYear);
                setHighlightRegion("");
              }}
            >
              Reset
            </Button>
          )}

          {highlightedObj && (
            <p className="w-full text-xs text-li-navy">
              <strong>Sorotan Aktif:</strong> {highlightedObj.region} (
              {highlightedObj.bpsCode}) pada tahun {selectedYear} ={" "}
              <strong className="tabular-nums">
                {formatChartValueWithUnit(
                  highlightedObj.value,
                  data.displayUnit,
                  2
                )}
              </strong>
              .
            </p>
          )}
        </>
      }
      accessibleTable={
        <div className="overflow-x-auto">
          <table className="w-full min-w-[24rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-3 py-2">
                  Urutan Deskriptif
                </th>
                <th scope="col" className="px-3 py-2">
                  Kabupaten/Kota
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Nilai ({selectedYear})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border">
              {yearSlice.items.map((item, idx) => (
                <tr key={item.bpsCode}>
                  <td className="px-3 py-1.5 text-li-secondary tabular-nums">
                    {idx + 1}
                  </td>
                  <th scope="row" className="px-3 py-1.5 font-medium text-li-navy">
                    {item.region} ({item.bpsCode})
                  </th>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {formatChartValueWithUnit(item.value, data.displayUnit, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    >
      <EChartsRenderer
        option={option}
        height={490}
        ariaLabel={`Grafik perbandingan 15 kabupaten/kota untuk ${data.officialName} tahun ${selectedYear}. ${accessibleSummary}`}
      />
    </ChartContainer>
  );
}
