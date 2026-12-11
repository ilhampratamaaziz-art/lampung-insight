"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LampungWelcomeScene } from "@/components/layout/LampungWelcomeScene";
import { SITE_IDENTITY } from "@/config/site.config";

const WELCOME_EXIT_MS = 460;
const WELCOME_AUTO_ADVANCE_MS = 4000;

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
 * Full-screen Cinematic Geographic Intelligence introduction for SigerScope showcasing
 * aerial Teluk Lampung Golden Hour photography, subtle topographic contours & coastline nodes,
 * Regional Data Coverage panel, mobile-first `100dvh` safe-area layout, and a single
 * strictly user-controlled CTA ("Lanjut ke Beranda").
 */
export interface OpeningWelcomeOverlayProps {
  readonly regionCount?: number;
  readonly indicatorCount?: number;
  readonly yearCount?: number;
  readonly periodLabel?: string;
}

export function OpeningWelcomeOverlay({
  regionCount = 15,
  indicatorCount = 3,
  yearCount = 5,
  periodLabel = "2021–2025",
}: OpeningWelcomeOverlayProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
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

      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }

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
      let rafId: number | null = null;
      if (root.dataset.liWelcome !== "active" && !dismissed) {
        rafId = window.requestAnimationFrame(() => ensureUnlockedOnHistory());
      }
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        window.removeEventListener("pageshow", ensureUnlockedOnHistory);
        window.removeEventListener("popstate", handlePopState);
      };
    }

    // Lock primary document scroll for full-screen intro lifecycle
    savedScrollStylesRef.current = captureAndLockDocumentScroll();

    if (
      overlayRef.current &&
      (!document.activeElement || !overlayRef.current.contains(document.activeElement))
    ) {
      overlayRef.current.focus({ preventScroll: true });
    }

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

      if (event.key === "Tab") {
        const container = overlayRef.current;
        if (!container) return;
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute("aria-hidden") && el.tabIndex >= 0);

        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (!active || !container.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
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

    // Otomatis lanjut setelah 4 detik jika pengguna belum memilih tombol
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      dismissOverlay({ goHome: false });
    }, WELCOME_AUTO_ADVANCE_MS);

    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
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

  const handleOverlayTap = (event: React.MouseEvent<HTMLDivElement>) => {
    if (
      event.target instanceof Element &&
      event.target.closest("button, a")
    ) {
      return;
    }
    dismissOverlay({ goHome: true });
  };

  return (
    <div
      ref={overlayRef}
      id="li-opening-welcome"
      data-testid="opening-welcome-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Pembuka SigerScope — Mengenal Provinsi Lampung"
      tabIndex={-1}
      onClick={handleOverlayTap}
      className="li-welcome-overlay focus:outline-none"
    >
      {/* Fixed top-right Lewati CTA: always visible from initial paint */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          dismissOverlay({ goHome: false });
        }}
        disabled={isExiting}
        className="li-welcome-cta-secondary li-welcome-cta-skip"
      >
        Lewati
      </button>

      {/* Layered Cinematic Teluk Lampung Geographic Intelligence Scene */}
      <LampungWelcomeScene />

      {/* Mobile-first `100dvh` + `safe-area` layout preserving open bay vista above stats & CTA */}
      <div className="li-welcome-stage">
        {/* Top Stack (1–5): Logo, Brand Label, Headline, Subheadline & Platform Description */}
        <header className="li-welcome-header">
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

          <div className="li-welcome-eyebrow">
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/40 sm:block sm:w-12" />
            <p className="li-welcome-eyebrow-text font-semibold text-[#DCE9FA] uppercase drop-shadow-[0_1px_6px_rgba(3,12,28,0.85)]">
              REGIONAL DEVELOPMENT INTELLIGENCE
            </p>
            <span aria-hidden="true" className="hidden h-px w-8 bg-white/40 sm:block sm:w-12" />
          </div>

          <h2 className="li-welcome-title font-heading font-extrabold tracking-tight text-white text-balance drop-shadow-[0_4px_18px_rgba(3,12,28,0.78)]">
            Satu Provinsi,{" "}
            <span className="font-display font-semibold italic text-[#F8C846]">
              15 Realitas.
            </span>
          </h2>

          <p className="li-welcome-supporting font-heading font-bold tracking-tight text-white/95 drop-shadow-[0_2px_10px_rgba(3,12,28,0.85)]">
            Memahami Lampung melalui Data.
          </p>

          <p className="li-welcome-desc font-medium text-[#E5EFFC] drop-shadow-[0_2px_10px_rgba(3,12,28,0.9)]">
            Platform intelijen data daerah untuk mengeksplorasi kemiskinan,
            pendidikan, dan kesehatan di Provinsi Lampung.
          </p>
        </header>

        {/* Open Panorama Spacer: Keeps Teluk Lampung headland & sunset bay unobstructed */}
        <div aria-hidden="true" className="li-welcome-spacer" />

        {/* Bottom Dock (6–7): Translucent Navy Regional Data Coverage Card + Single CTA */}
        <div className="li-welcome-footer-stack">
          <section
            aria-label="Cakupan Data Regional"
            data-testid="welcome-stats-panel"
            className="li-welcome-stats-panel"
          >
            <p className="li-welcome-stats-kicker">REGIONAL DATA COVERAGE</p>
            <div className="li-welcome-stats-grid">
              <div className="li-welcome-stat-item">
                <span className="li-welcome-stat-val">{regionCount}</span>
                <span className="li-welcome-stat-label">Kabupaten/Kota</span>
              </div>
              <div className="li-welcome-stat-item li-welcome-stat-divider">
                <span className="li-welcome-stat-val">{indicatorCount}</span>
                <span className="li-welcome-stat-label">Indikator</span>
              </div>
              <div className="li-welcome-stat-item li-welcome-stat-divider">
                <span className="li-welcome-stat-val">{yearCount}</span>
                <span className="li-welcome-stat-label">Tahun Data</span>
              </div>
            </div>
            <p className="li-welcome-stats-meta">
              <span>Kemiskinan · Pendidikan · Kesehatan</span>
              <span aria-hidden="true" className="mx-1.5 text-[#F8C846]/70">·</span>
              <span className="font-semibold text-[#F8C846]">{periodLabel}</span>
            </p>
          </section>

          <div className="li-welcome-cta-group">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                dismissOverlay({ goHome: true });
              }}
              disabled={isExiting}
              className="li-welcome-cta-primary"
            >
              <span>Lanjut ke Beranda</span>
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="#0B2D5B"
                strokeWidth="2.2"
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
    </div>
  );
}
