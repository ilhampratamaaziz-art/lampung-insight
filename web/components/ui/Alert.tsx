import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps {
  readonly variant?: AlertVariant;
  readonly title?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  info: "border-li-info-border bg-li-info-bg text-li-info-fg",
  success: "border-li-success-border bg-li-success-bg text-li-success-fg",
  warning: "border-li-warning-border bg-li-warning-bg text-li-warning-fg",
  error: "border-li-error-border bg-li-error-bg text-li-error-fg",
};

const ICON_DOT_CLASSES: Record<AlertVariant, string> = {
  info: "bg-li-blue-text",
  success: "bg-li-green",
  warning: "bg-li-amber-text",
  error: "bg-li-error-fg",
};

const VARIANT_PREFIX: Record<AlertVariant, string> = {
  info: "Informasi",
  success: "Berhasil",
  warning: "Catatan Penting",
  error: "Kendala",
};

export function Alert({
  variant = "info",
  title,
  children,
  className,
}: AlertProps) {
  const role = variant === "error" ? "alert" : "status";

  return (
    <div
      role={role}
      className={cn(
        "rounded-2xl border p-4 text-sm leading-relaxed sm:px-5",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      <p className="flex items-center gap-2 font-heading text-sm font-bold">
        <span
          aria-hidden="true"
          className={cn("size-2 shrink-0 rounded-full", ICON_DOT_CLASSES[variant])}
        />
        <span>{title ?? VARIANT_PREFIX[variant]}</span>
      </p>
      <div className="mt-1.5 pl-4 text-sm leading-relaxed">{children}</div>
    </div>
  );
}
