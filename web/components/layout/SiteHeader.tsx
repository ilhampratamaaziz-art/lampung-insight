"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { SITE_IDENTITY, SITE_NAVIGATION } from "@/config/site.config";
import type { NavItem } from "@/types/ui.types";
import { Container } from "@/components/layout/Container";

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
  const drawerId = useId();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  const drawerMounted = mobileOpen || isClosing;
  const drawerVisible = mobileOpen && entered;

  const openDrawer = () => {
    setIsClosing(false);
    setMobileOpen(true);
  };

  const closeDrawer = () => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMobileOpen(false);
    setEntered(false);
    setIsClosing(!reduced);
  };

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
    if (!isClosing) return undefined;
    const timer = window.setTimeout(() => setIsClosing(false), 200);
    return () => window.clearTimeout(timer);
  }, [isClosing]);

  useEffect(() => {
    if (mobileOpen && drawerMounted) {
      wasOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 20);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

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
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          setMobileOpen(false);
          setEntered(false);
          setIsClosing(!reduced);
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
        document.body.style.overflow = prevOverflow;
        document.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (!mobileOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
    return undefined;
  }, [mobileOpen, drawerMounted]);

  const isOnMapPage = currentPath === "/peta-interaktif";

  return (
    <>
      <header
        className={cn(
          "z-40 border-b border-li-divider bg-li-surface/96 backdrop-blur-md",
          sticky && "sticky top-0"
        )}
      >
        <Container className="flex h-18 items-center justify-between gap-4">
          {/* Left: Lampung Insight Brand Emblem */}
          <div className="shrink-0">
            <Link
              href="/"
              prefetch={false}
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl py-1"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.03]"
              >
                <Image
                  src="/images/lampung-insight-logo.png"
                  alt=""
                  width={40}
                  height={40}
                  priority
                  className="size-10 object-contain"
                />
              </span>
              <span className="flex flex-col justify-center">
                <span className="font-heading text-[1.05rem] leading-tight font-extrabold tracking-tight text-li-navy transition-colors duration-150 group-hover:text-li-blue-text">
                  {SITE_IDENTITY.name}
                </span>
                <span className="hidden text-[11px] leading-tight font-medium text-li-secondary xl:block">
                  Regional Development Dashboard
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
            <ul className="flex items-center gap-0.5 xl:gap-1">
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
                        className="inline-flex min-h-11 cursor-not-allowed items-center rounded-lg px-2.5 text-sm font-medium text-li-muted opacity-75 xl:px-3"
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
                        "relative inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-[13.5px] transition-colors duration-150 xl:px-3.5 xl:text-sm",
                        isActive
                          ? "font-semibold text-li-navy after:absolute after:right-2.5 after:bottom-0 after:left-2.5 after:h-0.5 after:rounded-full after:bg-li-blue"
                          : "font-medium text-li-secondary hover:bg-li-surface-muted hover:text-li-navy"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Working Editorial Action CTA (Desktop) + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={isOnMapPage ? "/metodologi/#unduhan-publik" : "/peta-interaktif/"}
              prefetch={false}
              className="li-pressable hidden min-h-11 items-center gap-1.5 rounded-xl bg-li-navy px-4 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover xl:inline-flex"
            >
              <span>{isOnMapPage ? "Unduh Data" : "Peta 2025"}</span>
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
              className="li-pressable inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-li-border bg-li-surface px-3 text-sm font-semibold text-li-navy hover:border-li-border-strong hover:bg-li-surface-muted lg:hidden"
            >
              <span
                aria-hidden="true"
                className="relative flex h-3.5 w-4 flex-col justify-between"
              >
                <span
                  className={cn(
                    "block h-[1.75px] w-full origin-center rounded-full bg-current transition-transform duration-200 ease-out",
                    mobileOpen && "translate-y-6px rotate-45"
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
                    mobileOpen && "-translate-y-6px -rotate-45"
                  )}
                />
              </span>
              <span>{mobileOpen ? "Tutup" : "Menu"}</span>
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerMounted && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi Lampung Insight"
          id={drawerId}
        >
          <div
            className={cn(
              "fixed inset-0 bg-li-navy/40 backdrop-blur-[3px] transition-opacity duration-200 ease-out",
              drawerVisible ? "opacity-100" : "opacity-0"
            )}
            aria-hidden="true"
            onClick={closeDrawer}
          />
          <div
            ref={drawerPanelRef}
            className={cn(
              "fixed inset-x-3 top-[calc(var(--li-header-height)+0.5rem)] mx-auto flex max-h-[calc(100dvh-var(--li-header-height)-1.5rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-li-border bg-li-surface/94 shadow-li-3 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out",
              drawerVisible
                ? "translate-y-0 opacity-100"
                : "-translate-y-3 opacity-0"
            )}
          >
            <div className="flex h-18 items-center justify-between border-b border-li-divider px-5">
              <div>
                <p className="font-heading text-base font-bold text-li-navy">
                  {SITE_IDENTITY.name}
                </p>
                <p className="text-[11px] font-medium text-li-secondary">
                  Navigasi Utama
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={closeDrawer}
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

            <nav aria-label="Navigasi seluler" className="flex-1 overflow-y-auto p-4">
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
                        onClick={closeDrawer}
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

            <div className="border-t border-li-divider bg-li-canvas px-5 py-4 text-xs text-li-secondary">
              <p className="font-semibold text-li-navy">
                Data BPS Provinsi Lampung (2021–2025)
              </p>
              <p className="mt-0.5">
                Platform visualisasi data independen · 15 Kab/Kota.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
