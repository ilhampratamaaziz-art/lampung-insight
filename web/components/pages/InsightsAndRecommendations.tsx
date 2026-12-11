import Link from "next/link";
import { Badge, Card, StaggerGroup, StaggerItem } from "@/components/ui";
import {
  ACTION_RECOMMENDATIONS,
  MAIN_VERIFIED_INSIGHTS,
} from "@/config/insights-recommendations.config";
import type { IndicatorAccent } from "@/types/ui.types";

export interface InsightsAndRecommendationsProps {
  /** Compact mode highlights Layer 1 plain language first with expandable technical detail */
  readonly mode?: "compact" | "full";
}

const ACCENT_STAT_CLASSES: Record<IndicatorAccent, string> = {
  navy: "text-li-navy",
  poverty: "text-li-blue-text",
  education: "text-li-green-text",
  health: "text-li-amber-text",
};

/**
 * Two-Layer Presentation ("Lapisan 1: Bahasa Awam" + "Lapisan 2: Detail Teknis")
 * grounded strictly in verified 225-observation BPS data and reproducible derived analytics.
 */
export function InsightsAndRecommendations({
  mode = "full",
}: InsightsAndRecommendationsProps) {
  return (
    <div className="space-y-10">
      {/* PART A: 3 MAIN VERIFIED INSIGHTS */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="li-h3">
              Tiga Temuan Utama (Dari Data ke Insight)
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-li-secondary">
              {mode === "compact"
                ? "Setiap temuan disajikan dalam bahasa sederhana beserta maknanya, disertai tautan lihat detail teknis ke halaman Analisis Data."
                : "Setiap temuan dibuka dengan ringkasan bahasa sederhana, diikuti detail angka dan batas metodologi yang dapat dibuka sesuai kebutuhan."}
            </p>
          </div>
        </div>

        <StaggerGroup className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {MAIN_VERIFIED_INSIGHTS.map((item, idx) => (
            <StaggerItem key={item.id} index={idx} stepMs={90}>
              <Card
                as="article"
                variant="elevated"
                accent={item.accent}
                padding="md"
                className="flex h-full flex-col justify-between gap-4"
              >
                <div className="flex flex-1 flex-col space-y-3">
                  <Badge variant="neutral" className="self-start">
                    {item.tag}
                  </Badge>

                  <div>
                    <h4 className="li-h4">{item.title}</h4>
                    <p
                      className={`mt-1.5 font-heading text-2xl font-extrabold tracking-tight tabular-nums ${ACCENT_STAT_CLASSES[item.accent]}`}
                    >
                      {item.headlineStat}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-li-secondary">
                      {item.headlineUnit}
                    </p>
                  </div>

                  {/* Layer 1: Plain-Language Lead */}
                  <p className="rounded-xl border border-li-info-border/70 bg-li-soft-blue/45 px-3.5 py-2.5 text-sm font-medium leading-relaxed text-li-navy">
                    {item.plainSummary}
                  </p>

                  <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5 text-xs leading-relaxed text-li-text">
                    <strong className="font-semibold text-li-navy">
                      Makna bagi Pembangunan Lampung:
                    </strong>{" "}
                    {item.meaning}
                  </div>
                </div>

                <div className="mt-auto space-y-3 pt-1">
                  <details className="group rounded-xl border border-li-border-soft bg-li-surface-muted/70">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2 text-xs font-semibold text-li-navy select-none hover:bg-li-soft-blue/60">
                      <span>
                        {mode === "full"
                          ? "Detail Teknis, Angka & Batas Klaim"
                          : "Batas Interpretasi & Detail Teknis"}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-li-secondary transition-transform duration-150 group-open:rotate-180"
                      >
                        ▾
                      </span>
                    </summary>
                    <div className="space-y-2.5 border-t border-li-border-soft px-3.5 py-3 text-xs leading-relaxed">
                      {mode === "full" && (
                        <p className="text-li-text">
                          <strong className="font-semibold text-li-navy">
                            Bukti Angka:
                          </strong>{" "}
                          {item.dataEvidence}
                        </p>
                      )}
                      <p className="text-li-secondary">
                        <strong className="font-semibold text-li-navy">
                          Batas Interpretasi:
                        </strong>{" "}
                        {item.limitation}
                      </p>
                      {mode === "compact" && (
                        <div className="pt-0.5">
                          <Link
                            href="/analisis-data/#perbandingan-kesenjangan"
                            prefetch={false}
                            className="inline-flex font-semibold text-li-blue-text hover:text-li-navy hover:underline"
                          >
                            lihat detail teknis →
                          </Link>
                        </div>
                      )}
                    </div>
                  </details>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-li-border-soft pt-3 text-xs">
                    <span className="text-li-secondary">
                      {item.sourceAndPeriod}
                    </span>
                    <Link
                      href={item.detailHref}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center gap-1 font-semibold text-li-blue-text transition-colors hover:text-li-navy hover:underline"
                    >
                      <span>Lihat Bukti</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>

      {/* PART B: 3 EVIDENCE-BASED RECOMMENDATIONS */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="li-h3">
              Bahan Pertimbangan Berbasis Bukti (Dari Insight ke Solusi)
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-li-secondary">
              Disusun sebagai rujukan awal berbasis indikator dan wilayah sasaran
              2021–2025, bukan keputusan resmi maupun bukti sebab-akibat.
            </p>
          </div>
          <Badge variant="success">
            {ACTION_RECOMMENDATIONS.length} Rekomendasi Terarah
          </Badge>
        </div>

        <StaggerGroup className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {ACTION_RECOMMENDATIONS.map((rec, idx) => (
            <StaggerItem key={rec.id} index={idx} stepMs={90}>
              <Card
                as="article"
                variant="elevated"
                accent={rec.accent}
                padding="md"
                className="flex h-full flex-col justify-between gap-4"
              >
                <div className="flex flex-1 flex-col space-y-3">
                  <Badge variant="neutral" className="self-start">
                    {rec.priorityLabel}
                  </Badge>

                  <h4 className="li-h4">{rec.title}</h4>

                  {/* Layer 1: Structured Problem -> Step -> Target -> Monitoring -> Boundary */}
                  <p className="rounded-xl border border-li-border-soft bg-li-canvas px-3.5 py-2.5 text-sm font-medium leading-relaxed text-li-navy">
                    {rec.plainSummary}
                  </p>

                  <div className="space-y-2 text-xs leading-relaxed text-li-text">
                    <p>
                      <strong className="font-semibold text-li-navy">
                        Masalah (dari data):
                      </strong>{" "}
                      {rec.problemFromData}
                    </p>
                    <p>
                      <strong className="font-semibold text-li-navy">
                        Usulan langkah konkret:
                      </strong>{" "}
                      {rec.concreteStep}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-li-navy">
                      Wilayah sasaran:
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {rec.targetRegions.map((reg) => (
                        <span
                          key={reg}
                          className="inline-flex rounded-full border border-li-border bg-li-soft-blue/70 px-2.5 py-0.5 text-xs font-semibold text-li-navy tabular-nums"
                        >
                          {reg}
                        </span>
                      ))}
                    </div>
                    {rec.secondaryTargetTag && (
                      <p className="mt-1.5 inline-flex rounded-lg border border-li-warning-border/70 bg-li-soft-amber/50 px-2.5 py-1 text-[11px] font-medium text-li-navy">
                        {rec.secondaryTargetTag}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-li-border-soft bg-li-surface-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-li-secondary">
                    <p>
                      <strong className="font-semibold text-li-navy">
                        Indikator untuk memantau keberhasilan:
                      </strong>{" "}
                      {rec.monitoringIndicator}
                    </p>
                  </div>
                </div>

                {/* Layer 2: Collapsible Claim Boundaries, Technical Evidence & Support Data (closed by default) */}
                <details className="group mt-auto rounded-xl border border-li-border-soft bg-li-surface-muted/70">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2 text-xs font-semibold text-li-navy select-none hover:bg-li-soft-blue/60">
                    <span>Batas Klaim &amp; Data Pendukung Lanjutan</span>
                    <span
                      aria-hidden="true"
                      className="text-li-secondary transition-transform duration-150 group-open:rotate-180"
                    >
                      ▾
                    </span>
                  </summary>
                  <div className="space-y-2.5 border-t border-li-border-soft px-3.5 py-3 text-xs leading-relaxed">
                    <p className="text-li-secondary">
                      <strong className="font-semibold text-li-navy">
                        Batas klaim:
                      </strong>{" "}
                      {rec.interpretationBoundary}
                    </p>
                    {mode === "full" && (
                      <p className="text-li-secondary">
                        <strong className="font-semibold text-li-navy">
                          Dasar Temuan Teknis:
                        </strong>{" "}
                        {rec.dataBasis}
                      </p>
                    )}
                    <p className="rounded-lg border border-li-border-soft bg-li-surface px-3 py-2 text-li-secondary">
                      <strong className="font-semibold text-li-navy">
                        Data Pendukung Lanjutan:
                      </strong>{" "}
                      {rec.supportingDataNote}
                    </p>
                  </div>
                </details>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <details className="group rounded-2xl border border-li-info-border bg-li-info-bg/70 px-4 py-3 text-xs leading-relaxed text-li-info-fg">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-heading font-bold text-li-navy select-none">
            <span>Batas Interpretasi Dataset 3 Indikator</span>
            <span
              aria-hidden="true"
              className="text-li-secondary transition-transform duration-150 group-open:rotate-180"
            >
              ▾
            </span>
          </summary>
          <p className="mt-2 border-t border-li-info-border/60 pt-2.5 text-li-text">
            Seluruh uraian di atas merupakan rujukan awal berbasis data deskriptif
            BPS 2021–2025, bukan keputusan resmi pemerintah daerah maupun BPS.
            Perancangan program operasional dan analisis kausalitas berada di
            luar cakupan tiga indikator ini dan memerlukan data pendukung
            tambahan (seperti data tingkat kecamatan, sebaran fasilitas pendidikan,
            serta rasio layanan kesehatan).
          </p>
        </details>
      </div>
    </div>
  );
}
