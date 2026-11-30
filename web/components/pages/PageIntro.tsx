import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { PageHeader } from "@/components/layout";
import { YearLabel } from "@/components/pages/YearLabel";
import { cn } from "@/lib/cn";
import type { BreadcrumbItem, IndicatorAccent } from "@/types/ui.types";

export interface PageIntroHeroPhoto {
  readonly src: string;
  readonly alt: string;
  readonly objectPosition?: string;
  readonly tabletObjectPosition?: string;
  readonly mobileObjectPosition?: string;
}

export interface PageIntroHeroArtwork {
  readonly src: string;
  readonly alt: string;
  /** "backdrop" for compact wide right-bleed hero (Peta Interaktif); "split" for 50/50 editorial showcase (Analisis Data, Metodologi). */
  readonly layout?: "backdrop" | "split";
  readonly objectPosition?: string;
  readonly tabletObjectPosition?: string;
  readonly mobileObjectPosition?: string;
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
    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        {/* Desktop Full-Bleed Right-Half Sector Photograph with Luminous Swiss Feather */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] lg:block xl:w-[60%]"
        >
          <Image
            src={heroPhoto.src}
            alt=""
            width={1080}
            height={608}
            priority
            className={cn(
              "h-full w-full object-cover",
              heroPhoto.objectPosition ?? "object-center"
            )}
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC] via-[#F5F8FC]/65 via-22% to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-[#F5F8FC]/75 to-transparent" />
        </div>

        {/* Mobile & Tablet Unified Atmospheric Sector Photograph Backdrop */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-0 lg:hidden"
        >
          <Image
            src={heroPhoto.src}
            alt=""
            width={1080}
            height={608}
            priority
            className={cn(
              "h-full w-full object-cover",
              heroPhoto.mobileObjectPosition ?? heroPhoto.objectPosition ?? "object-center",
              heroPhoto.tabletObjectPosition ?? "md:object-center"
            )}
          />
          {/* Mobile: legible directional mist keeping upper-right subject silhouette present */}
          <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC]/95 via-[#F5F8FC]/80 via-52% to-[#F5F8FC]/14 md:hidden" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-[#F5F8FC] via-[#F5F8FC]/75 to-transparent md:hidden" />
          {/* Tablet (md): luminous editorial right-bleed feather */}
          <div className="hidden md:block md:absolute md:inset-0 md:bg-linear-to-r md:from-[#F5F8FC] md:via-[#F5F8FC]/90 md:via-52% md:to-[#F5F8FC]/16" />
          <div className="hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:h-20 md:bg-linear-to-t md:from-[#F5F8FC] md:via-[#F5F8FC]/70 md:to-transparent" />
        </div>

        <span className="sr-only">{heroPhoto.alt}</span>

        <div
          className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-8 md:px-6 md:py-10 lg:px-8 lg:py-12`}
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="md:max-w-[64%] lg:col-span-6 lg:max-w-none">
              {breadcrumb && breadcrumb.length > 0 && (
                <Breadcrumb items={breadcrumb} className="li-hero-eyebrow mb-3" />
              )}
              {contextLabel && (
                <p
                  className={cn(
                    "li-hero-eyebrow mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold shadow-li-0",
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

              <p className="li-hero-desc mt-3.5 max-w-xl li-body-lg text-li-text">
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
          </div>
        </div>
      </section>
    );
  }

  // 2. Large Soft-3D Editorial Artwork Hero (Peta Interaktif, Analisis Data, Metodologi)
  if (hasArtwork && heroArtwork) {
    // 2A. Wide Compact Right-Bleed 3D Geographical Hero (Peta Interaktif — keeps live Leaflet map above the fold)
    if (heroArtwork.layout === "backdrop" || compact) {
      return (
        <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
          {/* Desktop Full-Bleed Right-Side 3D Geographical Illustration */}
          <div
            aria-hidden="true"
            className="li-hero-backdrop pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] items-center justify-end pr-4 lg:flex xl:w-[58%] xl:pr-8"
          >
            <div className="li-hero-art-blend relative h-full w-full max-w-[660px]">
              <Image
                src={heroArtwork.src}
                alt=""
                width={1280}
                height={720}
                priority
                className={cn(
                  "h-full w-full object-contain",
                  heroArtwork.objectPosition ?? "object-right"
                )}
              />
            </div>
          </div>

          {/* Mobile & Tablet Unified 3D Map Backdrop (keeps interactive map high on mobile too) */}
          <div
            aria-hidden="true"
            className="li-hero-backdrop pointer-events-none absolute inset-0 lg:hidden"
          >
            <div className="li-hero-art-blend relative h-full w-full">
              <Image
                src={heroArtwork.src}
                alt=""
                width={1280}
                height={720}
                priority
                className={cn(
                  "h-full w-full object-cover md:object-contain",
                  heroArtwork.mobileObjectPosition ?? "object-[76%_35%]",
                  heroArtwork.tabletObjectPosition ?? "md:object-right"
                )}
              />
            </div>
            <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC]/95 via-[#F5F8FC]/80 via-52% to-[#F5F8FC]/14 md:hidden" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#F5F8FC] via-[#F5F8FC]/72 to-transparent md:hidden" />
            <div className="hidden md:block md:absolute md:inset-0 md:bg-linear-to-r md:from-[#F5F8FC] md:via-[#F5F8FC]/88 md:via-50% md:to-[#F5F8FC]/16" />
          </div>

          <span className="sr-only">{heroArtwork.alt}</span>

          <div
            className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-6 md:px-6 md:py-6 lg:px-8 lg:py-6`}
          >
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
              <div className="md:max-w-[64%] lg:col-span-6 lg:max-w-none xl:col-span-6">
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
                <h1 className="li-hero-heading font-heading text-2xl leading-tight font-bold tracking-tight text-li-navy text-balance sm:text-[2rem] lg:text-[2.25rem]">
                  {title}
                </h1>
                <p className="li-hero-desc mt-2 max-w-xl text-xs leading-relaxed text-li-text sm:text-sm">
                  {description}
                </p>
                {(ctaLink || showYearBadge || actions) && (
                  <div className="li-hero-actions mt-3.5 flex flex-wrap items-center gap-2.5">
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
            </div>
          </div>
        </section>
      );
    }

    // 2B. Expansive 50/50 Split Soft-3D Editorial Showcase on Desktop + Unified Atmospheric Backdrop on Mobile/Tablet (Analisis Data, Metodologi)
    return (
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        {/* Mobile & Tablet Unified Atmospheric 3D Artwork Backdrop */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-0 lg:hidden"
        >
          <div className="li-hero-art-blend relative h-full w-full">
            <Image
              src={heroArtwork.src}
              alt=""
              width={1200}
              height={675}
              priority
              className={cn(
                "h-full w-full object-cover",
                heroArtwork.mobileObjectPosition ?? "object-[68%_28%]",
                heroArtwork.tabletObjectPosition ?? "md:object-right"
              )}
            />
          </div>
          <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC]/96 via-[#F5F8FC]/82 via-54% to-[#F5F8FC]/18 md:hidden" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-[#F5F8FC] via-[#F5F8FC]/78 to-transparent md:hidden" />
          <div className="hidden md:block md:absolute md:inset-0 md:bg-linear-to-r md:from-[#F5F8FC] md:via-[#F5F8FC]/90 md:via-52% md:to-[#F5F8FC]/18" />
          <div className="hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:h-20 md:bg-linear-to-t md:from-[#F5F8FC] md:via-[#F5F8FC]/70 md:to-transparent" />
        </div>

        <div
          className={`relative z-10 mx-auto w-full ${containerWidth} px-4 py-8 md:px-6 md:py-10 lg:px-8 lg:py-12`}
        >
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
            <div className="md:max-w-[64%] lg:col-span-6 lg:max-w-none">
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

              <h1 className="li-hero-heading li-h1 text-balance sm:text-[2.5rem] sm:leading-[1.12] lg:text-[2.75rem]">
                {title}
              </h1>

              <p className="li-hero-desc mt-3.5 max-w-xl li-body-lg text-li-text lg:text-li-secondary">
                {description}
              </p>

              <div className="li-hero-actions mt-6 flex flex-wrap items-center gap-3">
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

            {/* Desktop 50/50 Soft-3D Showcase */}
            <div className="li-hero-media hidden lg:block lg:col-span-6">
              <div className="li-hero-art-blend relative overflow-hidden rounded-3xl">
                <Image
                  src={heroArtwork.src}
                  alt={heroArtwork.alt}
                  width={1200}
                  height={675}
                  priority
                  className={cn(
                    "aspect-video w-full object-cover",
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
