import { AppLink, SourceAttribution } from "@/components/ui";
import { getIndicatorProvenance } from "@/lib/data";
import type { IndicatorId } from "@/types/data.types";

export interface DataSourceNoteProps {
  readonly indicatorId?: IndicatorId;
  readonly includeWilkerstatDisclaimer?: boolean;
}

export function DataSourceNote({
  indicatorId,
  includeWilkerstatDisclaimer = false,
}: DataSourceNoteProps) {
  const prov = indicatorId ? getIndicatorProvenance(indicatorId) : null;

  if (!prov) {
    return (
      <SourceAttribution
        referencePeriod="2021–2025 (snapshot tervalidasi)"
        includeWilkerstatDisclaimer={includeWilkerstatDisclaimer}
      />
    );
  }

  return (
    <div className="space-y-3">
      <SourceAttribution
        sourceText={`${prov.source.provincialOffice} (${prov.source.platform}, domain ${prov.domainId}, var_id=${prov.variableId}) — "${prov.source.officialTableName}". Disajikan secara independen oleh Lampung Insight tanpa afiliasi resmi BPS.`}
        referencePeriod={`${prov.yearsCovered[0]}–${prov.yearsCovered[prov.yearsCovered.length - 1]} (${prov.referencePeriod}) · Ekstraksi ${prov.source.retrievalDate}`}
        includeWilkerstatDisclaimer={includeWilkerstatDisclaimer}
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-li-secondary">
        <AppLink href={prov.source.officialComparisonUrl} external>
          Rujukan Tabel/Publikasi Resmi BPS
        </AppLink>
        <AppLink href={prov.source.documentationUrl} external>
          Dokumentasi BPS Web API
        </AppLink>
        <AppLink href="/metodologi/">Lihat Metodologi Lengkap</AppLink>
      </div>
    </div>
  );
}
