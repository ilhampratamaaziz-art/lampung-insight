import { Badge } from "@/components/ui";

export interface ChartHeaderProps {
  readonly title: string;
  readonly subtitle: string;
  readonly unitLabel: string;
  readonly periodLabel: string;
  readonly methodBadge?: string;
  readonly scaleDisclosure?: string;
}

export function ChartHeader({
  title,
  subtitle,
  unitLabel,
  periodLabel,
  methodBadge,
  scaleDisclosure,
}: ChartHeaderProps) {
  return (
    <div className="space-y-2.5 border-b border-li-border-soft pb-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="primary" className="font-mono">
          Periode: {periodLabel}
        </Badge>
        <Badge variant="gold" className="font-mono">
          Satuan: {unitLabel}
        </Badge>
        {methodBadge && <Badge variant="neutral">{methodBadge}</Badge>}
      </div>
      <div>
        <h3 className="li-h3">{title}</h3>
        <p className="mt-1 max-w-prose text-xs leading-relaxed text-li-secondary sm:text-sm">
          {subtitle}
        </p>
      </div>
      {scaleDisclosure && (
        <p className="rounded-xl border border-li-warning-border bg-li-warning-bg px-3.5 py-2 text-xs text-li-warning-fg">
          <strong>Catatan Skala:</strong> {scaleDisclosure}
        </p>
      )}
    </div>
  );
}
