import type { Metadata } from "next";
import Link from "next/link";
import { Container, Divider, Section } from "@/components/layout";
import { Alert, Badge, Card, StaggerGroup, StaggerItem } from "@/components/ui";
import {
  ConvergenceScatterSection,
  DisparityCvGapChart,
} from "@/components/charts";
import { DeferredAnalysisChartSlots } from "@/components/pages/DeferredChartSlots";
import {
  DataDownloadLinks,
  DataSourceNote,
  PageIntro,
  RegionalComparator,
  RegionalTypologySection,
  RelatedIndicators,
  SectionJumpNav,
  type ComparatorIndicatorEntry,
  type ComparatorRegionRecord,
} from "@/components/pages";
import {
  APPROVED_CORRELATION_FINDINGS,
  APPROVED_EDA_REFERENCE,
  APPROVED_SENSITIVITY_FINDINGS,
} from "@/config/approved-eda.config";
import {
  ACTION_RECOMMENDATIONS,
  MAIN_VERIFIED_INSIGHTS,
} from "@/config/insights-recommendations.config";
import {
  buildAllRegionalGapsData,
  buildCorrelationScatterData,
  buildSensitivityComparisonData,
} from "@/lib/charts";
import {
  calculateAverageRanks,
  compareYears,
  formatIdNumber,
  formatIndicatorChange,
  formatIndicatorValue,
  getAllIndicators,
  getAllRegions,
  getAvailableYears,
  getDerivedAnalytics,
  getObservation,
  getObservationsByIndicatorAndYear,
  summarizeObservations,
} from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export const metadata: Metadata = buildPageMetadata({
  title: "Analisis Data Pembangunan Lampung (2021–2025)",
  description:
    "Ringkasan analisis deskriptif (2021–2025) tentang tren indikator, selisih (gap) antarwilayah, korelasi antarindikator, serta uji nilai ekstrem (IQR) di 15 kabupaten/kota Provinsi Lampung.",
  pathname: "/analisis-data/",
  keywords: [
    "analisis data Lampung",
    "korelasi kemiskinan pendidikan kesehatan",
    "gap antarwilayah Lampung",
    "sensitivitas IQR",
  ],
});

const ACCENTS: Record<"kemiskinan" | "rls" | "uhh", IndicatorAccent> = {
  kemiskinan: "poverty",
  rls: "education",
  uhh: "health",
};

export default function AnalisisDataPage() {
  const years = getAvailableYears();
  const firstYear = years[0] ?? 2021;
  const latestYear = years[years.length - 1] ?? 2025;
  const indicators = getAllIndicators();
  const regions = getAllRegions();
  const derived = getDerivedAnalytics();
  const allGapsData = buildAllRegionalGapsData();
  const scatterCharts = buildCorrelationScatterData();
  const sensitivityData = buildSensitivityComparisonData();

  const ranksByIndicator: Record<IndicatorId, ReadonlyMap<string, number>> = {
    kemiskinan: new Map(),
    rls: new Map(),
    uhh: new Map(),
  };
  for (const indId of ["kemiskinan", "rls", "uhh"] as const) {
    const res = getObservationsByIndicatorAndYear(indId, latestYear);
    if (res.status === "ok") {
      ranksByIndicator[indId] = calculateAverageRanks(
        res.data.map((rec) => ({
          key: rec.kabupaten_kota,
          value: rec.nilai,
        })),
        indId === "kemiskinan" ? "lower" : "higher"
      );
    }
  }

  const comparatorRegions: ComparatorRegionRecord[] = regions.map((region) => {
    const buildEntry = (indId: IndicatorId): ComparatorIndicatorEntry => {
      const obsFirst = getObservation(region.canonicalName, indId, firstYear);
      const obsLatest = getObservation(region.canonicalName, indId, latestYear);
      const cmp = compareYears(region.canonicalName, indId, firstYear, latestYear);
      const series: { readonly year: number; readonly value: number }[] = [];
      for (const yr of years) {
        const r = getObservation(region.canonicalName, indId, yr);
        if (r.status === "ok" && r.record !== null && r.record.nilai !== null) {
          series.push({ year: Number(yr), value: r.record.nilai });
        }
      }

      return {
        value2021:
          obsFirst.status === "ok" && obsFirst.record !== null
            ? formatIndicatorValue(
                obsFirst.record.nilai,
                indId,
                obsFirst.record.rawValuePrecision
              )
            : "Tidak tersedia",
        value2025:
          obsLatest.status === "ok" && obsLatest.record !== null
            ? formatIndicatorValue(
                obsLatest.record.nilai,
                indId,
                obsLatest.record.rawValuePrecision
              )
            : "Tidak tersedia",
        deltaLabel:
          cmp.status === "ok"
            ? formatIndicatorChange(cmp.absoluteChange, indId, 2)
            : "Tidak tersedia",
        rank2025: ranksByIndicator[indId].get(region.canonicalName) ?? 0,
        series,
      };
    };

    return {
      bpsCode: region.bpsCode,
      canonicalName: region.canonicalName,
      category: region.category,
      indicators: {
        kemiskinan: buildEntry("kemiskinan"),
        rls: buildEntry("rls"),
        uhh: buildEntry("uhh"),
      },
    };
  });

  const trendAndGapRows = indicators.map((def) => {
    const firstRes = getObservationsByIndicatorAndYear(def.id, firstYear);
    const latestRes = getObservationsByIndicatorAndYear(def.id, latestYear);
    const firstStats =
      firstRes.status === "ok" ? summarizeObservations(firstRes.data) : null;
    const latestStats =
      latestRes.status === "ok" ? summarizeObservations(latestRes.data) : null;

    const firstMeanRounded =
      firstStats?.mean !== null && firstStats !== null
        ? Number(firstStats.mean.toFixed(6))
        : null;
    const latestMeanRounded =
      latestStats?.mean !== null && latestStats !== null
        ? Number(latestStats.mean.toFixed(6))
        : null;
    const meanDiff =
      firstMeanRounded !== null && latestMeanRounded !== null
        ? Number((latestMeanRounded - firstMeanRounded).toFixed(6))
        : null;

    const gapDiff =
      firstStats?.range !== null &&
      firstStats !== null &&
      latestStats?.range !== null &&
      latestStats !== null
        ? Number((latestStats.range - firstStats.range).toFixed(2))
        : null;

    return {
      def,
      accent: ACCENTS[def.id],
      firstStats,
      latestStats,
      firstMeanRounded,
      latestMeanRounded,
      meanDiff,
      gapDiff,
    };
  });

  return (
    <>
      <PageIntro
        title="Analisis Data Pembangunan Lampung"
        description={`Ringkasan deskriptif atas 225 observasi data resmi BPS untuk 15 kabupaten/kota di Provinsi Lampung selama ${firstYear}–${latestYear}, mencakup pembanding wilayah, tren, kesenjangan, korelasi, uji nilai ekstrem, serta insight dan rekomendasi.`}
        accent="navy"
        showYearBadge={false}
        heroArtwork={{
          src: "/images/sigerscope-hero-analisis.webp",
          alt: "Latar visual lanskap perairan dan perbukitan Provinsi Lampung dengan lapisan grafik batang analitik, kurva tren, dan jejaring data wilayah.",
          layout: "backdrop",
          objectPosition: "object-[right_42%]",
          mobileObjectPosition: "object-[68%_45%]",
          mobileBlend: "top-aperture",
        }}
        ctaLink={{ href: "#kesenjangan-antarwilayah", label: "Lihat Analisis Kesenjangan" }}
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Analisis Data" },
        ]}
      />

      <SectionJumpNav
        items={[
          { href: "#ringkasan-tren", label: "Ringkasan & Tren" },
          { href: "#kesenjangan-antarwilayah", label: "Kesenjangan (CV & Gap)" },
          { href: "#analisis-konvergensi", label: "Konvergensi (n=15)" },
          { href: "#tipologi-wilayah", label: "Tipologi 2025" },
          { href: "#pembanding-wilayah", label: "Pembanding Wilayah" },
          { href: "#visualisasi-analitik", label: "Korelasi & Uji Nilai Ekstrem" },
          { href: "#ringkasan-korelasi", label: "Ringkasan Korelasi" },
          { href: "#insight-rekomendasi", label: "Insight & Rekomendasi" },
          { href: "#unduhan-data-turunan", label: "Unduh Data Turunan" },
        ]}
      />

      <Container>
        {/* 1. Unified Trend & Regional Gap Summary (2021–2025) */}
        <Section
          id="ringkasan-tren"
          kicker="01 · Tren Umum & Rentang Wilayah"
          title="Bagaimana Tren Umum dan Selisih Antarwilayah Lampung (2021–2025)?"
          technicalNote="Ringkasan Temuan Utama, Tren & Gap (Maksimum–Minimum, 2021–2025)."
          description="Sepanjang 2021–2025, rata-rata 15 wilayah membaik di seluruh sektor: kemiskinan turun dari 12,15% ke 9,55%, lama sekolah naik dari 8,18 ke 8,54 tahun, dan umur harapan hidup naik dari 73,72 ke 74,62 tahun. Ringkasan deskriptif dari 225 observasi data resmi BPS."
          spacing="md"
          animate={false}
          animateHeader
        >
          <div id="ringkasan-gap">
            <StaggerGroup className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {trendAndGapRows.map(
                (
                  {
                    def,
                    accent,
                    firstStats,
                    latestStats,
                    firstMeanRounded,
                    latestMeanRounded,
                    meanDiff,
                    gapDiff,
                  },
                  idx
                ) => {
                  const plainTitle =
                    def.id === "kemiskinan"
                      ? "Penduduk miskin (%)"
                      : def.id === "rls"
                        ? "Rata-rata lama sekolah (tahun)"
                        : "Umur harapan hidup (tahun)";
                  const changeUnitLabel =
                    def.id === "kemiskinan" ? "poin persentase" : "tahun";
                  const meanSuffix = def.displayUnit === "%" ? "%" : " tahun";
                  const unitShort = def.id === "kemiskinan" ? "pp" : "tahun";
                  const gapStatusLabel =
                    gapDiff === null
                      ? "Tidak tersedia"
                      : gapDiff < 0
                        ? `Menyempit ${formatIndicatorChange(gapDiff, def.id, 2).replace("Tahun", "tahun")}`
                        : gapDiff > 0
                          ? `Melebar ${formatIndicatorChange(gapDiff, def.id, 2).replace("Tahun", "tahun")}`
                          : `Perubahan gap: 0,00 ${unitShort}.`;

                  return (
                    <StaggerItem key={def.id} index={idx} stepMs={110}>
                      <Card
                        variant="elevated"
                        accent={accent}
                        padding="md"
                        className="flex h-full flex-col justify-between gap-4"
                      >
                        <div className="flex flex-1 flex-col">
                          <div>
                            <Badge variant="neutral" className="font-mono">
                              Tren {firstYear}–{latestYear} · {def.shortLabel}
                            </Badge>
                            <h3 className="mt-3 li-h4">{plainTitle}</h3>
                            <p className="mt-2.5 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                              {meanDiff !== null
                                ? `${meanDiff > 0 ? "+" : ""}${formatIdNumber(meanDiff, 2)} ${changeUnitLabel}`
                                : "Tidak tersedia"}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-li-secondary tabular-nums">
                              Rata-rata sederhana 15 kab/kota bergerak dari{" "}
                              <strong className="font-semibold text-li-navy">
                                {firstMeanRounded !== null
                                  ? `${formatIdNumber(firstMeanRounded, 2)}${meanSuffix}`
                                  : "—"}
                              </strong>{" "}
                              ({firstYear}) menjadi{" "}
                              <strong className="font-semibold text-li-navy">
                                {latestMeanRounded !== null
                                  ? `${formatIdNumber(latestMeanRounded, 2)}${meanSuffix}`
                                  : "—"}
                              </strong>{" "}
                              ({latestYear}).
                            </p>
                          </div>

                          <div className="mt-auto space-y-2 pt-3">
                            <details className="text-[11px] text-li-secondary">
                              <summary className="inline-flex min-h-11 cursor-pointer items-center py-1 font-medium text-li-blue-text hover:underline">
                                Detail presisi 6 desimal ({def.officialName})
                              </summary>
                              <p className="mt-1 tabular-nums">
                                {firstMeanRounded !== null
                                  ? `${formatIdNumber(firstMeanRounded, 6)}${meanSuffix}`
                                  : "—"}{" "}
                                →{" "}
                                {latestMeanRounded !== null
                                  ? `${formatIdNumber(latestMeanRounded, 6)}${meanSuffix}`
                                  : "—"}{" "}
                                (Δ{" "}
                                {meanDiff !== null
                                  ? `${meanDiff > 0 ? "+" : ""}${formatIdNumber(meanDiff, 6)} ${changeUnitLabel}`
                                  : "—"}
                                ).
                              </p>
                            </details>

                            <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-3 text-xs tabular-nums">
                              <p className="font-semibold text-li-navy">
                                {gapDiff === 0
                                  ? gapStatusLabel
                                  : `Gap Maks–Min: ${gapStatusLabel}`}
                              </p>
                              <p className="mt-0.5 text-li-secondary">
                                {firstYear}:{" "}
                                <strong className="font-semibold text-li-navy">
                                  {formatIdNumber(firstStats?.range, 2)} {unitShort}
                                </strong>{" "}
                                → {latestYear}:{" "}
                                <strong className="font-semibold text-li-navy">
                                  {formatIdNumber(latestStats?.range, 2)} {unitShort}
                                </strong>
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </StaggerItem>
                  );
                }
              )}
            </StaggerGroup>
          </div>

          <div className="mt-5">
            <Alert
              variant="info"
              title="Perbedaan Rata-rata Kabupaten/Kota vs Statistik Resmi Provinsi"
            >
              {APPROVED_EDA_REFERENCE.simpleMeanNotice} Seluruh 15 wilayah
              menunjukkan penurunan angka kemiskinan serta kenaikan RLS dan UHH
              antara titik {firstYear} dan {latestYear}, namun arah perubahan
              deskriptif ini tidak membuktikan dampak kebijakan tertentu.
            </Alert>
          </div>
        </Section>

        <Divider />

        {/* 2. Disparity Analysis (CV & Gap 2021–2025) — Tugas 2A */}
        <Section
          id="kesenjangan-antarwilayah"
          kicker="02 · Disparitas Wilayah (CV & Gap)"
          title="Seberapa Jauh Perbedaan Antarwilayah Berubah?"
          technicalNote="Analisis Kesenjangan Antarwilayah (Gap & Koefisien Variasi/CV, 2021–2025)."
          description="Perbedaan nilai tertinggi dan terendah untuk kemiskinan menyempit (12,09 ke 9,86 poin persentase), untuk lama sekolah bertahan di 3,89 tahun, sedangkan untuk umur harapan hidup melebar setiap tahun (1,33 ke 1,70 tahun). Perbandingan selisih nilai dan koefisien variasi (CV = simpangan baku populasi / rata-rata × 100%)."
          spacing="md"
          animate={false}
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {(["kemiskinan", "rls", "uhh"] as const).map((indId) => {
                const disp = derived.disparity.indicators[indId];
                return (
                  <Card
                    key={indId}
                    accent={ACCENTS[indId]}
                    padding="md"
                    className="flex h-full flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="neutral">{disp.plainLabel}</Badge>
                        <span className="text-xs font-semibold text-li-navy tabular-nums">
                          CV {formatIdNumber(disp.cv2021, 2)}% →{" "}
                          {formatIdNumber(disp.cv2025, 2)}%
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-li-text">
                        {disp.plainLanguageSummary}
                      </p>
                    </div>
                    <div className="rounded-xl border border-li-border bg-li-surface-muted px-3 py-2 text-[11px] text-li-secondary tabular-nums">
                      <span>
                        Δ CV:{" "}
                        <strong className="font-semibold text-li-navy">
                          {disp.cvChange2021To2025 > 0 ? "+" : ""}
                          {formatIdNumber(disp.cvChange2021To2025, 2)} pp
                        </strong>
                      </span>{" "}
                      ·{" "}
                      <span>
                        Gap:{" "}
                        <strong className="font-semibold text-li-navy">
                          {formatIdNumber(disp.gap2021, 2)} →{" "}
                          {formatIdNumber(disp.gap2025, 2)} {disp.changeUnit}
                        </strong>
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>

            <DisparityCvGapChart derived={derived} />
          </div>
        </Section>

        <Divider />

        {/* 3. Descriptive Convergence Analysis (2021 vs 2025−2021, n=15) — Tugas 2B */}
        <Section
          id="analisis-konvergensi"
          kicker="03 · Konvergensi Deskriptif"
          title="Apakah Daerah yang Awalnya Tertinggal Menyusul?"
          technicalNote="Analisis Konvergensi Deskriptif (Nilai Awal 2021 vs Perubahan 2021–2025, n = 15 wilayah)."
          description="Secara deskriptif pada 15 wilayah (bukan hubungan sebab-akibat), daerah dengan kemiskinan lebih tinggi pada 2021 cenderung turun lebih besar hingga 2025, lama sekolah belum menunjukkan pola mengejar ketertinggalan yang jelas, sedangkan daerah dengan umur harapan hidup awal lebih tinggi justru bertambah lebih cepat (Metro +1,13 tahun vs Pesisir Barat +0,75 tahun)."
          spacing="md"
          animate={false}
        >
          <ConvergenceScatterSection derived={derived} />
        </Section>

        <Divider />

        {/* 4. 2025 Three-Dimension Median Typology — Tugas 2C */}
        <Section
          id="tipologi-wilayah"
          kicker="04 · Klasifikasi Median 2025"
          title="Wilayah Mana yang Tertinggal di Beberapa Dimensi?"
          technicalNote="Tipologi Wilayah 2025 Berdasarkan Nilai Tengah (Median) Tiga Dimensi."
          description="Berdasarkan nilai tengah (median) 2025, hanya Pesawaran dan Tanggamus yang menghadapi tantangan di ketiga dimensi sekaligus, diikuti 6 wilayah lain pada dua dimensi—seluruhnya dikelompokkan terpisah tanpa membuat skor gabungan."
          spacing="md"
          animate={false}
        >
          <RegionalTypologySection derived={derived} />
        </Section>

        <Divider />

        {/* 5. Interactive Side-by-Side Regional Comparator */}
        <Section
          id="pembanding-wilayah"
          kicker="05 · Komparator Berdampingan"
          title="Pembanding Kabupaten/Kota Berdampingan (2–4 Wilayah)"
          description="Pilih 2 hingga 4 kabupaten/kota untuk membandingkan capaian 2021–2025, perubahan, dan peringkat deskriptif tunggal pada ketiga indikator BPS tanpa membentuk skor komposit."
          spacing="md"
          surface="panel"
          animate={false}
        >
          <RegionalComparator regions={comparatorRegions} />
        </Section>

        <Divider />

        {/* 6. Interactive Analytical Visualizations (Gap, Correlation & IQR) */}
        <Section
          id="visualisasi-analitik"
          kicker="06 · Korelasi Lintas Sektor & Uji IQR"
          title="Grafik Perbedaan Antarwilayah dan Keterkaitan Antarsektor"
          technicalNote="Visualisasi Interaktif Gap, Korelasi (75 Data Gabungan), & Uji Nilai Ekstrem (Aturan IQR)."
          description="Grafik berikut menampilkan selisih antarwilayah serta keterkaitan antarsektor 2021–2025 secara deskriptif (bukan hubungan sebab-akibat); pemisahan sementara Bandar Lampung dan Metro membalik arah hubungan statistik kemiskinan dan lama sekolah. Seluruh data diolah dari 225 observasi data resmi BPS tanpa garis regresi."
          spacing="md"
          animate={false}
        >
          <DeferredAnalysisChartSlots
            allGapsData={allGapsData}
            scatterCharts={scatterCharts}
            sensitivityData={sensitivityData}
          />
        </Section>

        <Divider />

        {/* Correlation & Sensitivity Summary */}
        <Section
          id="ringkasan-korelasi"
          title="Apakah Kemiskinan, Pendidikan, dan Kesehatan Saling Berkaitan?"
          technicalNote="Ringkasan Korelasi Antarindikator (75 Data Gabungan, Tahunan, & Perubahan) & Uji Nilai Ekstrem (IQR)."
          description="Menyajikan perbandingan korelasi seluruh data gabungan (n = 75), rentang korelasi tahunan (n = 15), korelasi perubahan 2021–2025 (n = 15), serta uji pengaruh wilayah bernilai ekstrem (IQR)."
          spacing="md"
        >
          <div className="space-y-6">
            <Alert
              variant="warning"
              title="Batas Kritis Interpretasi Korelasi (Korelasi ≠ Sebab-Akibat)"
            >
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm">
                <li>
                  <strong>Korelasi tidak membuktikan sebab-akibat.</strong>{" "}
                  Keterkaitan antarindikator tidak mengendalikan faktor sosial,
                  ekonomi, maupun demografi lain di luar ketiga variabel ini.
                </li>
                <li>{APPROVED_EDA_REFERENCE.pValueLimitation}</li>
                <li>
                  Korelasi pada level observasi berbeda dari korelasi perubahan
                  2021–2025 sehingga pola lintas wilayah tidak dapat otomatis
                  dianggap sebagai pola perubahan bersama.
                </li>
              </ul>
            </Alert>

            <p className="text-xs text-li-secondary md:hidden">
              Geser tabel ke samping untuk melihat seluruh kolom korelasi.
            </p>
            <div
              role="region"
              aria-label="Tabel ringkasan korelasi pooled, tahunan, dan perubahan antarindikator"
              tabIndex={0}
              className="overflow-x-auto rounded-2xl border border-li-border bg-li-surface shadow-li-1"
            >
              <table className="w-full min-w-200 border-collapse text-left text-sm">
                <caption className="border-b border-li-border-soft bg-li-canvas px-5 py-3.5 text-left text-xs font-semibold text-li-navy">
                  Ringkasan Korelasi Antarindikator (Sumber: Data Resmi BPS
                  Provinsi Lampung 2021–2025)
                </caption>
                <thead>
                  <tr className="border-b border-li-border bg-li-surface-muted text-xs font-semibold text-li-navy">
                    <th scope="col" className="px-5 py-3">
                      Pasangan Indikator
                    </th>
                    <th scope="col" className="px-3.5 py-3 text-right">
                      Pearson Pooled (n=75)
                    </th>
                    <th scope="col" className="px-3.5 py-3 text-right">
                      Spearman Pooled (n=75)
                    </th>
                    <th scope="col" className="px-3.5 py-3">
                      Rentang Tahunan (n=15)
                    </th>
                    <th scope="col" className="px-3.5 py-3">
                      Korelasi Perubahan 2021–2025
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Catatan Deskriptif
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-li-border-soft">
                  {APPROVED_CORRELATION_FINDINGS.map((row) => (
                    <tr key={row.pair} className="align-top transition-colors hover:bg-li-canvas">
                      <th
                        scope="row"
                        className="whitespace-nowrap px-5 py-3 font-semibold text-li-navy"
                      >
                        {row.pair}
                      </th>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right font-semibold text-li-navy tabular-nums">
                        {row.pearsonR}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right tabular-nums">
                        {row.spearmanRho}
                      </td>
                      <td className="px-3.5 py-3 text-xs text-li-secondary tabular-nums">
                        <div>Pearson: {row.annualPearsonRange}</div>
                        <div>Spearman: {row.annualSpearmanRange}</div>
                      </td>
                      <td className="px-3.5 py-3 text-xs text-li-secondary tabular-nums">
                        <div>Pearson: {row.changePearsonR}</div>
                        <div>Spearman: {row.changeSpearmanRho}</div>
                      </td>
                      <td className="px-5 py-3 text-xs leading-relaxed text-li-text">
                        {row.descriptiveNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Card padding="lg" accent="navy">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="li-h3">
                  Uji Pengaruh Wilayah Bernilai Ekstrem (Aturan IQR)
                </h3>
                <Badge variant="warning">
                  Dataset Utama Tetap Mempertahankan Seluruh 225 Observasi
                </Badge>
              </div>
              <p className="mt-2 max-w-prose li-body-sm text-li-secondary">
                Pemeriksaan sebaran data menandai 10 observasi RLS tinggi dengan
                aturan 1,5 IQR (Bandar Lampung dan Metro pada tahun 2021–2025)
                serta 2 observasi UHH Metro (2024–2025). Penandaan statistik
                bukan bukti kesalahan data; pengecualian dilakukan sementara
                hanya untuk menguji kestabilan koefisien korelasi.
              </p>

              <p className="mt-3 text-xs text-li-secondary md:hidden">
                Geser tabel ke samping untuk melihat seluruh kolom uji sensitivitas.
              </p>

              <div
                role="region"
                aria-label="Tabel uji sensitivitas korelasi terhadap observasi IQR"
                tabIndex={0}
                className="mt-4 overflow-x-auto rounded-xl border border-li-border"
              >
                <table className="w-full min-w-176 border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-li-border bg-li-surface-muted text-xs font-semibold text-li-navy">
                      <th scope="col" className="px-4 py-3">
                        Pasangan
                      </th>
                      <th scope="col" className="px-3.5 py-3 text-right">
                        n Penuh → Uji
                      </th>
                      <th scope="col" className="px-3.5 py-3 text-right">
                        Pearson Penuh → Uji
                      </th>
                      <th scope="col" className="px-3.5 py-3 text-right">
                        Spearman Penuh → Uji
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Implikasi Interpretasi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-li-border-soft bg-li-surface">
                    {APPROVED_SENSITIVITY_FINDINGS.map((row) => (
                      <tr key={row.pair} className="align-top transition-colors hover:bg-li-canvas">
                        <th
                          scope="row"
                          className="whitespace-nowrap px-4 py-3 font-semibold text-li-navy"
                        >
                          {row.pair}
                        </th>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right tabular-nums">
                          {row.fullN} → {row.sensitivityN}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right font-semibold text-li-navy tabular-nums">
                          {row.pearsonFull} → {row.pearsonSensitivity}
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-3 text-right tabular-nums">
                          {row.spearmanFull} → {row.spearmanSensitivity}
                        </td>
                        <td className="px-4 py-3 text-xs leading-relaxed text-li-text">
                          {row.impactSummary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 rounded-xl border border-li-info-border/80 bg-li-soft-blue/45 p-4 text-xs leading-relaxed text-li-text sm:text-sm">
                <h4 className="font-heading text-sm font-bold text-li-navy">
                  Penjelasan Bahasa Awam: Mengapa Korelasi Kemiskinan–RLS Berbalik dari −0,22 Menjadi +0,43?
                </h4>
                <p className="mt-2">
                  Saat seluruh 15 wilayah digabung (75 observasi),{" "}
                  <strong>Bandar Lampung dan Metro</strong> berada di kelompok berbeda
                  jauh (lama sekolah sekitar 11 tahun dan kemiskinan relatif rendah
                  6,44–9,11%). Posisi dua kota yang terpisah jauh inilah yang menarik
                  korelasi gabungan tampak negatif (<strong>−0,22</strong> atau{" "}
                  <span className="tabular-nums">−0,2223</span>).
                </p>
                <p className="mt-2">
                  Ketika 2 kota tersebut tidak dihitung sementara (tersisa 13
                  kabupaten, 65 observasi), arah hubungan justru berbalik positif
                  menjadi <strong>+0,43</strong> (
                  <span className="tabular-nums">+0,4273</span>; dan{" "}
                  <span className="tabular-nums">+0,5541</span> pada potongan 2025).
                  Pasalnya, di antara 13 kabupaten ada wilayah seperti{" "}
                  <strong>Mesuji</strong> yang pada 2025 mencatat kemiskinan
                  terendah (5,92%) sekaligus rata-rata lama sekolah terendah (7,30
                  tahun), sehingga pola kabupaten berbeda dari klaster perkotaan.
                </p>
                <p className="mt-2 font-medium text-li-navy">
                  Karena jumlah daerah pembanding sangat kecil (
                  <span className="tabular-nums">n = 13–15 wilayah</span>), koefisien
                  korelasi menjadi tidak stabil dan sangat peka terhadap satu–dua
                  wilayah ekstrem. Karena itu, angka ini{" "}
                  <strong>tidak menunjukkan hubungan sebab-akibat</strong>. Pada
                  grafik sebar di Bagian 06, observasi Bandar Lampung dan Metro
                  ditandai khusus berbentuk belah ketupat emas agar pemisahan klaster
                  kota terlihat jelas.
                </p>
              </div>
            </Card>
          </div>
        </Section>

        <Divider />

        {/* Analytical Synthesis Bridge */}
        <Section
          id="insight-rekomendasi"
          kicker="07 · Sintesis Kebijakan"
          title="Sintesis Insight & Tindak Lanjut Rekomendasi"
          description="Tiga temuan analitik utama di bawah merangkum implikasi lintas indikator. Uraian lengkap arah aksi, wilayah sasaran, batas klaim, dan data pendukung lanjutan tersedia terpusat di Beranda."
          spacing="sm"
          animate={false}
        >
          <Card accent="navy" padding="lg" className="space-y-5">
            <StaggerGroup className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {MAIN_VERIFIED_INSIGHTS.map((item, idx) => (
                <StaggerItem key={item.id} index={idx} stepMs={85}>
                  <div className="flex h-full flex-col justify-between gap-3 rounded-xl border border-li-border-soft bg-li-canvas p-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge variant="neutral">{item.tag}</Badge>
                        <span className="font-heading text-base font-extrabold text-li-navy tabular-nums">
                          {item.headlineStat}
                        </span>
                      </div>
                      <h3 className="font-heading text-sm font-bold leading-snug text-li-navy">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-li-secondary">
                        {item.meaning}
                      </p>
                    </div>
                    <Link
                      href={item.detailHref}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center text-xs font-semibold text-li-blue-text hover:text-li-navy hover:underline"
                    >
                      Buka detail indikator →
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <div className="flex flex-col gap-3 border-t border-li-border-soft pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-li-secondary">
                {`Ingin meninjau paket lengkap ${MAIN_VERIFIED_INSIGHTS.length} Temuan Utama dan ${ACTION_RECOMMENDATIONS.length} Rekomendasi beserta wilayah sasaran prioritas?`}
              </p>
              <Link
                href="/#insight-dan-solusi"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-li-navy bg-li-navy px-4 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
              >
                Lihat Insight &amp; Rekomendasi di Beranda →
              </Link>
            </div>
          </Card>
        </Section>

        <Divider />

        {/* 7. Derived Analytics Downloads (Cleanly Separated from BPS Source CSV) */}
        <Section
          id="unduhan-data-turunan"
          kicker="08 · Data Terbuka Turunan"
          title="Unduhan Data Turunan Analisis"
          description="Unduh hasil perhitungan kesenjangan (CV & gap), konvergensi 2021–2025, dan tipologi wilayah 2025 dalam format CSV dan JSON terpisah dari CSV sumber asli BPS."
          spacing="sm"
        >
          <DataDownloadLinks derivedOnly />
        </Section>

        <Section id="transparansi-metodologi" spacing="sm">
          <Card accent="navy" padding="md" className="mb-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="li-h3">Transparansi Metodologi &amp; Pemeriksaan Data</h2>
                <p className="mt-1 text-sm text-li-secondary">
                  Pelajari sumber resmi BPS, definisi variabel, 8 tahap
                  pemeriksaan mutu data, dan seluruh keterbatasan data pada
                  halaman Metodologi.
                </p>
              </div>
              <Link
                href="/metodologi/"
                prefetch={false}
                className="li-pressable inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-li-navy bg-li-navy px-4 text-sm font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
              >
                Buka Halaman Metodologi →
              </Link>
            </div>
          </Card>

          <DataSourceNote />
        </Section>

        <Divider />

        <Section title="Jelajahi Halaman Terkait" spacing="md" animate={false}>
          <RelatedIndicators excludeHref="/analisis-data/" maxItems={3} />
        </Section>
      </Container>
    </>
  );
}
