import { cn } from "@/lib/cn";

export interface DividerProps {
  readonly label?: string;
  readonly className?: string;
}

export function Divider({ label, className }: DividerProps) {
  if (!label) {
    return (
      <hr
        className={cn("my-6 border-0 border-t border-li-border", className)}
      />
    );
  }

  return (
    <div
      role="separator"
      aria-label={label}
      className={cn("my-6 flex items-center gap-3", className)}
    >
      <span className="h-px flex-1 bg-li-border" aria-hidden="true" />
      <span className="text-xs font-medium text-li-secondary">{label}</span>
      <span className="h-px flex-1 bg-li-border" aria-hidden="true" />
    </div>
  );
}
