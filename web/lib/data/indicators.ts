/**
 * Read-only indicator definition and lookup module (Wave 4C).
 */

import type {
  IndicatorDefinition,
  IndicatorId,
  IndicatorRouteSlug,
  OfficialIndicatorName,
} from "@/types/data.types";
import {
  INDICATOR_DEFINITIONS,
  INDICATOR_IDS,
  OFFICIAL_NAME_TO_INDICATOR_ID,
  isIndicatorId,
  isOfficialIndicatorName,
} from "@/lib/data/constants";

const ROUTE_SLUG_TO_INDICATOR_ID: Readonly<
  Record<IndicatorRouteSlug, IndicatorId>
> = Object.freeze({
  kemiskinan: "kemiskinan",
  pendidikan: "rls",
  kesehatan: "uhh",
});

export function getAllIndicators(): readonly IndicatorDefinition[] {
  return Object.freeze(INDICATOR_IDS.map((id) => INDICATOR_DEFINITIONS[id]));
}

export function getIndicatorById(
  indicatorId: string
): IndicatorDefinition | null {
  if (!isIndicatorId(indicatorId)) {
    return null;
  }
  return INDICATOR_DEFINITIONS[indicatorId];
}

export function getIndicatorByOfficialName(
  officialName: string
): IndicatorDefinition | null {
  if (!isOfficialIndicatorName(officialName)) {
    return null;
  }
  const id = OFFICIAL_NAME_TO_INDICATOR_ID[officialName];
  return INDICATOR_DEFINITIONS[id];
}

export function getIndicatorByRouteSlug(
  routeSlug: string
): IndicatorDefinition | null {
  if (
    routeSlug === "kemiskinan" ||
    routeSlug === "pendidikan" ||
    routeSlug === "kesehatan"
  ) {
    return INDICATOR_DEFINITIONS[ROUTE_SLUG_TO_INDICATOR_ID[routeSlug]];
  }
  return null;
}

/**
 * Resolves either a canonical internal IndicatorId ("kemiskinan" | "rls" | "uhh")
 * or an exact official BPS indicator name into a typed IndicatorId.
 * Returns null for unsupported values without guessing or fuzzy matching.
 */
export function resolveIndicatorId(input: string): IndicatorId | null {
  const trimmed = input.trim();
  if (isIndicatorId(trimmed)) {
    return trimmed;
  }
  if (isOfficialIndicatorName(trimmed)) {
    return OFFICIAL_NAME_TO_INDICATOR_ID[trimmed];
  }
  return null;
}

export function getOfficialIndicatorName(
  indicatorId: IndicatorId
): OfficialIndicatorName {
  return INDICATOR_DEFINITIONS[indicatorId].officialName;
}
