import { describe, expect, it } from "vitest";
import { cn } from "@/lib/cn";
import {
  buildPageMetadata,
  getVerifiedSiteUrl,
  normalizeCanonicalPath,
} from "@/lib/seo";
import {
  hasSpreadsheetFormulaInjection,
  parseCsvText,
} from "@/lib/data/csv-parser";
import {
  formatIdNumber,
  formatIndicatorChange,
  formatIndicatorNumeric,
  formatIndicatorValue,
  formatIsoDateId,
  formatYear,
} from "@/lib/data/formatters";
import {
  loadAllDatasetRecords,
  loadDatasetPayload,
  loadDatasetSummary,
  loadGeographic2025Summary,
  loadPublicMetadataPayload,
} from "@/lib/data/dataset";
import {
  getAllIndicators,
  getIndicatorById,
  getIndicatorByOfficialName,
  getIndicatorByRouteSlug,
  getOfficialIndicatorName,
  resolveIndicatorId,
} from "@/lib/data/indicators";
import {
  getAllRegions,
  getAvailableRegionCodes,
  getAvailableRegions,
  getGeographic2025Summary,
  getRegion2025GeoProperties,
  getRegionByCode,
  getRegionByName,
} from "@/lib/data/regions";
import {
  getAllIndicatorProvenance,
  getDataProvenance,
  getGeographicDisclaimer,
  getGeographicProvenance,
  getIndicatorProvenance,
  getIndicatorVariableId,
  getKnownLimitations,
  getPublicDownloadCatalog,
  getPublicMetadata,
  getSourceAttribution,
} from "@/lib/data/metadata";
import {
  getAllObservations,
  getAvailableYears,
  getDatasetSummary,
  getObservation,
  getObservationsByIndicator,
  getObservationsByIndicatorAndYear,
  getObservationsByRegion,
  getObservationsByRegionAndIndicator,
  getObservationsByYear,
} from "@/lib/data/queries";
import {
  calculateAverageRanks,
  calculateMax,
  calculateMean,
  calculateMin,
  calculateRange,
  compareWithPreviousYear,
  compareYears,
  getLatestObservation,
  summarizeObservations,
} from "@/lib/data/statistics";
import type { DatasetRecord } from "@/types/data.types";

describe("Core utilities (cn & seo)", () => {
  it("joins class names cleanly while skipping falsy values", () => {
    expect(cn("a", false, null, undefined, "b", "c")).toBe("a b c");
    expect(cn()).toBe("");
  });

  it("builds Indonesian Open Graph metadata without inventing a production domain", () => {
    const meta = buildPageMetadata({
      title: "Uji Halaman",
      description: "Deskripsi uji",
      keywords: ["uji"],
    });
    expect(meta.title).toBe("Uji Halaman | Lampung Insight");
    expect(meta.description).toBe("Deskripsi uji");
    expect(meta.metadataBase).toBeUndefined();
    expect(meta.openGraph).toMatchObject({
      locale: "id_ID",
      siteName: "Lampung Insight",
    });
  });
});

describe("RFC 4180 CSV parser & formula injection scanner", () => {
  it("parses UTF-8 BOM, quoted commas, escaped quotes, CRLF and LF", () => {
    const sample =
      '\uFEFF"a","b","c"\r\n"Lampung, Barat","val ""1""",12.34\n"Metro","ok",6.44\n\n';
    const parsed = parseCsvText(sample);
    expect(parsed.hasBom).toBe(true);
    expect(parsed.headers).toEqual(["a", "b", "c"]);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toEqual({
      a: "Lampung, Barat",
      b: 'val "1"',
      c: "12.34",
    });
    expect(parsed.rows[1]?.a).toBe("Metro");
    expect(Object.isFrozen(parsed.rows[0])).toBe(true);
  });

  it("handles empty CSV text cleanly", () => {
    const empty = parseCsvText("   \n");
    expect(empty.headers).toEqual([]);
    expect(empty.rows).toEqual([]);
  });

  it("detects spreadsheet formula injection prefixes and allows safe values", () => {
    expect(hasSpreadsheetFormulaInjection("")).toBe(false);
    expect(hasSpreadsheetFormulaInjection("Metro")).toBe(false);
    expect(hasSpreadsheetFormulaInjection("12.34")).toBe(false);
    for (const prefix of ["=SUM(A1)", "+1", "-2", "@cmd", "\tx", "\rx"]) {
      expect(hasSpreadsheetFormulaInjection(prefix)).toBe(true);
    }
  });
});

describe("Indonesian presentation formatters (id-ID)", () => {
  it("formats numbers with decimal comma, typographic minus, and missing fallback", () => {
    expect(formatIdNumber(10.1, 2)).toBe("10,10");
    expect(formatIdNumber(-2.6, 2)).toBe("\u22122,60");
    expect(formatIdNumber(null)).toBe("Tidak tersedia");
    expect(formatIdNumber(undefined)).toBe("Tidak tersedia");
    expect(formatIdNumber(Number.NaN)).toBe("Tidak tersedia");
    expect(formatIdNumber(Number.POSITIVE_INFINITY)).toBe("Tidak tersedia");
  });

  it("formats indicator values preserving exact raw precision and units", () => {
    expect(formatIndicatorNumeric(10.1, "kemiskinan", "10.10")).toBe("10,10");
    expect(formatIndicatorNumeric(1250.5, "rls", "1250.50")).toBe("1.250,50");
    expect(formatIndicatorNumeric(-2.5, "kemiskinan", "-2.50")).toBe(
      "\u22122,50"
    );
    expect(formatIndicatorNumeric(null, "kemiskinan")).toBe("Tidak tersedia");
    expect(formatIndicatorValue(10.1, "kemiskinan", "10.10")).toBe("10,10%");
    expect(formatIndicatorValue(11.19, "rls", "11.19")).toBe("11,19 Tahun");
    expect(formatIndicatorValue(75.86, "uhh")).toBe("75,86 Tahun");
    expect(formatIndicatorValue(-1.5, "kemiskinan", "-1.50")).toBe(
      "\u22121,50%"
    );
    expect(formatIndicatorValue(null, "kemiskinan")).toBe("Tidak tersedia");
  });

  it("formats signed indicator changes with pp for poverty and Tahun for RLS/UHH", () => {
    expect(formatIndicatorChange(-2.601333, "kemiskinan")).toBe(
      "\u22122,60 pp"
    );
    expect(formatIndicatorChange(0.36, "rls")).toBe("+0,36 Tahun");
    expect(formatIndicatorChange(0, "uhh")).toBe("0,00 Tahun");
    expect(formatIndicatorChange(null, "uhh")).toBe("Tidak tersedia");
  });

  it("formats valid integer years and rejects non-integers", () => {
    expect(formatYear(2025)).toBe("2025");
    expect(formatYear(2025.5)).toBe("Tidak tersedia");
    expect(formatYear(null)).toBe("Tidak tersedia");
  });
});

describe("Read-only dataset, indicators, regions, and metadata modules", () => {
  it("loads deeply frozen immutable payloads with 225 records and 15 regions", () => {
    const records = loadAllDatasetRecords();
    expect(records).toHaveLength(225);
    expect(Object.isFrozen(records)).toBe(true);
    expect(Object.isFrozen(records[0])).toBe(true);
    expect(loadDatasetPayload().records).toHaveLength(225);
    expect(loadDatasetSummary().totalObservations).toBe(225);
    expect(loadPublicMetadataPayload().validationStatus).toBe("LOLOS");
    expect(loadGeographic2025Summary().featureCount).toBe(15);
  });

  it("resolves indicators strictly by ID, official name, and route slug", () => {
    expect(getAllIndicators()).toHaveLength(3);
    expect(getIndicatorById("kemiskinan")?.bpsVariableId).toBe(36);
    expect(getIndicatorById("invalid")).toBeNull();
    expect(
      getIndicatorByOfficialName("Rata-rata Lama Sekolah (Metode Baru)")?.id
    ).toBe("rls");
    expect(getIndicatorByOfficialName("Unknown")).toBeNull();
    expect(getIndicatorByRouteSlug("pendidikan")?.id).toBe("rls");
    expect(getIndicatorByRouteSlug("kesehatan")?.id).toBe("uhh");
    expect(getIndicatorByRouteSlug("kemiskinan")?.id).toBe("kemiskinan");
    expect(getIndicatorByRouteSlug("lainnya")).toBeNull();
    expect(resolveIndicatorId(" uhh ")).toBe("uhh");
    expect(
      resolveIndicatorId("Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)")
    ).toBe("uhh");
    expect(resolveIndicatorId("AHH SP2010")).toBeNull();
    expect(getOfficialIndicatorName("kemiskinan")).toBe(
      "Persentase Penduduk Miskin"
    );
  });

  it("resolves all 15 regions strictly without fuzzy matching", () => {
    expect(getAllRegions()).toHaveLength(15);
    expect(getAvailableRegions()).toHaveLength(15);
    expect(getAvailableRegionCodes()).toHaveLength(15);
    expect(getRegionByName("Metro")?.bpsCode).toBe("1872");
    expect(getRegionByName("Kota Metro")).toBeNull();
    expect(getRegionByCode("1810")?.kemendagriPumCode).toBe("18.10");
    expect(getRegionByCode("9999")).toBeNull();
    expect(getGeographic2025Summary().matchedIndicatorValues).toBe(45);
    expect(getRegion2025GeoProperties("1872")?.kabupaten_kota).toBe("Metro");
    expect(getRegion2025GeoProperties("Pringsewu")?.kode_kemendagri_pum).toBe(
      "18.10"
    );
    expect(getRegion2025GeoProperties("Unknown")).toBeNull();
  });

  it("exposes sanitized public metadata, provenance, and downloads", () => {
    expect(getPublicMetadata().datasetVersion).toContain("v1.0.0");
    expect(getDataProvenance().validationStatus).toBe("LOLOS");
    expect(getIndicatorProvenance("rls")?.variableId).toBe(243);
    expect(getIndicatorProvenance("bad")).toBeNull();
    expect(getAllIndicatorProvenance()).toHaveLength(3);
    expect(getGeographicProvenance().crs).toContain("EPSG:4326");
    expect(getPublicDownloadCatalog().length).toBeGreaterThanOrEqual(4);
    expect(getSourceAttribution()).toContain("BPS");
    expect(getGeographicDisclaimer()).toContain("Wilkerstat");
    expect(getKnownLimitations().length).toBeGreaterThan(0);
    expect(getIndicatorVariableId("kemiskinan")).toBe(36);
    expect(getIndicatorVariableId("rls")).toBe(243);
    expect(getIndicatorVariableId("uhh")).toBe(241);
  });
});

describe("DAL queries & deterministic descriptive statistics", () => {
  it("queries observations accurately and rejects unsupported inputs explicitly", () => {
    expect(getAllObservations().count).toBe(225);
    expect(getAvailableYears()).toEqual([2021, 2022, 2023, 2024, 2025]);
    expect(getDatasetSummary().regionCount).toBe(15);

    expect(getObservationsByIndicator("kemiskinan").count).toBe(75);
    expect(getObservationsByIndicator("ipm").status).toBe(
      "unsupported_indicator"
    );

    expect(getObservationsByYear(2025).count).toBe(45);
    expect(getObservationsByYear(2020).status).toBe("unavailable_year");

    expect(getObservationsByRegion("Metro").count).toBe(15);
    expect(getObservationsByRegion("Jakarta").status).toBe("unknown_region");

    expect(getObservationsByIndicatorAndYear("rls", 2025).count).toBe(15);
    expect(getObservationsByIndicatorAndYear("bad", 2025).status).toBe(
      "unsupported_indicator"
    );
    expect(getObservationsByIndicatorAndYear("rls", 2026).status).toBe(
      "unavailable_year"
    );

    const series = getObservationsByRegionAndIndicator("Metro", "uhh");
    expect(series.status).toBe("ok");
    expect(series.data.map((r) => r.tahun)).toEqual([
      2021, 2022, 2023, 2024, 2025,
    ]);
    expect(getObservationsByRegionAndIndicator("Bad", "uhh").status).toBe(
      "unknown_region"
    );
    expect(getObservationsByRegionAndIndicator("Metro", "bad").status).toBe(
      "unsupported_indicator"
    );

    expect(getObservation("Lampung Utara", "kemiskinan", 2025).record?.nilai).toBe(
      15.78
    );
    expect(getObservation("Bad", "kemiskinan", 2025).status).toBe(
      "unknown_region"
    );
    expect(getObservation("Metro", "bad", 2025).status).toBe(
      "unsupported_indicator"
    );
    expect(getObservation("Metro", "rls", 2019).status).toBe(
      "unavailable_year"
    );
  });

  it("computes mean, min, max, range, summaries, latest, and year comparisons accurately", () => {
    expect(calculateMean([])).toBeNull();
    expect(calculateMean([null, undefined, Number.NaN])).toBeNull();
    expect(calculateMean([10, 20, null])).toBe(15);
    expect(calculateMin([])).toBeNull();
    expect(calculateMin([5, 2, 9, null])).toBe(2);
    expect(calculateMax([])).toBeNull();
    expect(calculateMax([5, 2, 9, null])).toBe(9);
    expect(calculateRange([])).toBeNull();
    expect(calculateRange([5.92, 15.78])).toBe(9.86);

    const pov2025 = getObservationsByIndicatorAndYear("kemiskinan", 2025).data;
    const summary = summarizeObservations(pov2025);
    expect(summary.count).toBe(15);
    expect(summary.missingCount).toBe(0);
    expect(Number(summary.mean?.toFixed(6))).toBe(9.546);
    expect(summary.min).toBe(5.92);
    expect(summary.max).toBe(15.78);
    expect(summary.range).toBe(9.86);
    expect(summary.minRegions).toEqual(["Mesuji"]);
    expect(summary.maxRegions).toEqual(["Lampung Utara"]);

    const emptySummary = summarizeObservations([
      { ...pov2025[0]!, nilai: null, valueState: "missing" } as DatasetRecord,
    ]);
    expect(emptySummary.validCount).toBe(0);
    expect(emptySummary.missingCount).toBe(1);
    expect(emptySummary.mean).toBeNull();

    const latest = getLatestObservation("Metro", "rls");
    expect(latest.status).toBe("ok");
    expect(latest.record?.tahun).toBe(2025);
    expect(latest.record?.nilai).toBe(11.19);
    expect(getLatestObservation("Unknown", "rls").status).toBe("unknown_region");

    const cmp = compareYears("Lampung Utara", "kemiskinan", 2021, 2025);
    expect(cmp.status).toBe("ok");
    expect(cmp.absoluteChange).toBe(-3.85);
    expect(compareYears("Metro", "bad", 2021, 2025).status).toBe("unavailable");
    expect(compareYears("Metro", "rls", 2020, 2025).status).toBe("unavailable");

    expect(compareWithPreviousYear("Metro", "rls", 2021).status).toBe(
      "unavailable"
    );
    expect(compareWithPreviousYear("Metro", "rls", 2025).status).toBe("ok");
  });

  it("computes tie-safe average ranks and handles empty/invalid inputs without mutating valid 2025 ranks", () => {
    // Empty and all-invalid inputs return empty maps safely
    expect(calculateAverageRanks([], "lower").size).toBe(0);
    expect(
      calculateAverageRanks(
        [
          { key: "A", value: null },
          { key: "B", value: undefined },
          { key: "C", value: Number.NaN },
          { key: "D", value: Number.POSITIVE_INFINITY },
        ],
        "higher"
      ).size
    ).toBe(0);

    // Ties receive exact fractional average rank: (1+2)/2+1 = 2.5
    const lowerTies = calculateAverageRanks(
      [
        { key: "A", value: 5.0 },
        { key: "B", value: 7.0 },
        { key: "C", value: 7.0 },
        { key: "D", value: 10.0 },
        { key: "E", value: null },
      ],
      "lower"
    );
    expect(lowerTies.get("A")).toBe(1);
    expect(lowerTies.get("B")).toBe(2.5);
    expect(lowerTies.get("C")).toBe(2.5);
    expect(lowerTies.get("D")).toBe(4);
    expect(lowerTies.has("E")).toBe(false);

    // Higher-is-better with 3-way tie
    const higherTies = calculateAverageRanks(
      [
        { key: "X", value: 80 },
        { key: "Y", value: 80 },
        { key: "Z", value: 80 },
        { key: "W", value: 70 },
      ],
      "higher"
    );
    expect(higherTies.get("X")).toBe(2);
    expect(higherTies.get("Y")).toBe(2);
    expect(higherTies.get("Z")).toBe(2);
    expect(higherTies.get("W")).toBe(4);

    // Regression against actual 2025 BPS Kemiskinan data (15 distinct regions)
    const pov2025 = getObservationsByIndicatorAndYear("kemiskinan", 2025).data;
    const povRanks = calculateAverageRanks(
      pov2025.map((r) => ({ key: r.kabupaten_kota, value: r.nilai })),
      "lower"
    );
    expect(povRanks.size).toBe(15);
    expect(povRanks.get("Mesuji")).toBe(1);
    expect(povRanks.get("Lampung Utara")).toBe(15);
  });

  it("formats Indonesian calendar dates and guards SEO site URL against localhost/placeholders", () => {
    expect(formatIsoDateId("2026-11-25")).toBe("25 November 2026");
    expect(formatIsoDateId("2025-03-01")).toBe("1 Maret 2025");
    expect(formatIsoDateId(null)).toBe("Tidak tersedia");
    expect(formatIsoDateId("invalid")).toBe("invalid");

    expect(getVerifiedSiteUrl(undefined)).toBeNull();
    expect(getVerifiedSiteUrl("")).toBeNull();
    expect(getVerifiedSiteUrl("http://localhost:3000")).toBeNull();
    expect(getVerifiedSiteUrl("http://127.0.0.1:4173")).toBeNull();
    expect(getVerifiedSiteUrl("https://example.com")).toBeNull();
    expect(getVerifiedSiteUrl("https://lampung-insight.pages.dev/")).toBe(
      "https://lampung-insight.pages.dev"
    );
    expect(normalizeCanonicalPath("/kemiskinan")).toBe("/kemiskinan/");
    expect(normalizeCanonicalPath("/")).toBe("/");

    const prevSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    try {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      const withoutDomain = buildPageMetadata({
        title: "Tes",
        description: "Deskripsi",
        pathname: "/kemiskinan/",
      });
      expect(withoutDomain.alternates).toBeUndefined();
      expect(withoutDomain.openGraph?.images).toBeUndefined();

      process.env.NEXT_PUBLIC_SITE_URL = "https://lampung-insight.pages.dev";
      const withDomain = buildPageMetadata({
        title: "Tes",
        description: "Deskripsi",
        pathname: "/kemiskinan/",
      });
      expect(withDomain.alternates?.canonical).toBe(
        "https://lampung-insight.pages.dev/kemiskinan/"
      );
      expect(withDomain.openGraph?.images).toBeDefined();

      const notFoundMeta = buildPageMetadata({
        title: "404",
        description: "Tidak ditemukan",
        noIndex: true,
      });
      expect(notFoundMeta.robots).toEqual({ index: false, follow: false });
    } finally {
      if (prevSiteUrl === undefined) {
        delete process.env.NEXT_PUBLIC_SITE_URL;
      } else {
        process.env.NEXT_PUBLIC_SITE_URL = prevSiteUrl;
      }
    }
  });
});
