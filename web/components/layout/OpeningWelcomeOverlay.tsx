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
 * Full-screen cinematic introduction for SigerScope showcasing Teluk Lampung's
 * aerial Golden Hour bay horizon, gliding coastal birds, Kain Tapis corner borders,
 * mobile-first safe-area typography, and strictly user-controlled single CTA ("Lanjut ke Beranda").
 *
 * Lifecycle guarantees:
 * - Zero automatic timer or redirect: remains open indefinitely until the
 *   visitor explicitly activates "Lanjut ke Beranda" or presses Escape.
 * - Mobile-first `100dvh` + `env(safe-area-inset-*)` layout ensures CTA visibility
 *   without scrolling across compact phones (320x640+) through 4K desktop displays.
 * - Direct activation dismisses intro, resets scroll to `0`, immediately restores
 *   document scrolling, and navigates to Beranda ("/").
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
      restoreDocumentScroll(savedScrollStylesRef.current);
      savedScrollStylesRef.current = null;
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

    // Pause non-essential ambient animations cleanly when the browser tab is hidden
    const handleVisibilityChange = () => {
      if (!overlayRef.current) return;
      if (document.hidden) {
        overlayRef.current.dataset.liTabHidden = "true";
      } else {
        delete overlayRef.current.dataset.liTabHidden;
      }
    };
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      if (homeResetTimerRef.current !== null) {
        window.clearTimeout(homeResetTimerRef.current);
      }
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("wheel", preventWheelScroll, true);
      window.removeEventListener("touchmove", preventTouchScroll, true);
      window.removeEventListener("scroll", enforceZeroWindowScroll);
      window.removeEventListener("pageshow", ensureUnlockedOnHistory);
      window.removeEventListener("popstate", handlePopState);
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
      {/* Layered Cinematic Teluk Lampung Golden Hour Backdrop, Birds & Tapis Borders */}
      <LampungWelcomeScene />

      {/* Mobile-first `100dvh` + `safe-area` layout keeping Teluk Lampung clear & CTA always in-viewport */}
      <div className="li-welcome-stage">
        {/* Top Block: Official Brand Lockup, Headlines & Description over Deep Twilight Sky */}
        <header className="li-welcome-header">
          {/* Official SigerScope Emblem + Wordmark */}
          <div className="li-welcome-logo">
            <Image
              src="/images/sigerscope-logo.png"
              alt="Logo Resmi SigerScope"
              width={64}
              height={48}
              priority
              className="li-welcome-logo-img object-contain drop-shadow-[0_6px_18px_rgba(3,12,28,0.65)]"
            />
            <span className="li-welcome-brand-text font-heading font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(3,12,28,0.75)]">
              {SITE_IDENTITY.name}
            </span>
          </div>

          {/* Subtitle Flanked by Fine Editorial Lines */}
          <div className="li-welcome-eyebrow">
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/45 sm:block sm:w-12" />
            <p className="li-welcome-eyebrow-text font-semibold text-[#DCE9FA] uppercase drop-shadow-[0_1px_6px_rgba(3,12,28,0.8)]">
              REGIONAL DEVELOPMENT INTELLIGENCE
            </p>
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/45 sm:block sm:w-12" />
          </div>

          {/* Primary Cinematic Headline */}
          <h2 className="li-welcome-title font-heading font-extrabold tracking-tight text-white text-balance drop-shadow-[0_4px_18px_rgba(3,12,28,0.78)]">
            Satu Provinsi,{" "}
            <span className="text-[#F8C846]">15 Realitas.</span>
          </h2>

          {/* Supporting Headline */}
          <p className="li-welcome-supporting font-heading font-bold tracking-tight text-white/95 drop-shadow-[0_2px_10px_rgba(3,12,28,0.85)]">
            Memahami Lampung melalui Data.
          </p>

          {/* Documentary Description */}
          <p className="li-welcome-desc font-medium text-[#E5EFFC] drop-shadow-[0_2px_10px_rgba(3,12,28,0.9)]">
            Platform intelijen data daerah untuk mengeksplorasi kemiskinan,
            pendidikan, dan kesehatan di Provinsi Lampung.
          </p>
        </header>

        {/* Flexible Bay Horizon Spacer: absorbs height on tall displays, compresses cleanly on 320x640 */}
        <div aria-hidden="true" className="li-welcome-spacer" />

        {/* Bottom Block: Single Strictly User-Controlled High-Contrast Primary CTA Button */}
        <div className="li-welcome-cta-group">
          {/* Primary Button: Lanjut ke Beranda */}
          <button
            type="button"
            onClick={() => dismissOverlay({ goHome: true })}
            disabled={isExiting}
            className="li-welcome-cta-primary"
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
        </div>
      </div>
    </div>
  );
}
