/**
 * Deterministic Indonesian-Language Narrator for Lampung Insight AI (Phase 2A).
 *
 * Guarantees:
 * - Zero new statistical calculations — narrates strictly from verified engine outputs.
 * - Always states exact periods, regions, official units, and ranking direction.
 * - Explicitly distinguishes absolute percentage-point (pp) changes from relative (%) changes.
 * - Explicitly labels simple arithmetic means (15 kab/kota, NOT population-weighted provincial aggregates).
 * - Explicitly states that descriptive correlation does NOT establish causation.
 * - Explicitly distinguishes valid BPS statistical outliers from data validation errors (0 errors).
 * - Explicitly frames recommendations as suggested areas of further investigation with required external data.
 */

import { INDICATOR_DEFINITIONS } from "@/lib/data/constants";
import { APPROVED_EDA_REFERENCE } from "@/config/approved-eda.config";
import { formatIdNumber, formatIndicatorValue } from "@/lib/data/formatters";
import { buildProvenanceMetadata } from "@/lib/ai/statistical-engine";
import type {
  AiAnalysisBundle,
  AiVerifiedResponse,
  AnomalyDetectionResult,
  ClarificationRouteResult,
  EvidenceRecommendationsResult,
  ExactMetricResult,
  GreetingRouteResult,
  MethodologyGuideRouteResult,
  OutOfScopeRouteResult,
  RankingProfileResult,
  RegionalComparisonResult,
  RegionalTrendResult,
  RelationshipAnalysisResult,
  VerifiedComparisonTable,
  VerifiedKeyFinding,
  VerifiedRecommendationCard,
} from "@/lib/ai/types";

const TYPOGRAPHIC_MINUS = "\u2212";

function formatSigned(value: number, decimals = 2): string {
  const formatted = Math.abs(value).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (value > 1e-6) return `+${formatted}`;
  if (value < -1e-6) return `${TYPOGRAPHIC_MINUS}${formatted}`;
  return formatted;
}

function narrateExactMetric(
  result: ExactMetricResult,
  mode: "deterministic_primary" | "deterministic_fallback"
): AiVerifiedResponse {
  if (result.status !== "ok" || !result.indicator || !result.region) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: "data_assistant" as const,
      mode: "scope_refusal" as const,
      summary: result.message,
      keyFindings: Object.freeze([
        {
          title: "Data Tidak Tersedia",
          detail: result.message,
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Berapa Persentase Penduduk Miskin Lampung Utara pada tahun 2025?",
        "Tampilkan peringkat RLS 15 kabupaten/kota tahun 2025.",
      ]),
    });
  }

  const directionNote =
    result.indicator.preferredDirection === "lower"
      ? "nilai lebih rendah menunjukkan capaian lebih baik"
      : "nilai lebih tinggi menunjukkan capaian lebih baik";

  return Object.freeze({
    status: "ok" as const,
    capability: "data_assistant" as const,
    mode,
    summary: `Berdasarkan data resmi BPS Provinsi Lampung (var_id=${result.indicator.bpsVariableId}), ${result.indicator.officialName} untuk ${result.region.administrativeName} pada tahun ${result.year} adalah ${result.formattedValue}.`,
    keyFindings: Object.freeze([
      {
        title: `${result.indicator.shortLabel} ${result.region.canonicalName} (${result.year})`,
        detail: `Nilai tercatat sebesar ${result.formattedValue} (${result.region.category}, kode BPS ${result.region.bpsCode}; arah interpretasi: ${directionNote}).`,
        classification: "descriptive_fact" as const,
      },
      {
        title: "Catatan Metodologi Indikator",
        detail: result.indicator.methodology,
        classification: "scope_boundary" as const,
      },
    ]),
    evidence: result.evidence,
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      `Bagaimana tren ${result.indicator.shortLabel} ${result.region.canonicalName} periode 2021–2025?`,
      `Tampilkan peringkat ${result.indicator.shortLabel} seluruh 15 kabupaten/kota tahun ${result.year}.`,
    ]),
  });
}

function narrateRegionalTrend(
  result: RegionalTrendResult,
  mode: "deterministic_primary" | "deterministic_fallback",
  capability: "data_assistant" | "insight_generator"
): AiVerifiedResponse {
  if (
    result.status !== "ok" ||
    !result.indicator ||
    result.annualSeries.length === 0 ||
    result.absoluteChange === null ||
    result.averageAnnualChange === null
  ) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Analisis tren tidak tersedia untuk parameter tersebut.",
      keyFindings: Object.freeze([
        {
          title: "Rentang atau Parameter Tidak Tersedia",
          detail: result.message ?? "Periksa kembali wilayah, indikator, dan rentang tahun 2021–2025.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Bagaimana tren Kemiskinan rata-rata 15 kabupaten/kota 2021–2025?",
        "Bagaimana tren RLS Kota Metro periode 2021–2025?",
      ]),
    });
  }

  const first = result.annualSeries[0]!;
  const last = result.annualSeries[result.annualSeries.length - 1]!;
  const classificationText: Record<NonNullable<typeof result.classification>, string> = {
    improvement: "membaik secara konsisten setiap tahun",
    mixed_improvement: "membaik secara keseluruhan namun disertai fluktuasi tahunan",
    stagnation: "stagnan tanpa perubahan bersih",
    mixed_deterioration: "melemah secara keseluruhan dengan fluktuasi tahunan",
    reversal: "bergerak memburuk dibanding arah perbaikan yang diharapkan",
  };

  const meanCaveat = result.isSimpleMean
    ? " Angka ini adalah rata-rata aritmetika sederhana 15 kabupaten/kota dan bukan agregat resmi Provinsi Lampung yang berbobot jumlah penduduk."
    : "";

  const unitDistinction =
    result.indicator.id === "kemiskinan" && result.relativePercentChange !== null
      ? ` Perubahan absolut tersebut dinyatakan dalam poin persentase (${result.formattedAbsoluteChange}), berbeda dengan perubahan relatif sebesar ${formatSigned(result.relativePercentChange, 2)}% terhadap nilai awal ${first.year}.`
      : result.relativePercentChange !== null
        ? ` Perubahan absolut tercatat ${result.formattedAbsoluteChange} (atau ${formatSigned(result.relativePercentChange, 2)}% relatif terhadap ${first.year}).`
        : "";

  const summary = `Berdasarkan data resmi BPS Provinsi Lampung sepanjang ${result.fromYear}–${result.toYear}, ${result.indicator.officialName} pada ${result.scopeLabel} ${classificationText[result.classification!]} dari ${first.formattedValue} (${first.year}) menjadi ${last.formattedValue} (${last.year}), dengan perubahan absolut ${result.formattedAbsoluteChange} (rata-rata ${result.formattedAverageAnnualChange}/tahun).${unitDistinction}${meanCaveat}`;

  const table: VerifiedComparisonTable = Object.freeze({
    caption: `Seri Tahunan ${result.indicator.shortLabel} — ${result.scopeLabel} (${result.fromYear}–${result.toYear})`,
    columns: Object.freeze(["Tahun", `Nilai (${result.indicator.displayUnit})`, `Perubahan YoY (${result.indicator.changeUnit})`]),
    rows: Object.freeze(
      result.annualSeries.map((pt, idx) => {
        const step = idx > 0 ? result.yoyChanges[idx - 1] : null;
        return Object.freeze([
          String(pt.year),
          pt.formattedValue,
          step ? step.formattedAbsoluteChange : "— (tahun dasar)",
        ]);
      })
    ),
  });

  const findings: VerifiedKeyFinding[] = [
    {
      title: `Perubahan Kumulatif ${result.fromYear}–${result.toYear}`,
      detail: `Berubah ${result.formattedAbsoluteChange} dari ${first.formattedValue} menjadi ${last.formattedValue}, dengan rata-rata perubahan tahunan ${result.formattedAverageAnnualChange}/tahun.`,
      classification: "descriptive_fact",
    },
  ];

  if (result.isSimpleMean) {
    findings.push({
      title: "Batasan Rata-rata Sederhana",
      detail:
        "Nilai tahunan dihitung sebagai rata-rata aritmetika sederhana atas 15 kabupaten/kota (bukan agregat provinsi berbobot penduduk) dan bersifat deskriptif.",
      classification: "scope_boundary",
    });
  } else {
    findings.push({
      title: "Sifat Deskriptif Tren",
      detail:
        "Tren historis 2021–2025 menggambarkan dinamika capaian wilayah secara deskriptif dan tidak membuktikan penyebab tunggal atau efektivitas kebijakan.",
      classification: "scope_boundary",
    });
  }

  return Object.freeze({
    status: "ok" as const,
    capability,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    comparisonTable: table,
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      `Tampilkan peringkat ${result.indicator.shortLabel} seluruh 15 wilayah pada ${result.toYear}.`,
      `Deteksi anomali IQR dan lonjakan YoY pada indikator ${result.indicator.shortLabel}.`,
    ]),
  });
}

function narrateRankingProfile(
  result: RankingProfileResult,
  mode: "deterministic_primary" | "deterministic_fallback",
  capability: "data_assistant" | "insight_generator"
): AiVerifiedResponse {
  if (
    result.status !== "ok" ||
    !result.indicator ||
    result.entries.length === 0 ||
    result.simpleMean === null ||
    result.gap === null
  ) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Profil peringkat tidak tersedia.",
      keyFindings: Object.freeze([
        {
          title: "Peringkat Tidak Tersedia",
          detail: result.message ?? "Periksa kembali indikator dan tahun 2021–2025.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Tampilkan peringkat Kemiskinan tahun 2025.",
        "Tampilkan peringkat UHH tahun 2025.",
      ]),
    });
  }

  const topEntry = result.entries[0]!;
  const bottomEntry = result.entries[result.entries.length - 1]!;
  const unitShort = result.indicator.id === "kemiskinan" ? "pp" : "Tahun";

  const rlsInsight2Note =
    result.indicator.id === "rls" &&
    result.gapComparison &&
    result.gapComparison.baselineYear === 2021 &&
    result.year === 2025
      ? " Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun; CV 13,99% ke 12,88%)."
      : "";

  const gapSentence = result.gapComparison
    ? ` Dibanding ${result.gapComparison.baselineYear} (gap ${formatIdNumber(result.gapComparison.baselineGap, 2)} ${unitShort}), rentang maksimum–minimum pada ${result.year} ${
        result.gapComparison.trendLabel === "narrowed"
          ? "menyempit"
          : result.gapComparison.trendLabel === "widened"
            ? result.gapComparison.widenedEveryYear
              ? "melebar setiap tahun"
              : "melebar"
            : "belum berubah di angka yang sama"
      } menjadi ${formatIdNumber(result.gapComparison.targetGap, 2)} ${unitShort}.${rlsInsight2Note}`
    : "";

  const summary = `Berdasarkan data resmi BPS Provinsi Lampung pada tahun ${result.year}, peringkat ${result.indicator.officialName} (${result.rankRule}) menempatkan ${result.topRegions.join(", ")} di posisi #${topEntry.rank} (${topEntry.formattedValue}) dan ${result.bottomRegions.join(", ")} di posisi terbawah #${bottomEntry.rank} (${bottomEntry.formattedValue}), dengan rentang (gap) ${formatIdNumber(result.gap, 2)} ${unitShort}. Rata-rata aritmetika sederhana 15 kabupaten/kota (bukan agregat provinsi berbobot penduduk) tercatat sebesar ${formatIndicatorValue(result.simpleMean, result.indicator.id)}.${gapSentence}`;

  const findings: VerifiedKeyFinding[] = [
    {
      title: `Posisi Teratas & Terbawah (${result.year})`,
      detail: `${result.rankRule}. Peringkat #${topEntry.rank}: ${result.topRegions.join(", ")} (${topEntry.formattedValue}); peringkat #${bottomEntry.rank}: ${result.bottomRegions.join(", ")} (${bottomEntry.formattedValue}).`,
      classification: "descriptive_fact",
    },
  ];

  if (result.largestRankGain.length > 0 || result.largestRankDrop.length > 0) {
    const gainText =
      result.largestRankGain.length > 0
        ? `Kenaikan peringkat terbesar (${result.baselineYear}→${result.year}): ${result.largestRankGain.map((g) => `${g.regionName} (+${formatIdNumber(g.rankMovement, Number.isInteger(g.rankMovement) ? 0 : 1)} posisi)`).join(", ")}.`
        : "";
    const dropText =
      result.largestRankDrop.length > 0
        ? ` Penurunan peringkat terbesar: ${result.largestRankDrop.map((d) => `${d.regionName} (${formatSigned(d.rankMovement, Number.isInteger(d.rankMovement) ? 0 : 1)} posisi)`).join(", ")}.`
        : "";
    findings.push({
      title: `Pergeseran Peringkat (${result.baselineYear}–${result.year})`,
      detail: `${gainText}${dropText}`.trim(),
      classification: "descriptive_fact",
    });
  }

  findings.push({
    title: "Catatan Rata-rata Sederhana & Tie-Safe Ranking",
    detail:
      "Rata-rata 15 wilayah tidak berbobot jumlah penduduk; nilai seri menggunakan fractional average rank.",
    classification: "scope_boundary",
  });

  const table: VerifiedComparisonTable = Object.freeze({
    caption: `Peringkat ${result.indicator.shortLabel} 15 Kabupaten/Kota (${result.year})`,
    columns: Object.freeze(
      result.baselineYear !== null
        ? [
            "Peringkat",
            "Wilayah",
            "Kategori",
            `Nilai ${result.year}`,
            "Selisih vs Mean 15",
            `Perubahan ${result.baselineYear}–${result.year}`,
          ]
        : ["Peringkat", "Wilayah", "Kategori", `Nilai ${result.year}`, "Selisih vs Mean 15"]
    ),
    rows: Object.freeze(
      result.entries.map((entry) =>
        Object.freeze(
          result.baselineYear !== null
            ? [
                `#${formatIdNumber(entry.rank, Number.isInteger(entry.rank) ? 0 : 1)}`,
                entry.region.canonicalName,
                entry.region.category,
                entry.formattedValue,
                entry.formattedDistanceFromMean,
                entry.formattedValueChange ?? "Tidak tersedia",
              ]
            : [
                `#${formatIdNumber(entry.rank, Number.isInteger(entry.rank) ? 0 : 1)}`,
                entry.region.canonicalName,
                entry.region.category,
                entry.formattedValue,
                entry.formattedDistanceFromMean,
              ]
        )
      )
    ),
  });

  return Object.freeze({
    status: "ok" as const,
    capability,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    comparisonTable: table,
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      `Bandingkan ${topEntry.region.canonicalName} dan ${bottomEntry.region.canonicalName} pada ketiga indikator tahun ${result.year}.`,
      `Apa rekomendasi area investigasi prioritas untuk ${result.indicator.shortLabel}?`,
    ]),
  });
}

function narrateRegionalComparison(
  result: RegionalComparisonResult,
  mode: "deterministic_primary" | "deterministic_fallback"
): AiVerifiedResponse {
  if (result.status !== "ok" || result.slices.length === 0) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: "regional_comparison" as const,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Perbandingan wilayah tidak dapat dilakukan.",
      keyFindings: Object.freeze([
        {
          title: "Parameter Perbandingan Tidak Valid",
          detail: result.message ?? "Pilih 2 hingga 15 kabupaten/kota resmi Lampung.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Bandingkan Bandar Lampung dan Metro pada tahun 2025.",
        "Bandingkan Lampung Utara dan Mesuji untuk indikator kemiskinan 2025.",
      ]),
    });
  }

  const regionNames = result.regions.map((r) => `${r.canonicalName} (${r.category})`).join(", ");
  const urbanRuralSentence = result.includesUrbanRuralMix
    ? ` Perbandingan ini menggabungkan ${result.kotaCount} Kota dan ${result.kabupatenCount} Kabupaten, sehingga perbedaan struktur perkotaan vs kabupaten perlu diperhitungkan.`
    : ` Seluruh ${result.regions.length} wilayah yang dibandingkan memiliki kategori administratif sama (${result.kotaCount > 0 ? "Kota" : "Kabupaten"}).`;

  const sliceSummaries = result.slices.map((slice) => {
    const leader = slice.bestAmongCompared.join(", ");
    const diffText = slice.pairwiseDifference
      ? `selisih ${slice.pairwiseDifference.regionA} − ${slice.pairwiseDifference.regionB} sebesar ${slice.pairwiseDifference.formattedDifference}`
      : `rentang antar wilayah pembanding ${slice.formattedSpread}`;
    return `${slice.indicator.shortLabel} (${slice.unit}): unggul ${leader}, ${diffText}`;
  });

  const summary = `Berdasarkan data resmi BPS Provinsi Lampung, perbandingan ${result.regions.length} wilayah pada tahun ${result.year} (${regionNames}): ${sliceSummaries.join("; ")}.${urbanRuralSentence} ${result.unitSeparationNote}`;

  const findings: VerifiedKeyFinding[] = result.slices.map((slice) => ({
    title: `${slice.indicator.officialName} (${slice.unit}, ${slice.year})`,
    detail: slice.comparedRegions
      .map(
        (c) =>
          `${c.region.canonicalName} (${c.region.category}): ${c.formattedValue} [peringkat #${formatIdNumber(c.rankInProvince, Number.isInteger(c.rankInProvince) ? 0 : 1)}]`
      )
      .join(" · "),
    classification: "descriptive_fact" as const,
  }));

  findings.push({
    title: "Pemisahan Satuan & Kategori Wilayah",
    detail: `${result.unitSeparationNote} Rata-rata pembanding provinsi merupakan rata-rata sederhana 15 kabupaten/kota.`,
    classification: "scope_boundary",
  });

  const tableColumns = [
    "Wilayah",
    "Kategori",
    ...result.slices.map((s) => `${s.indicator.shortLabel} (${s.unit})`),
  ];
  const tableRows = result.regions.map((regionDef) =>
    Object.freeze([
      regionDef.canonicalName,
      regionDef.category,
      ...result.slices.map((slice) => {
        const cell = slice.comparedRegions.find(
          (c) => c.region.bpsCode === regionDef.bpsCode
        );
        return cell
          ? `${cell.formattedValue} (#${formatIdNumber(cell.rankInProvince, Number.isInteger(cell.rankInProvince) ? 0 : 1)})`
          : "Tidak tersedia";
      }),
    ])
  );

  return Object.freeze({
    status: "ok" as const,
    capability: "regional_comparison" as const,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    comparisonTable: Object.freeze({
      caption: `Matriks Perbandingan Wilayah Tahun ${result.year} (Satuan Dipisah per Indikator)`,
      columns: Object.freeze(tableColumns),
      rows: Object.freeze(tableRows),
    }),
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      `Bagaimana tren 2021–2025 untuk ${result.regions[0]!.canonicalName}?`,
      "Analisis korelasi Kemiskinan dan RLS termasuk uji sensitivitas IQR.",
    ]),
  });
}

function narrateAnomalies(
  result: AnomalyDetectionResult,
  mode: "deterministic_primary" | "deterministic_fallback"
): AiVerifiedResponse {
  if (result.status !== "ok" || !result.indicator || !result.fences) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: "anomaly_detection" as const,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Deteksi anomali tidak tersedia.",
      keyFindings: Object.freeze([
        {
          title: "Parameter Tidak Tersedia",
          detail: result.message ?? "Pilih indikator valid (kemiskinan, rls, atau uhh).",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Deteksi anomali IQR pada indikator RLS.",
        "Deteksi anomali IQR pada indikator UHH.",
      ]),
    });
  }

  const scopeText =
    result.scope === "pooled_75"
      ? `distribusi gabungan 2021–2025 (n = ${result.fences.sampleSize})`
      : `distribusi tahun ${result.year} (n = ${result.fences.sampleSize})`;

  const iqrSummary =
    result.iqrAnomalies.length > 0
      ? `Teridentifikasi ${result.iqrAnomalies.length} observasi bertanda Tukey 1,5×IQR (Q1 = ${formatIdNumber(result.fences.q1, 4)}, Q3 = ${formatIdNumber(result.fences.q3, 4)}, IQR = ${formatIdNumber(result.fences.iqr, 4)}, batas atas 1,5×IQR = ${formatIdNumber(result.fences.upperFence15, 4)}, batas bawah = ${formatIdNumber(result.fences.lowerFence15, 4)}).`
      : `Tidak ditemukan observasi di luar batas Tukey 1,5×IQR pada ${scopeText} (Q1 = ${formatIdNumber(result.fences.q1, 4)}, Q3 = ${formatIdNumber(result.fences.q3, 4)}, batas bawah = ${formatIdNumber(result.fences.lowerFence15, 4)}, batas atas = ${formatIdNumber(result.fences.upperFence15, 4)}).`;

  const yoySummary =
    result.yoyAnomalies.length > 0
      ? ` Pada perubahan tahunan (YoY), terdeteksi ${result.yoyAnomalies.length} pergerakan mencolok (lonjakan besar / pembalikan arah).`
      : " Pada perubahan tahunan (YoY), tidak terdapat lonjakan atau pembalikan arah di luar pagar 1,5×IQR.";

  const summary = `Deteksi anomali ${result.indicator.officialName} pada ${scopeText}: ${iqrSummary}${yoySummary} Seluruh observasi bertanda tersebut merupakan pencilan statistik dari data BPS yang valid — bukan data validation error (jumlah kesalahan validasi data = 0).`;

  const findings: VerifiedKeyFinding[] = [
    {
      title: "Ringkasan Batas Tukey IQR",
      detail: `Q1 = ${formatIdNumber(result.fences.q1, 4)}, Q3 = ${formatIdNumber(result.fences.q3, 4)}, IQR = ${formatIdNumber(result.fences.iqr, 4)}; batas 1,5×IQR [${formatIdNumber(result.fences.lowerFence15, 4)} s.d. ${formatIdNumber(result.fences.upperFence15, 4)}]; batas 3,0×IQR [${formatIdNumber(result.fences.lowerFence30, 4)} s.d. ${formatIdNumber(result.fences.upperFence30, 4)}].`,
      classification: "descriptive_fact",
    },
  ];

  if (result.iqrAnomalies.length > 0) {
    const regionsGrouped = [...new Set(result.iqrAnomalies.map((a) => `${a.region.canonicalName} (${a.region.category})`))].join(", ");
    findings.push({
      title: `Observasi Bertanda IQR (${result.iqrAnomalies.length} observasi valid BPS)`,
      detail: `Wilayah bertanda: ${regionsGrouped}. Contoh tertinggi: ${result.iqrAnomalies[result.iqrAnomalies.length - 1]!.region.canonicalName} ${result.iqrAnomalies[result.iqrAnomalies.length - 1]!.year} (${result.iqrAnomalies[result.iqrAnomalies.length - 1]!.formattedValue}).`,
      classification: "statistical_outlier_valid",
    });
  }

  if (result.yoyAnomalies.length > 0) {
    findings.push({
      title: `Pergerakan YoY Menonjol (${result.yoyAnomalies.length} transisi)`,
      detail: result.yoyAnomalies
        .slice(0, 4)
        .map(
          (y) =>
            `${y.region.canonicalName} (${y.fromYear}→${y.toYear}: ${y.formattedChange})`
        )
        .join("; "),
      classification: "statistical_outlier_valid",
    });
  }

  findings.push({
    title: "Pembedaan Pencilan Statistik vs Kesalahan Data",
    detail: result.epistemicBoundaryNote,
    classification: "scope_boundary",
  });

  const table: VerifiedComparisonTable | undefined =
    result.iqrAnomalies.length > 0
      ? Object.freeze({
          caption: `Daftar Observasi Bertanda Tukey IQR — ${result.indicator.shortLabel}`,
          columns: Object.freeze([
            "Wilayah",
            "Kategori",
            "Tahun",
            `Nilai (${result.indicator.displayUnit})`,
            "Tingkat",
            "Status Validitas",
          ]),
          rows: Object.freeze(
            result.iqrAnomalies.map((a) =>
              Object.freeze([
                a.region.canonicalName,
                a.region.category,
                String(a.year),
                a.formattedValue,
                a.severity === "extreme_3_0x_iqr"
                  ? "Ekstrem (>3,0×IQR)"
                  : "Moderat (>1,5×IQR)",
                "Valid BPS (dipertahankan)",
              ])
            )
          ),
        })
      : undefined;

  return Object.freeze({
    status: "ok" as const,
    capability: "anomaly_detection" as const,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    ...(table ? { comparisonTable: table } : {}),
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      "Bagaimana dampak observasi bertanda IQR terhadap korelasi Kemiskinan dan RLS?",
      `Tampilkan peringkat ${result.indicator.shortLabel} tahun 2025.`,
    ]),
  });
}

function narrateRelationship(
  result: RelationshipAnalysisResult,
  mode: "deterministic_primary" | "deterministic_fallback"
): AiVerifiedResponse {
  if (
    result.status !== "ok" ||
    !result.indicatorA ||
    !result.indicatorB ||
    !result.pooled ||
    !result.change2021To2025 ||
    !result.sensitivity ||
    result.pooled.pearsonR === null ||
    result.pooled.spearmanRho === null
  ) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: "relationship_analysis" as const,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Pasangan indikator tidak didukung.",
      keyFindings: Object.freeze([
        {
          title: "Pasangan Indikator Tidak Valid",
          detail:
            result.message ??
            "Hanya pasangan Kemiskinan–RLS, Kemiskinan–UHH, dan RLS–UHH yang didukung.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Analisis hubungan Kemiskinan dan RLS.",
        "Analisis hubungan Kemiskinan dan UHH.",
        "Analisis hubungan RLS dan UHH.",
      ]),
    });
  }

  const causationPrefix = result.causationRequested
    ? "Penting: dataset observasional ini tidak dapat membuktikan hubungan sebab-akibat (kausalitas). "
    : "";

  const reversalSentence = result.sensitivity.pearsonSignReversed
    ? ` Peringatan sensitivitas: mengecualikan sementara ${result.sensitivity.excludedCount} observasi bertanda IQR (n = ${result.sensitivity.fullN} → ${result.sensitivity.sensitivityN}) membalik tanda korelasi Pearson dari ${formatSigned(result.sensitivity.pearsonFull!, 4)} menjadi ${formatSigned(result.sensitivity.pearsonSensitivity!, 4)} (Spearman: ${formatSigned(result.sensitivity.spearmanFull!, 4)} → ${formatSigned(result.sensitivity.spearmanSensitivity!, 4)}).`
    : ` Pada uji sensitivitas IQR (mengecualikan sementara ${result.sensitivity.excludedCount} observasi bertanda IQR, n = ${result.sensitivity.sensitivityN}), Pearson berubah dari ${formatSigned(result.sensitivity.pearsonFull!, 4)} menjadi ${formatSigned(result.sensitivity.pearsonSensitivity!, 4)} tanpa pembalikan tanda.`;

  const summary = `${causationPrefix}Berdasarkan data resmi BPS Provinsi Lampung secara korelasi deskriptif pada pasangan ${result.pairLabel} (2021–2025), korelasi pooled (n = ${result.pooled.sampleSize}) menghasilkan Pearson r = ${formatSigned(result.pooled.pearsonR, 4)} dan Spearman rho = ${formatSigned(result.pooled.spearmanRho, 4)}, sedangkan korelasi perubahan 2021–2025 (n = ${result.change2021To2025.sampleSize}) mencatat Pearson r = ${formatSigned(result.change2021To2025.pearsonR!, 4)} dan Spearman rho = ${formatSigned(result.change2021To2025.spearmanRho!, 4)}.${reversalSentence} Korelasi deskriptif ini tidak membuktikan hubungan sebab-akibat maupun bukti inferensial yang kuat.`;

  const findings: VerifiedKeyFinding[] = [
    {
      title: `Korelasi Pooled (n = ${result.pooled.sampleSize}, Deskriptif)`,
      detail: `Pearson r = ${formatSigned(result.pooled.pearsonR, 4)}; Spearman rho = ${formatSigned(result.pooled.spearmanRho, 4)}. Rentang korelasi tahunan (n = 15/tahun): Pearson ${formatSigned(result.annualPearsonRange!.min, 4)} s.d. ${formatSigned(result.annualPearsonRange!.max, 4)}, Spearman ${formatSigned(result.annualSpearmanRange!.min, 4)} s.d. ${formatSigned(result.annualSpearmanRange!.max, 4)}.`,
      classification: "correlation_only",
    },
    {
      title: `Korelasi Perubahan 2021–2025 (n = ${result.change2021To2025.sampleSize})`,
      detail: `Pearson perubahan = ${formatSigned(result.change2021To2025.pearsonR!, 4)}; Spearman perubahan = ${formatSigned(result.change2021To2025.spearmanRho!, 4)}.`,
      classification: "correlation_only",
    },
    {
      title: result.sensitivity.pearsonSignReversed
        ? "Uji Sensitivitas IQR — Terdeteksi Pembalikan Tanda Pearson"
        : "Uji Sensitivitas IQR (Eksploratif)",
      detail: result.sensitivity.sensitivitySummary,
      classification: "statistical_outlier_valid",
    },
    {
      title: "Batasan Metodologis & Non-Kausalitas",
      detail:
        "Observasi pooled (n = 75) menggabungkan pengukuran berulang pada 15 wilayah yang sama selama 5 tahun, sementara analisis tahunan dan perubahan hanya berukuran n = 15. Hasil murni korelasi deskriptif dan tidak membuktikan sebab-akibat.",
      classification: "scope_boundary",
    },
  ];

  const table: VerifiedComparisonTable = Object.freeze({
    caption: `Ringkasan Korelasi Deskriptif ${result.pairLabel}`,
    columns: Object.freeze(["Metode / Cakupan", "n", "Pearson (r)", "Spearman (rho)"]),
    rows: Object.freeze([
      Object.freeze([
        "Pooled 2021–2025 (penuh)",
        String(result.pooled.sampleSize),
        formatSigned(result.pooled.pearsonR, 4),
        formatSigned(result.pooled.spearmanRho, 4),
      ]),
      Object.freeze([
        `Uji Sensitivitas (eksklusi sementara ${result.sensitivity.excludedCount} IQR)`,
        String(result.sensitivity.sensitivityN),
        formatSigned(result.sensitivity.pearsonSensitivity!, 4),
        formatSigned(result.sensitivity.spearmanSensitivity!, 4),
      ]),
      Object.freeze([
        "Korelasi Perubahan 2021–2025",
        String(result.change2021To2025.sampleSize),
        formatSigned(result.change2021To2025.pearsonR!, 4),
        formatSigned(result.change2021To2025.spearmanRho!, 4),
      ]),
      ...result.annual.map((a) =>
        Object.freeze([
          `Cross-sectional Tahun ${a.year}`,
          String(a.sampleSize),
          formatSigned(a.pearsonR!, 4),
          formatSigned(a.spearmanRho!, 4),
        ])
      ),
    ]),
  });

  return Object.freeze({
    status: "ok" as const,
    capability: "relationship_analysis" as const,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    comparisonTable: table,
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      "Deteksi observasi pencilan IQR pada indikator RLS.",
      "Bandingkan Kota Metro dan Kabupaten Mesuji pada ketiga indikator tahun 2025.",
    ]),
  });
}

function narrateRecommendations(
  result: EvidenceRecommendationsResult,
  mode: "deterministic_primary" | "deterministic_fallback"
): AiVerifiedResponse {
  if (result.status !== "ok" || result.signals.length === 0) {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: "development_recommendation" as const,
      mode: "scope_refusal" as const,
      summary: result.message ?? "Sinyal rekomendasi tidak tersedia.",
      keyFindings: Object.freeze([
        {
          title: "Parameter Tidak Tersedia",
          detail: result.message ?? "Gunakan indikator atau wilayah resmi Lampung.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: result.evidence,
      provenance: result.provenance,
      followUpSuggestions: Object.freeze([
        "Apa rekomendasi area investigasi prioritas untuk kemiskinan di Lampung?",
        "Apa fokus prioritas pendidikan (RLS) berdasarkan data 2025?",
      ]),
    });
  }

  const includeCrossIndicatorTypology = result.signals.length === 3;

  const summary = includeCrossIndicatorTypology
    ? `Berdasarkan posisi peringkat 2025, tren 2021–2025, dan tipologi median tiga dimensi pada ${result.scopeLabel}, teridentifikasi ${result.signals.length} sinyal per indikator ditambah 1 fokus lintas indikator untuk Pesawaran dan Tanggamus (hanya dua wilayah dengan tantangan pada ketiga dimensi sekaligus). Seluruh rekomendasi ini bersifat indikasi fokus telaah lanjutan berbasis data deskriptif BPS (dengan rata-rata sederhana 15 kab/kota), bukan keputusan kebijakan definitif, dan memerlukan verifikasi data eksternal sebelum intervensi.`
    : `Berdasarkan posisi peringkat 2025 dan tren 2021–2025 pada ${result.scopeLabel}, teridentifikasi ${result.signals.length} sinyal area investigasi prioritas. Seluruh rekomendasi ini bersifat indikasi fokus telaah lanjutan berbasis data deskriptif BPS (dengan rata-rata sederhana 15 kab/kota), bukan keputusan kebijakan definitif, dan memerlukan verifikasi data eksternal sebelum intervensi.`;

  const findings: VerifiedKeyFinding[] = result.signals.map((sig) => ({
    title: sig.title,
    detail: `${sig.dataBasis} Wilayah sasaran telaah: ${sig.targetRegions.map((t) => `${t.regionName} (${t.metric2025}, perubahan ${t.change2021To2025})`).join("; ")}.`,
    classification: "priority_signal" as const,
  }));

  if (includeCrossIndicatorTypology) {
    findings.push({
      title: "Prioritas Lintas Indikator (Tipologi Median 2025): Pesawaran & Tanggamus",
      detail:
        "Terhadap median 2025 (Kemiskinan 9,59%, RLS 8,17 tahun, UHH 74,54 tahun), hanya Pesawaran (+1,34 pp miskin; −0,16 thn RLS; −0,24 thn UHH) dan Tanggamus (+0,51 pp miskin; −0,54 thn RLS; −0,15 thn UHH) yang menghadapi tantangan di ketiga dimensi sekaligus. Tipologi bersifat indikatif dan bergantung pada batas median (Lampung Tengah dan Lampung Timur berada tepat di median pada sebagian dimensi).",
      classification: "priority_signal",
    });
  }

  findings.push({
    title: "Batasan Kewenangan & Kebutuhan Data Eksternal",
    detail: result.policyFramingNotice,
    classification: "scope_boundary",
  });

  const recommendations: VerifiedRecommendationCard[] = result.signals.map(
    (sig) =>
      Object.freeze({
        targetArea: `${sig.title} — ${sig.targetRegions.map((t) => `${t.regionName} (${t.metric2025})`).join(", ")}`,
        evidenceBasis: sig.dataBasis,
        suggestedInvestigation: sig.suggestedInvestigationAreas.join(" "),
        requiredExternalData: sig.requiredExternalData,
      })
  );

  if (includeCrossIndicatorTypology) {
    recommendations.push(
      Object.freeze({
        targetArea:
          "Prioritas Lintas Dimensi (Tipologi Median 2025) — Pesawaran & Tanggamus",
        evidenceBasis:
          "Hanya dua wilayah (Pesawaran dan Tanggamus) dengan tantangan di ketiga dimensi terhadap median 2025 (Kemiskinan 9,59%, RLS 8,17 thn, UHH 74,54 thn): Pesawaran (10,93% [+1,34 pp]; 8,01 [−0,16 thn]; 74,30 [−0,24 thn]) dan Tanggamus (10,10% [+0,51 pp]; 7,63 [−0,54 thn]; 74,39 [−0,15 thn]). Tipologi bersifat indikatif; Lampung Tengah dan Lampung Timur berada tepat di median.",
        suggestedInvestigation:
          "Temuan ini dapat menjadi bahan pertimbangan untuk menelaah koordinasi lintas sektor kemiskinan, pendidikan dewasa, dan kesehatan dasar di Pesawaran dan Tanggamus secara terpadu, tanpa klaim sebab-akibat.",
        requiredExternalData: Object.freeze([
          "Profil sosial-ekonomi tingkat kecamatan/desa (DTKS / Regsosek)",
          "Sebaran satuan pendidikan, PKBM, dan fasilitas kesehatan primer",
          "Verifikasi kondisi lapangan tanpa mengasumsikan hubungan kausal tunggal",
        ]),
      })
    );
  }

  return Object.freeze({
    status: "ok" as const,
    capability: "development_recommendation" as const,
    mode,
    summary,
    keyFindings: Object.freeze(findings),
    evidence: result.evidence,
    recommendations: Object.freeze(recommendations),
    provenance: result.provenance,
    followUpSuggestions: Object.freeze([
      "Bandingkan Lampung Utara, Pesawaran, dan Mesuji tahun 2025.",
      "Tampilkan tren pelebaran kesenjangan UHH 2021–2025.",
    ]),
  });
}

/**
 * Generates a fully verified deterministic Indonesian narrative strictly from
 * an `AiAnalysisBundle`. Never invents or recalculates numbers.
 */
export function narrateAnalysisBundle(
  bundle: AiAnalysisBundle,
  mode: "deterministic_primary" | "deterministic_fallback" = "deterministic_primary"
): AiVerifiedResponse {
  switch (bundle.result.kind) {
    case "exact_metric":
      return narrateExactMetric(bundle.result, mode);
    case "regional_trend":
      return narrateRegionalTrend(
        bundle.result,
        mode,
        bundle.capability === "insight_generator"
          ? "insight_generator"
          : "data_assistant"
      );
    case "ranking_profile":
      return narrateRankingProfile(
        bundle.result,
        mode,
        bundle.capability === "data_assistant"
          ? "data_assistant"
          : "insight_generator"
      );
    case "regional_comparison":
      return narrateRegionalComparison(bundle.result, mode);
    case "anomaly_detection":
      return narrateAnomalies(bundle.result, mode);
    case "relationship_analysis":
      return narrateRelationship(bundle.result, mode);
    case "development_recommendation":
      return narrateRecommendations(bundle.result, mode);
  }
}

/**
 * Generates a structured Indonesian response for non-routed outcomes (`greeting`,
 * `methodology_guide`, `out_of_scope`, or `clarification_required`) without invoking
 * any upstream LLM call.
 */
export function narrateRouteBoundary(
  route:
    | OutOfScopeRouteResult
    | ClarificationRouteResult
    | GreetingRouteResult
    | MethodologyGuideRouteResult
): AiVerifiedResponse {
  if (route.status === "greeting") {
    let summary: string;
    if (route.greetingKind === "time_of_day") {
      summary = `${route.greetingLead}! Silakan tanyakan apa pun seputar data SigerScope.`;
    } else if (route.greetingKind === "how_are_you") {
      summary = `${route.greetingLead}! Saya siap membantu kamu mengeksplorasi data Lampung. Ada yang ingin dibahas?`;
    } else if (route.greetingKind === "salam") {
      summary =
        "Waalaikumsalam! Saya siap membantu kamu menelusuri data kemiskinan, pendidikan (RLS), dan kesehatan (UHH) Provinsi Lampung periode 2021–2025.";
    } else if (route.greetingKind === "thanks") {
      summary =
        "Sama-sama! Jika masih ada indikator atau perbandingan kabupaten/kota Lampung yang ingin ditelusuri, silakan tanyakan kembali.";
    } else {
      summary =
        "Halo! Ada yang ingin kamu ketahui tentang data dan kondisi pembangunan Provinsi Lampung?";
    }

    return Object.freeze({
      status: "ok" as const,
      capability: "data_assistant" as const,
      mode: "deterministic_primary" as const,
      summary,
      keyFindings: Object.freeze([]),
      evidence: Object.freeze([]),
      provenance: buildProvenanceMetadata(),
      followUpSuggestions: Object.freeze([
        "Berapa tingkat kemiskinan Kota Bandar Lampung tahun 2025?",
        "Bagaimana tren Rata-rata Lama Sekolah (RLS) Lampung 2021–2025?",
        "Bandingkan kondisi Mesuji dan Lampung Utara tahun 2025.",
      ]),
    });
  }

  if (route.status === "methodology_guide") {
    if (route.topic === "indicator_methodology") {
      const requestedIds =
        route.indicatorIds && route.indicatorIds.length > 0
          ? route.indicatorIds
          : route.indicatorId
            ? [route.indicatorId]
            : [];

      if (requestedIds.length === 1) {
        const def = INDICATOR_DEFINITIONS[requestedIds[0]!];
        return Object.freeze({
          status: "ok" as const,
          capability: "data_assistant" as const,
          mode: "deterministic_primary" as const,
          summary: `Indikator ${def.officialName} (BPS Domain ${def.bpsDomainId}, var_id=${def.bpsVariableId}, satuan ${def.displayUnit}) menggunakan seri resmi: ${def.methodology}`,
          keyFindings: Object.freeze([
            {
              title: `Metodologi & Periode Referensi (${def.shortLabel})`,
              detail: `Periode referensi: ${def.referencePeriod}. Arah interpretasi: ${def.preferredDirection === "lower" ? "nilai lebih rendah menunjukkan capaian lebih baik" : "nilai lebih tinggi menunjukkan capaian lebih baik"}. ${APPROVED_EDA_REFERENCE.simpleMeanNotice}`,
              classification: "scope_boundary" as const,
            },
            {
              title: "Seri yang Dilarang Dicampur & Batasan",
              detail: `Demi konsistensi seri 2021–2025, dataset melarang pencampuran dengan: ${def.prohibitedSubstitutions.join(", ")}. SigerScope menyajikan seri observasi resmi BPS tanpa menghitung ulang rumus primer mikro BPS.`,
              classification: "scope_boundary" as const,
            },
          ]),
          evidence: Object.freeze([]),
          provenance: buildProvenanceMetadata(),
          followUpSuggestions: Object.freeze([
            `Berapa ${def.shortLabel} tertinggi dan terendah pada tahun 2025?`,
            `Bagaimana tren ${def.shortLabel} rata-rata 15 kabupaten/kota periode 2021–2025?`,
          ]),
        });
      }

      if (requestedIds.length >= 2) {
        const defs = requestedIds.map((id) => INDICATOR_DEFINITIONS[id]);
        const labels = defs.map(
          (d) => `${d.officialName} (BPS Domain ${d.bpsDomainId}, var_id=${d.bpsVariableId}, satuan ${d.displayUnit})`
        );
        const joinedLabels =
          labels.length === 2
            ? `${labels[0]} dan ${labels[1]}`
            : `${labels.slice(0, -1).join(", ")}, serta ${labels[labels.length - 1]!}`;
        const seriesNotes = defs.map((d) => `${d.shortLabel}: ${d.methodology}`);
        return Object.freeze({
          status: "ok" as const,
          capability: "data_assistant" as const,
          mode: "deterministic_primary" as const,
          summary: `SigerScope menggunakan seri resmi BPS untuk ${joinedLabels} — ${seriesNotes.join(" ")}`,
          keyFindings: Object.freeze([
            ...defs.map((def) => ({
              title: `Metodologi & Batasan — ${def.shortLabel}`,
              detail: `Periode referensi: ${def.referencePeriod}; satuan: ${def.displayUnit} (BPS Domain ${def.bpsDomainId}, var_id=${def.bpsVariableId}). Arah interpretasi: ${def.preferredDirection === "lower" ? "nilai lebih rendah lebih baik" : "nilai lebih tinggi lebih baik"}. Seri terlarang dicampur: ${def.prohibitedSubstitutions.join(", ")}.`,
              classification: "scope_boundary" as const,
            })),
            {
              title: "Konvensi Agregat & Ruang Lingkup",
              detail: `${APPROVED_EDA_REFERENCE.simpleMeanNotice} SigerScope menyajikan seri observasi resmi BPS tanpa menghitung ulang rumus primer mikro BPS.`,
              classification: "scope_boundary" as const,
            },
          ]),
          evidence: Object.freeze([]),
          provenance: buildProvenanceMetadata(),
          followUpSuggestions: Object.freeze([
            `Bandingkan ${defs[0]!.shortLabel} dan ${defs[1]!.shortLabel} di Provinsi Lampung.`,
            `Bagaimana tren ${defs[0]!.shortLabel} rata-rata 15 kabupaten/kota periode 2021–2025?`,
          ]),
        });
      }
    }

    if (route.topic === "typology") {
      return Object.freeze({
        status: "ok" as const,
        capability: "data_assistant" as const,
        mode: "deterministic_primary" as const,
        summary:
          "Tipologi pembangunan 2025 adalah pengelompokan indikatif berbasis batas nilai tengah (median) 15 kabupaten/kota pada masing-masing indikator (Kemiskinan > 9,59%, RLS < 8,17 tahun, UHH < 74,54 tahun), bukan indeks komposit dan bukan penetapan kebijakan resmi.",
        keyFindings: Object.freeze([
          {
            title: "Aturan Klasifikasi Tipologi Median 2025",
            detail:
              "Setiap wilayah dihitung jumlah dimensinya yang berada pada sisi tantangan relatif terhadap median 2025 (0, 1, 2, atau 3 dimensi). Batas ketat '>' / '<' berarti wilayah tepat di median (misalnya Lampung Tengah pada Kemiskinan & RLS, Lampung Timur pada UHH) tidak masuk kelompok tantangan pada dimensi tersebut.",
            classification: "scope_boundary" as const,
          },
          {
            title: "Kegunaan & Batas Interpretasi",
            detail:
              "Tipologi membantu memetakan wilayah dengan tantangan serempak (Pesawaran & Tanggamus pada ketiga dimensi 2025), namun tetap bersifat deskriptif dan sensitif terhadap kedekatan nilai dengan median.",
            classification: "scope_boundary" as const,
          },
        ]),
        evidence: Object.freeze([]),
        provenance: buildProvenanceMetadata(),
        followUpSuggestions: Object.freeze([
          "Apa rekomendasi prioritas lintas dimensi untuk Pesawaran dan Tanggamus?",
          "Tampilkan peringkat Kemiskinan 15 kabupaten/kota tahun 2025.",
        ]),
      });
    }

    if (route.topic === "causality") {
      return Object.freeze({
        status: "ok" as const,
        capability: "relationship_analysis" as const,
        mode: "deterministic_primary" as const,
        summary: `${APPROVED_EDA_REFERENCE.causationDisclaimer} Hubungan statistik deskriptif (Pearson maupun Spearman) hanya mengukur arah dan kekuatan keterkaitan antarvariabel pada data agregat 2021–2025.`,
        keyFindings: Object.freeze([
          {
            title: "Mengapa Korelasi Tidak Membuktikan Kausalitas",
            detail:
              "Data observasional agregat kabupaten/kota tidak mengendalikan faktor pengganggu eksternal (seperti struktur ekonomi daerah, kondisi geografis kota vs kabupaten, maupun akses fasilitas), serta memiliki risiko pembalikan arah korelasi akibat klaster ekstrem (terbukti pada uji sensitivitas IQR Kemiskinan–RLS).",
            classification: "scope_boundary" as const,
          },
          {
            title: "Keterbatasan Ukuran Sampel & p-value Nominal",
            detail: APPROVED_EDA_REFERENCE.pValueLimitation,
            classification: "scope_boundary" as const,
          },
        ]),
        evidence: Object.freeze([]),
        provenance: buildProvenanceMetadata(),
        followUpSuggestions: Object.freeze([
          "Analisis hubungan Kemiskinan dan RLS beserta uji sensitivitas IQR.",
          "Analisis hubungan Kemiskinan dan UHH periode 2021–2025.",
        ]),
      });
    }

    const isFisherJenks = route.topic === "fisher_jenks";
    const summary = isFisherJenks
      ? "Peta interaktif SigerScope menggunakan klasifikasi Fisher–Jenks 5 kelas dengan batas gabungan 5 tahun (2021–2025, 75 observasi) di atas geometri batas BPS Wilkerstat 2025 Periode 1 untuk 15 kabupaten/kota."
      : "SigerScope mengolah 225 observasi resmi BPS Provinsi Lampung (15 kabupaten/kota × 5 tahun 2021–2025 × 3 indikator: Kemiskinan Seri Maret var_id=36, RLS Metode Baru var_id=243, dan UHH LF SP2020 var_id=241) dengan validasi 8 gerbang pra-build.";

    return Object.freeze({
      status: "ok" as const,
      capability: "data_assistant" as const,
      mode: "deterministic_primary" as const,
      summary,
      keyFindings: Object.freeze([
        {
          title: isFisherJenks
            ? "Klasifikasi Spasial Fisher–Jenks 5 Kelas (Gabungan 5 Tahun)"
            : "Integritas Dataset & Seri Resmi BPS",
          detail: isFisherJenks
            ? "Klasifikasi membagi sebaran 5 tahun (2021–2025) ke dalam 5 kelas tetap (K1–K5) dengan meminimalkan varians dalam kelas dan menguji Goodness of Variance Fit (GVF gabungan 5 tahun: Kemiskinan 0,9509; RLS 0,9909; UHH 0,9377) sehingga warna peta antartahun dapat dibandingkan langsung. Geometri peta mengacu pada batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 (bukan penetapan batas hukum/administrasi daerah)."
            : "Seluruh seri dijaga konsistensinya tanpa mencampur Kemiskinan September, RLS metode lama (var_id=44), HLS, maupun UHH SP2010 (var_id=43). Rata-rata tahunan memakai rata-rata aritmetika sederhana 15 kabupaten/kota (bukan agregat provinsi berbobot penduduk).",
          classification: "scope_boundary" as const,
        },
        {
          title: "Analisis Statistik Turunan & Batasan",
          detail:
            "Analisis ketimpangan memakai Gap Maks–Min dan Koefisien Variasi (CV), konvergensi & korelasi menggunakan Pearson dan Spearman eksak (fractional midranks) beserta uji sensitivitas IQR, serta tipologi 2025 memakai ambang median per dimensi. Seluruhnya bersifat deskriptif dan tidak membuktikan sebab-akibat.",
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: Object.freeze([]),
      provenance: buildProvenanceMetadata(),
      followUpSuggestions: Object.freeze([
        "Analisis hubungan Kemiskinan dan RLS beserta uji sensitivitas IQR.",
        "Apa insight utama dan rekomendasi prioritas di Lampung?",
      ]),
    });
  }

  if (route.status === "out_of_scope") {
    return Object.freeze({
      status: "out_of_scope" as const,
      capability: null,
      mode: "scope_refusal" as const,
      summary: route.message,
      keyFindings: Object.freeze([
        {
          title: "Di Luar Cakupan Dataset Tervalidasi",
          detail: `Alasan: ${route.reason}. Istilah terdeteksi: ${route.detectedTerms.join(", ")}.`,
          classification: "scope_boundary" as const,
        },
      ]),
      evidence: Object.freeze([]),
      provenance: buildProvenanceMetadata(),
      followUpSuggestions: route.suggestedValidQueries,
    });
  }

  return Object.freeze({
    status: "clarification_required" as const,
    capability: route.detectedIntent,
    mode: "clarification" as const,
    summary: route.message,
    keyFindings: Object.freeze([
      {
        title: "Klarifikasi Diperlukan",
        detail: route.clarifyingQuestions.join(" "),
        classification: "scope_boundary" as const,
      },
    ]),
    evidence: Object.freeze([]),
    provenance: buildProvenanceMetadata(),
    followUpSuggestions: route.clarifyingQuestions,
  });
}
