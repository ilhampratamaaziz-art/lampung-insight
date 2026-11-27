/**
 * Deterministic read-only query API for Lampung Insight (Wave 4C).
 *
 * Guarantees:
 * - Never mutates source datasets or returned records.
 * - Unsupported indicator -> explicit status "unsupported_indicator" with empty array.
 * - Unavailable year -> explicit status "unavailable_year" (never substitutes another year).
 * - Unknown region -> explicit status "unknown_region" (never fuzzy-matches another region).
 * - Missing values -> preserved as null / "missing_value" (never replaced with 0).
 */

import type {
  ApprovedYear,
  DatasetRecord,
  DatasetSummary,
  QueryResult,
  SingleObservationResult,
} from "@/types/data.types";
import {
  APPROVED_YEARS,
  isApprovedYear,
  isRegionName,
} from "@/lib/data/constants";
import {
  loadAllDatasetRecords,
  loadDatasetSummary,
} from "@/lib/data/dataset";
import { resolveIndicatorId } from "@/lib/data/indicators";

export function getAllObservations(): QueryResult<DatasetRecord> {
  const data = loadAllDatasetRecords();
  return Object.freeze({
    status: data.length > 0 ? "ok" : "empty",
    data,
    count: data.length,
  });
}

export function getAvailableYears(): readonly ApprovedYear[] {
  return Object.freeze([...APPROVED_YEARS]);
}

export function getDatasetSummary(): Readonly<DatasetSummary> {
  return loadDatasetSummary();
}

export function getObservationsByIndicator(
  indicator: string
): QueryResult<DatasetRecord> {
  const resolved = resolveIndicatorId(indicator);
  if (!resolved) {
    return Object.freeze({
      status: "unsupported_indicator",
      data: Object.freeze([]),
      count: 0,
      message: `Indikator tidak didukung: '${indicator}'. Gunakan 'kemiskinan', 'rls', atau 'uhh'.`,
    });
  }
  const filtered = loadAllDatasetRecords().filter(
    (r) => r.indicatorId === resolved
  );
  return Object.freeze({
    status: filtered.length > 0 ? "ok" : "empty",
    data: Object.freeze(filtered),
    count: filtered.length,
  });
}

export function getObservationsByYear(year: number): QueryResult<DatasetRecord> {
  if (!isApprovedYear(year)) {
    return Object.freeze({
      status: "unavailable_year",
      data: Object.freeze([]),
      count: 0,
      message: `Data untuk tahun ${String(year)} tidak tersedia pada dataset (cakupan: 2021–2025).`,
    });
  }
  const filtered = loadAllDatasetRecords().filter((r) => r.tahun === year);
  return Object.freeze({
    status: filtered.length > 0 ? "ok" : "empty",
    data: Object.freeze(filtered),
    count: filtered.length,
  });
}

export function getObservationsByRegion(
  regionName: string
): QueryResult<DatasetRecord> {
  const trimmed = regionName.trim();
  if (!isRegionName(trimmed)) {
    return Object.freeze({
      status: "unknown_region",
      data: Object.freeze([]),
      count: 0,
      message: `Wilayah tidak dikenal: '${regionName}'. Gunakan nama kanonik 15 kabupaten/kota Provinsi Lampung.`,
    });
  }
  const filtered = loadAllDatasetRecords().filter(
    (r) => r.kabupaten_kota === trimmed
  );
  return Object.freeze({
    status: filtered.length > 0 ? "ok" : "empty",
    data: Object.freeze(filtered),
    count: filtered.length,
  });
}

export function getObservationsByIndicatorAndYear(
  indicator: string,
  year: number
): QueryResult<DatasetRecord> {
  const resolved = resolveIndicatorId(indicator);
  if (!resolved) {
    return Object.freeze({
      status: "unsupported_indicator",
      data: Object.freeze([]),
      count: 0,
      message: `Indikator tidak didukung: '${indicator}'.`,
    });
  }
  if (!isApprovedYear(year)) {
    return Object.freeze({
      status: "unavailable_year",
      data: Object.freeze([]),
      count: 0,
      message: `Data untuk tahun ${String(year)} tidak tersedia (cakupan: 2021–2025).`,
    });
  }
  const filtered = loadAllDatasetRecords().filter(
    (r) => r.indicatorId === resolved && r.tahun === year
  );
  return Object.freeze({
    status: filtered.length > 0 ? "ok" : "empty",
    data: Object.freeze(filtered),
    count: filtered.length,
  });
}

export function getObservationsByRegionAndIndicator(
  regionName: string,
  indicator: string
): QueryResult<DatasetRecord> {
  const trimmed = regionName.trim();
  if (!isRegionName(trimmed)) {
    return Object.freeze({
      status: "unknown_region",
      data: Object.freeze([]),
      count: 0,
      message: `Wilayah tidak dikenal: '${regionName}'.`,
    });
  }
  const resolved = resolveIndicatorId(indicator);
  if (!resolved) {
    return Object.freeze({
      status: "unsupported_indicator",
      data: Object.freeze([]),
      count: 0,
      message: `Indikator tidak didukung: '${indicator}'.`,
    });
  }
  const filtered = loadAllDatasetRecords()
    .filter((r) => r.kabupaten_kota === trimmed && r.indicatorId === resolved)
    .sort((a, b) => a.tahun - b.tahun);

  return Object.freeze({
    status: filtered.length > 0 ? "ok" : "empty",
    data: Object.freeze(filtered),
    count: filtered.length,
  });
}

export function getObservation(
  regionName: string,
  indicator: string,
  year: number
): SingleObservationResult {
  const trimmed = regionName.trim();
  if (!isRegionName(trimmed)) {
    return Object.freeze({
      status: "unknown_region",
      record: null,
      message: `Wilayah tidak dikenal: '${regionName}'.`,
    });
  }
  const resolved = resolveIndicatorId(indicator);
  if (!resolved) {
    return Object.freeze({
      status: "unsupported_indicator",
      record: null,
      message: `Indikator tidak didukung: '${indicator}'.`,
    });
  }
  if (!isApprovedYear(year)) {
    return Object.freeze({
      status: "unavailable_year",
      record: null,
      message: `Tahun ${String(year)} tidak tersedia (cakupan: 2021–2025).`,
    });
  }

  const found = loadAllDatasetRecords().find(
    (r) =>
      r.kabupaten_kota === trimmed &&
      r.indicatorId === resolved &&
      r.tahun === year
  );

  if (!found) {
    return Object.freeze({
      status: "empty",
      record: null,
      message: `Observasi (${trimmed}, ${resolved}, ${year}) tidak ditemukan.`,
    });
  }

  if (found.nilai === null || found.valueState === "missing") {
    return Object.freeze({
      status: "missing_value",
      record: found,
      message: `Nilai observasi (${trimmed}, ${resolved}, ${year}) berstatus tidak tersedia/hilang.`,
    });
  }

  return Object.freeze({
    status: "ok",
    record: found,
  });
}
