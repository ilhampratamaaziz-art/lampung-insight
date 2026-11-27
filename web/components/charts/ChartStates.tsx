import { Alert, EmptyState, Skeleton } from "@/components/ui";

export function ChartLoadingState({
  label = "Memuat visualisasi interaktif...",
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
}: {
  readonly title?: string;
  readonly message?: string;
}) {
  return (
    <Alert variant="error" title={title}>
      {message}
    </Alert>
  );
}
