import { EmptyState } from "@/components/ui";
import {
  InteractiveDataTable,
  type InteractiveDataTableRow,
} from "@/components/pages/InteractiveDataTable";
import {
  compareYears,
  formatIndicatorChange,
  formatIndicatorValue,
  getAllRegions,
  getAvailableYears,
  getIndicatorById,
  getObservation,
} from "@/lib/data";
import type { IndicatorId } from "@/types/data.types";

export interface DataTableProps {
  readonly indicatorId: IndicatorId;
  readonly caption?: string;
}

/**
 * Accessible 15-region × 5-year statistical table powered strictly by the Wave 4C DAL.
 * Computes exact source rows at build time and hydrates interactive search,
 * category filtering, and aria-sort column sorting on the client.
 */
export function DataTable({ indicatorId, caption }: DataTableProps) {
  const def = getIndicatorById(indicatorId);
  const years = getAvailableYears();
  const regions = getAllRegions();

  if (!def || years.length === 0 || regions.length === 0) {
    return (
      <EmptyState
        title="Tabel data tidak tersedia"
        description="Data indikator tidak ditemukan pada lapisan data."
      />
    );
  }

  const firstYear = years[0]!;
  const latestYear = years[years.length - 1]!;
  const tableCaption =
    caption ??
    `${def.officialName} menurut Kabupaten/Kota di Provinsi Lampung, ${firstYear}–${latestYear} (${def.displayUnit})`;

  const rows: InteractiveDataTableRow[] = regions.map((region) => {
    const yearValues: Record<
      number,
      { readonly text: string; readonly raw: number | null }
    > = {};

    for (const year of years) {
      const obs = getObservation(region.canonicalName, indicatorId, year);
      if (obs.status === "ok" && obs.record !== null) {
        yearValues[year] = {
          text: formatIndicatorValue(
            obs.record.nilai,
            indicatorId,
            obs.record.rawValuePrecision
          ),
          raw: obs.record.nilai,
        };
      } else {
        yearValues[year] = { text: "Tidak tersedia", raw: null };
      }
    }

    const changeResult = compareYears(
      region.canonicalName,
      indicatorId,
      firstYear,
      latestYear
    );

    return {
      bpsCode: region.bpsCode,
      canonicalName: region.canonicalName,
      category: region.category,
      yearValues,
      changeText:
        changeResult.status === "ok"
          ? formatIndicatorChange(changeResult.absoluteChange, indicatorId, 2)
          : "Tidak tersedia",
      changeRaw:
        changeResult.status === "ok" ? changeResult.absoluteChange : null,
    };
  });

  const sourceFooterText = `Sumber: Badan Pusat Statistik (BPS) Provinsi Lampung (domain ${def.bpsDomainId}, var_id ${def.bpsVariableId}). Nilai ditampilkan sesuai presisi desimal asli dataset tervalidasi tanpa pembulatan ulang pada lapisan data.`;

  return (
    <InteractiveDataTable
      indicatorId={indicatorId}
      rows={rows}
      years={years}
      firstYear={firstYear}
      latestYear={latestYear}
      tableCaption={tableCaption}
      sourceFooterText={sourceFooterText}
    />
  );
}
