"use client";

import type {
  CorrelationScatterChartData,
  IndicatorTrendChartData,
  RegionalComparisonChartData,
  RegionalGapDumbbellItem,
  SensitivityDumbbellItem,
} from "@/lib/charts/chart-data";
import type { IndicatorAccent } from "@/types/ui.types";
import { IndicatorTrendChart } from "@/components/charts/LineChart";
import { RegionalComparisonChart } from "@/components/charts/BarChart";
import {
  RegionalGapDumbbellChart,
  SensitivityDumbbellChart,
} from "@/components/charts/DumbbellChart";
import { CorrelationScatterChart } from "@/components/charts/ScatterChart";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface IndicatorChartSlotsProps {
  readonly trendData: IndicatorTrendChartData;
  readonly regionalData: RegionalComparisonChartData;
  readonly gapData: RegionalGapDumbbellItem;
  readonly accent: IndicatorAccent;
  readonly periodBadgeLabel: string;
}

/**
 * SSR-Safe Chart Slot Layout:
 * - Renders ChartContainer headers, contextual notes, and full accessible fallback
 *   HTML tables directly into static HTML (100% readable without JavaScript).
 * - Heavy Apache ECharts chunks remain lazily imported inside EChartsRenderer
 *   ONLY when each chart canvas scrolls near the viewport.
 */
export function DeferredIndicatorChartSlots({
  trendData,
  regionalData,
  gapData,
  accent,
  periodBadgeLabel,
}: IndicatorChartSlotsProps) {
  return (
    <div className="space-y-6">
      <ScrollReveal variant="chart" durationMs={700}>
        <IndicatorTrendChart
          data={trendData}
          accent={accent}
          methodBadge={periodBadgeLabel}
        />
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={70} durationMs={720}>
        <RegionalComparisonChart
          data={regionalData}
          accent={accent}
          methodBadge={periodBadgeLabel}
        />
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={90} durationMs={720}>
        <RegionalGapDumbbellChart items={[gapData]} accent={accent} />
      </ScrollReveal>
    </div>
  );
}

export interface AnalysisChartSlotsProps {
  readonly allGapsData: readonly RegionalGapDumbbellItem[];
  readonly scatterCharts: readonly CorrelationScatterChartData[];
  readonly sensitivityData: readonly SensitivityDumbbellItem[];
}

export function DeferredAnalysisChartSlots({
  allGapsData,
  scatterCharts,
  sensitivityData,
}: AnalysisChartSlotsProps) {
  return (
    <div className="space-y-6">
      <ScrollReveal variant="chart" durationMs={700}>
        <RegionalGapDumbbellChart items={allGapsData} />
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={80} durationMs={720}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {scatterCharts.map((chart) => (
            <div
              key={chart.id}
              className={
                chart.id === "poverty-rls" ? "xl:col-span-2" : undefined
              }
            >
              <CorrelationScatterChart
                data={chart}
                accent={
                  chart.id === "poverty-uhh"
                    ? "poverty"
                    : chart.id === "rls-uhh"
                      ? "education"
                      : "health"
                }
              />
            </div>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={100} durationMs={720}>
        <SensitivityDumbbellChart items={sensitivityData} />
      </ScrollReveal>
    </div>
  );
}
