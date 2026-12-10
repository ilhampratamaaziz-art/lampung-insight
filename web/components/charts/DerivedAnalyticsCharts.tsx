"use client";

import { useMemo, useState } from "react";
import type {
  DerivedAnalyticsPayload,
  DerivedConvergenceIndicator,
} from "@/lib/data/derived-analytics";
import {
  CHART_COLORS,
  CHART_FONT_FAMILY,
  INDICATOR_CHART_PALETTE,
  SHARED_TOOLTIP_STYLE,
  escapeTooltipHtml,
  formatChartNumber,
} from "@/lib/charts/chart-theme";

function formatDerivedValue(value: number, unit: string, digits = 2): string {
  const formatted = formatChartNumber(value, digits);
  return unit === "%" ? `${formatted}%` : `${formatted} ${unit}`;
}

function formatDerivedSignedChange(
  value: number,
  changeUnit: string,
  digits = 2
): string {
  const formatted = formatChartNumber(Math.abs(value), digits);
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatted} ${changeUnit}`;
}
import type { LampungChartOption } from "@/lib/charts/echarts-core";
import { ChartContainer } from "@/components/charts/ChartContainer";
import {
  EChartsRenderer,
  useIsCompactChartViewport,
} from "@/components/charts/EChartsRenderer";
import { Alert, Badge } from "@/components/ui";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

const INDICATOR_ORDER: readonly IndicatorId[] = ["kemiskinan", "rls", "uhh"];

const INDICATOR_ACCENTS: Readonly<Record<IndicatorId, IndicatorAccent>> = {
  kemiskinan: "poverty",
  rls: "education",
  uhh: "health",
};

export interface DisparityCvGapChartProps {
  readonly derived: DerivedAnalyticsPayload;
}

/**
 * Interactive 2021–2025 regional disparity visualization (Tugas 2A):
 * Switches between Coefficient of Variation (CV %) and Max–Min Gap across
 * Poverty, Education (RLS), and Health (UHH), with SSR fallback HTML table.
 */
export function DisparityCvGapChart({ derived }: DisparityCvGapChartProps) {
  const [viewMode, setViewMode] = useState<"cv" | "gap">("cv");
  const isCompact = useIsCompactChartViewport();

  const kem = derived.disparity.indicators.kemiskinan;
  const rls = derived.disparity.indicators.rls;
  const uhh = derived.disparity.indicators.uhh;
  const years = kem.annual.map((r) => String(r.year));

  const option = useMemo<LampungChartOption>(() => {
    if (viewMode === "cv") {
      return {
        grid: {
          top: isCompact ? 70 : 52,
          right: 20,
          bottom: 36,
          left: 56,
        },
        legend: {
          top: 4,
          left: 0,
          type: "scroll",
          itemGap: 14,
          textStyle: {
            color: CHART_COLORS.textPrimary,
            fontFamily: CHART_FONT_FAMILY,
            fontSize: isCompact ? 11 : 12,
          },
        },
        tooltip: {
          ...SHARED_TOOLTIP_STYLE,
          trigger: "axis",
          formatter: (params: unknown) => {
            const items = Array.isArray(params) ? params : [params];
            const first = items[0] as { dataIndex?: number } | undefined;
            const idx = first?.dataIndex ?? 0;
            const yearLabel = years[idx] ?? "";
            const rows = [kem.annual[idx], rls.annual[idx], uhh.annual[idx]];
            const lines = [
              `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">Koefisien Variasi (CV) Tahun ${escapeTooltipHtml(yearLabel)}</div>`,
            ];
            for (const row of rows) {
              if (!row) continue;
              lines.push(
                `<div>${escapeTooltipHtml(row.plainLabel)}: <strong>${formatChartNumber(row.cvPercent, 2)}%</strong> <span style="color:${CHART_COLORS.textSecondary};">(SD: ${formatChartNumber(row.stdDevPopulation, 2)})</span></div>`
              );
            }
            lines.push(
              `<div style="margin-top:4px;padding-top:4px;border-top:1px solid ${CHART_COLORS.gridLine};font-size:11px;color:${CHART_COLORS.textSecondary};">CV = Simpangan Baku Populasi (N=15) / Rata-rata × 100%</div>`
            );
            return lines.join("");
          },
        },
        xAxis: {
          type: "category",
          data: years,
          axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
          axisLabel: {
            color: CHART_COLORS.textPrimary,
            fontFamily: CHART_FONT_FAMILY,
            fontSize: 12,
          },
        },
        yAxis: {
          type: "value",
          name: "CV (%)",
          min: 0,
          max: 32,
          nameTextStyle: {
            color: CHART_COLORS.textSecondary,
            fontFamily: CHART_FONT_FAMILY,
            fontSize: 11,
          },
          splitLine: { lineStyle: { color: CHART_COLORS.gridLine } },
          axisLabel: {
            color: CHART_COLORS.textSecondary,
            fontFamily: CHART_FONT_FAMILY,
            fontSize: 11,
            formatter: (v: number) => `${formatChartNumber(v, 0)}%`,
          },
        },
        series: [
          {
            name: "Penduduk miskin (%)",
            type: "line",
            symbol: "circle",
            symbolSize: 8,
            lineStyle: { color: INDICATOR_CHART_PALETTE.kemiskinan.primary, width: 3 },
            itemStyle: { color: INDICATOR_CHART_PALETTE.kemiskinan.primary },
            data: kem.annual.map((r) => r.cvPercent),
          },
          {
            name: "Rata-rata lama sekolah (tahun)",
            type: "line",
            symbol: "diamond",
            symbolSize: 9,
            lineStyle: { color: INDICATOR_CHART_PALETTE.rls.primary, width: 3 },
            itemStyle: { color: INDICATOR_CHART_PALETTE.rls.primary },
            data: rls.annual.map((r) => r.cvPercent),
          },
          {
            name: "Umur harapan hidup (tahun)",
            type: "line",
            symbol: "triangle",
            symbolSize: 8,
            lineStyle: { color: INDICATOR_CHART_PALETTE.uhh.primary, width: 3 },
            itemStyle: { color: INDICATOR_CHART_PALETTE.uhh.primary },
            data: uhh.annual.map((r) => r.cvPercent),
          },
        ],
      };
    }

    // Gap Maks-Min annual trajectory (each indicator shown cleanly with explicit unit note)
    return {
      grid: {
        top: isCompact ? 70 : 52,
        right: 20,
        bottom: 36,
        left: 56,
      },
      legend: {
        top: 4,
        left: 0,
        type: "scroll",
        itemGap: 14,
        textStyle: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: isCompact ? 11 : 12,
        },
      },
      tooltip: {
        ...SHARED_TOOLTIP_STYLE,
        trigger: "axis",
        formatter: (params: unknown) => {
          const items = Array.isArray(params) ? params : [params];
          const first = items[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? 0;
          const yearLabel = years[idx] ?? "";
          const rows = [kem.annual[idx], rls.annual[idx], uhh.annual[idx]];
          const lines = [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:4px;">Gap Maksimum–Minimum Tahun ${escapeTooltipHtml(yearLabel)}</div>`,
          ];
          for (const row of rows) {
            if (!row) continue;
            lines.push(
              `<div>${escapeTooltipHtml(row.plainLabel)}: <strong>${formatDerivedValue(row.gapMaxMin, row.changeUnit, 2)}</strong> <span style="color:${CHART_COLORS.textSecondary};">(${formatChartNumber(row.min, 2)} – ${formatChartNumber(row.max, 2)})</span></div>`
            );
          }
          return lines.join("");
        },
      },
      xAxis: {
        type: "category",
        data: years,
        axisLine: { lineStyle: { color: CHART_COLORS.axisLine } },
        axisLabel: {
          color: CHART_COLORS.textPrimary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 12,
        },
      },
      yAxis: {
        type: "value",
        name: "pp / tahun",
        min: 0,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          formatter: (v: number) => formatChartNumber(v, 0),
        },
      },
      series: [
        {
          name: "Gap Kemiskinan (pp)",
          type: "line",
          symbol: "circle",
          symbolSize: 8,
          lineStyle: { color: INDICATOR_CHART_PALETTE.kemiskinan.primary, width: 3 },
          itemStyle: { color: INDICATOR_CHART_PALETTE.kemiskinan.primary },
          data: kem.annual.map((r) => r.gapMaxMin),
        },
        {
          name: "Gap Lama Sekolah (tahun)",
          type: "line",
          symbol: "diamond",
          symbolSize: 9,
          lineStyle: { color: INDICATOR_CHART_PALETTE.rls.primary, width: 3 },
          itemStyle: { color: INDICATOR_CHART_PALETTE.rls.primary },
          data: rls.annual.map((r) => r.gapMaxMin),
        },
        {
          name: "Gap Umur Harapan Hidup (tahun)",
          type: "line",
          symbol: "triangle",
          symbolSize: 8,
          lineStyle: { color: INDICATOR_CHART_PALETTE.uhh.primary, width: 3 },
          itemStyle: { color: INDICATOR_CHART_PALETTE.uhh.primary },
          data: uhh.annual.map((r) => r.gapMaxMin),
        },
      ],
    };
  }, [viewMode, isCompact, years, kem, rls, uhh]);

  return (
    <ChartContainer
      title={
        viewMode === "cv"
          ? "Tren Koefisien Variasi (CV) Antarwilayah 2021–2025"
          : "Tren Gap Maksimum–Minimum Antarwilayah 2021–2025"
      }
      subtitle={derived.disparity.plainLanguageExplanation}
      unitLabel={viewMode === "cv" ? "CV (%)" : "pp (Kemiskinan) · tahun (RLS & UHH)"}
      periodLabel="2021–2025 (15 Kab/Kota)"
      methodBadge="Simpangan Baku Populasi (N = 15)"
      accent="navy"
      readingGuide="Garis yang turun menandakan perbedaan antarwilayah menyempit; satuan pp berarti persentase poin (kemiskinan turun = perbaikan; RLS & UHH naik = perbaikan)."
      sourceAttribution={`${derived.attributionLabel} Basis sumber: BPS Provinsi Lampung (225 observasi data resmi BPS, 2021–2025).`}
      contextualNote="Penting: Penurunan CV atau gap tidak otomatis berarti seluruh wilayah sejahtera atau membaik. Kemiskinan, lama sekolah, dan umur harapan hidup memiliki satuan serta arah interpretasi yang berbeda sehingga tidak digabung menjadi satu skor tunggal."
      accessibleSummary={`CV Kemiskinan bergerak dari ${formatChartNumber(kem.cv2021, 2)}% (2021) ke ${formatChartNumber(kem.cv2025, 2)}% (2025) meski gap menyempit ${formatChartNumber(kem.gap2021, 2)} → ${formatChartNumber(kem.gap2025, 2)} pp; CV RLS turun dari ${formatChartNumber(rls.cv2021, 2)}% ke ${formatChartNumber(rls.cv2025, 2)}% sementara gap tetap ${formatChartNumber(rls.gap2025, 2)} tahun; CV UHH naik tiap tahun dari ${formatChartNumber(uhh.cv2021, 2)}% ke ${formatChartNumber(uhh.cv2025, 2)}% seiring pelebaran gap ${formatChartNumber(uhh.gap2021, 2)} → ${formatChartNumber(uhh.gap2025, 2)} tahun.`}
      accessibleTableLabel="Lihat tabel lengkap rata-rata, simpangan baku, CV, dan gap 2021–2025"
      controls={
        <div
          role="group"
          aria-label="Pilih tampilan metrik kesenjangan antarwilayah"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={viewMode === "cv"}
            onClick={() => setViewMode("cv")}
            className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-xs font-semibold transition-colors ${
              viewMode === "cv"
                ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                : "border-li-border-strong bg-li-surface text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
            }`}
          >
            Koefisien Variasi (CV %)
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "gap"}
            onClick={() => setViewMode("gap")}
            className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-xs font-semibold transition-colors ${
              viewMode === "gap"
                ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                : "border-li-border-strong bg-li-surface text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
            }`}
          >
            Gap Maksimum–Minimum
          </button>
        </div>
      }
      accessibleTable={
        <div className="space-y-3">
          <p className="text-[11px] font-medium text-li-secondary">
            {derived.attributionLabel} Rumus: {derived.methodology.cvFormula} dengan{" "}
            {derived.methodology.stdDevFormula}.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-176 border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                  <th scope="col" className="px-3 py-2">Indikator</th>
                  <th scope="col" className="px-2.5 py-2 text-right">Tahun</th>
                  <th scope="col" className="px-2.5 py-2 text-right">Rata-rata</th>
                  <th scope="col" className="px-2.5 py-2 text-right">SD Populasi (σ)</th>
                  <th scope="col" className="px-2.5 py-2 text-right">CV (%)</th>
                  <th scope="col" className="px-2.5 py-2 text-right">Min</th>
                  <th scope="col" className="px-2.5 py-2 text-right">Maks</th>
                  <th scope="col" className="px-3 py-2 text-right">Gap Maks–Min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-li-border">
                {INDICATOR_ORDER.flatMap((id) =>
                  derived.disparity.indicators[id].annual.map((row) => (
                    <tr key={`${row.indicatorId}-${row.year}`}>
                      <th scope="row" className="whitespace-nowrap px-3 py-1.5 font-semibold text-li-navy">
                        {row.plainLabel}
                      </th>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">{row.year}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatChartNumber(row.mean, 2)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatChartNumber(row.stdDevPopulation, 3)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-semibold text-li-navy tabular-nums">
                        {formatChartNumber(row.cvPercent, 2)}%
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatChartNumber(row.min, 2)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums">
                        {formatChartNumber(row.max, 2)}
                      </td>
                      <td className="px-3 py-1.5 text-right font-semibold text-li-navy tabular-nums">
                        {formatDerivedValue(row.gapMaxMin, row.changeUnit, 2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      }
    >
      <EChartsRenderer
        option={option}
        height={320}
        ariaLabel="Grafik tren koefisien variasi dan gap maksimum-minimum 2021 sampai 2025 untuk kemiskinan, rata-rata lama sekolah, dan umur harapan hidup."
      />
    </ChartContainer>
  );
}

function ConvergenceSingleScatter({
  item,
  attributionLabel,
}: {
  readonly item: DerivedConvergenceIndicator;
  readonly attributionLabel: string;
}) {
  const palette = INDICATOR_CHART_PALETTE[item.indicatorId];
  const isCompact = useIsCompactChartViewport();

  const option = useMemo<LampungChartOption>(() => {
    const xs = item.points.map((p) => p.value2021);
    const ys = item.points.map((p) => p.change2021To2025);
    const xPad = item.indicatorId === "uhh" ? 0.15 : 0.6;
    const yPad = item.indicatorId === "kemiskinan" ? 0.4 : 0.1;

    const kabPoints = item.points.filter((p) => p.category === "Kabupaten");
    const kotaPoints = item.points.filter((p) => p.category === "Kota");

    return {
      grid: {
        top: 48,
        right: 20,
        bottom: 50,
        left: 60,
      },
      legend: {
        top: 4,
        left: 0,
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
          const rec = param as {
            data?: { meta?: DerivedConvergenceIndicator["points"][number] };
          };
          const pt = rec?.data?.meta;
          if (!pt) return "";
          return [
            `<div style="font-weight:700;color:${CHART_COLORS.navy};margin-bottom:3px;">${escapeTooltipHtml(pt.region)} (${pt.category})</div>`,
            `<div>Nilai 2021: <strong>${formatDerivedValue(pt.value2021, item.unit, 2)}</strong></div>`,
            `<div>Nilai 2025: <strong>${formatDerivedValue(pt.value2025, item.unit, 2)}</strong></div>`,
            `<div style="margin-top:2px;">Perubahan (2025 − 2021): <strong>${formatDerivedSignedChange(pt.change2021To2025, item.changeUnit, 2)}</strong></div>`,
          ].join("");
        },
      },
      xAxis: {
        type: "value",
        min: Number((Math.min(...xs) - xPad).toFixed(2)),
        max: Number((Math.max(...xs) + xPad).toFixed(2)),
        name: `Nilai Awal 2021 (${item.unit})`,
        nameLocation: "middle",
        nameGap: 30,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 10,
          hideOverlap: true,
          formatter: (v: number) =>
            formatChartNumber(v, item.indicatorId === "uhh" ? 1 : 0),
        },
      },
      yAxis: {
        type: "value",
        min: Number((Math.min(...ys) - yPad).toFixed(2)),
        max: Number((Math.max(...ys) + yPad).toFixed(2)),
        name: `Δ (${item.changeUnit})`,
        nameTextStyle: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: CHART_COLORS.gridLine } },
        axisLabel: {
          color: CHART_COLORS.textSecondary,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 10,
          formatter: (v: number) =>
            `${v > 0 ? "+" : ""}${formatChartNumber(v, item.indicatorId === "kemiskinan" ? 1 : 2)}`,
        },
      },
      series: [
        {
          name: "Kabupaten (13)",
          type: "scatter",
          symbol: "circle",
          symbolSize: isCompact ? 10 : 11,
          itemStyle: {
            color: palette.primary,
            borderColor: palette.border,
            borderWidth: 1.5,
          },
          data: kabPoints.map((pt) => ({
            value: [pt.value2021, pt.change2021To2025],
            meta: pt,
          })),
        },
        {
          name: "Kota (2)",
          type: "scatter",
          symbol: "diamond",
          symbolSize: isCompact ? 11 : 13,
          itemStyle: {
            color: CHART_COLORS.navy,
            borderColor: CHART_COLORS.surface,
            borderWidth: 1.5,
          },
          data: kotaPoints.map((pt) => ({
            value: [pt.value2021, pt.change2021To2025],
            meta: pt,
          })),
        },
      ],
    };
  }, [item, palette, isCompact]);

  const rStr = `${item.pearsonR > 0 ? "+" : ""}${formatChartNumber(item.pearsonR, 4)}`;
  const rhoStr = `${item.spearmanRho > 0 ? "+" : ""}${formatChartNumber(item.spearmanRho, 4)}`;

  return (
    <ChartContainer
      title={`Konvergensi ${item.plainLabel}`}
      subtitle={item.plainLanguageSummary}
      unitLabel={`2021 (${item.unit}) vs Δ (${item.changeUnit})`}
      periodLabel={`n = ${item.n} wilayah (2021 → 2025)`}
      methodBadge={`Pearson r = ${rStr} · Spearman ρ = ${rhoStr}`}
      accent={INDICATOR_ACCENTS[item.indicatorId]}
      readingGuide={
        item.indicatorId === "kemiskinan"
          ? "Sumbu mendatar menunjukkan posisi awal 2021 dan sumbu tegak menunjukkan perubahan 2021–2025 dalam pp (persentase poin); nilai perubahan negatif (turun) berarti perbaikan."
          : "Sumbu mendatar menunjukkan posisi awal 2021 dan sumbu tegak menunjukkan perubahan 2021–2025 dalam tahun; nilai perubahan positif (naik) berarti perbaikan."
      }
      sourceAttribution={`${attributionLabel} Basis sumber: BPS Provinsi Lampung (2021 & 2025, n = ${item.n}). Tanpa garis regresi.`}
      contextualNote={`${item.patternLabel}. ${item.directionExplanation} ${item.cautionNote}`}
      accessibleSummary={`${item.plainLabel} (n = ${item.n}): korelasi nilai awal 2021 terhadap perubahan (2025 − 2021) adalah Pearson r = ${rStr} dan Spearman ρ = ${rhoStr}. ${item.patternLabel}.`}
      accessibleTableLabel={`Lihat tabel 15 wilayah untuk konvergensi ${item.shortLabel} (2021 vs 2025)`}
      accessibleTable={
        <div className="overflow-x-auto">
          <table className="w-full min-w-md border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-li-border-strong bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-3 py-2">Kabupaten/Kota</th>
                <th scope="col" className="px-2.5 py-2">Kategori</th>
                <th scope="col" className="px-2.5 py-2 text-right">Nilai 2021</th>
                <th scope="col" className="px-2.5 py-2 text-right">Nilai 2025</th>
                <th scope="col" className="px-3 py-2 text-right">Perubahan (2025 − 2021)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border">
              {item.points.map((pt) => (
                <tr key={pt.bpsCode}>
                  <th scope="row" className="px-3 py-1.5 font-semibold text-li-navy">
                    {pt.region}
                  </th>
                  <td className="px-2.5 py-1.5 text-li-secondary">{pt.category}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">
                    {formatDerivedValue(pt.value2021, item.unit, 2)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">
                    {formatDerivedValue(pt.value2025, item.unit, 2)}
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold text-li-navy tabular-nums">
                    {formatDerivedSignedChange(pt.change2021To2025, item.changeUnit, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Badge variant="neutral">{item.patternLabel}</Badge>
        <Badge variant="primary">n = {item.n} wilayah</Badge>
      </div>
      <EChartsRenderer
        option={option}
        height={300}
        ariaLabel={`Diagram pencar konvergensi ${item.plainLabel} antara nilai 2021 dan perubahan 2021 sampai 2025 untuk 15 kabupaten/kota. Pearson ${rStr}, Spearman ${rhoStr}.`}
      />
    </ChartContainer>
  );
}

export interface ConvergenceScatterSectionProps {
  readonly derived: DerivedAnalyticsPayload;
}

/**
 * Renders three independent convergence analyses (Poverty, RLS, UHH) with mandatory
 * n = 15 descriptive non-causality warning (Tugas 2B).
 */
export function ConvergenceScatterSection({
  derived,
}: ConvergenceScatterSectionProps) {
  return (
    <div className="space-y-6">
      <Alert variant="warning" title="Peringatan Metodologi Konvergensi (n = 15)">
        <p className="text-sm leading-relaxed">{derived.convergence.warning}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-li-secondary">
          <strong>Arah interpretasi indikator:</strong> Untuk penduduk miskin,{" "}
          <strong>penurunan nilai</strong> (perubahan negatif) berarti perbaikan.
          Untuk rata-rata lama sekolah dan umur harapan hidup,{" "}
          <strong>kenaikan nilai</strong> (perubahan positif) berarti perbaikan.
          Rumus perubahan: <code>Perubahan = Nilai 2025 − Nilai 2021</code>.{" "}
          {derived.attributionLabel}
        </p>
      </Alert>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {INDICATOR_ORDER.map((id) => (
          <div
            key={id}
            className={id === "uhh" ? "xl:col-span-2" : undefined}
          >
            <ConvergenceSingleScatter
              item={derived.convergence.indicators[id]}
              attributionLabel={derived.attributionLabel}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
