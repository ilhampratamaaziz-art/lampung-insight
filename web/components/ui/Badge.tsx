import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "gold"
  | "success"
  | "warning"
  | "error"
  | "supporting";

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly children: ReactNode;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-li-border bg-li-surface-muted text-li-secondary",
  primary: "border-li-info-border bg-li-info-bg text-li-info-fg",
  gold: "border-li-gold-border bg-li-gold-soft text-li-amber-text",
  success: "border-li-success-border bg-li-success-bg text-li-success-fg",
  warning: "border-li-warning-border bg-li-warning-bg text-li-warning-fg",
  error: "border-li-error-border bg-li-error-bg text-li-error-fg",
  supporting: "border-li-purple-border bg-li-purple-soft text-li-purple-text",
};

export function Badge({
  variant = "neutral",
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-snug",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
