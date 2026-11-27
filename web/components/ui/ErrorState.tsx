import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ErrorStateProps {
  readonly title?: string;
  readonly description: string;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function ErrorState({
  title = "Komponen sementara tidak dapat ditampilkan",
  description,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-3.5 rounded-2xl border border-li-error-border bg-li-error-bg p-5 text-li-error-fg sm:p-6",
        className
      )}
    >
      <div>
        <p className="flex items-center gap-2 font-heading text-base font-bold">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full bg-li-error-fg"
          />
          <span>{title}</span>
        </p>
        <p className="mt-1.5 pl-4.5 text-sm leading-relaxed">{description}</p>
      </div>
      {action && <div className="pl-4.5">{action}</div>}
    </div>
  );
}
