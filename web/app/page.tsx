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
  PageIntro,
  QuickRegionExplorer,
  type QuickRegionProfile,
} from "@/components/pages";
import { APPROVED_EDA_REFERENCE } from "@/config/approved-eda.config";
import { SITE_IDENTITY } from "@/config/site.config";
import { INDICATOR_SPARK_COLORS } from "@/lib/charts/chart-theme";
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
  title:
    "Satu Provinsi, 15 Realitas — Kesenjangan Kemiskinan, Pendidikan, dan Kesehatan di 15 Kabupaten/Kota Lampung, 2021–2025",
  description:
    "Kesenjangan Kemiskinan, Pendidikan, dan Kesehatan di 15 Kabupaten/Kota Lampung, 2021–2025. Dashboard independen (bukan situs resmi BPS) berbasis 225 observasi data resmi BPS.",
  pathname: "/",
  keywords: [
    "SigerScope",
    "Satu Provinsi 15 Realitas",
    "Regional Development Intelligence",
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
    sparkStroke: INDICATOR_SPARK_COLORS.kemiskinan,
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
    sparkStroke: INDICATOR_SPARK_COLORS.rls,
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
    sparkStroke: INDICATOR_SPARK_COLORS.uhh,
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
    alt: "Tangkapan layar peta sebaran wilayah interaktif 15 kabupaten/kota Provinsi Lampung pada SigerScope",
    objectPosition: "object-center",
  },
  kemiskinan: {
    src: "/images/sigerscope-card-kemiskinan.webp",
    alt: "Panorama kawasan permukiman warga dengan kondisi beragam dan infrastruktur perkotaan serta pesisir di Bandar Lampung, Provinsi Lampung",
    objectPosition: "object-center",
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
          HERO SECTION — Unified Editorial Right-Bleed Banner
         ================================================================ */}
      <PageIntro
        title={
          SITE_IDENTITY.headline.includes("15 Realitas.") ? (
            <>
              Satu Provinsi,{" "}
              <span className="li-hero-emphasis text-li-navy">
                15 Realitas.
              </span>
            </>
          ) : (
            SITE_IDENTITY.headline
          )
        }
        description={`Kesenjangan Kemiskinan, Pendidikan, dan Kesehatan di ${summary.regionCount} Kabupaten/Kota Lampung, ${firstYear}–${latestYear}. Ringkasan independen berbasis ${summary.totalObservations} observasi data resmi BPS.`}
        accent="navy"
        showYearBadge={false}
        heroArtwork={{
          src: "/images/sigerscope-hero-beranda.webp",
          alt: "Latar visual menampilkan Menara Siger di perbukitan Bakauheni dan kapal feri di perairan Selat Sunda, Provinsi Lampung.",
          layout: "backdrop",
          objectPosition: "object-[right_65%]",
          mobileObjectPosition: "object-[80%_52%]",
          mobileBlend: "right-subject",
        }}
        ctaLink={{
          href: "/analisis-data/#kesenjangan-antarwilayah",
          label: "Jelajahi Dashboard Analisis",
        }}
        secondaryCtaLink={{
          href: "/peta-interaktif/",
          label: "Lihat Peta Interaktif",
        }}
      />

      {/* ================================================================
          WHITE KPI OVERVIEW STRIP (4 Real BPS Statistics Cards)
         ================================================================ */}
      <Container className="relative z-20 mt-4 md:mt-5">
        <section
          aria-labelledby="tentang-dashboard-heading"
          className="relative mb-3.5 overflow-hidden rounded-2xl border border-li-border bg-li-surface px-5 pt-4 pb-3.5 shadow-li-2"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2.5px] bg-[linear-gradient(90deg,var(--li-gold-accent)_0%,var(--li-gold-on-dark)_42%,transparent_100%)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="tentang-dashboard-heading"
              className="li-kicker"
            >
              Tentang Dashboard ini
            </h2>
            <span className="font-mono text-[11px] font-medium text-li-muted tabular-nums">
              {summary.totalObservations} Data · {summary.regionCount} Kab/Kota ({regencyCount} Kab, {cityCount} Kota) · {firstYear}–{latestYear} · Data Resmi BPS
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-li-text sm:text-[13.5px]">
            SigerScope adalah dashboard publik independen (bukan situs
            resmi BPS) pada subtema <strong>Sosial dan Kependudukan</strong>.
            Platform ini menyajikan data BPS 2021–2025 untuk 15 kabupaten/kota
            di Lampung agar warga, jurnalis, peneliti, dan perencana daerah mudah
            memantau perkembangan kemiskinan, pendidikan, dan kesehatan melalui
            peta, perbandingan wilayah, serta temuan utama.
          </p>
          <div className="mt-3 rounded-xl border border-li-info-border/70 bg-li-soft-blue/40 px-4 py-3 text-xs leading-relaxed text-li-text sm:text-[13px]">
            <strong className="font-semibold text-li-navy">
              Mengapa Kesenjangan Antarwilayah Penting untuk Perencanaan Daerah?
            </strong>{" "}
            Angka rata-rata provinsi sering menutupi perbedaan tajam antardaerah,
            sehingga kebijakan satu ukuran untuk semua berisiko tidak tepat sasaran.
            Pada data BPS 2025, persentase penduduk miskin di Lampung Utara (15,78%)
            tercatat 2,67 kali lebih tinggi daripada Mesuji (5,92%), sementara enam
            kabupaten masih mencatat rata-rata lama sekolah di bawah 8 tahun. Pada
            aspek kesehatan, selisih umur harapan hidup tertinggi–terendah justru
            melebar setiap tahun dari 1,33 tahun (2021) menjadi 1,70 tahun (2025),
            sehingga penentuan prioritas wilayah membutuhkan penelaahan terarah sesuai
            kebutuhan tiap daerah.
          </div>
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
                className={`${staggerClass} li-card-hover-bar group flex h-full flex-col justify-between gap-3 rounded-2xl border border-li-border bg-li-surface p-5 shadow-li-2 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-li-navy/40 hover:shadow-li-3`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${cardMeta.iconBg} ${cardMeta.iconFg}`}
                    >
                      <SectorIcon kind={def.id} />
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full border border-li-border bg-li-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-li-secondary tabular-nums">
                        {latestYear}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs font-bold text-li-navy/45 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-li-navy"
                      >
                        ↗
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-snug font-semibold text-li-navy">
                    {cardMeta.plainLabel}
                  </p>
                  <p className="mt-1.5 font-heading text-2xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-[1.65rem]">
                    {latestStats?.mean !== null && latestStats !== null
                      ? formatIndicatorValue(latestStats.mean, def.id)
                      : "—"}
                  </p>
                </div>
                {meanChange !== null && (
                  <p
                    className={`mt-auto border-t border-li-border-soft pt-2.5 text-xs font-semibold tabular-nums ${
                      isPositiveDelta ? "text-li-green-text" : "text-li-amber-text"
                    }`}
                  >
                    {formatIndicatorChange(meanChange, def.id, 2)}{" "}
                    <span className="font-normal text-li-secondary">
                      ({firstYear}–{latestYear})
                    </span>
                  </p>
                )}
              </Link>
            );
          })}

          {/* 4th Card: Real Verified Regional & Observation Coverage */}
          <Link
            href="/metodologi/"
            prefetch={false}
            className="li-hero-card-3 li-card-hover-bar group flex h-full flex-col justify-between gap-3 rounded-2xl border border-li-border bg-li-surface p-5 shadow-li-2 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-li-navy/40 hover:shadow-li-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-li-gold-border bg-li-gold-soft text-li-navy transition-transform duration-200 group-hover:scale-105">
                  <SectorIcon kind="cakupan" />
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full border border-li-gold-border bg-li-gold-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-li-amber-text tabular-nums">
                    {firstYear}–{latestYear}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-bold text-li-navy/45 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-li-navy"
                  >
                    ↗
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs leading-snug font-semibold text-li-navy">
                Cakupan Data BPS
              </p>
              <p className="mt-1.5 font-heading text-2xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-[1.65rem]">
                {summary.regionCount} Wilayah
              </p>
            </div>
            <p className="mt-auto border-t border-li-border-soft pt-2.5 text-xs font-semibold text-li-blue-text tabular-nums">
              {summary.totalObservations} observasi ·{" "}
              <span className="font-normal text-li-secondary">
                8 tahap pemeriksaan
              </span>
            </p>
          </Link>
        </div>

        <p className="mt-3 text-center text-xs leading-relaxed text-li-secondary sm:text-left">
          Angka ketiga indikator di atas adalah rata-rata sederhana{" "}
          {summary.regionCount} kabupaten/kota (bukan agregat provinsi berbobot
          penduduk). Angka hijau menunjukkan perbaikan (kemiskinan turun dalam{" "}
          <strong className="font-semibold text-li-navy">pp</strong>/poin
          persentase; RLS dan UHH naik dalam tahun)—seluruhnya rujukan awal
          data BPS, bukan keputusan resmi.{" "}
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
          aria-label="Panduan tiga langkah membaca SigerScope"
          className="mt-4 rounded-2xl border border-li-border border-t-2 border-t-li-gold bg-li-surface px-4 py-3.5 shadow-li-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-xs font-bold text-li-navy">
              Baru membuka dashboard ini? Ikuti 3 langkah singkat:
            </p>
            <span className="li-kicker hidden sm:inline">Panduan Eksplorasi</span>
          </div>
          <ol className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <li>
              <Link
                href="/peta-interaktif/"
                prefetch={false}
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-surface-muted px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-navy/35 hover:bg-li-soft-blue/50 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-li-gold-border bg-li-gold-soft font-mono text-[10.5px] font-bold text-li-navy tabular-nums">
                  01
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
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-surface-muted px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-navy/35 hover:bg-li-soft-blue/50 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-li-gold-border bg-li-gold-soft font-mono text-[10.5px] font-bold text-li-navy tabular-nums">
                  02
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
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-li-border-soft bg-li-surface-muted px-3 py-2 text-xs font-medium text-li-text transition-colors hover:border-li-navy/35 hover:bg-li-soft-blue/50 hover:text-li-navy"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-li-gold-border bg-li-gold-soft font-mono text-[10.5px] font-bold text-li-navy tabular-nums">
                  03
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
          <Card padding="lg" className="relative overflow-hidden space-y-5">
            <div aria-hidden="true" className="li-editorial-rule absolute inset-x-0 top-0" />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">Pertanyaan Analisis</Badge>
                <Badge variant="neutral">
                  15 Kab/Kota · {firstYear}–{latestYear}
                </Badge>
              </div>
              <span className="font-mono text-[11px] font-medium text-li-secondary">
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
              <div className="rounded-xl border border-li-border bg-li-surface-muted p-4 text-xs leading-relaxed text-li-text">
                <p className="font-heading text-xs font-bold uppercase tracking-wide text-li-blue-text">
                  1. Perubahan Jarak Antarwilayah 2021–2025
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4">
                  <li>
                    <strong>Kemiskinan:</strong> selisih tertinggi–terendah
                    menyempit dari{" "}
                    <strong className="font-semibold text-li-navy tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.kemiskinan.gap2021, 2)}
                    </strong>{" "}
                    menjadi{" "}
                    <strong className="font-semibold text-li-navy tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.kemiskinan.gap2025, 2)} pp
                    </strong>
                    , tetapi jarak relatif antardaerah masih melebar.
                  </li>
                  <li>
                    <strong>Pendidikan (RLS):</strong> selisih tertinggi–terendah{" "}
                    <strong className="font-semibold text-li-navy tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.rls.gap2025, 2)} tahun
                    </strong>{" "}
                    pada 2021 dan kembali{" "}
                    <span className="tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.rls.gap2025, 2)} tahun
                    </span>{" "}
                    pada 2025, meski sebaran antarwilayah mulai menyempit tipis.
                  </li>
                  <li>
                    <strong>Kesehatan (UHH):</strong> jarak tertinggi–terendah
                    melebar setiap tahun dari{" "}
                    <strong className="font-semibold text-li-navy tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.uhh.gap2021, 2)}
                    </strong>{" "}
                    menjadi{" "}
                    <strong className="font-semibold text-li-navy tabular-nums">
                      {formatIdNumber(derived.disparity.indicators.uhh.gap2025, 2)} tahun
                    </strong>
                    .
                  </li>
                </ul>
                <p className="mt-2.5">
                  <Link
                    href="/analisis-data/#perbandingan-kesenjangan"
                    prefetch={false}
                    className="inline-flex items-center gap-1 font-semibold text-li-blue-text hover:text-li-navy hover:underline"
                  >
                    <span>lihat detail teknis</span>
                    <span aria-hidden="true">→</span>
                  </Link>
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
          kicker="01 · Eksplorasi Spasial & Sektor"
          title="Eksplorasi Data"
          description="Telusuri temuan utama dari berbagai dimensi pembangunan Provinsi Lampung — mulai dari peta sebaran wilayah hingga rincian per sektor."
          spacing="md"
          animate={false}
          animateHeader
        >
          <StaggerGroup variant="media" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {explorationCards.map((card, idx) => (
              <StaggerItem key={card.key} index={idx} stepMs={75}>
                <Link
                  href={card.href}
                  prefetch={false}
                  className="li-card-hover-bar group flex h-full flex-col overflow-hidden rounded-2xl border border-li-border bg-li-surface shadow-li-1 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-li-navy/40 hover:shadow-li-2"
                >
                  <div className="relative aspect-16/10 w-full overflow-hidden border-b border-li-border-soft bg-li-surface-muted">
                    <ExplorationCardGraphic kind={card.key} />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/40 bg-li-navy/82 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white shadow-li-1 backdrop-blur-xs"
                    >
                      {`0${idx + 1}`}
                    </span>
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
                        className="shrink-0 font-bold text-li-blue-text transition-transform duration-200 group-hover:translate-x-1"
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
            Kredit media: Peta sebaran wilayah dari tangkapan layar aplikasi SigerScope; seluruh visual hero halaman dibuat sebagai ilustrasi editorial SigerScope; foto permukiman Bandar Lampung oleh 22Kartika (
            <a
              href="https://commons.wikimedia.org/wiki/File:Bandar_Lampung.JPG"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-li-navy"
            >
              Wikimedia Commons
            </a>
            , CC BY-SA 3.0); foto Pendidikan oleh Tian x-way (Bandar Lampung) dan foto Kesehatan oleh Pemerintah Daerah (Sidomulyo, Lampung Selatan) via Wikimedia Commons (CC BY-SA 4.0).
          </p>
        </Section>

        <Divider />

        {/* ================================================================
            SECTORAL DASHBOARD PREVIEW (3 White Cards + Real Sparklines)
           ================================================================ */}
        <Section
          id="ringkasan-indikator"
          kicker="02 · Kinerja Antarsektor"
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
          surface="panel"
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
                        variant="elevated"
                        padding="lg"
                        className="flex h-full flex-col justify-between gap-5"
                      >
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${cardMeta.iconBg} ${cardMeta.iconFg}`}
                              >
                                <SectorIcon kind={def.id} />
                              </span>
                              <span className="font-mono text-[10.5px] font-semibold text-li-secondary">
                                {cardMeta.methodologyTag}
                              </span>
                            </div>
                            <Badge variant="neutral" className="shrink-0 font-mono tabular-nums">
                              {latestYear}
                            </Badge>
                          </div>

                          <h3 className="mt-3 li-h3 lg:min-h-13">
                            {cardMeta.plainLabel}
                          </h3>

                          <div className="mt-3.5 flex items-end justify-between gap-3">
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
                          {minRec &&
                            maxRec &&
                            minRec.nilai !== null &&
                            maxRec.nilai !== null &&
                            (() => {
                              const minVal = minRec.nilai;
                              const maxVal = maxRec.nilai;
                              const meanVal = latestStats?.mean ?? null;
                              const span = maxVal - minVal;
                              const meanRatio =
                                meanVal !== null && span > 0
                                  ? Math.max(
                                      6,
                                      Math.min(
                                        94,
                                        Math.round(
                                          ((meanVal - minVal) / span) * 100
                                        )
                                      )
                                    )
                                  : 50;
                            return (
                              <div className="space-y-2.5 rounded-xl border border-li-border bg-li-surface-muted p-3 text-xs">
                                <dl className="grid grid-cols-2 gap-2.5">
                                  <div>
                                    <dt className="text-[11px] font-medium text-li-secondary">
                                      Terendah ({latestYear})
                                    </dt>
                                    <dd className="mt-0.5 font-semibold text-li-navy tabular-nums">
                                      {minRec.kabupaten_kota}
                                    </dd>
                                    <dd className="font-mono text-[11px] font-semibold text-li-blue-text tabular-nums">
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
                                    <dd className="font-mono text-[11px] font-semibold text-li-blue-text tabular-nums">
                                      {formatIndicatorValue(
                                        maxRec.nilai,
                                        def.id,
                                        maxRec.rawValuePrecision
                                      )}
                                    </dd>
                                  </div>
                                </dl>
                                <div aria-hidden="true" className="pt-0.5">
                                  <div className="relative h-1.5 w-full rounded-full bg-li-border">
                                    <div
                                      className="h-full rounded-full bg-[linear-gradient(90deg,var(--li-navy-900)_0%,var(--li-blue-600)_100%)] opacity-75"
                                      style={{ width: `${meanRatio}%` }}
                                    />
                                    <span
                                      className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white bg-li-gold shadow-xs"
                                      style={{ left: `${meanRatio}%` }}
                                    />
                                  </div>
                                  <p className="mt-1 flex justify-between font-mono text-[9.5px] text-li-muted">
                                    <span>Min</span>
                                    <span>Posisi Rata-rata</span>
                                    <span>Maks</span>
                                  </p>
                                </div>
                              </div>
                            );
                          })()}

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
          kicker="03 · Temuan Utama & Arah Kebijakan"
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
          kicker="04 · Profil Regional Lampung"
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
