import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ComponentSize } from "@/types/ui.types";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ComponentSize;
  readonly loading?: boolean;
  readonly loadingLabel?: string;
  readonly fullWidth?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-li-navy bg-li-navy text-li-inverse shadow-li-1 hover:border-li-navy-hover hover:bg-li-navy-hover hover:shadow-li-2",
  secondary:
    "border border-li-border-strong bg-li-surface text-li-navy shadow-li-1 hover:border-li-navy hover:bg-li-surface-muted",
  outline:
    "border border-li-border bg-li-surface text-li-text hover:border-li-navy hover:bg-li-canvas hover:text-li-navy",
  ghost:
    "border border-transparent bg-transparent text-li-blue-text hover:bg-li-blue-soft hover:text-li-navy",
  destructive:
    "border border-li-error-fg bg-li-error-fg text-li-inverse hover:opacity-92",
};

const SIZE_CLASSES: Record<ComponentSize, string> = {
  sm: "min-h-11 px-4 text-xs sm:min-h-10",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-sm sm:text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel = "Memproses...",
  fullWidth = false,
  disabled = false,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "li-pressable inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold",
        "disabled:cursor-not-allowed disabled:opacity-45",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className
      )}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      <span>{loading ? loadingLabel : children}</span>
    </button>
  );
}

export function PrimaryButton(props: Omit<ButtonProps, "variant">) {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props: Omit<ButtonProps, "variant">) {
  return <Button variant="secondary" {...props} />;
}
