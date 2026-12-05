/**
 * Centralized Indonesian SEO & Open Graph metadata builder for Lampung Insight.
 * Safely activates canonical URLs, absolute Open Graph image URLs, robots sitemap,
 * and sitemap entries ONLY when a verified non-localhost `NEXT_PUBLIC_SITE_URL` is configured.
 * Never fabricates a production domain or emits `localhost` in production builds.
 */

import type { Metadata } from "next";
import { SITE_IDENTITY } from "@/config/site.config";

export const PUBLIC_SEO_ROUTES = [
  "/",
  "/kemiskinan/",
  "/pendidikan/",
  "/kesehatan/",
  "/peta-interaktif/",
  "/analisis-data/",
  "/metodologi/",
] as const;

export const OG_IMAGE_PATH = "/images/sigerscope-og.png";

const DISALLOWED_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
  "example.com",
  "www.example.com",
  "example.org",
  "your-domain.com",
]);

/**
 * Returns a normalized origin+basePath URL from `NEXT_PUBLIC_SITE_URL` only when
 * it is a valid non-localhost, non-placeholder HTTP(S) URL. Returns `null` otherwise.
 */
export function getVerifiedSiteUrl(
  rawInput: string | undefined = process.env.NEXT_PUBLIC_SITE_URL
): string | null {
  const raw = rawInput?.trim();
  if (!raw) return null;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    DISALLOWED_HOSTS.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.includes("placeholder")
  ) {
    return null;
  }

  const cleanPath = parsed.pathname.replace(/\/+$/, "");
  return `${parsed.origin}${cleanPath}`;
}

export function normalizeCanonicalPath(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export interface PageSeoInput {
  readonly title: string;
  readonly description: string;
  readonly keywords?: readonly string[];
  readonly pathname?: string;
  readonly noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  keywords = [],
  pathname,
  noIndex = false,
}: PageSeoInput): Metadata {
  const fullTitle = `${title} | ${SITE_IDENTITY.name}`;
  const siteUrl = getVerifiedSiteUrl();
  const canonicalUrl =
    siteUrl && pathname && !noIndex
      ? `${siteUrl}${normalizeCanonicalPath(pathname)}`
      : undefined;
  const ogImageUrl = siteUrl ? `${siteUrl}${OG_IMAGE_PATH}` : undefined;

  return {
    title: fullTitle,
    description,
    keywords: [
      "SigerScope",
      "Regional Development Intelligence",
      "data pembangunan Lampung",
      "BPS Provinsi Lampung",
      "kabupaten/kota Lampung",
      ...keywords,
    ],
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    ...(canonicalUrl ? { alternates: { canonical: canonicalUrl } } : {}),
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: SITE_IDENTITY.name,
      title: fullTitle,
      description,
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                alt: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
