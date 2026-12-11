"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AiVerifiedResponse,
  EpistemicClassification,
} from "@/lib/ai/types";
import type { AiServiceProviderHeader } from "@/lib/ai-client/api-client";

type ComparisonTableData = NonNullable<AiVerifiedResponse["comparisonTable"]>;

function ComparisonTableCard({
  table,
}: {
  readonly table: ComparisonTableData;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;

    const updateScrollAffordance = () => {
      const remainingRight = el.scrollWidth - el.clientWidth - el.scrollLeft;
      setCanScrollRight(remainingRight > 2);
    };

    const raf = window.requestAnimationFrame(updateScrollAffordance);
    el.addEventListener("scroll", updateScrollAffordance, { passive: true });
    window.addEventListener("resize", updateScrollAffordance);

    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener("scroll", updateScrollAffordance);
      window.removeEventListener("resize", updateScrollAffordance);
    };
  }, [table.columns.length, table.rows.length]);

  const showMobileHint = table.columns.length >= 3 || canScrollRight;

  return (
    <div className="overflow-hidden rounded-xl border border-li-border bg-li-surface">
      <div className="border-b border-li-divider bg-li-surface-muted px-3 py-1.5">
        <p className="font-heading text-[11.5px] font-bold text-li-navy">
          {table.caption}
        </p>
        {showMobileHint && (
          <p
            data-testid="ai-table-mobile-scroll-hint"
            className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-li-blue-text sm:hidden"
          >
            <span>Geser tabel ke kanan untuk melihat kolom lainnya</span>
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M3 8h10m0 0-3.5-3.5M13 8l-3.5 3.5" />
            </svg>
          </p>
        )}
      </div>
      <div className="relative">
        <div
          ref={scrollerRef}
          data-testid="ai-table-scroll-region"
          className="overflow-x-auto overscroll-x-contain"
        >
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-li-divider bg-li-canvas/70">
                {table.columns.map((col, colIdx) => (
                  <th
                    key={`${col}-${colIdx}`}
                    scope="col"
                    className="whitespace-nowrap px-2.5 py-2 font-semibold text-li-navy"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border-soft">
              {table.rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-li-canvas/50">
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="whitespace-nowrap px-2.5 py-1.5 text-li-text tabular-nums"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          aria-hidden="true"
          data-testid="ai-table-scroll-fade"
          className={`pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-li-surface/95 via-li-surface/55 to-transparent transition-opacity duration-150 motion-reduce:transition-none sm:hidden ${
            canScrollRight ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    </div>
  );
}

export interface AiResponseContentProps {
  readonly response: AiVerifiedResponse;
  readonly providerHeader: AiServiceProviderHeader;
  readonly onFollowUpClick: (prompt: string) => void;
  readonly previousUserPrompt?: string;
  readonly disabled?: boolean;
}

const CLARIFICATION_INDICATOR_CHOICES = [
  { label: "Kemiskinan", queryToken: "Kemiskinan" },
  { label: "RLS", queryToken: "Rata-rata Lama Sekolah (RLS)" },
  { label: "UHH", queryToken: "Umur Harapan Hidup (UHH)" },
] as const;

function buildIndicatorClarificationPrompt(
  previousUserPrompt: string | undefined,
  choice: (typeof CLARIFICATION_INDICATOR_CHOICES)[number]
): string {
  const cleaned = previousUserPrompt?.trim();
  if (!cleaned) {
    return `Tampilkan data ${choice.queryToken} 15 kabupaten/kota Lampung tahun 2025.`;
  }
  return `${cleaned} (indikator: ${choice.queryToken})`;
}

function getModeBadge(
  response: AiVerifiedResponse,
  providerHeader: AiServiceProviderHeader
): { readonly label: string; readonly className: string } {
  if (response.status === "out_of_scope") {
    return {
      label: "Di Luar Cakupan Dataset",
      className:
        "border-li-warning-border bg-li-warning-bg text-li-warning-fg",
    };
  }
  if (response.status === "clarification_required") {
    return {
      label: "Perlu Klarifikasi",
      className: "border-li-info-border bg-li-info-bg text-li-info-fg",
    };
  }
  if (response.mode === "deterministic_fallback") {
    return {
      label: "Mode jawaban otomatis berbasis data",
      className: "border-li-info-border bg-li-info-bg text-li-info-fg",
    };
  }
  if (response.mode === "llm_grounded") {
    const via =
      providerHeader === "gemini" || providerHeader === "groq"
        ? ` · ${providerHeader === "gemini" ? "Gemini" : "Groq"}`
        : "";
    return {
      label: `Terverifikasi BPS${via}`,
      className:
        "border-li-success-border bg-li-success-bg text-li-success-fg",
    };
  }
  return {
    label: "Analisis Langsung Data BPS",
    className: "border-li-success-border bg-li-success-bg text-li-success-fg",
  };
}

function getFindingAccentClass(classification: EpistemicClassification): string {
  switch (classification) {
    case "descriptive_fact":
      return "border-l-li-blue";
    case "correlation_only":
      return "border-l-li-amber";
    case "statistical_outlier_valid":
      return "border-l-li-navy";
    case "priority_signal":
      return "border-l-li-green";
    case "scope_boundary":
      return "border-l-li-border-strong";
  }
}

function getClassificationCaption(
  classification: EpistemicClassification
): string {
  switch (classification) {
    case "descriptive_fact":
      return "Fakta Deskriptif BPS";
    case "correlation_only":
      return "Korelasi Deskriptif (Non-Kausal)";
    case "statistical_outlier_valid":
      return "Pencilan Statistik Valid BPS";
    case "priority_signal":
      return "Sinyal Area Investigasi";
    case "scope_boundary":
      return "Batasan Metodologi";
  }
}

export function AiResponseContent({
  response,
  providerHeader,
  onFollowUpClick,
  previousUserPrompt,
  disabled = false,
}: AiResponseContentProps) {
  const modeBadge = getModeBadge(response, providerHeader);

  // Clarification responses must show ONLY one clarifying question + indicator/option buttons
  // (never "Temuan Utama" or "Batasan Metodologi").
  if (response.status === "clarification_required") {
    const showIndicatorButtons =
      response.capability !== "relationship_analysis" &&
      response.capability !== "regional_comparison";

    return (
      <div className="space-y-3 text-left">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${modeBadge.className}`}
          >
            {modeBadge.label}
          </span>
        </div>

        <p className="text-[13.5px] leading-[1.62] text-li-text">
          {response.summary}
        </p>

        {showIndicatorButtons ? (
          <div
            data-testid="ai-clarification-indicator-buttons"
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Pilih indikator BPS untuk melanjutkan pertanyaan"
          >
            {CLARIFICATION_INDICATOR_CHOICES.map((choice) => (
              <button
                key={choice.label}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onFollowUpClick(
                    buildIndicatorClarificationPrompt(
                      previousUserPrompt,
                      choice
                    )
                  )
                }
                className="li-pressable min-h-11 cursor-pointer rounded-lg border border-li-border bg-li-surface px-3 py-1.5 text-[12.5px] font-semibold text-li-navy hover:border-li-blue hover:bg-li-soft-blue disabled:cursor-not-allowed disabled:opacity-55"
              >
                {choice.label}
              </button>
            ))}
          </div>
        ) : (
          response.followUpSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {response.followUpSuggestions.slice(0, 3).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={disabled}
                  onClick={() => onFollowUpClick(suggestion)}
                  className="li-pressable min-h-11 cursor-pointer rounded-lg border border-li-border bg-li-surface px-2.5 py-1.5 text-left text-[12px] font-medium text-li-navy hover:border-li-blue hover:bg-li-soft-blue disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )
        )}
      </div>
    );
  }

  // Ensure follow-up suggestions never leak into keyFindings / Batasan Metodologi
  const followUpNormalizedSet = new Set(
    response.followUpSuggestions.map((s) => s.trim().toLowerCase())
  );
  const filteredFindings = response.keyFindings.filter((finding) => {
    const detailNorm = finding.detail.trim().toLowerCase();
    if (followUpNormalizedSet.has(detailNorm)) return false;
    if (
      finding.classification === "scope_boundary" &&
      (detailNorm.endsWith("?") ||
        /\b(?:pertanyaan\s+lanjutan|klarifikasi\s+diperlukan)\b/i.test(
          finding.title
        ))
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-3 text-left">
      {/* Status & Provenance Header Pill */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${modeBadge.className}`}
        >
          {modeBadge.label}
        </span>
        {response.evidence.length > 0 && (
          <span className="inline-flex items-center rounded-md border border-li-border-soft bg-li-canvas px-2 py-0.5 text-[11px] font-medium text-li-secondary tabular-nums">
            {response.evidence.length} data rujukan BPS
          </span>
        )}
      </div>

      {/* Tier 1: Ringkasan Jawaban (Plain Summary First) */}
      <div>
        <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-li-blue-text">
          Ringkasan Jawaban
        </p>
        <p className="text-[13.5px] leading-[1.62] text-li-text">
          {response.summary}
        </p>
      </div>

      {/* Tier 2: Temuan Utama */}
      {filteredFindings.length > 0 && (
        <div>
          <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wide text-li-secondary">
            Temuan Utama
          </p>
          <ul className="space-y-2" aria-label="Temuan utama">
            {filteredFindings.map((finding, idx) => (
              <li
                key={`${finding.title}-${idx}`}
                className={`rounded-r-lg border border-l-[3px] border-li-border-soft bg-li-canvas/70 px-3 py-2 ${getFindingAccentClass(
                  finding.classification
                )}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <h4 className="font-heading text-[12.5px] font-bold text-li-navy">
                    {finding.title}
                  </h4>
                  <span className="text-[10.5px] font-medium text-li-secondary">
                    {getClassificationCaption(finding.classification)}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.55] text-li-text">
                  {finding.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tier 3: Bukti Angka (Structured Table or Verified Key Figures) */}
      {response.comparisonTable && response.comparisonTable.rows.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-[10.5px] font-bold uppercase tracking-wide text-li-secondary">
            Data Rujukan BPS
          </p>
          <ComparisonTableCard table={response.comparisonTable} />
        </div>
      ) : (
        response.evidence.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10.5px] font-bold uppercase tracking-wide text-li-secondary">
              Data Rujukan BPS
            </p>
            <div className="flex flex-wrap gap-1.5">
              {response.evidence.slice(0, 4).map((ev) => (
                <span
                  key={ev.evidenceId}
                  className="inline-flex items-baseline gap-1.5 rounded-lg border border-li-border-soft bg-li-canvas px-2.5 py-1 text-[11.5px]"
                >
                  <span className="text-li-secondary">
                    {ev.regionName} ({ev.period}):
                  </span>
                  <strong className="font-semibold text-li-navy tabular-nums">
                    {ev.formattedValue}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        )
      )}

      {/* Evidence-Based Recommendation Cards */}
      {response.recommendations && response.recommendations.length > 0 && (
        <div className="space-y-2" aria-label="Area investigasi prioritas">
          {response.recommendations.map((rec, idx) => (
            <div
              key={`${rec.targetArea}-${idx}`}
              className="rounded-xl border border-li-border bg-li-canvas/60 p-3 text-[12.5px]"
            >
              <p className="font-heading font-bold text-li-navy">
                {rec.targetArea}
              </p>
              <p className="mt-1 text-li-text">{rec.suggestedInvestigation}</p>
              {rec.requiredExternalData.length > 0 && (
                <div className="mt-2 rounded-lg border border-li-border-soft bg-li-surface px-2.5 py-2">
                  <p className="text-[11px] font-semibold text-li-secondary">
                    Data pendukung eksternal yang diperlukan sebelum intervensi:
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px] text-li-secondary">
                    {rec.requiredExternalData.map((ext, extIdx) => (
                      <li key={extIdx}>{ext}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tier 4: Detail Statistik yang Bisa Dibuka */}
      <details className="group rounded-xl border border-li-border-soft bg-li-surface-muted/60">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-[12px] font-semibold text-li-navy select-none hover:bg-li-soft-blue/60">
          <span>
            Detail Statistik &amp; Bukti Data, Sumber BPS
            {response.evidence.length > 0
              ? ` (${response.evidence.length})`
              : ""}
          </span>
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-li-secondary transition-transform duration-150 group-open:rotate-180"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </summary>
        <div className="space-y-2.5 border-t border-li-divider px-3 py-2.5 text-[11.5px] text-li-secondary">
          {response.evidence.length > 0 && (
            <div>
              <p className="font-semibold text-li-navy">
                Rujukan Data BPS
              </p>
              <ul className="mt-1.5 space-y-1">
                {response.evidence.slice(0, 8).map((ev) => (
                  <li
                    key={ev.evidenceId}
                    className="flex flex-wrap items-baseline justify-between gap-x-2 rounded-md bg-li-surface px-2 py-1 text-[11.5px]"
                  >
                    <span className="font-medium text-li-text">
                      {ev.regionName} ({ev.period}) · {ev.indicatorOfficialName}
                    </span>
                    <span className="font-semibold text-li-navy tabular-nums">
                      {ev.formattedValue}
                    </span>
                  </li>
                ))}
                {response.evidence.length > 8 && (
                  <li className="text-[11px] italic text-li-secondary">
                    +{response.evidence.length - 8} bukti tambahan tercakup pada
                    tabel di atas.
                  </li>
                )}
              </ul>
            </div>
          )}

          <div>
            <p className="font-semibold text-li-navy">Sumber &amp; Cakupan</p>
            <p className="mt-0.5">
              {response.provenance.sourceInstitution} · Periode{" "}
              {response.provenance.coveragePeriod} ·{" "}
              {response.provenance.regionCount} Kabupaten/Kota · Versi{" "}
              <code className="font-mono text-[10.5px]">
                {response.provenance.datasetVersion}
              </code>
            </p>
          </div>
        </div>
      </details>

      {/* Tier 5: Batasan Metodologi (Concise Visible Boundary Strip) */}
      <div className="rounded-xl border border-li-border-soft bg-li-canvas/80 px-3 py-2 text-[11px] leading-relaxed text-li-secondary">
        <p className="font-semibold text-li-navy">
          Batasan Metodologi · {response.provenance.sourceInstitution} (
          {response.provenance.coveragePeriod})
        </p>
        {response.provenance.limitations.length > 0 ? (
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {response.provenance.limitations.slice(0, 2).map((lim, limIdx) => (
              <li key={limIdx}>{lim}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-0.5">
            Seluruh angka berasal dari 225 observasi data resmi BPS dan
            bersifat deskriptif (tidak membuktikan sebab-akibat).
          </p>
        )}
      </div>

      {/* Follow-up Interactive Suggestions */}
      {response.followUpSuggestions.length > 0 && (
        <div className="pt-0.5">
          <p className="mb-1.5 text-[11px] font-semibold text-li-secondary">
            Pertanyaan lanjutan
          </p>
          <div className="flex flex-wrap gap-1.5">
            {response.followUpSuggestions.slice(0, 3).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={disabled}
                onClick={() => onFollowUpClick(suggestion)}
                className="li-pressable min-h-11 cursor-pointer rounded-lg border border-li-border bg-li-surface px-2.5 py-1.5 text-left text-[12px] font-medium text-li-navy hover:border-li-blue hover:bg-li-soft-blue disabled:cursor-not-allowed disabled:opacity-55"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
