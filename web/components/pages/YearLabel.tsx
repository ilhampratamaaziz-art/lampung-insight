import { Badge } from "@/components/ui";
import { getAvailableYears } from "@/lib/data";

export interface YearLabelProps {
  readonly prefix?: string;
  readonly showRange?: boolean;
  readonly className?: string;
}

/**
 * Displays the latest available observation year determined programmatically
 * from the Wave 4C Data Access Layer (never hardcoded).
 */
export function YearLabel({
  prefix = "Data Terbaru",
  showRange = true,
  className,
}: YearLabelProps) {
  const years = getAvailableYears();
  if (years.length === 0) {
    return (
      <Badge variant="warning" className={className}>
        Tahun observasi tidak tersedia
      </Badge>
    );
  }

  const firstYear = years[0];
  const latestYear = years[years.length - 1];

  return (
    <Badge variant="primary" className={className}>
      <span>
        {prefix}: {latestYear}
      </span>
      {showRange && firstYear !== undefined && latestYear !== undefined && (
        <span className="font-normal">
          · Seri {firstYear}–{latestYear}
        </span>
      )}
    </Badge>
  );
}
