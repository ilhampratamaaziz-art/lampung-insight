import { afterEach, describe, expect, it, vi } from "vitest";
import { getEChartsCore } from "@/lib/charts/echarts-core";
import {
  CHART_COLORS,
  INDICATOR_CHART_PALETTE,
  SHARED_TOOLTIP_STYLE,
  escapeTooltipHtml,
  formatChartNumber,
  formatChartSignedChange,
  formatChartValueWithUnit,
} from "@/lib/charts/chart-theme";
import {
  buildAllRegionalGapsData,
  buildCorrelationScatterData,
  buildIndicatorTrendData,
  buildRegionalComparisonData,
  buildRegionalGapData,
  buildSensitivityComparisonData,
} from "@/lib/charts/chart-data";
import {
  MAP_INDICATOR_CONFIGS,
  MAP_INDICATOR_ORDER,
  MAP_YEAR_OPTIONS,
  buildMapQueryUrl,
  classifyIndicatorValue,
  computeFisherJenksSummary,
  formatMapChangeId,
  formatMapValueId,
  parseMapSearchParams,
  resolveMapIndicatorParam,
  resolveMapRegionParam,
  toMapIndicatorParam,
} from "@/lib/maps/map-config";
import { buildInteractiveMap2025Data } from "@/lib/maps/map-data";
import {
  clearLampungGeoJsonCache,
  formatGeoJsonUserError,
  loadLampungGeoJson2025,
} from "@/lib/maps/geojson-loader";
import {
  DEFAULT_COMPARATOR_CODES,
  buildComparatorQueryUrl,
  parseComparatorSearchParams,
} from "@/lib/url/comparator-url";
import { loadGeographic2025Summary } from "@/lib/data/dataset";
import type { IndicatorId } from "@/types/data.types";

describe("Chart core, theme & deterministic data transformers (lib/charts/)", () => {
  it("exports tree-shaken echarts core and WCAG-safe chart theme helpers", () => {
    const core = getEChartsCore();
    expect(typeof core.init).toBe("function");
    expect(getEChartsCore()).toBe(core);
    expect(CHART_COLORS.healthText).toBe("#8A5A0A");
    expect(INDICATOR_CHART_PALETTE.kemiskinan.symbol).toBe("circle");
    expect(INDICATOR_CHART_PALETTE.rls.symbol).toBe("rect");
    expect(INDICATOR_CHART_PALETTE.uhh.symbol).toBe("triangle");
    expect(SHARED_TOOLTIP_STYLE.backgroundColor).toBe("#FFFFFF");

    expect(formatChartNumber(9.55)).toBe("9,55");
    expect(formatChartNumber(-0.222, 3)).toBe("\u22120,222");
    expect(formatChartNumber(null)).toBe("Tidak tersedia");
    expect(formatChartValueWithUnit(15.78, "%")).toBe("15,78%");
    expect(formatChartValueWithUnit(11.19, "Tahun")).toBe("11,19 Tahun");
    expect(formatChartValueWithUnit(undefined, "%")).toBe("Tidak tersedia");
    expect(formatChartSignedChange(0.427, "Tahun", 3)).toBe("+0,427 Tahun");
    expect(formatChartSignedChange(-2.6, "pp")).toBe("\u22122,60 pp");
    expect(formatChartSignedChange(0, "pp")).toBe("0,00 pp");
    expect(formatChartSignedChange(null, "pp")).toBe("Tidak tersedia");
    expect(escapeTooltipHtml(`<script>"&'</script>`)).toBe(
      "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;"
    );
  });

  it("builds exact Wave 2B/2C/2D trend, comparison, gap, scatter, and sensitivity datasets", () => {
    const povTrend = buildIndicatorTrendData("kemiskinan");
    expect(povTrend.years).toEqual([2021, 2022, 2023, 2024, 2025]);
    expect(povTrend.regionSeries).toHaveLength(15);
    expect(povTrend.annualPoints[0]?.mean).toBe(12.147333);
    expect(povTrend.annualPoints[4]?.mean).toBe(9.546);
    expect(povTrend.annualPoints[4]?.gap).toBe(9.86);

    const uhhComp = buildRegionalComparisonData("uhh");
    expect(uhhComp.byYear[2025]?.items).toHaveLength(15);
    expect(uhhComp.byYear[2025]?.items[0]?.region).toBe("Metro");
    expect(uhhComp.byYear[2025]?.items[14]?.region).toBe("Mesuji");

    const gaps = buildAllRegionalGapsData();
    expect(gaps).toHaveLength(3);
    expect(buildRegionalGapData("rls").gapChange).toBe(0);
    expect(buildRegionalGapData("uhh").gapChange).toBe(0.37);

    const scatters = buildCorrelationScatterData();
    expect(scatters).toHaveLength(3);
    for (const sc of scatters) {
      expect(sc.observationCount).toBe(75);
      expect(sc.points).toHaveLength(75);
    }
    const povRls = scatters.find((s) => s.id === "poverty-rls");
    expect(povRls?.iqrFlaggedCount).toBe(10);

    const sens = buildSensitivityComparisonData();
    expect(sens).toHaveLength(3);
    expect(sens[0]?.mainPearson).toBe(-0.2223);
    expect(sens[0]?.sensitivityPearson).toBe(0.4273);

    expect(() =>
      buildIndicatorTrendData("invalid" as IndicatorId)
    ).toThrow();
    expect(() =>
      buildRegionalComparisonData("invalid" as IndicatorId)
    ).toThrow();
    expect(() =>
      buildRegionalGapData("invalid" as IndicatorId)
    ).toThrow();
  });
});

describe("Interactive map config, 2025 data builder & GeoJSON loader (lib/maps/)", () => {
  afterEach(() => {
    clearLampungGeoJsonCache();
    vi.restoreAllMocks();
  });

  it("classifies 2021–2025 values strictly into pooled 5-year Fisher-Jenks classes and validates URL params", () => {
    expect(MAP_INDICATOR_ORDER).toEqual(["kemiskinan", "rls", "uhh"]);
    expect(MAP_YEAR_OPTIONS.filter((y) => y.available)).toHaveLength(5);
    expect(MAP_INDICATOR_CONFIGS.kemiskinan.classes).toHaveLength(5);

    expect(classifyIndicatorValue("kemiskinan", 5.92).id).toBe("K1");
    expect(classifyIndicatorValue("kemiskinan", 15.78).id).toBe("K4");
    expect(classifyIndicatorValue("kemiskinan", 19.63).id).toBe("K5");
    expect(classifyIndicatorValue("rls", 11.19).id).toBe("K5");
    expect(classifyIndicatorValue("rls", 7.3).id).toBe("K1");
    expect(classifyIndicatorValue("uhh", 75.86).id).toBe("K5");
    expect(classifyIndicatorValue("uhh", 73.4).id).toBe("K1");

    expect(toMapIndicatorParam("kemiskinan")).toBe("kemiskinan");
    expect(toMapIndicatorParam("rls")).toBe("pendidikan");
    expect(toMapIndicatorParam("uhh")).toBe("kesehatan");

    expect(resolveMapIndicatorParam("kemiskinan")).toBe("kemiskinan");
    expect(resolveMapIndicatorParam("PENDIDIKAN")).toBe("rls");
    expect(resolveMapIndicatorParam("kesehatan")).toBe("uhh");
    expect(resolveMapIndicatorParam("<script>alert(1)</script>")).toBeNull();
    expect(resolveMapIndicatorParam(null)).toBeNull();

    const sampleRegions = [
      { kodeWilayah: "1806" as const, kabupatenKota: "Lampung Utara", namaAdministratif: "Kabupaten Lampung Utara" },
      { kodeWilayah: "1871" as const, kabupatenKota: "Bandar Lampung", namaAdministratif: "Kota Bandar Lampung" },
      { kodeWilayah: "1872" as const, kabupatenKota: "Metro", namaAdministratif: "Kota Metro" },
    ];
    expect(resolveMapRegionParam("1872", sampleRegions)).toBe("1872");
    expect(resolveMapRegionParam("lampung-utara", sampleRegions)).toBe("1806");
    expect(resolveMapRegionParam("Kota Bandar Lampung", sampleRegions)).toBe("1871");
    expect(resolveMapRegionParam("tidak-ada", sampleRegions)).toBeNull();

    // Preserves valid indicator even when wilayah is invalid
    expect(
      parseMapSearchParams("?indikator=pendidikan&wilayah=tidak-ada", sampleRegions)
    ).toEqual({
      indicatorId: "rls",
      selectedYear: 2025,
      selectedRegionCode: null,
      noticeType: "invalid_url",
    });
    expect(
      parseMapSearchParams("?indikator=kesehatan&wilayah=1872", sampleRegions)
    ).toEqual({
      indicatorId: "uhh",
      selectedYear: 2025,
      selectedRegionCode: "1872",
      noticeType: null,
    });
    expect(
      parseMapSearchParams("?indikator=kemiskinan&tahun=2023", sampleRegions)
    ).toEqual({
      indicatorId: "kemiskinan",
      selectedYear: 2023,
      selectedRegionCode: null,
      noticeType: null,
    });
    expect(
      parseMapSearchParams("?indikator=pendidikan&wilayah=1872&tahun=2021", sampleRegions)
    ).toEqual({
      indicatorId: "rls",
      selectedYear: 2021,
      selectedRegionCode: "1872",
      noticeType: null,
    });
    // Invalid ?tahun= values must trigger invalid_url while preserving valid indikator/wilayah and defaulting selectedYear to 2025
    expect(
      parseMapSearchParams("?indikator=kesehatan&wilayah=1871&tahun=abc", sampleRegions)
    ).toEqual({
      indicatorId: "uhh",
      selectedYear: 2025,
      selectedRegionCode: "1871",
      noticeType: "invalid_url",
    });
    expect(
      parseMapSearchParams("?indikator=kemiskinan&tahun=2020", sampleRegions)
    ).toEqual({
      indicatorId: "kemiskinan",
      selectedYear: 2025,
      selectedRegionCode: null,
      noticeType: "invalid_url",
    });

    // RegionalComparator URL helpers (W6A-04): single deep-link, multi-region, invalid, truncation, and query preservation
    expect(parseComparatorSearchParams("", sampleRegions)).toEqual({
      selectedCodes: DEFAULT_COMPARATOR_CODES,
      hasExplicitParam: false,
      notice: null,
    });
    expect(parseComparatorSearchParams("?wilayah=1871", sampleRegions)).toEqual({
      selectedCodes: ["1871", "1872", "1806"],
      hasExplicitParam: true,
      notice: null,
    });
    expect(
      parseComparatorSearchParams("?wilayah=1871,1872,1806", sampleRegions)
    ).toEqual({
      selectedCodes: ["1871", "1872", "1806"],
      hasExplicitParam: true,
      notice: null,
    });
    expect(
      parseComparatorSearchParams("?wilayah=1871,9999", sampleRegions).selectedCodes
    ).toEqual(["1871", "1872", "1806"]);
    expect(
      parseComparatorSearchParams("?wilayah=1871,9999", sampleRegions).notice
    ).toMatch(/Sebagian kode wilayah/i);
    expect(
      parseComparatorSearchParams("?wilayah=9999", sampleRegions).selectedCodes
    ).toEqual(DEFAULT_COMPARATOR_CODES);
    expect(
      parseComparatorSearchParams("?wilayah=9999", sampleRegions).notice
    ).toMatch(/tidak dikenali/i);
    expect(
      buildComparatorQueryUrl(
        "/analisis-data/",
        "?utm_source=demo&wilayah=1872",
        "#pembanding-wilayah",
        ["1871", "1872"]
      )
    ).toBe("/analisis-data/?utm_source=demo&wilayah=1871%2C1872#pembanding-wilayah");
    expect(
      buildComparatorQueryUrl(
        "/analisis-data/",
        "?utm_source=demo&wilayah=1872",
        "",
        []
      )
    ).toBe("/analisis-data/?utm_source=demo");

    // Preserves unrelated query params when building synchronized URL
    expect(
      buildMapQueryUrl("/peta-interaktif/", "?utm_source=demo", "", "rls", "1872")
    ).toBe("/peta-interaktif/?utm_source=demo&indikator=pendidikan&wilayah=1872");
    expect(
      buildMapQueryUrl("/peta-interaktif/", "?utm_source=demo&wilayah=1872", "", "uhh", null)
    ).toBe("/peta-interaktif/?utm_source=demo&indikator=kesehatan");
    expect(
      buildMapQueryUrl("/peta-interaktif/", "?utm_source=demo", "", "kemiskinan", "1872", 2021)
    ).toBe("/peta-interaktif/?utm_source=demo&indikator=kemiskinan&wilayah=1872&tahun=2021");

    expect(formatMapValueId(6.44, "%", "6.44")).toBe("6,44%");
    expect(formatMapValueId(11.19, "Tahun")).toBe("11,19 Tahun");
    expect(formatMapChangeId(-2.49, "pp")).toBe("\u22122,49 pp");
    expect(formatMapChangeId(0.22, "Tahun")).toBe("+0,22 Tahun");
    expect(formatMapChangeId(0, "Tahun")).toBe("0,00 Tahun");
    expect(formatMapChangeId(null, "pp")).toBe("Tidak tersedia");
  });

  it("builds deterministic 15-region 2021–2025 map payload matching unified pooled Fisher-Jenks breakpoints", () => {
    const payload = buildInteractiveMap2025Data();
    expect(payload.referenceYear).toBe(2025);
    expect(payload.availableYears).toEqual([2021, 2022, 2023, 2024, 2025]);
    expect(payload.featureCount).toBe(15);
    expect(payload.matchedIndicatorValues).toBe(45);
    expect(payload.regions).toHaveLength(15);
    expect(payload.legalBoundaryDisclaimer).toContain("Wilkerstat");

    // Mathematical proof: configured breakpoints and GVF match live DP on all 75 pooled values per indicator
    for (const indId of MAP_INDICATOR_ORDER) {
      const pooled75 = payload.regions.flatMap((r) =>
        r.indicators[indId].series.map((p) => p.value)
      );
      expect(pooled75).toHaveLength(75);
      const computed = computeFisherJenksSummary(pooled75, 5);
      expect(MAP_INDICATOR_CONFIGS[indId].gvf).toBe(computed.gvf);
      MAP_INDICATOR_CONFIGS[indId].classes.forEach((cls, i) => {
        expect(cls.min).toBe(computed.boundaries[i]!.min);
        expect(cls.max).toBe(computed.boundaries[i]!.max);
      });
    }

    const metro = payload.regions.find((r) => r.kodeWilayah === "1872");
    expect(metro?.indicators.kemiskinan.rank2025).toBe(2);
    expect(metro?.indicators.rls.rank2025).toBe(1);
    expect(metro?.indicators.uhh.rank2025).toBe(1);
    expect(metro?.indicators.rls.series).toHaveLength(5);
    expect(metro?.indicators.kemiskinan.byYear[2021].value).toBe(8.93);
    expect(metro?.indicators.kemiskinan.byYear[2021].classId).toBe("K2");
    expect(metro?.indicators.kemiskinan.byYear[2025].classId).toBe("K1");

    expect(payload.indicatorSummaries.kemiskinan.classCounts).toEqual({
      K1: 6,
      K2: 5,
      K3: 3,
      K4: 1,
      K5: 0,
    });
    expect(payload.indicatorSummariesByYear[2021].kemiskinan.classCounts).toEqual({
      K1: 2,
      K2: 4,
      K3: 4,
      K4: 4,
      K5: 1,
    });
    expect(payload.indicatorSummaries.rls.classCounts).toEqual({
      K1: 1,
      K2: 2,
      K3: 5,
      K4: 5,
      K5: 2,
    });
    expect(payload.indicatorSummariesByYear[2021].rls.classCounts).toEqual({
      K1: 3,
      K2: 6,
      K3: 2,
      K4: 2,
      K5: 2,
    });
    expect(payload.indicatorSummaries.uhh.classCounts).toEqual({
      K1: 0,
      K2: 0,
      K3: 7,
      K4: 6,
      K5: 2,
    });
    expect(payload.indicatorSummariesByYear[2021].uhh.classCounts).toEqual({
      K1: 10,
      K2: 3,
      K3: 1,
      K4: 1,
      K5: 0,
    });
  });

  it("loads, caches, deduplicates in-flight fetches, and rejects malformed GeoJSON", async () => {
    const geo = loadGeographic2025Summary();
    const validCollection = {
      type: "FeatureCollection",
      features: geo.regions.map((props) => ({
        type: "Feature",
        id: props.kode_wilayah,
        properties: { ...props },
        geometry: {
          type: "MultiPolygon",
          coordinates: [[[[105, -5], [105.1, -5], [105.1, -5.1], [105, -5]]]],
        },
      })),
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => validCollection,
    });
    vi.stubGlobal("fetch", fetchMock);

    // Concurrent calls share single in-flight fetch
    const [r1, r2] = await Promise.all([
      loadLampungGeoJson2025(),
      loadLampungGeoJson2025(),
    ]);
    expect(r1.features).toHaveLength(15);
    expect(r2).toBe(r1);
    // Subsequent call reads memory cache
    const r3 = await loadLampungGeoJson2025();
    expect(r3).toBe(r1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Error paths
    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/HTTP 503/);

    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => null })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/tidak valid/);

    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "Feature", features: [] }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/FeatureCollection/);

    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "FeatureCollection", features: [] }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/tepat 15/);

    // Duplicate BPS code
    const dupFeatures = [...validCollection.features.slice(0, 14), validCollection.features[0]!];
    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "FeatureCollection", features: dupFeatures }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/Duplikasi/);

    // Unknown BPS code
    const unknownFeatures = [
      ...validCollection.features.slice(0, 14),
      {
        ...validCollection.features[14]!,
        properties: { ...validCollection.features[14]!.properties, kode_wilayah: "9999" },
      },
    ];
    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "FeatureCollection", features: unknownFeatures }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/tidak dikenal/);

    // Invalid geometry
    const badGeom = [
      ...validCollection.features.slice(0, 14),
      {
        ...validCollection.features[14]!,
        geometry: { type: "Point", coordinates: [] },
      },
    ];
    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "FeatureCollection", features: badGeom }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/MultiPolygon/);

    // Non-finite value
    const badNum = [
      ...validCollection.features.slice(0, 14),
      {
        ...validCollection.features[14]!,
        properties: { ...validCollection.features[14]!.properties, uhh_2025: Number.NaN },
      },
    ];
    clearLampungGeoJsonCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ type: "FeatureCollection", features: badNum }),
      })
    );
    await expect(loadLampungGeoJson2025()).rejects.toThrow(/tidak lengkap/);

    // User-friendly Indonesian GeoJSON error translation (never leaks raw "Failed to fetch")
    const netMsg = formatGeoJsonUserError(new TypeError("Failed to fetch"));
    expect(netMsg).not.toMatch(/Failed to fetch/i);
    expect(netMsg).toMatch(/koneksi/i);
    expect(
      formatGeoJsonUserError(new Error("Gagal mengunduh berkas GeoJSON 2025 (HTTP 503)."))
    ).toMatch(/503/);
    expect(formatGeoJsonUserError(new SyntaxError("Unexpected token <"))).toMatch(
      /dibaca/i
    );
    expect(formatGeoJsonUserError(new Error("Struktur GeoJSON tidak valid."))).toMatch(
      /keutuhan peta/i
    );
  });
});
