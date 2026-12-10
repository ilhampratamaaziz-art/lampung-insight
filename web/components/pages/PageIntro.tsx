import Image from "next/image";
import Link from "next/link";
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
  /** Retained for backward caller compatibility; all primary pages now render a unified right-bleed backdrop. */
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
  readonly title: ReactNode;
  readonly description: string;
  readonly contextLabel?: string;
  /** Optional supplementary inline pills rendered beside contextLabel (e.g. coordinates/subtheme on Beranda). */
  readonly contextPillExtra?: ReactNode;
  readonly accent?: IndicatorAccent;
  readonly breadcrumb?: readonly BreadcrumbItem[];
  readonly showYearBadge?: boolean;
  /** Retained for caller compatibility; all hero banners share a unified compact editorial footprint. */
  readonly compact?: boolean;
  readonly wide?: boolean;
  readonly actions?: ReactNode;
  /** Full-bleed right-side editorial photograph (Kemiskinan, Pendidikan, Kesehatan). */
  readonly heroPhoto?: PageIntroHeroPhoto;
  /** Editorial backdrop artwork asset (Beranda, Peta Interaktif, Analisis Data, Metodologi). */
  readonly heroArtwork?: PageIntroHeroArtwork;
  /** Optional custom inline illustration node. */
  readonly heroIllustration?: ReactNode;
  /** Optional primary editorial CTA jump link aligned with the unified hero balance. */
  readonly ctaLink?: PageIntroCtaLink;
  /** Optional secondary outline CTA link (used on Beranda beside primary CTA). */
  readonly secondaryCtaLink?: PageIntroCtaLink;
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
  readonly title: ReactNode;
  readonly description: string;
  readonly contextLabel?: string;
  readonly contextPillExtra?: ReactNode;
  readonly accent: IndicatorAccent;
  readonly breadcrumb?: readonly BreadcrumbItem[];
  readonly showYearBadge: boolean;
  readonly actions?: ReactNode;
  readonly ctaLink?: PageIntroCtaLink;
  readonly secondaryCtaLink?: PageIntroCtaLink;
  readonly mobileBlend: MobileHeroBlend;
}

/**
 * Shared navigation action link renderer using Next.js Link for cross-route targets
 * and native anchor elements for in-page hash jumps.
 */
function HeroActionLink({
  link,
  variant,
}: {
  readonly link: PageIntroCtaLink;
  readonly variant: "primary" | "secondary";
}) {
  const isHashOnly = link.href.startsWith("#");
  const className =
    variant === "primary"
      ? "li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-li-navy px-5 text-sm font-semibold text-li-inverse shadow-li-2 hover:bg-li-navy-hover"
      : "li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-li-border-strong bg-li-surface/95 px-5 text-sm font-semibold text-li-navy shadow-li-1 hover:border-li-navy hover:bg-li-surface";

  const content = (
    <>
      <span>{link.label}</span>
      {variant === "primary" && (
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 10h11m0 0-4-4m4 4-4 4" />
        </svg>
      )}
    </>
  );

  if (isHashOnly) {
    return (
      <a href={link.href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link href={link.href} prefetch={false} className={className}>
      {content}
    </Link>
  );
}

/**
 * Shared mobile-only integrated hero background image layer with uniform height
 * and seamless bottom gradient feathering across all 7 primary routes.
 */
function HeroMobileBackdropLayer({
  src,
  objectPosition,
  blend = "right-subject",
}: {
  readonly src: string;
  readonly objectPosition?: string;
  readonly blend?: MobileHeroBlend;
}) {
  if (blend === "top-aperture") {
    return (
      <div
        aria-hidden="true"
        className="li-hero-backdrop li-hero-backdrop-mask-bottom pointer-events-none absolute inset-x-0 top-0 h-60 sm:h-64 md:hidden"
      >
        <Image
          src={src}
          alt=""
          width={1024}
          height={438}
          priority
          className={cn("h-full w-full object-cover", objectPosition ?? "object-center")}
        />
        <div className="absolute inset-x-0 top-0 h-10 bg-linear-to-b from-li-canvas/55 via-li-canvas/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-li-canvas from-14% via-li-canvas/78 via-55% to-transparent" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="li-hero-backdrop li-hero-backdrop-mask-bottom pointer-events-none absolute inset-x-0 top-0 h-60 sm:h-64 md:hidden"
    >
      <Image
        src={src}
        alt=""
        width={1024}
        height={438}
        priority
        className={cn("h-full w-full object-cover", objectPosition ?? "object-right")}
      />
      <div className="absolute inset-0 bg-[linear-gradient(104deg,#F7F9FC_0%,rgba(247,249,252,0.97)_44%,rgba(247,249,252,0.72)_58%,rgba(247,249,252,0)_74%)]" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-li-canvas from-30% via-li-canvas/94 via-68% to-transparent" />
    </div>
  );
}

/**
 * Shared editorial text, breadcrumb, pill, heading, description, and CTA stack
 * so vertical rhythm, typography, and hero height match cleanly across all 7 pages.
 */
function HeroEditorialContent({
  title,
  description,
  contextLabel,
  contextPillExtra,
  accent,
  breadcrumb,
  showYearBadge,
  actions,
  ctaLink,
  secondaryCtaLink,
  mobileBlend,
}: HeroEditorialContentProps) {
  const isRightSubject = mobileBlend === "right-subject";
  const isTopAperture = mobileBlend === "top-aperture";

  const hasEyebrowPills = Boolean(contextLabel || contextPillExtra);

  return (
    <div className="md:max-w-[50%] lg:col-span-6 lg:max-w-none">
      <div
        className={cn(
          isRightSubject && "min-h-28 md:min-h-0",
          isTopAperture && "pt-36 sm:pt-40 md:pt-0"
        )}
      >
        <div
          className={cn(
            isRightSubject && "max-w-[78%] sm:max-w-[85%] md:max-w-none"
          )}
        >
          {breadcrumb && breadcrumb.length > 0 && (
            <Breadcrumb
              items={breadcrumb}
              className={cn(
                "li-hero-eyebrow mb-2",
                isTopAperture &&
                  "inline-flex rounded-full bg-li-canvas/90 px-2.5 py-0.5 shadow-li-0 md:flex md:rounded-none md:bg-transparent md:p-0 md:shadow-none"
              )}
            />
          )}
          {hasEyebrowPills && (
            <div
              className={cn(
                "li-hero-eyebrow mb-2 flex flex-wrap items-center gap-2",
                isRightSubject && "max-w-full"
              )}
            >
              {contextLabel && (
                <p
                  className={cn(
                    "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] leading-snug font-semibold tracking-[-0.01em] shadow-li-0 sm:gap-2 sm:px-3 sm:py-1 sm:text-xs sm:tracking-normal",
                    CONTEXT_PILL_CLASSES[accent],
                    isTopAperture && "bg-li-canvas/94 md:bg-inherit"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 shrink-0 rounded-full", ACCENT_DOT_CLASSES[accent])}
                  />
                  <span>{contextLabel}</span>
                </p>
              )}
              {contextPillExtra}
            </div>
          )}
        </div>

        <h1
          className={cn(
            "li-hero-heading font-heading text-2xl leading-[1.15] font-bold tracking-tight text-li-navy text-balance sm:text-[1.875rem] lg:text-[2.125rem]",
            isRightSubject && "max-w-[66%] sm:max-w-[62%] md:max-w-none"
          )}
        >
          {title}
        </h1>
      </div>

      <p className="li-hero-desc mt-2.5 max-w-xl text-xs leading-relaxed text-li-text sm:text-sm sm:leading-[1.58]">
        {description}
      </p>

      {(ctaLink || secondaryCtaLink || showYearBadge || actions) && (
        <div className="li-hero-actions mt-4 flex flex-wrap items-center gap-2.5">
          {ctaLink && <HeroActionLink link={ctaLink} variant="primary" />}
          {secondaryCtaLink && <HeroActionLink link={secondaryCtaLink} variant="secondary" />}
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
  contextPillExtra,
  accent = "navy",
  breadcrumb,
  showYearBadge = false,
  compact = false,
  wide = false,
  actions,
  heroPhoto,
  heroArtwork,
  heroIllustration,
  ctaLink,
  secondaryCtaLink,
}: PageIntroProps) {
  const containerWidth = wide ? "max-w-360" : "max-w-7xl";
  const heroVisual = heroPhoto
    ? {
        src: heroPhoto.src,
        alt: heroPhoto.alt,
        objectPosition: heroPhoto.objectPosition,
        mobileObjectPosition: heroPhoto.mobileObjectPosition,
        mobileBlend: heroPhoto.mobileBlend ?? "right-subject",
      }
    : heroArtwork
      ? {
          src: heroArtwork.src,
          alt: heroArtwork.alt,
          objectPosition: heroArtwork.objectPosition,
          mobileObjectPosition: heroArtwork.mobileObjectPosition,
          mobileBlend: heroArtwork.mobileBlend ?? "right-subject",
        }
      : null;

  // 1. Unified Right-Bleed Editorial Hero Banner (shared across all 7 primary routes)
  if (heroVisual) {
    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider md:flex md:min-h-80 md:items-center">
        {/* Mobile (< md): Integrated Top/Right Panoramic Backdrop with uniform height */}
        <HeroMobileBackdropLayer
          src={heroVisual.src}
          objectPosition={heroVisual.mobileObjectPosition ?? heroVisual.objectPosition}
          blend={heroVisual.mobileBlend}
        />

        {/* Tablet & Desktop (md+): Unified Right-Bleed Visual Backdrop matched to 2.34:1 ultrawide frames */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop li-hero-backdrop-mask-right pointer-events-none absolute inset-y-0 right-0 hidden md:block md:w-[58%] lg:w-[62%] xl:w-[64%]"
        >
          <Image
            src={heroVisual.src}
            alt=""
            width={1024}
            height={438}
            priority
            className={cn(
              "h-full w-full object-cover",
              heroVisual.objectPosition ?? "object-right"
            )}
          />
          <div className="absolute inset-0 bg-linear-to-r from-li-canvas/65 from-0% via-li-canvas/15 via-14% to-transparent to-28%" />
        </div>

        <span className="sr-only">{heroVisual.alt}</span>

        <div
          className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-4 md:px-6 md:py-5 lg:px-8 lg:py-5`}
        >
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            <HeroEditorialContent
              title={title}
              description={description}
              contextLabel={contextLabel}
              contextPillExtra={contextPillExtra}
              accent={accent}
              breadcrumb={breadcrumb}
              showYearBadge={showYearBadge}
              actions={actions}
              ctaLink={ctaLink}
              secondaryCtaLink={secondaryCtaLink}
              mobileBlend={heroVisual.mobileBlend}
            />
          </div>
        </div>
      </section>
    );
  }

  // 2. Editorial Illustrated Split-Hero (Inline Illustration Fallback)
  if (heroIllustration) {
    if (compact) {
      return (
        <section className="li-page-intro-bg relative overflow-hidden border-b border-li-divider md:flex md:min-h-80 md:items-center">
          <div
            className={`mx-auto w-full ${containerWidth} px-4 py-4 md:px-6 md:py-5 lg:px-8`}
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
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider md:flex md:min-h-80 md:items-center">
        <div
          className={`mx-auto w-full ${containerWidth} px-4 py-5 md:px-6 md:py-6 lg:px-8`}
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              {breadcrumb && breadcrumb.length > 0 && (
                <Breadcrumb items={breadcrumb} className="li-hero-eyebrow mb-2" />
              )}
              {contextLabel && (
                <p
                  className={cn(
                    "li-hero-eyebrow mb-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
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

              <h1 className="li-hero-heading font-heading text-2xl leading-[1.15] font-bold tracking-tight text-li-navy text-balance sm:text-[1.875rem] lg:text-[2.125rem]">
                {title}
              </h1>

              <p className="li-hero-desc mt-2 max-w-2xl text-xs leading-relaxed text-li-secondary sm:text-sm">
                {description}
              </p>

              <div className="li-hero-actions mt-3.5 flex flex-wrap items-center gap-2.5">
                {ctaLink && <HeroActionLink link={ctaLink} variant="primary" />}
                {secondaryCtaLink && <HeroActionLink link={secondaryCtaLink} variant="secondary" />}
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

  // 3. Fallback standard PageHeader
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
