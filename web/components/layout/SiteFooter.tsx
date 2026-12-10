import Image from "next/image";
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
    <footer className="mt-auto bg-li-navy text-li-inverse">
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-[linear-gradient(90deg,#1976D2_0%,#0B2D5B_64%,#D69A37_64%,#F8C846_100%)]"
      />
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: SigerScope Brand Identity & Independence Statement */}
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white/95 px-2 py-1.5 shadow-li-1 ring-1 ring-white/20"
              >
                <Image
                  src="/images/sigerscope-logo.png"
                  alt=""
                  width={44}
                  height={33}
                  loading="eager"
                  className="h-6.5 w-8.75 object-contain"
                />
              </span>
              <div className="flex flex-col">
                <p className="font-heading text-xl leading-tight font-extrabold tracking-tight text-white">
                  {SITE_IDENTITY.name}
                </p>
                <p className="mt-0.5 text-xs font-medium text-li-inverse-muted">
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
                      className="inline-flex min-h-11 items-center text-li-inverse-muted underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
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
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/metodologi/#unduhan-publik"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 items-center rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/15"
              >
                Akses Unduhan Data
              </Link>
              <Link
                href="/metodologi/#sumber-data"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 items-center rounded-xl border border-white/20 bg-white/6 px-4 text-xs font-semibold text-white/95 transition-colors hover:border-white/35 hover:bg-white/12 hover:text-white"
              >
                Sitasi BPS
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Privacy Bar (keeps safe clearance from fixed bottom-right AI launcher & BackToTopButton) */}
        <div className="mt-10 flex flex-col gap-2 border-t border-white/12 pt-6 pb-22 text-xs text-li-inverse-muted md:flex-row md:items-center md:justify-between md:pb-0 md:pr-48 lg:pr-52">
          <p>{SITE_IDENTITY.copyrightNotice}</p>
          <p>{SITE_IDENTITY.privacyNotice}</p>
        </div>
      </Container>
    </footer>
  );
}
