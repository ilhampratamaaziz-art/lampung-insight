"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { SITE_IDENTITY, SITE_NAVIGATION } from "@/config/site.config";
import type { NavItem } from "@/types/ui.types";

export interface SiteHeaderProps {
  readonly items?: readonly NavItem[];
  readonly activePathOverride?: string;
  readonly sticky?: boolean;
}

function normalizePath(path: string): string {
  if (path === "/") return "/";
  return path.replace(/\/+$/, "");
}

export function SiteHeader({
  items = SITE_NAVIGATION,
  activePathOverride,
  sticky = true,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const currentPath = normalizePath(activePathOverride ?? pathname ?? "/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerId = useId();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const restoreFocusRef = useRef(true);

  const drawerMounted = mobileOpen || isClosing;
  const drawerVisible = mobileOpen && entered;

  const openDrawer = () => {
    restoreFocusRef.current = true;
    setIsClosing(false);
    setMobileOpen(true);
  };

  const closeDrawer = useCallback(
    (options?: { readonly restoreFocus?: boolean }) => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      restoreFocusRef.current = options?.restoreFocus ?? true;
      setMobileOpen(false);
      setEntered(false);
      setIsClosing(!reduced);
    },
    []
  );

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      if (reduced) {
        setEntered(true);
        return;
      }
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!sticky || typeof window === "undefined") return undefined;
    const updateScrollState = () => {
      setScrolled(window.scrollY > 12);
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [sticky]);

  useEffect(() => {
    if (!isClosing) return undefined;
    const timer = window.setTimeout(() => setIsClosing(false), 200);
    return () => window.clearTimeout(timer);
  }, [isClosing]);

  useEffect(() => {
    if (drawerMounted) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (restoreFocusRef.current) {
        menuButtonRef.current?.focus();
      }
    }
    return undefined;
  }, [drawerMounted]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const getFocusable = (): HTMLElement[] => {
      const panel = drawerPanelRef.current;
      if (!panel) return [];
      const nodes = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      return Array.from(nodes).filter(
        (el) => !el.hasAttribute("aria-hidden") && el.tabIndex >= 0
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (!active || !drawerPanelRef.current?.contains(active)) {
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
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, closeDrawer]);

  const isOnMapPage = currentPath === "/peta-interaktif";
  const isHomePage = currentPath === "/";

  const openAiAssistant = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("li:open-ai"));
    }
  };

  return (
    <>
      <header
        className={cn(
          "pointer-events-none z-40 w-full px-3 pt-2.5 pb-1.5 sm:px-5 sm:pt-3.5 lg:px-8",
          sticky ? (isHomePage ? "fixed inset-x-0 top-0" : "sticky top-0") : "relative"
        )}
      >
        <div
          className={cn(
            "li-floating-nav-surface pointer-events-auto mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 rounded-full border pl-3 pr-2 backdrop-blur-md transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out sm:gap-3 sm:pl-4 sm:pr-3 lg:h-15",
            scrolled
              ? "border-li-border-strong/90 bg-white/97 shadow-[0_12px_32px_-6px_rgba(16,43,78,0.14),0_4px_10px_-2px_rgba(16,43,78,0.07)]"
              : "border-li-border/90 bg-white/93 shadow-[0_6px_22px_-6px_rgba(16,43,78,0.09),0_2px_6px_-1px_rgba(16,43,78,0.05)]"
          )}
        >
          {/* Left: Legacy Icon + SigerScope Wordmark */}
          <div className="min-w-0 shrink-0">
            <Link
              href="/"
              prefetch={false}
              className="group inline-flex min-h-11 items-center gap-2 rounded-full py-1 pl-0.5 pr-1.5 sm:gap-2.5"
            >
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]"
              >
                <Image
                  src="/images/sigerscope-logo.png"
                  alt=""
                  width={44}
                  height={33}
                  priority
                  className="h-6.25 w-8.25 object-contain sm:h-7 sm:w-9.25"
                />
              </span>
              <span className="flex flex-col justify-center">
                <span className="font-heading text-[1.05rem] leading-none font-extrabold tracking-tight text-li-navy transition-colors duration-150 group-hover:text-li-blue-text sm:text-[1.1rem]">
                  {SITE_IDENTITY.name}
                </span>
                <span className="mt-1 hidden text-[10.5px] leading-none font-medium tracking-[0.01em] text-li-secondary xl:block">
                  {SITE_IDENTITY.category}
                </span>
                <span className="sr-only"> — Kembali ke Beranda</span>
              </span>
            </Link>
          </div>

          {/* Center: Clean Swiss Editorial Primary Navigation (>= 1024px) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden min-w-0 flex-1 justify-center lg:flex"
          >
            <ul className="flex items-center gap-1 xl:gap-1.5">
              {items.map((item) => {
                const isActive =
                  item.status === "ready" &&
                  normalizePath(item.href) === currentPath;

                if (item.status === "planned") {
                  return (
                    <li key={item.id}>
                      <span
                        aria-disabled="true"
                        title={
                          item.plannedNote ??
                          "Halaman akan diimplementasikan pada gelombang berikutnya"
                        }
                        data-target-href={item.href}
                        className="inline-flex min-h-11 cursor-not-allowed items-center rounded-full px-2.5 text-[13px] font-medium text-li-muted opacity-75 xl:px-3 xl:text-[13.5px]"
                      >
                        {item.label}
                      </span>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13px] transition-[background-color,color,box-shadow] duration-150 xl:px-3 xl:text-[13.5px]",
                        isActive
                          ? "bg-li-soft-blue font-semibold text-li-navy ring-1 ring-inset ring-li-info-border/85 shadow-[0_1px_2px_rgba(16,43,78,0.05)]"
                          : "font-medium text-li-secondary hover:bg-li-surface-muted/90 hover:text-li-navy"
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full bg-li-gold"
                        />
                      )}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Subordinate AI Trigger + Editorial Action CTA (Desktop) + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={openAiAssistant}
              aria-label="Buka SigerScope AI"
              title="Tanya Data BPS (SigerScope AI)"
              className="li-pressable hidden min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-li-border bg-li-canvas/85 px-2.5 text-xs font-semibold text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue lg:inline-flex xl:px-3"
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-li-blue-text"
              >
                <path d="M10 3v2m0 10v2M3 10h2m10 0h2m-2.05-4.95-1.4 1.4m-7.1 7.1-1.4 1.4m0-9.9 1.4 1.4m7.1 7.1 1.4 1.4" />
                <circle cx="10" cy="10" r="3" />
              </svg>
              <span>Tanya AI</span>
            </button>

            <Link
              href={isOnMapPage ? "/metodologi/#unduhan-publik" : "/peta-interaktif/"}
              prefetch={false}
              className="li-pressable hidden min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-li-navy px-3.5 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover xl:inline-flex"
            >
              <span>{isOnMapPage ? "Unduh Data" : "Peta Interaktif"}</span>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 10h10m0 0-4-4m4 4-4 4" />
              </svg>
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls={drawerId}
              aria-label={
                mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
              }
              onClick={() => (mobileOpen ? closeDrawer() : openDrawer())}
              className="li-pressable inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-li-border bg-li-surface px-3.5 text-sm font-semibold text-li-navy hover:border-li-border-strong hover:bg-li-surface-muted lg:hidden"
            >
              <span
                aria-hidden="true"
                className="relative flex h-3.5 w-4 flex-col justify-between"
              >
                <span
                  className={cn(
                    "block h-[1.75px] w-full origin-center rounded-full bg-current transition-transform duration-200 ease-out",
                    mobileOpen && "translate-y-1.5 rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "block h-[1.75px] w-full origin-center rounded-full bg-current transition-[opacity,transform] duration-150 ease-out",
                    mobileOpen ? "scale-x-0 opacity-0" : "opacity-100"
                  )}
                />
                <span
                  className={cn(
                    "block h-[1.75px] w-full origin-center rounded-full bg-current transition-transform duration-200 ease-out",
                    mobileOpen && "-translate-y-1.5 -rotate-45"
                  )}
                />
              </span>
              <span>{mobileOpen ? "Tutup" : "Menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer (strictly layered above floating navbar & AI launcher) */}
      {drawerMounted && (
        <div
          className={cn(
            "fixed inset-0 z-60 lg:hidden",
            !mobileOpen && "pointer-events-none"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi SigerScope"
          id={drawerId}
        >
          <div
            className={cn(
              "fixed inset-0 bg-li-navy/40 backdrop-blur-[3px] transition-opacity duration-200 ease-out",
              drawerVisible ? "opacity-100" : "opacity-0"
            )}
            aria-hidden="true"
            onClick={() => closeDrawer()}
          />
          <div
            ref={drawerPanelRef}
            className={cn(
              "fixed inset-x-3 top-[calc(var(--li-header-height)+0.25rem)] mx-auto flex max-h-[calc(100dvh-var(--li-header-height)-1.25rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-li-border bg-li-surface/96 shadow-li-3 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out",
              drawerVisible
                ? "translate-y-0 opacity-100"
                : "-translate-y-3 opacity-0"
            )}
          >
            <div className="flex h-16 items-center justify-between border-b border-li-divider px-5">
              <div>
                <p className="font-heading text-base font-bold text-li-navy">
                  {SITE_IDENTITY.name}
                </p>
                <p className="text-[11px] font-medium text-li-secondary">
                  {SITE_IDENTITY.category}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={() => closeDrawer()}
                className="li-pressable inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border text-li-navy hover:bg-li-surface-muted"
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="5" y1="5" x2="15" y2="15" />
                  <line x1="15" y1="5" x2="5" y2="15" />
                </svg>
              </button>
            </div>

            <nav aria-label="Navigasi seluler" className="flex-1 overflow-y-auto overscroll-contain p-4">
              <ul className="flex flex-col gap-1">
                {items.map((item, idx) => {
                  const isActive =
                    item.status === "ready" &&
                    normalizePath(item.href) === currentPath;
                  const itemAnimClass = cn(
                    "transition-[opacity,transform] duration-200 ease-out",
                    drawerVisible
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1.5 opacity-0"
                  );
                  const itemAnimStyle = {
                    transitionDelay: drawerVisible ? `${idx * 30}ms` : "0ms",
                  };

                  if (item.status === "planned") {
                    return (
                      <li
                        key={item.id}
                        style={itemAnimStyle}
                        className={itemAnimClass}
                      >
                        <div
                          aria-disabled="true"
                          data-target-href={item.href}
                          className="flex min-h-12 items-center justify-between rounded-xl px-3.5 text-sm text-li-muted"
                        >
                          <span>{item.label}</span>
                          <span className="rounded-full bg-li-surface-muted px-2 py-0.5 text-[11px] font-medium text-li-secondary">
                            Segera
                          </span>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={item.id}
                      style={itemAnimStyle}
                      className={itemAnimClass}
                    >
                      <Link
                        href={item.href}
                        prefetch={false}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => closeDrawer({ restoreFocus: false })}
                        className={cn(
                          "flex min-h-12 items-center justify-between rounded-xl px-3.5 text-sm transition-colors",
                          isActive
                            ? "bg-li-soft-blue font-semibold text-li-navy"
                            : "font-medium text-li-text hover:bg-li-canvas"
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-li-blue"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-wrap gap-2 border-t border-li-divider px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  closeDrawer({ restoreFocus: false });
                  openAiAssistant();
                }}
                aria-label="Buka SigerScope AI"
                className="li-pressable inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-li-border bg-li-canvas px-3.5 text-xs font-semibold text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
              >
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-li-blue-text"
                >
                  <path d="M10 3v2m0 10v2M3 10h2m10 0h2m-2.05-4.95-1.4 1.4m-7.1 7.1-1.4 1.4m0-9.9 1.4 1.4m7.1 7.1 1.4 1.4" />
                  <circle cx="10" cy="10" r="3" />
                </svg>
                <span>Tanya AI</span>
              </button>

              <Link
                href={isOnMapPage ? "/metodologi/#unduhan-publik" : "/peta-interaktif/"}
                prefetch={false}
                onClick={() => closeDrawer({ restoreFocus: false })}
                className="li-pressable inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-li-navy px-3.5 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
              >
                <span>{isOnMapPage ? "Unduh Data" : "Peta Interaktif"}</span>
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 10h10m0 0-4-4m4 4-4 4" />
                </svg>
              </Link>
            </div>

            <div className="border-t border-li-divider bg-li-canvas px-5 py-3.5 text-xs text-li-secondary">
              <p className="font-semibold text-li-navy">
                Data BPS Provinsi Lampung (2021–2025)
              </p>
              <p className="mt-0.5">
                {SITE_IDENTITY.category} independen · 15 Kab/Kota.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
