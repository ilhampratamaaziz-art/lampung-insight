"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type {
  ApprovedYear,
  IndicatorId,
  JoinedGeoFeature,
  JoinedGeoFeatureCollection,
  RegionCode,
} from "@/types/data.types";
import {
  MAP_CANVAS_COLORS,
  MAP_DEFAULT_YEAR,
  MAP_INDICATOR_CONFIGS,
  formatMapValueId,
  type FisherJenksClassId,
} from "@/lib/maps/map-config";
import type { MapRegion2025Record } from "@/lib/maps/map-data";
import {
  clearLampungGeoJsonCache,
  formatGeoJsonUserError,
  loadLampungGeoJson2025,
} from "@/lib/maps/geojson-loader";
import { MapErrorState, MapLoadingState } from "@/components/maps/MapStates";

export interface LeafletMapCanvasProps {
  readonly indicatorId: IndicatorId;
  readonly activeYear?: ApprovedYear;
  readonly regionsByCode: Readonly<Record<string, MapRegion2025Record>>;
  readonly selectedRegionCode: RegionCode | null;
  readonly activeClassFilter: FisherJenksClassId | null;
  readonly focusNonce: number;
  readonly onSelectRegion: (code: RegionCode) => void;
  readonly onResetView?: () => void;
}

type RegionPolygonLayer = L.Polygon & {
  feature?: JoinedGeoFeature;
};

/**
 * Builds an XSS-safe DOM tooltip element using explicit textContent (never raw HTML interpolation).
 */
function buildSafeTooltipElement(
  region: MapRegion2025Record,
  indicatorId: IndicatorId,
  activeYear: ApprovedYear
): HTMLDivElement {
  const cfg = MAP_INDICATOR_CONFIGS[indicatorId];
  const prof = region.indicators[indicatorId];
  const snap = prof.byYear[activeYear];

  const wrap = document.createElement("div");
  wrap.className = "li-map-tooltip-body";

  const title = document.createElement("div");
  title.className = "li-map-tooltip-title";
  title.textContent = `${region.namaAdministratif} (${region.kodeWilayah})`;
  wrap.appendChild(title);

  const indLine = document.createElement("div");
  indLine.className = "li-map-tooltip-ind";
  indLine.textContent = cfg.officialName;
  wrap.appendChild(indLine);

  const valRow = document.createElement("div");
  valRow.className = "li-map-tooltip-val";
  valRow.textContent = formatMapValueId(
    snap.value,
    cfg.displayUnit,
    snap.rawPrecision
  );
  wrap.appendChild(valRow);

  const meta = document.createElement("div");
  meta.className = "li-map-tooltip-meta";
  meta.textContent = `Tahun ${activeYear} (${cfg.methodLabel})`;
  wrap.appendChild(meta);

  const rank = document.createElement("div");
  rank.className = "li-map-tooltip-rank";
  rank.textContent = `Kelas ${snap.classId} (${snap.classRangeLabel}) · Peringkat #${snap.rank} dari 15`;
  wrap.appendChild(rank);

  return wrap;
}

/**
 * Computes exact Leaflet LatLngBounds directly from MultiPolygon coordinates
 * in pure arithmetic so `map.fitBounds()` can run BEFORE adding SVG layers
 * (avoiding a full synchronous re-projection of all 15 features after mount).
 */
function computeCollectionBounds(
  collection: JoinedGeoFeatureCollection
): L.LatLngBounds | null {
  let minLat = Number.POSITIVE_INFINITY;
  let maxLat = Number.NEGATIVE_INFINITY;
  let minLng = Number.POSITIVE_INFINITY;
  let maxLng = Number.NEGATIVE_INFINITY;

  for (const ft of collection.features) {
    const polygons = ft.geometry.coordinates;
    for (const polygon of polygons) {
      for (const ring of polygon) {
        for (const coord of ring) {
          const lng = coord[0];
          const lat = coord[1];
          if (lng < minLng) minLng = lng;
          if (lng > maxLng) maxLng = lng;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      }
    }
  }

  if (
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLat) ||
    !Number.isFinite(minLng) ||
    !Number.isFinite(maxLng)
  ) {
    return null;
  }

  return L.latLngBounds([minLat, minLng], [maxLat, maxLng]);
}

/**
 * Client-only Leaflet choropleth canvas (Wave 4F).
 * - Loaded strictly via `next/dynamic(..., { ssr: false })` — zero hydration mismatch.
 * - Zero external basemap tile requests (editorial sea canvas #EAF2F8 per Gate 1 #4).
 * - Renders all 15 BPS Wilkerstat 2025 Periode 1 MultiPolygons with SVG renderer.
 * - Switches indicator styles & tooltips in memory (< 50 ms) without re-fetching GeoJSON.
 * - Full React Strict Mode safe lifecycle (`map.remove()` & `ResizeObserver.disconnect()`).
 */
export default function LeafletMapCanvas({
  indicatorId,
  activeYear = MAP_DEFAULT_YEAR,
  regionsByCode,
  selectedRegionCode,
  activeClassFilter,
  focusNonce,
  onSelectRegion,
  onResetView,
}: LeafletMapCanvasProps) {
  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const geoLayerRef = useRef<L.GeoJSON | null>(null);
  const layersByCodeRef = useRef<Map<RegionCode, RegionPolygonLayer>>(new Map());
  const fullBoundsRef = useRef<L.LatLngBounds | null>(null);
  const lastStyledKeyRef = useRef<string | null>(null);

  // Refs for latest props inside Leaflet DOM event callbacks
  const indicatorRef = useRef<IndicatorId>(indicatorId);
  const yearRef = useRef<ApprovedYear>(activeYear);
  const selectedRef = useRef<RegionCode | null>(selectedRegionCode);
  const classFilterRef = useRef<FisherJenksClassId | null>(activeClassFilter);
  const regionsRef = useRef(regionsByCode);
  const onSelectRef = useRef(onSelectRegion);

  useEffect(() => {
    indicatorRef.current = indicatorId;
    yearRef.current = activeYear;
    selectedRef.current = selectedRegionCode;
    classFilterRef.current = activeClassFilter;
    regionsRef.current = regionsByCode;
    onSelectRef.current = onSelectRegion;
  }, [
    indicatorId,
    activeYear,
    selectedRegionCode,
    activeClassFilter,
    regionsByCode,
    onSelectRegion,
  ]);

  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [retryCount, setRetryCount] = useState<number>(0);
  const [renderedFeatureCount, setRenderedFeatureCount] = useState<number>(0);

  const computePolygonStyle = useCallback(
    (
      code: RegionCode,
      activeInd: IndicatorId,
      year: ApprovedYear,
      selectedCode: RegionCode | null,
      classFilter: FisherJenksClassId | null,
      isHovered = false
    ): L.PathOptions => {
      const reg = regionsRef.current[code];
      if (!reg) {
        return {
          fillColor: MAP_CANVAS_COLORS.noDataFill,
          fillOpacity: 0.7,
          color: MAP_CANVAS_COLORS.borderDefault,
          weight: 1.2,
        };
      }
      const snap = reg.indicators[activeInd].byYear[year];
      const isSelected = selectedCode === code;
      const matchesClass = classFilter === null || snap.classId === classFilter;

      let fillOpacity = 0.95;
      if (classFilter !== null) {
        fillOpacity = matchesClass ? 1.0 : 0.22;
      } else if (selectedCode !== null && !isSelected) {
        fillOpacity = 0.68;
      }

      return {
        fillColor: snap.classColor,
        fillOpacity,
        color: isSelected
          ? MAP_CANVAS_COLORS.borderSelected
          : isHovered
            ? MAP_CANVAS_COLORS.borderHover
            : MAP_CANVAS_COLORS.borderDefault,
        weight: isSelected ? 3.0 : isHovered ? 2.2 : 1.2,
        opacity: 1,
        lineJoin: "round",
      };
    },
    []
  );

  // Initialize Leaflet map and fetch validated 2025 GeoJSON once
  useEffect(() => {
    const container = mapHostRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let map: L.Map | null = null;
    let observer: ResizeObserver | null = null;

    // Guard against React Strict Mode leftover Leaflet container id
    const elWithLeaflet = container as HTMLDivElement & { _leaflet_id?: number };
    if (elWithLeaflet._leaflet_id !== undefined) {
      delete elWithLeaflet._leaflet_id;
    }

    try {
      map = L.map(container, {
        renderer: L.svg({ padding: 0.5 }),
        crs: L.CRS.EPSG3857,
        zoomControl: false,
        attributionControl: false,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        scrollWheelZoom: false,
        minZoom: 6.5,
        maxZoom: 13,
        center: [-4.95, 105.05],
        zoom: 8,
      });

      L.control
        .scale({ imperial: false, metric: true, position: "bottomleft" })
        .addTo(map);

      mapRef.current = map;

      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
          map?.invalidateSize({ animate: false });
        });
        observer.observe(container);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memuat peta interaktif.";
      window.requestAnimationFrame(() => {
        if (!cancelled) {
          setErrorMessage(msg);
          setLoadState("error");
        }
      });
      return undefined;
    }

    const yieldToMain = () =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 0);
      });

    loadLampungGeoJson2025()
      .then(async (collection: JoinedGeoFeatureCollection) => {
        if (cancelled || !map) return;

        // Pre-fit map bounds BEFORE attaching SVG paths so Leaflet projects
        // each lossless MultiPolygon exactly once at the final zoom level.
        const preBounds = computeCollectionBounds(collection);
        if (preBounds && preBounds.isValid()) {
          fullBoundsRef.current = preBounds;
          map.fitBounds(preBounds, { padding: [18, 18], animate: false });
          map.setMaxBounds(preBounds.pad(0.35));
        }

        await yieldToMain();
        if (cancelled || !map) return;

        const layerMap = new Map<RegionCode, RegionPolygonLayer>();
        const initialStyleKey = `${indicatorRef.current}|${yearRef.current}|${selectedRef.current ?? ""}|${classFilterRef.current ?? ""}`;

        const geoLayer = L.geoJSON(undefined, {
          style: (feature) => {
            const code = (feature as unknown as JoinedGeoFeature | undefined)
              ?.properties?.kode_wilayah;
            if (!code) {
              return {
                fillColor: MAP_CANVAS_COLORS.noDataFill,
                fillOpacity: 0.7,
                color: MAP_CANVAS_COLORS.borderDefault,
                weight: 1.2,
              };
            }
            return computePolygonStyle(
              code,
              indicatorRef.current,
              yearRef.current,
              selectedRef.current,
              classFilterRef.current,
              false
            );
          },
          onEachFeature: (feature, layer) => {
            const typedFeature = feature as unknown as JoinedGeoFeature;
            const code = typedFeature.properties.kode_wilayah;
            const polyLayer = layer as RegionPolygonLayer;
            layerMap.set(code, polyLayer);

            const reg = regionsRef.current[code];
            if (reg) {
              polyLayer.bindTooltip(
                () =>
                  buildSafeTooltipElement(reg, indicatorRef.current, yearRef.current),
                {
                  sticky: true,
                  direction: "auto",
                  opacity: 0.98,
                  className: "li-map-tooltip",
                }
              );
            }

            polyLayer.on({
              mouseover: () => {
                polyLayer.setStyle(
                  computePolygonStyle(
                    code,
                    indicatorRef.current,
                    yearRef.current,
                    selectedRef.current,
                    classFilterRef.current,
                    true
                  )
                );
                polyLayer.bringToFront();
              },
              mouseout: () => {
                polyLayer.setStyle(
                  computePolygonStyle(
                    code,
                    indicatorRef.current,
                    yearRef.current,
                    selectedRef.current,
                    classFilterRef.current,
                    false
                  )
                );
                if (selectedRef.current) {
                  layersByCodeRef.current.get(selectedRef.current)?.bringToFront();
                }
              },
              click: () => {
                onSelectRef.current(code);
              },
            });
          },
        }).addTo(map);

        // Add each lossless MultiPolygon in its own macrotask slice to minimize
        // main-thread blocking on CPU-throttled mobile devices.
        for (let i = 0; i < collection.features.length; i += 1) {
          if (cancelled || !map) return;
          const ft = collection.features[i];
          if (!ft) continue;
          geoLayer.addData(ft as unknown as GeoJSON.Feature);
          const code = ft.properties.kode_wilayah;
          const el = layerMap.get(code)?.getElement();
          if (el) {
            el.setAttribute("data-region-code", code);
          }
          if (i + 1 < collection.features.length) {
            await yieldToMain();
          }
        }

        if (cancelled || !map) return;

        geoLayerRef.current = geoLayer;
        layersByCodeRef.current = layerMap;

        if (!fullBoundsRef.current) {
          const fallbackBounds = geoLayer.getBounds();
          if (fallbackBounds.isValid()) {
            fullBoundsRef.current = fallbackBounds;
            map.fitBounds(fallbackBounds, { padding: [18, 18], animate: false });
            map.setMaxBounds(fallbackBounds.pad(0.35));
          }
        }

        if (selectedRef.current) {
          layerMap.get(selectedRef.current)?.bringToFront();
        }
        lastStyledKeyRef.current = initialStyleKey;
        setRenderedFeatureCount(layerMap.size);
        setLoadState("ready");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (process.env.NODE_ENV !== "production") {
          console.warn("[LeafletMapCanvas] GeoJSON load failure:", err);
        }
        setErrorMessage(formatGeoJsonUserError(err));
        setLoadState("error");
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      layersByCodeRef.current.clear();
      geoLayerRef.current = null;
      fullBoundsRef.current = null;
      lastStyledKeyRef.current = null;
      if (map) {
        map.remove();
      }
      mapRef.current = null;
    };
  }, [computePolygonStyle, retryCount]);

  // Update choropleth fills, highlight borders, and tooltips in memory when state changes
  useEffect(() => {
    const layerMap = layersByCodeRef.current;
    if (layerMap.size === 0) return;

    const styleKey = `${indicatorId}|${activeYear}|${selectedRegionCode ?? ""}|${activeClassFilter ?? ""}`;
    if (lastStyledKeyRef.current === styleKey) return;
    lastStyledKeyRef.current = styleKey;

    layerMap.forEach((polyLayer, code) => {
      polyLayer.setStyle(
        computePolygonStyle(
          code,
          indicatorId,
          activeYear,
          selectedRegionCode,
          activeClassFilter,
          false
        )
      );
      const reg = regionsByCode[code];
      if (reg && polyLayer.getTooltip()) {
        polyLayer.setTooltipContent(
          buildSafeTooltipElement(reg, indicatorId, activeYear)
        );
      }
    });

    if (selectedRegionCode) {
      layerMap.get(selectedRegionCode)?.bringToFront();
    }
  }, [
    indicatorId,
    activeYear,
    selectedRegionCode,
    activeClassFilter,
    regionsByCode,
    computePolygonStyle,
    loadState,
  ]);

  // Zoom smoothly to selected region when user triggers "Fokus ke Wilayah"
  useEffect(() => {
    if (focusNonce === 0 || !selectedRegionCode) return;
    const map = mapRef.current;
    const targetLayer = layersByCodeRef.current.get(selectedRegionCode);
    if (!map || !targetLayer) return;

    const bounds = targetLayer.getBounds();
    if (bounds.isValid()) {
      layersByCodeRef.current.forEach((layer) => layer.closeTooltip());
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 11,
        animate: !reducedMotion,
      });
    }
  }, [focusNonce, selectedRegionCode]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn(0.5);
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut(0.5);
  };

  const handleResetBounds = () => {
    const map = mapRef.current;
    const bounds = fullBoundsRef.current;
    if (map && bounds && bounds.isValid()) {
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      map.fitBounds(bounds, { padding: [18, 18], animate: !reducedMotion });
    }
    onResetView?.();
  };

  const handleRetry = () => {
    clearLampungGeoJsonCache();
    setErrorMessage("");
    setLoadState("loading");
    setRetryCount((c) => c + 1);
  };

  if (loadState === "error") {
    return <MapErrorState message={errorMessage} onRetry={handleRetry} />;
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-li-border bg-li-map-sea shadow-li-1">
      {/* Cartographic Corner Reticle Hairlines (Decorative Frame Precision) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 z-10 h-2.5 w-2.5 border-t border-l border-li-navy/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 z-10 h-2.5 w-2.5 border-t border-r border-li-navy/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-2.5 w-2.5 border-b border-l border-li-navy/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 bottom-1.5 z-10 h-2.5 w-2.5 border-r border-b border-li-navy/30"
      />

      {loadState === "loading" && (
        <div className="absolute inset-0 z-30">
          <MapLoadingState />
        </div>
      )}

      {/* Map Host Canvas (Zero External Tile Layer) */}
      <div
        ref={mapHostRef}
        role="region"
        aria-label={`Peta koroplet interaktif ${MAP_INDICATOR_CONFIGS[indicatorId].officialName} pada 15 kabupaten/kota Provinsi Lampung tahun ${activeYear}`}
        data-feature-count={renderedFeatureCount}
        className="li-leaflet-map h-85 w-full md:h-110 lg:h-135"
      />

      {/* Top-Left North Arrow & Context Pill */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 flex-col items-center justify-center rounded-xl border border-li-border-strong bg-li-surface/96 font-mono text-[10px] font-bold text-li-navy shadow-li-1"
          title="Arah Utara"
        >
          <span className="leading-none text-li-amber-text">▲</span>
          <span className="leading-none">U</span>
        </div>
        <div className="hidden rounded-xl border border-li-border bg-li-surface/96 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-li-navy shadow-li-1 sm:block">
          Batas BPS Wilkerstat 2025 · Tanpa Basemap Eksternal
        </div>
      </div>

      {/* Top-Right Accessible Map Controls (44x44px touch targets) */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Perbesar peta"
          title="Perbesar peta"
          className="li-pressable flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border-strong bg-li-surface/96 text-base font-bold text-li-navy shadow-li-1 transition-colors hover:border-li-navy hover:bg-li-surface-muted"
        >
          +
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Perkecil peta"
          title="Perkecil peta"
          className="li-pressable flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border-strong bg-li-surface/96 text-base font-bold text-li-navy shadow-li-1 transition-colors hover:border-li-navy hover:bg-li-surface-muted"
        >
          −
        </button>
        <button
          type="button"
          onClick={handleResetBounds}
          aria-label="100% — Kembalikan tampilan penuh Provinsi Lampung"
          title="100% — Kembalikan tampilan penuh Provinsi Lampung"
          className="li-pressable flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border-strong bg-li-surface/96 font-mono text-[11px] font-semibold text-li-navy shadow-li-1 transition-colors hover:border-li-navy hover:bg-li-surface-muted"
        >
          100%
        </button>
      </div>
    </div>
  );
}
