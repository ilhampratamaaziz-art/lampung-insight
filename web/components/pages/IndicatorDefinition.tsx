import { Badge, Card } from "@/components/ui";
import { getIndicatorById, getIndicatorProvenance } from "@/lib/data";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface IndicatorDefinitionProps {
  readonly indicatorId: IndicatorId;
  readonly accent: IndicatorAccent;
  readonly plainLanguageExplanation: string;
}

export function IndicatorDefinition({
  indicatorId,
  accent,
  plainLanguageExplanation,
}: IndicatorDefinitionProps) {
  const def = getIndicatorById(indicatorId);
  const prov = getIndicatorProvenance(indicatorId);

  if (!def || !prov) {
    return null;
  }

  return (
    <Card accent={accent} padding="lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold">Definisi Resmi BPS</Badge>
          <Badge variant="neutral" className="font-mono">
            Kode Indikator: {def.id}
          </Badge>
          <Badge variant="neutral" className="font-mono">
            BPS var_id={def.bpsVariableId}
          </Badge>
        </div>
        <Badge variant="success">Sumber: Tabel Resmi BPS</Badge>
      </div>

      <h3 className="mt-4 li-h3">{def.officialName}</h3>
      <p className="mt-2 max-w-prose li-body text-li-text">
        {plainLanguageExplanation}
      </p>

      <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-li-border-soft pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-3">
          <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
            Satuan
          </dt>
          <dd className="mt-1 text-sm font-semibold text-li-navy">
            {def.displayUnit} ({def.sourceUnit})
          </dd>
        </div>
        <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-3">
          <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
            Periode Referensi
          </dt>
          <dd className="mt-1 text-sm font-semibold text-li-navy">
            {def.referencePeriod}
          </dd>
        </div>
        <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-3">
          <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
            Cakupan Observasi
          </dt>
          <dd className="mt-1 text-sm font-semibold text-li-navy tabular-nums">
            {prov.observationCount} observasi (15 kab/kota ×{" "}
            {prov.yearsCovered.length} tahun)
          </dd>
        </div>
        <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-3">
          <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
            Domain &amp; Variabel BPS
          </dt>
          <dd className="mt-1 font-mono text-[13px] font-semibold text-li-navy tabular-nums">
            Domain {def.bpsDomainId} · var_id {def.bpsVariableId}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-xl border border-li-border bg-li-surface-muted/75 px-4 py-3.5 text-xs leading-relaxed text-li-secondary">
        <p>
          <strong className="font-semibold text-li-navy">Metodologi:</strong>{" "}
          {def.methodology}
        </p>
        <p className="mt-1.5">
          <strong className="font-semibold text-li-navy">
            Batas Substitusi:
          </strong>{" "}
          {prov.methodologicalGuardrail}
        </p>
      </div>
    </Card>
  );
}
