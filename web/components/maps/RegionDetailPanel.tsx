"use client";

import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { MiniSparkline } from "@/components/ui/MiniSparkline";
import { formatIdNumber } from "@/lib/data/formatters";
import type { IndicatorId } from "@/types/data.types";
import {
  MAP_INDICATOR_CONFIGS,
  MAP_INDICATOR_ORDER,
  formatMapChangeId,
  formatMapValueId,
} from "@/lib/maps/map-config";
import type {
  MapIndicator2025Summary,
  MapRegion2025Record,
} from "@/lib/maps/map-data";

export interface RegionDetailPanelProps {
  readonly indicatorId: IndicatorId;
  readonly selectedRegion: MapRegion2025Record | null;
  readonly activeSummary: MapIndicator2025Summary;
  readonly onFocusSelected: () => void;
  readonly onClearSelection: () => void;
}

/**
 * Right-hand Swiss Editorial Summary & Region Detail Panel for `/peta-interaktif/`.
 * Matches the reference image's "Ringkasan Data" card when no region is selected,
 * and smoothly reveals full 3-indicator regional detail + 2021–2025 sparkline on click.
 */
export function RegionDetailPanel({
  indicatorId,
  selectedRegion,
  activeSummary,
  onFocusSelected,
  onClearSelection,
}: RegionDetailPanelProps) {
  const activeCfg = MAP_INDICATOR_CONFIGS[indicatorId];

  // State 2: No Region Selected — Reference-Aligned "Ringkasan Data" Editorial Panel
  if (!selectedRegion) {
    const maxVal = activeSummary.max2025 || 1;
    const minBarPct = Math.max(
      18,
      Math.min(100, Math.round((activeSummary.min2025 / maxVal) * 100))
    );

    return (
      <div aria-live="polite" className="space-y-4">
        <Card padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-sm font-bold text-li-navy">
              Ringkasan Data
            </p>
            <Badge variant="primary">2025 · {activeCfg.shortLabel}</Badge>
          </div>

          {/* Primary Provincial Simple-Mean Highlight */}
          <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4">
            <p className="font-heading text-3xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-[2.15rem]">
              {formatMapValueId(activeSummary.mean2025, activeCfg.displayUnit)}
            </p>
            <p className="mt-1.5 text-xs font-semibold text-li-text">
              Rata-rata 15 Kab/Kota · {activeCfg.officialName} (2025)
            </p>
            <p className="mt-1 text-[11px] text-li-secondary tabular-nums">
              Rentang (Gap Maks − Min):{" "}
              <strong className="font-semibold text-li-navy">
                {formatIdNumber(activeSummary.gap2025, 2)}{" "}
                {activeCfg.changeUnitShort}
              </strong>
            </p>
          </div>

          {/* Highest & Lowest Region Visual Comparison Bars */}
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-li-border-soft bg-li-surface p-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-semibold text-li-secondary">
                  Wilayah Tertinggi
                </span>
                <span className="font-heading text-sm font-bold text-li-navy tabular-nums">
                  {formatMapValueId(activeSummary.max2025, activeCfg.displayUnit)}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-bold text-li-navy">
                {activeSummary.maxRegion}
              </p>
              <div
                aria-hidden="true"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-li-soft-blue"
              >
                <div className="h-full w-full rounded-full bg-li-navy-hover" />
              </div>
            </div>

            <div className="rounded-xl border border-li-border-soft bg-li-surface p-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-semibold text-li-secondary">
                  Wilayah Terendah
                </span>
                <span className="font-heading text-sm font-bold text-li-navy tabular-nums">
                  {formatMapValueId(activeSummary.min2025, activeCfg.displayUnit)}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-bold text-li-navy">
                {activeSummary.minRegion}
              </p>
              <div
                aria-hidden="true"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-li-soft-blue"
              >
                <div
                  className="h-full rounded-full bg-li-blue-accent"
                  style={{ width: `${minBarPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-li-border-soft pt-3.5">
            <h3 className="font-heading text-sm font-bold text-li-navy">
              Pilih Kabupaten/Kota pada Peta
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-li-secondary">
              Klik salah satu dari 15 poligon pada peta, gunakan daftar wilayah,
              atau buka tab <strong>Tabel 15 Wilayah</strong> untuk melihat
              profil lengkap ketiga indikator BPS dan tren 2021–2025.
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-li-muted">
              Rata-rata adalah rata-rata aritmetika sederhana 15 kabupaten/kota
              (bukan agregat provinsi berbobot penduduk).
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const activeProfile = selectedRegion.indicators[indicatorId];
  const otherIndicators = MAP_INDICATOR_ORDER.filter((id) => id !== indicatorId);
  const accentColor =
    indicatorId === "kemiskinan"
      ? "#1976D2"
      : indicatorId === "rls"
        ? "#10B981"
        : "#F59E0B";

  return (
    <div aria-live="polite" className="space-y-4">
      <Card
        padding="md"
        accent={
          indicatorId === "kemiskinan"
            ? "poverty"
            : indicatorId === "rls"
              ? "education"
              : "health"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral">BPS {selectedRegion.kodeWilayah}</Badge>
              <Badge variant="neutral">
                PUM {selectedRegion.kodeKemendagriPum}
              </Badge>
              <Badge variant="primary">{selectedRegion.kategori}</Badge>
            </div>
            <h3 className="mt-2.5 li-h3">{selectedRegion.namaAdministratif}</h3>
          </div>
        </div>

        {/* Action Buttons: Focus on Map + Reset */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onFocusSelected}
            className="li-pressable inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-li-navy bg-li-navy px-3.5 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
          >
            Fokus ke Wilayah
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="li-pressable inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-li-border-strong bg-li-surface px-3.5 text-xs font-semibold text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
          >
            Reset Pilihan
          </button>
        </div>

        {/* Highlighted Active Indicator 2025 */}
        <div className="mt-4 rounded-xl border border-li-border-soft bg-li-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-li-navy">
              {activeCfg.officialName} (2025)
            </span>
            <span
              className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: activeProfile.classColor,
                color: activeProfile.classTextColor,
              }}
            >
              {activeProfile.classId}
            </span>
          </div>

          <p className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-li-navy tabular-nums">
            {formatMapValueId(
              activeProfile.value2025,
              activeCfg.displayUnit,
              activeProfile.rawPrecision2025
            )}
          </p>

          <dl className="mt-3 space-y-1.5 text-xs text-li-secondary">
            <div className="flex justify-between gap-2">
              <dt>Peringkat Deskriptif 2025:</dt>
              <dd className="font-semibold text-li-navy tabular-nums">
                #{activeProfile.rank2025} dari 15
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>Kelas Fisher–Jenks:</dt>
              <dd className="font-semibold text-li-navy tabular-nums">
                {activeProfile.classId} ({activeProfile.classRangeLabel})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>Perubahan 2021–2025:</dt>
              <dd className="font-semibold text-li-navy tabular-nums">
                {formatMapChangeId(
                  activeProfile.change2021To2025,
                  activeCfg.changeUnitShort
                )}
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 border-t border-li-divider pt-2 text-[11px] text-li-secondary">
            {activeCfg.rankDirectionNote}. Peringkat bersifat deskriptif
            indikator tunggal, bukan skor komposit.
          </p>
        </div>

        {/* 2021–2025 Mini Sparkline */}
        {activeProfile.series.length >= 2 && (
          <div className="mt-3.5">
            {(() => {
              const first = activeProfile.series[0]!;
              const last =
                activeProfile.series[activeProfile.series.length - 1]!;
              const firstFmt = formatMapValueId(
                first.value,
                activeCfg.displayUnit,
                first.rawPrecision
              );
              const lastFmt = formatMapValueId(
                last.value,
                activeCfg.displayUnit,
                last.rawPrecision
              );
              return (
                <MiniSparkline
                  variant="detailed"
                  series={activeProfile.series}
                  strokeColor={accentColor}
                  headerTitle={`Lintasan ${first.year}–${last.year}`}
                  headerRangeLabel={`${firstFmt} → ${lastFmt}`}
                  ariaLabel={`Sparkline tren ${first.year} sampai ${last.year}: dari ${firstFmt} menjadi ${lastFmt}`}
                />
              );
            })()}
          </div>
        )}

        {/* Profile of the Other Two Indicators (2025) */}
        <div className="mt-4 space-y-2 border-t border-li-border-soft pt-3.5">
          <p className="text-xs font-semibold text-li-navy">
            Profil 2 Indikator Lainnya (Tahun 2025)
          </p>
          {otherIndicators.map((indId) => {
            const cfg = MAP_INDICATOR_CONFIGS[indId];
            const prof = selectedRegion.indicators[indId];
            return (
              <div
                key={indId}
                className="flex items-center justify-between gap-2 rounded-xl border border-li-border-soft bg-li-surface px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-li-navy">
                    {cfg.shortLabel}
                  </p>
                  <p className="text-[11px] text-li-secondary tabular-nums">
                    Kelas {prof.classId} · Peringkat #{prof.rank2025}/15
                  </p>
                </div>
                <p className="shrink-0 font-heading text-sm font-bold text-li-navy tabular-nums">
                  {formatMapValueId(
                    prof.value2025,
                    cfg.displayUnit,
                    prof.rawPrecision2025
                  )}
                </p>
              </div>
            );
          })}
        </div>

        {/* Source & Next Exploration Links */}
        <div className="mt-4 space-y-2 border-t border-li-border-soft pt-3 text-[11px] text-li-secondary">
          <p>
            <strong className="font-semibold text-li-navy">Sumber:</strong>{" "}
            {activeProfile.source} · Tahun 2025.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
            <Link
              href={`/${activeCfg.routeSlug}/`}
              prefetch={false}
              className="inline-flex min-h-11 items-center text-li-blue-text hover:text-li-navy hover:underline"
            >
              Detail {activeCfg.shortLabel} →
            </Link>
            <Link
              href="/analisis-data/"
              prefetch={false}
              className="inline-flex min-h-11 items-center text-li-blue-text hover:text-li-navy hover:underline"
            >
              Buka Analisis Data →
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
