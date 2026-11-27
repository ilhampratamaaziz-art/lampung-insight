/**
 * Approved Wave 3C.3 / Wave 3D.2 / Wave 3D.3 choropleth classification,
 * sequential color palettes, and map configuration for Lampung Insight (Wave 4F).
 *
 * - Exact Fisher–Jenks (k = 5) natural break thresholds from BPS_WAVE_3C3_VISUAL_QA_REPORT.md.
 * - Strict 2025 geographic reference year lock (2021–2024 historical boundaries unavailable).
 * - Zero external basemap dependency (Gate 1 #4: Editorial Civic Intelligence sea canvas #EAF2F8).
 */

import type { ApprovedYear, IndicatorId, RegionCode } from "@/types/data.types";

export type FisherJenksClassId = "K1" | "K2" | "K3" | "K4" | "K5";

export interface FisherJenksClassSpec {
  readonly id: FisherJenksClassId;
  readonly min: number;
  readonly max: number;
  readonly rangeLabel: string;
  readonly fillHex: string;
  readonly textHex: string;
}

export interface MapIndicatorConfig {
  readonly id: IndicatorId;
  readonly routeSlug: "kemiskinan" | "pendidikan" | "kesehatan";
  readonly tabLabel: string;
  readonly officialName: string;
  readonly shortLabel: string;
  readonly displayUnit: "%" | "Tahun";
  readonly changeUnitShort: "pp" | "Tahun";
  readonly bpsVariableId: 36 | 243 | 241;
  readonly methodLabel: string;
  readonly rankDirectionNote: string;
  readonly preferredDirection: "lower" | "higher";
  readonly gvf: string;
  readonly classes: readonly FisherJenksClassSpec[];
}

export const MAP_PUBLIC_GEOJSON_URL = "/geojson/lampung_indicators_2025.geojson";
export const MAP_REFERENCE_YEAR = 2025 as const;

export const MAP_CANVAS_COLORS = {
  seaBackground: "#EAF2F8",
  graticuleLine: "#D4E1EC",
  borderDefault: "#FFFFFF",
  borderHover: "#102B46",
  borderSelected: "#102B46",
  noDataFill: "#CBD5E1",
} as const;

export const MAP_YEAR_OPTIONS: readonly {
  readonly year: ApprovedYear;
  readonly available: boolean;
  readonly statusLabel: string;
}[] = Object.freeze([
  { year: 2025, available: true, statusLabel: "Tersedia" },
  { year: 2024, available: false, statusLabel: "Belum tersedia di peta" },
  { year: 2023, available: false, statusLabel: "Belum tersedia di peta" },
  { year: 2022, available: false, statusLabel: "Belum tersedia di peta" },
  { year: 2021, available: false, statusLabel: "Belum tersedia di peta" },
]);

/**
 * Small urban / compact regions highlighted as quick-select pills per Wave 3D.2
 * so users on 375px mobile viewports can effortlessly inspect Kota Metro & Kota Bandar Lampung.
 */
export const QUICK_FOCUS_REGION_CODES: readonly RegionCode[] = Object.freeze([
  "1872", // Metro
  "1871", // Bandar Lampung
  "1810", // Pringsewu
]);

function freezeClasses(
  items: readonly FisherJenksClassSpec[]
): readonly FisherJenksClassSpec[] {
  return Object.freeze(items.map((item) => Object.freeze(item)));
}

export const MAP_INDICATOR_CONFIGS: Readonly<
  Record<IndicatorId, MapIndicatorConfig>
> = Object.freeze({
  kemiskinan: {
    id: "kemiskinan",
    routeSlug: "kemiskinan",
    tabLabel: "Kemiskinan (%)",
    officialName: "Persentase Penduduk Miskin",
    shortLabel: "Kemiskinan",
    displayUnit: "%",
    changeUnitShort: "pp",
    bpsVariableId: 36,
    methodLabel: "Seri Maret · var_id 36",
    rankDirectionNote: "Peringkat #1 = persentase kemiskinan terendah",
    preferredDirection: "lower",
    gvf: "0,9815",
    classes: freezeClasses([
      {
        id: "K1",
        min: 5.92,
        max: 6.83,
        rangeLabel: "5,92% – 6,83%",
        fillHex: "#E3EFF8",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 6.84,
        max: 8.48,
        rangeLabel: "6,84% – 8,48%",
        fillHex: "#ABD0EB",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 8.49,
        max: 10.52,
        rangeLabel: "8,49% – 10,52%",
        fillHex: "#5FA2D3",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 10.53,
        max: 13.96,
        rangeLabel: "10,53% – 13,96%",
        fillHex: "#2875B8",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 13.97,
        max: 15.78,
        rangeLabel: "13,97% – 15,78%",
        fillHex: "#0F385E",
        textHex: "#FFFFFF",
      },
    ]),
  },
  rls: {
    id: "rls",
    routeSlug: "pendidikan",
    tabLabel: "Pendidikan — RLS (Tahun)",
    officialName: "Rata-rata Lama Sekolah (Metode Baru)",
    shortLabel: "RLS (Metode Baru)",
    displayUnit: "Tahun",
    changeUnitShort: "Tahun",
    bpsVariableId: 243,
    methodLabel: "Metode Baru · var_id 243",
    rankDirectionNote: "Peringkat #1 = Rata-rata Lama Sekolah tertinggi",
    preferredDirection: "higher",
    gvf: "0,9932",
    classes: freezeClasses([
      {
        id: "K1",
        min: 7.3,
        max: 7.46,
        rangeLabel: "7,30 – 7,46 Tahun",
        fillHex: "#E2F3EC",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 7.47,
        max: 7.86,
        rangeLabel: "7,47 – 7,86 Tahun",
        fillHex: "#A6DBC5",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 7.87,
        max: 8.32,
        rangeLabel: "7,87 – 8,32 Tahun",
        fillHex: "#52B38C",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 8.33,
        max: 9.93,
        rangeLabel: "8,33 – 9,93 Tahun",
        fillHex: "#16865A",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 9.94,
        max: 11.19,
        rangeLabel: "9,94 – 11,19 Tahun",
        fillHex: "#0A472F",
        textHex: "#FFFFFF",
      },
    ]),
  },
  uhh: {
    id: "uhh",
    routeSlug: "kesehatan",
    tabLabel: "Kesehatan — UHH (Tahun)",
    officialName: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
    shortLabel: "UHH (LF SP2020)",
    displayUnit: "Tahun",
    changeUnitShort: "Tahun",
    bpsVariableId: 241,
    methodLabel: "LF SP2020 · var_id 241",
    rankDirectionNote: "Peringkat #1 = Umur Harapan Hidup tertinggi",
    preferredDirection: "higher",
    gvf: "0,9753",
    classes: freezeClasses([
      {
        id: "K1",
        min: 74.16,
        max: 74.47,
        rangeLabel: "74,16 – 74,47 Tahun",
        fillHex: "#FBF0D9",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 74.48,
        max: 74.77,
        rangeLabel: "74,48 – 74,77 Tahun",
        fillHex: "#F1CF8A",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 74.78,
        max: 75.06,
        rangeLabel: "74,78 – 75,06 Tahun",
        fillHex: "#DA9F39",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 75.07,
        max: 75.53,
        rangeLabel: "75,07 – 75,53 Tahun",
        fillHex: "#AC6D11",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 75.54,
        max: 75.86,
        rangeLabel: "75,54 – 75,86 Tahun",
        fillHex: "#683D05",
        textHex: "#FFFFFF",
      },
    ]),
  },
});

export const MAP_INDICATOR_ORDER: readonly IndicatorId[] = Object.freeze([
  "kemiskinan",
  "rls",
  "uhh",
]);

/**
 * Classifies a 2025 numeric observation strictly into its approved Wave 3C.3
 * Fisher–Jenks (k = 5) class using upper-bound thresholds so no boundary value falls through.
 */
export function classifyIndicatorValue2025(
  indicatorId: IndicatorId,
  value: number
): FisherJenksClassSpec {
  const classes = MAP_INDICATOR_CONFIGS[indicatorId].classes;
  for (let i = 0; i < classes.length - 1; i += 1) {
    const cls = classes[i]!;
    if (value <= cls.max + 1e-9) {
      return cls;
    }
  }
  return classes[classes.length - 1]!;
}

/**
 * Canonical URL query slug for an indicator (`kemiskinan` | `pendidikan` | `kesehatan`).
 */
export function toMapIndicatorParam(
  indicatorId: IndicatorId
): "kemiskinan" | "pendidikan" | "kesehatan" {
  return MAP_INDICATOR_CONFIGS[indicatorId].routeSlug;
}

/**
 * Whitelist resolver for `?indikator=` URL query parameters.
 */
export function resolveMapIndicatorParam(raw: string | null): IndicatorId | null {
  if (!raw) return null;
  const norm = raw.trim().toLowerCase();
  if (norm === "kemiskinan" || norm === "poverty") return "kemiskinan";
  if (norm === "pendidikan" || norm === "rls" || norm === "education") return "rls";
  if (norm === "kesehatan" || norm === "uhh" || norm === "health") return "uhh";
  return null;
}

function normalizeSlugToken(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^(kabupaten|kota)\s+/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolves a `?wilayah=` query parameter against the 15 validated Lampung regions
 * using exact BPS 4-digit code, canonical name, administrative name, or hyphenated slug.
 */
export function resolveMapRegionParam(
  raw: string | null,
  regions: readonly {
    readonly kodeWilayah: RegionCode;
    readonly kabupatenKota: string;
    readonly namaAdministratif?: string;
  }[]
): RegionCode | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  const slug = normalizeSlugToken(trimmed);

  const match = regions.find(
    (r) =>
      r.kodeWilayah === trimmed ||
      r.kabupatenKota.toLowerCase() === lower ||
      (r.namaAdministratif !== undefined &&
        r.namaAdministratif.toLowerCase() === lower) ||
      normalizeSlugToken(r.kabupatenKota) === slug ||
      (r.namaAdministratif !== undefined &&
        normalizeSlugToken(r.namaAdministratif) === slug)
  );
  return match ? match.kodeWilayah : null;
}

export interface ParsedMapUrlState {
  readonly indicatorId: IndicatorId;
  readonly selectedRegionCode: RegionCode | null;
  readonly noticeType: "historical_year" | "invalid_url" | null;
}

const HISTORICAL_MAP_YEARS = new Set(["2021", "2022", "2023", "2024"]);

/**
 * Pure parser for `/peta-interaktif/` URL query parameters (`?indikator=`, `?wilayah=`, `?tahun=`).
 * Preserves any valid indicator and valid region even if another parameter is invalid.
 * Distinguishes valid historical years (`2021`–`2024`) from invalid `?tahun=` values.
 */
export function parseMapSearchParams(
  search: string,
  regions: readonly {
    readonly kodeWilayah: RegionCode;
    readonly kabupatenKota: string;
    readonly namaAdministratif?: string;
  }[]
): ParsedMapUrlState {
  const params = new URLSearchParams(search);
  const rawInd = params.get("indikator");
  const rawWil = params.get("wilayah");
  const rawYr = params.get("tahun");

  let indicatorId: IndicatorId = "kemiskinan";
  let selectedRegionCode: RegionCode | null = null;
  let invalidDetected = false;
  let historicalYearDetected = false;

  if (rawInd !== null && rawInd.trim() !== "") {
    const resolvedInd = resolveMapIndicatorParam(rawInd);
    if (resolvedInd) {
      indicatorId = resolvedInd;
    } else {
      invalidDetected = true;
    }
  }

  if (rawWil !== null && rawWil.trim() !== "") {
    const resolvedRegion = resolveMapRegionParam(rawWil, regions);
    if (resolvedRegion) {
      selectedRegionCode = resolvedRegion;
    } else {
      invalidDetected = true;
    }
  }

  if (rawYr !== null && rawYr.trim() !== "") {
    const normalizedYr = rawYr.trim();
    if (normalizedYr === "2025") {
      // Reference year 2025 — valid, no notice needed
    } else if (HISTORICAL_MAP_YEARS.has(normalizedYr)) {
      historicalYearDetected = true;
    } else {
      invalidDetected = true;
    }
  }

  let noticeType: "historical_year" | "invalid_url" | null = null;
  if (historicalYearDetected) {
    noticeType = "historical_year";
  } else if (invalidDetected) {
    noticeType = "invalid_url";
  }

  return {
    indicatorId,
    selectedRegionCode,
    noticeType,
  };
}

/**
 * Builds the synchronized map URL while preserving unrelated query parameters and hash.
 */
export function buildMapQueryUrl(
  pathname: string,
  currentSearch: string,
  hash: string,
  indicatorId: IndicatorId,
  selectedRegionCode: RegionCode | null
): string {
  const params = new URLSearchParams(currentSearch);
  params.set("indikator", toMapIndicatorParam(indicatorId));
  if (selectedRegionCode) {
    params.set("wilayah", selectedRegionCode);
  } else {
    params.delete("wilayah");
  }
  const qs = params.toString();
  return `${pathname}${qs ? `?${qs}` : ""}${hash}`;
}

export function formatMapValueId(
  value: number,
  unit: "%" | "Tahun",
  rawPrecision?: string
): string {
  const base = rawPrecision
    ? rawPrecision.replace(".", ",")
    : value.toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return unit === "%" ? `${base}%` : `${base} ${unit}`;
}

export function formatMapChangeId(
  change: number | null,
  changeUnitShort: "pp" | "Tahun"
): string {
  if (change === null || !Number.isFinite(change)) return "Tidak tersedia";
  const sign = change > 0 ? "+" : change < 0 ? "\u2212" : "";
  const absFormatted = Math.abs(change).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${absFormatted} ${changeUnitShort}`;
}
