import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleAiRequest } from "../../../functions/_lib/handler";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GROQ_MODEL,
  MAX_OUTPUT_TOKENS,
  type FetchLike,
} from "../../../functions/_lib/providers";
import {
  MAX_MESSAGE_CHARS,
  MAX_REQUEST_BYTES,
  resetLocalRateLimitStore,
  sanitizeSecretsFromText,
  type AiFunctionEnv,
} from "../../../functions/_lib/security";
import type { AiVerifiedResponse, CandidateNarrative } from "@/lib/ai";

const TEST_URL = "https://lampung-insight.pages.dev/api/ai";
// Synthetic fixtures built from fragments to avoid GitHub Push Protection
// false positives while preserving identical runtime secret-scrubbing tests.
const FAKE_GEMINI_KEY = [
  "AIza",
  "SyFakeTest",
  "GeminiSecretKey",
  "0123456789ABC",
].join("");
const FAKE_GROQ_KEY = [
  "gsk_",
  "FakeTest",
  "GroqSecretKey",
  "0123456789ABCDEFGH",
].join("");

function makePostRequest(
  body: unknown,
  headers: Record<string, string> = {}
): Request {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  return new Request(TEST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://lampung-insight.pages.dev",
      "CF-Connecting-IP": "203.0.113.10",
      ...headers,
    },
    body: payload,
  });
}

function buildValidLampungUtaraCandidate(
  summaryOverride?: string
): CandidateNarrative {
  return {
    summary:
      summaryOverride ??
      "Persentase Penduduk Miskin Kabupaten Lampung Utara tahun 2025 tercatat 15,78% berdasarkan data resmi BPS (var_id=36). Angka ini bersifat deskriptif dan tidak membuktikan sebab-akibat.",
    keyFindings: [
      {
        title: "Kemiskinan Lampung Utara 2025",
        detail: "Nilai tercatat sebesar 15,78% pada periode Maret 2025.",
        classification: "descriptive_fact",
      },
    ],
    claims: [
      {
        claimId: "c1",
        indicatorId: "kemiskinan",
        regionCode: "1806",
        regionName: "Lampung Utara",
        period: "2025",
        numericValue: 15.78,
        unit: "%",
        calculationMethod: "Observasi langsung BPS (exact lookup)",
        evidenceRef: "exact:kemiskinan:1806:2025",
        statement: "Kemiskinan Lampung Utara tahun 2025 adalah 15,78%.",
      },
    ],
    followUpSuggestions: [
      "Bagaimana tren kemiskinan Lampung Utara 2021–2025?",
    ],
  };
}

function makeGeminiSuccessResponse(candidate: unknown): Response {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          content: {
            parts: [{ text: JSON.stringify(candidate) }],
          },
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

function makeGroqSuccessResponse(candidate: unknown): Response {
  return new Response(
    JSON.stringify({
      choices: [
        {
          message: {
            content: JSON.stringify(candidate),
          },
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

describe("Cloudflare Pages Function /api/ai — Handler, Providers & Security (Phase 2B)", () => {
  beforeEach(() => {
    resetLocalRateLimitStore();
  });

  describe("1. HTTP method, security headers, and same-origin protection", () => {
    it("rejects non-POST methods with 405 and attaches full security headers", async () => {
      const req = new Request(TEST_URL, { method: "GET" });
      const res = await handleAiRequest(req, {});
      expect(res.status).toBe(405);
      expect(res.headers.get("Allow")).toBe("POST");
      expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(res.headers.get("X-Frame-Options")).toBe("DENY");
      expect(res.headers.get("Cache-Control")).toContain("no-store");
      expect(res.headers.get("Access-Control-Allow-Origin")).toBeNull();
    });

    it("rejects foreign Origin and cross-site Sec-Fetch-Site requests with 403", async () => {
      const foreignOriginReq = makePostRequest(
        { message: "Berapa kemiskinan Lampung Utara 2025?" },
        { Origin: "https://attacker.example.com" }
      );
      const res1 = await handleAiRequest(foreignOriginReq, {});
      expect(res1.status).toBe(403);
      const body1 = (await res1.json()) as { error: { code: string } };
      expect(body1.error.code).toBe("FORBIDDEN_ORIGIN");

      const crossSiteReq = makePostRequest(
        { message: "Berapa kemiskinan Lampung Utara 2025?" },
        { "Sec-Fetch-Site": "cross-site" }
      );
      const res2 = await handleAiRequest(crossSiteReq, {});
      expect(res2.status).toBe(403);

      // Wildcard "*" in AI_ALLOWED_ORIGINS must be ignored; explicit origin works
      const previewOriginReq = makePostRequest(
        { message: "Berapa kemiskinan Lampung Utara 2025?" },
        { Origin: "https://preview.lampung-insight.pages.dev" }
      );
      const rejectedWithWildcard = await handleAiRequest(previewOriginReq, {
        AI_ALLOWED_ORIGINS: "*",
      });
      expect(rejectedWithWildcard.status).toBe(403);

      const allowedExplicit = await handleAiRequest(previewOriginReq, {
        AI_ALLOWED_ORIGINS: "https://preview.lampung-insight.pages.dev",
      });
      expect(allowedExplicit.status).toBe(200);
    });
  });

  describe("2. Input validation, closed enums, and oversized request guards", () => {
    it("rejects unsupported Content-Type, malformed JSON, empty message, oversized message, and oversized body", async () => {
      const wrongType = new Request(TEST_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain",
          Origin: "https://lampung-insight.pages.dev",
        },
        body: "hello",
      });
      expect((await handleAiRequest(wrongType, {})).status).toBe(415);

      expect(
        (await handleAiRequest(makePostRequest("{invalid-json"), {})).status
      ).toBe(400);

      expect(
        (await handleAiRequest(makePostRequest({ message: "   " }), {})).status
      ).toBe(400);

      const longMsg = await handleAiRequest(
        makePostRequest({ message: "a".repeat(MAX_MESSAGE_CHARS + 1) }),
        {}
      );
      expect(longMsg.status).toBe(400);
      expect(
        ((await longMsg.json()) as { error: { code: string } }).error.code
      ).toBe("MESSAGE_TOO_LONG");

      const oversized = await handleAiRequest(
        makePostRequest({
          message: "ok",
          padding: "x".repeat(MAX_REQUEST_BYTES + 200),
        }),
        {}
      );
      expect(oversized.status).toBe(413);
      expect(
        ((await oversized.json()) as { error: { code: string } }).error.code
      ).toBe("PAYLOAD_TOO_LARGE");
    });

    it("rejects untrusted pageContext indicators, region codes, years, and excessive history turns", async () => {
      const badIndicator = await handleAiRequest(
        makePostRequest({
          message: "Peringkat 2025",
          pageContext: { defaultIndicator: "ipm" },
        }),
        {}
      );
      expect(badIndicator.status).toBe(400);

      const badRegion = await handleAiRequest(
        makePostRequest({
          message: "Tren kemiskinan",
          pageContext: { activeRegions: ["9999"] },
        }),
        {}
      );
      expect(badRegion.status).toBe(400);

      const badYear = await handleAiRequest(
        makePostRequest({
          message: "Peringkat kemiskinan",
          pageContext: { activeYear: 2026 },
        }),
        {}
      );
      expect(badYear.status).toBe(400);

      const tooMuchHistory = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Metro 2025?",
          history: [
            { role: "user", content: "1" },
            { role: "assistant", content: "2" },
            { role: "user", content: "3" },
            { role: "assistant", content: "4" },
            { role: "user", content: "5" },
          ],
        }),
        {}
      );
      expect(tooMuchHistory.status).toBe(400);
    });
  });

  describe("3. Zero-LLM scope refusal & deterministic fallback without API keys", () => {
    it("refuses out-of-scope and ambiguous queries with 0 upstream LLM calls", async () => {
      const fetchSpy = vi.fn<FetchLike>();
      const env: AiFunctionEnv = {
        GEMINI_API_KEY: FAKE_GEMINI_KEY,
        GROQ_API_KEY: FAKE_GROQ_KEY,
      };

      const oosRes = await handleAiRequest(
        makePostRequest({ message: "Berapa IPM dan PDRB Lampung 2025?" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(oosRes.status).toBe(200);
      const oosBody = (await oosRes.json()) as AiVerifiedResponse;
      expect(oosBody.status).toBe("out_of_scope");
      expect(oosBody.mode).toBe("scope_refusal");
      expect(fetchSpy).not.toHaveBeenCalled();

      const clarRes = await handleAiRequest(
        makePostRequest({ message: "Data Metro tahun 2025" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(clarRes.status).toBe(200);
      const clarBody = (await clarRes.json()) as AiVerifiedResponse;
      expect(clarBody.status).toBe("clarification_required");
      expect(fetchSpy).not.toHaveBeenCalled();

      const greetRes = await handleAiRequest(
        makePostRequest({ message: "Halo" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(greetRes.status).toBe(200);
      const greetBody = (await greetRes.json()) as AiVerifiedResponse;
      expect(greetBody.status).toBe("ok");
      expect(greetBody.mode).toBe("deterministic_primary");
      expect(greetBody.summary).toContain("Halo!");
      expect(fetchSpy).not.toHaveBeenCalled();

      const nonDomainRes = await handleAiRequest(
        makePostRequest({ message: "Siapa presiden Indonesia sekarang?" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(nonDomainRes.status).toBe(200);
      const nonDomainBody = (await nonDomainRes.json()) as AiVerifiedResponse;
      expect(nonDomainBody.status).toBe("out_of_scope");
      expect(nonDomainBody.mode).toBe("scope_refusal");
      expect(nonDomainBody.summary).toContain("SigerScope");
      expect(fetchSpy).not.toHaveBeenCalled();

      const morningRes = await handleAiRequest(
        makePostRequest({ message: "Selamat pagi" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(morningRes.status).toBe(200);
      const morningBody = (await morningRes.json()) as AiVerifiedResponse;
      expect(morningBody.status).toBe("ok");
      expect(morningBody.summary).toContain("Selamat pagi!");

      const unempRes = await handleAiRequest(
        makePostRequest({ message: "Berikan data pengangguran Lampung tahun 2025." }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(unempRes.status).toBe(200);
      const unempBody = (await unempRes.json()) as AiVerifiedResponse;
      expect(unempBody.status).toBe("out_of_scope");

      const apbdRes = await handleAiRequest(
        makePostRequest({ message: "Berapa anggaran APBD pendidikan untuk Mesuji tahun 2025?" }),
        env,
        { fetchImpl: fetchSpy }
      );
      expect(apbdRes.status).toBe(200);
      const apbdBody = (await apbdRes.json()) as AiVerifiedResponse;
      expect(apbdBody.status).toBe("out_of_scope");
      expect(fetchSpy).not.toHaveBeenCalled();

      const greetedLookupRes = await handleAiRequest(
        makePostRequest({ message: "Halo, berapa kemiskinan Bandar Lampung tahun 2025?" }),
        {},
        { fetchImpl: fetchSpy }
      );
      expect(greetedLookupRes.status).toBe(200);
      const greetedLookupBody = (await greetedLookupRes.json()) as AiVerifiedResponse;
      expect(greetedLookupBody.status).toBe("ok");
      expect(greetedLookupBody.summary).toContain("6,95%");
      expect(greetedLookupBody.evidence.length).toBeGreaterThan(0);

      const rlsProvinceRes = await handleAiRequest(
        makePostRequest({ message: "Berapa RLS Lampung tahun 2025?" }),
        {},
        { fetchImpl: fetchSpy }
      );
      expect(rlsProvinceRes.status).toBe(200);
      const rlsProvinceBody = (await rlsProvinceRes.json()) as AiVerifiedResponse;
      expect(rlsProvinceBody.status).toBe("ok");
      expect(rlsProvinceBody.evidence.length).toBeGreaterThan(0);
    });

    it("falls back cleanly to Phase 2A deterministic narrator when no API keys are configured", async () => {
      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa persentase kemiskinan Lampung Utara tahun 2025?",
        }),
        {}
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.status).toBe("ok");
      expect(body.mode).toBe("deterministic_fallback");
      expect(body.summary).toContain("15,78%");
      expect(body.evidence[0]?.evidenceId).toBe("exact:kemiskinan:1806:2025");
    });
  });

  describe("4. Gemini Primary success, Groq Fallback, and multi-tier verification", () => {
    it("uses Gemini Primary REST API with header auth, responseSchema, and Phase 2A verification", async () => {
      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url, init) => {
        const urlStr = String(url);
        expect(urlStr).toBe(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(DEFAULT_GEMINI_MODEL)}:generateContent`
        );
        expect(urlStr).not.toContain(FAKE_GEMINI_KEY);
        const headers = init?.headers as Record<string, string>;
        expect(headers["x-goog-api-key"]).toBe(FAKE_GEMINI_KEY);

        const sent = JSON.parse(String(init?.body)) as {
          generationConfig: {
            maxOutputTokens: number;
            responseMimeType: string;
            responseSchema: unknown;
            thinkingConfig?: { thinkingBudget: number };
          };
        };
        expect(sent.generationConfig.maxOutputTokens).toBe(MAX_OUTPUT_TOKENS);
        expect(sent.generationConfig.responseMimeType).toBe("application/json");
        expect(sent.generationConfig.responseSchema).toBeDefined();
        expect(sent.generationConfig.thinkingConfig).toBeUndefined();

        return makeGeminiSuccessResponse(buildValidLampungUtaraCandidate());
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy }
      );

      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("gemini");
      expect(res.headers.get("X-Lampung-AI-Mode")).toBe("llm_grounded");
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.mode).toBe("llm_grounded");
      expect(body.summary).toContain("15,78%");
    });

    it("fails over from Gemini failure (503 / timeout) to Groq openai/gpt-oss-20b with strict json_schema", async () => {
      const calls: string[] = [];
      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url, init) => {
        const urlStr = String(url);
        calls.push(urlStr);
        if (urlStr.includes("generativelanguage.googleapis.com")) {
          return new Response("Service Unavailable", { status: 503 });
        }
        expect(urlStr).toBe("https://api.groq.com/openai/v1/chat/completions");
        const sent = JSON.parse(String(init?.body)) as {
          model: string;
          response_format: { type: string; json_schema?: { strict: boolean } };
        };
        expect(sent.model).toBe(DEFAULT_GROQ_MODEL);
        expect(sent.response_format.type).toBe("json_schema");
        expect(sent.response_format.json_schema?.strict).toBe(true);
        return makeGroqSuccessResponse(buildValidLampungUtaraCandidate());
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy }
      );

      expect(calls).toHaveLength(2);
      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("groq");
      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.mode).toBe("llm_grounded");
    });

    it("handles Gemini timeout via AbortController and falls back cleanly", async () => {
      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url, init) => {
        const urlStr = String(url);
        if (urlStr.includes("generativelanguage.googleapis.com")) {
          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              const err = new Error("Aborted");
              err.name = "AbortError";
              reject(err);
            });
          });
        }
        return makeGroqSuccessResponse(buildValidLampungUtaraCandidate());
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy, geminiTimeoutMs: 25, groqTimeoutMs: 500 }
      );

      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("groq");
    });
  });

  describe("5. Numeric hallucination & missing evidence rejection", () => {
    it("rejects fabricated Gemini numbers, tries Groq fallback, and falls back to deterministic narrator when both fail verification", async () => {
      const hallucinatedGemini: CandidateNarrative = {
        ...buildValidLampungUtaraCandidate(
          "Kemiskinan Lampung Utara tahun 2025 adalah 19,99%."
        ),
        claims: [
          {
            ...buildValidLampungUtaraCandidate().claims[0]!,
            numericValue: 19.99,
          },
        ],
      };

      const missingEvidenceGroq: CandidateNarrative = {
        ...buildValidLampungUtaraCandidate(),
        claims: [
          {
            ...buildValidLampungUtaraCandidate().claims[0]!,
            evidenceRef: "exact:kemiskinan:1806:2024",
          },
        ],
      };

      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url) => {
        if (String(url).includes("generativelanguage.googleapis.com")) {
          return makeGeminiSuccessResponse(hallucinatedGemini);
        }
        return makeGroqSuccessResponse(missingEvidenceGroq);
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy }
      );

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.mode).toBe("deterministic_fallback");
      expect(body.summary).toContain("15,78%");
      expect(body.summary).not.toContain("19,99");
    });

    it("recovers via Groq when Gemini hallucinates but Groq returns verified claims", async () => {
      const badGemini: CandidateNarrative = {
        ...buildValidLampungUtaraCandidate(
          "Kemiskinan Lampung Utara 15,78% terbukti menyebabkan perlambatan ekonomi."
        ),
      };

      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url) => {
        if (String(url).includes("generativelanguage.googleapis.com")) {
          return makeGeminiSuccessResponse(badGemini);
        }
        return makeGroqSuccessResponse(buildValidLampungUtaraCandidate());
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy }
      );

      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("groq");
      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.mode).toBe("llm_grounded");
    });

    it("rejects subtle off-by-0.01 and thousands-grouped fake numbers from both Gemini and Groq and replaces with deterministic answer", async () => {
      const subtleFakeGemini: CandidateNarrative = {
        ...buildValidLampungUtaraCandidate(
          "Kemiskinan Lampung Utara tahun 2025 tercatat 15,79% berdasarkan BPS."
        ),
      };
      const fakeBudgetGroq: CandidateNarrative = {
        ...buildValidLampungUtaraCandidate(
          "Kemiskinan Lampung Utara tahun 2025 tercatat 15,78% dengan dana Rp 1.500 miliar."
        ),
      };

      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async (url) => {
        if (String(url).includes("generativelanguage.googleapis.com")) {
          return makeGeminiSuccessResponse(subtleFakeGemini);
        }
        return makeGroqSuccessResponse(fakeBudgetGroq);
      });

      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetchSpy }
      );

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(res.status).toBe(200);
      expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
      expect(res.headers.get("X-Lampung-AI-Mode")).toBe("deterministic_fallback");
      const body = (await res.json()) as AiVerifiedResponse;
      expect(body.mode).toBe("deterministic_fallback");
      expect(body.summary).toContain("15,78%");
      expect(body.summary).not.toContain("15,79");
      expect(body.summary).not.toContain("1.500");
    });
  });

  describe("6. Rate limiting (Cloudflare binding + local isolate dev safeguard)", () => {
    it("enforces Cloudflare per-PoP Rate Limiting binding when configured", async () => {
      const limitSpy = vi.fn().mockResolvedValue({ success: false });
      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara 2025?",
        }),
        {
          AI_RATE_LIMITER: { limit: limitSpy },
        }
      );

      expect(limitSpy).toHaveBeenCalledWith({ key: "ip:203.0.113.10" });
      expect(res.status).toBe(429);
      expect(res.headers.get("Retry-After")).toBe("60");
      expect(res.headers.get("X-Lampung-AI-RateLimit-Strategy")).toBe(
        "cloudflare_binding_per_pop"
      );
    });

    it("enforces local isolate dev safeguard threshold when binding is absent", async () => {
      const env: AiFunctionEnv = { AI_LOCAL_RATE_LIMIT_MAX: "2" };
      const now = 1_700_000_000_000;

      const r1 = await handleAiRequest(
        makePostRequest({ message: "Berapa kemiskinan Metro 2025?" }),
        env,
        { nowMs: () => now }
      );
      const r2 = await handleAiRequest(
        makePostRequest({ message: "Berapa kemiskinan Metro 2025?" }),
        env,
        { nowMs: () => now + 1000 }
      );
      const r3 = await handleAiRequest(
        makePostRequest({ message: "Berapa kemiskinan Metro 2025?" }),
        env,
        { nowMs: () => now + 2000 }
      );

      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);
      expect(r3.status).toBe(429);

      // Window resets after 60s
      const r4 = await handleAiRequest(
        makePostRequest({ message: "Berapa kemiskinan Metro 2025?" }),
        env,
        { nowMs: () => now + 61_000 }
      );
      expect(r4.status).toBe(200);
    });
  });

  describe("7. Secret leakage prevention", () => {
    it("scrubs API keys and Bearer tokens from responses and upstream error paths", async () => {
      const leakedSummary = `Kemiskinan Lampung Utara 2025 adalah 15,78% (debug key=${FAKE_GEMINI_KEY} bearer Bearer secretToken1234567890).`;
      const fetchSpy = vi.fn<FetchLike>().mockImplementation(async () => {
        return makeGeminiSuccessResponse(
          buildValidLampungUtaraCandidate(leakedSummary)
        );
      });

      const env: AiFunctionEnv = {
        GEMINI_API_KEY: FAKE_GEMINI_KEY,
        GROQ_API_KEY: FAKE_GROQ_KEY,
      };
      const res = await handleAiRequest(
        makePostRequest({
          message: "Berapa kemiskinan Lampung Utara tahun 2025?",
        }),
        env,
        { fetchImpl: fetchSpy }
      );

      const rawResponseText = await res.text();
      expect(rawResponseText).not.toContain(FAKE_GEMINI_KEY);
      expect(rawResponseText).not.toContain(FAKE_GROQ_KEY);
      expect(rawResponseText).not.toContain("secretToken1234567890");

      const scrubbed = sanitizeSecretsFromText(
        `error ${FAKE_GEMINI_KEY} ${FAKE_GROQ_KEY}`,
        env
      );
      expect(scrubbed).not.toContain(FAKE_GEMINI_KEY);
      expect(scrubbed).not.toContain(FAKE_GROQ_KEY);
    });

    it("logs safe structured diagnostics on Gemini HTTP 403/429 failures without leaking secrets or request payloads", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      try {
        const sensitiveMessage = "Berapa kemiskinan Lampung Utara tahun 2025?";
        const env: AiFunctionEnv = {
          GEMINI_API_KEY: FAKE_GEMINI_KEY,
        };

        // Case A: HTTP 403 Forbidden from Gemini (upstream body intentionally echoes secret)
        const fetch403 = vi.fn<FetchLike>().mockResolvedValue(
          new Response(
            JSON.stringify({
              error: {
                code: 403,
                message: `API key ${FAKE_GEMINI_KEY} rejected`,
              },
            }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          )
        );

        const res403 = await handleAiRequest(
          makePostRequest({ message: sensitiveMessage }),
          env,
          { fetchImpl: fetch403 }
        );
        expect(res403.status).toBe(200);
        expect(res403.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
        expect(res403.headers.get("X-Lampung-AI-Mode")).toBe(
          "deterministic_fallback"
        );

        expect(warnSpy).toHaveBeenCalledTimes(1);
        const log403Raw = String(warnSpy.mock.calls[0]?.[0] ?? "");
        const log403 = JSON.parse(log403Raw) as Record<string, unknown>;
        expect(log403).toEqual({
          event: "lampung_ai_provider_fallback",
          provider: "gemini",
          model: DEFAULT_GEMINI_MODEL,
          httpStatus: 403,
          errorCategory: "PROVIDER_HTTP_ERROR",
        });
        expect(log403Raw).not.toContain(FAKE_GEMINI_KEY);
        expect(log403Raw).not.toContain("x-goog-api-key");
        expect(log403Raw).not.toContain("Authorization");
        expect(log403Raw).not.toContain("Lampung Utara");

        warnSpy.mockClear();

        // Case B: HTTP 429 Rate Limited from Gemini
        const fetch429 = vi.fn<FetchLike>().mockResolvedValue(
          new Response("Rate limit exceeded", { status: 429 })
        );
        const res429 = await handleAiRequest(
          makePostRequest({ message: sensitiveMessage }),
          env,
          { fetchImpl: fetch429 }
        );
        expect(res429.status).toBe(200);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        const log429 = JSON.parse(
          String(warnSpy.mock.calls[0]?.[0] ?? "")
        ) as Record<string, unknown>;
        expect(log429).toEqual({
          event: "lampung_ai_provider_fallback",
          provider: "gemini",
          model: DEFAULT_GEMINI_MODEL,
          httpStatus: 429,
          errorCategory: "PROVIDER_RATE_LIMITED",
        });
      } finally {
        warnSpy.mockRestore();
      }
    });

    it("logs VERIFICATION_REJECTED with issue codes only when numeric verifier rejects Gemini output", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      try {
        const hallucinated = buildValidLampungUtaraCandidate(
          "Persentase Penduduk Miskin Kabupaten Lampung Utara tahun 2025 adalah 99,99% berdasarkan estimasi."
        );
        const fetch200 = vi
          .fn<FetchLike>()
          .mockResolvedValue(makeGeminiSuccessResponse(hallucinated));

        const res = await handleAiRequest(
          makePostRequest({
            message: "Berapa kemiskinan Lampung Utara tahun 2025?",
          }),
          { GEMINI_API_KEY: FAKE_GEMINI_KEY },
          { fetchImpl: fetch200 }
        );

        expect(res.status).toBe(200);
        expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
        expect(res.headers.get("X-Lampung-AI-Mode")).toBe(
          "deterministic_fallback"
        );

        expect(warnSpy).toHaveBeenCalledTimes(1);
        const logRaw = String(warnSpy.mock.calls[0]?.[0] ?? "");
        const parsed = JSON.parse(logRaw) as {
          event: string;
          provider: string;
          model: string;
          httpStatus: number;
          errorCategory: string;
          verificationIssueCodes?: string[];
        };
        expect(parsed.event).toBe("lampung_ai_provider_fallback");
        expect(parsed.provider).toBe("gemini");
        expect(parsed.model).toBe(DEFAULT_GEMINI_MODEL);
        expect(parsed.httpStatus).toBe(200);
        expect(parsed.errorCategory).toBe("VERIFICATION_REJECTED");
        expect(parsed.verificationIssueCodes).toContain(
          "UNGROUNDED_PROSE_NUMBER"
        );
        expect(logRaw).not.toContain(FAKE_GEMINI_KEY);
        expect(logRaw).not.toContain("99,99");
        expect(logRaw).not.toContain("Lampung Utara");
      } finally {
        warnSpy.mockRestore();
      }
    });

    it("logs safe finishReason and token usage on PROVIDER_INVALID_JSON (truncated MAX_TOKENS) without raw response leakage", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      try {
        const truncatedJson = `{"summary":"Lampung Utara ${FAKE_GEMINI_KEY} 15,78%`;
        const fetchTruncated = vi.fn<FetchLike>().mockResolvedValue(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  finishReason: "MAX_TOKENS",
                  content: { parts: [{ text: truncatedJson }] },
                },
              ],
              usageMetadata: {
                promptTokenCount: 412,
                candidatesTokenCount: 2048,
                thoughtsTokenCount: 0,
                totalTokenCount: 2460,
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );

        const res = await handleAiRequest(
          makePostRequest({
            message: "Berapa kemiskinan Lampung Utara tahun 2025?",
          }),
          { GEMINI_API_KEY: FAKE_GEMINI_KEY },
          { fetchImpl: fetchTruncated }
        );

        expect(res.status).toBe(200);
        expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");
        expect(res.headers.get("X-Lampung-AI-Mode")).toBe(
          "deterministic_fallback"
        );

        expect(warnSpy).toHaveBeenCalledTimes(1);
        const logRaw = String(warnSpy.mock.calls[0]?.[0] ?? "");
        const parsed = JSON.parse(logRaw) as Record<string, unknown>;
        expect(parsed).toEqual({
          event: "lampung_ai_provider_fallback",
          provider: "gemini",
          model: DEFAULT_GEMINI_MODEL,
          httpStatus: null,
          errorCategory: "PROVIDER_INVALID_JSON",
          finishReason: "MAX_TOKENS",
          outputTokenCount: 2048,
          thoughtTokenCount: 0,
        });
        expect(logRaw).not.toContain(FAKE_GEMINI_KEY);
        expect(logRaw).not.toContain("Lampung Utara");
        expect(logRaw).not.toContain("15,78");
      } finally {
        warnSpy.mockRestore();
      }
    });
  });

  describe("8. Langkah 2 — Guaranteed deterministic fallback without raw errors or stack traces", () => {
    it("handles missing API keys, 429 quota errors on both providers, >10s timeouts, and out-of-scope queries gracefully", async () => {
      const prompt = "Berapa kemiskinan Lampung Utara tahun 2025?";

      // 1) Tanpa GEMINI_API_KEY & GROQ_API_KEY
      const noKeyRes = await handleAiRequest(makePostRequest({ message: prompt }), {});
      expect(noKeyRes.status).toBe(200);
      const noKeyBody = (await noKeyRes.json()) as AiVerifiedResponse;
      expect(noKeyBody.mode).toBe("deterministic_fallback");
      expect(noKeyBody.summary).toContain("15,78%");
      expect(JSON.stringify(noKeyBody)).not.toMatch(
        /TypeError:|ReferenceError:|SyntaxError:|Error:\s|\bat\s+\S+\s+\([^)]*:\d+:\d+\)/
      );

      // 2) Error 429 (habis kuota) pada Gemini maupun Groq
      const fetch429Both = vi.fn<FetchLike>().mockResolvedValue(
        new Response("Quota exhausted 429", { status: 429 })
      );
      const res429 = await handleAiRequest(
        makePostRequest({ message: prompt }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: fetch429Both }
      );
      expect(res429.status).toBe(200);
      const body429 = (await res429.json()) as AiVerifiedResponse;
      expect(body429.mode).toBe("deterministic_fallback");
      expect(body429.summary).toContain("15,78%");
      expect(JSON.stringify(body429)).not.toContain("Quota exhausted");

      // 3) Timeout pada kedua provider -> fallback ke deterministic-narrator
      const timeoutFetch = vi.fn<FetchLike>().mockImplementation((_u, init) =>
        new Promise<Response>((_res, rej) => {
          init?.signal?.addEventListener("abort", () => {
            const err = new Error("Aborted");
            err.name = "AbortError";
            rej(err);
          });
        })
      );
      const resTimeout = await handleAiRequest(
        makePostRequest({ message: prompt }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: timeoutFetch, geminiTimeoutMs: 15, groqTimeoutMs: 15 }
      );
      expect(resTimeout.status).toBe(200);
      const bodyTimeout = (await resTimeout.json()) as AiVerifiedResponse;
      expect(bodyTimeout.mode).toBe("deterministic_fallback");
      expect(bodyTimeout.summary).toContain("15,78%");

      // 4) Pertanyaan di luar cakupan (tanpa panggilan LLM)
      const spyOos = vi.fn<FetchLike>();
      const oosRes = await handleAiRequest(
        makePostRequest({ message: "Berapa APBD dan tingkat inflasi nasional?" }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
        { fetchImpl: spyOos }
      );
      expect(oosRes.status).toBe(200);
      expect(spyOos).not.toHaveBeenCalled();
      const oosBody = (await oosRes.json()) as AiVerifiedResponse;
      expect(oosBody.status).toBe("out_of_scope");
      expect(oosBody.mode).toBe("scope_refusal");
    });
  });

  describe("9. Production Bug Regression — Natural Indonesian Suffixes, Clarifications & Dual-Mode Parity", () => {
    it("passes all 8 benchmark queries in BOTH LLM-grounded mode and deterministic fallback mode", async () => {
      const llmSpecs = [
        {
          q: "Wilayah mana yang kemiskinannya tertinggi tahun 2025?",
          indicatorId: "kemiskinan" as const,
          regionCode: "1806" as const,
          regionName: "Lampung Utara",
          period: "2025",
          numericValue: 15.78,
          unit: "%",
          evidenceRef: "rank_obs:kemiskinan:1806:2025",
          summary: "Pada tahun 2025 menurut BPS Provinsi Lampung, Kabupaten Lampung Utara mencatat kemiskinan tertinggi sebesar 15,78%.",
          expectText: "15,78%",
          expectRegion: "Lampung Utara",
        },
        {
          q: "Daerah paling miskin 2025?",
          indicatorId: "kemiskinan" as const,
          regionCode: "1806" as const,
          regionName: "Lampung Utara",
          period: "2025",
          numericValue: 15.78,
          unit: "%",
          evidenceRef: "rank_obs:kemiskinan:1806:2025",
          summary: "Berdasarkan data BPS Provinsi Lampung tahun 2025, daerah dengan persentase penduduk miskin tertinggi adalah Lampung Utara sebesar 15,78%.",
          expectText: "15,78%",
          expectRegion: "Lampung Utara",
        },
        {
          q: "Kemiskinan terendah 2025",
          indicatorId: "kemiskinan" as const,
          regionCode: "1811" as const,
          regionName: "Mesuji",
          period: "2025",
          numericValue: 5.92,
          unit: "%",
          evidenceRef: "rank_obs:kemiskinan:1811:2025",
          summary: "Berdasarkan data BPS Provinsi Lampung tahun 2025, Kabupaten Mesuji mencatat persentase penduduk miskin terendah sebesar 5,92%.",
          expectText: "5,92%",
          expectRegion: "Mesuji",
        },
        {
          q: "Lama sekolah tertingginya di mana?",
          indicatorId: "rls" as const,
          regionCode: "1872" as const,
          regionName: "Metro",
          period: "2025",
          numericValue: 11.19,
          unit: "Tahun",
          evidenceRef: "rank_obs:rls:1872:2025",
          summary: "Menurut BPS Provinsi Lampung tahun 2025, Kota Metro memiliki Rata-rata Lama Sekolah tertinggi sebesar 11,19 tahun.",
          expectText: "11,19",
          expectRegion: "Metro",
        },
        {
          q: "Harapan hidup paling rendah 2025",
          indicatorId: "uhh" as const,
          regionCode: "1811" as const,
          regionName: "Mesuji",
          period: "2025",
          numericValue: 74.16,
          unit: "Tahun",
          evidenceRef: "rank_obs:uhh:1811:2025",
          summary: "Menurut data LF SP2020 BPS Provinsi Lampung tahun 2025, Kabupaten Mesuji memiliki Umur Harapan Hidup terendah sebesar 74,16 tahun.",
          expectText: "74,16",
          expectRegion: "Mesuji",
        },
        {
          q: "Bagaimana gap UHH 2021 ke 2025?",
          indicatorId: "uhh" as const,
          regionCode: "ALL_15" as const,
          regionName: "Seluruh 15 Kabupaten/Kota Lampung",
          period: "2025",
          numericValue: 1.7,
          unit: "Tahun",
          evidenceRef: "rank_gap:uhh:2025",
          summary: "Data BPS Provinsi Lampung menunjukkan gap UHH melebar dari 1,33 tahun pada 2021 menjadi 1,70 tahun pada 2025.",
          expectText: "1,70",
          expectRegion: "1,33",
        },
      ];

      for (const spec of llmSpecs) {
        // Mode A: Deterministic Fallback (no API key)
        const detRes = await handleAiRequest(makePostRequest({ message: spec.q }), {});
        expect(detRes.status).toBe(200);
        const detBody = (await detRes.json()) as AiVerifiedResponse;
        expect(detBody.status, `Fallback ${spec.q}`).toBe("ok");
        expect(detBody.mode).toBe("deterministic_fallback");
        expect(detBody.summary).toContain(spec.expectText);
        expect(detBody.summary).toContain(spec.expectRegion);

        // Mode B: Mocked Gemini LLM Grounded
        const fetchMock = vi.fn<FetchLike>().mockResolvedValue(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  finishReason: "STOP",
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          summary: spec.summary,
                          keyFindings: [
                            {
                              title: "Temuan BPS Terverifikasi",
                              detail: spec.summary,
                              classification: "descriptive_fact",
                            },
                            {
                              title: "Pertanyaan lanjutan",
                              detail: "Apakah Anda ingin membandingkan wilayah lain?",
                              classification: "scope_boundary",
                            },
                          ],
                          claims: [
                            {
                              claimId: "c1",
                              indicatorId: spec.indicatorId,
                              regionCode: spec.regionCode,
                              regionName: spec.regionName,
                              period: spec.period,
                              numericValue: spec.numericValue,
                              unit: spec.unit,
                              calculationMethod: "Observasi langsung BPS",
                              evidenceRef: spec.evidenceRef,
                              statement: spec.summary,
                            },
                            ...(spec.q.includes("gap UHH")
                              ? [
                                  {
                                    claimId: "c2",
                                    indicatorId: "uhh",
                                    regionCode: "ALL_15",
                                    regionName: "Seluruh 15 Kabupaten/Kota Lampung",
                                    period: "2021",
                                    numericValue: 1.33,
                                    unit: "Tahun",
                                    calculationMethod: "Rentang maksimum - minimum",
                                    evidenceRef: "rank_gap:uhh:2021",
                                    statement: "Gap UHH tahun 2021 adalah 1,33 Tahun.",
                                  },
                                ]
                              : []),
                          ],
                          followUpSuggestions: [
                            "Tampilkan peringkat tahun 2025.",
                          ],
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );

        const llmRes = await handleAiRequest(
          makePostRequest({ message: spec.q }),
          { GEMINI_API_KEY: FAKE_GEMINI_KEY },
          { fetchImpl: fetchMock }
        );
        expect(llmRes.status).toBe(200);
        const llmBody = (await llmRes.json()) as AiVerifiedResponse;
        expect(llmBody.status, `LLM ${spec.q}`).toBe("ok");
        expect(llmBody.mode, `LLM mode ${spec.q}`).toBe("llm_grounded");
        expect(llmBody.summary).toContain(spec.expectText);
        expect(llmBody.summary).toContain(spec.expectRegion);
        // Smuggled follow-up inside scope_boundary must never survive into keyFindings
        expect(
          llmBody.keyFindings.some((f) => f.title === "Pertanyaan lanjutan")
        ).toBe(false);
      }

      // Case 7 & 8 (Zero-LLM boundary)
      const spyZero = vi.fn<FetchLike>();
      const worldCupRes = await handleAiRequest(
        makePostRequest({ message: "Siapa juara Piala Dunia?" }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY },
        { fetchImpl: spyZero }
      );
      const worldCupBody = (await worldCupRes.json()) as AiVerifiedResponse;
      expect(worldCupBody.status).toBe("out_of_scope");
      expect(spyZero).not.toHaveBeenCalled();

      const missingIndRes = await handleAiRequest(
        makePostRequest({ message: "Wilayah mana yang paling tinggi?" }),
        { GEMINI_API_KEY: FAKE_GEMINI_KEY },
        { fetchImpl: spyZero }
      );
      const missingIndBody = (await missingIndRes.json()) as AiVerifiedResponse;
      expect(missingIndBody.status).toBe("clarification_required");
      expect(missingIndBody.keyFindings).toHaveLength(0);
      expect(missingIndBody.followUpSuggestions).toEqual(["Kemiskinan", "RLS", "UHH"]);
      expect(spyZero).not.toHaveBeenCalled();
    });

    it("passes detected intentRouterResult to LLM and rejects spurious LLM clarification with deterministic answer", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const capturedBodies: string[] = [];
      try {
        const spuriousClarificationFetch = vi
          .fn<FetchLike>()
          .mockImplementation(async (url, init) => {
            const urlStr = String(url);
            capturedBodies.push(String(init?.body ?? ""));
            const spuriousNarrative = {
              summary:
                "Perlu Klarifikasi: Mohon tentukan indikator yang ingin diperingkatkan (Kemiskinan, RLS, atau UHH).",
              keyFindings: [
                {
                  title: "Klarifikasi Diperlukan",
                  detail: "Silakan pilih indikator terlebih dahulu.",
                  classification: "scope_boundary",
                },
              ],
              claims: [
                {
                  claimId: "c1",
                  indicatorId: "kemiskinan",
                  regionCode: "1806",
                  regionName: "Lampung Utara",
                  period: "2025",
                  numericValue: 15.78,
                  unit: "%",
                  calculationMethod: "Observasi langsung BPS",
                  evidenceRef: "rank_obs:kemiskinan:1806:2025",
                  statement: "Lampung Utara 2025 sebesar 15,78%.",
                },
              ],
              followUpSuggestions: ["Kemiskinan", "RLS", "UHH"],
            };

            if (urlStr.includes("generativelanguage.googleapis.com")) {
              return new Response(
                JSON.stringify({
                  candidates: [
                    {
                      finishReason: "STOP",
                      content: { parts: [{ text: JSON.stringify(spuriousNarrative) }] },
                    },
                  ],
                }),
                { status: 200, headers: { "Content-Type": "application/json" } }
              );
            }

            return new Response(
              JSON.stringify({
                choices: [
                  {
                    message: { content: JSON.stringify(spuriousNarrative) },
                  },
                ],
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          });

        const res = await handleAiRequest(
          makePostRequest({
            message: "Wilayah mana yang kemiskinannya tertinggi tahun 2025?",
          }),
          { GEMINI_API_KEY: FAKE_GEMINI_KEY, GROQ_API_KEY: FAKE_GROQ_KEY },
          { fetchImpl: spuriousClarificationFetch }
        );

        expect(res.status).toBe(200);
        expect(res.headers.get("X-Lampung-AI-Mode")).toBe("deterministic_fallback");
        expect(res.headers.get("X-Lampung-AI-Provider")).toBe("deterministic");

        const body = (await res.json()) as AiVerifiedResponse;
        expect(body.status).toBe("ok");
        expect(body.mode).toBe("deterministic_fallback");
        expect(body.capability).toBe("insight_generator");
        expect(body.summary).toContain("Lampung Utara");
        expect(body.summary).toContain("15,78%");
        expect(body.summary).not.toMatch(/perlu klarifikasi|mohon tentukan indikator/i);

        // Verify both Gemini and Groq prompts explicitly included detected intent/indicator/year + hard prohibition
        expect(capturedBodies.length).toBe(2);
        for (const rawReqBody of capturedBodies) {
          expect(rawReqBody).toContain("intentRouterResult");
          expect(rawReqBody).toContain("kemiskinan");
          expect(rawReqBody).toContain("2025");
          expect(rawReqBody).toContain("DILARANG KERAS meminta klarifikasi");
        }

        // Verify diagnostic reason was logged without leaking secrets
        const diagnostics = warnSpy.mock.calls.map((c) => JSON.parse(String(c[0])));
        expect(
          diagnostics.some(
            (d) =>
              d.errorCategory === "VERIFICATION_REJECTED" &&
              Array.isArray(d.verificationIssueCodes) &&
              d.verificationIssueCodes.includes("LLM_UNEXPECTED_CLARIFICATION")
          )
        ).toBe(true);
      } finally {
        warnSpy.mockRestore();
      }
    });
  });
});
