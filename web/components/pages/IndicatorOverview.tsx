import { EmptyState, KPICard, StaggerGroup, StaggerItem } from "@/components/ui";
import {
  formatIdNumber,
  formatIndicatorChange,
  formatIndicatorNumeric,
  getAvailableYears,
  getIndicatorById,
  getObservationsByIndicatorAndYear,
  summarizeObservations,
} from "@/lib/data";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface IndicatorOverviewProps {
  readonly indicatorId: IndicatorId;
  readonly accent: IndicatorAccent;
  readonly periodBadgeLabel: string;
}

export function IndicatorOverview({
  indicatorId,
  accent,
  periodBadgeLabel,
}: IndicatorOverviewProps) {
  const definition = getIndicatorById(indicatorId);
  const years = getAvailableYears();
  const firstYear = years[0];
  const latestYear = years[years.length - 1];

  if (!definition || firstYear === undefined || latestYear === undefined) {
    return (
      <EmptyState
        title="Ringkasan indikator tidak tersedia"
        description="Dataset tidak memuat cakupan tahun yang diperlukan untuk menyusun ringkasan indikator."
      />
    );
  }

  const latestResult = getObservationsByIndicatorAndYear(
    indicatorId,
    latestYear
  );
  const firstResult = getObservationsByIndicatorAndYear(indicatorId, firstYear);

  if (latestResult.status !== "ok" || latestResult.data.length === 0) {
    return (
      <EmptyState
        title={`Data tahun ${latestYear} tidak tersedia`}
        description={
          latestResult.message ??
          "Observasi terbaru tidak ditemukan pada lapisan data."
        }
      />
    );
  }

  const latestStats = summarizeObservations(latestResult.data);
  const firstStats =
    firstResult.status === "ok"
      ? summarizeObservations(firstResult.data)
      : null;

  const meanDelta =
    latestStats.mean !== null && firstStats?.mean !== null && firstStats !== null
      ? Number((latestStats.mean - firstStats.mean).toFixed(6))
      : null;

  const minRecord = latestResult.data.find((r) => r.nilai === latestStats.min);
  const maxRecord = latestResult.data.find((r) => r.nilai === latestStats.max);

  const displayUnit = definition.displayUnit;
  const meanValueText =
    latestStats.mean !== null
      ? formatIdNumber(latestStats.mean, 2)
      : "Tidak tersedia";
  const gapUnitShort = indicatorId === "kemiskinan" ? "pp" : "Tahun";

  return (
    <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StaggerItem index={0} stepMs={80}>
        <KPICard
          label="Rata-rata 15 Kab/Kota"
          value={meanValueText}
          unit={displayUnit}
          referenceYear={`Tahun ${latestYear}`}
          contextualNote={`Rata-rata sederhana ${latestStats.validCount} kabupaten/kota (bukan agregat provinsi berbobot penduduk). ${
            meanDelta !== null
              ? `Perubahan rata-rata ${firstYear}–${latestYear}: ${formatIndicatorChange(meanDelta, indicatorId, 2)}.`
              : ""
          }`}
          sourceLabel={`BPS var_id=${definition.bpsVariableId} · ${periodBadgeLabel}`}
          accent={accent}
        />
      </StaggerItem>

      <StaggerItem index={1} stepMs={80}>
        <KPICard
          label="Nilai Terendah Wilayah"
          value={
            minRecord
              ? formatIndicatorNumeric(
                  minRecord.nilai,
                  indicatorId,
                  minRecord.rawValuePrecision
                )
              : "Tidak tersedia"
          }
          unit={minRecord ? displayUnit : undefined}
          referenceYear={`Tahun ${latestYear}`}
          contextualNote={
            latestStats.minRegions.length > 0
              ? `Wilayah terendah: ${latestStats.minRegions.join(", ")}.`
              : "Wilayah terendah tidak tersedia."
          }
          sourceLabel={
            indicatorId === "kemiskinan"
              ? "Posisi terendah = peringkat 1 kemiskinan"
              : `Posisi terendah di antara ${latestStats.validCount} wilayah`
          }
          accent={accent}
        />
      </StaggerItem>

      <StaggerItem index={2} stepMs={80}>
        <KPICard
          label="Nilai Tertinggi Wilayah"
          value={
            maxRecord
              ? formatIndicatorNumeric(
                  maxRecord.nilai,
                  indicatorId,
                  maxRecord.rawValuePrecision
                )
              : "Tidak tersedia"
          }
          unit={maxRecord ? displayUnit : undefined}
          referenceYear={`Tahun ${latestYear}`}
          contextualNote={
            latestStats.maxRegions.length > 0
              ? `Wilayah tertinggi: ${latestStats.maxRegions.join(", ")}.`
              : "Wilayah tertinggi tidak tersedia."
          }
          sourceLabel={
            indicatorId === "kemiskinan"
              ? "Posisi tertinggi = beban kemiskinan terbesar"
              : "Posisi tertinggi = capaian teratas"
          }
          accent={accent}
        />
      </StaggerItem>

      <StaggerItem index={3} stepMs={80}>
        <KPICard
          label="Rentang Antarwilayah (Gap)"
          value={
            latestStats.range !== null
              ? formatIdNumber(latestStats.range, 2)
              : "Tidak tersedia"
          }
          unit={latestStats.range !== null ? gapUnitShort : undefined}
          referenceYear={`Tahun ${latestYear}`}
          contextualNote={`Selisih maksimum minus minimum pada tahun ${latestYear}${
            firstStats?.range !== null && firstStats !== null
              ? ` (dibandingkan ${formatIdNumber(firstStats.range, 2)} ${gapUnitShort} pada ${firstYear}).`
              : "."
          }`}
          sourceLabel="Rentang deskriptif (bukan indeks ketimpangan)"
          accent="navy"
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
