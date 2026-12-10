import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import { ChartHeader } from "@/components/charts/ChartHeader";
import type { IndicatorAccent } from "@/types/ui.types";

export interface ChartContainerProps {
  readonly title: string;
  readonly subtitle: string;
  readonly unitLabel: string;
  readonly periodLabel: string;
  readonly sourceAttribution: string;
  readonly accent?: IndicatorAccent;
  readonly methodBadge?: string;
  readonly scaleDisclosure?: string;
  readonly controls?: ReactNode;
  readonly readingGuide?: string;
  readonly contextualNote?: string;
  readonly accessibleSummary?: string;
  readonly accessibleTable?: ReactNode;
  readonly accessibleTableLabel?: string;
  readonly children: ReactNode;
}

export function ChartContainer({
  title,
  subtitle,
  unitLabel,
  periodLabel,
  sourceAttribution,
  accent = "navy",
  methodBadge,
  scaleDisclosure,
  controls,
  readingGuide,
  contextualNote,
  accessibleSummary,
  accessibleTable,
  accessibleTableLabel = "Lihat ringkasan tabel data grafik (alternatif aksesibel)",
  children,
}: ChartContainerProps) {
  return (
    <Card as="figure" accent={accent} padding="lg" className="flex h-full flex-col gap-4">
      <ChartHeader
        title={title}
        subtitle={subtitle}
        unitLabel={unitLabel}
        periodLabel={periodLabel}
        methodBadge={methodBadge}
        scaleDisclosure={scaleDisclosure}
      />

      {controls && (
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-li-border bg-li-surface-muted px-4 py-3">
          {controls}
        </div>
      )}

      {readingGuide && (
        <p className="border-l-2 border-l-li-gold pl-3 text-xs leading-relaxed text-li-secondary">
          <strong className="font-semibold text-li-navy">Panduan baca:</strong>{" "}
          {readingGuide}
        </p>
      )}

      <div className="w-full flex-1">
        {children}
        {accessibleTable && (
          <noscript>
            <p className="mt-2 rounded-lg border border-li-info-border bg-li-info-bg px-3.5 py-2.5 text-xs text-li-info-fg">
              Grafik interaktif belum dapat ditampilkan. Seluruh data tetap dapat
              dibaca pada tabel di bawah.
            </p>
          </noscript>
        )}
      </div>

      <div className="mt-auto space-y-3">
        {accessibleSummary && (
          <p className="text-xs leading-relaxed text-li-text">
            <strong className="font-semibold text-li-navy">
              Ringkasan Pembacaan:
            </strong>{" "}
            {accessibleSummary}
          </p>
        )}

        {contextualNote && (
          <p className="rounded-xl border border-li-info-border bg-li-info-bg px-4 py-3 text-xs leading-relaxed text-li-info-fg">
            {contextualNote}
          </p>
        )}

        {accessibleTable && (
          <details className="overflow-hidden rounded-xl border border-li-border bg-li-surface-muted/85">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between px-4 py-2 text-xs font-semibold text-li-navy select-none transition-colors hover:bg-li-surface-muted">
              <span>{accessibleTableLabel}</span>
              <span aria-hidden="true" className="text-li-secondary">
                ▾
              </span>
            </summary>
            <div className="border-t border-li-border bg-li-surface p-3.5">
              {accessibleTable}
            </div>
          </details>
        )}

        <figcaption className="border-t border-li-border-soft pt-3 font-mono text-[11px] leading-relaxed text-li-secondary">
          <strong className="font-sans font-semibold text-li-navy">Sumber:</strong>{" "}
          {sourceAttribution}
        </figcaption>
      </div>
    </Card>
  );
}
