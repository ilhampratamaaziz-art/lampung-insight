import { Card, StaggerGroup, StaggerItem } from "@/components/ui";
import { INDICATOR_ANALYTICAL_STORIES } from "@/config/insights-recommendations.config";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface AnalyticalStoryFrameProps {
  readonly indicatorId: IndicatorId;
  readonly accent: IndicatorAccent;
}

const STORY_STEPS = [
  { num: "1", key: "problemStatement", label: "1. Masalah yang Dibahas" },
  { num: "2", key: "whatDataShows", label: "2. Fakta yang Ditunjukkan Data" },
  { num: "3", key: "periodChange", label: "3. Perubahan 2021–2025" },
  { num: "4", key: "distinctRegions", label: "4. Wilayah dengan Kondisi Berbeda" },
  { num: "5", key: "findingMeaning", label: "5. Arti Temuan" },
  { num: "6", key: "interpretationLimit", label: "6. Keterbatasan Interpretasi" },
] as const;

export function AnalyticalStoryFrame({
  indicatorId,
  accent,
}: AnalyticalStoryFrameProps) {
  const story = INDICATOR_ANALYTICAL_STORIES[indicatorId];

  return (
    <Card accent={accent} padding="lg">
      <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {STORY_STEPS.map((step, idx) => {
          const isLimit = step.key === "interpretationLimit";
          return (
            <StaggerItem key={step.key} index={idx} stepMs={70}>
              <div
                className={`flex h-full flex-col rounded-xl border p-4 sm:p-4.5 ${
                  isLimit
                    ? "border-li-gold-border bg-li-gold-soft/75"
                    : "border-li-border bg-li-surface-muted/85"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-0.5 w-4 rounded-full ${
                        isLimit ? "bg-li-gold" : "bg-li-navy"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`font-mono text-[10.5px] font-semibold uppercase tracking-wider ${
                        isLimit ? "text-li-amber-text" : "text-li-secondary"
                      }`}
                    >
                      {isLimit ? "Batas Interpretasi" : "Langkah Analisis"}
                    </span>
                  </div>
                  <h3
                    className={`font-heading text-sm font-bold leading-snug ${
                      isLimit ? "text-li-amber-dark" : "text-li-navy"
                    }`}
                  >
                    {step.label}
                  </h3>
                </div>
                <p
                  className={`mt-2.5 text-sm leading-relaxed ${
                    isLimit ? "text-li-amber-dark" : "text-li-text"
                  }`}
                >
                  {story[step.key]}
                </p>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </Card>
  );
}
