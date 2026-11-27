"use client";

import { useEffect, useRef, useState } from "react";

const SCROLL_THRESHOLD_PX = 900;
const BUTTON_ZONE_WIDTH_PX = 144;
const BUTTON_ZONE_HEIGHT_PX = 148;
const HORIZONTAL_SCROLL_COOLDOWN_MS = 1400;

/**
 * Checks whether any visible data table, horizontal table wrapper, or map viewport
 * currently occupies the floating button's bottom-right viewport zone.
 */
function hasProtectedRegionOverlap(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vw <= 0 || vh <= 0) return false;

  const zoneLeft = Math.max(0, vw - BUTTON_ZONE_WIDTH_PX);
  const zoneTop = Math.max(0, vh - BUTTON_ZONE_HEIGHT_PX);

  const candidates = document.querySelectorAll(
    'table, [data-testid="map-viewport"]'
  );
  const checked = new Set<Element>();

  for (const el of candidates) {
    const target =
      el.tagName === "TABLE"
        ? el.closest('[role="region"], .overflow-x-auto') ?? el
        : el;
    if (checked.has(target)) continue;
    checked.add(target);

    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    const overlapsX = rect.right > zoneLeft && rect.left < vw;
    const overlapsY = rect.bottom > zoneTop && rect.top < vh;
    if (overlapsX && overlapsY) {
      return true;
    }
  }

  return false;
}

function isFocusedInsideInteractiveData(): boolean {
  if (typeof document === "undefined") return false;
  if (document.querySelector('[data-li-ai-open="true"]') !== null) {
    return true;
  }
  const active = document.activeElement;
  if (!active || active === document.body) return false;
  return Boolean(active.closest("table, input, select, textarea"));
}

/**
 * Lightweight, accessible floating Back-to-Top button for long analytical pages.
 * - Hidden until scrolled > 900px so above-the-fold views remain uncluttered.
 * - Automatically suppresses itself when a data table, horizontal table scroll container,
 *   or map canvas intersects its bottom-right zone, during horizontal table scrolling,
 *   or while the user focuses a table/form control — preventing any content obstruction.
 * - Respects `prefers-reduced-motion: reduce` and maintains a >= 44px touch target.
 */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const horizontalScrollUntilRef = useRef<number>(0);
  const cooldownTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const evaluateVisibility = () => {
      rafRef.current = null;
      const pastThreshold = window.scrollY > SCROLL_THRESHOLD_PX;
      const coolingDown = Date.now() < horizontalScrollUntilRef.current;
      const shouldShow =
        pastThreshold &&
        !coolingDown &&
        !isFocusedInsideInteractiveData() &&
        !hasProtectedRegionOverlap();
      setVisible(shouldShow);
    };

    const scheduleEvaluate = () => {
      if (rafRef.current !== null) return;
      if (typeof window.requestAnimationFrame === "function") {
        rafRef.current = window.requestAnimationFrame(evaluateVisibility);
      } else {
        evaluateVisibility();
      }
    };

    const handleCaptureScroll = (event: Event) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target !== document.documentElement &&
        target !== document.body &&
        (target.classList.contains("overflow-x-auto") ||
          target.getAttribute("role") === "region" ||
          target.querySelector("table") !== null)
      ) {
        horizontalScrollUntilRef.current =
          Date.now() + HORIZONTAL_SCROLL_COOLDOWN_MS;
        setVisible(false);
        if (cooldownTimerRef.current !== null) {
          window.clearTimeout(cooldownTimerRef.current);
        }
        cooldownTimerRef.current = window.setTimeout(() => {
          cooldownTimerRef.current = null;
          scheduleEvaluate();
        }, HORIZONTAL_SCROLL_COOLDOWN_MS + 30);
      }
    };

    evaluateVisibility();
    window.addEventListener("scroll", scheduleEvaluate, { passive: true });
    window.addEventListener("resize", scheduleEvaluate, { passive: true });
    document.addEventListener("scroll", handleCaptureScroll, {
      capture: true,
      passive: true,
    });
    document.addEventListener("focusin", scheduleEvaluate);
    document.addEventListener("focusout", scheduleEvaluate);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
      window.removeEventListener("scroll", scheduleEvaluate);
      window.removeEventListener("resize", scheduleEvaluate);
      document.removeEventListener("scroll", handleCaptureScroll, true);
      document.removeEventListener("focusin", scheduleEvaluate);
      document.removeEventListener("focusout", scheduleEvaluate);
    };
  }, []);

  if (!visible) return null;

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Kembali ke bagian atas halaman"
      className="fixed right-4 bottom-20 z-30 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-li-navy/95 px-3.5 text-xs font-semibold text-li-inverse shadow-li-2 backdrop-blur-sm transition-colors hover:bg-li-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-li-blue sm:right-6 sm:bottom-22"
    >
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 13V3" />
        <path d="M3.5 7.5 8 3l4.5 4.5" />
      </svg>
      <span>Ke Atas</span>
    </button>
  );
}
