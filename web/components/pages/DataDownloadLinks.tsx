import { Stack } from "@/components/layout";
import { Badge, DownloadControl } from "@/components/ui";
import {
  getDerivedPublicDownloads,
  getPublicDownloadCatalog,
} from "@/lib/data";

function formatFileSize(bytes: number | null): string | undefined {
  if (bytes === null || !Number.isFinite(bytes)) return undefined;
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2).replace(".", ",")} MB`;
  }
  return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
}

export interface DataDownloadLinksProps {
  readonly assetIds?: readonly string[];
  readonly scopeNotice?: string;
  readonly includeDerived?: boolean;
  readonly derivedOnly?: boolean;
}

/**
 * Connects DownloadControl to verified official BPS public download assets and,
 * when requested, cleanly separated derived analytics CSV/JSON downloads.
 */
export function DataDownloadLinks({
  assetIds,
  scopeNotice,
  includeDerived = false,
  derivedOnly = false,
}: DataDownloadLinksProps) {
  const catalog = getPublicDownloadCatalog();
  const entries = assetIds
    ? catalog.filter((item) => assetIds.includes(item.id))
    : catalog;
  const derivedEntries =
    includeDerived || derivedOnly ? getDerivedPublicDownloads() : [];

  return (
    <div className="space-y-6">
      {!derivedOnly && (
        <Stack gap="sm">
          {scopeNotice && (
            <p className="text-sm leading-relaxed text-li-secondary">
              {scopeNotice}
            </p>
          )}
          {entries.map((entry) => (
            <DownloadControl
              key={entry.id}
              title={entry.title}
              formatLabel={entry.format}
              description={`${entry.description} Cakupan tahun: ${entry.yearCoverage}.`}
              fileSizeLabel={formatFileSize(entry.sizeBytes)}
              href={entry.publicPath}
              attributionNote="Sumber data resmi: Badan Pusat Statistik (BPS) Provinsi Lampung. Harap cantumkan atribusi BPS saat memanfaatkan data."
            />
          ))}
        </Stack>
      )}

      {derivedEntries.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-li-info-border bg-li-canvas/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-sm font-bold text-li-navy">
                Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.
              </p>
              <p className="mt-0.5 text-xs text-li-secondary">
                Disimpan terpisah dari CSV sumber asli BPS. Dihitung oleh
                Lampung Insight dari data BPS, bukan rilis resmi BPS.
              </p>
            </div>
            <Badge variant="primary">Data Turunan Terverifikasi</Badge>
          </div>

          <Stack gap="sm">
            {derivedEntries.map((entry) => (
              <DownloadControl
                key={entry.id}
                title={entry.title}
                formatLabel={entry.format}
                description={`${entry.description} Cakupan tahun: ${entry.yearCoverage}.`}
                href={entry.publicPath}
                attributionNote="Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS. Tidak dicampur dengan CSV sumber otoritatif BPS."
              />
            ))}
          </Stack>
        </div>
      )}
    </div>
  );
}
