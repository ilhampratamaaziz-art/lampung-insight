"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";

type RevealState = "idle" | "hidden" | "visible";

export type MotionVariant = "text" | "media" | "card" | "chart" | "map" | "fade";

const DEFAULT_DURATION_BY_VARIANT: Record<MotionVariant, number> = {
  text: 720,
  media: 820,
  card: 720,
  chart: 700,
  map: 580,
  fade: 720,
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isBelowInitialViewport(el: HTMLElement): boolean {
  if (typeof window === "undefined") return false;
  const rect = el.getBoundingClientRect();
  return rect.top > window.innerHeight * 0.94;
}

/**
 * Shared progressive IntersectionObserver hook inspired by Go Green's
 * native scroll-reveal pattern (`rootMargin: 0px 0px -8% 0px`, `threshold: 0`)
 * paired with a passive scroll/resize fallback so fast scrollbar drags or
 * hash anchor jumps can never leave an element stuck hidden.
 */
function useScrollReveal(
  threshold: number,
  rootMargin: string
): [RefObject<HTMLElement | null>, RevealState] {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<RevealState>("idle");

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (
      prefersReducedMotion() ||
      typeof IntersectionObserver === "undefined" ||
      !isBelowInitialViewport(node)
    ) {
      return undefined;
    }

    let revealed = false;
    let armed = false;
    let rafArmId: number | null = null;
    let rafScrollId: number | null = null;
    let failsafeTimerId: number | null = null;
    let observer: IntersectionObserver | null = null;

    const cleanupListeners = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("li:welcome-exit", onWelcomeReady);
      window.removeEventListener("li:welcome-complete", onWelcomeReady);
      if (failsafeTimerId !== null) {
        window.clearTimeout(failsafeTimerId);
        failsafeTimerId = null;
      }
    };

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setState("visible");
      cleanupListeners();
    };

    const checkPosition = () => {
      if (revealed) return;
      const rect = node.getBoundingClientRect();
      // Reveal once element enters the lower 94% of viewport OR has already been scrolled past above
      if (rect.top <= window.innerHeight * 0.94) {
        reveal();
      }
    };

    const onScroll = () => {
      if (revealed || rafScrollId !== null) return;
      rafScrollId = window.requestAnimationFrame(() => {
        rafScrollId = null;
        checkPosition();
      });
    };

    const armReveal = () => {
      if (armed || revealed) return;
      armed = true;

      rafArmId = window.requestAnimationFrame(() => {
        if (!revealed) {
          if (node.getBoundingClientRect().top <= window.innerHeight * 0.94) {
            reveal();
            return;
          }
          setState("hidden");
        }
      });

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight * 0.94
            ) {
              reveal();
              break;
            }
          }
        },
        { threshold, rootMargin }
      );

      observer.observe(node);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    };

    const onWelcomeReady = () => {
      window.removeEventListener("li:welcome-exit", onWelcomeReady);
      window.removeEventListener("li:welcome-complete", onWelcomeReady);
      if (failsafeTimerId !== null) {
        window.clearTimeout(failsafeTimerId);
        failsafeTimerId = null;
      }
      armReveal();
    };

    // Coordinate cleanly with OpeningWelcomeOverlay: defer arming while overlay covers screen
    if (document.documentElement.dataset.liWelcome === "active") {
      window.addEventListener("li:welcome-exit", onWelcomeReady);
      window.addEventListener("li:welcome-complete", onWelcomeReady);
      failsafeTimerId = window.setTimeout(onWelcomeReady, 4600);
    } else {
      armReveal();
    }

    return () => {
      if (rafArmId !== null) window.cancelAnimationFrame(rafArmId);
      if (rafScrollId !== null) window.cancelAnimationFrame(rafScrollId);
      cleanupListeners();
    };
  }, [threshold, rootMargin]);

  return [ref, state];
}

export interface ScrollRevealProps {
  readonly children: ReactNode;
  readonly as?: ElementType;
  readonly variant?: MotionVariant;
  readonly delayMs?: number;
  readonly durationMs?: number;
  readonly className?: string;
}

/**
 * Progressive, one-shot scroll-triggered reveal wrapper with distinct motion variants
 * by content type (text, media, card, chart, map, fade).
 * - Renders visible during SSR (0 LCP penalty, 0 CLS).
 * - Only arms reveal state for elements positioned below the initial viewport on mount.
 * - Triggers once (including after fast scrollbar drags or anchor jumps) and unobserves immediately.
 * - Fully respects `prefers-reduced-motion: reduce`.
 */
export function ScrollReveal({
  children,
  as: Component = "div",
  variant = "text",
  delayMs = 0,
  durationMs,
  className,
}: ScrollRevealProps) {
  const [ref, state] = useScrollReveal(0, "0px 0px -8% 0px");
  const resolvedDuration = durationMs ?? DEFAULT_DURATION_BY_VARIANT[variant];

  const style: CSSProperties | undefined =
    state === "idle"
      ? undefined
      : ({
          "--reveal-delay": `${delayMs}ms`,
          "--reveal-duration": `${resolvedDuration}ms`,
        } as CSSProperties);

  return (
    <Component
      ref={ref}
      data-reveal-state={state === "idle" ? undefined : state}
      data-reveal-variant={variant}
      style={style}
      className={className}
    >
      {children}
    </Component>
  );
}

export interface StaggerGroupProps {
  readonly children: ReactNode;
  readonly as?: ElementType;
  readonly variant?: MotionVariant;
  readonly className?: string;
}

/**
 * Coordinates a staggered entrance sequence across child `StaggerItem` nodes
 * using a single IntersectionObserver per section/group.
 */
export function StaggerGroup({
  children,
  as: Component = "div",
  variant = "card",
  className,
}: StaggerGroupProps) {
  const [ref, state] = useScrollReveal(0, "0px 0px -8% 0px");

  return (
    <Component
      ref={ref}
      data-stagger-group={state === "idle" ? undefined : state}
      data-reveal-variant={variant}
      className={className}
    >
      {children}
    </Component>
  );
}

export interface StaggerItemProps {
  readonly children: ReactNode;
  readonly index?: number;
  readonly stepMs?: number;
  readonly durationMs?: number;
  readonly className?: string;
}

export function StaggerItem({
  children,
  index = 0,
  stepMs = 100,
  durationMs = 700,
  className,
}: StaggerItemProps) {
  const cappedDelay = Math.min(index, 7) * stepMs;
  const style = {
    "--reveal-delay": `${cappedDelay}ms`,
    "--reveal-duration": `${durationMs}ms`,
  } as CSSProperties;

  return (
    <div data-stagger-item="" style={style} className={cn("h-full", className)}>
      {children}
    </div>
  );
}
