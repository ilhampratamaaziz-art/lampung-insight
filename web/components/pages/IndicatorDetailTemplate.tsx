import { Container, Divider, Section } from "@/components/layout";
import { Card } from "@/components/ui";
import { DeferredIndicatorChartSlots } from "@/components/pages/DeferredChartSlots";
import { AnalyticalStoryFrame } from "@/components/pages/AnalyticalStoryFrame";
import { DataDownloadLinks } from "@/components/pages/DataDownloadLinks";
import { DataSourceNote } from "@/components/pages/DataSourceNote";
import { DataTable } from "@/components/pages/DataTable";
import { IndicatorDefinition } from "@/components/pages/IndicatorDefinition";
import { IndicatorOverview } from "@/components/pages/IndicatorOverview";
import { MethodologyNote } from "@/components/pages/MethodologyNote";
import {
  PageIntro,
  type PageIntroCtaLink,
  type PageIntroHeroPhoto,
} from "@/components/pages/PageIntro";
import { RelatedIndicators } from "@/components/pages/RelatedIndicators";
import { SectionJumpNav } from "@/components/pages/SectionJumpNav";
import {
  APPROVED_EDA_REFERENCE,
  APPROVED_RANKING_NOTES,
} from "@/config/approved-eda.config";
import {
  buildIndicatorTrendData,
  buildRegionalComparisonData,
  buildRegionalGapData,
} from "@/lib/charts";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface IndicatorDetailTemplateProps {
  readonly indicatorId: IndicatorId;
  readonly routeHref: string;
  readonly pageTitle: string;
  readonly breadcrumbLabel: string;
  readonly contextLabel: string;
  readonly pageDescription: string;
  readonly accent: IndicatorAccent;
  readonly periodBadgeLabel: string;
  readonly plainLanguageExplanation: string;
  readonly methodologyPoints: readonly string[];
  readonly regionalComparisonIntro: string;
}

const SECTOR_HERO_CONFIG: Record<
  IndicatorId,
  { readonly photo: PageIntroHeroPhoto; readonly cta: PageIntroCtaLink }
> = {
  kemiskinan: {
    photo: {
      src: "/images/sigerscope-hero-kemiskinan.webp",
      alt: "Panorama kawasan permukiman masyarakat dengan kondisi beragam, rumah warga, perbukitan hijau, dan akses infrastruktur di Bandar Lampung, Provinsi Lampung sebagai konteks sosial-ekonomi",
      objectPosition: "object-[50%_58%]",
      tabletObjectPosition: "md:object-center",
      mobileObjectPosition: "object-[50%_54%]",
      mobileBlend: "top-aperture",
    },
    cta: { href: "#ringkasan-kpi", label: "Jelajahi Data" },
  },
  rls: {
    photo: {
      src: "/images/sigerscope-hero-pendidikan.webp",
      alt: "Ilustrasi editorial halaman sekolah menengah di Indonesia dengan bendera Merah Putih dan pelajar berinteraksi di bawah langit cerah yang merepresentasikan akses dan capaian pendidikan",
      objectPosition: "object-center",
      tabletObjectPosition: "md:object-center",
      mobileObjectPosition: "object-[72%_24%]",
      mobileBlend: "right-subject",
    },
    cta: { href: "#ringkasan-kpi", label: "Jelajahi Data" },
  },
  uhh: {
    photo: {
      src: "/images/sigerscope-hero-kesehatan.webp",
      alt: "Dokter dan pasien berkonsultasi di ruang klinik layanan kesehatan modern Indonesia yang merepresentasikan derajat kesehatan masyarakat",
      objectPosition: "object-[56%_22%]",
      tabletObjectPosition: "md:object-[56%_22%]",
      mobileObjectPosition: "object-[52%_18%]",
      mobileBlend: "top-aperture",
    },
    cta: { href: "#ringkasan-kpi", label: "Lihat Data" },
  },
};

const SECTOR_KPI_PLAIN_SUMMARY: Readonly<Record<IndicatorId, string>> = {
  kemiskinan:
    "Pada 2025, rata-rata kemiskinan 15 wilayah berada di 9,55% (turun dari 12,15% pada 2021), terendah di Mesuji (5,92%) dan tertinggi di Lampung Utara (15,78%).",
  rls:
    "Pada 2025, rata-rata lama sekolah 15 wilayah mencapai 8,54 tahun (naik dari 8,18 tahun pada 2021), dari 7,30 tahun di Mesuji hingga 11,19 tahun di Kota Metro.",
  uhh:
    "Pada 2025, rata-rata umur harapan hidup 15 wilayah mencapai 74,62 tahun (naik dari 73,72 tahun pada 2021), dari 74,16 tahun di Mesuji hingga 75,86 tahun di Kota Metro.",
};

export function IndicatorDetailTemplate({
  indicatorId,
  routeHref,
  pageTitle,
  breadcrumbLabel,
  contextLabel,
  pageDescription,
  accent,
  periodBadgeLabel,
  plainLanguageExplanation,
  methodologyPoints,
  regionalComparisonIntro,
}: IndicatorDetailTemplateProps) {
  const edaRanking = APPROVED_RANKING_NOTES[indicatorId];
  const trendData = buildIndicatorTrendData(indicatorId);
  const regionalData = buildRegionalComparisonData(indicatorId);
  const gapData = buildRegionalGapData(indicatorId);
  const heroVisual = SECTOR_HERO_CONFIG[indicatorId];
  const kpiPlainSummary = SECTOR_KPI_PLAIN_SUMMARY[indicatorId];

  return (
    <>
      <PageIntro
        title={pageTitle}
        description={pageDescription}
        contextLabel={contextLabel}
        accent={accent}
        heroPhoto={heroVisual.photo}
        ctaLink={heroVisual.cta}
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: breadcrumbLabel },
        ]}
      />

      <SectionJumpNav
        items={[
          { href: "#ringkasan-kpi", label: "Ringkasan KPI" },
          { href: "#visualisasi-tren", label: "Grafik Interaktif" },
          { href: "#cerita-analisis", label: "Alur Analisis (6 Poin)" },
          { href: "#tabel-data", label: "Tabel 2021–2025" },
          { href: "#perbandingan-wilayah", label: "Perbandingan Wilayah" },
          { href: "#definisi-indikator", label: "Definisi BPS" },
          { href: "#unduhan-data", label: "Unduh Data" },
        ]}
      />

      <Container>
        <Section
          id="ringkasan-kpi"
          title="Ringkasan Indikator Terbaru"
          description={`${kpiPlainSummary} Seluruh angka ringkasan dihitung langsung dari data resmi BPS menggunakan tahun terbaru yang tersedia.`}
          spacing="md"
          animate={false}
          animateHeader
        >
          <IndicatorOverview
            indicatorId={indicatorId}
            accent={accent}
            periodBadgeLabel={periodBadgeLabel}
          />
        </Section>

        {/* Interactive ECharts Visualizations — Keep animate=false so ECharts containers measure full dimensions cleanly */}
        <Section
          id="visualisasi-tren"
          title="Bagaimana Perkembangan dari Tahun ke Tahun dan Selisih Antarwilayah?"
          technicalNote="Visualisasi Tren, Perbandingan Wilayah & Gap (Maksimum–Minimum, 2021–2025)."
          description="Grafik interaktif disajikan dari data resmi BPS, lengkap dengan tabel data yang dapat dibuka dan keterangan angka berbahasa Indonesia."
          spacing="sm"
          animate={false}
          animateHeader
        >
          <DeferredIndicatorChartSlots
            trendData={trendData}
            regionalData={regionalData}
            gapData={gapData}
            accent={accent}
            periodBadgeLabel={periodBadgeLabel}
          />
        </Section>

        <Section
          id="cerita-analisis"
          title="Memahami Temuan dalam 6 Pertanyaan Kunci"
          description="Kerangka pembacaan cepat dari perumusan masalah hingga batas interpretasi agar setiap angka dan grafik dipahami dalam konteks yang tepat."
          spacing="sm"
          animate={false}
          animateHeader
        >
          <AnalyticalStoryFrame indicatorId={indicatorId} accent={accent} />
        </Section>

        <Section
          id="tabel-data"
          title="Tabel Data Lengkap Kabupaten/Kota (2021–2025)"
          description="Tabel berikut menampilkan seluruh observasi kabupaten/kota secara lengkap beserta perubahan absolut antara tahun awal dan tahun terbaru."
          spacing="sm"
        >
          <DataTable indicatorId={indicatorId} />
        </Section>

        <Section
          id="perbandingan-wilayah"
          title="Ringkasan Perbandingan Antarwilayah (2021–2025)"
          description="Disarikan dari data resmi BPS periode 2021–2025 tanpa membentuk peringkat gabungan atau klaim sebab-akibat."
          spacing="sm"
        >
          <Card padding="lg" accent={accent}>
            <p className="max-w-prose li-body text-li-text">
              {regionalComparisonIntro}
            </p>
            <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-li-border-soft pt-5 md:grid-cols-2">
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4">
                <dt className="text-xs font-semibold text-li-secondary">
                  Aturan Posisi Relatif
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  {edaRanking.rankRule}
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4">
                <dt className="text-xs font-semibold text-li-secondary">
                  Posisi Ekstrem Stabil (2021–2025)
                </dt>
                <dd className="mt-1 text-sm text-li-text">
                  Teratas: <strong className="text-li-navy">{edaRanking.topRegionAllYears}</strong>;
                  Terbawah: <strong className="text-li-navy">{edaRanking.bottomRegionAllYears}</strong>.
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4">
                <dt className="text-xs font-semibold text-li-secondary">
                  Perubahan Nilai Wilayah (2021–2025)
                </dt>
                <dd className="mt-1 text-sm text-li-text">
                  Terbesar: <strong className="text-li-navy">{edaRanking.largestValueChange}</strong>;
                  Terkecil: <strong className="text-li-navy">{edaRanking.smallestValueChange}</strong>.
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-4">
                <dt className="text-xs font-semibold text-li-secondary">
                  Pergerakan Peringkat &amp; Rentang (Gap)
                </dt>
                <dd className="mt-1 text-sm text-li-text">
                  Naik terbesar: {edaRanking.largestRankGain}; Turun terbesar:{" "}
                  {edaRanking.largestRankDrop}. {edaRanking.gap2021To2025Note}
                </dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-li-border-soft pt-3 text-xs text-li-secondary">
              {APPROVED_EDA_REFERENCE.causationDisclaimer}
            </p>
          </Card>
        </Section>

        <Section
          id="definisi-indikator"
          title="Definisi & Spesifikasi Variabel BPS"
          spacing="sm"
        >
          <div className="space-y-4">
            <IndicatorDefinition
              indicatorId={indicatorId}
              accent={accent}
              plainLanguageExplanation={plainLanguageExplanation}
            />
            <MethodologyNote
              title="Catatan Metodologi dan Batas Interpretasi"
              variant="warning"
              points={methodologyPoints}
            />
          </div>
        </Section>

        <Section
          id="unduhan-data"
          title="Unduh Dataset Resmi BPS"
          spacing="sm"
        >
          <DataDownloadLinks
            assetIds={["integrated-csv", "public-metadata-json"]}
            scopeNotice="Catatan cakupan berkas: Berkas CSV terpadu memuat seluruh 225 observasi gabungan untuk ketiga indikator resmi BPS (Kemiskinan, RLS Metode Baru, dan UHH LF SP2020) periode 2021–2025. Gunakan kolom 'indikator' untuk menyaring baris indikator ini."
          />
        </Section>

        <Section id="sumber-data" spacing="sm">
          <DataSourceNote indicatorId={indicatorId} />
          {indicatorId === "kemiskinan" && (
            <p className="mt-3 text-[11px] leading-relaxed text-li-muted">
              Kredit foto tajuk: Hariadhi (
              <a
                href="https://commons.wikimedia.org/wiki/File:Jakarta_Slum.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-li-navy"
              >
                Wikimedia Commons
              </a>
              ,{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-li-navy"
              >
                CC BY-SA 4.0
              </a>
              , dipotong dan diubah menjadi WebP; lokasi dokumentasi: Jakarta).
            </p>
          )}
        </Section>

        <Divider />

        <Section
          id="eksplorasi-terkait"
          title="Jelajahi Halaman Terkait"
          spacing="md"
          animate={false}
        >
          <RelatedIndicators excludeHref={routeHref} maxItems={3} />
        </Section>
      </Container>
    </>
  );
}
