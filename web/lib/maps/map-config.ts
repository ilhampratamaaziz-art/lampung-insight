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

export const MAP_DEFAULT_YEAR = 2025 as const;

export const MAP_YEAR_OPTIONS: readonly {
  readonly year: ApprovedYear;
  readonly available: boolean;
  readonly statusLabel: string;
}[] = Object.freeze([
  { year: 2025, available: true, statusLabel: "Tersedia" },
  { year: 2024, available: true, statusLabel: "Tersedia" },
  { year: 2023, available: true, statusLabel: "Tersedia" },
  { year: 2022, available: true, statusLabel: "Tersedia" },
  { year: 2021, available: true, statusLabel: "Tersedia" },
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
    gvf: "0,9509",
    classes: freezeClasses([
      {
        id: "K1",
        min: 5.92,
        max: 8.67,
        rangeLabel: "5,92% – 8,67%",
        fillHex: "#E3EFF8",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 8.68,
        max: 11.44,
        rangeLabel: "8,68% – 11,44%",
        fillHex: "#ABD0EB",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 11.45,
        max: 13.34,
        rangeLabel: "11,45% – 13,34%",
        fillHex: "#5FA2D3",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 13.35,
        max: 16.35,
        rangeLabel: "13,35% – 16,35%",
        fillHex: "#2875B8",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 16.36,
        max: 19.63,
        rangeLabel: "16,36% – 19,63%",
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
    gvf: "0,9909",
    classes: freezeClasses([
      {
        id: "K1",
        min: 7.08,
        max: 7.47,
        rangeLabel: "7,08 – 7,47 Tahun",
        fillHex: "#E2F3EC",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 7.48,
        max: 7.85,
        rangeLabel: "7,48 – 7,85 Tahun",
        fillHex: "#A6DBC5",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 7.86,
        max: 8.27,
        rangeLabel: "7,86 – 8,27 Tahun",
        fillHex: "#52B38C",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 8.28,
        max: 9.85,
        rangeLabel: "8,28 – 9,85 Tahun",
        fillHex: "#16865A",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 9.86,
        max: 11.19,
        rangeLabel: "9,86 – 11,19 Tahun",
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
    gvf: "0,9377",
    classes: freezeClasses([
      {
        id: "K1",
        min: 73.4,
        max: 73.76,
        rangeLabel: "73,40 – 73,76 Tahun",
        fillHex: "#FBF0D9",
        textHex: "#102B46",
      },
      {
        id: "K2",
        min: 73.77,
        max: 74.09,
        rangeLabel: "73,77 – 74,09 Tahun",
        fillHex: "#F1CF8A",
        textHex: "#102B46",
      },
      {
        id: "K3",
        min: 74.1,
        max: 74.49,
        rangeLabel: "74,10 – 74,49 Tahun",
        fillHex: "#DA9F39",
        textHex: "#102B46",
      },
      {
        id: "K4",
        min: 74.5,
        max: 75.03,
        rangeLabel: "74,50 – 75,03 Tahun",
        fillHex: "#AC6D11",
        textHex: "#FFFFFF",
      },
      {
        id: "K5",
        min: 75.04,
        max: 75.86,
        rangeLabel: "75,04 – 75,86 Tahun",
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

export interface FisherJenksBreakSummary {
  readonly gvf: string;
  readonly boundaries: readonly { readonly min: number; readonly max: number }[];
}

/**
 * Exact 1D Fisher–Jenks (Ckmeans) dynamic programming optimal breaks over sorted values.
 * Used to verify the pooled 5-year (2021–2025, n = 75) choropleth breakpoints.
 */
export function computeFisherJenksSummary(
  values: readonly number[],
  k = 5
): FisherJenksBreakSummary {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mat1 = Array.from({ length: n + 1 }, () => new Array<number>(k + 1).fill(0));
  const mat2 = Array.from({ length: n + 1 }, () =>
    new Array<number>(k + 1).fill(Number.POSITIVE_INFINITY)
  );
  for (let i = 1; i <= k; i += 1) {
    mat1[1]![i] = 1;
    mat2[1]![i] = 0;
  }
  for (let l = 2; l <= n; l += 1) {
    let sum = 0;
    let sumSq = 0;
    let w = 0;
    for (let m = 1; m <= l; m += 1) {
      const i3 = l - m + 1;
      const val = sorted[i3 - 1] ?? 0;
      w += 1;
      sum += val;
      sumSq += val * val;
      const variance = sumSq - (sum * sum) / w;
      const i4 = i3 - 1;
      if (i4 !== 0) {
        for (let j = 2; j <= k; j += 1) {
          if ((mat2[l]![j] ?? Number.POSITIVE_INFINITY) >= variance + (mat2[i4]![j - 1] ?? 0)) {
            mat1[l]![j] = i3;
            mat2[l]![j] = variance + (mat2[i4]![j - 1] ?? 0);
          }
        }
      }
    }
    mat1[l]![1] = 1;
    mat2[l]![1] = sumSq - (sum * sum) / w;
  }
  const sdam = mat2[n]![1] ?? 1;
  const sdcm = mat2[n]![k] ?? 0;
  const gvfNum = sdam > 0 ? 1 - sdcm / sdam : 1;

  let idx = n;
  const spans: { readonly start: number; readonly end: number }[] = [];
  for (let j = k; j >= 1; j -= 1) {
    const startOneBased = j === 1 ? 1 : (mat1[idx]![j] ?? 1);
    spans.unshift({ start: startOneBased - 1, end: idx - 1 });
    idx = startOneBased - 1;
  }

  const boundaries = spans.map((sp, i) => {
    const rawMin = sorted[sp.start] ?? 0;
    const rawMax = sorted[sp.end] ?? 0;
    const prevMax = i > 0 ? (sorted[spans[i - 1]!.end] ?? rawMin) : null;
    const nextMin = i + 1 < spans.length ? (sorted[spans[i + 1]!.start] ?? rawMax) : null;

    const min =
      prevMax !== null ? Number((Math.floor(((prevMax + rawMin) / 2) * 100) / 100 + 0.01).toFixed(2)) : rawMin;
    const max =
      nextMin !== null ? Number((Math.floor(((rawMax + nextMin) / 2) * 100) / 100).toFixed(2)) : rawMax;
    return { min, max };
  });

  return {
    gvf: gvfNum.toFixed(4).replace(".", ","),
    boundaries,
  };
}

/**
 * Classifies an observation (any year 2021–2025) strictly into the unified
 * pooled 5-year Fisher–Jenks (k = 5) class using upper-bound thresholds so classes
 * remain directly comparable across years.
 */
export function classifyIndicatorValue(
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

/** Alias preserved for backwards compatibility. */
export const classifyIndicatorValue2025 = classifyIndicatorValue;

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
  readonly selectedYear: ApprovedYear;
  readonly selectedRegionCode: RegionCode | null;
  readonly noticeType: "invalid_url" | null;
}

const AVAILABLE_MAP_YEARS_SET = new Set(["2021", "2022", "2023", "2024", "2025"]);

export function resolveMapYearParam(raw: string | null): ApprovedYear | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!AVAILABLE_MAP_YEARS_SET.has(trimmed)) return null;
  return Number(trimmed) as ApprovedYear;
}

/**
 * Pure parser for `/peta-interaktif/` URL query parameters (`?indikator=`, `?wilayah=`, `?tahun=`).
 * Preserves any valid indicator, valid year (`2021`–`2025`), and valid region even if another parameter is invalid.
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
  let selectedYear: ApprovedYear = MAP_DEFAULT_YEAR;
  let selectedRegionCode: RegionCode | null = null;
  let invalidDetected = false;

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
    const resolvedYr = resolveMapYearParam(rawYr);
    if (resolvedYr !== null) {
      selectedYear = resolvedYr;
    } else {
      invalidDetected = true;
    }
  }

  return {
    indicatorId,
    selectedYear,
    selectedRegionCode,
    noticeType: invalidDetected ? "invalid_url" : null,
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
  selectedRegionCode: RegionCode | null,
  selectedYear?: ApprovedYear
): string {
  const params = new URLSearchParams(currentSearch);
  params.set("indikator", toMapIndicatorParam(indicatorId));
  if (selectedRegionCode) {
    params.set("wilayah", selectedRegionCode);
  } else {
    params.delete("wilayah");
  }
  if (selectedYear !== undefined) {
    params.set("tahun", String(selectedYear));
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
