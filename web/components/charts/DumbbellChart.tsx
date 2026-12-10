"use client";

import { useMemo, useState } from "react";
import type {
  RegionalGapDumbbellItem,
  SensitivityDumbbellItem,
} from "@/lib/charts/chart-data";
import {
  CHART_COLORS,
  CHART_FONT_FAMILY,
  INDICATOR_CHART_PALETTE,
  SHARED_TOOLTIP_STYLE,
  escapeTooltipHtml,
  formatChartNumber,
  formatChartSignedChange,
  formatChartValueWithUnit,
} from "@/lib/charts/chart-theme";
import type { LampungChartOption } from "@/lib/charts/echarts-core";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartEmptyState } from "@/components/charts/ChartStates";
import {
  EChartsRenderer,
  useIsCompactChartViewport,
} from "@/components/charts/EChartsRenderer";
import type { IndicatorAccent } from "@/types/ui.types";

export interface RegionalGapDumbbellChartProps {
  readonly items: readonly RegionalGapDumbbellItem[];
  readonly title?: string;
  readonly subtitle?: string;
  readonly accent?: IndicatorAccent;
}

/**
 * Dumbbell comparison chart showing exact Wave 2C regional gap (max − min across 15 regions)
 * between 2021 (hollow circle) and 2025 (filled diamond), without substituting any other dispersion metric.
 */
export function RegionalGapDumbbellChart({
  items,
  title,
  subtitle,
  accent = "navy",
}: RegionalGapDumbbellChartProps) {
  const isSingle = items.length === 1;
  const single = isSingle ? items[0] : null;
  const isCompact = useIsCompactChartViewport();

  const option = useMemo<LampungChartOption>(() => {
    if (items.length === 0) return {};

    // For a single indicator, show exact 2021–2025 annual gap trajectory AND highlight 2021 vs 2025 endpoints
    if (single) {
      const palette = INDICATOR_CHART_PALETTE[single.indicatorId];
      const labels = single.annualGaps.map((g) => String(g.year));
      const values = single.annualGaps.map((g) => g.gap);
      return {
        grid: { top: 44, right: 24, bottom: 36, left: 56 },
        tooltip: {
          ...SHARED_TOOLTIP_STYLE,
          trigger: "axis",
          formatter: (params: unknown) => {
            const arr = Array.isArray(params) ? params : [params];
            const first = arr[0] as { dataIndex?: number } | undefined;
            const g = single.annualGaps[first?.dataIndex ?? 0];
            if (!g) return "";
            const unitDisp = single.indicatorId === "kemiskinan" ? "%" : "Tahun";
            return [
              `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">Gap ${escapeTooltipHtml(single.label)} (${g.year})</div>`,
              `<div>Rentang (Maks − Min): <strong>${formatChartValueWithUnit(g.gap, single.unitShort, 2)}</strong></div>`,
              `<div style="color:${CHART_COLORS.textSecondary};">Maksimum: ${formatChartValueWithUnit(g.max, unitDisp, 2)} · Minimum: ${formatChartValueWithUnit(g.min, unitDisp, 2)}</div>`,
            ].join("");
          },
        },
        xAxis: {
          type: "category",
          data: labels,
          axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
          axisLabel: {
            color: CHART_COLORS.textPrimary,
            fontFamily: CHART_FONT_FAMILY,
            fontSize: 12,
          },
        },
        yAxis: {
          type: "value",
          min: 0,
          name: single.unitShort,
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
            formatter: (v: number) => formatChartNumber(v, 1),
          },
        },
        series: [
          {
            name: `Gap Maks–Min (${single.unitShort})`,
            type: "line",
            data: values,
            symbol: "diamond",
            symbolSize: 10,
            lineStyle: { color: palette.primary, width: 3 },
            itemStyle: {
              color: palette.primary,
              borderColor: palette.border,
              borderWidth: 1.5,
            },
            label: {
              show: true,
              position: "top",
              color: CHART_COLORS.navy,
              fontFamily: CHART_FONT_FAMILY,
              fontSize: 11,
              fontWeight: 600,
              formatter: (p: { value?: unknown }) =>
                typeof p.value === "number"
                  ? formatChartNumber(p.value, 2)
                  : "",
            },
          },
        ],
      };
    }

    // Multi-indicator paired 2021 vs 2025 dumbbell comparison
    const ordered = [...items].reverse();
    const categories = ordered.map((it) => `${it.label} (${it.unitShort})`);
    const baseOffsets = ordered.map((it) =>
      Math.min(it.gapFirstYear, it.gapLatestYear)
    );
    const spans = ordered.map((it) =>
      Number(Math.abs(it.gapLatestYear - it.gapFirstYear).toFixed(2))
    );

    return {
      grid: {
        top: 48,
        right: isCompact ? 18 : 36,
        bottom: 40,
        left: isCompact ? 114 : 162,
      },
      legend: {
        top: 6,
        left: 0,
        data: ["Gap 2021", "Gap 2025"],
        textStyle: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 11 : 12,
        },
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as
            | { dataIndex?: number; axisValue?: string }
            | undefined;
          const catIdx =
            typeof first?.axisValue === "string"
              ? categories.indexOf(first.axisValue)
              : -1;
          const it = ordered[catIdx >= 0 ? catIdx : (first?.dataIndex ?? 0)];
          if (!it) return "";
          return [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">Gap ${escapeTooltipHtml(it.label)} (${it.firstYear} → ${it.latestYear})</div>`,
            `<div>Gap ${it.firstYear}: <strong>${formatChartValueWithUnit(it.gapFirstYear, it.unitShort, 2)}</strong></div>`,
            `<div>Gap ${it.latestYear}: <strong>${formatChartValueWithUnit(it.gapLatestYear, it.unitShort, 2)}</strong></div>`,
            `<div style="margin-top:3px;color:${CHART_COLORS.textSecondary};">Perubahan: <strong>${formatChartSignedChange(it.gapChange, it.unitShort, 2)}</strong></div>`,
          ].join("");
        },
      },
      xAxis: {
        type: "value",
        min: 0,
        splitNumber: isCompact ? 4 : 6,
        name: "Rentang (Maks − Min)",
        nameLocation: "middle",
        nameGap: 24,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
          hideOverlap: true,
          formatter: (v: number) => formatChartNumber(v, 0),
        },
      },
      yAxis: {
        type: "category",
        data: categories,
        axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 12,
          fontWeight: 500,
          width: isCompact ? 106 : 154,
          overflow: "break",
        },
      },
      series: [
        {
          name: "_spacer",
          type: "bar",
          stack: "dumbbell",
          silent: true,
          tooltip: { show: false },
          barWidth: 4,
          itemStyle: { color: "transparent" },
          data: baseOffsets,
        },
        {
          name: "_connector",
          type: "bar",
          stack: "dumbbell",
          silent: true,
          tooltip: { show: false },
          barWidth: 5,
          itemStyle: { color: CHART_COLORS.axisLine, borderRadius: 99 },
          data: spans,
        },
        {
          name: "Gap 2021",
          type: "scatter",
          symbol: "circle",
          symbolSize: 12,
          itemStyle: {
            color: CHART_COLORS.surface,
            borderColor: CHART_COLORS.navy,
            borderWidth: 2.5,
          },
          data: ordered.map((it) => it.gapFirstYear),
          z: 4,
        },
        {
          name: "Gap 2025",
          type: "scatter",
          symbol: "diamond",
          symbolSize: 14,
          itemStyle: {
            color: CHART_COLORS.poverty,
            borderColor: CHART_COLORS.surface,
            borderWidth: 2,
            shadowBlur: 6,
            shadowColor: "rgba(11, 45, 91, 0.18)",
          },
          data: ordered.map((it) => it.gapLatestYear),
          z: 5,
        },
      ],
    };
  }, [items, single, isCompact]);

  if (items.length === 0) {
    return <ChartEmptyState />;
  }

  const firstYear = items[0]!.firstYear;
  const latestYear = items[0]!.latestYear;
  const chartTitle =
    title ??
    (single
      ? `Pergerakan Rentang Antarwilayah (Gap) ${single.label} (${firstYear}–${latestYear})`
      : `Perbandingan Gap Antarwilayah 2021 vs 2025 (3 Indikator)`);
  const chartSubtitle =
    subtitle ??
    (single
      ? `Gap dihitung secara eksak sebagai selisih nilai maksimum dikurangi nilai minimum dari 15 kabupaten/kota.`
      : `Perbandingan dumbbell rentang maksimum–minimum antara tahun ${firstYear} (lingkaran) dan ${latestYear} (belah ketupat). Satuan berbeda per indikator (pp vs Tahun).`);

  const summaryText = items
    .map(
      (it) =>
        `${it.label}: ${formatChartValueWithUnit(it.gapFirstYear, it.unitShort, 2)} (${it.firstYear}) → ${formatChartValueWithUnit(it.gapLatestYear, it.unitShort, 2)} (${it.latestYear}, perubahan ${formatChartSignedChange(it.gapChange, it.unitShort, 2)})`
    )
    .join("; ");

  return (
    <ChartContainer
      title={chartTitle}
      subtitle={chartSubtitle}
      unitLabel={single ? single.unitShort : "pp / Tahun"}
      periodLabel={`${firstYear}–${latestYear}`}
      methodBadge="Definisi Gap: Maks − Min"
      accent={accent}
      readingGuide={
        single
          ? single.indicatorId === "kemiskinan"
            ? "Jarak (gap) yang menyempit berarti selisih wilayah tertinggi dan terendah makin kecil; satuan pp berarti persentase poin (penurunan kemiskinan = perbaikan)."
            : "Jarak (gap) yang menyempit berarti selisih wilayah tertinggi dan terendah makin kecil; kenaikan nilai indikator berarti perbaikan."
          : "Titik 2025 yang bergerak ke kiri menandakan gap antarwilayah menyempit; satuan pp berarti persentase poin (kemiskinan turun = perbaikan; RLS & UHH naik = perbaikan)."
      }
      sourceAttribution="BPS Provinsi Lampung & analisis rentang deskriptif 2021–2025. Gap merupakan rentang maksimum–minimum, bukan simpangan baku atau koefisien variasi."
      contextualNote="Gap maksimum–minimum menggambarkan jarak antara kabupaten/kota bernilai tertinggi dan terendah pada 15 wilayah, bukan indeks ketimpangan formal maupun bukti sebab-akibat."
      accessibleSummary={summaryText}
      accessibleTableLabel="Lihat tabel angka gap maksimum–minimum (2021–2025)"
      accessibleTable={
        <div className="overflow-x-auto">
          <table className="w-full min-w-md border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-3 py-2">
                  Indikator
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Gap {firstYear}
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Gap {latestYear}
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Perubahan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border">
              {items.map((it) => (
                <tr key={it.indicatorId}>
                  <th scope="row" className="px-3 py-2 font-semibold text-li-navy">
                    {it.label}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatChartValueWithUnit(it.gapFirstYear, it.unitShort, 2)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatChartValueWithUnit(it.gapLatestYear, it.unitShort, 2)}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-li-navy tabular-nums">
                    {formatChartSignedChange(it.gapChange, it.unitShort, 2)}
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
        height={single ? 270 : 250}
        ariaLabel={`${chartTitle}. ${summaryText}`}
      />
    </ChartContainer>
  );
}

export interface SensitivityDumbbellChartProps {
  readonly items: readonly SensitivityDumbbellItem[];
}

/**
 * Dumbbell comparison chart for Wave 2D IQR sensitivity analysis.
 * Spotlights the Poverty–RLS sign reversal (−0.222 -> +0.427) when temporarily excluding
 * 10 IQR-flagged urban RLS observations while clearly preserving the unchanged main dataset.
 */
export function SensitivityDumbbellChart({
  items,
}: SensitivityDumbbellChartProps) {
  const [metric, setMetric] = useState<"pearson" | "spearman">("pearson");
  const isCompact = useIsCompactChartViewport();

  const option = useMemo<LampungChartOption>(() => {
    if (items.length === 0) return {};
    const ordered = [...items].reverse();
    const categories = ordered.map(
      (it) => `${it.pair}\n(n: ${it.mainN} → ${it.sensitivityN})`
    );

    const mainVals = ordered.map((it) =>
      metric === "pearson" ? it.mainPearson : it.mainSpearman
    );
    const sensVals = ordered.map((it) =>
      metric === "pearson" ? it.sensitivityPearson : it.sensitivitySpearman
    );

    // Draw connecting line segments cleanly using line series per category pair
    const connectorSeries = ordered.map((it, idx) => ({
      name: `_link_${idx}`,
      type: "line" as const,
      silent: true,
      tooltip: { show: false },
      symbol: "none",
      lineStyle: {
        color:
          it.pair === "Kemiskinan – RLS"
            ? CHART_COLORS.highlightCoral
            : CHART_COLORS.axisLine,
        width: it.pair === "Kemiskinan – RLS" ? 3 : 2,
      },
      data: [
        [mainVals[idx]!, categories[idx]!],
        [sensVals[idx]!, categories[idx]!],
      ],
      z: 2,
    }));

    return {
      grid: {
        top: isCompact ? 82 : 58,
        right: isCompact ? 18 : 36,
        bottom: 44,
        left: isCompact ? 108 : 158,
      },
      legend: {
        top: 4,
        left: 0,
        orient: isCompact ? "vertical" : "horizontal",
        itemGap: isCompact ? 6 : 16,
        data: ["Dataset Utama (Penuh)", "Tanpa Nilai Ekstrem (IQR)"],
        textStyle: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 11 : 12,
        },
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as
            | { axisValue?: string; dataIndex?: number; seriesName?: string }
            | undefined;
          const scatterHit = arr.find(
            (p) =>
              typeof p === "object" &&
              p !== null &&
              !String((p as { seriesName?: string }).seriesName ?? "").startsWith(
                "_"
              )
          ) as { axisValue?: string; dataIndex?: number } | undefined;
          const axisVal = scatterHit?.axisValue ?? first?.axisValue;
          const catIdx =
            typeof axisVal === "string" ? categories.indexOf(axisVal) : -1;
          const it =
            ordered[catIdx >= 0 ? catIdx : (scatterHit?.dataIndex ?? 0)];
          if (!it) return "";
          const mVal = metric === "pearson" ? it.mainPearson : it.mainSpearman;
          const sVal =
            metric === "pearson"
              ? it.sensitivityPearson
              : it.sensitivitySpearman;
          const label = metric === "pearson" ? "Pearson r" : "Spearman ρ";
          return [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">${escapeTooltipHtml(it.pair)} (${label})</div>`,
            `<div>Dataset Utama (n=${it.mainN}): <strong>${mVal > 0 ? "+" : ""}${formatChartNumber(mVal, 3)}</strong></div>`,
            `<div>Tanpa IQR (n=${it.sensitivityN}, −${it.excludedCount} IQR): <strong>${sVal > 0 ? "+" : ""}${formatChartNumber(sVal, 3)}</strong></div>`,
            `<div style="margin-top:4px;color:${CHART_COLORS.textSecondary};">${escapeTooltipHtml(it.explanation)}</div>`,
          ].join("");
        },
      },
      xAxis: {
        type: "value",
        min: -0.6,
        max: 0.8,
        splitNumber: isCompact ? 4 : 6,
        name:
          metric === "pearson"
            ? "Koefisien Korelasi Pearson (r)"
            : "Koefisien Korelasi Spearman (ρ)",
        nameLocation: "middle",
        nameGap: 26,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine, type: "dashed" } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
          hideOverlap: true,
          formatter: (v: number) =>
            `${v > 0 ? "+" : ""}${formatChartNumber(v, 1)}`,
        },
      },
      yAxis: {
        type: "category",
        data: categories,
        axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 10 : 11,
          lineHeight: 14,
          width: isCompact ? 100 : 148,
          overflow: "break",
        },
      },
      series: [
        ...connectorSeries,
        {
          name: "Dataset Utama (Penuh)",
          type: "scatter",
          symbol: "circle",
          symbolSize: 13,
          itemStyle: {
            color: CHART_COLORS.navy,
            borderColor: CHART_COLORS.surface,
            borderWidth: 1.5,
          },
          markLine: {
            symbol: ["none", "none"],
            silent: true,
            lineStyle: {
              color: CHART_COLORS.textSecondary,
              type: "dashed",
              width: 1.5,
            },
            label: {
              formatter: "0 (Nol)",
              position: "end",
              distance: 4,
              color: CHART_COLORS.textSecondary,
              fontFamily: CHART_FONT_FAMILY,
              fontSize: isCompact ? 10 : 11,
            },
            data: [{ xAxis: 0 }],
          },
          data: mainVals,
          z: 5,
        },
        {
          name: "Tanpa Nilai Ekstrem (IQR)",
          type: "scatter",
          symbol: "diamond",
          symbolSize: 14,
          itemStyle: {
            color: CHART_COLORS.health,
            borderColor: CHART_COLORS.healthBorder,
            borderWidth: 1.5,
          },
          data: sensVals,
          z: 6,
        },
      ],
    };
  }, [items, metric, isCompact]);

  if (items.length === 0) {
    return <ChartEmptyState />;
  }

  return (
    <ChartContainer
      title="Pengaruh Nilai Ekstrem (IQR) terhadap Arah Korelasi"
      subtitle="Membandingkan korelasi seluruh 75 data wilayah-tahun (lingkaran biru tua) dengan kondisi ketika data bertanda nilai ekstrem (IQR) dipisahkan sementara (belah ketupat amber)."
      unitLabel="Koefisien (−1 s.d. +1)"
      periodLabel="2021–2025 (75 Data Gabungan)"
      methodBadge="Uji Nilai Ekstrem · Aturan 1,5 IQR"
      accent="navy"
      readingGuide="Koefisien mendekati +1 berarti dua indikator cenderung bergerak searah, mendekati −1 berarti berlawanan arah, dan mendekati 0 berarti lemah (bukan sebab-akibat)."
      sourceAttribution="Data resmi BPS Provinsi Lampung & analisis korelasi SigerScope (2021–2025)."
      contextualNote="Temuan kunci: mengecualikan sementara 10 observasi RLS bertanda IQR (Bandar Lampung & Metro 2021–2025) mengubah Pearson Kemiskinan–RLS dari −0,222 menjadi +0,427. Dataset utama TIDAK diubah dan tetap mempertahankan seluruh 75 observasi; pemisahan ini hanya pembanding sementara, bukan dataset pengganti."
      accessibleSummary="Pearson Kemiskinan–RLS berubah tanda dari −0,222 (n=75) menjadi +0,427 (n=65) saat 10 observasi RLS perkotaan dikecualikan sementara; Kemiskinan–UHH berubah dari −0,436 ke −0,386 (n=73); RLS–UHH melemah dari +0,677 ke +0,331 (n=65)."
      accessibleTableLabel="Lihat tabel perbandingan korelasi Pearson & Spearman"
      controls={
        <div
          role="group"
          aria-label="Pilih ukuran korelasi"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={metric === "pearson"}
            onClick={() => setMetric("pearson")}
            className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-xs font-semibold transition-colors ${
              metric === "pearson"
                ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                : "border-li-border-strong bg-li-surface text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
            }`}
          >
            Pearson (r) — Utama
          </button>
          <button
            type="button"
            aria-pressed={metric === "spearman"}
            onClick={() => setMetric("spearman")}
            className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-xs font-semibold transition-colors ${
              metric === "spearman"
                ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                : "border-li-border-strong bg-li-surface text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
            }`}
          >
            Spearman (ρ)
          </button>
        </div>
      }
      accessibleTable={
        <div className="overflow-x-auto">
          <table className="w-full min-w-136 border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-3 py-2">
                  Pasangan
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  n Utama → Uji
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Pearson Utama → Uji
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  Spearman Utama → Uji
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border">
              {items.map((it) => (
                <tr key={it.pair}>
                  <th scope="row" className="px-3 py-2 font-semibold text-li-navy">
                    {it.pair}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {it.mainN} → {it.sensitivityN} (−{it.excludedCount})
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-li-navy tabular-nums">
                    {it.mainPearson > 0 ? "+" : ""}
                    {formatChartNumber(it.mainPearson, 4)} →{" "}
                    {it.sensitivityPearson > 0 ? "+" : ""}
                    {formatChartNumber(it.sensitivityPearson, 4)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {it.mainSpearman > 0 ? "+" : ""}
                    {formatChartNumber(it.mainSpearman, 4)} →{" "}
                    {it.sensitivitySpearman > 0 ? "+" : ""}
                    {formatChartNumber(it.sensitivitySpearman, 4)}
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
        height={isCompact ? 320 : 290}
        ariaLabel="Grafik dumbbell perbandingan korelasi Pearson dan Spearman antara seluruh data dan pemisahan sementara nilai ekstrem IQR."
      />
    </ChartContainer>
  );
}
