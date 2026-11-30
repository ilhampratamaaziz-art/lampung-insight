"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { LampungWelcomeCharacter } from "@/components/layout/LampungWelcomeCharacter";

const WELCOME_HOLD_MS = 1650;
const WELCOME_FADE_MS = 380;

/**
 * Opening welcome experience shown once per browser session (controlled cleanly
 * via pre-paint `<head>` script using a session cookie + sessionStorage fallback).
 *
 * Guarantees:
 * - Zero hydration mismatch (SSR and initial client tree render identical markup).
 * - Zero flash of homepage before opening on first visit.
 * - Immediately bypassed under `prefers-reduced-motion: reduce` or if JS fails.
 * - Never replays on Beranda click, route navigation, refresh, or new tab in same session.
 */
export function OpeningWelcomeOverlay() {
  const [dismissed, setDismissed] = useState(false);

  const closeOverlay = useCallback(() => {
    const root = document.documentElement;
    if (!root.dataset.liWelcome) {
      setDismissed(true);
      return;
    }
    root.dataset.liWelcome = "exiting";
    window.setTimeout(() => {
      delete document.documentElement.dataset.liWelcome;
      setDismissed(true);
    }, WELCOME_FADE_MS);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.liWelcome !== "active") {
      return undefined;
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
      document.removeEventListener("keydown", handleKeyDown);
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
      {/* Subtle Tapis & Gold Ambient Glow */}
      <div aria-hidden="true" className="li-welcome-bg-pattern" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center px-6 text-center">
        {/* Character Stage: Lampung Siger Woman Waving */}
        <div className="li-welcome-character w-56 sm:w-72">
          <LampungWelcomeCharacter className="h-auto w-full drop-shadow-[0_14px_28px_rgba(16,43,78,0.14)]" />
        </div>

        {/* Official Lampung Insight Logo */}
        <div className="li-welcome-logo mt-2 flex items-center gap-2.5 rounded-full border border-li-border bg-li-surface/90 px-4 py-1.5 shadow-li-1">
          <Image
            src="/images/lampung-insight-logo.png"
            alt="Logo Lampung Insight"
            width={28}
            height={28}
            priority
            className="size-7 object-contain"
          />
          <span className="font-heading text-sm font-bold tracking-tight text-li-navy">
            Lampung Insight
          </span>
        </div>

        {/* Staggered Welcome Copy */}
        <h2 className="li-welcome-title mt-4 font-heading text-2xl font-extrabold tracking-tight text-li-navy sm:text-[1.75rem]">
          Selamat Datang di Lampung Insight
        </h2>
        <p className="li-welcome-subtitle mt-1.5 text-xs font-medium tracking-wide text-li-secondary sm:text-sm">
          Data Resmi BPS · Analisis Kesenjangan · 15 Kabupaten/Kota
        </p>

        {/* Accessible Skip Control */}
        <button
          type="button"
          onClick={closeOverlay}
          className="li-welcome-skip mt-5 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-li-border bg-li-surface/90 px-4 text-xs font-semibold text-li-navy shadow-li-1 transition-colors hover:border-li-navy hover:bg-li-surface"
        >
          <span>Masuk ke Beranda</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
