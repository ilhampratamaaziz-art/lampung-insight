import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { PageHeader } from "@/components/layout";
import { YearLabel } from "@/components/pages/YearLabel";
import { cn } from "@/lib/cn";
import type { BreadcrumbItem, IndicatorAccent } from "@/types/ui.types";

export type MobileHeroBlend = "right-subject" | "top-aperture";

export interface PageIntroHeroPhoto {
  readonly src: string;
  readonly alt: string;
  readonly objectPosition?: string;
  readonly tabletObjectPosition?: string;
  readonly mobileObjectPosition?: string;
  readonly mobileBlend?: MobileHeroBlend;
}

export interface PageIntroHeroArtwork {
  readonly src: string;
  readonly alt: string;
  /** "backdrop" for compact wide right-bleed hero (Peta Interaktif); "split" for 50/50 editorial showcase (Analisis Data, Metodologi). */
  readonly layout?: "backdrop" | "split";
  readonly objectPosition?: string;
  readonly tabletObjectPosition?: string;
  readonly mobileObjectPosition?: string;
  readonly mobileBlend?: MobileHeroBlend;
}

export interface PageIntroCtaLink {
  readonly href: string;
  readonly label: string;
}

export interface PageIntroProps {
  readonly title: string;
  readonly description: string;
  readonly contextLabel?: string;
  readonly accent?: IndicatorAccent;
  readonly breadcrumb?: readonly BreadcrumbItem[];
  readonly showYearBadge?: boolean;
  readonly compact?: boolean;
  readonly wide?: boolean;
  readonly actions?: ReactNode;
  /** Full-bleed right-side editorial photograph (e.g., Kemiskinan, Pendidikan, Kesehatan). */
  readonly heroPhoto?: PageIntroHeroPhoto;
  /** Large bespoke soft-3D hero artwork asset (Peta Interaktif, Analisis Data, Metodologi). */
  readonly heroArtwork?: PageIntroHeroArtwork;
  /** Optional custom inline illustration node. */
  readonly heroIllustration?: ReactNode;
  /** Optional primary editorial CTA jump link aligned with the reference hero balance. */
  readonly ctaLink?: PageIntroCtaLink;
}

const ACCENT_DOT_CLASSES: Record<IndicatorAccent, string> = {
  navy: "bg-li-navy",
  poverty: "bg-li-blue",
  education: "bg-li-green",
  health: "bg-li-amber",
};

const CONTEXT_PILL_CLASSES: Record<IndicatorAccent, string> = {
  navy: "border-li-info-border bg-li-soft-blue text-li-navy",
  poverty: "border-li-info-border bg-li-soft-blue text-li-blue-text",
  education: "border-li-success-border bg-li-green-soft text-li-green-text",
  health: "border-li-warning-border bg-li-amber-soft text-li-amber-text",
};

interface HeroEditorialContentProps {
  readonly title: string;
  readonly description: string;
  readonly contextLabel?: string;
  readonly accent: IndicatorAccent;
  readonly breadcrumb?: readonly BreadcrumbItem[];
  readonly showYearBadge: boolean;
  readonly actions?: ReactNode;
  readonly ctaLink?: PageIntroCtaLink;
  readonly compact?: boolean;
  readonly splitDesktop?: boolean;
  readonly tabletTwoCol?: boolean;
  readonly mobileBlend?: MobileHeroBlend;
}

/**
 * Shared mobile-only integrated hero background image layer with local gradient
 * control so focal subjects remain bright and uncovered while copy stays legible.
 */
function HeroMobileBackdropLayer({
  src,
  objectPosition,
  blend = "right-subject",
  compact = false,
}: {
  readonly src: string;
  readonly objectPosition?: string;
  readonly blend?: MobileHeroBlend;
  readonly compact?: boolean;
}) {
  if (blend === "top-aperture") {
    return (
      <div
        aria-hidden="true"
        className="li-hero-backdrop pointer-events-none absolute inset-x-0 top-0 h-76 sm:h-80 md:hidden"
      >
        <Image
          src={src}
          alt=""
          width={1376}
          height={768}
          priority
          className={cn("h-full w-full object-cover", objectPosition ?? "object-center")}
        />
        <div className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-[#F7FAFF]/82 via-[#F7FAFF]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-42 bg-linear-to-t from-[#F7FAFF] from-32% via-[#F7FAFF]/94 via-68% to-transparent" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "li-hero-backdrop pointer-events-none absolute inset-x-0 top-0 md:hidden",
        compact ? "h-58 sm:h-62" : "h-72 sm:h-76"
      )}
    >
      <Image
        src={src}
        alt=""
        width={1376}
        height={768}
        priority
        className={cn("h-full w-full object-cover", objectPosition ?? "object-right")}
      />
      <div className="absolute inset-0 bg-[linear-gradient(104deg,#F7FAFF_0%,rgba(247,250,255,0.95)_37%,rgba(247,250,255,0.62)_52%,rgba(247,250,255,0)_65%)]" />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-[#F7FAFF] from-24% via-[#F7FAFF]/92 via-62% to-transparent",
          compact ? "h-26" : "h-34"
        )}
      />
    </div>
  );
}

/**
 * Shared editorial text, pill, heading, description, and CTA stack across
 * all inner hero variants so vertical rhythm and typography remain consistent.
 */
function HeroEditorialContent({
  title,
  description,
  contextLabel,
  accent,
  breadcrumb,
  showYearBadge,
  actions,
  ctaLink,
  compact = false,
  splitDesktop = false,
  tabletTwoCol = false,
  mobileBlend,
}: HeroEditorialContentProps) {
  const isRightSubject = mobileBlend === "right-subject";
  const isTopAperture = mobileBlend === "top-aperture";

  return (
    <div
      className={cn(
        "lg:col-span-6 lg:max-w-none",
        splitDesktop || tabletTwoCol
          ? "md:col-span-6 md:max-w-none"
          : "md:max-w-[49%]"
      )}
    >
      <div
        className={cn(
          isRightSubject && !compact && "min-h-34 md:min-h-0",
          isRightSubject && compact && "min-h-26 md:min-h-0"
        )}
      >
        <div
          className={cn(
            isRightSubject && "max-w-[74%] md:max-w-none",
            isTopAperture && "mb-28 sm:mb-30 md:mb-0"
          )}
        >
          {breadcrumb && breadcrumb.length > 0 && (
            <Breadcrumb
              items={breadcrumb}
              className={cn(
                "li-hero-eyebrow",
                compact ? "mb-2" : "mb-2 md:mb-3",
                isTopAperture &&
                  "inline-flex rounded-full bg-[#F7FAFF]/90 px-2.5 py-0.5 shadow-li-0 md:flex md:rounded-none md:bg-transparent md:p-0 md:shadow-none"
              )}
            />
          )}
          {contextLabel && (
            <p
              className={cn(
                "li-hero-eyebrow inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] leading-snug font-semibold tracking-[-0.01em] shadow-li-0 sm:gap-2 sm:px-3 sm:py-1 sm:text-xs sm:tracking-normal",
                compact ? "mb-2" : "mb-2.5 md:mb-3",
                CONTEXT_PILL_CLASSES[accent],
                isTopAperture && "bg-[#F7FAFF]/94 md:bg-inherit"
              )}
            >
              <span
                aria-hidden="true"
                className={cn("size-1.5 shrink-0 rounded-full", ACCENT_DOT_CLASSES[accent])}
              />
              <span>{contextLabel}</span>
            </p>
          )}
        </div>

        <h1
          className={cn(
            "li-hero-heading text-balance",
            isRightSubject && "max-w-[56%] md:max-w-none",
            compact
              ? "font-heading text-2xl leading-tight font-bold tracking-tight text-li-navy sm:text-[2rem] lg:text-[2.25rem]"
              : cn(
                  "li-h1 sm:text-[2.5rem] sm:leading-[1.12]",
                  splitDesktop && "lg:text-[2.75rem]"
                )
          )}
        >
          {title}
        </h1>
      </div>

      <p
        className={cn(
          "li-hero-desc max-w-xl text-li-text",
          compact
            ? "mt-2 text-xs leading-relaxed sm:text-sm"
            : cn(
                "mt-2.5 text-[0.9375rem] leading-[1.55] md:mt-3.5 md:text-[1.0625rem] md:leading-[1.65]",
                splitDesktop && "lg:text-li-secondary"
              )
        )}
      >
        {description}
      </p>

      {(ctaLink || showYearBadge || actions) && (
        <div
          className={cn(
            "li-hero-actions flex flex-wrap items-center gap-2.5",
            compact
              ? "mt-3.5"
              : cn("mt-4 md:gap-3", splitDesktop ? "md:mt-6" : "md:mt-5")
          )}
        >
          {ctaLink && (
            <a
              href={ctaLink.href}
              className="li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-li-navy px-5 text-sm font-semibold text-li-inverse shadow-li-2 hover:bg-li-navy-hover"
            >
              <span>{ctaLink.label}</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
          {showYearBadge && <YearLabel />}
          {actions}
        </div>
      )}
    </div>
  );
}

export function PageIntro({
  title,
  description,
  contextLabel,
  accent = "navy",
  breadcrumb,
  showYearBadge = true,
  compact = false,
  wide = false,
  actions,
  heroPhoto,
  heroArtwork,
  heroIllustration,
  ctaLink,
}: PageIntroProps) {
  const containerWidth = wide ? "max-w-360" : "max-w-7xl";
  const hasPhoto = Boolean(heroPhoto);
  const hasArtwork = Boolean(heroArtwork);
  const hasIllustration = Boolean(heroIllustration);

  // 1. Photographic Editorial Split-Hero (Kemiskinan, Pendidikan, Kesehatan)
  if (hasPhoto && heroPhoto) {
    const mobileBlend = heroPhoto.mobileBlend ?? "right-subject";
    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        {/* Mobile (< md): Integrated Unified Hero Backdrop */}
        <HeroMobileBackdropLayer
          src={heroPhoto.src}
          objectPosition={heroPhoto.mobileObjectPosition ?? heroPhoto.objectPosition}
          blend={mobileBlend}
        />

        {/* Desktop (>= lg) Right-Half Clear Sector Visual with narrow left border feather */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] lg:block xl:w-[58%]"
        >
          <Image
            src={heroPhoto.src}
            alt=""
            width={1376}
            height={768}
            priority
            className={cn(
              "h-full w-full object-cover",
              heroPhoto.objectPosition ?? "object-center"
            )}
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#F7FAFF] from-1% via-[#F7FAFF]/55 via-9% to-transparent to-18%" />
        </div>

        <span className="sr-only">{heroPhoto.alt}</span>

        <div
          className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-5 md:px-6 md:py-10 lg:px-8 lg:py-12`}
        >
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 lg:gap-8">
            <HeroEditorialContent
              title={title}
              description={description}
              contextLabel={contextLabel}
              accent={accent}
              breadcrumb={breadcrumb}
              showYearBadge={showYearBadge}
              actions={actions}
              ctaLink={ctaLink}
              tabletTwoCol
              mobileBlend={mobileBlend}
            />

            {/* Tablet (md .. lg): Crisp unobstructed framed 16:9 sector visual */}
            <div className="li-hero-media hidden md:col-span-6 md:block lg:hidden">
              <div className="overflow-hidden rounded-2xl border border-li-info-border bg-white p-1.5 shadow-li-2">
                <Image
                  src={heroPhoto.src}
                  alt={heroPhoto.alt}
                  width={1376}
                  height={768}
                  priority
                  className="aspect-video w-full rounded-xl object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Crisp Editorial Artwork Hero (Peta Interaktif, Analisis Data, Metodologi)
  if (hasArtwork && heroArtwork) {
    // 2A. Compact Right-Bleed Geographical Hero (Peta Interaktif — keeps live Leaflet map above the fold)
    if (heroArtwork.layout === "backdrop" || compact) {
      const mobileBlend = heroArtwork.mobileBlend ?? "right-subject";
      return (
        <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
          {/* Mobile (< md): Integrated Coastal Panorama Backdrop */}
          <HeroMobileBackdropLayer
            src={heroArtwork.src}
            objectPosition={heroArtwork.mobileObjectPosition ?? heroArtwork.objectPosition}
            blend={mobileBlend}
            compact
          />

          {/* Tablet & Desktop Clear Right-Side Geographical Coastal Panorama */}
          <div
            aria-hidden="true"
            className="li-hero-backdrop pointer-events-none absolute inset-y-0 right-0 hidden md:block md:w-[50%] lg:w-[54%] xl:w-[56%]"
          >
            <Image
              src={heroArtwork.src}
              alt=""
              width={1376}
              height={768}
              priority
              className={cn(
                "h-full w-full object-cover",
                heroArtwork.objectPosition ?? "object-right"
              )}
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#F7FAFF] from-2% via-[#F7FAFF]/72 via-12% to-transparent to-24%" />
          </div>

          <span className="sr-only">{heroArtwork.alt}</span>

          <div
            className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-6`}
          >
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
              <HeroEditorialContent
                title={title}
                description={description}
                contextLabel={contextLabel}
                accent={accent}
                breadcrumb={breadcrumb}
                showYearBadge={showYearBadge}
                actions={actions}
                ctaLink={ctaLink}
                compact
                mobileBlend={mobileBlend}
              />
            </div>
          </div>
        </section>
      );
    }

    // 2B. Unified Mobile Backdrop + 50/50 Framed Split Editorial Showcase (Analisis Data & Metodologi)
    const mobileBlend = heroArtwork.mobileBlend ?? "top-aperture";
    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        {/* Mobile (< md): Unified Studio Scene Backdrop */}
        <HeroMobileBackdropLayer
          src={heroArtwork.src}
          objectPosition={heroArtwork.mobileObjectPosition ?? heroArtwork.objectPosition}
          blend={mobileBlend}
        />

        <span className="sr-only md:hidden">{heroArtwork.alt}</span>

        <div
          className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-5 md:px-6 md:py-10 lg:px-8 lg:py-12`}
        >
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8 lg:gap-10">
            <HeroEditorialContent
              title={title}
              description={description}
              contextLabel={contextLabel}
              accent={accent}
              breadcrumb={breadcrumb}
              showYearBadge={showYearBadge}
              actions={actions}
              ctaLink={ctaLink}
              splitDesktop
              mobileBlend={mobileBlend}
            />

            {/* Tablet & Desktop: Crisp framed editorial visual */}
            <div className="li-hero-media hidden md:col-span-6 md:block lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-li-info-border bg-white p-1.5 shadow-li-2">
                <Image
                  src={heroArtwork.src}
                  alt={heroArtwork.alt}
                  width={1200}
                  height={675}
                  priority
                  className={cn(
                    "aspect-video w-full rounded-xl object-cover",
                    heroArtwork.objectPosition ?? "object-center"
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 3. Editorial Illustrated Split-Hero (Inline Illustration Fallback)
  if (hasIllustration) {
    if (compact) {
      return (
        <section className="li-page-intro-bg relative overflow-hidden border-b border-li-divider">
          <div
            className={`mx-auto w-full ${containerWidth} px-4 py-3.5 md:px-6 md:py-4 lg:px-8`}
          >
            {breadcrumb && breadcrumb.length > 0 && (
              <Breadcrumb items={breadcrumb} className="li-hero-eyebrow mb-2" />
            )}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 max-w-3xl flex-1">
                {contextLabel && (
                  <p
                    className={cn(
                      "li-hero-eyebrow mb-1.5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                      CONTEXT_PILL_CLASSES[accent]
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn("size-1.5 rounded-full", ACCENT_DOT_CLASSES[accent])}
                    />
                    <span>{contextLabel}</span>
                  </p>
                )}
                <h1 className="li-hero-heading font-heading text-2xl leading-tight font-bold tracking-tight text-li-navy text-balance sm:text-[1.875rem]">
                  {title}
                </h1>
                <p className="li-hero-desc mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                  {description}
                </p>
                {(showYearBadge || actions) && (
                  <div className="li-hero-actions mt-2.5 flex flex-wrap items-center gap-2">
                    {showYearBadge && <YearLabel />}
                    {actions}
                  </div>
                )}
              </div>

              <div className="li-hero-media shrink-0">{heroIllustration}</div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        <div
          className={`mx-auto w-full ${containerWidth} px-4 py-7 md:px-6 md:py-10 lg:px-8 lg:py-11`}
        >
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              {breadcrumb && breadcrumb.length > 0 && (
                <Breadcrumb items={breadcrumb} className="li-hero-eyebrow mb-3" />
              )}
              {contextLabel && (
                <p
                  className={cn(
                    "li-hero-eyebrow mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                    CONTEXT_PILL_CLASSES[accent]
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", ACCENT_DOT_CLASSES[accent])}
                  />
                  <span>{contextLabel}</span>
                </p>
              )}

              <h1 className="li-hero-heading li-h1 text-balance sm:text-[2.5rem] sm:leading-[1.12]">
                {title}
              </h1>

              <p className="li-hero-desc mt-3.5 max-w-2xl li-body-lg text-li-secondary">
                {description}
              </p>

              <div className="li-hero-actions mt-5 flex flex-wrap items-center gap-3">
                {ctaLink && (
                  <a
                    href={ctaLink.href}
                    className="li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-li-navy px-5 text-sm font-semibold text-li-inverse shadow-li-2 hover:bg-li-navy-hover"
                  >
                    <span>{ctaLink.label}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                )}
                {showYearBadge && <YearLabel />}
                {actions}
              </div>
            </div>

            <div className="li-hero-media lg:col-span-5">{heroIllustration}</div>
          </div>
        </div>
      </section>
    );
  }

  // 4. Fallback standard PageHeader
  return (
    <div className="li-page-intro-bg border-b border-li-divider">
      <div className={`mx-auto w-full ${containerWidth} px-4 md:px-6 lg:px-8`}>
        <PageHeader
          title={title}
          description={description}
          contextLabel={contextLabel}
          accent={accent}
          breadcrumb={breadcrumb}
          compact={compact}
          actions={
            showYearBadge || actions ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {showYearBadge && <YearLabel />}
                {actions}
              </div>
            ) : undefined
          }
        />
      </div>
    </div>
  );
}
