import type { NavItem } from "@/types/ui.types";

export const SITE_IDENTITY = {
  name: "SigerScope",
  headline: "Satu Provinsi, 15 Realitas.",
  problemSubtitle:
    "Kesenjangan Kemiskinan, Pendidikan, dan Kesehatan di 15 Kabupaten/Kota Lampung, 2021–2025",
  category: "Regional Development Intelligence",
  competitionSubtheme: "Sosial dan Kependudukan",
  subtitle: "Regional Development Intelligence",
  mandatoryFooterDescription:
    "Regional Development Intelligence independen untuk melihat data kesejahteraan masyarakat Provinsi Lampung (kemiskinan, pendidikan, dan kesehatan) dari sumber resmi Badan Pusat Statistik (BPS).",
  nonAffiliationNotice:
    "Platform ini bukan situs web resmi dan tidak berafiliasi maupun mendapat dukungan kelembagaan dari Badan Pusat Statistik (BPS) atau instansi pemerintah.",
  privacyNotice:
    "Privasi: Rilis awal tidak menggunakan pelacakan atau analitik pengunjung.",
  copyrightNotice:
    "© 2026 SigerScope — Regional Development Intelligence.",
  platformScopeNotice:
    "Dashboard publik independen untuk memahami kesejahteraan masyarakat di Provinsi Lampung melalui data resmi. Untuk permintaan atau konfirmasi data resmi, rujuk langsung portal BPS Provinsi Lampung.",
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
