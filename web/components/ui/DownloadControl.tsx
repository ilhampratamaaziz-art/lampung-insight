import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";

export interface DownloadControlProps {
  readonly title: string;
  readonly formatLabel: string;
  readonly description?: string;
  readonly fileSizeLabel?: string;
  readonly attributionNote?: string;
  readonly href?: string;
  readonly disabledReason?: string;
  readonly className?: string;
}

export function DownloadControl({
  title,
  formatLabel,
  description,
  fileSizeLabel,
  attributionNote = "Wajib mencantumkan atribusi sumber resmi BPS saat memanfaatkan data.",
  href,
  disabledReason = "Berkas unduhan belum tersedia untuk rilis ini.",
  className,
}: DownloadControlProps) {
  const isAvailable = Boolean(href);

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 rounded-2xl border border-li-border bg-li-surface p-5 shadow-li-1 transition-[border-color,box-shadow] duration-200 hover:border-li-border-strong hover:shadow-li-2 sm:flex-row sm:items-center",
        className
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-heading text-sm font-bold text-li-navy">{title}</p>
          <Badge variant="primary">{formatLabel}</Badge>
          {fileSizeLabel && (
            <span className="text-xs font-medium text-li-secondary tabular-nums">
              {fileSizeLabel}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1.5 text-xs leading-relaxed text-li-secondary">
            {description}
          </p>
        )}
        <p className="mt-1.5 text-[11px] text-li-muted">{attributionNote}</p>
      </div>

      <div className="shrink-0">
        {isAvailable && href ? (
          <a
            href={href}
            download
            className="li-pressable inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-li-navy bg-li-navy px-4 text-sm font-semibold text-li-inverse shadow-li-1 hover:border-li-navy-hover hover:bg-li-navy-hover sm:w-auto"
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 3.5v9.5m0 0-3.5-3.5M10 13l3.5-3.5M4 16.5h12" />
            </svg>
            <span>Unduh {formatLabel}</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            title={disabledReason}
            aria-label={`${title} — ${disabledReason}`}
            className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-xl border border-li-border bg-li-surface-muted px-4 text-sm font-medium text-li-secondary opacity-70 sm:w-auto"
          >
            Belum Tersedia
          </button>
        )}
      </div>
    </div>
  );
}
