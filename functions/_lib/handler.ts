/**
 * Core HTTP request orchestrator for Lampung Insight AI (/api/ai — Phase 2B).
 *
 * Execution pipeline (Compute-Before-Narrate):
 * 1. HTTP method guard (POST only).
 * 2. Strict same-origin guard (no wildcard CORS).
 * 3. Rate limit check (Cloudflare per-PoP binding when configured; local dev safeguard otherwise).
 * 4. Input & closed-enum validation (max 8 KB body, max 600 chars message, max 4 history turns).
 * 5. Phase 2A `routeUserQuery` -> immediate refusal/clarification with 0 LLM calls.
 * 6. Phase 2A `executeRoutedAnalysis` -> deterministic `AiAnalysisBundle` from 225 BPS records.
 * 7. Tier 1: Gemini Primary -> Phase 2A `verifyNarrativeOrFallback`.
 * 8. Tier 2: Groq Fallback (only if Gemini failed or failed verification) -> Phase 2A `verifyNarrativeOrFallback`.
 * 9. Tier 3: Deterministic Narrator fallback (guaranteed verified Indonesian response).
 */

import { routeUserQuery } from "../../web/lib/ai/intent-router";
import { executeRoutedAnalysis } from "../../web/lib/ai/statistical-engine";
import {
  narrateAnalysisBundle,
  narrateRouteBoundary,
} from "../../web/lib/ai/deterministic-narrator";
import { verifyNarrativeOrFallback } from "../../web/lib/ai/numeric-verifier";
import type { ClaimVerificationIssue } from "../../web/lib/ai/types";
import {
  callGeminiNarrator,
  callGroqNarrator,
  type FetchLike,
  type ProviderCallResult,
} from "./providers";
import {
  checkRateLimit,
  errorResponse,
  jsonResponse,
  parseAndValidateRequestBody,
  validateSameOrigin,
  type AiFunctionEnv,
} from "./security";

export interface AiHandlerDependencies {
  readonly fetchImpl?: FetchLike;
  readonly geminiTimeoutMs?: number;
  readonly groqTimeoutMs?: number;
  readonly nowMs?: () => number;
}

type ProviderDiagnosticCategory =
  | Extract<ProviderCallResult, { readonly ok: false }>["errorCode"]
  | "VERIFICATION_REJECTED";

/**
 * Emits a strictly allowlisted diagnostic log entry when a provider fails or
 * its narrative is rejected by the numeric verifier. Never logs API keys,
 * auth headers, request bodies, user prompts, or raw model responses.
 */
function logProviderDiagnostic(entry: {
  readonly provider: "gemini" | "groq";
  readonly model: string;
  readonly httpStatus: number | null;
  readonly errorCategory: ProviderDiagnosticCategory;
  readonly finishReason?: string;
  readonly outputTokenCount?: number;
  readonly thoughtTokenCount?: number;
  readonly verificationIssueCodes?: readonly ClaimVerificationIssue["code"][];
}): void {
  const payload = {
    event: "lampung_ai_provider_fallback",
    provider: entry.provider,
    model: entry.model,
    httpStatus: entry.httpStatus,
    errorCategory: entry.errorCategory,
    ...(entry.finishReason !== undefined
      ? { finishReason: entry.finishReason }
      : {}),
    ...(entry.outputTokenCount !== undefined
      ? { outputTokenCount: entry.outputTokenCount }
      : {}),
    ...(entry.thoughtTokenCount !== undefined
      ? { thoughtTokenCount: entry.thoughtTokenCount }
      : {}),
    ...(entry.verificationIssueCodes && entry.verificationIssueCodes.length > 0
      ? { verificationIssueCodes: [...new Set(entry.verificationIssueCodes)] }
      : {}),
  };
  console.warn(JSON.stringify(payload));
}

export async function handleAiRequest(
  request: Request,
  env: AiFunctionEnv,
  deps: AiHandlerDependencies = {}
): Promise<Response> {
  try {
    // 1. Strict HTTP method guard
    if (request.method !== "POST") {
      return errorResponse(
        405,
        "METHOD_NOT_ALLOWED",
        "Endpoint /api/ai hanya menerima permintaan HTTP POST.",
        env,
        { Allow: "POST" }
      );
    }

    // 2. Same-origin & cross-site guard
    const originCheck = validateSameOrigin(request, env);
    if (!originCheck.ok) {
      return errorResponse(403, "FORBIDDEN_ORIGIN", originCheck.message, env);
    }

    // 3. Rate limiting
    const rateCheck = await checkRateLimit(
      request,
      env,
      deps.nowMs ? deps.nowMs() : Date.now()
    );
    if (!rateCheck.allowed) {
      return errorResponse(
        429,
        "RATE_LIMITED",
        "Terlalu banyak permintaan ke SigerScope AI. Mohon tunggu sebentar sebelum mencoba lagi.",
        env,
        {
          "Retry-After": String(rateCheck.retryAfterSeconds),
          "X-Lampung-AI-RateLimit-Strategy": rateCheck.strategy,
        }
      );
    }

    // 4. Payload & closed-enum validation
    const validated = await parseAndValidateRequestBody(request);
    if (!validated.ok) {
      return errorResponse(validated.status, validated.code, validated.message, env);
    }
    const { message, history, pageContext } = validated.payload;

    // 5. Phase 2A Deterministic Intent Router & Fail-Closed Scope Guard (0 LLM calls on refusal/clarification)
    const route = routeUserQuery(message, pageContext);
    if (route.status !== "routed") {
      const boundaryResponse = narrateRouteBoundary(route);
      return jsonResponse(boundaryResponse, 200, env, {
        "X-Lampung-AI-Mode": boundaryResponse.mode,
        "X-Lampung-AI-Provider": "deterministic",
      });
    }

    // 6. Phase 2A Deterministic Statistical Engine (Authoritative Source of Truth)
    const bundle = executeRoutedAnalysis(route);
    if (bundle.result.status !== "ok") {
      const deterministicResponse = narrateAnalysisBundle(
        bundle,
        "deterministic_primary"
      );
      return jsonResponse(deterministicResponse, 200, env, {
        "X-Lampung-AI-Mode": deterministicResponse.mode,
        "X-Lampung-AI-Provider": "deterministic",
      });
    }

    const geminiKey = env.GEMINI_API_KEY?.trim();
    const groqKey = env.GROQ_API_KEY?.trim();

    // 7. Tier 1 — Gemini Primary + Phase 2A Structured Numeric Verification
    if (geminiKey) {
      const geminiResult = await callGeminiNarrator({
        apiKey: geminiKey,
        env,
        userMessage: message,
        bundle,
        history,
        route,
        fetchImpl: deps.fetchImpl,
        timeoutMs: deps.geminiTimeoutMs,
      });

      if (geminiResult.ok) {
        const verification = verifyNarrativeOrFallback(
          geminiResult.candidate,
          bundle
        );
        if (verification.verified) {
          return jsonResponse(verification.finalResponse, 200, env, {
            "X-Lampung-AI-Mode": verification.mode,
            "X-Lampung-AI-Provider": "gemini",
            "X-Lampung-AI-Verified": "true",
          });
        }
        logProviderDiagnostic({
          provider: geminiResult.provider,
          model: geminiResult.model,
          httpStatus: 200,
          errorCategory: "VERIFICATION_REJECTED",
          verificationIssueCodes: verification.issues.map((i) => i.code),
        });
      } else {
        logProviderDiagnostic({
          provider: geminiResult.provider,
          model: geminiResult.model,
          httpStatus: geminiResult.httpStatus ?? null,
          errorCategory: geminiResult.errorCode,
          finishReason: geminiResult.finishReason,
          outputTokenCount: geminiResult.outputTokenCount,
          thoughtTokenCount: geminiResult.thoughtTokenCount,
        });
      }
    }

    // 8. Tier 2 — Groq Fallback (only when Gemini unavailable/failed/rejected) + Phase 2A Verification
    if (groqKey) {
      const groqResult = await callGroqNarrator({
        apiKey: groqKey,
        env,
        userMessage: message,
        bundle,
        history,
        route,
        fetchImpl: deps.fetchImpl,
        timeoutMs: deps.groqTimeoutMs,
      });

      if (groqResult.ok) {
        const verification = verifyNarrativeOrFallback(
          groqResult.candidate,
          bundle
        );
        if (verification.verified) {
          return jsonResponse(verification.finalResponse, 200, env, {
            "X-Lampung-AI-Mode": verification.mode,
            "X-Lampung-AI-Provider": "groq",
            "X-Lampung-AI-Verified": "true",
          });
        }
        logProviderDiagnostic({
          provider: groqResult.provider,
          model: groqResult.model,
          httpStatus: 200,
          errorCategory: "VERIFICATION_REJECTED",
          verificationIssueCodes: verification.issues.map((i) => i.code),
        });
      } else {
        logProviderDiagnostic({
          provider: groqResult.provider,
          model: groqResult.model,
          httpStatus: groqResult.httpStatus ?? null,
          errorCategory: groqResult.errorCode,
        });
      }
    }

    // 9. Tier 3 — Guaranteed Deterministic Fallback (never invents numbers, never breaks UI)
    const fallbackResponse = narrateAnalysisBundle(
      bundle,
      "deterministic_fallback"
    );
    return jsonResponse(fallbackResponse, 200, env, {
      "X-Lampung-AI-Mode": fallbackResponse.mode,
      "X-Lampung-AI-Provider": "deterministic",
      "X-Lampung-AI-Verified": "fallback",
    });
  } catch {
    return errorResponse(
      500,
      "INTERNAL_ERROR",
      "Terjadi gangguan internal saat memproses permintaan AI. Silakan coba kembali.",
      env
    );
  }
}
