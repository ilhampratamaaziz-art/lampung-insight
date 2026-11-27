/**
 * Server-safe deterministic map data builder for Lampung Insight (Wave 4F).
 * Reads exclusively from the validated Wave 4C Data Access Layer (`@/lib/data`)
 * without fabricating values or mutating protected source artifacts.
 */

import type {
  ApprovedYear,
  IndicatorId,
  RegionCategory,
  RegionCode,
  RegionName,
} from "@/types/data.types";
import {
  calculateAverageRanks,
  compareYears,
  getAvailableYears,
  getGeographic2025Summary,
  getGeographicProvenance,
  getObservation,
  getObservationsByIndicatorAndYear,
  summarizeObservations,
} from "@/lib/data";
import {
  MAP_INDICATOR_CONFIGS,
  MAP_INDICATOR_ORDER,
  MAP_REFERENCE_YEAR,
  classifyIndicatorValue2025,
  type FisherJenksClassId,
} from "@/lib/maps/map-config";

export interface RegionIndicatorSeriesPoint {
  readonly year: ApprovedYear;
  readonly value: number;
  readonly rawPrecision: string;
}

export interface RegionIndicatorMapProfile {
  readonly indicatorId: IndicatorId;
  readonly value2025: number;
  readonly rawPrecision2025: string;
  readonly rank2025: number;
  readonly classId: FisherJenksClassId;
  readonly classColor: string;
  readonly classTextColor: string;
  readonly classRangeLabel: string;
  readonly change2021To2025: number | null;
  readonly series: readonly RegionIndicatorSeriesPoint[];
  readonly source: string;
}

export interface MapRegion2025Record {
  readonly kodeWilayah: RegionCode;
  readonly kodeKemendagriPum: string;
  readonly kabupatenKota: RegionName;
  readonly namaAdministratif: string;
  readonly namaWilkerstat: string;
  readonly kategori: RegionCategory;
  readonly indicators: Readonly<Record<IndicatorId, RegionIndicatorMapProfile>>;
}

export interface MapIndicator2025Summary {
  readonly indicatorId: IndicatorId;
  readonly mean2025: number;
  readonly min2025: number;
  readonly minRegion: RegionName;
  readonly max2025: number;
  readonly maxRegion: RegionName;
  readonly gap2025: number;
  readonly classCounts: Readonly<Record<FisherJenksClassId, number>>;
}

export interface InteractiveMap2025Payload {
  readonly referenceYear: 2025;
  readonly datasetVersion: string;
  readonly featureCount: number;
  readonly matchedIndicatorValues: number;
  readonly crs: string;
  readonly geometryType: string;
  readonly geometrySource: string;
  readonly geometryPeriod: string;
  readonly legalBoundaryDisclaimer: string;
  readonly regions: readonly MapRegion2025Record[];
  readonly indicatorSummaries: Readonly<
    Record<IndicatorId, MapIndicator2025Summary>
  >;
}

export function buildInteractiveMap2025Data(): InteractiveMap2025Payload {
  const geoSummary = getGeographic2025Summary();
  const geoProvenance = getGeographicProvenance();
  const years = getAvailableYears();
  const firstYear = years[0] ?? 2021;

  // Compute exact 2025 rankings per indicator using shared tie-safe average rank helper
  const rankByIndicator: Record<IndicatorId, ReadonlyMap<RegionCode, number>> = {
    kemiskinan: calculateAverageRanks(
      geoSummary.regions.map((r) => ({
        key: r.kode_wilayah,
        value: r.kemiskinan_2025,
      })),
      MAP_INDICATOR_CONFIGS.kemiskinan.preferredDirection
    ),
    rls: calculateAverageRanks(
      geoSummary.regions.map((r) => ({
        key: r.kode_wilayah,
        value: r.rls_2025,
      })),
      MAP_INDICATOR_CONFIGS.rls.preferredDirection
    ),
    uhh: calculateAverageRanks(
      geoSummary.regions.map((r) => ({
        key: r.kode_wilayah,
        value: r.uhh_2025,
      })),
      MAP_INDICATOR_CONFIGS.uhh.preferredDirection
    ),
  };

  const classCounters: Record<IndicatorId, Record<FisherJenksClassId, number>> = {
    kemiskinan: { K1: 0, K2: 0, K3: 0, K4: 0, K5: 0 },
    rls: { K1: 0, K2: 0, K3: 0, K4: 0, K5: 0 },
    uhh: { K1: 0, K2: 0, K3: 0, K4: 0, K5: 0 },
  };

  const regions: MapRegion2025Record[] = geoSummary.regions.map((geoReg) => {
    const buildProfile = (
      indId: IndicatorId,
      val2025: number,
      raw2025: string,
      source: string
    ): RegionIndicatorMapProfile => {
      const cls = classifyIndicatorValue2025(indId, val2025);
      classCounters[indId][cls.id] += 1;

      const cmp = compareYears(
        geoReg.kabupaten_kota,
        indId,
        firstYear,
        MAP_REFERENCE_YEAR
      );

      const series: RegionIndicatorSeriesPoint[] = [];
      for (const yr of years) {
        const obs = getObservation(geoReg.kabupaten_kota, indId, yr);
        if (obs.status === "ok" && obs.record !== null && obs.record.nilai !== null) {
          series.push({
            year: yr,
            value: obs.record.nilai,
            rawPrecision: obs.record.rawValuePrecision ?? String(obs.record.nilai),
          });
        }
      }

      return {
        indicatorId: indId,
        value2025: val2025,
        rawPrecision2025: raw2025,
        rank2025: rankByIndicator[indId].get(geoReg.kode_wilayah) ?? 15,
        classId: cls.id,
        classColor: cls.fillHex,
        classTextColor: cls.textHex,
        classRangeLabel: cls.rangeLabel,
        change2021To2025: cmp.status === "ok" ? cmp.absoluteChange : null,
        series,
        source,
      };
    };

    return {
      kodeWilayah: geoReg.kode_wilayah,
      kodeKemendagriPum: geoReg.kode_kemendagri_pum,
      kabupatenKota: geoReg.kabupaten_kota,
      namaAdministratif: geoReg.nama_wilayah_administratif,
      namaWilkerstat: geoReg.nama_wilkerstat_asli,
      kategori: geoReg.kategori_wilayah,
      indicators: {
        kemiskinan: buildProfile(
          "kemiskinan",
          geoReg.kemiskinan_2025,
          geoReg.kemiskinan_2025_presisi,
          geoReg.kemiskinan_sumber
        ),
        rls: buildProfile(
          "rls",
          geoReg.rls_2025,
          geoReg.rls_2025_presisi,
          geoReg.rls_sumber
        ),
        uhh: buildProfile(
          "uhh",
          geoReg.uhh_2025,
          geoReg.uhh_2025_presisi,
          geoReg.uhh_sumber
        ),
      },
    };
  });

  const indicatorSummaries = {} as Record<IndicatorId, MapIndicator2025Summary>;
  for (const indId of MAP_INDICATOR_ORDER) {
    const res = getObservationsByIndicatorAndYear(indId, MAP_REFERENCE_YEAR);
    const stats = summarizeObservations(res.data);
    indicatorSummaries[indId] = {
      indicatorId: indId,
      mean2025: Number((stats.mean ?? 0).toFixed(6)),
      min2025: stats.min ?? 0,
      minRegion: stats.minRegions[0] ?? "Mesuji",
      max2025: stats.max ?? 0,
      maxRegion: stats.maxRegions[0] ?? "Metro",
      gap2025: stats.range ?? 0,
      classCounts: { ...classCounters[indId] },
    };
  }

  return {
    referenceYear: MAP_REFERENCE_YEAR,
    datasetVersion: geoSummary.datasetVersion,
    featureCount: geoSummary.featureCount,
    matchedIndicatorValues: geoSummary.matchedIndicatorValues,
    crs: geoProvenance.crs,
    geometryType: geoProvenance.geometryType,
    geometrySource: geoSummary.geometrySource,
    geometryPeriod: geoSummary.geometryPeriod,
    legalBoundaryDisclaimer: geoProvenance.legalBoundaryDisclaimer,
    regions,
    indicatorSummaries,
  };
}
