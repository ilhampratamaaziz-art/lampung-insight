"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LampungWelcomeScene } from "@/components/layout/LampungWelcomeScene";
import { SITE_IDENTITY } from "@/config/site.config";

const WELCOME_EXIT_MS = 460;

export const WELCOME_EXIT_EVENT = "li:welcome-exit";
export const WELCOME_COMPLETE_EVENT = "li:welcome-complete";

function resetWindowScrollTop(): void {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

interface SavedScrollStyles {
  readonly docOverflow: string;
  readonly docOverscroll: string;
  readonly bodyOverflow: string;
  readonly bodyOverscroll: string;
  readonly bodyTouchAction: string;
}

function captureAndLockDocumentScroll(): SavedScrollStyles {
  const root = document.documentElement;
  const body = document.body;
  const saved: SavedScrollStyles = {
    docOverflow: root.style.overflow,
    docOverscroll: root.style.overscrollBehavior,
    bodyOverflow: body.style.overflow,
    bodyOverscroll: body.style.overscrollBehavior,
    bodyTouchAction: body.style.touchAction,
  };

  resetWindowScrollTop();
  root.style.overflow = "hidden";
  root.style.overscrollBehavior = "none";
  body.style.overflow = "hidden";
  body.style.overscrollBehavior = "none";
  body.style.touchAction = "none";
  return saved;
}

function restoreDocumentScroll(saved: SavedScrollStyles | null): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const body = document.body;
  root.style.overflow = saved ? saved.docOverflow : "";
  root.style.overscrollBehavior = saved ? saved.docOverscroll : "";
  body.style.overflow = saved ? saved.bodyOverflow : "";
  body.style.overscrollBehavior = saved ? saved.bodyOverscroll : "";
  body.style.touchAction = saved ? saved.bodyTouchAction : "";
}

/**
 * Full-screen cinematic introduction for SigerScope showcasing Menara Siger,
 * Teluk Lampung sunset atmosphere, gliding birds, Kain Tapis corner ornaments,
 * and strictly user-controlled navigation ("Lanjut ke Beranda" & "Lewati Intro").
 *
 * Lifecycle guarantees:
 * - Zero automatic timer or redirect: remains open indefinitely until the
 *   visitor explicitly activates "Lanjut ke Beranda", "Lewati Intro", or Escape.
 * - Both navigation buttons are immediately interactive and never blocked behind
 *   intro animation completion.
 * - Direct clicks navigate/enter Beranda ("/"); Escape dismisses seamlessly.
 * - Respects `prefers-reduced-motion: reduce` with immediate static presentation.
 */
export function OpeningWelcomeOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const homeResetTimerRef = useRef<number | null>(null);
  const pendingHomeScrollResetRef = useRef(false);
  const savedScrollStylesRef = useRef<SavedScrollStyles | null>(null);

  const releaseOverlayLock = useCallback((forceResetTop: boolean) => {
    delete document.documentElement.dataset.liWelcome;
    restoreDocumentScroll(savedScrollStylesRef.current);
    savedScrollStylesRef.current = null;
    if (forceResetTop) {
      resetWindowScrollTop();
    }
  }, []);

  const dismissOverlay = useCallback(
    (options: { readonly goHome?: boolean; readonly instant?: boolean } = {}) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      setIsExiting(true);

      const { goHome = false, instant = false } = options;

      try {
        window.sessionStorage.setItem("li_visit_active", "1");
      } catch {
        // Ignore restricted storage mode
      }

      if (goHome && pathname !== "/") {
        pendingHomeScrollResetRef.current = true;
        releaseOverlayLock(true);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
        router.push("/", { scroll: true });
        homeResetTimerRef.current = window.setTimeout(() => {
          resetWindowScrollTop();
        }, 120);
        return;
      }

      const root = document.documentElement;
      if (!root.dataset.liWelcome) {
        releaseOverlayLock(true);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
        return;
      }

      const reducedMotion =
        instant ||
        (typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (reducedMotion) {
        releaseOverlayLock(true);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
        scrollRafRef.current = window.requestAnimationFrame(() => {
          resetWindowScrollTop();
        });
        return;
      }

      root.dataset.liWelcome = "exiting";
      resetWindowScrollTop();
      window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));

      exitTimerRef.current = window.setTimeout(() => {
        releaseOverlayLock(true);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
        scrollRafRef.current = window.requestAnimationFrame(() => {
          resetWindowScrollTop();
        });
      }, WELCOME_EXIT_MS);
    },
    [pathname, releaseOverlayLock, router]
  );

  // Guarantee Beranda opens strictly from top when arriving via welcome buttons
  useEffect(() => {
    if (pathname === "/" && pendingHomeScrollResetRef.current) {
      pendingHomeScrollResetRef.current = false;
      resetWindowScrollTop();
      const id = window.requestAnimationFrame(() => {
        resetWindowScrollTop();
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [pathname]);

  useEffect(() => {
    const ensureUnlockedOnHistory = (event?: PageTransitionEvent) => {
      if (event && !event.persisted && document.documentElement.dataset.liWelcome === "active") {
        return;
      }
      if (event?.persisted || document.documentElement.dataset.liWelcome !== "active") {
        exitingRef.current = true;
        releaseOverlayLock(false);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
      }
    };

    const handlePopState = () => ensureUnlockedOnHistory();
    window.addEventListener("pageshow", ensureUnlockedOnHistory);
    window.addEventListener("popstate", handlePopState);

    const root = document.documentElement;
    if (root.dataset.liWelcome !== "active" || dismissed) {
      return () => {
        window.removeEventListener("pageshow", ensureUnlockedOnHistory);
        window.removeEventListener("popstate", handlePopState);
      };
    }

    // Lock primary document scroll for full-screen intro lifecycle
    savedScrollStylesRef.current = captureAndLockDocumentScroll();

    const preventWheelScroll = (event: WheelEvent) => {
      event.preventDefault();
    };
    const preventTouchScroll = (event: TouchEvent) => {
      event.preventDefault();
    };
    const enforceZeroWindowScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        resetWindowScrollTop();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissOverlay({ goHome: false, instant: true });
        return;
      }

      if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "PageUp" ||
        event.key === "PageDown" ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        event.preventDefault();
        return;
      }

      if (
        event.key === " " &&
        !(
          event.target instanceof HTMLButtonElement ||
          event.target instanceof HTMLAnchorElement
        )
      ) {
        event.preventDefault();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", preventWheelScroll, { passive: false, capture: true });
    window.addEventListener("touchmove", preventTouchScroll, { passive: false, capture: true });
    window.addEventListener("scroll", enforceZeroWindowScroll, { passive: true });

    // Subtle GPU-only pointer parallax on non-touch screens (disabled under reduced motion)
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    const handlePointerMove = (event: PointerEvent) => {
      if (!overlayRef.current) return;
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        overlayRef.current?.style.setProperty("--li-px", nx.toFixed(3));
        overlayRef.current?.style.setProperty("--li-py", ny.toFixed(3));
      });
    };

    if (!reducedMotion && finePointer) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      if (homeResetTimerRef.current !== null) {
        window.clearTimeout(homeResetTimerRef.current);
      }
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", preventWheelScroll, true);
      window.removeEventListener("touchmove", preventTouchScroll, true);
      window.removeEventListener("scroll", enforceZeroWindowScroll);
      window.removeEventListener("pageshow", ensureUnlockedOnHistory);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("pointermove", handlePointerMove);
      if (savedScrollStylesRef.current) {
        restoreDocumentScroll(savedScrollStylesRef.current);
        savedScrollStylesRef.current = null;
      }
    };
  }, [dismissOverlay, dismissed, releaseOverlayLock]);

  if (dismissed) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      id="li-opening-welcome"
      data-testid="opening-welcome-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Pembuka SigerScope — Mengenal Provinsi Lampung"
      className="li-welcome-overlay"
    >
      {/* Layered Cinematic Sunset, Menara Siger, Birds & Tapis Backdrop */}
      <LampungWelcomeScene />

      {/* Centered Top/Bottom Documentary Typography + Action Controls (center clear for Menara Siger) */}
      <div className="li-welcome-stage relative z-10 mx-auto flex h-full w-full max-w-4xl flex-col items-center justify-between px-4 py-4 text-center sm:px-6 sm:py-6 lg:py-6">
        {/* Top Block: Official Brand Lockup, Headlines & Description over Deep Twilight Sky */}
        <header className="flex w-full max-w-2xl flex-col items-center pt-0.5 sm:pt-1">
          {/* Official SigerScope Emblem + Wordmark */}
          <div className="li-welcome-logo flex flex-col items-center">
            <Image
              src="/images/sigerscope-logo.png"
              alt="Logo Resmi SigerScope"
              width={64}
              height={48}
              priority
              className="h-9 w-auto object-contain drop-shadow-[0_6px_18px_rgba(3,12,28,0.65)] sm:h-11"
            />
            <span className="mt-0.5 font-heading text-lg font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(3,12,28,0.75)] sm:mt-1 sm:text-2xl">
              {SITE_IDENTITY.name}
            </span>
          </div>

          {/* Subtitle Flanked by Fine Editorial Lines */}
          <div className="li-welcome-eyebrow mt-1 flex items-center justify-center gap-3 sm:mt-1.5">
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/45 sm:block sm:w-12" />
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#DCE9FA] uppercase drop-shadow-[0_1px_6px_rgba(3,12,28,0.8)] sm:text-[11px]">
              REGIONAL DEVELOPMENT INTELLIGENCE
            </p>
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/45 sm:block sm:w-12" />
          </div>

          {/* Primary Cinematic Headline */}
          <h2 className="li-welcome-title mt-2 font-heading text-[1.7rem] leading-[1.1] font-extrabold tracking-tight text-white text-balance drop-shadow-[0_4px_18px_rgba(3,12,28,0.78)] sm:mt-2.5 sm:text-[2.35rem] md:text-[2.6rem]">
            Satu Provinsi,{" "}
            <span className="text-[#F8C846]">15 Realitas.</span>
          </h2>

          {/* Supporting Headline */}
          <p className="li-welcome-supporting mt-1 font-heading text-sm font-bold tracking-tight text-white/95 drop-shadow-[0_2px_10px_rgba(3,12,28,0.85)] sm:mt-1.5 sm:text-[1.0625rem]">
            Memahami Lampung melalui Data.
          </p>

          {/* Documentary Description */}
          <p className="li-welcome-desc mt-1 max-w-lg text-xs leading-relaxed font-medium text-[#E5EFFC] drop-shadow-[0_2px_10px_rgba(3,12,28,0.9)] sm:mt-1.5 sm:text-[13px]">
            Platform intelijen data daerah untuk mengeksplorasi kemiskinan,
            pendidikan, dan kesehatan di Provinsi Lampung.
          </p>
        </header>

        {/* Open Center Viewport: Keeps Menara Siger & Sunset Bay Unobstructed */}
        <div aria-hidden="true" className="min-h-24 flex-1 sm:min-h-36" />

        {/* Bottom Block: Strictly User-Controlled Dual Navigation Buttons */}
        <div className="li-welcome-cta-group flex w-full max-w-[280px] flex-col items-stretch justify-center gap-3 pb-3 sm:max-w-lg sm:flex-row sm:items-center sm:gap-4 sm:pb-4">
          {/* Primary Button: Lanjut ke Beranda */}
          <button
            type="button"
            onClick={() => dismissOverlay({ goHome: true })}
            disabled={isExiting}
            className="li-welcome-cta-primary inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#F5C736]/65 bg-white px-7 py-2.5 text-sm font-bold text-[#0B2D5B] shadow-[0_10px_30px_rgba(4,16,38,0.45)] transition-[background-color,border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-[#FFC107] hover:bg-[#FFF9E6] hover:shadow-[0_14px_34px_rgba(4,16,38,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC107] active:scale-[0.98] disabled:cursor-default disabled:opacity-80"
          >
            <svg
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#B7790A"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
            <span>Lanjut ke Beranda</span>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="#0B2D5B"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M4.5 10h11m0 0-4-4m4 4-4 4" />
            </svg>
          </button>

          {/* Secondary Button: Lewati Intro */}
          <button
            type="button"
            onClick={() => dismissOverlay({ goHome: true, instant: true })}
            disabled={isExiting}
            className="li-welcome-cta-secondary inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/60 bg-[#081F42]/70 px-7 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(4,16,38,0.38)] backdrop-blur-md transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98] disabled:cursor-default disabled:opacity-80"
          >
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="shrink-0 text-[#F8C846]"
            >
              <path d="M5.5 4.2a.8.8 0 0 1 1.24-.66l8.6 5.8a.8.8 0 0 1 0 1.32l-8.6 5.8A.8.8 0 0 1 5.5 15.8V4.2Z" />
            </svg>
            <span>Lewati Intro</span>
          </button>
        </div>
      </div>
    </div>
  );
}
