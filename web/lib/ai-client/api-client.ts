/**
 * Same-origin HTTP client for `POST /api/ai` (Phase 2C).
 *
 * Strictly enforces the Phase 2B request/response contracts:
 * - Zero direct calls to Gemini or Groq from the browser.
 * - Zero invented API fields (sends only `message`, `history`, `pageContext`).
 * - Never fabricates successful answers when the backend fails or is unreachable.
 * - Explicit, localized Indonesian error diagnostics for HTTP 400, 403, 404/405,
 *   413, 429 (with Retry-After), 500+, network failure, and timeout.
 */

import type { AiVerifiedResponse, PageContextHint } from "@/lib/ai/types";

export const AI_ENDPOINT_PATH = "/api/ai";
export const CLIENT_MAX_MESSAGE_CHARS = 600;
export const CLIENT_MAX_HISTORY_TURNS = 4;
export const CLIENT_MAX_HISTORY_ITEM_CHARS = 400;
export const CLIENT_REQUEST_TIMEOUT_MS = 18_000;

export interface AiClientHistoryTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export interface AiRequestPayload {
  readonly message: string;
  readonly history?: readonly AiClientHistoryTurn[];
  readonly pageContext?: PageContextHint;
}

export type AiServiceProviderHeader = "gemini" | "groq" | "deterministic" | "unknown";

export type AiClientErrorCode =
  | "INVALID_INPUT"
  | "FORBIDDEN_ORIGIN"
  | "BACKEND_UNAVAILABLE"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "INVALID_RESPONSE";

export type AiApiCallResult =
  | {
      readonly ok: true;
      readonly data: AiVerifiedResponse;
      readonly providerHeader: AiServiceProviderHeader;
      readonly modeHeader: string | null;
    }
  | {
      readonly ok: false;
      readonly status: number;
      readonly code: AiClientErrorCode;
      readonly message: string;
      readonly retryable: boolean;
      readonly retryAfterSeconds?: number;
    };

function isVerifiedResponseShape(value: unknown): value is AiVerifiedResponse {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  return (
    (obj.status === "ok" ||
      obj.status === "out_of_scope" ||
      obj.status === "clarification_required" ||
      obj.status === "degraded_deterministic") &&
    typeof obj.summary === "string" &&
    Array.isArray(obj.keyFindings) &&
    Array.isArray(obj.evidence) &&
    typeof obj.provenance === "object" &&
    obj.provenance !== null &&
    Array.isArray(obj.followUpSuggestions)
  );
}

function extractApiErrorMessage(body: unknown): {
  readonly code?: string;
  readonly message?: string;
} {
  if (!body || typeof body !== "object") return {};
  const errObj = (body as Record<string, unknown>).error;
  if (!errObj || typeof errObj !== "object") return {};
  const rec = errObj as Record<string, unknown>;
  return {
    code: typeof rec.code === "string" ? rec.code : undefined,
    message: typeof rec.message === "string" ? rec.message : undefined,
  };
}

function parseProviderHeader(raw: string | null): AiServiceProviderHeader {
  const val = raw?.trim().toLowerCase();
  if (val === "gemini" || val === "groq" || val === "deterministic") {
    return val;
  }
  return "unknown";
}

export function prepareClientHistory(
  turns: readonly AiClientHistoryTurn[]
): readonly AiClientHistoryTurn[] {
  return Object.freeze(
    turns
      .slice(-CLIENT_MAX_HISTORY_TURNS)
      .map((t) => ({
        role: t.role,
        content: t.content.trim().slice(0, CLIENT_MAX_HISTORY_ITEM_CHARS),
      }))
      .filter((t) => t.content.length > 0)
  );
}

export async function sendAiQuery(
  payload: AiRequestPayload,
  options?: {
    readonly fetchImpl?: typeof fetch;
    readonly timeoutMs?: number;
    readonly signal?: AbortSignal;
  }
): Promise<AiApiCallResult> {
  const trimmedMessage = payload.message.trim();
  if (trimmedMessage.length === 0) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: "Masukkan pertanyaan terlebih dahulu sebelum mengirim.",
      retryable: false,
    };
  }
  if (trimmedMessage.length > CLIENT_MAX_MESSAGE_CHARS) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: `Panjang pertanyaan maksimal ${CLIENT_MAX_MESSAGE_CHARS} karakter.`,
      retryable: false,
    };
  }

  const sanitizedHistory = payload.history
    ? prepareClientHistory(payload.history)
    : [];

  const requestBody: AiRequestPayload = {
    message: trimmedMessage,
    ...(sanitizedHistory.length > 0 ? { history: sanitizedHistory } : {}),
    ...(payload.pageContext ? { pageContext: payload.pageContext } : {}),
  };

  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? CLIENT_REQUEST_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (options?.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetchImpl(AI_ENDPOINT_PATH, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    options?.signal?.removeEventListener("abort", onExternalAbort);

    if (
      timedOut ||
      (error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError"))
    ) {
      return {
        ok: false,
        status: 0,
        code: "TIMEOUT",
        message:
          "Permintaan melewati batas waktu tunggu. Silakan coba kirim ulang pertanyaan Anda.",
        retryable: true,
      };
    }

    return {
      ok: false,
      status: 0,
      code: "NETWORK_ERROR",
      message:
        "Tidak dapat terhubung ke layanan /api/ai. Periksa koneksi jaringan atau pastikan server Cloudflare Pages Functions sedang berjalan.",
      retryable: true,
    };
  } finally {
    clearTimeout(timer);
    options?.signal?.removeEventListener("abort", onExternalAbort);
  }

  let parsedBody: unknown = null;
  try {
    parsedBody = await response.json();
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    const apiErr = extractApiErrorMessage(parsedBody);

    if (response.status === 400) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_INPUT",
        message:
          apiErr.message ??
          "Format pertanyaan tidak valid. Periksa kembali panjang teks atau parameter Anda.",
        retryable: false,
      };
    }

    if (response.status === 403) {
      return {
        ok: false,
        status: 403,
        code: "FORBIDDEN_ORIGIN",
        message:
          apiErr.message ??
          "Akses ke endpoint AI ditolak oleh kebijakan keamanan origin.",
        retryable: false,
      };
    }

    if (response.status === 404 || response.status === 405) {
      return {
        ok: false,
        status: response.status,
        code: "BACKEND_UNAVAILABLE",
        message:
          "Endpoint /api/ai tidak tersedia pada pratinjau statis ini. Jalankan melalui Cloudflare Pages Functions (wrangler pages dev) atau deployment Cloudflare Pages.",
        retryable: true,
      };
    }

    if (response.status === 413) {
      return {
        ok: false,
        status: 413,
        code: "PAYLOAD_TOO_LARGE",
        message:
          apiErr.message ??
          "Ukuran permintaan melebihi batas maksimal 8 KB. Coba mulai percakapan baru atau persingkat pertanyaan.",
        retryable: false,
      };
    }

    if (response.status === 429) {
      const retryAfterRaw = response.headers.get("Retry-After");
      const retryAfterNum = retryAfterRaw ? Number(retryAfterRaw) : undefined;
      const retryAfterSeconds =
        retryAfterNum && Number.isFinite(retryAfterNum) && retryAfterNum > 0
          ? Math.ceil(retryAfterNum)
          : 60;
      return {
        ok: false,
        status: 429,
        code: "RATE_LIMITED",
        message:
          apiErr.message ??
          `Batas permintaan tercapai. Mohon tunggu sekitar ${retryAfterSeconds} detik sebelum mencoba lagi.`,
        retryable: true,
        retryAfterSeconds,
      };
    }

    return {
      ok: false,
      status: response.status,
      code: "SERVER_ERROR",
      message:
        apiErr.message ??
        "Layanan analisis AI sedang mengalami gangguan sementara. Silakan coba kembali.",
      retryable: true,
    };
  }

  if (!isVerifiedResponseShape(parsedBody)) {
    return {
      ok: false,
      status: response.status,
      code: "INVALID_RESPONSE",
      message:
        "Respons dari layanan AI tidak sesuai kontrak terstruktur yang diharapkan.",
      retryable: true,
    };
  }

  return {
    ok: true,
    data: parsedBody,
    providerHeader: parseProviderHeader(
      response.headers.get("X-Lampung-AI-Provider")
    ),
    modeHeader: response.headers.get("X-Lampung-AI-Mode"),
  };
}
