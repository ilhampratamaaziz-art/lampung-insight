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
import { SITE_IDENTITY } from "@/config/site.config";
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
  title: "Beranda — Satu Provinsi, 15 Realitas",
  description:
    "Interactive Regional Development Dashboard berbasis data resmi BPS untuk menganalisis kesejahteraan masyarakat melalui indikator kemiskinan, pendidikan (RLS), dan kesehatan (UHH) di 15 kabupaten/kota Provinsi Lampung periode 2021–2025.",
  pathname: "/",
  keywords: [
    "Satu Provinsi 15 Realitas",
    "Interactive Regional Development Dashboard",
    "kesejahteraan masyarakat Lampung",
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
      "Perkiraan rata-rata lama hidup sejak lahir berdasarkan mortalitas wilayah (metode SP2020).",
    methodologyTag: "Metode SP2020 · Data resmi BPS",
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
const EXPLORATION_MEDIA: Record<
  "peta" | "kemiskinan" | "rls" | "uhh",
  { readonly src: string; readonly alt: string; readonly objectPosition?: string }
> = {
  peta: {
    src: "/images/eksplorasi-peta-lampung.webp",
    alt: "Tangkapan layar peta sebaran wilayah interaktif 15 kabupaten/kota Provinsi Lampung pada Lampung Insight",
    objectPosition: "object-center",
  },
  kemiskinan: {
    src: "/images/eksplorasi-kemiskinan.webp",
    alt: "Dokumentasi permukiman padat di tepi saluran air di Jakarta sebagai ilustrasi konteks sosial-ekonomi",
    objectPosition: "object-[50%_35%]",
  },
  rls: {
    src: "/images/eksplorasi-pendidikan.webp",
    alt: "Siswa SMA Xaverius Bandar Lampung di lingkungan sekolah",
    objectPosition: "object-[50%_60%]",
  },
  uhh: {
    src: "/images/eksplorasi-kesehatan.webp",
    alt: "Fasilitas kesehatan Puskesmas Rawat Inap Kecamatan Sidomulyo, Kabupaten Lampung Selatan",
    objectPosition: "object-center",
  },
};

function ExplorationCardGraphic({
  kind,
}: {
  readonly kind: "peta" | "kemiskinan" | "rls" | "uhh";
}) {
  const media = EXPLORATION_MEDIA[kind];
  return (
    <Image
      src={media.src}
      alt={media.alt}
      width={800}
      height={480}
      className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${media.objectPosition ?? "object-center"}`}
    />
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
        "Peta sebaran warna 15 kabupaten/kota Provinsi Lampung dengan pengelompokan 5 kelas.",
      previewMetric: `Peta ${latestYear} · 15 Wilayah`,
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
        "Perkembangan Umur Harapan Hidup Saat Lahir (SP2020) dan dinamika selisih antarwilayah.",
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
        <span className="sr-only">
          Latar visual menampilkan Menara Siger dan lanskap Teluk Lampung, Provinsi Lampung.
        </span>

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

        {/* Mobile & Tablet Unified Atmospheric Lampung Background Image */}
        <div
          aria-hidden="true"
          className="li-hero-backdrop pointer-events-none absolute inset-x-0 top-0 h-87.5 md:inset-0 md:h-auto lg:hidden"
        >
          <Image
            src="/images/hero-lampung-siger.webp"
            alt=""
            width={1200}
            height={670}
            priority
            className="h-full w-full object-cover object-[78%_48%] md:object-right"
          />
          {/* Mobile: top-right Siger horizon seamlessly melts leftward and downward into readable luminous mist */}
          <div className="absolute inset-0 bg-linear-to-r from-[#F5F8FC]/94 via-[#F5F8FC]/76 via-52% to-[#F5F8FC]/18 md:hidden" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-[#F5F8FC] via-[#F5F8FC]/78 to-transparent md:hidden" />
          {/* Tablet (md): unified right-bleed composition aligned with desktop */}
          <div className="hidden md:block md:absolute md:inset-0 md:bg-linear-to-r md:from-[#F5F8FC] md:via-[#F5F8FC]/90 md:via-50% md:to-[#F5F8FC]/12" />
          <div className="hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:h-24 md:bg-linear-to-t md:from-[#F5F8FC] md:via-[#F5F8FC]/70 md:to-transparent" />
        </div>

        <Container className="relative z-10 pb-14 pt-12 sm:pt-14 md:pb-20 md:pt-14 lg:pb-24 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Editorial Brand Category, Primary Headline, Copy & Dashboard Actions */}
            <div className="md:max-w-[60%] lg:col-span-6 lg:max-w-none">
              <p className="li-hero-eyebrow mb-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-li-info-border bg-li-soft-blue px-3 py-1 text-[11px] leading-snug font-semibold text-li-navy shadow-li-0 sm:rounded-full sm:text-xs">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-li-navy"
                />
                <span>
                  {SITE_IDENTITY.name} · {SITE_IDENTITY.category}
                </span>
              </p>

              <h1 className="li-hero-heading li-hero-title text-balance">
                {SITE_IDENTITY.headline}
              </h1>

              <p className="li-hero-desc mt-4 max-w-xl text-base leading-relaxed text-li-text sm:text-lg">
                Ringkasan independen dari data resmi BPS untuk membaca arah dan
                kesenjangan kemiskinan, pendidikan (RLS), serta kesehatan (UHH)
                di {summary.regionCount} kabupaten/kota Provinsi Lampung periode{" "}
                {firstYear}–{latestYear}.
              </p>

              <p className="li-hero-desc mt-3 max-w-xl border-l-2 border-li-warning-border pl-3 text-xs leading-relaxed font-semibold text-li-navy sm:text-sm">
                {SITE_IDENTITY.competitionSubtheme}
              </p>

              <div className="li-hero-actions mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/analisis-data/#kesenjangan-antarwilayah"
                  prefetch={false}
                  className="li-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-li-navy px-6 text-sm font-semibold text-li-inverse shadow-li-2 hover:bg-li-navy-hover"
                >
                  <span>Jelajahi Dashboard Analisis</span>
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
                Data resmi BPS sudah diperiksa kelengkapan dan konsistensinya (
                {firstYear}–{latestYear}) ·{" "}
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
          </div>
        </Container>
      </section>

      {/* ================================================================
          FLOATING WHITE KPI OVERVIEW STRIP (4 Real BPS Statistics Cards)
         ================================================================ */}
      <Container className="relative z-20 -mt-8 md:-mt-12">
        <section
          aria-labelledby="tentang-dashboard-heading"
          className="mb-4 rounded-2xl border border-li-border bg-li-surface/96 px-5 py-4 shadow-li-2 backdrop-blur-xs"
        >
          <h2
            id="tentang-dashboard-heading"
            className="font-heading text-xs font-bold uppercase tracking-wide text-li-blue-text"
          >
            Tentang Dashboard ini
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-li-text sm:text-sm">
            Lampung Insight adalah dashboard publik independen (bukan situs
            resmi BPS) yang menyajikan data kesejahteraan masyarakat Provinsi
            Lampung pada 15 kabupaten/kota periode 2021–2025 dari sumber resmi
            Badan Pusat Statistik (BPS). Dashboard ini disusun untuk warga,
            jurnalis, peneliti, dan perencana daerah yang ingin memahami
            perkembangan kemiskinan, pendidikan, dan kesehatan antardaerah
            secara terbuka. Di sini Anda dapat melihat peta wilayah tahun 2025,
            membandingkan capaian antarwilayah, dan membaca temuan utama beserta
            rujukan awalnya.
          </p>
        </section>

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
                  8 tahap pemeriksaan
                </span>
              </p>
            </div>
          </Link>
        </div>

        <p className="mt-3 text-center text-xs leading-relaxed text-li-secondary sm:text-left">
          Rata-rata 3 indikator di atas merupakan rata-rata sederhana{" "}
          {summary.regionCount} kabupaten/kota (bukan agregat provinsi berbobot
          penduduk); teks perubahan hijau menandakan perbaikan (kemiskinan turun
          dalam satuan <strong className="font-semibold text-li-navy">pp</strong>
          /persentase poin; RLS &amp; UHH naik dalam tahun), dan seluruh hasil
          merupakan rujukan awal dari data BPS, bukan keputusan resmi.{" "}
          <Link
            href="/metodologi/#keterbatasan-data"
            prefetch={false}
            className="font-semibold text-li-blue-text hover:text-li-navy hover:underline"
          >
            Lihat batasan lengkap →
          </Link>
        </p>

        {/* Compact 3-Step Onboarding Strip for First-Time Visitors */}
        <nav
          aria-label="Panduan tiga langkah membaca Lampung Insight"
          className="mt-4 rounded-2xl border border-li-border border-l-4 border-l-li-warning-border bg-li-surface px-4 py-3 shadow-li-1"
        >
          <p className="font-heading text-xs font-bold text-li-navy">
            Baru membuka dashboard ini? Ikuti 3 langkah singkat:
          </p>
          <ol className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <li>
              <Link
                href="/peta-interaktif/"
                prefetch={false}
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-canvas px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-blue hover:bg-li-soft-blue/40 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-li-navy text-[11px] font-bold text-li-inverse tabular-nums">
                  1
                </span>
                <span>
                  Pilih kabupaten/kota di{" "}
                  <strong className="font-semibold text-li-navy">
                    Peta Interaktif
                  </strong>
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/analisis-data/"
                prefetch={false}
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-canvas px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-blue hover:bg-li-soft-blue/40 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-li-navy text-[11px] font-bold text-li-inverse tabular-nums">
                  2
                </span>
                <span>
                  Lihat tren &amp; kesenjangan di{" "}
                  <strong className="font-semibold text-li-navy">
                    Analisis Data
                  </strong>
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="#insight-dan-solusi"
                prefetch={false}
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-canvas px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-blue hover:bg-li-soft-blue/40 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-li-navy text-[11px] font-bold text-li-inverse tabular-nums">
                  3
                </span>
                <span>
                  Baca{" "}
                  <strong className="font-semibold text-li-navy">
                    Insight &amp; Rekomendasi
                  </strong>
                </span>
              </Link>
            </li>
          </ol>
        </nav>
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
              <p className="max-w-3xl text-sm font-medium leading-relaxed text-li-navy">
                Antara 2021 dan 2025, selisih kemiskinan antardaerah menyempit
                (12,09 ke 9,86 poin persentase), selisih lama sekolah
                tertinggi–terendah bertahan di 3,89 tahun, dan selisih umur
                harapan hidup melebar (1,33 ke 1,70 tahun).
              </p>
              <p className="max-w-3xl text-sm leading-relaxed text-li-secondary">
                Disusun bagi warga, jurnalis, peneliti, dan perencana daerah di
                Provinsi Lampung agar pola perbedaan antarwilayah dapat dibaca
                secara jernih, bersumber dari BPS, dan bebas klaim berlebihan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4 text-xs leading-relaxed text-li-text">
                <p className="font-heading text-xs font-bold uppercase tracking-wide text-li-blue-text">
                  1. Perubahan Selisih Antarwilayah 2021–2025 (Gap &amp; CV)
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
          description="Telusuri temuan utama dari berbagai dimensi pembangunan Provinsi Lampung — mulai dari peta sebaran wilayah hingga rincian per sektor."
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
                  <div className="relative aspect-16/10 w-full overflow-hidden border-b border-li-border-soft bg-li-surface-muted">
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
          <p className="mt-3 text-[11px] leading-relaxed text-li-muted">
            Kredit media: Peta sebaran wilayah dari tangkapan layar aplikasi Lampung Insight; foto Kemiskinan oleh Jonathan McIntosh (
            <a
              href="https://commons.wikimedia.org/wiki/File:Jakarta_slumlife31.JPG"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-li-navy"
            >
              Wikimedia Commons
            </a>
            ,{" "}
            <a
              href="https://creativecommons.org/licenses/by/2.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-li-navy"
            >
              CC BY 2.0
            </a>
            , dipotong dan diubah menjadi WebP); foto Pendidikan (Tian x-way, Bandar Lampung) dan Kesehatan (Sidomulyo, Lampung Selatan) via Wikimedia Commons (CC BY-SA 4.0).
          </p>
        </Section>

        <Divider />

        {/* ================================================================
            SECTORAL DASHBOARD PREVIEW (3 White Cards + Real Sparklines)
           ================================================================ */}
        <Section
          id="ringkasan-indikator"
          title="Dashboard Sektoral"
          description={`Rincian perkembangan tiap sektor lintas ${summary.regionCount} kabupaten/kota periode ${firstYear}–${latestYear} dari data resmi BPS.`}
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
          description={`Sintesis temuan utama kesejahteraan masyarakat Provinsi Lampung ${firstYear}–${latestYear} (kemiskinan, pendidikan, dan kesehatan) beserta rekomendasi prioritas dari data resmi BPS.`}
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
