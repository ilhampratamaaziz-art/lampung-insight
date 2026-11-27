"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ECharts } from "echarts/core";
import {
  getEChartsCore,
  type LampungChartOption,
} from "@/lib/charts/echarts-core";
import {
  ChartErrorState,
  ChartLoadingState,
} from "@/components/charts/ChartStates";

const COMPACT_MEDIA_QUERY = "(max-width: 520px)";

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
 * Allows ECharts grid/legend options to adapt cleanly on mobile without hydration mismatch.
 */
export function useIsCompactChartViewport(): boolean {
  return useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    getCompactViewportServerSnapshot
  );
}

export interface EChartsRendererProps {
  readonly option: LampungChartOption;
  readonly ariaLabel: string;
  readonly height?: number;
  readonly className?: string;
}

/**
 * Hydration-safe Apache ECharts 6.1.0 Client Component boundary.
 * - Initializes ECharts once after client mount (`useEffect`).
 * - Updates options smoothly without tearing down the canvas instance on control changes.
 * - Respects `prefers-reduced-motion: reduce`.
 * - Tracks container resizing via `ResizeObserver` with full disconnect & `dispose()` cleanup.
 * - Avoids synchronous setState inside effects (React 19 strict hooks compliance).
 */
export function EChartsRenderer({
  option,
  ariaLabel,
  height = 340,
  className,
}: EChartsRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<ECharts | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    let cancelled = false;
    let chart: ECharts | null = null;
    let observer: ResizeObserver | null = null;
    let initTimer: number | null = null;
    let rafId: number | null = null;

    // Yield one macrotask after DOM commit so React render and ECharts init
    // do not coalesce into a single long main-thread task.
    initTimer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        const echarts = getEChartsCore();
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

        rafId = window.requestAnimationFrame(() => {
          if (!cancelled) setStatus("ready");
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal menginisialisasi kanvas ECharts.";
        rafId = window.requestAnimationFrame(() => {
          if (!cancelled) {
            setErrorMessage(msg);
            setStatus("error");
          }
        });
      }
    }, 0);

    return () => {
      cancelled = true;
      if (initTimer !== null) {
        window.clearTimeout(initTimer);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer?.disconnect();
      if (chart && !chart.isDisposed()) {
        chart.dispose();
      }
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready") return undefined;
    const chart = instanceRef.current;
    if (!chart || chart.isDisposed()) return undefined;

    let rafId: number | null = null;
    try {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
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
          : "Gagal memperbarui konfigurasi ECharts.";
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

  if (status === "error") {
    return <ChartErrorState message={errorMessage} />;
  }

  return (
    <div className={`relative w-full ${className ?? ""}`}>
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
