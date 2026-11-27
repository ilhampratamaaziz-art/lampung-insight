import { cn } from "@/lib/cn";
import { OFFICIAL_BPS_SOURCES, WILKERSTAT_DISCLAIMER } from "@/config/site.config";
import { AppLink } from "@/components/ui/AppLink";

export interface SourceAttributionProps {
  readonly sourceText?: string;
  readonly referencePeriod?: string;
  readonly includeWilkerstatDisclaimer?: boolean;
  readonly className?: string;
}

export function SourceAttribution({
  sourceText = "Sumber data: Badan Pusat Statistik (BPS) Provinsi Lampung — disajikan secara independen oleh Lampung Insight tanpa dukungan kelembagaan resmi BPS.",
  referencePeriod,
  includeWilkerstatDisclaimer = false,
  className,
}: SourceAttributionProps) {
  return (
    <aside
      aria-label="Atribusi sumber data"
      className={cn(
        "rounded-2xl border border-li-border bg-li-surface px-5 py-4 text-xs leading-relaxed text-li-secondary shadow-li-1",
        className
      )}
    >
      <p>
        <strong className="font-semibold text-li-navy">Atribusi Sumber:</strong>{" "}
        {sourceText}
        {referencePeriod ? ` · Periode referensi: ${referencePeriod}.` : ""}
      </p>
      {includeWilkerstatDisclaimer && (
        <p className="mt-1.5 text-li-warning-fg">
          <strong className="font-semibold">Catatan Geografis:</strong>{" "}
          {WILKERSTAT_DISCLAIMER}
        </p>
      )}
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        <AppLink href={OFFICIAL_BPS_SOURCES.bpsLampung.href} external>
          Portal BPS Lampung
        </AppLink>
        <AppLink href={OFFICIAL_BPS_SOURCES.bpsTerms.href} external>
          Ketentuan Penggunaan BPS
        </AppLink>
      </p>
    </aside>
  );
}
