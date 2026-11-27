import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StackGap = "xs" | "sm" | "md" | "lg" | "xl";

export interface StackProps {
  readonly children: ReactNode;
  readonly direction?: "vertical" | "horizontal";
  readonly gap?: StackGap;
  readonly align?: "start" | "center" | "end" | "stretch";
  readonly wrap?: boolean;
  readonly className?: string;
}

const GAP_CLASSES: Record<StackGap, string> = {
  xs: "gap-1.5",
  sm: "gap-3",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-8",
};

const ALIGN_CLASSES: Record<NonNullable<StackProps["align"]>, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

export function Stack({
  children,
  direction = "vertical",
  gap = "md",
  align = "stretch",
  wrap = false,
  className,
}: StackProps) {
  return (
    <div
      className={cn(
        "flex",
        direction === "vertical" ? "flex-col" : "flex-row",
        GAP_CLASSES[gap],
        ALIGN_CLASSES[align],
        wrap && "flex-wrap",
        className
      )}
    >
      {children}
    </div>
  );
}

export type GridColumns = 1 | 2 | 3 | 4;

export interface GridProps {
  readonly children: ReactNode;
  readonly cols?: GridColumns;
  readonly gap?: "sm" | "md" | "lg";
  readonly className?: string;
}

const COL_CLASSES: Record<GridColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

const GRID_GAP_CLASSES: Record<NonNullable<GridProps["gap"]>, string> = {
  sm: "gap-3 md:gap-4",
  md: "gap-4 md:gap-6",
  lg: "gap-6 md:gap-8",
};

export function Grid({
  children,
  cols = 3,
  gap = "md",
  className,
}: GridProps) {
  return (
    <div className={cn("grid", COL_CLASSES[cols], GRID_GAP_CLASSES[gap], className)}>
      {children}
    </div>
  );
}
