"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ECharts } from "echarts/core";
import type { LampungChartOption } from "@/lib/charts/echarts-core";
import {
  ChartErrorState,
  ChartLoadingState,
} from "@/components/charts/ChartStates";

const COMPACT_MEDIA_QUERY = "(max-width: 520px)";
const DEFAULT_LOAD_TIMEOUT_MS = 10_000;

function subscribeCompactViewport(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(COMPACT_MEDIA_QUERY);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

function getCompactViewportSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
}

function getCompactViewportServerSnapshot(): boolean {
  return false;
}

/**
 * Hydration-safe compact viewport hook (<= 520px) using React 19 `useSyncExternalStore`.
 */
export function useIsCompactChartViewport(): boolean {
  return useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    getCompactViewportServerSnapshot
  );
}

interface ChartErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ChartErrorBoundaryState {
  readonly hasError: boolean;
  readonly message: string;
}

class ChartErrorBoundary extends Component<
  ChartErrorBoundaryProps,
  ChartErrorBoundaryState
> {
  override state: ChartErrorBoundaryState = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): ChartErrorBoundaryState {
    return {
      hasError: true,
      message:
        error?.message ||
        "Terjadi kendala saat menampilkan grafik. Silakan baca tabel data pendukung di bawah ini.",
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <ChartErrorState
          message={this.state.message}
          onRetry={() => this.setState({ hasError: false, message: "" })}
        />
      );
    }
    return this.props.children;
  }
}

export interface EChartsRendererProps {
  readonly option: LampungChartOption;
  readonly ariaLabel: string;
  readonly height?: number;
  readonly className?: string;
  readonly timeoutMs?: number;
}

/**
 * Hydration-safe, viewport-deferred Apache ECharts 6.1.0 Client Component boundary.
 * - Dynamically imports `echarts-core` ONLY when scrolled near view (keeping initial
 *   HTML & static fallback tables lightweight and SSR-rendered without JavaScript).
 * - Enforces a bounded loading timeout (10 s default) transitioning to ChartErrorState + retry.
 * - Wrapped in an isolated ErrorBoundary so a chart failure never blanks the page.
 * - Respects `prefers-reduced-motion: reduce` and cleans up ResizeObserver + `dispose()`.
 */
function EChartsCanvasInner({
  option,
  ariaLabel,
  height = 340,
  className,
  timeoutMs = DEFAULT_LOAD_TIMEOUT_MS,
}: EChartsRendererProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<ECharts | null>(null);
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [retryNonce, setRetryNonce] = useState<number>(0);

  // Trigger lazy ECharts bundle import once near viewport
  useEffect(() => {
    if (inView) return undefined;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "80px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  // Dynamically load ECharts core & initialize canvas with strict timeout guard
  useEffect(() => {
    if (!inView) return undefined;
    const el = containerRef.current;
    if (!el) return undefined;

    let cancelled = false;
    let chart: ECharts | null = null;
    let observer: ResizeObserver | null = null;
    let rafId: number | null = null;

    const timeoutId = window.setTimeout(() => {
      if (!cancelled) {
        setErrorMessage(
          "Waktu muat grafik melewati batas tunggu. Anda tetap dapat membaca seluruh angka pada tabel data pendukung di bawah ini atau mencoba memuat ulang."
        );
        setStatus("error");
      }
    }, timeoutMs);

    import("@/lib/charts/echarts-core")
      .then((mod) => {
        if (cancelled) return;
        const echarts = mod.getEChartsCore();
        const existing = echarts.getInstanceByDom(el);
        chart = existing ?? echarts.init(el, undefined, { renderer: "canvas" });
        instanceRef.current = chart;

        if (typeof ResizeObserver !== "undefined") {
          observer = new ResizeObserver(() => {
            if (chart && !chart.isDisposed()) {
              chart.resize();
            }
          });
          observer.observe(el);
        }

        window.clearTimeout(timeoutId);
        rafId = window.requestAnimationFrame(() => {
          if (!cancelled) setStatus("ready");
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        window.clearTimeout(timeoutId);
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal memuat pustaka grafik interaktif. Seluruh data tetap tersedia pada tabel pendukung.";
        rafId = window.requestAnimationFrame(() => {
          if (!cancelled) {
            setErrorMessage(msg);
            setStatus("error");
          }
        });
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer?.disconnect();
      if (chart && !chart.isDisposed()) {
        chart.dispose();
      }
      instanceRef.current = null;
    };
  }, [inView, retryNonce, timeoutMs]);

  // Update chart option cleanly when ready
  useEffect(() => {
    if (status !== "ready") return undefined;
    const chart = instanceRef.current;
    if (!chart || chart.isDisposed()) return undefined;

    let rafId: number | null = null;
    try {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      chart.setOption(
        {
          animation: !prefersReducedMotion,
          animationDuration: prefersReducedMotion ? 0 : 320,
          aria: {
            enabled: true,
            label: {
              description: ariaLabel,
            },
          },
          ...option,
        },
        { notMerge: true }
      );
      chart.resize();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memperbarui konfigurasi grafik.";
      rafId = window.requestAnimationFrame(() => {
        setErrorMessage(msg);
        setStatus("error");
      });
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [option, ariaLabel, status]);

  const handleRetry = () => {
    setErrorMessage("");
    setStatus("loading");
    setInView(true);
    setRetryNonce((n) => n + 1);
  };

  if (status === "error") {
    return <ChartErrorState message={errorMessage} onRetry={handleRetry} />;
  }

  return (
    <div ref={hostRef} className={`relative w-full ${className ?? ""}`}>
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <ChartLoadingState height={height} />
        </div>
      )}
      <div
        ref={containerRef}
        role="img"
        aria-label={ariaLabel}
        style={{ width: "100%", height: `${height}px` }}
        className="w-full"
      />
    </div>
  );
}

export function EChartsRenderer(props: EChartsRendererProps) {
  return (
    <ChartErrorBoundary>
      <EChartsCanvasInner {...props} />
    </ChartErrorBoundary>
  );
}
