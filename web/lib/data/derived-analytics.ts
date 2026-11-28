/**
 * Read-only typed accessor for deterministic derived development analytics.
 * All figures are computed reproducibly from the authoritative 225-observation
 * BPS CSV via `web/scripts/compute-derived-analytics.mjs`.
 *
 * Mandatory label:
 * "Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS."
 */

import type { ApprovedYear, IndicatorId, RegionCode, RegionName } from "@/types/data.types";
import rawDerivedJson from "@/lib/data/generated/derived-analytics.generated.json";

export interface DerivedDisparityAnnualRow {
  readonly indicatorId: IndicatorId;
  readonly indicatorOfficialName: string;
  readonly plainLabel: string;
  readonly year: ApprovedYear;
  readonly n: number;
  readonly mean: number;
  readonly stdDevPopulation: number;
  readonly cvPercent: number;
  readonly min: number;
  readonly minRegions: readonly RegionName[];
  readonly max: number;
  readonly maxRegions: readonly RegionName[];
  readonly gapMaxMin: number;
  readonly unit: string;
  readonly changeUnit: string;
}

export interface DerivedDisparityIndicator {
  readonly indicatorId: IndicatorId;
  readonly officialName: string;
  readonly plainLabel: string;
  readonly shortLabel: string;
  readonly unit: string;
  readonly changeUnit: string;
  readonly preferredDirection: "lower" | "higher";
  readonly cv2021: number;
  readonly cv2025: number;
  readonly cvChange2021To2025: number;
  readonly gap2021: number;
  readonly gap2025: number;
  readonly gapChange2021To2025: number;
  readonly cvTrend: "narrowed" | "widened" | "unchanged";
  readonly gapTrend: "narrowed" | "widened" | "unchanged";
  readonly plainLanguageSummary: string;
  readonly technicalSummary: string;
  readonly annual: readonly DerivedDisparityAnnualRow[];
}

export interface DerivedRlsCityRegencyGapRow {
  readonly year: ApprovedYear;
  readonly cityCount: number;
  readonly regencyCount: number;
  readonly cityMean: number;
  readonly regencyMean: number;
  readonly cityMinusRegencyGap: number;
}

export interface DerivedConvergencePoint {
  readonly region: RegionName;
  readonly bpsCode: RegionCode;
  readonly category: "Kabupaten" | "Kota";
  readonly value2021: number;
  readonly value2025: number;
  readonly change2021To2025: number;
}

export interface DerivedConvergenceIndicator {
  readonly indicatorId: IndicatorId;
  readonly officialName: string;
  readonly plainLabel: string;
  readonly shortLabel: string;
  readonly unit: string;
  readonly changeUnit: string;
  readonly preferredDirection: "lower" | "higher";
  readonly n: number;
  readonly pearsonR: number;
  readonly spearmanRho: number;
  readonly warning: string;
  readonly patternLabel: string;
  readonly directionExplanation: string;
  readonly plainLanguageSummary: string;
  readonly cautionNote: string;
  readonly points: readonly DerivedConvergencePoint[];
}

export type TypologyCategoryKey =
  | "three_dimensions"
  | "exactly_two_dimensions"
  | "one_dimension"
  | "zero_dimensions";

export interface DerivedTypologyRegion {
  readonly region: RegionName;
  readonly bpsCode: RegionCode;
  readonly administrativeType: "Kabupaten" | "Kota";
  readonly kemiskinan2025: number;
  readonly rls2025: number;
  readonly uhh2025: number;
  readonly kemiskinanDeltaFromMedian: number;
  readonly rlsDeltaFromMedian: number;
  readonly uhhDeltaFromMedian: number;
  readonly onExactMedianDimensions: readonly string[];
  readonly challengedKemiskinan: boolean;
  readonly challengedRls: boolean;
  readonly challengedUhh: boolean;
  readonly challengedDimensions: readonly string[];
  readonly challengedCount: number;
  readonly categoryKey: TypologyCategoryKey;
  readonly categoryLabel: string;
}

export interface DerivedPairCorrelation {
  readonly pairId: "kemiskinan-uhh" | "rls-uhh" | "kemiskinan-rls";
  readonly pairLabel: string;
  readonly indicatorA: IndicatorId;
  readonly indicatorB: IndicatorId;
  readonly pooled: {
    readonly n: number;
    readonly pearsonR: number;
    readonly spearmanRho: number;
  };
  readonly annual: readonly {
    readonly year: ApprovedYear;
    readonly n: number;
    readonly pearsonR: number;
    readonly spearmanRho: number;
  }[];
  readonly annualPearsonRange: { readonly min: number; readonly max: number };
  readonly annualSpearmanRange: { readonly min: number; readonly max: number };
  readonly change2021To2025: {
    readonly n: number;
    readonly pearsonR: number;
    readonly spearmanRho: number;
  };
  readonly sensitivityIqr: {
    readonly fullN: number;
    readonly sensitivityN: number;
    readonly excludedCount: number;
    readonly pearsonFull: number;
    readonly pearsonSensitivity: number;
    readonly spearmanFull: number;
    readonly spearmanSensitivity: number;
  };
}

export interface DerivedAnalyticsPayload {
  readonly datasetVersion: string;
  readonly sourceCsvSha256: string;
  readonly sourceObservationCount: number;
  readonly regionCount: number;
  readonly period: string;
  readonly attributionLabel: string;
  readonly downloadLabel: string;
  readonly methodology: {
    readonly stdDevDefinition: "population";
    readonly stdDevFormula: string;
    readonly cvFormula: string;
    readonly spearmanTieHandling: string;
    readonly convergenceChangeFormula: string;
    readonly convergenceSampleSize: number;
    readonly typologyYear: number;
    readonly typologyRules: {
      readonly kemiskinan: string;
      readonly rls: string;
      readonly uhh: string;
      readonly exactMedianBoundaryNote: string;
    };
    readonly nonCausalityDisclaimer: string;
  };
  readonly disparity: {
    readonly plainLanguageExplanation: string;
    readonly indicators: Readonly<Record<IndicatorId, DerivedDisparityIndicator>>;
    readonly rlsCityRegencyGap: readonly DerivedRlsCityRegencyGapRow[];
  };
  readonly correlations: {
    readonly tieMethod: string;
    readonly pairs: readonly DerivedPairCorrelation[];
  };
  readonly convergence: {
    readonly warning: string;
    readonly indicators: Readonly<Record<IndicatorId, DerivedConvergenceIndicator>>;
  };
  readonly typology2025: {
    readonly referenceYear: number;
    readonly regionCount: number;
    readonly medians: Readonly<Record<IndicatorId, number>>;
    readonly counts: {
      readonly threeDimensions: number;
      readonly exactlyTwoDimensions: number;
      readonly atLeastTwoDimensions: number;
      readonly oneDimension: number;
      readonly zeroDimensions: number;
    };
    readonly categories: {
      readonly threeDimensions: readonly RegionName[];
      readonly exactlyTwoDimensions: readonly RegionName[];
      readonly atLeastTwoDimensions: readonly RegionName[];
      readonly oneDimension: readonly RegionName[];
      readonly zeroDimensions: readonly RegionName[];
    };
    readonly regions: readonly DerivedTypologyRegion[];
  };
}

export interface DerivedPublicDownloadEntry {
  readonly id: string;
  readonly title: string;
  readonly format: "CSV" | "JSON";
  readonly publicPath: string;
  readonly description: string;
  readonly yearCoverage: string;
  readonly derivedLabel: string;
}

function deepFreeze<T>(value: T): Readonly<T> {
  if (value !== null && typeof value === "object") {
    Object.freeze(value);
    for (const prop of Object.values(value as Record<string, unknown>)) {
      if (prop !== null && typeof prop === "object" && !Object.isFrozen(prop)) {
        deepFreeze(prop);
      }
    }
  }
  return value;
}

const FROZEN_DERIVED = deepFreeze(
  rawDerivedJson as unknown as DerivedAnalyticsPayload
);

export const DERIVED_PUBLIC_DOWNLOADS: readonly DerivedPublicDownloadEntry[] =
  Object.freeze([
    {
      id: "derived-analytics-json",
      title: "Data Turunan — Ringkasan Lengkap Kesenjangan, Konvergensi & Tipologi (JSON)",
      format: "JSON",
      publicPath: "/data/derived/lampung_derived_analytics_2021_2025.json",
      description:
        "Keluaran terstruktur lengkap (CV & gap 2021–2025, korelasi konvergensi n=15, dan tipologi median 2025) beserta dokumentasi rumus dan batas klaim.",
      yearCoverage: "2021–2025",
      derivedLabel: "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.",
    },
    {
      id: "derived-disparity-csv",
      title: "Data Turunan — Kesenjangan Antarwilayah: CV & Gap (CSV)",
      format: "CSV",
      publicPath: "/data/derived/lampung_kesenjangan_cv_gap_2021_2025.csv",
      description:
        "Rata-rata, simpangan baku populasi (N=15), koefisien variasi (CV), minimum, maksimum, dan gap tiap tahun 2021–2025 untuk ketiga indikator.",
      yearCoverage: "2021–2025",
      derivedLabel: "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.",
    },
    {
      id: "derived-convergence-csv",
      title: "Data Turunan — Analisis Konvergensi 2021 vs 2025 (CSV)",
      format: "CSV",
      publicPath: "/data/derived/lampung_konvergensi_2021_2025.csv",
      description:
        "Pasangan nilai awal 2021 dan perubahan (2025 − 2021) untuk 15 kabupaten/kota beserta korelasi Pearson dan Spearman (n=15) tiap indikator.",
      yearCoverage: "2021–2025",
      derivedLabel: "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.",
    },
    {
      id: "derived-typology-csv",
      title: "Data Turunan — Tipologi Tiga Dimensi Wilayah 2025 (CSV)",
      format: "CSV",
      publicPath: "/data/derived/lampung_tipologi_wilayah_2025.csv",
      description:
        "Klasifikasi transparan 15 kabupaten/kota terhadap median 2025 pada Kemiskinan (>9,59%), RLS (<8,17 tahun), dan UHH (<74,54 tahun).",
      yearCoverage: "2025",
      derivedLabel: "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.",
    },
  ]);

export function getDerivedAnalytics(): Readonly<DerivedAnalyticsPayload> {
  return FROZEN_DERIVED;
}

export function getDerivedPublicDownloads(): readonly DerivedPublicDownloadEntry[] {
  return DERIVED_PUBLIC_DOWNLOADS;
}
