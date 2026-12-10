import { cn } from "@/lib/cn";

export interface DividerProps {
  readonly label?: string;
  readonly className?: string;
}

function LampungTapisOrnament() {
  return (
    <svg
      aria-hidden="true"
      width="44"
      height="12"
      viewBox="0 0 44 12"
      fill="none"
      className="shrink-0"
    >
      <path d="M2 6L6 2L10 6L6 10L2 6Z" stroke="#0B2D5B" strokeOpacity="0.28" strokeWidth="1.1" />
      <path d="M16 6L22 1.5L28 6L22 10.5L16 6Z" fill="#FDF8EC" stroke="#D69A37" strokeWidth="1.25" />
      <circle cx="22" cy="6" r="1.5" fill="#0B2D5B" />
      <path d="M34 6L38 2L42 6L38 10L34 6Z" stroke="#0B2D5B" strokeOpacity="0.28" strokeWidth="1.1" />
    </svg>
  );
}

export function Divider({ label, className }: DividerProps) {
  if (!label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cn("my-6 flex items-center gap-3", className)}
      >
        <span className="h-px flex-1 bg-li-divider" aria-hidden="true" />
        <LampungTapisOrnament />
        <span className="h-px flex-1 bg-li-divider" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      role="separator"
      aria-label={label}
      className={cn("my-6 flex items-center gap-3", className)}
    >
      <span className="h-px flex-1 bg-li-divider" aria-hidden="true" />
      <span className="li-kicker">{label}</span>
      <span className="h-px flex-1 bg-li-divider" aria-hidden="true" />
    </div>
  );
}
