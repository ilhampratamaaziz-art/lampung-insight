import type { MetadataRoute } from "next";
import {
  PUBLIC_SEO_ROUTES,
  getVerifiedSiteUrl,
  normalizeCanonicalPath,
} from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getVerifiedSiteUrl();
  if (!siteUrl) {
    return [];
  }

  return PUBLIC_SEO_ROUTES.map((route) => ({
    url: `${siteUrl}${normalizeCanonicalPath(route)}`,
    changeFrequency: route === "/" ? "monthly" : "monthly",
    priority: route === "/" ? 1 : route === "/peta-interaktif/" ? 0.9 : 0.8,
  }));
}
