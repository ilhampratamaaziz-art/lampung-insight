import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { IndicatorAccent } from "@/types/ui.types";

export interface KPICardProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly referenceYear: string;
  readonly contextualNote?: string;
  readonly sourceLabel?: string;
  readonly accent?: IndicatorAccent;
  readonly isFixture?: boolean;
  readonly className?: string;
}

const ACCENT_RING_BG: Record<IndicatorAccent, string> = {
  navy: "bg-li-surface-muted ring-1 ring-inset ring-li-border text-li-navy",
  poverty: "bg-li-blue-soft ring-1 ring-inset ring-li-info-border text-li-blue-text",
  education: "bg-li-green-soft ring-1 ring-inset ring-li-success-border text-li-green-text",
  health: "bg-li-gold-soft ring-1 ring-inset ring-li-gold-border text-li-amber-text",
};

const ACCENT_DOT: Record<IndicatorAccent, string> = {
  navy: "bg-li-navy",
  poverty: "bg-li-blue",
  education: "bg-li-green",
  health: "bg-li-amber",
};

export function KPICard({
  label,
  value,
  unit,
  referenceYear,
  contextualNote,
  sourceLabel,
  accent = "navy",
  isFixture = false,
  className,
}: KPICardProps) {
  return (
    <Card
      as="article"
      variant="default"
      padding="md"
      className={cn("flex h-full flex-col justify-between gap-4", className)}
    >
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
              ACCENT_RING_BG[accent]
            )}
          >
            <span className={cn("size-2 rounded-full", ACCENT_DOT[accent])} />
          </span>
          <span className="shrink-0 rounded-full border border-li-border bg-li-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-li-secondary tabular-nums">
            {referenceYear}
          </span>
        </div>

        <p className="mt-3 text-[13px] leading-snug font-semibold text-li-navy">
          {label}
        </p>

        <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5">
          <p className="li-numeric">
            {unit === "%" && value !== "Tidak tersedia" && !value.endsWith("%")
              ? `${value}%`
              : value}
          </p>
          {unit && unit !== "%" && value !== "Tidak tersedia" && (
            <span className="text-sm font-semibold text-li-secondary">
              {unit}
            </span>
          )}
        </div>

        {contextualNote && (
          <p className="mt-2.5 text-xs leading-relaxed text-li-secondary">
            {contextualNote}
          </p>
        )}
      </div>

      {(sourceLabel || isFixture) && (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-li-border-soft pt-3 font-mono text-[11px] font-medium text-li-secondary">
          {sourceLabel && <span>{sourceLabel}</span>}
          {isFixture && <Badge variant="warning">Contoh Fixture Uji</Badge>}
        </div>
      )}
    </Card>
  );
}

export { KPICard as StatCard };
