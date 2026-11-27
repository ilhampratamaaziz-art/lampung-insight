import { cn } from "@/lib/cn";

export type SkeletonVariant = "text" | "card" | "chart" | "map" | "table";

export interface SkeletonProps {
  readonly variant?: SkeletonVariant;
  readonly label?: string;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded",
  card: "h-36 w-full rounded-xl",
  chart: "h-72 w-full rounded-xl",
  map: "h-80 w-full rounded-xl",
  table: "h-56 w-full rounded-xl",
};

export function Skeleton({
  variant = "text",
  label = "Memuat konten...",
  className,
}: SkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(
        "animate-pulse border border-li-border bg-li-surface-muted",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}
