"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_IDENTITY } from "@/config/site.config";
import { LampungWelcomeCharacter } from "@/components/layout/LampungWelcomeCharacter";
import { LampungWelcomeScene } from "@/components/layout/LampungWelcomeScene";

const WELCOME_EXIT_MS = 520;

export const WELCOME_EXIT_EVENT = "li:welcome-exit";
export const WELCOME_COMPLETE_EVENT = "li:welcome-complete";

/**
 * Interactive Cinematic Opening Welcome experience coordinated with homepage
 * entrance and ScrollReveal animations.
 *
 * Lifecycle guarantees:
 * - Never auto-dismisses on a timer; remains interactive with continuous
 *   ambient & natural character motion until the visitor activates "Masuk ke Beranda"
 *   (click, Enter/Space, or Escape).
 * - Immediately bypassed when JS is disabled (CSS default `display: none`).
 * - Respects `prefers-reduced-motion: reduce` by rendering a static welcome screen
 *   with a working CTA button and zero waiting/transition lag.
 * - Guards against double transitions via `exitingRef` & disabled button state.
 * - On exit, switches `data-li-welcome="exiting"` and dispatches `li:welcome-exit`,
 *   immediately starting homepage hero choreography and arming ScrollReveal.
 */
export function OpeningWelcomeOverlay() {
  const [dismissed, setDismissed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const closeOverlay = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setIsExiting(true);

    const root = document.documentElement;
    if (!root.dataset.liWelcome) {
      setDismissed(true);
      window.dispatchEvent(new CustomEvent(WELCOME_EXIT_EVENT));
      window.dispatchEvent(new CustomEvent(WELCOME_COMPLETE_EVENT));
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      delete document.documentElement.dataset.liWelcome;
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

    return () => {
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
      aria-label="Sambutan SigerScope"
      className="li-welcome-overlay"
    >
      {/* Layered Cinematic Lampung Environment */}
      <LampungWelcomeScene />

      {/* Center Stage: Character + Brand + Title + Enter CTA */}
      <div className="li-welcome-stage relative z-10 flex w-full max-w-lg flex-col items-center px-5 text-center sm:px-6">
        {/* Character Stage: Lampung Siger Woman Waving Naturally */}
        <div className="li-welcome-character w-52 sm:w-64 md:w-72">
          <LampungWelcomeCharacter className="h-auto w-full drop-shadow-[0_18px_32px_rgba(16,43,78,0.22)]" />
        </div>

        {/* Clean SigerScope Official Logo + Wordmark Pill */}
        <div className="li-welcome-logo mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-full border border-white/80 bg-white/95 px-4 py-1.5 shadow-li-2 backdrop-blur-sm">
          <Image
            src="/images/sigerscope-logo.png"
            alt="Logo SigerScope"
            width={36}
            height={27}
            priority
            className="h-[22px] w-[29px] shrink-0 object-contain"
          />
          <span className="font-heading text-sm font-extrabold tracking-tight text-li-navy">
            {SITE_IDENTITY.name}
          </span>
          <span aria-hidden="true" className="text-li-border-strong">
            ·
          </span>
          <span className="text-[11px] font-semibold text-li-blue-text">
            {SITE_IDENTITY.category}
          </span>
        </div>

        {/* Staggered Welcome Copy */}
        <h2 className="li-welcome-title mt-3.5 font-heading text-2xl leading-tight font-extrabold tracking-tight text-li-navy text-balance sm:text-[1.85rem]">
          Selamat Datang di {SITE_IDENTITY.name}
        </h2>
        <p className="li-welcome-subtitle mt-1.5 max-w-md text-xs leading-relaxed font-medium text-li-navy/90 sm:text-sm">
          {SITE_IDENTITY.headline} Data untuk Memahami Lampung, Insight untuk Masa Depan.
        </p>

        {/* Primary Interactive Control to Enter Website */}
        <button
          type="button"
          onClick={closeOverlay}
          disabled={isExiting}
          className="li-welcome-skip mt-5 inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border border-li-navy/15 bg-white px-6 text-sm font-semibold text-li-navy shadow-li-2 backdrop-blur-sm transition-[background-color,border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-li-navy hover:bg-li-soft-blue hover:shadow-li-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-li-navy active:scale-[0.975] disabled:cursor-default disabled:opacity-80"
        >
          <span>Masuk ke Beranda</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
