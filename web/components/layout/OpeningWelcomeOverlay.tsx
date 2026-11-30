"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LampungWelcomeCharacter } from "@/components/layout/LampungWelcomeCharacter";
import { LampungWelcomeScene } from "@/components/layout/LampungWelcomeScene";

const WELCOME_HOLD_MS = 3250;
const WELCOME_EXIT_MS = 520;

export const WELCOME_EXIT_EVENT = "li:welcome-exit";
export const WELCOME_COMPLETE_EVENT = "li:welcome-complete";

/**
 * Cinematic Opening Welcome experience coordinated with homepage entrance and
 * ScrollReveal animations.
 *
 * Visit lifecycle (controlled pre-paint in `<head>` via `layout.tsx`):
 * - Appears on genuine new visits (first entry, new tab, closed & reopened tab,
 *   or returning after leaving the site).
 * - Never replays on internal SPA navigation, same-origin link navigation,
 *   page refresh (`reload`), or browser back/forward (`back_forward` / BFCache).
 * - Immediately bypassed under `prefers-reduced-motion: reduce` or JS disabled.
 *
 * Entrance coordination:
 * - While `html[data-li-welcome="active"]`, hero entrance animations are held cleanly.
 * - On exit (`closeOverlay` via timeline end, skip button, or Escape), switches
 *   `data-li-welcome="exiting"` and dispatches `li:welcome-exit`, releasing the
 *   hero choreography and ScrollReveal automatically without requiring refresh.
 */
export function OpeningWelcomeOverlay() {
  const [dismissed, setDismissed] = useState(false);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const closeOverlay = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;

    const root = document.documentElement;
    if (!root.dataset.liWelcome) {
      setDismissed(true);
      window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));
      window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
      return;
    }

    // Release hero entrance animations & ScrollReveal immediately in sync with dissolve
    root.dataset.liWelcome = "exiting";
    window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));

    exitTimerRef.current = window.setTimeout(() => {
      delete document.documentElement.dataset.liWelcome;
      setDismissed(true);
      window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
    }, WELCOME_EXIT_MS);
  }, []);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        delete document.documentElement.dataset.liWelcome;
        exitingRef.current = true;
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    const root = document.documentElement;
    if (root.dataset.liWelcome !== "active") {
      return () => {
        window.removeEventListener("pageshow", handlePageShow);
      };
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeOverlay();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    const holdTimer = window.setTimeout(closeOverlay, WELCOME_HOLD_MS);

    return () => {
      window.clearTimeout(holdTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [closeOverlay]);

  if (dismissed) {
    return null;
  }

  return (
    <div
      id="li-opening-welcome"
      data-testid="opening-welcome-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Sambutan Lampung Insight"
      className="li-welcome-overlay"
    >
      {/* Layered Cinematic Lampung Environment */}
      <LampungWelcomeScene />

      {/* Center Stage: Character + Brand + Title + Skip */}
      <div className="li-welcome-stage relative z-10 flex w-full max-w-lg flex-col items-center px-5 text-center sm:px-6">
        {/* Character Stage: Lampung Siger Woman Waving Naturally */}
        <div className="li-welcome-character w-52 sm:w-64 md:w-72">
          <LampungWelcomeCharacter className="h-auto w-full drop-shadow-[0_18px_32px_rgba(16,43,78,0.22)]" />
        </div>

        {/* Official Lampung Insight Logo Badge */}
        <div className="li-welcome-logo mt-1 flex items-center gap-2.5 rounded-full border border-white/80 bg-white/92 px-4 py-1.5 shadow-li-2 backdrop-blur-sm">
          <Image
            src="/images/lampung-insight-logo.png"
            alt="Logo Lampung Insight"
            width={26}
            height={26}
            priority
            className="size-6.5 object-contain"
          />
          <span className="font-heading text-sm font-bold tracking-tight text-li-navy">
            Lampung Insight
          </span>
        </div>

        {/* Staggered Welcome Copy */}
        <h2 className="li-welcome-title mt-3.5 font-heading text-2xl leading-tight font-extrabold tracking-tight text-li-navy text-balance sm:text-[1.85rem]">
          Selamat Datang di Lampung Insight
        </h2>
        <p className="li-welcome-subtitle mt-1.5 max-w-md text-xs leading-relaxed font-medium text-li-navy/85 sm:text-sm">
          Data untuk Memahami Lampung, Insight untuk Masa Depan.
        </p>

        {/* Accessible Instant Skip Control (visible early so users never feel trapped) */}
        <button
          type="button"
          onClick={closeOverlay}
          className="li-welcome-skip mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-li-navy/15 bg-white/94 px-5 text-xs font-semibold text-li-navy shadow-li-2 backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-li-navy hover:bg-white active:scale-[0.98]"
        >
          <span>Masuk ke Beranda</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
