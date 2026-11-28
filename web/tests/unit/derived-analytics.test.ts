import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DERIVED_PUBLIC_DOWNLOADS,
  getDerivedAnalytics,
} from "@/lib/data/derived-analytics";
import { AUTHORITATIVE_SHA256_BASELINES } from "@/lib/data/constants";
import {
  APPROVED_CORRELATION_FINDINGS,
  APPROVED_SENSITIVITY_FINDINGS,
} from "@/config/approved-eda.config";
import { MAIN_VERIFIED_INSIGHTS } from "@/config/insights-recommendations.config";
import {
  buildCorrelationScatterData,
  buildSensitivityComparisonData,
} from "@/lib/charts/chart-data";
import { analyzeRelationship } from "@/lib/ai/statistical-engine";
// @ts-expect-error ESM verification script without declaration file
import { computeDerivedAnalytics } from "../../scripts/compute-derived-analytics.mjs";

const WEB_ROOT = process.cwd();
const DATA_ROOT = path.resolve(WEB_ROOT, "..", "data");

describe("Derived Development Analytics (Wave 1 — CV, Gap, Convergence, 2025 Typology)", () => {
  it("preserves exact authoritative source CSV checksum and 225 observations with 0 missing values", () => {
    const csvPath = path.join(
      DATA_ROOT,
      "processed",
      "lampung_insight_dataset.csv"
    );
    const actualSha = crypto
      .createHash("sha256")
      .update(fs.readFileSync(csvPath))
      .digest("hex");

    expect(actualSha).toBe(AUTHORITATIVE_SHA256_BASELINES.integratedCsv);

    const derived = getDerivedAnalytics();
    expect(derived.sourceCsvSha256).toBe(
      AUTHORITATIVE_SHA256_BASELINES.integratedCsv
    );
    expect(derived.sourceObservationCount).toBe(225);
    expect(derived.regionCount).toBe(15);
    expect(derived.attributionLabel).toBe(
      "Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS."
    );
  });

  it("is 100% deterministic and reproducible across repeated script runs", () => {
    const run1 = computeDerivedAnalytics({
      dataRoot: DATA_ROOT,
      webRoot: WEB_ROOT,
      writeOutputs: false,
      quiet: true,
    });
    const run2 = computeDerivedAnalytics({
      dataRoot: DATA_ROOT,
      webRoot: WEB_ROOT,
      writeOutputs: false,
      quiet: true,
    });

    expect(JSON.stringify(run1.payload)).toBe(JSON.stringify(run2.payload));
    expect(run1.csvOutputs.disparityCsv).toBe(run2.csvOutputs.disparityCsv);
    expect(run1.csvOutputs.convergenceCsv).toBe(run2.csvOutputs.convergenceCsv);
    expect(run1.csvOutputs.typologyCsv).toBe(run2.csvOutputs.typologyCsv);
  });

  it("computes exact Population SD (N=15), CV, and Max-Min Gap for 2021–2025 across all 3 indicators", () => {
    const { disparity } = getDerivedAnalytics();

    // Kemiskinan: Gap narrows (12.09 -> 9.86 pp), yet CV widens (26.19% -> 27.89%)
    const kem = disparity.indicators.kemiskinan;
    expect(kem.annual).toHaveLength(5);
    expect(kem.annual[0]?.stdDevPopulation).toBeCloseTo(3.181726, 5);
    expect(kem.cv2021).toBeCloseTo(26.1928, 3);
    expect(kem.cv2025).toBeCloseTo(27.8906, 3);
    expect(kem.gap2021).toBe(12.09);
    expect(kem.gap2025).toBe(9.86);
    expect(kem.gapChange2021To2025).toBeCloseTo(-2.23, 2);

    // RLS: CV narrows every year (13.99% -> 12.88%), yet Max-Min Gap remains 3.89 in 2021 & 2025
    const rls = disparity.indicators.rls;
    expect(rls.annual).toHaveLength(5);
    expect(rls.annual[0]?.stdDevPopulation).toBeCloseTo(1.144952, 5);
    expect(rls.cv2021).toBeCloseTo(13.9913, 3);
    expect(rls.cv2025).toBeCloseTo(12.8791, 3);
    expect(rls.gap2021).toBe(3.89);
    expect(rls.gap2025).toBe(3.89);
    expect(rls.gapChange2021To2025).toBe(0);

    // UHH: Both Gap (1.33 -> 1.70) and CV (0.46% -> 0.58%) widen every single year
    const uhh = disparity.indicators.uhh;
    expect(uhh.annual).toHaveLength(5);
    expect(uhh.annual[0]?.stdDevPopulation).toBeCloseTo(0.34123, 5);
    expect(uhh.cv2021).toBeCloseTo(0.4629, 3);
    expect(uhh.cv2025).toBeCloseTo(0.5847, 3);
    expect(uhh.gap2021).toBe(1.33);
    expect(uhh.gap2025).toBe(1.7);
    expect(uhh.gapChange2021To2025).toBeCloseTo(0.37, 2);
  });

  it("computes exact Convergence Pearson r and Spearman rho (2021 vs 2025-2021, n=15)", () => {
    const { convergence } = getDerivedAnalytics();

    expect(convergence.warning).toBe(
      "Analisis ini bersifat deskriptif dengan 15 wilayah. Hasilnya tidak membuktikan hubungan sebab-akibat dan tidak dapat langsung digeneralisasikan."
    );

    const kem = convergence.indicators.kemiskinan;
    expect(kem.n).toBe(15);
    expect(kem.points).toHaveLength(15);
    expect(kem.pearsonR).toBeCloseTo(-0.7381, 4);
    expect(kem.spearmanRho).toBeCloseTo(-0.7964, 4);

    const rls = convergence.indicators.rls;
    expect(rls.n).toBe(15);
    expect(rls.points).toHaveLength(15);
    expect(rls.pearsonR).toBeCloseTo(-0.3533, 4);
    expect(rls.spearmanRho).toBeCloseTo(-0.1289, 4);

    const uhh = convergence.indicators.uhh;
    expect(uhh.n).toBe(15);
    expect(uhh.points).toHaveLength(15);
    expect(uhh.pearsonR).toBeCloseTo(0.8533, 4);
    expect(uhh.spearmanRho).toBeCloseTo(0.9184, 4);
  });

  it("computes exact 2025 Three-Dimension Median Typology with strict boundary rules", () => {
    const { typology2025 } = getDerivedAnalytics();

    expect(typology2025.referenceYear).toBe(2025);
    expect(typology2025.regionCount).toBe(15);
    expect(typology2025.medians).toEqual({
      kemiskinan: 9.59,
      rls: 8.17,
      uhh: 74.54,
    });

    expect(typology2025.counts).toEqual({
      threeDimensions: 2,
      exactlyTwoDimensions: 6,
      atLeastTwoDimensions: 8,
      oneDimension: 3,
      zeroDimensions: 4,
    });

    expect(typology2025.categories.threeDimensions).toEqual([
      "Pesawaran",
      "Tanggamus",
    ]);
    expect(typology2025.categories.exactlyTwoDimensions).toEqual([
      "Lampung Barat",
      "Lampung Selatan",
      "Lampung Utara",
      "Mesuji",
      "Pesisir Barat",
      "Tulang Bawang",
    ]);
    expect(typology2025.categories.atLeastTwoDimensions).toHaveLength(8);

    // Exact-median boundary check: Lampung Tengah (9.59%, 8.17) and Lampung Timur (UHH 74.54)
    const lt = typology2025.regions.find((r) => r.region === "Lampung Tengah")!;
    expect(lt.challengedKemiskinan).toBe(false);
    expect(lt.challengedRls).toBe(false);
    expect(lt.challengedCount).toBe(0);

    const ltim = typology2025.regions.find((r) => r.region === "Lampung Timur")!;
    expect(ltim.challengedUhh).toBe(false);
    expect(ltim.challengedCount).toBe(1);
  });

  it("emits all 4 derived public download files cleanly separated from authoritative BPS CSV with mandatory non-BPS label", () => {
    expect(DERIVED_PUBLIC_DOWNLOADS).toHaveLength(4);
    for (const entry of DERIVED_PUBLIC_DOWNLOADS) {
      expect(entry.publicPath.startsWith("/data/derived/")).toBe(true);
      expect(entry.derivedLabel).toBe(
        "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS."
      );
      const diskPath = path.join(WEB_ROOT, "public", entry.publicPath.slice(1));
      expect(fs.existsSync(diskPath)).toBe(true);
      const content = fs.readFileSync(diskPath, "utf8");
      expect(content).toContain(
        "Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS."
      );
    }
  });

  it("blocks build if ANY correlation (pooled, annual, change, convergence, IQR sensitivity) deviates across CSV, JSON, configs, charts, and AI engine", () => {
    const fresh = computeDerivedAnalytics({
      dataRoot: DATA_ROOT,
      webRoot: WEB_ROOT,
      writeOutputs: false,
      quiet: true,
    });
    const derived = getDerivedAnalytics();

    const formatSigned4 = (n: number) => {
      const abs = Math.abs(n).toFixed(4).replace(".", ",");
      if (n > 0) return `+${abs}`;
      if (n < 0) return `\u2212${abs}`;
      return abs;
    };

    const pairs = [
      {
        pairId: "kemiskinan-uhh" as const,
        a: "kemiskinan" as const,
        b: "uhh" as const,
        configIdx: 0,
        sensIdx: 1,
        scatterId: "poverty-uhh" as const,
      },
      {
        pairId: "rls-uhh" as const,
        a: "rls" as const,
        b: "uhh" as const,
        configIdx: 1,
        sensIdx: 2,
        scatterId: "rls-uhh" as const,
      },
      {
        pairId: "kemiskinan-rls" as const,
        a: "kemiskinan" as const,
        b: "rls" as const,
        configIdx: 2,
        sensIdx: 0,
        scatterId: "poverty-rls" as const,
      },
    ];

    const scatters = buildCorrelationScatterData();
    const sensCharts = buildSensitivityComparisonData();

    for (const p of pairs) {
      const csvPair = fresh.payload.correlations.pairs.find(
        (x: { pairId: string }) => x.pairId === p.pairId
      );
      const genPair = derived.correlations.pairs.find((x) => x.pairId === p.pairId);
      const aiRel = analyzeRelationship({ indicatorA: p.a, indicatorB: p.b });
      const edaRow = APPROVED_CORRELATION_FINDINGS[p.configIdx]!;
      const edaSens = APPROVED_SENSITIVITY_FINDINGS[p.sensIdx]!;
      const scatter = scatters.find((s) => s.id === p.scatterId)!;
      const sensChart = sensCharts[p.sensIdx]!;

      expect(csvPair).toBeDefined();
      expect(genPair).toEqual(csvPair);
      expect(aiRel.status).toBe("ok");

      // Pooled n=75
      expect(aiRel.pooled?.pearsonR).toBeCloseTo(csvPair.pooled.pearsonR, 5);
      expect(aiRel.pooled?.spearmanRho).toBeCloseTo(csvPair.pooled.spearmanRho, 5);
      expect(edaRow.pearsonR).toBe(formatSigned4(csvPair.pooled.pearsonR));
      expect(edaRow.spearmanRho).toBe(formatSigned4(csvPair.pooled.spearmanRho));
      expect(scatter.pearsonLabel).toBe(`r = ${formatSigned4(csvPair.pooled.pearsonR)}`);
      expect(scatter.spearmanLabel).toBe(`ρ = ${formatSigned4(csvPair.pooled.spearmanRho)}`);

      // Annual range n=15
      expect(edaRow.annualPearsonRange).toBe(
        `${formatSigned4(csvPair.annualPearsonRange.min)} s.d. ${formatSigned4(csvPair.annualPearsonRange.max)}`
      );
      expect(edaRow.annualSpearmanRange).toBe(
        `${formatSigned4(csvPair.annualSpearmanRange.min)} s.d. ${formatSigned4(csvPair.annualSpearmanRange.max)}`
      );

      // Change 2021-2025 n=15 (exact base-10 fractional midranks — eliminates -0,2860 / -0,1321 / +0,1573 drift)
      expect(aiRel.change2021To2025?.pearsonR).toBeCloseTo(
        csvPair.change2021To2025.pearsonR,
        5
      );
      expect(aiRel.change2021To2025?.spearmanRho).toBeCloseTo(
        csvPair.change2021To2025.spearmanRho,
        5
      );
      expect(edaRow.changePearsonR).toBe(
        `${formatSigned4(csvPair.change2021To2025.pearsonR)} (n = 15)`
      );
      expect(edaRow.changeSpearmanRho).toBe(
        `${formatSigned4(csvPair.change2021To2025.spearmanRho)} (n = 15)`
      );

      // IQR Sensitivity
      expect(aiRel.sensitivity?.pearsonSensitivity).toBeCloseTo(
        csvPair.sensitivityIqr.pearsonSensitivity,
        5
      );
      expect(aiRel.sensitivity?.spearmanSensitivity).toBeCloseTo(
        csvPair.sensitivityIqr.spearmanSensitivity,
        5
      );
      expect(edaSens.pearsonFull).toBe(formatSigned4(csvPair.sensitivityIqr.pearsonFull));
      expect(edaSens.pearsonSensitivity).toBe(
        formatSigned4(csvPair.sensitivityIqr.pearsonSensitivity)
      );
      expect(edaSens.spearmanFull).toBe(formatSigned4(csvPair.sensitivityIqr.spearmanFull));
      expect(edaSens.spearmanSensitivity).toBe(
        formatSigned4(csvPair.sensitivityIqr.spearmanSensitivity)
      );
      expect(sensChart.mainPearson).toBeCloseTo(csvPair.sensitivityIqr.pearsonFull, 4);
      expect(sensChart.sensitivityPearson).toBeCloseTo(
        csvPair.sensitivityIqr.pearsonSensitivity,
        4
      );
      expect(sensChart.mainSpearman).toBeCloseTo(csvPair.sensitivityIqr.spearmanFull, 4);
      expect(sensChart.sensitivitySpearman).toBeCloseTo(
        csvPair.sensitivityIqr.spearmanSensitivity,
        4
      );
    }

    // Insight 2 RLS city-vs-regency average gap & typology median deltas
    const rlsGap2021 = derived.disparity.rlsCityRegencyGap.find((r) => r.year === 2021)!;
    const rlsGap2025 = derived.disparity.rlsCityRegencyGap.find((r) => r.year === 2025)!;
    expect(rlsGap2021.cityMinusRegencyGap).toBeCloseTo(3.2038, 4);
    expect(rlsGap2025.cityMinusRegencyGap).toBeCloseTo(3.0077, 4);
    expect(MAIN_VERIFIED_INSIGHTS[1]?.title).toContain("3,89 tahun");
    expect(MAIN_VERIFIED_INSIGHTS[1]?.title).toContain("3,20 ke 3,01 tahun");

    const pesawaran = derived.typology2025.regions.find((r) => r.region === "Pesawaran")!;
    const tanggamus = derived.typology2025.regions.find((r) => r.region === "Tanggamus")!;
    expect(pesawaran.kemiskinanDeltaFromMedian).toBeCloseTo(1.34, 4);
    expect(pesawaran.rlsDeltaFromMedian).toBeCloseTo(-0.16, 4);
    expect(pesawaran.uhhDeltaFromMedian).toBeCloseTo(-0.24, 4);
    expect(tanggamus.kemiskinanDeltaFromMedian).toBeCloseTo(0.51, 4);
    expect(tanggamus.rlsDeltaFromMedian).toBeCloseTo(-0.54, 4);
    expect(tanggamus.uhhDeltaFromMedian).toBeCloseTo(-0.15, 4);
  });
});
