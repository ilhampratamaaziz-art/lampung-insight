/**
 * Read-only dataset loader for Lampung Insight (Wave 4C).
 * Consumes deterministically compiled JSON outputs from lib/data/generated/.
 * Deep-freezes loaded objects so no consumer can mutate shared records.
 */

import type {
  DatasetRecord,
  DatasetSummary,
  GeneratedDatasetPayload,
  GeneratedGeoSummaryPayload,
} from "@/types/data.types";
import type { DataMetadata } from "@/types/metadata.types";

import rawDatasetJson from "@/lib/data/generated/dataset.generated.json";
import rawSummaryJson from "@/lib/data/generated/summary.generated.json";
import rawMetadataJson from "@/lib/data/generated/metadata.generated.json";
import rawGeoSummaryJson from "@/lib/data/generated/geo-2025-summary.generated.json";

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

const FROZEN_DATASET = deepFreeze(
  rawDatasetJson as unknown as GeneratedDatasetPayload
);
const FROZEN_SUMMARY = deepFreeze(rawSummaryJson as unknown as DatasetSummary);
const FROZEN_METADATA = deepFreeze(rawMetadataJson as unknown as DataMetadata);
const FROZEN_GEO_SUMMARY = deepFreeze(
  rawGeoSummaryJson as unknown as GeneratedGeoSummaryPayload
);

/**
 * Returns a fresh read-only array copy of all 225 validated dataset observations.
 * Individual records remain deeply frozen to guarantee zero shared-state mutation.
 */
export function loadAllDatasetRecords(): readonly DatasetRecord[] {
  return Object.freeze([...FROZEN_DATASET.records]);
}

export function loadDatasetPayload(): Readonly<GeneratedDatasetPayload> {
  return FROZEN_DATASET;
}

export function loadDatasetSummary(): Readonly<DatasetSummary> {
  return FROZEN_SUMMARY;
}

export function loadPublicMetadataPayload(): Readonly<DataMetadata> {
  return FROZEN_METADATA;
}

export function loadGeographic2025Summary(): Readonly<GeneratedGeoSummaryPayload> {
  return FROZEN_GEO_SUMMARY;
}
