import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import {
  BackToTopButton,
  OpeningWelcomeOverlay,
  SiteFooter,
  SiteHeader,
  SkipLink,
} from "@/components/layout";
import { LampungAiAssistantLoader } from "@/components/ai";
import { SITE_IDENTITY } from "@/config/site.config";
import { getDatasetSummary } from "@/lib/data";
import { OG_IMAGE_PATH, getVerifiedSiteUrl } from "@/lib/seo";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["Cascadia Mono", "Consolas", "monospace"],
});

const verifiedSiteUrl = getVerifiedSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F9FC",
};

export const metadata: Metadata = {
  ...(verifiedSiteUrl ? { metadataBase: new URL(verifiedSiteUrl) } : {}),
  title: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
  description: SITE_IDENTITY.mandatoryFooterDescription,
  icons: {
    icon: [
      { url: "/images/sigerscope-favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/sigerscope-favicon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/images/sigerscope-icon-448.png", sizes: "448x448", type: "image/png" },
    ],
    apple: [
      { url: "/images/sigerscope-apple-icon-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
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
  twitter: {
    card: verifiedSiteUrl ? "summary_large_image" : "summary",
    title: `${SITE_IDENTITY.name} — ${SITE_IDENTITY.subtitle}`,
    description: SITE_IDENTITY.mandatoryFooterDescription,
    ...(verifiedSiteUrl ? { images: [`${verifiedSiteUrl}${OG_IMAGE_PATH}`] } : {}),
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

const WELCOME_PREPAINT_SCRIPT = `(function(){try{document.cookie='li_welcome_seen=; Path=/; Max-Age=0; SameSite=Lax';var nav=performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];var navType=nav?nav.type:'navigate';var seen=false;try{seen=sessionStorage.getItem('li_visit_active')==='1';}catch(e){}var ref=document.referrer||'';var sameOriginRef=false;try{sameOriginRef=Boolean(ref)&&new URL(ref).origin===window.location.origin;}catch(e){}var isNewVisit=navType!=='reload'&&navType!=='back_forward'&&(!seen||!sameOriginRef);if(isNewVisit){document.documentElement.dataset.liWelcome='active';}try{sessionStorage.setItem('li_visit_active','1');}catch(e){}}catch(e){}})();`;

export default function RootLayout({ children }: RootLayoutProps) {
  const datasetSummary = getDatasetSummary();
  const periodLabel = `${datasetSummary.years[0] ?? 2021}–${datasetSummary.years[datasetSummary.years.length - 1] ?? 2025}`;

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: WELCOME_PREPAINT_SCRIPT }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-li-canvas font-sans text-li-text antialiased">
        <OpeningWelcomeOverlay
          regionCount={datasetSummary.regionCount}
          indicatorCount={datasetSummary.indicatorCount}
          yearCount={datasetSummary.yearCount}
          periodLabel={periodLabel}
        />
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
