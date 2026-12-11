import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout";

export interface HomeHeroLink {
  readonly href: string;
  readonly label: string;
}

export interface HomeHeroProps {
  readonly contextLabel: string;
  readonly titlePrefix: string;
  readonly titleEmphasis: string;
  readonly description: string;
  readonly primaryCta: HomeHeroLink;
  readonly secondaryCta: HomeHeroLink;
  readonly metadataItems: readonly {
    readonly label: string;
    readonly value: string;
  }[];
  readonly imageSrc: string;
  readonly imageAlt: string;
}

/**
 * Full-bleed cinematic hero dedicated exclusively to `/`.
 * Enlarges the Menara Siger visual canvas while preserving original typography scale,
 * button dimensions, a permanently white navbar above, and below-hero proportions.
 */
export function HomeHero({
  contextLabel,
  titlePrefix,
  titleEmphasis,
  description,
  primaryCta,
  secondaryCta,
  metadataItems,
  imageSrc,
  imageAlt,
}: HomeHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative flex min-h-[76svh] flex-col justify-between overflow-hidden bg-[#071A36] text-white sm:min-h-[80svh] lg:min-h-[90vh]"
    >
      {/* Full-bleed restored high-definition Menara Siger & Sunda Strait photograph */}
      <div
        aria-hidden="true"
        className="li-hero-backdrop pointer-events-none absolute inset-0"
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[74%_44%] sm:object-[72%_50%] lg:object-[right_52%]"
        />

        {/* Responsive dark scrims maintaining crisp legibility while preserving natural scenery */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,22,46,0.78) 0%, rgba(11,45,91,0.52) 48%, rgba(6,22,46,0.84) 100%)",
          }}
        />
        <div
          className="hidden lg:block lg:absolute lg:inset-0"
          style={{
            background:
              "linear-gradient(102deg, rgba(6,22,46,0.90) 0%, rgba(11,45,91,0.72) 40%, rgba(11,45,91,0.28) 66%, rgba(6,22,46,0.10) 100%)",
          }}
        />
      </div>

      {/* Slightly wider text column with original-scale 2-line headline */}
      <Container className="relative z-10 flex flex-1 flex-col justify-center pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12">
        <div className="max-w-2xl">
          <div className="li-hero-eyebrow mb-2.5 flex flex-wrap items-center gap-2">
            <p className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/25 bg-[#082042]/75 px-2.5 py-0.5 text-[10.5px] leading-snug font-semibold tracking-[-0.01em] text-white sm:gap-2 sm:px-3 sm:py-1 sm:text-xs sm:tracking-normal">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-[#F8C846]"
              />
              <span>{contextLabel}</span>
            </p>
          </div>

          <h1
            id="home-hero-title"
            className="li-hero-heading font-heading text-[1.8125rem] leading-[1.14] font-bold tracking-tight text-white sm:text-[2.25rem] lg:text-[2.625rem]"
          >
            <span className="block">{titlePrefix}</span>
            <span className="mt-1 block">
              <span className="relative isolate inline-block font-display font-semibold italic tracking-[-0.02em] text-white">
                {/* Two organic hand-painted gold brush strokes behind & trailing "15 Realitas." */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 96"
                  fill="none"
                  className="pointer-events-none absolute -right-7 -bottom-2.5 -z-10 h-[1.35em] w-[96%] select-none"
                >
                  {/* Upper longer diagonal brush swipe with uneven pressure & split dry-bristle tip */}
                  <path
                    d="M16 61 C36 59, 64 56, 98 50 C142 42, 194 31, 248 22 C272 18, 294 16, 311 17 L302 22 L314 25 C295 29, 272 30, 246 35 C192 45, 138 56, 92 64 C56 70, 30 71, 14 70 L21 66 L10 64 Z"
                    fill="#F8C846"
                    fillOpacity="0.32"
                  />
                  {/* Lower shorter counter-angled paint flick trailing beneath & past the period */}
                  <path
                    d="M94 69 C126 67, 166 68, 212 72 C240 74, 266 77, 286 76 L278 81 L290 84 C264 87, 232 86, 198 83 C158 80, 122 80, 90 79 L98 75 L87 72 Z"
                    fill="#F8C846"
                    fillOpacity="0.46"
                  />
                </svg>
                <span className="relative z-10">{titleEmphasis}</span>
              </span>
            </span>
          </h1>

          <p className="li-hero-desc mt-3 max-w-2xl text-xs leading-relaxed text-white/90 sm:text-sm sm:leading-[1.58]">
            {description}
          </p>

          <div className="li-hero-actions mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              href={primaryCta.href}
              prefetch={false}
              className="li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#0B2D5B] shadow-li-2 transition-colors hover:bg-[#F8C846] hover:text-[#071A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8C846]"
            >
              <span>{primaryCta.label}</span>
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
            </Link>

            <Link
              href={secondaryCta.href}
              prefetch={false}
              className="li-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/40 bg-[#0B2D5B]/60 px-5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-white/75 hover:bg-[#0B2D5B]/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{secondaryCta.label}</span>
            </Link>
          </div>
        </div>
      </Container>

      {/* Factual dataset coverage strip anchoring hero bottom edge */}
      <div className="li-hero-meta relative z-10 border-t border-white/15 bg-[#06162E]/72 backdrop-blur-xs">
        <Container>
          <dl className="flex flex-wrap items-center gap-x-6 gap-y-1.5 py-2.5 text-[11px]">
            {metadataItems.map((item) => (
              <div key={item.label} className="flex items-baseline gap-1.5">
                <dt className="text-[10.5px] font-medium text-white/70">
                  {item.label}:
                </dt>
                <dd className="font-mono text-[11px] font-semibold tabular-nums text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
    </section>
  );
}
