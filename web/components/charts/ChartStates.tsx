import { Alert, EmptyState, Skeleton } from "@/components/ui";

export function ChartLoadingState({
  label = "Memuat visualisasi interaktif…",
  height = 320,
}: {
  readonly label?: string;
  readonly height?: number;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      style={{ minHeight: `${height}px` }}
      className="flex flex-col justify-center gap-3 rounded-lg border border-li-border bg-li-canvas p-6"
    >
      <Skeleton variant="text" />
      <Skeleton variant="chart" />
      <p className="text-center text-xs text-li-secondary">{label}</p>
    </div>
  );
}

export function ChartEmptyState({
  title = "Data visualisasi tidak tersedia",
  description = "Tidak ada observasi valid yang dapat ditampilkan untuk pilihan saat ini.",
}: {
  readonly title?: string;
  readonly description?: string;
}) {
  return <EmptyState title={title} description={description} />;
}

export function ChartErrorState({
  title = "Visualisasi tidak dapat dimuat",
  message = "Terjadi kendala saat merender kanvas grafik. Anda tetap dapat membaca seluruh angka pada tabel data yang menyertainya.",
  onRetry,
}: {
  readonly title?: string;
  readonly message?: string;
  readonly onRetry?: () => void;
}) {
  return (
    <Alert variant="error" title={title}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span>{message}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="li-pressable inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-li-error-border bg-li-surface px-4 text-xs font-semibold text-li-error-fg transition-colors hover:bg-li-canvas"
          >
            Muat Ulang Grafik
          </button>
        )}
      </div>
    </Alert>
  );
}
