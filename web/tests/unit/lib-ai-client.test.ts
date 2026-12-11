import { describe, expect, it, vi } from "vitest";
import {
  AI_ENDPOINT_PATH,
  CLIENT_MAX_MESSAGE_CHARS,
  prepareClientHistory,
  sendAiQuery,
} from "@/lib/ai-client/api-client";
import {
  buildPageAiContext,
  CORE_STARTER_PROMPTS,
} from "@/lib/ai-client/page-context";
import { runClientDeterministicFallback } from "@/lib/ai-client/deterministic-fallback";
import type { AiVerifiedResponse } from "@/lib/ai/types";

const MOCK_VALID_RESPONSE: AiVerifiedResponse = {
  status: "ok",
  capability: "data_assistant",
  mode: "llm_grounded",
  summary:
    "Persentase Penduduk Miskin Lampung Utara tahun 2025 adalah 15,78%.",
  keyFindings: [
    {
      title: "Kemiskinan Lampung Utara (2025)",
      detail: "Tercatat sebesar 15,78% pada periode Maret 2025.",
      classification: "descriptive_fact",
    },
  ],
  evidence: [
    {
      evidenceId: "exact:kemiskinan:1806:2025",
      indicatorId: "kemiskinan",
      indicatorOfficialName: "Persentase Penduduk Miskin",
      bpsVariableId: 36,
      regionCode: "1806",
      regionName: "Lampung Utara",
      period: "2025",
      numericValue: 15.78,
      formattedValue: "15,78%",
      unit: "%",
      calculationMethod: "Observasi langsung BPS (exact lookup)",
      source: "BPS Provinsi Lampung",
    },
  ],
  provenance: {
    datasetVersion: "v1.0.0-bps2021_2025-geo2025_1",
    sourceCsvSha256: "abc",
    sourceInstitution: "BPS Provinsi Lampung",
    coveragePeriod: "2021–2025",
    regionCount: 15,
    methodologyNotes: ["Seri Maret"],
    limitations: ["Rata-rata sederhana 15 kabupaten/kota"],
  },
  followUpSuggestions: ["Bagaimana tren kemiskinan Lampung Utara 2021–2025?"],
};

describe("AI Client Helpers — Page Context & Same-Origin API Client (Phase 2C)", () => {
  describe("1. buildPageAiContext", () => {
    it("maps all 7 routes accurately without fabricating invalid IDs", () => {
      expect(CORE_STARTER_PROMPTS).toHaveLength(4);

      const home = buildPageAiContext("/");
      expect(home.contextHint).toEqual({ pathname: "/" });

      const kem = buildPageAiContext("/kemiskinan");
      expect(kem.contextHint).toEqual({
        pathname: "/kemiskinan/",
        defaultIndicator: "kemiskinan",
      });
      expect(kem.contextualPrompts.length).toBeGreaterThan(0);

      const pend = buildPageAiContext("/pendidikan/");
      expect(pend.contextHint.defaultIndicator).toBe("rls");

      const kes = buildPageAiContext("/kesehatan/");
      expect(kes.contextHint.defaultIndicator).toBe("uhh");

      const mapCtx = buildPageAiContext(
        "/peta-interaktif/",
        new URLSearchParams("wilayah=1872&indikator=pendidikan")
      );
      expect(mapCtx.contextHint).toEqual({
        pathname: "/peta-interaktif/",
        defaultIndicator: "rls",
        activeRegions: ["1872"],
        activeYear: 2025,
      });
      expect(mapCtx.pageLabel).toContain("Metro");

      const mapDefault = buildPageAiContext("/peta-interaktif/", null);
      expect(mapDefault.contextHint.activeYear).toBe(2025);

      const analysis = buildPageAiContext(
        "/analisis-data/",
        new URLSearchParams("wilayah=1871,1872,9999&indikator=bad&tahun=2026")
      );
      // Invalid region "9999", invalid indicator "bad", and invalid year 2026 are strictly discarded
      expect(analysis.contextHint).toEqual({
        pathname: "/analisis-data/",
        activeRegions: ["1871", "1872"],
      });

      const method = buildPageAiContext(
        "/metodologi/",
        new URLSearchParams("tahun=2024&indikator=kesehatan")
      );
      expect(method.contextHint).toEqual({
        pathname: "/metodologi/",
        defaultIndicator: "uhh",
        activeYear: 2024,
      });
    });
  });

  describe("2. prepareClientHistory & sendAiQuery", () => {
    it("caps history to last 4 turns and 400 chars per message", () => {
      const prepared = prepareClientHistory([
        { role: "user", content: "turn 1" },
        { role: "assistant", content: "turn 2" },
        { role: "user", content: "turn 3" },
        { role: "assistant", content: "turn 4" },
        { role: "user", content: "x".repeat(450) },
      ]);
      expect(prepared).toHaveLength(4);
      expect(prepared[0]?.content).toBe("turn 2");
      expect(prepared[3]?.content.length).toBe(400);
    });

    it("rejects empty or over-limit messages before sending a network call", async () => {
      const spy = vi.fn<typeof fetch>();
      const empty = await sendAiQuery({ message: "   " }, { fetchImpl: spy });
      expect(empty.ok).toBe(false);
      if (!empty.ok) expect(empty.code).toBe("INVALID_INPUT");
      expect(spy).not.toHaveBeenCalled();

      const tooLong = await sendAiQuery(
        { message: "a".repeat(CLIENT_MAX_MESSAGE_CHARS + 1) },
        { fetchImpl: spy }
      );
      expect(tooLong.ok).toBe(false);
      expect(spy).not.toHaveBeenCalled();
    });

    it("sends exact Phase 2B contract to same-origin /api/ai and parses verified response + headers", async () => {
      const spy = vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify(MOCK_VALID_RESPONSE), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "X-Lampung-AI-Provider": "gemini",
            "X-Lampung-AI-Mode": "llm_grounded",
          },
        })
      );

      const res = await sendAiQuery(
        {
          message: "Berapa kemiskinan Lampung Utara 2025?",
          history: [{ role: "user", content: "Sebelumnya" }],
          pageContext: { pathname: "/kemiskinan/", defaultIndicator: "kemiskinan" },
        },
        { fetchImpl: spy }
      );

      expect(spy).toHaveBeenCalledTimes(1);
      const [url, init] = spy.mock.calls[0]!;
      expect(url).toBe(AI_ENDPOINT_PATH);
      expect(init?.method).toBe("POST");
      expect(init?.credentials).toBe("same-origin");
      expect(JSON.parse(String(init?.body))).toEqual({
        message: "Berapa kemiskinan Lampung Utara 2025?",
        history: [{ role: "user", content: "Sebelumnya" }],
        pageContext: { pathname: "/kemiskinan/", defaultIndicator: "kemiskinan" },
      });

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.providerHeader).toBe("gemini");
        expect(res.modeHeader).toBe("llm_grounded");
        expect(res.data.summary).toContain("15,78%");
      }
    });

    it("handles HTTP 400, 403, 404, 413, 429, 500, invalid JSON, network error, and timeout cleanly", async () => {
      const cases: readonly {
        status: number;
        body?: unknown;
        headers?: Record<string, string>;
        expectedCode: string;
        retryable: boolean;
      }[] = [
        {
          status: 400,
          body: { status: "error", error: { code: "INVALID_INPUT", message: "Input tidak valid" } },
          expectedCode: "INVALID_INPUT",
          retryable: false,
        },
        { status: 403, expectedCode: "FORBIDDEN_ORIGIN", retryable: false },
        { status: 404, expectedCode: "BACKEND_UNAVAILABLE", retryable: true },
        { status: 413, expectedCode: "PAYLOAD_TOO_LARGE", retryable: false },
        {
          status: 429,
          headers: { "Retry-After": "45" },
          expectedCode: "RATE_LIMITED",
          retryable: true,
        },
        { status: 500, expectedCode: "SERVER_ERROR", retryable: true },
      ];

      for (const tc of cases) {
        const spy = vi.fn<typeof fetch>().mockResolvedValue(
          new Response(tc.body ? JSON.stringify(tc.body) : "", {
            status: tc.status,
            headers: tc.headers,
          })
        );
        const result = await sendAiQuery(
          { message: "Cek data 2025" },
          { fetchImpl: spy }
        );
        expect(result.ok).toBe(false);
        if (!result.ok) {
          expect(result.code).toBe(tc.expectedCode);
          expect(result.retryable).toBe(tc.retryable);
          if (tc.status === 429) {
            expect(result.retryAfterSeconds).toBe(45);
          }
        }
      }

      // Invalid 200 payload shape
      const badShape = await sendAiQuery(
        { message: "Cek data" },
        {
          fetchImpl: vi
            .fn<typeof fetch>()
            .mockResolvedValue(new Response(JSON.stringify({ hello: "world" }), { status: 200 })),
        }
      );
      expect(badShape.ok).toBe(false);
      if (!badShape.ok) expect(badShape.code).toBe("INVALID_RESPONSE");

      // Network failure
      const netErr = await sendAiQuery(
        { message: "Cek data" },
        {
          fetchImpl: vi
            .fn<typeof fetch>()
            .mockRejectedValue(new TypeError("Failed to fetch")),
        }
      );
      expect(netErr.ok).toBe(false);
      if (!netErr.ok) expect(netErr.code).toBe("NETWORK_ERROR");

      // Request timeout via AbortController
      const timeoutErr = await sendAiQuery(
        { message: "Cek data" },
        {
          timeoutMs: 15,
          fetchImpl: vi.fn<typeof fetch>().mockImplementation(
            (_url, init) =>
              new Promise<Response>((_resolve, reject) => {
                init?.signal?.addEventListener("abort", () => {
                  const e = new Error("Aborted");
                  e.name = "AbortError";
                  reject(e);
                });
              })
          ),
        }
      );
      expect(timeoutErr.ok).toBe(false);
      if (!timeoutErr.ok) expect(timeoutErr.code).toBe("TIMEOUT");
    });

    it("answers EVERY clickable starter prompt cleanly via deterministic fallback without requiring API keys", () => {
      const routes = [
        ["/", ""],
        ["/kemiskinan/", ""],
        ["/pendidikan/", ""],
        ["/kesehatan/", ""],
        ["/peta-interaktif/", ""],
        ["/peta-interaktif/", "wilayah=1872"],
        ["/analisis-data/", ""],
        ["/metodologi/", ""],
      ] as const;

      for (const [pathname, query] of routes) {
        const ctx = buildPageAiContext(pathname, new URLSearchParams(query));
        const allPrompts = [...CORE_STARTER_PROMPTS, ...ctx.contextualPrompts];
        for (const prompt of allPrompts) {
          const resp = runClientDeterministicFallback(prompt, ctx.contextHint);
          expect(
            resp.status,
            `Prompt '${prompt}' on ${pathname}?${query} failed in fallback mode`
          ).toBe("ok");
          expect(resp.mode).toBe("deterministic_fallback");
          expect(resp.summary).toContain("BPS");
        }
      }

      // Out-of-scope refusal still holds deterministically
      const refused = runClientDeterministicFallback(
        "Siapa pemenang piala dunia?"
      );
      expect(refused.status).toBe("out_of_scope");
      expect(refused.mode).toBe("scope_refusal");
    });
  });
});
