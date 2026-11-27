import { describe, expect, it } from "vitest";
import {
  analyzeRegionalTrend,
  analyzeRelationship,
  buildEvidenceRecommendations,
  classifyYoYAnomalies,
  compareRegions,
  computePearsonR,
  computeQuantileR7,
  computeRankingProfile,
  computeSpearmanRho,
  computeTukeyFences,
  detectAnomalies,
  queryExactMetric,
  resolveRegionStrict,
} from "@/lib/ai";
import {
  APPROVED_CORRELATION_FINDINGS,
  APPROVED_RANKING_NOTES,
  APPROVED_SENSITIVITY_FINDINGS,
} from "@/config/approved-eda.config";

describe("Lampung Insight AI — Deterministic Statistical Engine (Phase 2A)", () => {
  describe("1. Low-level mathematical primitives", () => {
    it("computes exact R-7 quantiles and Tukey fences", () => {
      const sorted = [1, 2, 3, 4, 5, 6, 7, 8];
      expect(computeQuantileR7(sorted, 0.25)).toBeCloseTo(2.75, 6);
      expect(computeQuantileR7(sorted, 0.75)).toBeCloseTo(6.25, 6);
      expect(computeQuantileR7([42], 0.5)).toBe(42);
      expect(computeQuantileR7([], 0.5)).toBeNull();
      expect(computeQuantileR7(sorted, 1.5)).toBeNull();

      const fences = computeTukeyFences(sorted);
      expect(fences).not.toBeNull();
      expect(fences!.q1).toBeCloseTo(2.75, 6);
      expect(fences!.q3).toBeCloseTo(6.25, 6);
      expect(fences!.iqr).toBeCloseTo(3.5, 6);
      expect(fences!.lowerFence15).toBeCloseTo(-2.5, 6);
      expect(fences!.upperFence15).toBeCloseTo(11.5, 6);
      expect(computeTukeyFences([1, 2, 3])).toBeNull();
    });

    it("computes exact Pearson r and tie-safe Spearman rho", () => {
      expect(computePearsonR([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1, 10);
      expect(computePearsonR([1, 2, 3, 4], [8, 6, 4, 2])).toBeCloseTo(-1, 10);
      expect(computePearsonR([5, 5, 5], [1, 2, 3])).toBeNull();
      expect(computePearsonR([1], [2])).toBeNull();
      expect(computePearsonR([1, 2], [1, 2, 3])).toBeNull();

      expect(computeSpearmanRho([10, 20, 20, 40], [1, 2, 3, 4])).toBeCloseTo(
        0.948683298,
        6
      );
      expect(computeSpearmanRho([1], [1])).toBeNull();
      expect(computeSpearmanRho([2, 2, 2], [1, 2, 3])).toBeNull();
    });

    it("resolves regions strictly without fuzzy substitution", () => {
      expect(resolveRegionStrict("1806")?.canonicalName).toBe("Lampung Utara");
      expect(resolveRegionStrict("Metro")?.bpsCode).toBe("1872");
      expect(resolveRegionStrict("Lampung Utar")).toBeNull();
      expect(resolveRegionStrict("Palembang")).toBeNull();
      expect(resolveRegionStrict("   ")).toBeNull();
    });
  });

  describe("2. queryExactMetric", () => {
    it("returns exact verified BPS observations by region name, code, and official indicator", () => {
      const res = queryExactMetric({
        indicator: "kemiskinan",
        region: "Lampung Utara",
        year: 2025,
      });
      expect(res.status).toBe("ok");
      expect(res.value).toBe(15.78);
      expect(res.rawPrecision).toBe("15.78");
      expect(res.formattedValue).toBe("15,78%");
      expect(res.displayUnit).toBe("%");
      expect(res.sourceUnit).toBe("persen");
      expect(res.indicator?.bpsVariableId).toBe(36);
      expect(res.evidence).toHaveLength(1);
      expect(res.evidence[0]?.evidenceId).toBe("exact:kemiskinan:1806:2025");

      const byCode = queryExactMetric({
        indicator: "Rata-rata Lama Sekolah (Metode Baru)",
        region: "1872",
        year: 2025,
      });
      expect(byCode.status).toBe("ok");
      expect(byCode.value).toBe(11.19);
      expect(byCode.formattedValue).toBe("11,19 Tahun");
      expect(byCode.indicator?.bpsVariableId).toBe(243);
    });

    it("returns explicit fail-closed errors for unsupported indicator, unknown region, and unsupported year", () => {
      const badInd = queryExactMetric({
        indicator: "ipm",
        region: "Metro",
        year: 2025,
      });
      expect(badInd.status).toBe("unsupported_indicator");
      expect(badInd.value).toBeNull();
      expect(badInd.evidence).toHaveLength(0);

      const badReg = queryExactMetric({
        indicator: "kemiskinan",
        region: "Lampung Utar",
        year: 2025,
      });
      expect(badReg.status).toBe("unknown_region");
      expect(badReg.value).toBeNull();

      const badYear = queryExactMetric({
        indicator: "uhh",
        region: "Metro",
        year: 2026,
      });
      expect(badYear.status).toBe("unavailable_year");
      expect(badYear.value).toBeNull();

      const year2020 = queryExactMetric({
        indicator: "kemiskinan",
        region: "1811",
        year: 2020,
      });
      expect(year2020.status).toBe("unavailable_year");
    });
  });

  describe("3. analyzeRegionalTrend", () => {
    it("computes poverty trend in percentage points (pp) separately from relative percentage change", () => {
      const pesawaran = analyzeRegionalTrend({
        indicator: "kemiskinan",
        region: "Pesawaran",
      });
      expect(pesawaran.status).toBe("ok");
      expect(pesawaran.isSimpleMean).toBe(false);
      expect(pesawaran.annualSeries).toHaveLength(5);
      expect(pesawaran.yoyChanges).toHaveLength(4);
      expect(pesawaran.absoluteChange).toBeCloseTo(-4.18, 6);
      expect(pesawaran.changeUnit).toBe("poin persentase (pp)");
      expect(pesawaran.formattedAbsoluteChange).toBe("\u22124,18 pp");
      expect(pesawaran.averageAnnualChange).toBeCloseTo(-1.045, 6);
      // Relative change: (-4.18 / 15.11) * 100 = -27.6638% — clearly distinct from -4.18 pp!
      expect(pesawaran.relativePercentChange).toBeCloseTo(-27.6638, 3);
      expect(pesawaran.classification).toBe("improvement");
    });

    it("computes unweighted simple arithmetic mean trend across all 15 regions", () => {
      const meanPoverty = analyzeRegionalTrend({
        indicator: "kemiskinan",
        region: "all",
      });
      expect(meanPoverty.status).toBe("ok");
      expect(meanPoverty.isSimpleMean).toBe(true);
      // Exact unweighted mean of 15 regions: 182.21 / 15 = 12.147333 (displays 12,15%)
      expect(meanPoverty.annualSeries[0]?.value).toBeCloseTo(12.147333, 5);
      // Exact unweighted mean of 15 regions: 143.19 / 15 = 9.546 (displays 9,55%)
      expect(meanPoverty.annualSeries[4]?.value).toBeCloseTo(9.546, 5);
      expect(meanPoverty.absoluteChange).toBeCloseTo(-2.601333, 5);
      expect(meanPoverty.classification).toBe("improvement");

      const metroUhh = analyzeRegionalTrend({
        indicator: "uhh",
        region: "1872",
      });
      expect(metroUhh.status).toBe("ok");
      expect(metroUhh.absoluteChange).toBeCloseTo(1.13, 6);
      expect(metroUhh.classification).toBe("improvement");
    });

    it("rejects invalid year ranges, unknown regions, and unsupported indicators", () => {
      expect(
        analyzeRegionalTrend({ indicator: "pdrb", region: "Metro" }).status
      ).toBe("unavailable");
      expect(
        analyzeRegionalTrend({ indicator: "rls", region: "Palembang" }).status
      ).toBe("unavailable");
      expect(
        analyzeRegionalTrend({
          indicator: "rls",
          region: "Metro",
          fromYear: 2025,
          toYear: 2021,
        }).status
      ).toBe("unavailable");
      expect(
        analyzeRegionalTrend({
          indicator: "rls",
          region: "Metro",
          fromYear: 2020,
          toYear: 2025,
        }).status
      ).toBe("unavailable");
    });
  });

  describe("4. computeRankingProfile (including ties & 2021–2025 movements)", () => {
    it("respects indicator direction and reproduces approved 2021–2025 ranking movements", () => {
      const kem = computeRankingProfile({
        indicator: "kemiskinan",
        year: 2025,
        baselineYear: 2021,
      });
      expect(kem.status).toBe("ok");
      expect(kem.entries).toHaveLength(15);
      expect(kem.topRegions).toEqual(["Mesuji"]);
      expect(kem.bottomRegions).toEqual(["Lampung Utara"]);
      expect(kem.gap).toBeCloseTo(9.86, 6);
      expect(kem.gapComparison?.baselineGap).toBeCloseTo(12.09, 6);
      expect(kem.gapComparison?.gapChange).toBeCloseTo(-2.23, 6);
      expect(kem.gapComparison?.trendLabel).toBe("narrowed");
      expect(kem.largestRankGain.map((g) => g.regionName).sort()).toEqual([
        "Pesawaran",
        "Way Kanan",
      ]);
      expect(kem.largestRankGain[0]?.rankMovement).toBe(3);
      expect(kem.largestRankDrop.map((d) => d.regionName)).toEqual(["Tanggamus"]);
      expect(kem.largestRankDrop[0]?.rankMovement).toBe(-3);
      expect(APPROVED_RANKING_NOTES.kemiskinan.topRegionAllYears).toContain(
        "Mesuji"
      );

      const uhh = computeRankingProfile({
        indicator: "uhh",
        year: 2025,
        baselineYear: 2021,
      });
      expect(uhh.status).toBe("ok");
      expect(uhh.topRegions).toEqual(["Metro"]);
      expect(uhh.bottomRegions).toEqual(["Mesuji"]);
      expect(uhh.gapComparison?.widenedEveryYear).toBe(true);
      expect(uhh.gapComparison?.baselineGap).toBeCloseTo(1.33, 6);
      expect(uhh.gapComparison?.targetGap).toBeCloseTo(1.7, 6);
      expect(uhh.gapComparison?.gapChange).toBeCloseTo(0.37, 6);
    });

    it("handles tied values using tie-safe fractional average ranks", () => {
      // In 2021 RLS, Way Kanan and Pesawaran both have 7.71 Tahun
      const rls2021 = computeRankingProfile({
        indicator: "rls",
        year: 2021,
      });
      expect(rls2021.status).toBe("ok");
      const wayKanan = rls2021.entries.find(
        (e) => e.region.canonicalName === "Way Kanan"
      );
      const pesawaran = rls2021.entries.find(
        (e) => e.region.canonicalName === "Pesawaran"
      );
      expect(wayKanan?.isTied).toBe(true);
      expect(pesawaran?.isTied).toBe(true);
      expect(wayKanan?.rank).toBe(pesawaran?.rank);
      expect(Number.isInteger(wayKanan?.rank)).toBe(false);

      // In 2021 UHH, Lampung Barat and Tulang Bawang both have 73.47 Tahun
      const uhh2021 = computeRankingProfile({
        indicator: "uhh",
        year: 2021,
      });
      const lambar = uhh2021.entries.find(
        (e) => e.region.canonicalName === "Lampung Barat"
      );
      const tuba = uhh2021.entries.find(
        (e) => e.region.canonicalName === "Tulang Bawang"
      );
      expect(lambar?.isTied).toBe(true);
      expect(tuba?.isTied).toBe(true);
      expect(lambar?.rank).toBe(tuba?.rank);
    });

    it("returns unavailable for invalid parameters", () => {
      expect(computeRankingProfile({ indicator: "ipm" }).status).toBe(
        "unavailable"
      );
      expect(
        computeRankingProfile({ indicator: "rls", year: 2026 }).status
      ).toBe("unavailable");
      expect(
        computeRankingProfile({
          indicator: "rls",
          year: 2025,
          baselineYear: 2025,
        }).status
      ).toBe("unavailable");
    });
  });

  describe("5. compareRegions", () => {
    it("compares 2–15 regions with strict unit separation and Kabupaten vs Kota metadata", () => {
      const cmp = compareRegions({
        regions: ["Bandar Lampung", "Lampung Utara", "Metro"],
        indicators: ["kemiskinan", "rls", "uhh"],
        year: 2025,
      });
      expect(cmp.status).toBe("ok");
      expect(cmp.regions).toHaveLength(3);
      expect(cmp.kotaCount).toBe(2);
      expect(cmp.kabupatenCount).toBe(1);
      expect(cmp.includesUrbanRuralMix).toBe(true);
      expect(cmp.slices).toHaveLength(3);
      expect(cmp.slices[0]?.unit).toBe("%");
      expect(cmp.slices[1]?.unit).toBe("Tahun");
      expect(cmp.slices[2]?.unit).toBe("Tahun");
      expect(cmp.slices[0]?.bestAmongCompared).toEqual(["Metro"]);
      expect(cmp.slices[0]?.worstAmongCompared).toEqual(["Lampung Utara"]);

      // Pairwise comparison includes exact signed difference
      const pair = compareRegions({
        regions: ["1872", "1811"],
        indicators: ["rls"],
        year: 2025,
      });
      expect(pair.status).toBe("ok");
      expect(pair.slices[0]?.pairwiseDifference?.differenceAMinusB).toBeCloseTo(
        3.89,
        6
      );
    });

    it("rejects fewer than 2 unique regions, unknown regions, or invalid years", () => {
      expect(
        compareRegions({ regions: ["Metro", "Metro"], year: 2025 }).status
      ).toBe("unavailable");
      expect(
        compareRegions({ regions: ["Metro", "Palembang"], year: 2025 }).status
      ).toBe("unavailable");
      expect(
        compareRegions({
          regions: ["Metro", "Mesuji"],
          indicators: ["ipm"],
          year: 2025,
        }).status
      ).toBe("unavailable");
      expect(
        compareRegions({ regions: ["Metro", "Mesuji"], year: 2020 }).status
      ).toBe("unavailable");
    });
  });

  describe("6. Critical Regression Tests — detectAnomalies (IQR & YoY)", () => {
    it("Regression B: identifies exactly 10 pooled RLS outliers (Bandar Lampung & Metro 2021–2025)", () => {
      const rlsAnom = detectAnomalies({
        indicator: "rls",
        scope: "pooled_75",
      });
      expect(rlsAnom.status).toBe("ok");
      expect(rlsAnom.dataValidationErrorCount).toBe(0);
      expect(rlsAnom.fences?.sampleSize).toBe(75);
      expect(rlsAnom.fences?.q1).toBeCloseTo(7.71, 6);
      expect(rlsAnom.fences?.q3).toBeCloseTo(8.495, 6);
      expect(rlsAnom.fences?.iqr).toBeCloseTo(0.785, 6);
      expect(rlsAnom.fences?.lowerFence15).toBeCloseTo(6.5325, 6);
      expect(rlsAnom.fences?.upperFence15).toBeCloseTo(9.6725, 6);

      expect(rlsAnom.iqrAnomalies).toHaveLength(10);
      const uniqueRegions = [
        ...new Set(rlsAnom.iqrAnomalies.map((a) => a.region.canonicalName)),
      ].sort();
      expect(uniqueRegions).toEqual(["Bandar Lampung", "Metro"]);
      for (const anom of rlsAnom.iqrAnomalies) {
        expect(anom.direction).toBe("high");
        expect(anom.epistemicClassification).toBe("statistical_outlier_valid_bps");
        expect(anom.isDataValidationError).toBe(false);
        // All 10 urban RLS values (10.95–11.19) also exceed the 3.0xIQR fence (10.85)
        expect(anom.severity).toBe("extreme_3_0x_iqr");
      }
      // On RLS YoY (60 transitions), Q1=+0.01, Q3=+0.1625, upperFence15=+0.39125; max YoY is +0.34
      expect(rlsAnom.yoyAnomalies).toHaveLength(0);
    });

    it("Regression C: identifies exactly 2 pooled UHH outliers (Metro 2024 and Metro 2025) and major UHH YoY jumps", () => {
      const uhhAnom = detectAnomalies({
        indicator: "uhh",
        scope: "pooled_75",
      });
      expect(uhhAnom.status).toBe("ok");
      expect(uhhAnom.dataValidationErrorCount).toBe(0);
      expect(uhhAnom.fences?.q1).toBeCloseTo(73.75, 6);
      expect(uhhAnom.fences?.q3).toBeCloseTo(74.355, 6);
      expect(uhhAnom.fences?.iqr).toBeCloseTo(0.605, 6);
      expect(uhhAnom.fences?.upperFence15).toBeCloseTo(75.2625, 6);

      expect(uhhAnom.iqrAnomalies).toHaveLength(2);
      expect(
        uhhAnom.iqrAnomalies.map((a) => `${a.region.canonicalName} ${a.year}`)
      ).toEqual(["Metro 2024", "Metro 2025"]);
      expect(uhhAnom.iqrAnomalies[0]?.value).toBe(75.43);
      expect(uhhAnom.iqrAnomalies[1]?.value).toBe(75.86);
      expect(uhhAnom.iqrAnomalies[0]?.severity).toBe("mild_1_5x_iqr");

      // Major UHH YoY jumps above 1.5xIQR (+0.3925): Bandar Lampung 2024->2025 (+0.42) & Metro 2024->2025 (+0.43)
      expect(uhhAnom.yoyAnomalies).toHaveLength(2);
      expect(
        uhhAnom.yoyAnomalies.map((a) => `${a.region.canonicalName} ${a.fromYear}-${a.toYear}`)
      ).toEqual(["Bandar Lampung 2024-2025", "Metro 2024-2025"]);
      expect(uhhAnom.yoyAnomalies[0]?.anomalyType).toBe("major_yoy_jump");
    });

    it("detects synthetic YoY direction reversals accurately for both lower-better and higher-better indicators", () => {
      const metro = resolveRegionStrict("1872")!;
      const revKem = classifyYoYAnomalies(
        [
          { region: metro, fromYear: 2021, toYear: 2022, fromValue: 8.93, toValue: 7.87, absoluteChange: -1.06 },
          { region: metro, fromYear: 2022, toYear: 2023, fromValue: 7.87, toValue: 7.28, absoluteChange: -0.59 },
          { region: metro, fromYear: 2023, toYear: 2024, fromValue: 7.28, toValue: 6.78, absoluteChange: -0.5 },
          { region: metro, fromYear: 2024, toYear: 2025, fromValue: 6.78, toValue: 7.15, absoluteChange: 0.37 },
        ],
        "kemiskinan"
      );
      expect(revKem.anomalies).toHaveLength(1);
      expect(revKem.anomalies[0]?.anomalyType).toBe("direction_reversal");

      const revRls = classifyYoYAnomalies(
        [
          { region: metro, fromYear: 2021, toYear: 2022, fromValue: 10.97, toValue: 10.98, absoluteChange: 0.01 },
          { region: metro, fromYear: 2022, toYear: 2023, fromValue: 10.98, toValue: 11.0, absoluteChange: 0.02 },
          { region: metro, fromYear: 2023, toYear: 2024, fromValue: 11.0, toValue: 10.85, absoluteChange: -0.15 },
          { region: metro, fromYear: 2024, toYear: 2025, fromValue: 10.85, toValue: 11.19, absoluteChange: 0.34 },
        ],
        "rls"
      );
      expect(revRls.anomalies.some((a) => a.anomalyType === "direction_reversal")).toBe(true);
    });

    it("confirms 0 pooled IQR outliers for Kemiskinan and supports year-specific analysis", () => {
      const kemAnom = detectAnomalies({
        indicator: "kemiskinan",
        scope: "pooled_75",
      });
      expect(kemAnom.status).toBe("ok");
      expect(kemAnom.fences?.q1).toBeCloseTo(7.96, 6);
      expect(kemAnom.fences?.q3).toBeCloseTo(12.805, 6);
      expect(kemAnom.iqrAnomalies).toHaveLength(0);

      const rls2025 = detectAnomalies({
        indicator: "rls",
        scope: "year_15",
        year: 2025,
      });
      expect(rls2025.status).toBe("ok");
      expect(rls2025.fences?.sampleSize).toBe(15);
      expect(rls2025.iqrAnomalies.map((a) => a.region.canonicalName).sort()).toEqual([
        "Bandar Lampung",
        "Metro",
      ]);

      expect(
        detectAnomalies({ indicator: "rls", scope: "year_15" }).status
      ).toBe("unavailable");
      expect(detectAnomalies({ indicator: "ipm" }).status).toBe("unavailable");
    });
  });

  describe("7. Critical Regression Tests — analyzeRelationship & IQR Sensitivity", () => {
    it("Regression A: independently recalculates Kemiskinan–RLS correlations and flags Pearson sign reversal", () => {
      const rel = analyzeRelationship({
        indicatorA: "kemiskinan",
        indicatorB: "rls",
      });
      expect(rel.status).toBe("ok");
      expect(rel.causationAllowed).toBe(false);
      expect(rel.epistemicClassification).toBe("descriptive_correlation_only");

      // Pooled (n = 75)
      expect(rel.pooled?.sampleSize).toBe(75);
      expect(rel.pooled?.pearsonR).toBeCloseTo(-0.2223, 4);
      expect(rel.pooled?.spearmanRho).toBeCloseTo(0.0309, 4);

      // Sensitivity after excluding 10 urban IQR observations (n = 65)
      expect(rel.sensitivity?.fullN).toBe(75);
      expect(rel.sensitivity?.sensitivityN).toBe(65);
      expect(rel.sensitivity?.excludedCount).toBe(10);
      expect(rel.sensitivity?.pearsonSensitivity).toBeCloseTo(0.4273, 4);
      expect(rel.sensitivity?.spearmanSensitivity).toBeCloseTo(0.38, 4);
      expect(rel.sensitivity?.pearsonSignReversed).toBe(true);
      expect(rel.sensitivity?.spearmanSignReversed).toBe(false);

      // Annual (n = 15/year) & Change 2021–2025 (n = 15)
      expect(rel.annual).toHaveLength(5);
      expect(rel.annualPearsonRange?.min).toBeCloseTo(-0.2259, 4);
      expect(rel.annualPearsonRange?.max).toBeCloseTo(-0.1899, 4);
      expect(rel.change2021To2025?.sampleSize).toBe(15);
      expect(rel.change2021To2025?.pearsonR).toBeCloseTo(-0.0261, 4);
      // Note: Exact base-10 change differences preserve genuine ties in RLS 2021->2025
      // (Tanggamus=Lampung Utara=+0.29; Mesuji=Metro=+0.22), yielding Spearman -0.123435
      // vs -0.132143 under unrounded IEEE-754 float subtraction in Wave 2 CSV.
      expect(rel.change2021To2025?.spearmanRho).toBeCloseTo(-0.123435, 5);

      // Cross-check against approved EDA config presence
      expect(APPROVED_SENSITIVITY_FINDINGS[0]?.pearsonSensitivity).toBe("+0,4273");
    });

    it("Regression D: independently recalculates RLS–UHH and Kemiskinan–UHH correlations", () => {
      const rlsUhh = analyzeRelationship({
        indicatorA: "uhh",
        indicatorB: "rls", // reversed order should canonicalize cleanly
      });
      expect(rlsUhh.status).toBe("ok");
      expect(rlsUhh.pooled?.pearsonR).toBeCloseTo(0.6765, 4);
      expect(rlsUhh.pooled?.spearmanRho).toBeCloseTo(0.5405, 4);
      expect(rlsUhh.change2021To2025?.pearsonR).toBeCloseTo(-0.2755, 4);
      // Preserving exact base-10 ties in RLS (+0.29, +0.22) and UHH (+0.88) yields -0.296230
      expect(rlsUhh.change2021To2025?.spearmanRho).toBeCloseTo(-0.29623, 5);
      expect(rlsUhh.sensitivity?.sensitivityN).toBe(65);
      expect(rlsUhh.sensitivity?.pearsonSensitivity).toBeCloseTo(0.3306, 4);
      expect(rlsUhh.sensitivity?.spearmanSensitivity).toBeCloseTo(0.3418, 4);
      expect(rlsUhh.sensitivity?.pearsonSignReversed).toBe(false);

      const kemUhh = analyzeRelationship({
        indicatorA: "kemiskinan",
        indicatorB: "uhh",
        causationRequested: true,
      });
      expect(kemUhh.status).toBe("ok");
      expect(kemUhh.pooled?.pearsonR).toBeCloseTo(-0.4361, 4);
      expect(kemUhh.pooled?.spearmanRho).toBeCloseTo(-0.4136, 4);
      expect(kemUhh.change2021To2025?.pearsonR).toBeCloseTo(0.1881, 4);
      // Preserving exact 3-way tie in UHH 2021->2025 (+0.88) yields +0.154123
      expect(kemUhh.change2021To2025?.spearmanRho).toBeCloseTo(0.154123, 5);
      expect(kemUhh.sensitivity?.sensitivityN).toBe(73);
      expect(kemUhh.sensitivity?.excludedCount).toBe(2);
      expect(kemUhh.sensitivity?.pearsonSensitivity).toBeCloseTo(-0.3855, 4);
      expect(kemUhh.sensitivity?.spearmanSensitivity).toBeCloseTo(-0.3709, 4);
      expect(kemUhh.warnings[0]).toContain("TIDAK dapat membuktikan kausalitas");
      expect(APPROVED_CORRELATION_FINDINGS).toHaveLength(3);
    });

    it("rejects identical pairs and unsupported indicators", () => {
      expect(
        analyzeRelationship({ indicatorA: "rls", indicatorB: "rls" }).status
      ).toBe("unsupported_pair");
      expect(
        analyzeRelationship({ indicatorA: "kemiskinan", indicatorB: "ipm" })
          .status
      ).toBe("unsupported_pair");
    });
  });

  describe("8. buildEvidenceRecommendations & Determinism", () => {
    it("generates evidence-grounded priority signals with required external data and non-policy framing", () => {
      const allRecs = buildEvidenceRecommendations();
      expect(allRecs.status).toBe("ok");
      expect(allRecs.signals).toHaveLength(3);
      expect(allRecs.policyFramingNotice).toContain("BUKAN keputusan kebijakan");

      const kemSignal = allRecs.signals.find(
        (s) => s.indicatorId === "kemiskinan"
      )!;
      expect(
        kemSignal.targetRegions.map((t) => t.regionName)
      ).toContain("Lampung Utara");
      expect(kemSignal.requiredExternalData.length).toBeGreaterThanOrEqual(2);

      const rlsSignal = allRecs.signals.find((s) => s.indicatorId === "rls")!;
      // Live 2025 dataset has 6 kabupaten strictly below 8.00 Tahun:
      // Mesuji (7.30), Tanggamus (7.63), Tulang Bawang Barat (7.81), Tulang Bawang (7.90), Way Kanan (7.91), Lampung Selatan (7.98)
      expect(rlsSignal.targetRegions.map((t) => t.regionName)).toEqual([
        "Mesuji",
        "Tanggamus",
        "Tulang Bawang Barat",
        "Tulang Bawang",
        "Way Kanan",
        "Lampung Selatan",
      ]);

      const uhhSignal = allRecs.signals.find((s) => s.indicatorId === "uhh")!;
      expect(uhhSignal.targetRegions.map((t) => t.regionName)).toContain("Mesuji");
      expect(uhhSignal.targetRegions.map((t) => t.regionName)).toContain(
        "Pesisir Barat"
      );

      // Filtered recommendation by region & indicator
      const filtered = buildEvidenceRecommendations({
        indicator: "rls",
        regions: ["1811"],
      });
      expect(filtered.status).toBe("ok");
      expect(filtered.signals).toHaveLength(1);
      expect(filtered.signals[0]?.targetRegions).toHaveLength(1);

      // Rejects invalid indicator/region
      expect(
        buildEvidenceRecommendations({ indicator: "stunting" }).status
      ).toBe("unavailable");
      expect(
        buildEvidenceRecommendations({ regions: ["Bogor"] }).status
      ).toBe("unavailable");
    });

    it("is strictly deterministic across repeated invocations", () => {
      const a = analyzeRelationship({ indicatorA: "kemiskinan", indicatorB: "rls" });
      const b = analyzeRelationship({ indicatorA: "kemiskinan", indicatorB: "rls" });
      expect(a).toEqual(b);
    });
  });
});
