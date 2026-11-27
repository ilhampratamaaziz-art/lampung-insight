import Link from "next/link";
import { Alert, Badge, Card, StaggerGroup, StaggerItem } from "@/components/ui";
import {
  ACTION_RECOMMENDATIONS,
  MAIN_VERIFIED_INSIGHTS,
} from "@/config/insights-recommendations.config";
import type { IndicatorAccent } from "@/types/ui.types";

export interface InsightsAndRecommendationsProps {
  /** Compact mode highlights the 3 insights + 3 recommendations concisely for Beranda */
  readonly mode?: "compact" | "full";
}

const ACCENT_STAT_CLASSES: Record<IndicatorAccent, string> = {
  navy: "text-li-navy",
  poverty: "text-li-blue-text",
  education: "text-li-green-text",
  health: "text-li-amber-text",
};

/**
 * Competition-focused "From Data to Insight, From Insight to Solution" block.
 * Every number, source, period, and boundary matches `BPS_FINAL_EDA_REPORT.md` verbatim.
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
              Disarikan langsung dari 225 observasi BPS tervalidasi (2021–2025)
              dengan sumber, periode, makna temuan, dan batas interpretasi yang
              eksplisit.
            </p>
          </div>
          <Badge variant="primary">3 Insight Terverifikasi</Badge>
        </div>

        <StaggerGroup className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {MAIN_VERIFIED_INSIGHTS.map((item, idx) => (
            <StaggerItem key={item.id} index={idx} stepMs={90}>
              <Card
                as="article"
                variant="interactive"
                accent={item.accent}
                padding="md"
                className="flex h-full flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <Badge variant="neutral">{item.tag}</Badge>

                  <div>
                    <p
                      className={`font-heading text-2xl font-extrabold tracking-tight tabular-nums ${ACCENT_STAT_CLASSES[item.accent]}`}
                    >
                      {item.headlineStat}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-li-secondary">
                      {item.headlineUnit}
                    </p>
                  </div>

                  <h4 className="li-h4">{item.title}</h4>

                  <p className="text-sm leading-relaxed text-li-text">
                    {item.dataEvidence}
                  </p>

                  <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5 text-xs leading-relaxed text-li-text">
                    <strong className="font-semibold text-li-navy">
                      Arti Temuan:
                    </strong>{" "}
                    {item.meaning}
                  </div>

                  {mode === "full" && (
                    <p className="text-xs leading-relaxed text-li-secondary">
                      <strong className="font-semibold text-li-navy">
                        Batas Interpretasi:
                      </strong>{" "}
                      {item.limitation}
                    </p>
                  )}
                </div>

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
              Rekomendasi Berbasis Bukti (Dari Insight ke Solusi)
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-li-secondary">
              Arah tindak lanjut yang terikat langsung pada wilayah sasaran dan
              pola data 2021–2025 tanpa mengarang dampak kebijakan atau klaim
              sebab-akibat.
            </p>
          </div>
          <Badge variant="success">3 Rekomendasi Terarah</Badge>
        </div>

        <StaggerGroup className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {ACTION_RECOMMENDATIONS.map((rec, idx) => (
            <StaggerItem key={rec.id} index={idx} stepMs={90}>
              <Card
                as="article"
                variant="interactive"
                accent={rec.accent}
                padding="md"
                className="flex h-full flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <Badge variant="neutral">{rec.priorityLabel}</Badge>
                  <h4 className="li-h4">{rec.title}</h4>

                  <div>
                    <p className="text-xs font-semibold text-li-navy">
                      Wilayah Sasaran Prioritas:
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
                  </div>

                  <p className="text-sm leading-relaxed text-li-text">
                    <strong className="font-semibold text-li-navy">
                      Arah Aksi:
                    </strong>{" "}
                    {rec.actionDirection}
                  </p>

                  {mode === "full" && (
                    <p className="text-xs leading-relaxed text-li-secondary">
                      <strong className="font-semibold text-li-navy">
                        Dasar Temuan:
                      </strong>{" "}
                      {rec.dataBasis}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-li-border-soft pt-3 text-xs leading-relaxed">
                  <p className="text-li-secondary">
                    <strong className="font-semibold text-li-navy">
                      Batas Klaim:
                    </strong>{" "}
                    {rec.interpretationBoundary}
                  </p>
                  <p className="rounded-xl border border-li-border-soft bg-li-canvas px-3.5 py-2.5 text-li-secondary">
                    <strong className="font-semibold text-li-navy">
                      Data Pendukung Lanjutan:
                    </strong>{" "}
                    {rec.supportingDataNote}
                  </p>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <Alert
          variant="info"
          title="Kejujuran Metodologis: Batas Bukti Dataset 3 Indikator"
        >
          Seluruh rekomendasi di atas disusun secara konservatif untuk menetapkan
          prioritas wilayah dan fokus evaluasi lanjutan berdasarkan pola
          deskriptif BPS 2021–2025. Penetapan anggaran, target kuantitatif
          program, dan analisis kausalitas berada di luar cakupan tiga indikator
          ini dan memerlukan data pendukung tambahan (seperti data tingkat
          kecamatan, rincian realisasi anggaran, serta sebaran fasilitas
          pendidikan dan kesehatan).
        </Alert>
      </div>
    </div>
  );
}
