"use client";

import { Alert, Skeleton } from "@/components/ui";

export function MapLoadingState() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Memuat peta 15 kabupaten/kota Provinsi Lampung (2025)"
      className="flex h-85 flex-col items-center justify-center gap-4 rounded-xl border border-li-border bg-li-map-sea p-6 text-center md:h-110 lg:h-135"
    >
      <div className="w-full max-w-sm space-y-3">
        <Skeleton variant="text" />
        <Skeleton variant="chart" />
      </div>
      <p className="text-xs font-medium text-li-navy">
        Memuat peta 15 kabupaten/kota Provinsi Lampung (2025)...
      </p>
    </div>
  );
}

export function MapErrorState({
  message,
  onRetry,
}: {
  readonly message: string;
  readonly onRetry: () => void;
}) {
  return (
    <div className="flex h-85 flex-col items-center justify-center rounded-xl border border-li-error-border bg-li-error-bg p-6 md:h-110 lg:h-135">
      <div className="max-w-md space-y-4">
        <Alert variant="error" title="Kanvas peta sementara tidak dapat dimuat">
          <p>{message}</p>
          <p className="mt-1.5 text-xs">
            Anda tetap dapat menelusuri seluruh 15 kabupaten/kota secara lengkap
            melalui panel <strong>Tabel 15 Wilayah</strong> di samping/bawah.
          </p>
        </Alert>
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-li-navy bg-li-navy px-4 text-xs font-semibold text-li-inverse transition-colors hover:bg-li-navy-hover"
          >
            Coba Muat Ulang Peta
          </button>
        </div>
      </div>
    </div>
  );
}
