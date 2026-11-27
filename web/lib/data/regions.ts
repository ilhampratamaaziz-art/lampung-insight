/**
 * Read-only region crosswalk and 2025 geographic attribute lookup module (Wave 4C).
 */

import type {
  GeneratedGeoSummaryPayload,
  JoinedGeoFeatureProperties,
  RegionCode,
  RegionDefinition,
  RegionName,
} from "@/types/data.types";
import {
  REGION_CODE_TO_DEFINITION,
  REGION_DEFINITIONS,
  REGION_NAME_TO_DEFINITION,
  isRegionCode,
  isRegionName,
} from "@/lib/data/constants";
import { loadGeographic2025Summary } from "@/lib/data/dataset";

export function getAllRegions(): readonly RegionDefinition[] {
  return Object.freeze([...REGION_DEFINITIONS]);
}

export function getAvailableRegions(): readonly RegionName[] {
  return Object.freeze(REGION_DEFINITIONS.map((r) => r.canonicalName));
}

export function getAvailableRegionCodes(): readonly RegionCode[] {
  return Object.freeze(REGION_DEFINITIONS.map((r) => r.bpsCode));
}

/**
 * Exact lookup by canonical BPS region name.
 * Never performs fuzzy matching or silent substitution for unknown names.
 */
export function getRegionByName(name: string): RegionDefinition | null {
  const trimmed = name.trim();
  if (!isRegionName(trimmed)) {
    return null;
  }
  return REGION_NAME_TO_DEFINITION[trimmed];
}

/**
 * Exact lookup by 4-digit BPS region code (1801–1813, 1871, 1872).
 */
export function getRegionByCode(code: string): RegionDefinition | null {
  const trimmed = code.trim();
  if (!isRegionCode(trimmed)) {
    return null;
  }
  return REGION_CODE_TO_DEFINITION[trimmed];
}

export function getGeographic2025Summary(): Readonly<GeneratedGeoSummaryPayload> {
  return loadGeographic2025Summary();
}

export function getRegion2025GeoProperties(
  regionCodeOrName: string
): JoinedGeoFeatureProperties | null {
  const trimmed = regionCodeOrName.trim();
  const geo = loadGeographic2025Summary();
  const found = geo.regions.find(
    (r) => r.kode_wilayah === trimmed || r.kabupaten_kota === trimmed
  );
  return found ?? null;
}
