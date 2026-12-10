"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Alert, Badge, Card, Tabs } from "@/components/ui";
import { SPATIAL_INSIGHT_BY_INDICATOR } from "@/config/insights-recommendations.config";
import { WILKERSTAT_DISCLAIMER } from "@/config/site.config";
import type { IndicatorId, RegionCode } from "@/types/data.types";
import {
  MAP_INDICATOR_CONFIGS,
  MAP_INDICATOR_ORDER,
  MAP_YEAR_OPTIONS,
  QUICK_FOCUS_REGION_CODES,
  buildMapQueryUrl,
  formatMapValueId,
  parseMapSearchParams,
  type FisherJenksClassId,
} from "@/lib/maps/map-config";
import type {
  InteractiveMap2025Payload,
  MapRegion2025Record,
} from "@/lib/maps/map-data";
import { FisherJenksLegend } from "@/components/maps/FisherJenksLegend";
import { MapLoadingState } from "@/components/maps/MapStates";
import { RegionDetailPanel } from "@/components/maps/RegionDetailPanel";

const LeafletMapCanvas = dynamic(
  () => import("@/components/maps/LeafletMapCanvas"),
  {
    ssr: false,
    loading: () => <MapLoadingState />,
  }
);

export interface InteractiveMapExplorerProps {
  readonly data: InteractiveMap2025Payload;
}

type SortKey = "rank" | "value" | "name";

interface MapNoticeState {
  readonly title: string;
  readonly message: string;
}

const HISTORICAL_YEAR_NOTICE: MapNoticeState = {
  title: "Cakupan Peta Geospasial — Referensi Tahun 2025",
  message:
    "Peta interaktif ini menggunakan data batas wilayah resmi BPS (BPS Wilkerstat 2025 Periode 1) untuk tahun 2025 saja. Cakupan batas geografis historis 2021–2024 belum tersedia di peta; data historis 2021–2024 tersedia lengkap pada grafik dan tabel di halaman Indikator serta Analisis Data.",
};

const INVALID_URL_NOTICE: MapNoticeState = {
  title: "Informasi Parameter Tautan Peta",
  message:
    "Parameter wilayah atau indikator pada tautan tidak dikenali; menampilkan tampilan default Kemiskinan 2025.",
};

export function InteractiveMapExplorer({ data }: InteractiveMapExplorerProps) {
  const regionSelectId = useId();

  const [indicatorId, setIndicatorId] = useState<IndicatorId>("kemiskinan");
  const [selectedRegionCode, setSelectedRegionCode] =
    useState<RegionCode | null>(null);
  const [activeClassFilter, setActiveClassFilter] =
    useState<FisherJenksClassId | null>(null);
  const [activePanelTab, setActivePanelTab] = useState<string>("detail");
  const [sortBy, setSortBy] = useState<SortKey>("rank");
  const [focusNonce, setFocusNonce] = useState<number>(0);
  const [mapNotice, setMapNotice] = useState<MapNoticeState | null>(null);
  const [mapReadyToMount, setMapReadyToMount] = useState<boolean>(false);
  const mapViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mapReadyToMount) return undefined;
    const node = mapViewportRef.current;
    let rafId: number | null = null;
    const triggerMount = () => {
      rafId = window.requestAnimationFrame(() => setMapReadyToMount(true));
    };

    if (!node || typeof IntersectionObserver === "undefined") {
      triggerMount();
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          triggerMount();
        }
      },
      { rootMargin: "40px" }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [mapReadyToMount]);

  const regionsByCode = useMemo(() => {
    const rec: Record<string, MapRegion2025Record> = {};
    for (const r of data.regions) {
      rec[r.kodeWilayah] = r;
    }
    return rec;
  }, [data.regions]);

  const applyUrlSearchToState = useCallback(
    (search: string) => {
      const parsed = parseMapSearchParams(search, data.regions);
      setIndicatorId(parsed.indicatorId);
      setSelectedRegionCode(parsed.selectedRegionCode);
      setActiveClassFilter(null);
      if (parsed.selectedRegionCode) {
        setActivePanelTab("detail");
      }
      if (parsed.noticeType === "historical_year") {
        setMapNotice(HISTORICAL_YEAR_NOTICE);
      } else if (parsed.noticeType === "invalid_url") {
        setMapNotice(INVALID_URL_NOTICE);
      } else {
        setMapNotice(null);
      }
    },
    [data.regions]
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let rafId: number | null = null;
    if (window.location.search) {
      rafId = window.requestAnimationFrame(() => {
        applyUrlSearchToState(window.location.search);
      });
    }

    const handlePopState = () => {
      applyUrlSearchToState(window.location.search);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [applyUrlSearchToState]);

  const pushMapUrlState = useCallback(
    (nextIndicator: IndicatorId, nextRegion: RegionCode | null) => {
      if (typeof window === "undefined") return;
      const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const nextFull = buildMapQueryUrl(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        nextIndicator,
        nextRegion
      );
      if (nextFull !== currentFull) {
        window.history.pushState(null, "", nextFull);
      }
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedRegionCode(null);
        setActiveClassFilter(null);
        pushMapUrlState(indicatorId, null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [indicatorId, pushMapUrlState]);

  const handleSelectIndicator = useCallback(
    (nextId: IndicatorId) => {
      setMapReadyToMount(true);
      setIndicatorId(nextId);
      setActiveClassFilter(null);
      setMapNotice(null);
      pushMapUrlState(nextId, selectedRegionCode);
    },
    [selectedRegionCode, pushMapUrlState]
  );

  const handleSelectRegion = useCallback(
    (code: RegionCode, shouldFocus = false) => {
      setMapReadyToMount(true);
      setSelectedRegionCode(code);
      setActivePanelTab("detail");
      setMapNotice(null);
      pushMapUrlState(indicatorId, code);
      if (shouldFocus) {
        setFocusNonce((n) => n + 1);
      }
    },
    [indicatorId, pushMapUrlState]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedRegionCode(null);
    setActiveClassFilter(null);
    pushMapUrlState(indicatorId, null);
  }, [indicatorId, pushMapUrlState]);

  const handleFocusSelected = useCallback(() => {
    if (selectedRegionCode) {
      setFocusNonce((n) => n + 1);
    }
  }, [selectedRegionCode]);

  const activeCfg = MAP_INDICATOR_CONFIGS[indicatorId];
  const activeSummary = data.indicatorSummaries[indicatorId];
  const selectedRegion = selectedRegionCode
    ? regionsByCode[selectedRegionCode] ?? null
    : null;

  const sortedRegions = useMemo(() => {
    const list = [...data.regions];
    if (sortBy === "name") {
      return list.sort((a, b) =>
        a.kabupatenKota.localeCompare(b.kabupatenKota, "id-ID")
      );
    }
    if (sortBy === "value") {
      return list.sort(
        (a, b) =>
          b.indicators[indicatorId].value2025 -
          a.indicators[indicatorId].value2025
      );
    }
    return list.sort(
      (a, b) =>
        a.indicators[indicatorId].rank2025 - b.indicators[indicatorId].rank2025
    );
  }, [data.regions, indicatorId, sortBy]);

  return (
    <div className="space-y-4">
      {mapNotice && (
        <Alert variant="info" title={mapNotice.title}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs leading-relaxed sm:text-sm">
              {mapNotice.message}
            </span>
            <button
              type="button"
              onClick={() => setMapNotice(null)}
              className="li-pressable inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-li-info-border bg-li-surface px-4 text-xs font-semibold text-li-info-fg hover:bg-li-canvas"
            >
              Mengerti
            </button>
          </div>
        </Alert>
      )}

      {/* Clean White Editorial Map Command Bar */}
      <Card padding="sm" className="space-y-3 border-t-2 border-t-li-navy sm:px-5 sm:py-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Indicator Pill Switcher (Reference-aligned Deep Navy Active Pill) */}
          <div className="space-y-1">
            <p className="li-kicker">Indikator Peta</p>
            <div
              role="group"
              aria-label="Pilih indikator peta koroplet 2025"
              className="flex flex-wrap items-center gap-1.5"
            >
            {MAP_INDICATOR_ORDER.map((indId) => {
              const cfg = MAP_INDICATOR_CONFIGS[indId];
              const isActive = indicatorId === indId;
              return (
                <button
                  key={indId}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectIndicator(indId)}
                  className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold sm:text-sm ${
                    isActive
                      ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                      : "border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
                  }`}
                >
                  {cfg.tabLabel}
                </button>
              );
            })}
            </div>
          </div>

          {/* Year Reference Selector (Locked to 2025 — Transparent Historical Boundary Notice) */}
          <div className="flex flex-col gap-1 sm:items-end">
            <div
              aria-label="Tahun referensi geospasial"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary sm:inline">
                Tahun Peta:
              </span>
              {MAP_YEAR_OPTIONS.map((yr) =>
                yr.available ? (
                  <span
                    key={yr.year}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-li-gold-border bg-li-gold-soft px-3 font-mono text-xs font-bold text-li-navy tabular-nums sm:px-3.5"
                  >
                    {yr.year} ({yr.statusLabel})
                  </span>
                ) : (
                  <button
                    key={yr.year}
                    type="button"
                    aria-disabled="true"
                    title="Terkunci: geometri BPS Wilkerstat hanya tersedia untuk tahun 2025 (data 2021–2024 tersedia di grafik dan tabel)"
                    onClick={() => setMapNotice(HISTORICAL_YEAR_NOTICE)}
                    className="inline-flex min-h-11 shrink-0 cursor-not-allowed items-center gap-1 rounded-full border border-dashed border-li-border bg-li-surface-muted px-2.5 text-xs font-medium text-li-secondary opacity-65 tabular-nums hover:opacity-90 sm:px-3"
                  >
                    <span aria-hidden="true" className="text-[10px]">
                      🔒
                    </span>
                    <span>{yr.year}</span>
                  </button>
                )
              )}
            </div>
            <p className="text-[11px] text-li-secondary">
              Peta terkunci pada <strong>2025</strong> (Wilkerstat 2025 Periode
              1); data 2021–2024 tersedia di grafik &amp; tabel halaman
              Indikator dan Analisis Data.
            </p>
          </div>
        </div>

        {/* Region Combobox + Small Region Quick Pills + Reset */}
        <div className="flex flex-col gap-2.5 border-t border-li-border-soft pt-3 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label htmlFor={regionSelectId} className="sr-only">
              Cari / Pilih Kabupaten/Kota (15 Wilayah)
            </label>
            <select
              id={regionSelectId}
              name="mapRegion"
              value={selectedRegionCode ?? ""}
              onChange={(e) => {
                const val = e.target.value as RegionCode | "";
                if (val === "") {
                  handleClearSelection();
                } else {
                  handleSelectRegion(val, true);
                }
              }}
              className="min-h-11 w-full rounded-xl border border-li-border-strong bg-li-surface px-3.5 text-sm text-li-text transition-colors hover:border-li-blue"
            >
              <option value="">
                Semua 15 Kabupaten/Kota (Tampilan Provinsi)
              </option>
              {data.regions.map((reg) => {
                const prof = reg.indicators[indicatorId];
                return (
                  <option key={reg.kodeWilayah} value={reg.kodeWilayah}>
                    {reg.kabupatenKota} ({reg.kodeWilayah}) —{" "}
                    {formatMapValueId(
                      prof.value2025,
                      activeCfg.displayUnit,
                      prof.rawPrecision2025
                    )}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 lg:shrink-0">
            <span className="text-xs font-semibold text-li-secondary">
              Wilayah kecil:
            </span>
            {QUICK_FOCUS_REGION_CODES.map((code) => {
              const reg = regionsByCode[code];
              if (!reg) return null;
              const isSelected = selectedRegionCode === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectRegion(code, true)}
                  className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold ${
                    isSelected
                      ? "border-li-navy bg-li-navy text-li-inverse"
                      : "border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
                  }`}
                >
                  {reg.kabupatenKota}
                </button>
              );
            })}
            {(selectedRegionCode !== null || activeClassFilter !== null) && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border border-li-border-strong bg-li-canvas px-3.5 text-xs font-semibold text-li-navy hover:bg-li-surface-muted"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Primary Split Workspace: Map Canvas (8 cols) + Synced Summary/Detail & Table Panel (4 cols) */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div
          ref={mapViewportRef}
          data-testid="map-viewport"
          className="lg:col-span-8"
        >
          <div className="overflow-hidden rounded-2xl border border-li-border bg-li-surface p-2 shadow-li-2 ring-1 ring-inset ring-li-navy/5">
            {mapReadyToMount ? (
              <LeafletMapCanvas
                indicatorId={indicatorId}
                regionsByCode={regionsByCode}
                selectedRegionCode={selectedRegionCode}
                activeClassFilter={activeClassFilter}
                focusNonce={focusNonce}
                onSelectRegion={(code) => handleSelectRegion(code, false)}
                onResetView={handleClearSelection}
              />
            ) : (
              <MapLoadingState />
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <Tabs
            ariaLabel="Panel detail wilayah dan tabel 15 kabupaten/kota"
            activeTabId={activePanelTab}
            onTabChange={setActivePanelTab}
            items={[
              { id: "detail", label: "Detail Wilayah" },
              { id: "table", label: "Tabel 15 Wilayah" },
            ]}
            renderPanel={(tabId) => {
              if (tabId === "detail") {
                return (
                  <RegionDetailPanel
                    indicatorId={indicatorId}
                    selectedRegion={selectedRegion}
                    activeSummary={activeSummary}
                    onFocusSelected={handleFocusSelected}
                    onClearSelection={handleClearSelection}
                  />
                );
              }

              return (
                <Card padding="sm" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-heading text-xs font-bold text-li-navy">
                      15 Kabupaten/Kota ({activeCfg.shortLabel} 2025)
                    </p>
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-li-secondary">
                        Urut:
                      </span>
                      {(
                        [
                          ["rank", "Peringkat"],
                          ["value", "Nilai"],
                          ["name", "Nama"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={sortBy === key}
                          onClick={() => setSortBy(key)}
                          className={`min-h-11 cursor-pointer rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                            sortBy === key
                              ? "bg-li-navy text-li-inverse"
                              : "bg-li-surface-muted text-li-navy hover:bg-li-soft-blue"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="max-h-104 overflow-y-auto rounded-xl border border-li-border">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 z-10 bg-li-surface-muted text-li-navy">
                        <tr className="border-b border-li-border">
                          <th scope="col" className="px-2.5 py-2.5">
                            #
                          </th>
                          <th scope="col" className="px-2.5 py-2.5">
                            Wilayah
                          </th>
                          <th scope="col" className="px-2.5 py-2.5 text-right">
                            Nilai 2025
                          </th>
                          <th scope="col" className="px-2.5 py-2.5 text-center">
                            Kelas
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-li-border-soft bg-li-surface">
                        {sortedRegions.map((reg) => {
                          const prof = reg.indicators[indicatorId];
                          const isSelected =
                            selectedRegionCode === reg.kodeWilayah;
                          return (
                            <tr
                              key={reg.kodeWilayah}
                              className={
                                isSelected
                                  ? "border-l-2 border-l-li-gold bg-li-soft-blue"
                                  : "transition-colors hover:bg-li-surface-muted/70"
                              }
                            >
                              <td className="px-2.5 py-2 font-semibold text-li-secondary tabular-nums">
                                {prof.rank2025}
                              </td>
                              <th scope="row" className="px-2.5 py-1 font-medium">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectRegion(reg.kodeWilayah, true)
                                  }
                                  className="min-h-11 w-full cursor-pointer text-left font-semibold text-li-navy hover:text-li-blue-text hover:underline"
                                >
                                  {reg.kabupatenKota}
                                </button>
                              </th>
                              <td className="whitespace-nowrap px-2.5 py-2 text-right font-semibold text-li-navy tabular-nums">
                                {formatMapValueId(
                                  prof.value2025,
                                  activeCfg.displayUnit,
                                  prof.rawPrecision2025
                                )}
                              </td>
                              <td className="px-2.5 py-2 text-center">
                                <span
                                  className="inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                                  style={{
                                    backgroundColor: prof.classColor,
                                    color: prof.classTextColor,
                                  }}
                                >
                                  {prof.classId}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              );
            }}
          />
        </div>
      </div>

      {/* Full-Width Legend, Active Layer & Spatial Insight Strip (clears bottom void cleanly) */}
      <div className="space-y-3.5">
        <FisherJenksLegend
          indicatorId={indicatorId}
          classCounts={activeSummary.classCounts}
          activeClassFilter={activeClassFilter}
          onToggleClass={setActiveClassFilter}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-li-border-soft bg-li-surface px-4 py-2.5 text-xs text-li-secondary shadow-li-1">
          <span>
            <strong className="font-semibold text-li-navy">
              Indikator Aktif:
            </strong>{" "}
            {activeCfg.officialName} ({activeCfg.methodLabel})
          </span>
          <span className="tabular-nums">
            {data.featureCount} poligon · {data.crs} · Tahun{" "}
            {data.referenceYear}
          </span>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-li-border bg-li-surface px-5 py-4 shadow-li-1">
          <div aria-hidden="true" className="li-editorial-rule absolute inset-x-0 top-0" />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <p className="font-heading text-xs font-bold text-li-navy">
              Pola Spasial 2025 ·{" "}
              {SPATIAL_INSIGHT_BY_INDICATOR[indicatorId].headline}
            </p>
            <span className="font-mono text-xs font-semibold text-li-blue-text tabular-nums">
              {SPATIAL_INSIGHT_BY_INDICATOR[indicatorId].standoutRegions}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-li-text">
            {SPATIAL_INSIGHT_BY_INDICATOR[indicatorId].patternSummary}
          </p>
          <p className="mt-1 text-[11px] text-li-secondary">
            {SPATIAL_INSIGHT_BY_INDICATOR[indicatorId].cautionNote}
          </p>
        </div>
      </div>

      {/* Permanent Mandatory Legal Boundary Disclaimer */}
      <Alert
        variant="warning"
        title="Penyangkalan Batas Pemetaan Statistik (BPS Wilkerstat 2025 Periode 1)"
      >
        <p className="font-medium">{WILKERSTAT_DISCLAIMER}</p>
        <p className="mt-1 text-xs">{data.legalBoundaryDisclaimer}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
          <Badge variant="neutral">Sumber: BPS RI &amp; BPS Prov. Lampung</Badge>
          <Badge variant="neutral">Tahun Referensi Peta: 2025</Badge>
        </div>
      </Alert>
    </div>
  );
}
