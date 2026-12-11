import { describe, expect, it } from "vitest";
import {
  executeRoutedAnalysis,
  narrateAnalysisBundle,
  narrateRouteBoundary,
  routeUserQuery,
  verifyNarrativeOrFallback,
  verifyStructuredClaim,
} from "@/lib/ai";
import type { CandidateNarrative, StructuredClaim } from "@/lib/ai";

describe("Lampung Insight AI — Intent Router, Narrator & Structured Verifier (Phase 2A)", () => {
  describe("1. Intent Router & Fail-Closed Scope Guard", () => {
    it("routes all 6 supported capabilities cleanly and extracts canonical entities longest-match-first", () => {
      // Exact metric lookup (data_assistant)
      const exact = routeUserQuery(
        "Berapa persentase kemiskinan Lampung Utara tahun 2025?"
      );
      expect(exact.status).toBe("routed");
      if (exact.status === "routed") {
        expect(exact.intent).toBe("data_assistant");
        expect(exact.analysisType).toBe("exact_metric");
        expect(exact.entities.indicators).toEqual(["kemiskinan"]);
        expect(exact.entities.regions.map((r) => r.bpsCode)).toEqual(["1806"]);
        expect(exact.entities.years).toEqual([2025]);
      }

      // Prefix collision guard: "Tulang Bawang Barat" must NOT double-match "Tulang Bawang"
      const tubaba = routeUserQuery(
        "Bagaimana tren RLS Tulang Bawang Barat 2021-2025?"
      );
      expect(tubaba.status).toBe("routed");
      if (tubaba.status === "routed") {
        expect(tubaba.intent).toBe("insight_generator");
        expect(tubaba.analysisType).toBe("regional_trend");
        expect(tubaba.entities.regions.map((r) => r.canonicalName)).toEqual([
          "Tulang Bawang Barat",
        ]);
      }

      // Multi-region comparison preserving mention order
      const cmp = routeUserQuery(
        "Bandingkan Kota Metro dan Kabupaten Mesuji pada indikator kemiskinan dan UHH tahun 2025"
      );
      expect(cmp.status).toBe("routed");
      if (cmp.status === "routed") {
        expect(cmp.intent).toBe("regional_comparison");
        expect(cmp.entities.regions.map((r) => r.canonicalName)).toEqual([
          "Metro",
          "Mesuji",
        ]);
        expect(cmp.entities.indicators).toEqual(["kemiskinan", "uhh"]);
      }

      // Anomaly detection
      const anom = routeUserQuery("Cek outlier IQR untuk Rata-rata Lama Sekolah");
      expect(anom.status).toBe("routed");
      if (anom.status === "routed") {
        expect(anom.intent).toBe("anomaly_detection");
        expect(anom.entities.indicators).toEqual(["rls"]);
      }

      // Relationship analysis with causation flag
      const rel = routeUserQuery(
        "Apakah pendidikan menyebabkan kemiskinan turun di Lampung?"
      );
      expect(rel.status).toBe("routed");
      if (rel.status === "routed") {
        expect(rel.intent).toBe("relationship_analysis");
        expect(rel.entities.indicators).toEqual(["rls", "kemiskinan"]);
        expect(rel.entities.causationRequested).toBe(true);
      }

      // Recommendations
      const rec = routeUserQuery(
        "Apa rekomendasi prioritas untuk kesehatan di Kabupaten Mesuji?"
      );
      expect(rec.status).toBe("routed");
      if (rec.status === "routed") {
        expect(rec.intent).toBe("development_recommendation");
        expect(rec.entities.indicators).toEqual(["uhh"]);
        expect(rec.entities.regions.map((r) => r.canonicalName)).toEqual([
          "Mesuji",
        ]);
      }

      // Uses pageContext safely when intent is clear
      const ctxRoute = routeUserQuery("Tampilkan peringkat tahun 2025", {
        defaultIndicator: "uhh",
      });
      expect(ctxRoute.status).toBe("routed");
      if (ctxRoute.status === "routed") {
        expect(ctxRoute.analysisType).toBe("ranking_profile");
        expect(ctxRoute.entities.indicators).toEqual(["uhh"]);
      }
    });

    it("refuses out-of-scope variables, prohibited series, years, granularity, unknown regions, and forecasts", () => {
      const cases: readonly { query: string; expectedReason: string }[] = [
        {
          query: "Berapa IPM Provinsi Lampung tahun 2025?",
          expectedReason: "unsupported_variable",
        },
        {
          query: "Bagaimana PDRB dan tingkat pengangguran Bandar Lampung?",
          expectedReason: "unsupported_variable",
        },
        {
          query: "Berapa prevalensi stunting dan APBD Lampung Utara?",
          expectedReason: "unsupported_variable",
        },
        {
          query: "Berapa jumlah penduduk Kota Metro 2025?",
          expectedReason: "unsupported_variable",
        },
        {
          query: "Berapa jumlah penduduk miskin Lampung Utara 2025?",
          expectedReason: "prohibited_series_substitution",
        },
        {
          query: "Tampilkan Harapan Lama Sekolah (HLS) di Metro 2025",
          expectedReason: "prohibited_series_substitution",
        },
        {
          query: "Berapa kemiskinan periode September 2024?",
          expectedReason: "prohibited_series_substitution",
        },
        {
          query: "Data kemiskinan kecamatan Sukarame tahun 2025",
          expectedReason: "unsupported_granularity",
        },
        {
          query: "Kemiskinan tingkat desa di Kabupaten Pesawaran",
          expectedReason: "unsupported_granularity",
        },
        {
          query: "Bandingkan Bandar Lampung dengan Kota Palembang 2025",
          expectedReason: "unknown_region",
        },
        {
          query: "Berapa kemiskinan Kabupaten Bogor 2025?",
          expectedReason: "unknown_region",
        },
        {
          query: "Berapa tingkat kemiskinan Lampung Utara tahun 2026?",
          expectedReason: "unsupported_year",
        },
        {
          query: "Tren kemiskinan Metro 2020-2025",
          expectedReason: "unsupported_year",
        },
        {
          query: "Prediksi kemiskinan Lampung tahun depan",
          expectedReason: "forecast_or_prediction",
        },
        {
          query: "Siapa presiden Indonesia sekarang?",
          expectedReason: "out_of_domain_topic",
        },
        {
          query: "Berikan data pengangguran Lampung tahun 2025.",
          expectedReason: "unsupported_variable",
        },
      ];

      for (const tc of cases) {
        const res = routeUserQuery(tc.query);
        expect(res.status, `Query: ${tc.query}`).toBe("out_of_scope");
        if (res.status === "out_of_scope") {
          expect(res.reason, `Query: ${tc.query}`).toBe(tc.expectedReason);
          expect(res.suggestedValidQueries.length).toBeGreaterThan(0);
        }
      }
    });

    it("requires explicit clarification for ambiguous or incomplete queries instead of guessing", () => {
      const empty = routeUserQuery("   ");
      expect(empty.status).toBe("clarification_required");
      if (empty.status === "clarification_required") {
        expect(empty.reason).toBe("empty_query");
      }

      const vague = routeUserQuery("Halo, bisa bantu analisis?");
      expect(vague.status).toBe("clarification_required");
      if (vague.status === "clarification_required") {
        expect(vague.reason).toBe("ambiguous_intent");
      }

      const missingInd = routeUserQuery("Data Metro tahun 2025");
      expect(missingInd.status).toBe("clarification_required");
      if (missingInd.status === "clarification_required") {
        expect(missingInd.reason).toBe("missing_indicator");
      }

      const oneRegionCmp = routeUserQuery(
        "Bandingkan Bandar Lampung untuk kemiskinan"
      );
      expect(oneRegionCmp.status).toBe("clarification_required");
      if (oneRegionCmp.status === "clarification_required") {
        expect(oneRegionCmp.reason).toBe("insufficient_comparison_regions");
      }

      const oneIndRel = routeUserQuery("Bagaimana korelasi kemiskinan?");
      expect(oneIndRel.status).toBe("clarification_required");
      if (oneIndRel.status === "clarification_required") {
        expect(oneIndRel.reason).toBe("missing_pair_indicator");
      }

      const noIndAnom = routeUserQuery("Apakah ada outlier di Lampung?");
      expect(noIndAnom.status).toBe("clarification_required");
      if (noIndAnom.status === "clarification_required") {
        expect(noIndAnom.reason).toBe("missing_indicator");
      }
    });

    it("handles pure greetings deterministically without bypassing substantive greeting+question queries", () => {
      const kasusA = routeUserQuery("Halo");
      expect(kasusA.status).toBe("greeting");
      if (kasusA.status === "greeting") {
        const resp = narrateRouteBoundary(kasusA);
        expect(resp.status).toBe("ok");
        expect(resp.mode).toBe("deterministic_primary");
        expect(resp.summary).toBe(
          "Halo! Ada yang ingin kamu ketahui tentang data dan kondisi pembangunan Provinsi Lampung?"
        );
      }

      const kasusB = routeUserQuery("Hai, apa kabar?");
      expect(kasusB.status).toBe("greeting");
      if (kasusB.status === "greeting") {
        const resp = narrateRouteBoundary(kasusB);
        expect(resp.summary).toBe(
          "Hai! Saya siap membantu kamu mengeksplorasi data Lampung. Ada yang ingin dibahas?"
        );
      }

      const kasusC = routeUserQuery("Selamat malam");
      expect(kasusC.status).toBe("greeting");
      if (kasusC.status === "greeting") {
        const resp = narrateRouteBoundary(kasusC);
        expect(resp.summary).toBe(
          "Selamat malam! Silakan tanyakan apa pun seputar data SigerScope."
        );
      }

      const kasusD = routeUserQuery("Halo, saya mau tahu kemiskinan di Lampung.");
      expect(kasusD.status).toBe("routed");

      const kasusLookup = routeUserQuery("Halo, berapa kemiskinan Bandar Lampung tahun 2025?");
      expect(kasusLookup.status).toBe("routed");
      if (kasusLookup.status === "routed") {
        expect(kasusLookup.analysisType).toBe("exact_metric");
      }
    });

    it("refuses mixed domain + out-of-scope queries fail-closed (M-01)", () => {
      const mixedCases = [
        "Berapa kemiskinan Bandar Lampung 2025 dan siapa presiden Indonesia sekarang?",
        "Selain RLS Lampung, berapa harga emas hari ini?",
        "Buatkan puisi cinta tentang kemiskinan Lampung Utara.",
        "Buatkan cerpen tentang pendidikan Lampung.",
        "Berapa UHH Lampung dan berapa harga Bitcoin hari ini?",
      ];
      for (const q of mixedCases) {
        const res = routeUserQuery(q);
        expect(res.status, `Mixed query: ${q}`).toBe("out_of_scope");
      }
    });

    it("prioritizes methodology guide without breaking quantitative data queries (M-02)", () => {
      const methQueries = [
        { q: "Jelaskan metodologi penghitungan kemiskinan.", topic: "indicator_methodology" },
        { q: "Bagaimana BPS menghitung tingkat kemiskinan?", topic: "indicator_methodology" },
        { q: "Jelaskan metode pengukuran RLS.", topic: "indicator_methodology" },
        { q: "Bagaimana UHH dihitung?", topic: "indicator_methodology" },
        { q: "Apa metodologi indikator kemiskinan Lampung?", topic: "indicator_methodology" },
        { q: "Apa metode Fisher–Jenks?", topic: "fisher_jenks" },
        { q: "Apa arti tipologi pembangunan?", topic: "typology" },
      ] as const;
      for (const tc of methQueries) {
        const res = routeUserQuery(tc.q);
        expect(res.status, `Methodology: ${tc.q}`).toBe("methodology_guide");
        if (res.status === "methodology_guide") {
          expect(res.topic).toBe(tc.topic);
          const resp = narrateRouteBoundary(res);
          expect(resp.status).toBe("ok");
          expect(resp.mode).toBe("deterministic_primary");
        }
      }

      const dataExact = routeUserQuery("Berapa tingkat kemiskinan Mesuji tahun 2025?");
      expect(dataExact.status).toBe("routed");
      if (dataExact.status === "routed") expect(dataExact.analysisType).toBe("exact_metric");

      const dataRank = routeUserQuery("Kabupaten mana dengan kemiskinan tertinggi tahun 2025?");
      expect(dataRank.status).toBe("routed");
      if (dataRank.status === "routed") expect(dataRank.analysisType).toBe("ranking_profile");

      const dataTrendCmp = routeUserQuery("Bandingkan nilai RLS Lampung tahun 2021 dan 2025.");
      expect(dataTrendCmp.status).toBe("routed");
      if (dataTrendCmp.status === "routed") expect(dataTrendCmp.analysisType).toBe("regional_trend");
    });

    it("tailors multi-indicator methodology answers strictly to requested indicators (LOW-03)", () => {
      // 1 indicator
      const single = routeUserQuery("Jelaskan metodologi RLS.");
      expect(single.status).toBe("methodology_guide");
      if (single.status === "methodology_guide") {
        expect(single.topic).toBe("indicator_methodology");
        expect(single.indicatorIds).toEqual(["rls"]);
        const resp = narrateRouteBoundary(single);
        expect(resp.summary).toContain("var_id=243");
        expect(resp.summary).not.toContain("Kemiskinan");
        expect(resp.summary).not.toContain("UHH");
      }

      // 2 indicators: RLS & UHH -> must NOT leak Kemiskinan
      const rlsUhh = routeUserQuery("Bagaimana metodologi RLS dan UHH?");
      expect(rlsUhh.status).toBe("methodology_guide");
      if (rlsUhh.status === "methodology_guide") {
        expect(rlsUhh.topic).toBe("indicator_methodology");
        expect(rlsUhh.indicatorIds).toEqual(["rls", "uhh"]);
        const resp = narrateRouteBoundary(rlsUhh);
        const fullText = [
          resp.summary,
          ...resp.keyFindings.map((f) => `${f.title} ${f.detail}`),
          ...resp.followUpSuggestions,
        ].join(" ");
        expect(fullText).toContain("var_id=243");
        expect(fullText).toContain("var_id=241");
        expect(fullText).toContain("Tahun");
        expect(fullText).not.toContain("var_id=36");
        expect(fullText).not.toContain("Kemiskinan");
      }

      // 2 indicators: Kemiskinan & RLS -> must NOT leak UHH
      const povRls = routeUserQuery("Jelaskan cara pengukuran kemiskinan dan RLS.");
      expect(povRls.status).toBe("methodology_guide");
      if (povRls.status === "methodology_guide") {
        expect(povRls.topic).toBe("indicator_methodology");
        expect(povRls.indicatorIds).toEqual(["kemiskinan", "rls"]);
        const resp = narrateRouteBoundary(povRls);
        const fullText = [
          resp.summary,
          ...resp.keyFindings.map((f) => `${f.title} ${f.detail}`),
          ...resp.followUpSuggestions,
        ].join(" ");
        expect(fullText).toContain("var_id=36");
        expect(fullText).toContain("var_id=243");
        expect(fullText).not.toContain("var_id=241");
        expect(fullText).not.toContain("UHH");
      }

      // 3 indicators
      const allThree = routeUserQuery("Jelaskan metodologi kemiskinan, RLS, dan UHH.");
      expect(allThree.status).toBe("methodology_guide");
      if (allThree.status === "methodology_guide") {
        expect(allThree.topic).toBe("indicator_methodology");
        expect(allThree.indicatorIds).toEqual(["kemiskinan", "rls", "uhh"]);
        const resp = narrateRouteBoundary(allThree);
        expect(resp.summary).toContain("var_id=36");
        expect(resp.summary).toContain("var_id=243");
        expect(resp.summary).toContain("var_id=241");
      }

      // General methodology without naming specific indicators
      const general = routeUserQuery("Bagaimana metodologi dan validasi data SigerScope?");
      expect(general.status).toBe("methodology_guide");
      if (general.status === "methodology_guide") {
        expect(general.topic).toBe("general_methodology");
        const resp = narrateRouteBoundary(general);
        expect(resp.status).toBe("ok");
        expect(resp.mode).toBe("deterministic_primary");
      }
    });

    it("handles conceptual non-causality and provincial two-indicator comparisons cleanly (L-01)", () => {
      const nonCausal = routeUserQuery(
        "Mengapa hubungan dua indikator tidak otomatis membuktikan sebab-akibat?"
      );
      expect(nonCausal.status).toBe("methodology_guide");
      if (nonCausal.status === "methodology_guide") {
        expect(nonCausal.topic).toBe("causality");
        const resp = narrateRouteBoundary(nonCausal);
        expect(resp.summary).toContain("tidak membuktikan hubungan sebab-akibat");
      }

      const indCmp = routeUserQuery("Bandingkan kemiskinan dan RLS di Lampung.");
      expect(indCmp.status).toBe("routed");
      if (indCmp.status === "routed") {
        expect(indCmp.analysisType).toBe("relationship_analysis");
      }

      const rel = routeUserQuery("Bagaimana hubungan kemiskinan dan pendidikan di Lampung?");
      expect(rel.status).toBe("routed");
      if (rel.status === "routed") {
        expect(rel.analysisType).toBe("relationship_analysis");
      }
    });
  });

  describe("2. Deterministic Narrator across all capabilities and boundaries", () => {
    it("generates accurate Indonesian narratives with mandatory methodological disclaimers", () => {
      // Trend narration (simple mean + percentage points vs relative %)
      const trendRoute = routeUserQuery(
        "Bagaimana tren kemiskinan rata-rata Lampung 2021-2025?"
      );
      expect(trendRoute.status).toBe("routed");
      const trendBundle = executeRoutedAnalysis(
        trendRoute.status === "routed" ? trendRoute : (null as never)
      );
      const trendNarrative = narrateAnalysisBundle(trendBundle);
      expect(trendNarrative.status).toBe("ok");
      expect(trendNarrative.summary).toContain("poin persentase");
      expect(trendNarrative.summary).toContain("rata-rata aritmetika sederhana");
      expect(trendNarrative.summary).toContain("bukan agregat resmi");
      expect(trendNarrative.comparisonTable?.rows).toHaveLength(5);

      // Relationship narration (Kemiskinan–RLS sign reversal + no causation)
      const relRoute = routeUserQuery(
        "Apakah RLS menyebabkan penurunan kemiskinan?"
      );
      expect(relRoute.status).toBe("routed");
      const relBundle = executeRoutedAnalysis(
        relRoute.status === "routed" ? relRoute : (null as never)
      );
      const relNarrative = narrateAnalysisBundle(relBundle);
      expect(relNarrative.status).toBe("ok");
      expect(relNarrative.summary).toContain("tidak dapat membuktikan hubungan sebab-akibat");
      expect(relNarrative.summary).toContain("membalik tanda korelasi Pearson");
      expect(relNarrative.summary).toContain("\u22120,2223");
      expect(relNarrative.summary).toContain("+0,4273");
      expect(relNarrative.comparisonTable?.rows.length).toBeGreaterThanOrEqual(8);

      // Anomaly narration (distinguishes statistical outlier from validation error)
      const anomRoute = routeUserQuery("Deteksi outlier IQR RLS");
      expect(anomRoute.status).toBe("routed");
      const anomBundle = executeRoutedAnalysis(
        anomRoute.status === "routed" ? anomRoute : (null as never)
      );
      const anomNarrative = narrateAnalysisBundle(anomBundle);
      expect(anomNarrative.status).toBe("ok");
      expect(anomNarrative.summary).toContain("bukan data validation error");
      expect(anomNarrative.comparisonTable?.rows).toHaveLength(10);

      // Ranking narration (explains ranking direction + simple mean)
      const rankRoute = routeUserQuery("Peringkat kemiskinan 2025");
      expect(rankRoute.status).toBe("routed");
      const rankBundle = executeRoutedAnalysis(
        rankRoute.status === "routed" ? rankRoute : (null as never)
      );
      const rankNarrative = narrateAnalysisBundle(rankBundle);
      expect(rankNarrative.summary).toContain("Peringkat 1 = Kemiskinan terendah");
      expect(rankNarrative.summary).toContain("Mesuji");
      expect(rankNarrative.summary).toContain("Lampung Utara");

      // Comparison narration (unit separation & Kota vs Kabupaten)
      const cmpRoute = routeUserQuery(
        "Bandingkan Bandar Lampung dan Lampung Utara tahun 2025"
      );
      expect(cmpRoute.status).toBe("routed");
      const cmpBundle = executeRoutedAnalysis(
        cmpRoute.status === "routed" ? cmpRoute : (null as never)
      );
      const cmpNarrative = narrateAnalysisBundle(cmpBundle);
      expect(cmpNarrative.summary).toContain("1 Kota dan 1 Kabupaten");
      expect(cmpNarrative.comparisonTable?.rows).toHaveLength(2);

      // Recommendation narration (suggested investigation + required external data)
      const recRoute = routeUserQuery("Rekomendasi prioritas pembangunan Lampung");
      expect(recRoute.status).toBe("routed");
      const recBundle = executeRoutedAnalysis(
        recRoute.status === "routed" ? recRoute : (null as never)
      );
      const recNarrative = narrateAnalysisBundle(recBundle);
      expect(recNarrative.summary).toContain("bukan keputusan kebijakan definitif");
      expect(recNarrative.summary).toContain("Pesawaran dan Tanggamus");
      expect(recNarrative.recommendations).toHaveLength(4);
      expect(
        recNarrative.recommendations?.some((c) =>
          c.targetArea.includes("Pesawaran & Tanggamus")
        )
      ).toBe(true);
      for (const card of recNarrative.recommendations ?? []) {
        expect(card.requiredExternalData.length).toBeGreaterThan(0);
      }

      // Route boundary narration (out_of_scope and clarification)
      const oosRoute = routeUserQuery("Berapa IPM 2025?");
      expect(oosRoute.status).toBe("out_of_scope");
      if (oosRoute.status === "out_of_scope") {
        const oosResp = narrateRouteBoundary(oosRoute);
        expect(oosResp.status).toBe("out_of_scope");
        expect(oosResp.mode).toBe("scope_refusal");
      }

      const clarRoute = routeUserQuery("Data Metro tahun 2025");
      expect(clarRoute.status).toBe("clarification_required");
      if (clarRoute.status === "clarification_required") {
        const clarResp = narrateRouteBoundary(clarRoute);
        expect(clarResp.status).toBe("clarification_required");
        expect(clarResp.mode).toBe("clarification");
      }
    });
  });

  describe("3. Structured Numeric Claim Verifier & Fail-Closed Fallback", () => {
    const exactRoute = routeUserQuery(
      "Berapa persentase kemiskinan Lampung Utara tahun 2025?"
    );
    const exactBundle = executeRoutedAnalysis(
      exactRoute.status === "routed" ? exactRoute : (null as never)
    );

    const validClaim: StructuredClaim = {
      claimId: "c1",
      indicatorId: "kemiskinan",
      regionCode: "1806",
      regionName: "Lampung Utara",
      period: "2025",
      numericValue: 15.78,
      unit: "%",
      calculationMethod: "Observasi langsung BPS (exact lookup)",
      evidenceRef: "exact:kemiskinan:1806:2025",
      statement: "Kemiskinan Lampung Utara 2025 adalah 15,78%.",
    };

    it("accepts a structurally verified candidate narrative with matching evidence claims", () => {
      const claimCheck = verifyStructuredClaim(validClaim, exactBundle);
      expect(claimCheck.valid).toBe(true);
      expect(claimCheck.issues).toHaveLength(0);

      const candidate: CandidateNarrative = {
        summary:
          "Persentase Penduduk Miskin Kabupaten Lampung Utara pada tahun 2025 tercatat sebesar 15,78% berdasarkan data BPS (var_id=36).",
        keyFindings: [
          {
            title: "Kemiskinan Lampung Utara 2025",
            detail: "Tercatat sebesar 15,78% pada periode Maret 2025.",
            classification: "descriptive_fact",
          },
        ],
        claims: [validClaim],
      };

      const verification = verifyNarrativeOrFallback(candidate, exactBundle);
      expect(verification.verified).toBe(true);
      expect(verification.mode).toBe("llm_grounded");
      expect(verification.verifiedClaims).toHaveLength(1);
      expect(verification.rejectedClaims).toHaveLength(0);
      expect(verification.finalResponse.mode).toBe("llm_grounded");
      expect(verification.finalResponse.evidence).toEqual(exactBundle.evidence);
    });

    it("rejects mismatched indicator, region, period, unit, method, value, or missing evidenceRef and falls back deterministically", () => {
      const badClaims: readonly {
        name: string;
        claim: StructuredClaim;
        expectedCode: string;
      }[] = [
        {
          name: "missing evidenceRef",
          claim: { ...validClaim, evidenceRef: "exact:kemiskinan:1806:2024" },
          expectedCode: "MISSING_EVIDENCE_REF",
        },
        {
          name: "wrong indicatorId",
          claim: { ...validClaim, indicatorId: "rls" },
          expectedCode: "INDICATOR_MISMATCH",
        },
        {
          name: "wrong region",
          claim: { ...validClaim, regionCode: "1872", regionName: "Metro" },
          expectedCode: "REGION_MISMATCH",
        },
        {
          name: "wrong period",
          claim: { ...validClaim, period: "2024" },
          expectedCode: "PERIOD_MISMATCH",
        },
        {
          name: "incompatible unit (Tahun instead of %)",
          claim: { ...validClaim, unit: "Tahun" },
          expectedCode: "UNIT_MISMATCH",
        },
        {
          name: "forbidden method claim (berbobot penduduk)",
          claim: {
            ...validClaim,
            calculationMethod: "Rata-rata berbobot penduduk provinsi",
          },
          expectedCode: "METHOD_MISMATCH",
        },
        {
          name: "fabricated numeric value (18.50 instead of 15.78)",
          claim: { ...validClaim, numericValue: 18.5 },
          expectedCode: "VALUE_MISMATCH",
        },
        {
          name: "NaN numeric value",
          claim: { ...validClaim, numericValue: Number.NaN },
          expectedCode: "INVALID_NUMERIC_VALUE",
        },
      ];

      for (const tc of badClaims) {
        const res = verifyStructuredClaim(tc.claim, exactBundle);
        expect(res.valid, tc.name).toBe(false);
        expect(
          res.issues.some((i) => i.code === tc.expectedCode),
          tc.name
        ).toBe(true);

        const fallbackRes = verifyNarrativeOrFallback(
          {
            summary: "Kemiskinan Lampung Utara tahun 2025 adalah 15,78%.",
            keyFindings: [],
            claims: [tc.claim],
          },
          exactBundle
        );
        expect(fallbackRes.verified, tc.name).toBe(false);
        expect(fallbackRes.mode, tc.name).toBe("deterministic_fallback");
        expect(fallbackRes.finalResponse.mode, tc.name).toBe(
          "deterministic_fallback"
        );
      }
    });

    it("rejects forbidden causal prose, methodology misrepresentations, empty claims, invalid shapes, and ungrounded prose numbers", () => {
      // 1. Invalid structure
      const badShape = verifyNarrativeOrFallback({ foo: "bar" }, exactBundle);
      expect(badShape.verified).toBe(false);
      expect(badShape.issues[0]?.code).toBe("INVALID_STRUCTURE");
      expect(badShape.finalResponse.mode).toBe("deterministic_fallback");

      // 2. Empty claims on quantitative bundle
      const emptyClaims = verifyNarrativeOrFallback(
        {
          summary: "Kemiskinan Lampung Utara 2025 adalah 15,78%.",
          keyFindings: [],
          claims: [],
        },
        exactBundle
      );
      expect(emptyClaims.verified).toBe(false);
      expect(
        emptyClaims.issues.some(
          (i) => i.code === "EMPTY_CLAIMS_FOR_QUANTITATIVE_BUNDLE"
        )
      ).toBe(true);

      // 3. Forbidden causal prose claim
      const causalCandidate: CandidateNarrative = {
        summary:
          "Data Lampung Utara 15,78% pada 2025 terbukti menyebabkan penurunan daya beli secara kausal.",
        keyFindings: [],
        claims: [validClaim],
      };
      const causalCheck = verifyNarrativeOrFallback(causalCandidate, exactBundle);
      expect(causalCheck.verified).toBe(false);
      expect(
        causalCheck.issues.some((i) => i.code === "FORBIDDEN_CAUSAL_CLAIM")
      ).toBe(true);
      expect(causalCheck.finalResponse.mode).toBe("deterministic_fallback");

      // 4. Ungrounded invented number in prose (even when StructuredClaim is valid!)
      const halluNumberCandidate: CandidateNarrative = {
        summary:
          "Kemiskinan Lampung Utara tahun 2025 sebesar 15,78%, jauh lebih tinggi dari angka fiktif 42,90%.",
        keyFindings: [],
        claims: [validClaim],
      };
      const halluCheck = verifyNarrativeOrFallback(
        halluNumberCandidate,
        exactBundle
      );
      expect(halluCheck.verified).toBe(false);
      expect(
        halluCheck.issues.some((i) => i.code === "UNGROUNDED_PROSE_NUMBER")
      ).toBe(true);
      expect(halluCheck.finalResponse.mode).toBe("deterministic_fallback");

      // 5. Forbidden methodology claim in prose
      const badMethodProse: CandidateNarrative = {
        summary:
          "Nilai 15,78% pada 2025 merupakan rata-rata berbobot penduduk provinsi.",
        keyFindings: [],
        claims: [validClaim],
      };
      const methodCheck = verifyNarrativeOrFallback(badMethodProse, exactBundle);
      expect(methodCheck.verified).toBe(false);
      expect(
        methodCheck.issues.some((i) => i.code === "FORBIDDEN_METHODOLOGY_CLAIM")
      ).toBe(true);

      // 6. Subtle off-by-0.01 fabricated number in prose (15,79% instead of 15,78%)
      const subtleOffset = verifyNarrativeOrFallback(
        {
          summary:
            "Persentase Penduduk Miskin Lampung Utara pada tahun 2025 adalah 15,79%.",
          keyFindings: [],
          claims: [validClaim],
        },
        exactBundle
      );
      expect(subtleOffset.verified).toBe(false);
      expect(
        subtleOffset.issues.some((i) => i.code === "UNGROUNDED_PROSE_NUMBER")
      ).toBe(true);
      expect(subtleOffset.finalResponse.mode).toBe("deterministic_fallback");
      expect(subtleOffset.finalResponse.summary).toContain("15,78%");

      // 7. Indonesian thousands-grouped fabricated budget (1.500 must NOT parse as 1.5!)
      const fakeBudget = verifyNarrativeOrFallback(
        {
          summary:
            "Kemiskinan Lampung Utara tahun 2025 adalah 15,78% dengan anggaran Rp 1.500 miliar.",
          keyFindings: [],
          claims: [validClaim],
        },
        exactBundle
      );
      expect(fakeBudget.verified).toBe(false);
      expect(
        fakeBudget.issues.some((i) => i.code === "UNGROUNDED_PROSE_NUMBER")
      ).toBe(true);
      expect(fakeBudget.finalResponse.mode).toBe("deterministic_fallback");

      // 8. Fake number smuggled inside keyFindings while summary & claims look valid
      const smuggledInFinding = verifyNarrativeOrFallback(
        {
          summary: "Kemiskinan Lampung Utara tahun 2025 adalah 15,78%.",
          keyFindings: [
            {
              title: "Angka Fiktif",
              detail: "Diproyeksikan turun menjadi 12,34% tahun depan.",
              classification: "descriptive_fact",
            },
          ],
          claims: [validClaim],
        },
        exactBundle
      );
      expect(smuggledInFinding.verified).toBe(false);
      expect(
        smuggledInFinding.issues.some(
          (i) => i.code === "UNGROUNDED_PROSE_NUMBER"
        )
      ).toBe(true);
      expect(smuggledInFinding.finalResponse.mode).toBe("deterministic_fallback");
    });

    it("verifies grounded candidate narratives across trend, ranking, comparison, anomaly, relationship, and recommendation bundles", () => {
      const queries = [
        "Bagaimana tren kemiskinan Pesawaran 2021-2025?",
        "Peringkat UHH tahun 2025",
        "Bandingkan Metro dan Mesuji tahun 2025",
        "Deteksi outlier IQR RLS",
        "Analisis hubungan Kemiskinan dan RLS",
        "Rekomendasi prioritas pembangunan Lampung",
      ];

      for (const q of queries) {
        const route = routeUserQuery(q);
        expect(route.status, q).toBe("routed");
        if (route.status !== "routed") continue;
        const bundle = executeRoutedAnalysis(route);
        const ev = bundle.evidence[0]!;
        const claim: StructuredClaim = {
          claimId: `claim-${bundle.analysisType}`,
          indicatorId: ev.indicatorId,
          regionCode: ev.regionCode,
          regionName: ev.regionName,
          period: ev.period,
          numericValue: ev.numericValue,
          unit: ev.unit,
          calculationMethod: ev.calculationMethod,
          evidenceRef: ev.evidenceId,
          statement: `Nilai ${ev.regionName} pada ${ev.period} adalah ${ev.formattedValue}.`,
        };

        const validCandidate: CandidateNarrative = {
          summary: `Berdasarkan data BPS (var_id=${ev.bpsVariableId}), ${ev.regionName} pada ${ev.period} mencatat ${ev.formattedValue}. Hasil ini bersifat deskriptif dan tidak membuktikan sebab-akibat.`,
          keyFindings: [
            {
              title: `Temuan ${ev.regionName}`,
              detail: `Nilai tercatat sebesar ${ev.formattedValue}.`,
              classification: "descriptive_fact",
            },
          ],
          claims: [claim],
        };

        const ok = verifyNarrativeOrFallback(validCandidate, bundle);
        expect(ok.verified, `Should verify: ${q} (${JSON.stringify(ok.issues)})`).toBe(true);
        expect(ok.mode, q).toBe("llm_grounded");

        // Also ensure an invented stray number triggers fallback on every bundle kind
        const bad = verifyNarrativeOrFallback(
          {
            ...validCandidate,
            summary: `${validCandidate.summary} Angka tak terverifikasi 88,77.`,
          },
          bundle
        );
        expect(bad.verified, `Should reject ungrounded number: ${q}`).toBe(false);
        expect(bad.mode, q).toBe("deterministic_fallback");
      }
    });

    it("normalizes Indonesian suffixes & synonyms across 8 core bugs + 10 everyday variations without false clarifications", () => {
      const bugCases = [
        { q: "Wilayah mana yang kemiskinannya tertinggi tahun 2025?", mustContain: ["Lampung Utara", "15,78%"] },
        { q: "Daerah paling miskin 2025?", mustContain: ["Lampung Utara", "15,78%"] },
        { q: "Kemiskinan terendah 2025", mustContain: ["Mesuji", "5,92%"] },
        { q: "Lama sekolah tertingginya di mana?", mustContain: ["Metro", "11,19"] },
        { q: "Harapan hidup paling rendah 2025", mustContain: ["Mesuji", "74,16"] },
        { q: "Bagaimana gap UHH 2021 ke 2025?", mustContain: ["1,33", "1,70"] },
      ];

      for (const tc of bugCases) {
        const route = routeUserQuery(tc.q);
        expect(route.status, tc.q).toBe("routed");
        if (route.status !== "routed") continue;
        const bundle = executeRoutedAnalysis(route);
        const narrated = narrateAnalysisBundle(bundle, "deterministic_fallback");
        expect(narrated.status, tc.q).toBe("ok");
        for (const fragment of tc.mustContain) {
          expect(narrated.summary, `${tc.q} missing ${fragment}`).toContain(fragment);
        }
      }

      const oosRoute = routeUserQuery("Siapa juara Piala Dunia?");
      expect(oosRoute.status).toBe("out_of_scope");

      const clarRoute = routeUserQuery("Wilayah mana yang paling tinggi?");
      expect(clarRoute.status).toBe("clarification_required");
      if (clarRoute.status === "clarification_required") {
        expect(clarRoute.reason).toBe("missing_indicator");
        const clarResp = narrateRouteBoundary(clarRoute);
        expect(clarResp.keyFindings).toHaveLength(0);
      }

      // 10 everyday Indonesian variations spanning Kemiskinan, RLS/pendidikan/sekolah, UHH/AHH/kesehatan
      const everydayQueries = [
        "Mana daerah dengan persentase miskin paling sedikit di Lampung 2025?",
        "Urutan angka kemiskinan kabupaten/kota Lampung tahun 2025?",
        "Kabupaten mana yang penduduk miskinnya terbesar tahun 2025?",
        "Bagaimana kemiskinannya Kabupaten Pesawaran periode 2021–2025?",
        "Sekolah paling rendah di Lampung 2025 ada di mana?",
        "Berapakah rata-rata lama sekolah Kota Bandar Lampung pada 2025?",
        "Bagaimana ranking pendidikan Lampung tahun 2025?",
        "Daerah mana yang RLS-nya terbaik 2025?",
        "Usia harapan hidup tertinggi 2025 di wilayah mana?",
        "Berapakah AHH dan kesehatan warga Kota Metro tahun 2025?",
      ];

      for (const eq of everydayQueries) {
        const r = routeUserQuery(eq);
        expect(r.status, `Must not require clarification: ${eq}`).toBe("routed");
      }

      // Clicking clarification option combined prompt never falls back to clarification
      const resolvedClar = routeUserQuery("Wilayah mana yang paling tinggi? (indikator: Kemiskinan)");
      expect(resolvedClar.status).toBe("routed");
    });
  });
});
