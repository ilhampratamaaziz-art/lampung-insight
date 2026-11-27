/**
 * Pure URL query parser & serializer for `/analisis-data/` RegionalComparator (Wave 6B — W6A-04).
 * - Supports both legacy single-region deep links (`?wilayah=1871`, merged cleanly with defaults)
 *   and multi-region comma-separated links (`?wilayah=1871,1872,1806` up to 4 regions).
 * - Preserves unrelated query parameters (e.g., `utm_*`) and URL hash (`#pembanding-wilayah`).
 * - Handles invalid tokens deterministically without breaking comparison state or presets.
 */

import { resolveMapRegionParam } from "@/lib/maps/map-config";
import type { RegionCode } from "@/types/data.types";

export const DEFAULT_COMPARATOR_CODES: readonly RegionCode[] = Object.freeze([
  "1872",
  "1806",
  "1811",
]);

export const MAX_COMPARATOR_REGIONS = 4;

export interface ParsedComparatorUrlState {
  readonly selectedCodes: readonly RegionCode[];
  readonly hasExplicitParam: boolean;
  readonly notice: string | null;
}

export function parseComparatorSearchParams(
  search: string,
  regions: readonly {
    readonly kodeWilayah: RegionCode;
    readonly kabupatenKota: string;
    readonly namaAdministratif?: string;
  }[]
): ParsedComparatorUrlState {
  const params = new URLSearchParams(search);
  const rawValues = params
    .getAll("wilayah")
    .flatMap((chunk) => chunk.split(","))
    .map((token) => token.trim())
    .filter((token) => token.length > 0);

  if (rawValues.length === 0) {
    return {
      selectedCodes: DEFAULT_COMPARATOR_CODES,
      hasExplicitParam: false,
      notice: null,
    };
  }

  const resolved: RegionCode[] = [];
  const seen = new Set<RegionCode>();
  let invalidCount = 0;

  for (const token of rawValues) {
    const code = resolveMapRegionParam(token, regions);
    if (!code) {
      invalidCount += 1;
      continue;
    }
    if (!seen.has(code)) {
      seen.add(code);
      resolved.push(code);
    }
  }

  let truncated = false;
  let finalCodes: readonly RegionCode[];
  if (resolved.length === 0) {
    finalCodes = DEFAULT_COMPARATOR_CODES;
  } else if (resolved.length === 1) {
    // Backward-compatible single deep-link (e.g., from Beranda QuickRegionExplorer):
    // prepend selected region with defaults so a 3-region comparison is immediately visible.
    const single = resolved[0]!;
    finalCodes = [
      single,
      ...DEFAULT_COMPARATOR_CODES.filter((c) => c !== single),
    ].slice(0, 3);
  } else {
    if (resolved.length > MAX_COMPARATOR_REGIONS) {
      truncated = true;
    }
    finalCodes = resolved.slice(0, MAX_COMPARATOR_REGIONS);
  }

  let notice: string | null = null;
  if (resolved.length === 0 && invalidCount > 0) {
    notice =
      "Parameter wilayah pada tautan tidak dikenali; menampilkan perbandingan default (Metro, Lampung Utara, Mesuji).";
  } else if (invalidCount > 0) {
    notice =
      "Sebagian kode wilayah pada tautan tidak dikenali dan diabaikan; wilayah valid tetap dimuat.";
  } else if (truncated) {
    notice =
      "Tautan memuat lebih dari 4 wilayah; menampilkan 4 wilayah pertama sesuai batas pembanding berdampingan.";
  }

  return {
    selectedCodes: finalCodes,
    hasExplicitParam: true,
    notice,
  };
}

/**
 * Builds the synchronized `/analisis-data/` URL while preserving unrelated query params and hash.
 */
export function buildComparatorQueryUrl(
  pathname: string,
  currentSearch: string,
  hash: string,
  selectedCodes: readonly RegionCode[]
): string {
  const params = new URLSearchParams(currentSearch);
  params.delete("wilayah");
  if (selectedCodes.length > 0) {
    params.set("wilayah", selectedCodes.slice(0, MAX_COMPARATOR_REGIONS).join(","));
  }
  const qs = params.toString();
  return `${pathname}${qs ? `?${qs}` : ""}${hash}`;
}
