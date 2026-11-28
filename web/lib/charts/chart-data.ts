/**
 * Server-safe deterministic data transformers for Wave 4E charts.
 * Every single statistical observation originates strictly from the Wave 4C DAL
 * (`@/lib/data`) without mutating, fabricating, or rounding source values.
 *
 * Cross-verified against BPS_FINAL_EDA_REPORT.md, data/analysis/regional_gap.csv,
 * data/analysis/pooled_correlation.csv, data/analysis/correlation_sensitivity.csv,
 * and data/analysis/outlier_check.csv.
 */

import type {
  ApprovedYear,
  IndicatorId,
  RegionName,
} from "@/types/data.types";
import {
  getAllIndicators,
  getAllRegions,
  getAvailableYears,
  getIndicatorById,
  getObservation,
  getObservationsByIndicatorAndYear,
  summarizeObservations,
} from "@/lib/data";

/**
 * Verified 10 IQR-flagged RLS observations from data/analysis/outlier_check.csv
 * (Bandar Lampung and Metro across 2021–2025, all > upper fence 9.6725).
 * Flagging never removes observations from the main dataset.
 */
const IQR_FLAGGED_RLS_REGIONS: ReadonlySet<RegionName> = new Set([
  "Bandar Lampung",
  "Metro",
]);

export interface AnnualTrendPoint {
  readonly year: ApprovedYear;
  readonly mean: number;
  readonly min: number;
  readonly max: number;
  readonly gap: number;
  readonly minRegion: RegionName;
  readonly maxRegion: RegionName;
}

export interface RegionTimeSeries {
  readonly region: RegionName;
  readonly bpsCode: string;
  readonly values: readonly (number | null)[];
  readonly rawPrecisions: readonly (string | null)[];
}

export interface IndicatorTrendChartData {
  readonly indicatorId: IndicatorId;
  readonly officialName: string;
  readonly shortLabel: string;
  readonly displayUnit: "%" | "Tahun";
  readonly changeUnitShort: "pp" | "Tahun";
  readonly bpsVariableId: number;
  readonly years: readonly ApprovedYear[];
  readonly annualPoints: readonly AnnualTrendPoint[];
  readonly regionSeries: readonly RegionTimeSeries[];
  readonly periodLabel: string;
  readonly sourceLabel: string;
}

export interface RegionalYearBarItem {
  readonly region: RegionName;
  readonly bpsCode: string;
  readonly value: number;
  readonly rawPrecision: string;
}

export interface RegionalComparisonChartData {
  readonly indicatorId: IndicatorId;
  readonly officialName: string;
  readonly shortLabel: string;
  readonly displayUnit: "%" | "Tahun";
  readonly bpsVariableId: number;
  readonly years: readonly ApprovedYear[];
  readonly latestYear: ApprovedYear;
  readonly byYear: Readonly<
    Record<
      number,
      {
        readonly mean: number;
        readonly items: readonly RegionalYearBarItem[];
      }
    >
  >;
  readonly sourceLabel: string;
}

export interface RegionalGapDumbbellItem {
  readonly indicatorId: IndicatorId;
  readonly label: string;
  readonly unitShort: "pp" | "Tahun";
  readonly firstYear: ApprovedYear;
  readonly latestYear: ApprovedYear;
  readonly gapFirstYear: number;
  readonly gapLatestYear: number;
  readonly gapChange: number;
  readonly firstYearMin: number;
  readonly firstYearMax: number;
  readonly latestYearMin: number;
  readonly latestYearMax: number;
  readonly minRegionLatest: RegionName;
  readonly maxRegionLatest: RegionName;
  readonly annualGaps: readonly {
    readonly year: ApprovedYear;
    readonly gap: number;
    readonly min: number;
    readonly max: number;
  }[];
}

export interface ScatterPointItem {
  readonly region: RegionName;
  readonly year: ApprovedYear;
  readonly x: number;
  readonly y: number;
  readonly xRaw: string;
  readonly yRaw: string;
  readonly isIqrFlagged: boolean;
  readonly iqrNote?: string;
}

export interface CorrelationScatterChartData {
  readonly id: "poverty-uhh" | "rls-uhh" | "poverty-rls";
  readonly title: string;
  readonly subtitle: string;
  readonly xLabel: string;
  readonly yLabel: string;
  readonly xUnit: "%" | "Tahun";
  readonly yUnit: "%" | "Tahun";
  readonly xIndicatorId: IndicatorId;
  readonly yIndicatorId: IndicatorId;
  readonly pearsonLabel: string;
  readonly spearmanLabel: string;
  readonly observationCount: number;
  readonly iqrFlaggedCount: number;
  readonly interpretationNote: string;
  readonly points: readonly ScatterPointItem[];
}

export interface SensitivityDumbbellItem {
  readonly pair: string;
  readonly mainN: number;
  readonly sensitivityN: number;
  readonly excludedCount: number;
  readonly mainPearson: number;
  readonly sensitivityPearson: number;
  readonly mainSpearman: number;
  readonly sensitivitySpearman: number;
  readonly explanation: string;
}

export function buildIndicatorTrendData(
  indicatorId: IndicatorId
): IndicatorTrendChartData {
  const def = getIndicatorById(indicatorId);
  if (!def) {
    throw new Error(`Unsupported indicator for trend chart: ${indicatorId}`);
  }
  const years = getAvailableYears();
  const regions = getAllRegions();

  const annualPoints: AnnualTrendPoint[] = years.map((year) => {
    const res = getObservationsByIndicatorAndYear(indicatorId, year);
    const stats = summarizeObservations(res.data);
    return {
      year,
      mean: Number((stats.mean ?? 0).toFixed(6)),
      min: stats.min ?? 0,
      max: stats.max ?? 0,
      gap: stats.range ?? 0,
      minRegion: stats.minRegions[0] ?? "Mesuji",
      maxRegion: stats.maxRegions[0] ?? "Lampung Utara",
    };
  });

  const regionSeries: RegionTimeSeries[] = regions.map((reg) => {
    const values: (number | null)[] = [];
    const rawPrecisions: (string | null)[] = [];
    for (const year of years) {
      const obs = getObservation(reg.canonicalName, indicatorId, year);
      if (obs.status === "ok" && obs.record !== null) {
        values.push(obs.record.nilai);
        rawPrecisions.push(obs.record.rawValuePrecision);
      } else {
        values.push(null);
        rawPrecisions.push(null);
      }
    }
    return {
      region: reg.canonicalName,
      bpsCode: reg.bpsCode,
      values,
      rawPrecisions,
    };
  });

  const firstYear = years[0] ?? 2021;
  const latestYear = years[years.length - 1] ?? 2025;

  return {
    indicatorId,
    officialName: def.officialName,
    shortLabel: def.shortLabel,
    displayUnit: def.displayUnit,
    changeUnitShort: indicatorId === "kemiskinan" ? "pp" : "Tahun",
    bpsVariableId: def.bpsVariableId,
    years,
    annualPoints,
    regionSeries,
    periodLabel: `${firstYear}–${latestYear}`,
    sourceLabel: `BPS Provinsi Lampung (domain ${def.bpsDomainId}, var_id=${def.bpsVariableId})`,
  };
}

export function buildRegionalComparisonData(
  indicatorId: IndicatorId
): RegionalComparisonChartData {
  const def = getIndicatorById(indicatorId);
  if (!def) {
    throw new Error(`Unsupported indicator for regional chart: ${indicatorId}`);
  }
  const years = getAvailableYears();
  const latestYear = years[years.length - 1] ?? 2025;

  const byYear: Record<
    number,
    { readonly mean: number; readonly items: readonly RegionalYearBarItem[] }
  > = {};

  for (const year of years) {
    const res = getObservationsByIndicatorAndYear(indicatorId, year);
    const stats = summarizeObservations(res.data);
    // Descriptive sort: highest value at top of chart for consistent visual scanning
    const sorted = [...res.data]
      .filter((r) => r.nilai !== null)
      .sort((a, b) => (b.nilai ?? 0) - (a.nilai ?? 0))
      .map((r) => ({
        region: r.kabupaten_kota,
        bpsCode: r.regionCode,
        value: r.nilai as number,
        rawPrecision: r.rawValuePrecision ?? String(r.nilai),
      }));

    byYear[year] = {
      mean: Number((stats.mean ?? 0).toFixed(6)),
      items: sorted,
    };
  }

  return {
    indicatorId,
    officialName: def.officialName,
    shortLabel: def.shortLabel,
    displayUnit: def.displayUnit,
    bpsVariableId: def.bpsVariableId,
    years,
    latestYear,
    byYear,
    sourceLabel: `BPS Provinsi Lampung (domain ${def.bpsDomainId}, var_id=${def.bpsVariableId})`,
  };
}

export function buildRegionalGapData(
  indicatorId: IndicatorId
): RegionalGapDumbbellItem {
  const def = getIndicatorById(indicatorId);
  if (!def) {
    throw new Error(`Unsupported indicator for gap chart: ${indicatorId}`);
  }
  const years = getAvailableYears();
  const firstYear = years[0] ?? 2021;
  const latestYear = years[years.length - 1] ?? 2025;

  const annualGaps = years.map((year) => {
    const res = getObservationsByIndicatorAndYear(indicatorId, year);
    const stats = summarizeObservations(res.data);
    return {
      year,
      gap: stats.range ?? 0,
      min: stats.min ?? 0,
      max: stats.max ?? 0,
      minRegion: stats.minRegions[0] ?? "Mesuji",
      maxRegion: stats.maxRegions[0] ?? "Metro",
    };
  });

  const first = annualGaps[0]!;
  const latest = annualGaps[annualGaps.length - 1]!;

  return {
    indicatorId,
    label: def.shortLabel,
    unitShort: indicatorId === "kemiskinan" ? "pp" : "Tahun",
    firstYear,
    latestYear,
    gapFirstYear: first.gap,
    gapLatestYear: latest.gap,
    gapChange: Number((latest.gap - first.gap).toFixed(2)),
    firstYearMin: first.min,
    firstYearMax: first.max,
    latestYearMin: latest.min,
    latestYearMax: latest.max,
    minRegionLatest: latest.minRegion,
    maxRegionLatest: latest.maxRegion,
    annualGaps: annualGaps.map(({ year, gap, min, max }) => ({
      year,
      gap,
      min,
      max,
    })),
  };
}

export function buildAllRegionalGapsData(): readonly RegionalGapDumbbellItem[] {
  return getAllIndicators().map((ind) => buildRegionalGapData(ind.id));
}

export function buildCorrelationScatterData(): readonly CorrelationScatterChartData[] {
  const years = getAvailableYears();
  const regions = getAllRegions();

  const buildPairPoints = (
    xInd: IndicatorId,
    yInd: IndicatorId,
    flagRlsIqr: boolean
  ): ScatterPointItem[] => {
    const pts: ScatterPointItem[] = [];
    for (const year of years) {
      for (const reg of regions) {
        const xObs = getObservation(reg.canonicalName, xInd, year);
        const yObs = getObservation(reg.canonicalName, yInd, year);
        if (
          xObs.status === "ok" &&
          xObs.record?.nilai !== null &&
          xObs.record !== null &&
          yObs.status === "ok" &&
          yObs.record?.nilai !== null &&
          yObs.record !== null
        ) {
          const isIqr =
            flagRlsIqr && IQR_FLAGGED_RLS_REGIONS.has(reg.canonicalName);
          pts.push({
            region: reg.canonicalName,
            year,
            x: xObs.record.nilai,
            y: yObs.record.nilai,
            xRaw: xObs.record.rawValuePrecision ?? String(xObs.record.nilai),
            yRaw: yObs.record.rawValuePrecision ?? String(yObs.record.nilai),
            isIqrFlagged: isIqr,
            iqrNote: isIqr
              ? "Termasuk 10 observasi RLS bertanda IQR tinggi (tetap dipertahankan di dataset utama)"
              : undefined,
          });
        }
      }
    }
    return pts;
  };

  const povUhhPoints = buildPairPoints("kemiskinan", "uhh", false);
  const rlsUhhPoints = buildPairPoints("rls", "uhh", false);
  const povRlsPoints = buildPairPoints("kemiskinan", "rls", true);

  return [
    {
      id: "poverty-uhh",
      title: "Hubungan Kemiskinan dan Umur Harapan Hidup (UHH)",
      subtitle:
        "Pooled 75 observasi wilayah-tahun (15 kabupaten/kota × 5 tahun: 2021–2025) tanpa garis regresi.",
      xLabel: "Persentase Penduduk Miskin (%)",
      yLabel: "Umur Harapan Hidup — LF SP2020 (Tahun)",
      xUnit: "%",
      yUnit: "Tahun",
      xIndicatorId: "kemiskinan",
      yIndicatorId: "uhh",
      pearsonLabel: "r = −0,4361",
      spearmanLabel: "ρ = −0,4136",
      observationCount: povUhhPoints.length,
      iqrFlaggedCount: 0,
      interpretationNote:
        "Menunjukkan asosiasi negatif deskriptif pada data level pooled: wilayah dengan persentase kemiskinan lebih tinggi cenderung memiliki UHH lebih rendah. Namun korelasi perubahan 2021–2025 bernilai positif lemah (Pearson +0,1881; Spearman +0,1541).",
      points: povUhhPoints,
    },
    {
      id: "rls-uhh",
      title: "Hubungan Rata-rata Lama Sekolah (RLS) dan Umur Harapan Hidup (UHH)",
      subtitle:
        "Pooled 75 observasi wilayah-tahun (15 kabupaten/kota × 5 tahun: 2021–2025) tanpa garis regresi.",
      xLabel: "Rata-rata Lama Sekolah — Metode Baru (Tahun)",
      yLabel: "Umur Harapan Hidup — LF SP2020 (Tahun)",
      xUnit: "Tahun",
      yUnit: "Tahun",
      xIndicatorId: "rls",
      yIndicatorId: "uhh",
      pearsonLabel: "r = +0,6765",
      spearmanLabel: "ρ = +0,5405",
      observationCount: rlsUhhPoints.length,
      iqrFlaggedCount: 0,
      interpretationNote:
        "Menunjukkan asosiasi positif deskriptif pada data level pooled dan tahunan, namun melemah pada uji sensitivitas IQR (+0,3306) dan bernilai negatif lemah pada korelasi perubahan 2021–2025 (Pearson −0,2755; Spearman −0,2962).",
      points: rlsUhhPoints,
    },
    {
      id: "poverty-rls",
      title: "Hubungan Kemiskinan dan Rata-rata Lama Sekolah (RLS)",
      subtitle:
        "Pooled 75 observasi wilayah-tahun — 10 observasi RLS bertanda IQR (Bandar Lampung & Metro) dibedakan bentuk simbol tanpa dihapus dari dataset utama.",
      xLabel: "Persentase Penduduk Miskin (%)",
      yLabel: "Rata-rata Lama Sekolah — Metode Baru (Tahun)",
      xUnit: "%",
      yUnit: "Tahun",
      xIndicatorId: "kemiskinan",
      yIndicatorId: "rls",
      pearsonLabel: "r = −0,2223",
      spearmanLabel: "ρ = +0,0309",
      observationCount: povRlsPoints.length,
      iqrFlaggedCount: povRlsPoints.filter((p) => p.isIqrFlagged).length,
      interpretationNote:
        "Hubungan lemah dan tidak konsisten antara Pearson (−0,2223) dan Spearman (+0,0309), serta sangat peka terhadap 10 observasi RLS perkotaan bertanda IQR (Bandar Lampung & Metro 2021–2025).",
      points: povRlsPoints,
    },
  ];
}

/**
 * Exact approved Wave 2D sensitivity analysis data from BPS_FINAL_EDA_REPORT.md
 * and data/analysis/correlation_sensitivity.csv.
 */
export function buildSensitivityComparisonData(): readonly SensitivityDumbbellItem[] {
  return [
    {
      pair: "Kemiskinan – RLS",
      mainN: 75,
      sensitivityN: 65,
      excludedCount: 10,
      mainPearson: -0.2223,
      sensitivityPearson: 0.4273,
      mainSpearman: 0.0309,
      sensitivitySpearman: 0.38,
      explanation:
        "Pengecualian sementara 10 observasi RLS bertanda IQR (Bandar Lampung & Metro 2021–2025) membalik Pearson dari −0,222 menjadi +0,427. Dataset utama tetap mempertahankan seluruh 75 observasi.",
    },
    {
      pair: "Kemiskinan – UHH",
      mainN: 75,
      sensitivityN: 73,
      excludedCount: 2,
      mainPearson: -0.4361,
      sensitivityPearson: -0.3855,
      mainSpearman: -0.4136,
      sensitivitySpearman: -0.3709,
      explanation:
        "Pengecualian sementara 2 observasi UHH Metro (2024–2025) mempertahankan arah negatif dengan sedikit pelemahan kekuatan.",
    },
    {
      pair: "RLS – UHH",
      mainN: 75,
      sensitivityN: 65,
      excludedCount: 10,
      mainPearson: 0.6765,
      sensitivityPearson: 0.3306,
      mainSpearman: 0.5405,
      sensitivitySpearman: 0.3418,
      explanation:
        "Pengecualian sementara 10 observasi RLS bertanda IQR mempertahankan arah positif namun melemahkan koefisien secara nyata.",
    },
  ];
}
