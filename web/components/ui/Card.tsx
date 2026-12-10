import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { IndicatorAccent } from "@/types/ui.types";

export type CardVariant =
  | "default"
  | "elevated"
  | "interactive"
  | "bordered"
  | "muted";

export interface CardProps {
  readonly children: ReactNode;
  readonly variant?: CardVariant;
  readonly accent?: IndicatorAccent;
  readonly padding?: "sm" | "md" | "lg";
  readonly as?: ElementType;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "border border-li-border bg-li-surface shadow-li-1",
  elevated:
    "border border-li-border bg-li-surface shadow-li-1 transition-[border-color,box-shadow] duration-200 ease-out hover:border-li-border-strong hover:shadow-li-2",
  interactive:
    "li-card-hover-bar border border-li-border bg-li-surface shadow-li-1 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-li-border-strong hover:shadow-li-2",
  bordered: "border border-li-border-strong bg-li-surface",
  muted: "border border-li-border-soft bg-li-surface-muted",
};

const ACCENT_CLASSES: Record<IndicatorAccent, string> = {
  navy: "border-t-2 border-t-li-navy",
  poverty: "border-t-2 border-t-li-blue",
  education: "border-t-2 border-t-li-green",
  health: "border-t-2 border-t-li-amber",
};

const PADDING_CLASSES: Record<NonNullable<CardProps["padding"]>, string> = {
  sm: "p-4 sm:p-5",
  md: "p-5 md:p-6",
  lg: "p-4 sm:p-6 md:p-7",
};

export function Card({
  children,
  variant = "default",
  accent,
  padding = "md",
  as: Component = "div",
  className,
}: CardProps) {
  return (
    <Component
      className={cn(
        "rounded-2xl",
        VARIANT_CLASSES[variant],
        accent && ACCENT_CLASSES[accent],
        PADDING_CLASSES[padding],
        className
      )}
    >
      {children}
    </Component>
  );
}
