"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/layout";
import { Badge, Card, ErrorState } from "@/components/ui";

export interface RouteErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

/**
 * Next.js App Router route-level error boundary for Lampung Insight (Wave 6B — W6A-02).
 * - Preserves clear error visibility in development (console.error + expandable details).
 * - Renders calm, accessible Indonesian recovery UI with retry and homepage links.
 */
export default function ErrorPage({ error, reset }: RouteErrorProps) {
  useEffect(() => {
    console.error("[Lampung Insight ErrorBoundary]", error);
  }, [error]);

  const isDev = process.env.NODE_ENV !== "production";

  return (
    <Container className="py-12 md:py-20">
      <div className="mx-auto max-w-2xl">
        <Card accent="navy" padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="error">Gangguan Tampilan Halaman</Badge>
            {error.digest && (
              <Badge variant="neutral" className="font-mono tabular-nums">
                Kode: {error.digest}
              </Badge>
            )}
          </div>

          <h1 className="font-heading text-2xl font-bold tracking-tight text-li-navy sm:text-3xl">
            Terjadi Kendala Saat Memuat Halaman
          </h1>

          <ErrorState
            title="Halaman sementara tidak dapat ditampilkan"
            description="Terjadi kesalahan tak terduga pada tampilan antarmuka. Data sumber BPS tetap utuh; Anda dapat mencoba memuat ulang bagian ini atau kembali ke Beranda."
          />

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-li-navy bg-li-navy px-5 text-sm font-semibold text-li-inverse shadow-li-1 transition-colors hover:bg-li-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-li-blue"
            >
              Coba Muat Ulang
            </button>
            <Link
              href="/"
              prefetch={false}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-li-border-strong bg-li-surface px-5 text-sm font-semibold text-li-navy transition-colors hover:bg-li-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-li-blue"
            >
              Kembali ke Beranda
            </Link>
          </div>

          {isDev && (
            <details
              open
              className="rounded-lg border border-li-border bg-li-canvas p-3.5 text-xs text-li-secondary"
            >
              <summary className="cursor-pointer font-semibold text-li-navy">
                Detail Galat Pengembangan (Hanya Tampil di Mode Dev)
              </summary>
              <p className="mt-2 font-mono font-semibold text-li-error-fg">
                {error.name}: {error.message}
              </p>
              {error.stack && (
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded border border-li-border bg-li-surface p-2.5 font-mono text-[11px] text-li-text">
                  {error.stack}
                </pre>
              )}
            </details>
          )}
        </Card>
      </div>
    </Container>
  );
}
