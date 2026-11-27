import Link from "next/link";
import {
  OFFICIAL_BPS_SOURCES,
  SITE_IDENTITY,
  SITE_NAVIGATION,
} from "@/config/site.config";
import type { NavItem } from "@/types/ui.types";
import { Container } from "@/components/layout/Container";

export interface SiteFooterProps {
  readonly items?: readonly NavItem[];
}

export function SiteFooter({ items = SITE_NAVIGATION }: SiteFooterProps) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-li-navy text-li-inverse">
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Lampung Insight Brand Identity & Independence Statement */}
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3.5 9.5L7.5 6.5L12 3.5L16.5 6.5L20.5 9.5L18.8 11H5.2L3.5 9.5Z"
                    fill="#F3CA7A"
                  />
                  <rect x="4.5" y="14.5" width="3.6" height="5.5" rx="0.9" fill="#76A9CE" />
                  <rect x="10.2" y="12.5" width="3.6" height="7.5" rx="0.9" fill="#FFFFFF" />
                  <rect x="15.9" y="13.5" width="3.6" height="6.5" rx="0.9" fill="#5CC4A3" />
                </svg>
              </span>
              <div>
                <p className="font-heading text-lg leading-tight font-bold text-white">
                  {SITE_IDENTITY.name}
                </p>
                <p className="text-[11px] font-medium text-li-inverse-muted">
                  {SITE_IDENTITY.subtitle}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-prose text-sm leading-relaxed text-li-inverse-muted">
              {SITE_IDENTITY.mandatoryFooterDescription}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-li-inverse-muted/90">
              {SITE_IDENTITY.nonAffiliationNotice}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-sm font-bold text-white">
              Navigasi
            </h2>
            <ul className="mt-3.5 flex flex-col gap-0.5 text-sm">
              {items.map((item) => (
                <li key={item.id}>
                  {item.status === "ready" ? (
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center text-li-inverse-muted transition-colors duration-150 hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      data-target-href={item.href}
                      className="inline-flex min-h-11 items-center gap-2 text-li-inverse-muted/70"
                    >
                      <span>{item.label}</span>
                      <span className="text-[11px]">(Segera)</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Data Sources */}
          <div className="lg:col-span-3">
            <h2 className="font-heading text-sm font-bold text-white">
              Sumber Data Resmi
            </h2>
            <ul className="mt-3.5 flex flex-col gap-0.5 text-sm">
              <li>
                <a
                  href={OFFICIAL_BPS_SOURCES.bpsLampung.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-li-inverse-muted underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
                >
                  <span>{OFFICIAL_BPS_SOURCES.bpsLampung.label}</span>
                  <span aria-hidden="true" className="text-xs">
                    ↗
                  </span>
                  <span className="sr-only"> (buka di tab baru)</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_BPS_SOURCES.bpsWilkerstat.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-li-inverse-muted underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
                >
                  <span>{OFFICIAL_BPS_SOURCES.bpsWilkerstat.label}</span>
                  <span aria-hidden="true" className="text-xs">
                    ↗
                  </span>
                  <span className="sr-only"> (buka di tab baru)</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_BPS_SOURCES.bpsTerms.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-li-inverse-muted underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
                >
                  <span>{OFFICIAL_BPS_SOURCES.bpsTerms.label}</span>
                  <span aria-hidden="true" className="text-xs">
                    ↗
                  </span>
                  <span className="sr-only"> (buka di tab baru)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Platform Scope & Open Data Access */}
          <div className="lg:col-span-3">
            <h2 className="font-heading text-sm font-bold text-white">
              Informasi Platform
            </h2>
            <p className="mt-3.5 text-xs leading-relaxed text-li-inverse-muted">
              {SITE_IDENTITY.platformScopeNotice}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/metodologi/#unduhan-publik"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 items-center rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:border-white/35 hover:bg-white/15"
              >
                Akses Unduhan Data
              </Link>
              <Link
                href="/metodologi/#sumber-data"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 text-xs font-semibold text-li-inverse-muted hover:border-white/30 hover:text-white"
              >
                Sitasi BPS
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Privacy Bar */}
        <div className="mt-10 flex flex-col gap-2 border-t border-white/12 pt-6 text-xs text-li-inverse-muted md:flex-row md:items-center md:justify-between">
          <p>{SITE_IDENTITY.copyrightNotice}</p>
          <p>{SITE_IDENTITY.privacyNotice}</p>
        </div>
      </Container>
    </footer>
  );
}
