"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type {
  CorrelationScatterChartData,
  IndicatorTrendChartData,
  RegionalComparisonChartData,
  RegionalGapDumbbellItem,
  SensitivityDumbbellItem,
} from "@/lib/charts/chart-data";
import type { IndicatorAccent } from "@/types/ui.types";
import { ChartLoadingState } from "@/components/charts/ChartStates";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const DynamicIndicatorTrendChart = dynamic(
  () =>
    import("@/components/charts/LineChart").then((m) => m.IndicatorTrendChart),
  { ssr: false, loading: () => <ChartLoadingState height={460} /> }
);

const DynamicRegionalComparisonChart = dynamic(
  () =>
    import("@/components/charts/BarChart").then(
      (m) => m.RegionalComparisonChart
    ),
  { ssr: false, loading: () => <ChartLoadingState height={560} /> }
);

const DynamicRegionalGapDumbbellChart = dynamic(
  () =>
    import("@/components/charts/DumbbellChart").then(
      (m) => m.RegionalGapDumbbellChart
    ),
  { ssr: false, loading: () => <ChartLoadingState height={420} /> }
);

const DynamicCorrelationScatterChart = dynamic(
  () =>
    import("@/components/charts/ScatterChart").then(
      (m) => m.CorrelationScatterChart
    ),
  { ssr: false, loading: () => <ChartLoadingState height={460} /> }
);

const DynamicSensitivityDumbbellChart = dynamic(
  () =>
    import("@/components/charts/DumbbellChart").then(
      (m) => m.SensitivityDumbbellChart
    ),
  { ssr: false, loading: () => <ChartLoadingState height={420} /> }
);

function useViewportTrigger(rootMargin = "40px"): {
  readonly hostRef: React.RefObject<HTMLDivElement | null>;
  readonly visible: boolean;
} {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return undefined;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return { hostRef, visible };
}

/**
 * Staggers heavy ECharts canvas mounts across consecutive animation frames once
 * the chart section enters view, breaking up long main-thread tasks on mobile
 * while finishing all slots in under ~100 ms.
 */
function useStaggeredMountStage(active: boolean, maxStage: number): number {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!active || stage >= maxStage) return undefined;
    const delayMs = stage === 0 ? 0 : 48;
    const timerId = window.setTimeout(() => {
      setStage((prev) => Math.min(maxStage, prev + 1));
    }, delayMs);
    return () => window.clearTimeout(timerId);
  }, [active, stage, maxStage]);

  return stage;
}

export interface IndicatorChartSlotsProps {
  readonly trendData: IndicatorTrendChartData;
  readonly regionalData: RegionalComparisonChartData;
  readonly gapData: RegionalGapDumbbellItem;
  readonly accent: IndicatorAccent;
  readonly periodBadgeLabel: string;
}

/**
 * Performance Boundary:
 * Defers ECharts bundle download and staggers canvas initialization across frames
 * once the chart section enters view, keeping initial Mobile Slow 4G TBT low
 * and CLS at 0.00.
 */
export function DeferredIndicatorChartSlots({
  trendData,
  regionalData,
  gapData,
  accent,
  periodBadgeLabel,
}: IndicatorChartSlotsProps) {
  const { hostRef, visible } = useViewportTrigger("40px");
  const mountStage = useStaggeredMountStage(visible, 3);

  return (
    <div ref={hostRef} className="space-y-6">
      <ScrollReveal variant="chart" durationMs={700}>
        {mountStage >= 1 ? (
          <DynamicIndicatorTrendChart
            data={trendData}
            accent={accent}
            methodBadge={periodBadgeLabel}
          />
        ) : (
          <ChartLoadingState
            height={460}
            label="Menyiapkan grafik tren 2021–2025..."
          />
        )}
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={70} durationMs={720}>
        {mountStage >= 2 ? (
          <DynamicRegionalComparisonChart
            data={regionalData}
            accent={accent}
            methodBadge={periodBadgeLabel}
          />
        ) : (
          <ChartLoadingState
            height={560}
            label="Menyiapkan grafik perbandingan 15 kabupaten/kota..."
          />
        )}
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={90} durationMs={720}>
        {mountStage >= 3 ? (
          <DynamicRegionalGapDumbbellChart items={[gapData]} accent={accent} />
        ) : (
          <ChartLoadingState
            height={420}
            label="Menyiapkan grafik lintasan gap antarwilayah..."
          />
        )}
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
  const { hostRef, visible } = useViewportTrigger("40px");
  const mountStage = useStaggeredMountStage(visible, 3);

  return (
    <div ref={hostRef} className="space-y-6">
      <ScrollReveal variant="chart" durationMs={700}>
        {mountStage >= 1 ? (
          <DynamicRegionalGapDumbbellChart items={allGapsData} />
        ) : (
          <ChartLoadingState
            height={420}
            label="Menyiapkan grafik perbandingan gap 3 indikator..."
          />
        )}
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={80} durationMs={720}>
        {mountStage >= 2 ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {scatterCharts.map((chart) => (
              <div
                key={chart.id}
                className={
                  chart.id === "poverty-rls" ? "xl:col-span-2" : undefined
                }
              >
                <DynamicCorrelationScatterChart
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
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ChartLoadingState
              height={460}
              label="Menyiapkan diagram pencar Kemiskinan – UHH..."
            />
            <ChartLoadingState
              height={460}
              label="Menyiapkan diagram pencar RLS – UHH..."
            />
            <div className="xl:col-span-2">
              <ChartLoadingState
                height={460}
                label="Menyiapkan diagram pencar Kemiskinan – RLS..."
              />
            </div>
          </div>
        )}
      </ScrollReveal>

      <ScrollReveal variant="chart" delayMs={100} durationMs={720}>
        {mountStage >= 3 ? (
          <DynamicSensitivityDumbbellChart items={sensitivityData} />
        ) : (
          <ChartLoadingState
            height={420}
            label="Menyiapkan grafik uji sensitivitas IQR..."
          />
        )}
      </ScrollReveal>
    </div>
  );
}
