import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import type { BreadcrumbItem, IndicatorAccent } from "@/types/ui.types";

export interface PageHeaderProps {
  readonly title: ReactNode;
  readonly description?: string;
  readonly breadcrumb?: readonly BreadcrumbItem[];
  readonly contextLabel?: string;
  readonly accent?: IndicatorAccent;
  readonly actions?: ReactNode;
  readonly compact?: boolean;
  readonly className?: string;
}

const ACCENT_DOT_CLASSES: Record<IndicatorAccent, string> = {
  navy: "bg-li-navy",
  poverty: "bg-li-blue",
  education: "bg-li-green",
  health: "bg-li-amber",
};

const CONTEXT_PILL_CLASSES: Record<IndicatorAccent, string> = {
  navy: "border-li-info-border bg-li-soft-blue text-li-navy",
  poverty: "border-li-info-border bg-li-soft-blue text-li-blue-text",
  education: "border-li-success-border bg-li-green-soft text-li-green-text",
  health: "border-li-warning-border bg-li-amber-soft text-li-amber-text",
};

export function PageHeader({
  title,
  description,
  breadcrumb,
  contextLabel,
  accent = "navy",
  actions,
  compact = false,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        compact ? "py-3.5 md:py-4" : "pb-7 pt-7 md:pb-9 md:pt-10",
        className
      )}
    >
      {breadcrumb && breadcrumb.length > 0 && (
        <Breadcrumb
          items={breadcrumb}
          className={compact ? "mb-2" : "mb-3.5"}
        />
      )}
      <div
        className={cn(
          "flex flex-col md:flex-row md:items-end md:justify-between",
          compact ? "gap-3" : "gap-5"
        )}
      >
        <div className={compact ? "max-w-3xl" : "max-w-2xl"}>
          {contextLabel && (
            <p
              className={cn(
                compact ? "mb-1.5" : "mb-2.5",
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                CONTEXT_PILL_CLASSES[accent]
              )}
            >
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", ACCENT_DOT_CLASSES[accent])}
              />
              <span>{contextLabel}</span>
            </p>
          )}
          <h1
            className={cn(
              compact
                ? "font-heading text-2xl leading-tight font-bold tracking-tight text-li-navy sm:text-[1.875rem]"
                : "li-h1",
              "text-balance"
            )}
          >
            {title}
          </h1>
          {description && (
            <p
              className={cn(
                compact
                  ? "mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm"
                  : "mt-3 li-body-lg text-li-secondary"
              )}
            >
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
