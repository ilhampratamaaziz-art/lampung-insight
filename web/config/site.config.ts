import type { NavItem } from "@/types/ui.types";

export const SITE_IDENTITY = {
  name: "Lampung Insight",
  headline: "Satu Provinsi, 15 Realitas.",
  category: "Interactive Regional Development Dashboard",
  competitionTheme:
    "Data for Better Future: From Data to Insight, From Insight to Solution.",
  subtitle: "Interactive Regional Development Dashboard",
  mandatoryFooterDescription:
    "Lampung Insight merupakan Interactive Regional Development Dashboard independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung menggunakan data resmi dari Badan Pusat Statistik (BPS).",
  nonAffiliationNotice:
    "Platform ini bukan situs web resmi dan tidak berafiliasi maupun mendapat dukungan kelembagaan dari Badan Pusat Statistik (BPS) atau instansi pemerintah.",
  privacyNotice:
    "Privasi: Rilis awal tidak menggunakan pelacakan atau analitik pengunjung.",
  copyrightNotice:
    "© 2026 Lampung Insight — Interactive Regional Development Dashboard.",
  platformScopeNotice:
    'Platform dashboard analisis data publik independen untuk AI & Coding Dashboard Challenge 2026 bertema "Data for Better Future: From Data to Insight, From Insight to Solution." Untuk permintaan atau verifikasi data resmi, rujuk langsung portal BPS Provinsi Lampung.',
  dataContextSummary:
    "Sumber data utama: Badan Pusat Statistik (BPS) Provinsi Lampung · Platform independen (bukan data real-time).",
} as const;

export const OFFICIAL_BPS_SOURCES = {
  bpsLampung: {
    label: "BPS Provinsi Lampung",
    href: "https://lampung.bps.go.id",
  },
  bpsMain: {
    label: "Badan Pusat Statistik RI",
    href: "https://www.bps.go.id",
  },
  bpsTerms: {
    label: "Ketentuan Penggunaan BPS",
    href: "https://www.bps.go.id/id/term-of-use",
  },
  bpsWilkerstat: {
    label: "Peta Wilkerstat BPS RI",
    href: "https://sig.bps.go.id/peta-wilkerstat",
  },
} as const;

export const WILKERSTAT_DISCLAIMER =
  "Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif." as const;

/**
 * Approved 7-page navigation architecture aligned with the Swiss Editorial redesign bar:
 * Beranda · Peta Interaktif · Analisis Data · Kemiskinan · Pendidikan · Kesehatan · Metodologi
 */
export const SITE_NAVIGATION: readonly NavItem[] = [
  { id: "beranda", label: "Beranda", href: "/", status: "ready" },
  {
    id: "peta-interaktif",
    label: "Peta Interaktif",
    href: "/peta-interaktif/",
    status: "ready",
  },
  {
    id: "analisis-data",
    label: "Analisis Data",
    href: "/analisis-data/",
    status: "ready",
  },
  {
    id: "kemiskinan",
    label: "Kemiskinan",
    href: "/kemiskinan/",
    status: "ready",
  },
  {
    id: "pendidikan",
    label: "Pendidikan",
    href: "/pendidikan/",
    status: "ready",
  },
  {
    id: "kesehatan",
    label: "Kesehatan",
    href: "/kesehatan/",
    status: "ready",
  },
  {
    id: "metodologi",
    label: "Metodologi",
    href: "/metodologi/",
    status: "ready",
  },
] as const;
