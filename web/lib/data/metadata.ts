/**
 * Read-only metadata and provenance access module (Wave 4C).
 */

import type { IndicatorId } from "@/types/data.types";
import type {
  DataMetadata,
  DataSource,
  GeographicProvenance,
  IndicatorProvenance,
  PublicDownloadCatalogEntry,
} from "@/types/metadata.types";
import { isIndicatorId } from "@/lib/data/constants";
import { loadPublicMetadataPayload } from "@/lib/data/dataset";

export function getPublicMetadata(): Readonly<DataMetadata> {
  return loadPublicMetadataPayload();
}

export function getDataProvenance(): {
  readonly datasetVersion: string;
  readonly extractionDate: string;
  readonly validationStatus: "LOLOS";
  readonly sourceAttribution: string;
  readonly updatePolicyNotice: string;
  readonly organizations: readonly string[];
  readonly sources: readonly DataSource[];
} {
  const meta = loadPublicMetadataPayload();
  return Object.freeze({
    datasetVersion: meta.datasetVersion,
    extractionDate: meta.extractionDate,
    validationStatus: meta.validationStatus,
    sourceAttribution: meta.sourceAttribution,
    updatePolicyNotice: meta.updatePolicyNotice,
    organizations: Object.freeze([...meta.dataSourceOrganizations]),
    sources: Object.freeze(meta.indicators.map((i) => i.source)),
  });
}

export function getIndicatorProvenance(
  indicatorId: string
): IndicatorProvenance | null {
  if (!isIndicatorId(indicatorId)) {
    return null;
  }
  const meta = loadPublicMetadataPayload();
  const entry = meta.indicators.find((i) => i.indicatorId === indicatorId);
  return entry ?? null;
}

export function getAllIndicatorProvenance(): readonly IndicatorProvenance[] {
  const meta = loadPublicMetadataPayload();
  return Object.freeze([...meta.indicators]);
}

export function getGeographicProvenance(): Readonly<GeographicProvenance> {
  return loadPublicMetadataPayload().geographic;
}

export function getPublicDownloadCatalog(): readonly PublicDownloadCatalogEntry[] {
  return Object.freeze([...loadPublicMetadataPayload().publicDownloads]);
}

export function getSourceAttribution(): string {
  return loadPublicMetadataPayload().sourceAttribution;
}

export function getGeographicDisclaimer(): string {
  return loadPublicMetadataPayload().geographicDisclaimer;
}

export function getKnownLimitations(): readonly string[] {
  return Object.freeze([...loadPublicMetadataPayload().knownLimitations]);
}

export function getIndicatorVariableId(indicatorId: IndicatorId): 36 | 243 | 241 {
  const prov = getIndicatorProvenance(indicatorId);
  if (!prov) {
    throw new Error(`Missing provenance for approved indicator: ${indicatorId}`);
  }
  return prov.variableId;
}
