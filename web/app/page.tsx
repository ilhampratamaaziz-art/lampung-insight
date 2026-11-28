import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, Divider, Section } from "@/components/layout";
import {
  Alert,
  Badge,
  Card,
  EmptyState,
  MiniSparkline,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui";
import {
  DataSourceNote,
  InsightsAndRecommendations,
  QuickRegionExplorer,
  type QuickRegionProfile,
} from "@/components/pages";
import { APPROVED_EDA_REFERENCE } from "@/config/approved-eda.config";
import {
  compareYears,
  formatIdNumber,
  formatIndicatorChange,
  formatIndicatorValue,
  getAllIndicators,
  getAllRegions,
  getAvailableYears,
  getDatasetSummary,
  getDerivedAnalytics,
  getObservation,
  getObservationsByIndicatorAndYear,
  summarizeObservations,
} from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export const metadata: Metadata = buildPageMetadata({
  title: "Beranda — Platform Visualisasi Data Pembangunan Lampung",
  description:
    "Jelajahi data resmi BPS tentang kemiskinan, pendidikan (RLS), dan kesehatan (UHH) pada 15 kabupaten/kota di Provinsi Lampung periode 2021–2025 secara transparan dan independen.",
  pathname: "/",
  keywords: [
    "kemiskinan Lampung",
    "rata-rata lama sekolah Lampung",
    "umur harapan hidup Lampung",
  ],
});

const INDICATOR_CARD_META: Readonly<
  Record<
    IndicatorId,
    {
      readonly accent: IndicatorAccent;
      readonly href: string;
      readonly plainLabel: string;
      readonly shortDescription: string;
      readonly methodologyTag: string;
      readonly sparkStroke: string;
      readonly iconBg: string;
      readonly iconFg: string;
    }
  >
> = {
  kemiskinan: {
    accent: "poverty",
    href: "/kemiskinan/",
    plainLabel: "Penduduk miskin (%)",
    shortDescription:
      "Proporsi penduduk di bawah garis kemiskinan pada 15 kabupaten/kota berdasarkan seri Maret BPS.",
    methodologyTag: "Seri Maret · Data resmi BPS",
    sparkStroke: "#286A9B",
    iconBg: "bg-li-soft-blue",
    iconFg: "text-li-blue-text",
  },
  rls: {
    accent: "education",
    href: "/pendidikan/",
    plainLabel: "Rata-rata lama sekolah (tahun)",
    shortDescription:
      "Rata-rata tahun pendidikan formal penduduk usia 25 tahun ke atas menggunakan Metode Baru BPS.",
    methodologyTag: "Metode Baru · Data resmi BPS",
    sparkStroke: "#27856A",
    iconBg: "bg-li-green-soft",
    iconFg: "text-li-green-text",
  },
  uhh: {
    accent: "health",
    href: "/kesehatan/",
    plainLabel: "Umur harapan hidup (tahun)",
    shortDescription:
      "Perkiraan rata-rata lama hidup sejak lahir berdasarkan mortalitas wilayah berbasis LF SP2020.",
    methodologyTag: "LF SP2020 · Data resmi BPS",
    sparkStroke: "#D69A37",
    iconBg: "bg-li-amber-soft",
    iconFg: "text-li-amber-text",
  },
};

function SectorIcon({ kind }: { readonly kind: IndicatorId | "peta" | "cakupan" }) {
  if (kind === "kemiskinan") {
    return (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (kind === "rls") {
    return (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
      </svg>
    );
  }
  if (kind === "uhh") {
    return (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21s-7-4.35-9.2-8.45C1.1 9.4 2.9 5.5 6.8 5.5c2.1 0 3.6 1.1 5.2 2.9 1.6-1.8 3.1-2.9 5.2-2.9 3.9 0 5.7 3.9 4 7.05C19 16.65 12 21 12 21z" />
      </svg>
    );
  }
  if (kind === "peta") {
    return (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
        <line x1="9" y1="3" x2="9" y2="18" />
        <line x1="15" y1="6" x2="15" y2="21" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 15v-4M12 15V9M17 15v-2" />
    </svg>
  );
}

/**
 * Pure geometric editorial thumbnails for the 4 Data Exploration cards.
 * Crisp, data-aligned, zero external image requests, zero CLS.
 */
function ExplorationCardGraphic({
  kind,
}: {
  readonly kind: "peta" | "kemiskinan" | "rls" | "uhh";
}) {
  if (kind === "peta") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 124"
        className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        fill="none"
      >
        <rect width="280" height="124" fill="#EAF2F9" />
        <path d="M0 31H280M0 62H280M0 93H280M70 0V124M140 0V124M210 0V124" stroke="#CFE1F1" strokeWidth="0.75" />
        {/* Stylized Lampung spatial polygon mosaic */}
        <path d="M98 22L144 18L168 38L150 58L108 54L92 38Z" fill="#76A9CE" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M144 18L192 26L198 54L168 62L150 58L168 38Z" fill="#347EAE" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M108 54L150 58L168 62L162 88L124 92L102 74Z" fill="#174A78" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M168 62L198 54L204 82L184 102L162 88Z" fill="#102B4E" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M124 92L162 88L184 102L158 112L134 106Z" fill="#BBD5E8" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="164" cy="78" r="4" fill="#F3CA7A" stroke="#102B4E" strokeWidth="1.5" />
      </svg>
    );
  }
  if (kind === "kemiskinan") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 124"
        className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        fill="none"
      >
        <rect width="280" height="124" fill="#EDF4FB" />
        <path d="M24 98H256" stroke="#CFE1F1" strokeWidth="1" />
        <path d="M24 68H256" stroke="#DCE8F4" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M24 38H256" stroke="#DCE8F4" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M36 34L90 46L144 58L198 68L244 82L244 98H36Z" fill="#347EAE" fillOpacity="0.16" />
        <path d="M36 34L90 46L144 58L198 68L244 82" stroke="#174A78" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {[
          [36, 34],
          [90, 46],
          [144, 58],
          [198, 68],
          [244, 82],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.2" fill="#174A78" stroke="#FFFFFF" strokeWidth="1.8" />
        ))}
      </svg>
    );
  }
  if (kind === "rls") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 280 124"
        className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        fill="none"
      >
        <rect width="280" height="124" fill="#ECF6F3" />
        <path d="M24 98H256" stroke="#C5E4D9" strokeWidth="1" />
        {[
          { x: 40, h: 36, fill: "#9FD4C3" },
          { x: 84, h: 46, fill: "#75BFA8" },
          { x: 128, h: 54, fill: "#4BA98D" },
          { x: 172, h: 64, fill: "#27856A" },
          { x: 216, h: 74, fill: "#102B4E" },
        ].map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={98 - bar.h}
            width="28"
            height={bar.h}
            rx="6"
            fill={bar.fill}
          />
        ))}
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 124"
      className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      fill="none"
    >
      <rect width="280" height="124" fill="#FBF6EA" />
      <path d="M24 98H256" stroke="#EED9A8" strokeWidth="1" />
      {[
        { y: 34, x1: 66, x2: 226 },
        { y: 54, x1: 82, x2: 214 },
        { y: 74, x1: 96, x2: 204 },
        { y: 92, x1: 110, x2: 192 },
      ].map((row) => (
        <g key={row.y}>
          <line x1={row.x1} y1={row.y} x2={row.x2} y2={row.y} stroke="#D69A37" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={row.x1} cy={row.y} r="4.5" fill="#76A9CE" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx={row.x2} cy={row.y} r="4.5" fill="#102B4E" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

export default function HomePage() {
  const summary = getDatasetSummary();
  const years = getAvailableYears();
  const regions = getAllRegions();
  const indicators = getAllIndicators();
  const derived = getDerivedAnalytics();

  const firstYear = years[0] ?? 2021;
  const latestYear = years[years.length - 1] ?? 2025;

  const indicatorSummaries = indicators.map((def) => {
    const latestRes = getObservationsByIndicatorAndYear(def.id, latestYear);
    const firstRes = getObservationsByIndicatorAndYear(def.id, firstYear);

    const latestStats =
      latestRes.status === "ok" ? summarizeObservations(latestRes.data) : null;
    const firstStats =
      firstRes.status === "ok" ? summarizeObservations(firstRes.data) : null;

    const meanChange =
      latestStats?.mean !== null &&
      latestStats !== null &&
      firstStats?.mean !== null &&
      firstStats !== null
        ? Number((latestStats.mean - firstStats.mean).toFixed(6))
        : null;

    const gapChange =
      latestStats?.range !== null &&
      latestStats !== null &&
      firstStats?.range !== null &&
      firstStats !== null
        ? Number((latestStats.range - firstStats.range).toFixed(2))
        : null;

    const minRec =
      latestRes.status === "ok" && latestStats?.min !== null
        ? latestRes.data.find((r) => r.nilai === latestStats?.min) ?? null
        : null;
    const maxRec =
      latestRes.status === "ok" && latestStats?.max !== null
        ? latestRes.data.find((r) => r.nilai === latestStats?.max) ?? null
        : null;

    // Real 2021–2025 yearly simple mean series for sectoral card sparklines
    const annualMeanSeries: { readonly year: number; readonly value: number }[] = [];
    for (const yr of years) {
      const yrRes = getObservationsByIndicatorAndYear(def.id, yr);
      if (yrRes.status === "ok") {
        const st = summarizeObservations(yrRes.data);
        if (st.mean !== null) {
          annualMeanSeries.push({ year: Number(yr), value: st.mean });
        }
      }
    }

    return {
      def,
      cardMeta: INDICATOR_CARD_META[def.id],
      latestStats,
      firstStats,
      meanChange,
      gapChange,
      minRec,
      maxRec,
      annualMeanSeries,
    };
  });

  const quickRegionProfiles: QuickRegionProfile[] = regions.map((region) => {
    const getFormatted = (indId: IndicatorId) => {
      const obs = getObservation(region.canonicalName, indId, latestYear);
      const valText =
        obs.status === "ok" && obs.record !== null
          ? formatIndicatorValue(
              obs.record.nilai,
              indId,
              obs.record.rawValuePrecision
            )
          : "Tidak tersedia";
      const cmp = compareYears(region.canonicalName, indId, firstYear, latestYear);
      const deltaText =
        cmp.status === "ok"
          ? formatIndicatorChange(cmp.absoluteChange, indId, 2)
          : "Tidak tersedia";
      return { valText, deltaText };
    };

    const kem = getFormatted("kemiskinan");
    const rls = getFormatted("rls");
    const uhh = getFormatted("uhh");

    return {
      bpsCode: region.bpsCode,
      canonicalName: region.canonicalName,
      category: region.category,
      kemiskinan2025: kem.valText,
      kemiskinanDelta: kem.deltaText,
      rls2025: rls.valText,
      rlsDelta: rls.deltaText,
      uhh2025: uhh.valText,
      uhhDelta: uhh.deltaText,
    };
  });

  const regencyCount = regions.filter((r) => r.category === "Kabupaten").length;
  const cityCount = regions.filter((r) => r.category === "Kota").length;

  const kemSummary = indicatorSummaries.find((s) => s.def.id === "kemiskinan");
  const rlsSummary = indicatorSummaries.find((s) => s.def.id === "rls");
  const uhhSummary = indicatorSummaries.find((s) => s.def.id === "uhh");

  const explorationCards = [
    {
      key: "peta" as const,
      href: "/peta-interaktif/",
      title: "Peta Interaktif",
      description:
        "Visualisasi spasial koroplet 15 kabupaten/kota Provinsi Lampung dengan klasifikasi Fisher–Jenks 5 kelas.",
      previewMetric: `Wilkerstat ${latestYear} · 15 Wilayah`,
    },
    {
      key: "kemiskinan" as const,
      href: "/kemiskinan/",
      title: "Kemiskinan",
      description:
        "Kondisi, sebaran, dan tren penurunan kemiskinan lintas kabupaten/kota seri Maret BPS.",
      previewMetric:
        kemSummary?.minRec && kemSummary?.maxRec
          ? `${latestYear}: ${formatIndicatorValue(kemSummary.minRec.nilai, "kemiskinan", kemSummary.minRec.rawValuePrecision)}–${formatIndicatorValue(kemSummary.maxRec.nilai, "kemiskinan", kemSummary.maxRec.rawValuePrecision)}`
          : `Data ${firstYear}–${latestYear}`,
    },
    {
      key: "rls" as const,
      href: "/pendidikan/",
      title: "Pendidikan",
      description:
        "Capaian Rata-rata Lama Sekolah (Metode Baru) dan disparitas pendidikan antarkota dan kabupaten.",
      previewMetric:
        rlsSummary?.minRec && rlsSummary?.maxRec
          ? `${latestYear}: ${formatIdNumber(rlsSummary.minRec.nilai, 2)}–${formatIndicatorValue(rlsSummary.maxRec.nilai, "rls", rlsSummary.maxRec.rawValuePrecision)}`
          : `Data ${firstYear}–${latestYear}`,
    },
    {
      key: "uhh" as const,
      href: "/kesehatan/",
      title: "Kesehatan",
      description:
        "Perkembangan Umur Harapan Hidup Saat Lahir (LF SP2020) dan dinamika kesenjangan kesehatan daerah.",
      previewMetric:
        uhhSummary?.minRec && uhhSummary?.maxRec
          ? `${latestYear}: ${formatIdNumber(uhhSummary.minRec.nilai, 2)}–${formatIndicatorValue(uhhSummary.maxRec.nilai, "uhh", uhhSummary.maxRec.rawValuePrecision)}`
          : `Data ${firstYear}–${latestYear}`,
    },
  ];

  return (
    <>
      {/* ================================================================
          HERO SECTION — Luminous Swiss Editorial Banner (Reference-Aligned)
         ================================================================ */}
      <section className="li-editorial-hero-bg relative overflow-hidden border-b border-li-divider">
        {/* Desktop Full-Bleed Architectural Lampung Background Image */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-0 hidden lg:block"
        >
          <Image
            src="/images/hero-lampung-siger.webp"
            alt=""
            width={1200}
            height={670}
            priority
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC] via-[#F5F8FC]/92 via-44% to-[#F5F8FC]/10" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#F5F8FC] via-[#F5F8FC]/65 to-transparent" />
        </div>

        <Container className="relative z-10 pb-14 pt-10 md:pb-20 md:pt-14 lg:pb-24 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Editorial Headline, Supporting Copy & Primary Actions */}
            <div className="lg:col-span-6">
              <h1 className="li-hero-heading li-hero-title text-balance">
                Memahami Kesenjangan Pembangunan di Seluruh Lampung
              </h1>

              <p className="li-hero-desc mt-5 max-w-xl text-base leading-relaxed text-li-text sm:text-lg">
                Platform analisis independen berbasis data resmi BPS untuk
                membaca arah kemiskinan, pendidikan, dan kesehatan pada 15
                kabupaten/kota Provinsi Lampung periode {firstYear}–{latestYear}.
              </p>

              <div className="li-hero-actions mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/analisis-data/#kesenjangan-antarwilayah"
                  prefetch={false}
                  className="li-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-li-navy px-6 text-sm font-semibold text-li-inverse shadow-li-2 hover:bg-li-navy-hover"
                >
                  <span>Baca Analisis Kesenjangan</span>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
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
                  href="/peta-interaktif/"
                  prefetch={false}
                  className="li-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-li-border-strong bg-li-surface/95 px-6 text-sm font-semibold text-li-navy shadow-li-1 hover:border-li-navy hover:bg-li-surface"
                >
                  <span>Lihat Peta Interaktif</span>
                </Link>
              </div>

              <p className="li-hero-meta mt-6 text-xs font-medium text-li-secondary tabular-nums">
                Data resmi BPS tervalidasi ({firstYear}–{latestYear}) ·{" "}
                <strong className="font-semibold text-li-navy">
                  {summary.totalObservations}
                </strong>{" "}
                observasi ·{" "}
                <strong className="font-semibold text-li-navy">
                  {summary.regionCount}
                </strong>{" "}
                kab/kota ({regencyCount} kabupaten, {cityCount} kota)
              </p>
            </div>

            {/* Mobile & Tablet Framed Lampung Editorial Visual */}
            <div className="li-hero-media lg:hidden">
              <div className="overflow-hidden rounded-2xl border border-li-border bg-li-surface shadow-li-2">
                <Image
                  src="/images/hero-lampung-siger.webp"
                  alt="Menara Siger dan lanskap Teluk Lampung, Provinsi Lampung"
                  width={1200}
                  height={670}
                  priority
                  className="aspect-video w-full object-cover object-right"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ================================================================
          FLOATING WHITE KPI OVERVIEW STRIP (4 Real BPS Statistics Cards)
         ================================================================ */}
      <Container className="relative z-20 -mt-8 md:-mt-12">
        <div
          aria-label="Ringkasan statistik utama Provinsi Lampung tahun 2025"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {indicatorSummaries.map(({ def, cardMeta, latestStats, meanChange }, idx) => {
            const isPositiveDelta =
              meanChange !== null &&
              (def.id === "kemiskinan" ? meanChange < 0 : meanChange > 0);
            const staggerClass =
              idx === 0
                ? "li-hero-card-0"
                : idx === 1
                  ? "li-hero-card-1"
                  : "li-hero-card-2";
            return (
              <Link
                key={def.id}
                href={cardMeta.href}
                prefetch={false}
                className={`${staggerClass} group flex items-start gap-3.5 rounded-2xl border border-li-border bg-li-surface p-5 shadow-li-2 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-li-blue hover:shadow-li-3`}
              >
                <span
                  className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl ${cardMeta.iconBg} ${cardMeta.iconFg}`}
                >
                  <SectorIcon kind={def.id} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-2xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-[1.65rem]">
                    {latestStats?.mean !== null && latestStats !== null
                      ? formatIndicatorValue(latestStats.mean, def.id)
                      : "—"}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-li-text">
                    {cardMeta.plainLabel}{" "}
                    <span className="font-normal text-li-secondary tabular-nums">
                      ({latestYear})
                    </span>
                  </p>
                  {meanChange !== null && (
                    <p
                      className={`mt-1 text-xs font-semibold tabular-nums ${
                        isPositiveDelta ? "text-li-green-text" : "text-li-amber-text"
                      }`}
                    >
                      {formatIndicatorChange(meanChange, def.id, 2)}{" "}
                      <span className="font-normal text-li-secondary">
                        ({firstYear}–{latestYear})
                      </span>
                    </p>
                  )}
                </div>
              </Link>
            );
          })}

          {/* 4th Card: Real Verified Regional & Observation Coverage */}
          <Link
            href="/metodologi/"
            prefetch={false}
            className="li-hero-card-3 group flex items-start gap-3.5 rounded-2xl border border-li-border bg-li-surface p-5 shadow-li-2 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-li-blue hover:shadow-li-3"
          >
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-li-soft-blue text-li-navy">
              <SectorIcon kind="cakupan" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-heading text-2xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-[1.65rem]">
                {summary.regionCount} Wilayah
              </p>
              <p className="mt-1.5 text-xs font-semibold text-li-text">
                Cakupan Data BPS{" "}
                <span className="font-normal text-li-secondary tabular-nums">
                  ({firstYear}–{latestYear})
                </span>
              </p>
              <p className="mt-1 text-xs font-semibold text-li-blue-text tabular-nums">
                {summary.totalObservations} observasi ·{" "}
                <span className="font-normal text-li-secondary">
                  8 gerbang lolos
                </span>
              </p>
            </div>
          </Link>
        </div>

        <p className="mt-3 text-center text-xs text-li-secondary sm:text-left">
          Rata-rata 3 indikator di atas merupakan rata-rata aritmetika sederhana{" "}
          {summary.regionCount} kabupaten/kota dari dataset BPS tervalidasi
          (bukan agregat provinsi berbobot penduduk).
        </p>
      </Container>

      <Container>
        {/* ================================================================
            PERTANYAAN ANALISIS — Core Development Intelligence Anchor (Tugas 1)
           ================================================================ */}
        <Section
          id="pertanyaan-analisis"
          spacing="md"
          animate={false}
        >
          <Card accent="navy" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">Pertanyaan Analisis</Badge>
                <Badge variant="neutral">
                  15 Kab/Kota · {firstYear}–{latestYear}
                </Badge>
              </div>
              <span className="text-[11px] font-medium text-li-secondary">
                Analisis independen · Bukan situs resmi BPS/pemerintah daerah
              </span>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-heading text-xl font-extrabold leading-snug tracking-tight text-li-navy sm:text-2xl">
                Apakah kesenjangan antarwilayah di Lampung (kemiskinan,
                pendidikan, kesehatan) menyempit atau melebar pada 2021–2025,
                dan wilayah mana yang tertinggal di ketiga dimensi sekaligus?
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-li-secondary">
                Disusun bagi warga, jurnalis, peneliti, dan perencana daerah di
                Provinsi Lampung agar pola perbedaan antarwilayah dapat dibaca
                secara jernih, terverifikasi, dan bebas klaim berlebihan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4 text-xs leading-relaxed text-li-text">
                <p className="font-heading text-xs font-bold uppercase tracking-wide text-li-blue-text">
                  1. Arah Kesenjangan 2021–2025 (Gap &amp; CV)
                </p>
                <p className="mt-1.5">
                  Selisih tertinggi–terendah penduduk miskin menyempit dari{" "}
                  <strong className="font-semibold text-li-navy tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.kemiskinan.gap2021, 2)}
                  </strong>{" "}
                  menjadi{" "}
                  <strong className="font-semibold text-li-navy tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.kemiskinan.gap2025, 2)} pp
                  </strong>
                  , namun koefisien variasi relatif naik (
                  <span className="tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.kemiskinan.cv2021, 2)}% →{" "}
                    {formatIdNumber(derived.disparity.indicators.kemiskinan.cv2025, 2)}%
                  </span>
                  ). Gap rata-rata lama sekolah tetap{" "}
                  <strong className="font-semibold text-li-navy tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.rls.gap2025, 2)} tahun
                  </strong>{" "}
                  (perubahan 0,00 tahun; CV turun{" "}
                  <span className="tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.rls.cv2021, 2)}% →{" "}
                    {formatIdNumber(derived.disparity.indicators.rls.cv2025, 2)}%
                  </span>
                  ), sedangkan kesenjangan umur harapan hidup melebar baik dari
                  gap (
                  <span className="tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.uhh.gap2021, 2)} →{" "}
                    {formatIdNumber(derived.disparity.indicators.uhh.gap2025, 2)} tahun
                  </span>
                  ) maupun CV (
                  <span className="tabular-nums">
                    {formatIdNumber(derived.disparity.indicators.uhh.cv2021, 2)}% →{" "}
                    {formatIdNumber(derived.disparity.indicators.uhh.cv2025, 2)}%
                  </span>
                  ).
                </p>
              </div>

              <div className="rounded-xl border border-li-warning-border bg-li-warning-bg/40 p-4 text-xs leading-relaxed text-li-text">
                <p className="font-heading text-xs font-bold uppercase tracking-wide text-li-amber-text">
                  2. Tipologi Tiga Dimensi Tahun 2025 (Basis Median)
                </p>
                <p className="mt-1.5">
                  Terdapat{" "}
                  <strong className="font-semibold text-li-navy">
                    {derived.typology2025.counts.threeDimensions} kabupaten
                  </strong>{" "}
                  —{" "}
                  <strong className="font-semibold text-li-navy">
                    {derived.typology2025.categories.threeDimensions.join(" dan ")}
                  </strong>{" "}
                  — yang tercatat sebagai{" "}
                  <em>wilayah dengan tantangan pada tiga dimensi indikator</em>{" "}
                  sekaligus (penduduk miskin &gt;{" "}
                  <span className="tabular-nums">
                    {formatIdNumber(derived.typology2025.medians.kemiskinan, 2)}%
                  </span>
                  , lama sekolah &lt;{" "}
                  <span className="tabular-nums">
                    {formatIdNumber(derived.typology2025.medians.rls, 2)} tahun
                  </span>
                  , umur harapan hidup &lt;{" "}
                  <span className="tabular-nums">
                    {formatIdNumber(derived.typology2025.medians.uhh, 2)} tahun
                  </span>
                  ). Secara keseluruhan,{" "}
                  <strong className="font-semibold text-li-navy">
                    {derived.typology2025.counts.atLeastTwoDimensions} dari 15 wilayah
                  </strong>{" "}
                  menghadapi tantangan minimal pada dua dimensi.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-li-border-soft pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] leading-relaxed text-li-secondary">
                {derived.attributionLabel}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/analisis-data/#kesenjangan-antarwilayah"
                  prefetch={false}
                  className="li-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-li-navy px-4 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
                >
                  Lihat Kesenjangan, Konvergensi &amp; Tipologi →
                </Link>
              </div>
            </div>
          </Card>
        </Section>

        <Divider />

        {/* ================================================================
            DATA EXPLORATION SECTION (4 Editorial Exploration Cards)
           ================================================================ */}
        <Section
          id="eksplorasi-data"
          title="Eksplorasi Data"
          description="Telusuri temuan utama dari berbagai dimensi pembangunan Provinsi Lampung — mulai dari peta koroplet spasial hingga indikator sektoral."
          spacing="md"
          animate={false}
          animateHeader
        >
          <StaggerGroup variant="media" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {explorationCards.map((card, idx) => (
              <StaggerItem key={card.key} index={idx} stepMs={105}>
                <Link
                  href={card.href}
                  prefetch={false}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-li-border bg-li-surface shadow-li-1 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-li-blue hover:shadow-li-2"
                >
                  <div className="relative h-32 w-full overflow-hidden border-b border-li-border-soft">
                    <ExplorationCardGraphic kind={card.key} />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="li-h3 transition-colors group-hover:text-li-blue-text">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-li-secondary">
                        {card.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-li-border-soft pt-3 text-xs">
                      <span className="truncate font-semibold text-li-navy tabular-nums">
                        {card.previewMetric}
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 font-bold text-li-blue-text transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Section>

        <Divider />

        {/* ================================================================
            SECTORAL DASHBOARD PREVIEW (3 White Cards + Real Sparklines)
           ================================================================ */}
        <Section
          id="ringkasan-indikator"
          title="Dashboard Sektoral"
          description={`Analisis mendalam per sektor pembangunan lintas ${summary.regionCount} kabupaten/kota periode ${firstYear}–${latestYear} berdasarkan dataset BPS tervalidasi.`}
          action={
            <Link
              href="/analisis-data/"
              prefetch={false}
              className="li-pressable inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-li-border-strong bg-li-surface px-4 text-xs font-semibold text-li-navy shadow-li-1 hover:border-li-navy hover:bg-li-surface-muted"
            >
              <span>Analisis Lintas Sektor</span>
              <span aria-hidden="true">→</span>
            </Link>
          }
          spacing="md"
          animate={false}
        >
          {years.length === 0 ? (
            <EmptyState
              title="Data indikator belum tersedia"
              description="Cakupan tahun observasi tidak ditemukan pada lapisan data."
            />
          ) : (
            <StaggerGroup className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {indicatorSummaries.map(
                (
                  {
                    def,
                    cardMeta,
                    latestStats,
                    meanChange,
                    minRec,
                    maxRec,
                    annualMeanSeries,
                  },
                  idx
                ) => {
                  const isFavorable =
                    meanChange !== null &&
                    (def.id === "kemiskinan" ? meanChange < 0 : meanChange > 0);
                  return (
                    <StaggerItem key={def.id} index={idx} stepMs={95}>
                      <Card
                        as="article"
                        variant="interactive"
                        padding="lg"
                        className="flex h-full flex-col justify-between gap-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${cardMeta.iconBg} ${cardMeta.iconFg}`}
                              >
                                <SectorIcon kind={def.id} />
                              </span>
                              <div>
                                <h3 className="li-h3">{cardMeta.plainLabel}</h3>
                                <p className="text-[11px] font-medium text-li-secondary">
                                  {cardMeta.methodologyTag}
                                </p>
                              </div>
                            </div>
                            <Badge variant="neutral" className="tabular-nums">
                              {latestYear}
                            </Badge>
                          </div>

                          <div className="mt-5 flex items-end justify-between gap-3">
                            <div>
                              <p className="li-numeric">
                                {latestStats?.mean !== null &&
                                latestStats !== null
                                  ? formatIndicatorValue(
                                      latestStats.mean,
                                      def.id
                                    )
                                  : "Tidak tersedia"}
                              </p>
                              {meanChange !== null && (
                                <p
                                  className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                                    isFavorable
                                      ? "bg-li-green-soft text-li-green-text"
                                      : "bg-li-amber-soft text-li-amber-text"
                                  }`}
                                >
                                  <span>
                                    {formatIndicatorChange(
                                      meanChange,
                                      def.id,
                                      2
                                    )}
                                  </span>
                                  <span className="font-normal text-li-secondary">
                                    ({firstYear}–{latestYear})
                                  </span>
                                </p>
                              )}
                            </div>

                            {annualMeanSeries.length >= 2 && (
                              <div className="shrink-0">
                                <MiniSparkline
                                  variant="compact"
                                  series={annualMeanSeries}
                                  strokeColor={cardMeta.sparkStroke}
                                  ariaLabel={`Tren rata-rata ${def.shortLabel} ${firstYear} sampai ${latestYear}`}
                                />
                              </div>
                            )}
                          </div>

                          <p className="mt-3.5 text-xs leading-relaxed text-li-secondary">
                            {cardMeta.shortDescription}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {minRec && maxRec && (
                            <dl className="grid grid-cols-2 gap-2.5 rounded-xl border border-li-border-soft bg-li-canvas p-3 text-xs">
                              <div>
                                <dt className="text-[11px] font-medium text-li-secondary">
                                  Terendah ({latestYear})
                                </dt>
                                <dd className="mt-0.5 font-semibold text-li-navy tabular-nums">
                                  {minRec.kabupaten_kota}
                                </dd>
                                <dd className="text-[11px] font-semibold text-li-blue-text tabular-nums">
                                  {formatIndicatorValue(
                                    minRec.nilai,
                                    def.id,
                                    minRec.rawValuePrecision
                                  )}
                                </dd>
                              </div>
                              <div className="border-l border-li-divider pl-2.5">
                                <dt className="text-[11px] font-medium text-li-secondary">
                                  Tertinggi ({latestYear})
                                </dt>
                                <dd className="mt-0.5 font-semibold text-li-navy tabular-nums">
                                  {maxRec.kabupaten_kota}
                                </dd>
                                <dd className="text-[11px] font-semibold text-li-blue-text tabular-nums">
                                  {formatIndicatorValue(
                                    maxRec.nilai,
                                    def.id,
                                    maxRec.rawValuePrecision
                                  )}
                                </dd>
                              </div>
                            </dl>
                          )}

                          <Link
                            href={cardMeta.href}
                            prefetch={false}
                            className="li-pressable inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-li-navy px-4 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
                          >
                            <span>Lihat Detail {def.shortLabel}</span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </Card>
                    </StaggerItem>
                  );
                }
              )}
            </StaggerGroup>
          )}

          <ScrollReveal delayMs={100} className="mt-5">
            <Alert variant="info" title="Catatan Metodologi Statistik">
              {APPROVED_EDA_REFERENCE.simpleMeanNotice}
            </Alert>
          </ScrollReveal>
        </Section>

        <Divider />

        {/* ================================================================
            INSIGHT & RECOMMENDATIONS ("Dari Data ke Insight, ke Solusi")
           ================================================================ */}
        <Section
          id="insight-dan-solusi"
          title="Dari Data ke Insight, Dari Insight ke Solusi"
          description="Sintesis temuan utama pembangunan Provinsi Lampung 2021–2025 beserta rekomendasi prioritas berbasis bukti data BPS tervalidasi."
          spacing="md"
          animate={false}
        >
          <InsightsAndRecommendations mode="compact" />
        </Section>

        <Divider />

        {/* ================================================================
            QUICK REGION EXPLORER (15 Kabupaten/Kota Interactive Finder)
           ================================================================ */}
        <Section
          id="jelajahi-wilayah"
          title={`Eksplorasi Cepat ${summary.regionCount} Kabupaten/Kota`}
          description={`Pilih salah satu dari ${regencyCount} kabupaten dan ${cityCount} kota di Provinsi Lampung untuk memeriksa capaian ${latestYear}, perubahan ${firstYear}–${latestYear}, lalu buka langsung di Peta Interaktif atau Pembanding Wilayah.`}
          spacing="md"
        >
          <QuickRegionExplorer profiles={quickRegionProfiles} />
        </Section>

        {/* Source Attribution & Transparency */}
        <Section spacing="sm">
          <DataSourceNote includeWilkerstatDisclaimer />
        </Section>
      </Container>
    </>
  );
}
