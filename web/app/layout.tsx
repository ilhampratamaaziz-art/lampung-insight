import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import {
  BackToTopButton,
  SiteFooter,
  SiteHeader,
  SkipLink,
} from "@/components/layout";
import { LampungAiAssistantLoader } from "@/components/ai";
import { SITE_IDENTITY } from "@/config/site.config";
import { OG_IMAGE_PATH, getVerifiedSiteUrl } from "@/lib/seo";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

const verifiedSiteUrl = getVerifiedSiteUrl();

export const metadata: Metadata = {
  ...(verifiedSiteUrl ? { metadataBase: new URL(verifiedSiteUrl) } : {}),
  title: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
  description: SITE_IDENTITY.mandatoryFooterDescription,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE_IDENTITY.name,
    title: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
    description: SITE_IDENTITY.mandatoryFooterDescription,
    ...(verifiedSiteUrl
      ? {
          images: [
            {
              url: `${verifiedSiteUrl}${OG_IMAGE_PATH}`,
              width: 1200,
              height: 630,
              alt: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
            },
          ],
        }
      : {}),
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-li-canvas font-sans text-li-text antialiased">
        <SkipLink />
        <SiteHeader />
        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex-1 focus:outline-none"
        >
          {children}
        </main>
        <SiteFooter />
        <BackToTopButton />
        <LampungAiAssistantLoader />
      </body>
    </html>
  );
}
