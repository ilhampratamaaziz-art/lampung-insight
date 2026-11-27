import { Stack } from "@/components/layout";
import { DownloadControl } from "@/components/ui";
import { getPublicDownloadCatalog } from "@/lib/data";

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
}

/**
 * Connects Wave 4B DownloadControl directly to verified Wave 4C public download assets.
 */
export function DataDownloadLinks({
  assetIds,
  scopeNotice,
}: DataDownloadLinksProps) {
  const catalog = getPublicDownloadCatalog();
  const entries = assetIds
    ? catalog.filter((item) => assetIds.includes(item.id))
    : catalog;

  return (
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
  );
}
