"use client";

import { useEffect, useState, type ReactNode } from "react";

interface RootTemplateProps {
  readonly children: ReactNode;
}

let hasCompletedInitialLoad = false;

/**
 * Subtle, non-blocking Next.js App Router page-to-page transition wrapper.
 * - Initial SSR load renders immediately (0 ms LCP / TBT overhead).
 * - Subsequent client-side route transitions animate smoothly with fade + subtle upward rise.
 * - Preserves browser back/forward history and scroll restoration.
 * - Automatically disabled under `prefers-reduced-motion: reduce`.
 */
export default function RootTemplate({ children }: RootTemplateProps) {
  const [animateTransition] = useState(() => hasCompletedInitialLoad);

  useEffect(() => {
    hasCompletedInitialLoad = true;
  }, []);

  return (
    <div
      data-page-transition={animateTransition ? "active" : "initial"}
      className={animateTransition ? "li-page-transition" : undefined}
    >
      {children}
    </div>
  );
}
