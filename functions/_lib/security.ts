/**
 * Server-side security, input validation, same-origin guard, rate limiting,
 * and secret sanitization controls for Lampung Insight AI (/api/ai — Phase 2B).
 *
 * Security boundaries:
 * - Zero secrets exposed to browser responses or error payloads.
 * - Cloudflare Pages `_headers` does NOT apply to Pages Functions responses, so
 *   all security headers are attached programmatically on every response here.
 * - Native Cloudflare `ratelimits` binding (when configured) provides approximate
 *   per-location (per-PoP) rate limiting, NOT a strict global distributed quota.
 * - The local in-isolate limiter is strictly for local dev/single-isolate testing
 *   and is NOT claimed as distributed production abuse protection.
 */

import type { ApprovedYear, IndicatorId, RegionCode } from "../../web/types/data.types";
import {
  isApprovedYear,
  isIndicatorId,
  isRegionCode,
} from "../../web/lib/data/constants";
import type { PageContextHint } from "../../web/lib/ai/types";

export interface CloudflareRateLimitBinding {
  limit(options: { readonly key: string }): Promise<{ readonly success: boolean }>;
}

export interface AiFunctionEnv {
  readonly GEMINI_API_KEY?: string;
  readonly GROQ_API_KEY?: string;
  readonly GEMINI_MODEL?: string;
  readonly GROQ_MODEL?: string;
  /**
   * Optional comma-separated list of additional trusted origins (e.g., preview URL).
   * Never set to "*" — wildcard CORS is explicitly disallowed.
   */
  readonly AI_ALLOWED_ORIGINS?: string;
  /**
   * Optional Cloudflare native Rate Limiting binding (approximate per-PoP).
   */
  readonly AI_RATE_LIMITER?: CloudflareRateLimitBinding;
  /**
   * Optional integer override for local/dev single-isolate limiter threshold per 60s.
   */
  readonly AI_LOCAL_RATE_LIMIT_MAX?: string;
}

export interface SanitizedHistoryTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export interface ValidatedAiRequestPayload {
  readonly message: string;
  readonly history: readonly SanitizedHistoryTurn[];
  readonly pageContext?: PageContextHint;
}

export type PayloadValidationResult =
  | { readonly ok: true; readonly payload: ValidatedAiRequestPayload }
  | {
      readonly ok: false;
      readonly status: 400 | 413 | 415;
      readonly code:
        | "UNSUPPORTED_MEDIA_TYPE"
        | "PAYLOAD_TOO_LARGE"
        | "INVALID_JSON"
        | "INVALID_INPUT"
        | "MESSAGE_TOO_LONG";
      readonly message: string;
    };

export const MAX_REQUEST_BYTES = 8 * 1024; // 8 KB
export const MAX_MESSAGE_CHARS = 600;
export const MAX_HISTORY_TURNS = 4;
export const MAX_HISTORY_ITEM_CHARS = 400;
export const MAX_PAGE_CONTEXT_REGIONS = 15;
export const DEFAULT_LOCAL_RATE_LIMIT_PER_MINUTE = 20;
export const RATE_LIMIT_WINDOW_MS = 60_000;

export function buildSecurityHeaders(
  extraHeaders: Readonly<Record<string, string>> = {}
): Headers {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    Vary: "Origin",
  });
  for (const [k, v] of Object.entries(extraHeaders)) {
    headers.set(k, v);
  }
  return headers;
}

export function sanitizeSecretsFromText(
  text: string,
  env: AiFunctionEnv
): string {
  let clean = text;
  const secrets = [env.GEMINI_API_KEY, env.GROQ_API_KEY].filter(
    (s): s is string => typeof s === "string" && s.trim().length >= 8
  );
  for (const secret of secrets) {
    clean = clean.split(secret).join("[REDACTED]");
  }
  // Defense-in-depth scrubbing of common API token formats
  clean = clean
    .replace(/\bAIza[0-9A-Za-z\-_]{20,}\b/g, "[REDACTED_KEY]")
    .replace(/\bgsk_[0-9A-Za-z]{20,}\b/g, "[REDACTED_KEY]")
    .replace(/\bBearer\s+[0-9A-Za-z\-._~+/]+=*\b/gi, "Bearer [REDACTED]");
  return clean;
}

export function jsonResponse(
  body: unknown,
  status: number,
  env: AiFunctionEnv,
  extraHeaders: Readonly<Record<string, string>> = {}
): Response {
  const serialized = sanitizeSecretsFromText(JSON.stringify(body), env);
  return new Response(serialized, {
    status,
    headers: buildSecurityHeaders(extraHeaders),
  });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  env: AiFunctionEnv,
  extraHeaders: Readonly<Record<string, string>> = {}
): Response {
  return jsonResponse(
    {
      status: "error",
      error: {
        code,
        message: sanitizeSecretsFromText(message, env),
      },
    },
    status,
    env,
    extraHeaders
  );
}

/**
 * Enforces strict same-origin protection without wildcard CORS.
 * - Rejects requests whose `Origin` header does not match the request's own origin
 *   (or an explicitly allowlisted non-wildcard origin in `AI_ALLOWED_ORIGINS`).
 * - Rejects browser `Sec-Fetch-Site: cross-site` requests.
 */
export function validateSameOrigin(
  request: Request,
  env: AiFunctionEnv
): { readonly ok: true } | { readonly ok: false; readonly message: string } {
  let requestOrigin: string;
  try {
    requestOrigin = new URL(request.url).origin;
  } catch {
    return { ok: false, message: "Origin permintaan tidak valid." };
  }

  const allowedOrigins = new Set<string>([requestOrigin]);
  if (env.AI_ALLOWED_ORIGINS) {
    for (const part of env.AI_ALLOWED_ORIGINS.split(",")) {
      const trimmed = part.trim();
      if (!trimmed || trimmed === "*") continue;
      try {
        allowedOrigins.add(new URL(trimmed).origin);
      } catch {
        // Ignore malformed env origin entries rather than weakening checks
      }
    }
  }

  const originHeader = request.headers.get("Origin");
  if (originHeader !== null && originHeader.trim() !== "") {
    let normalizedOrigin: string;
    try {
      normalizedOrigin = new URL(originHeader.trim()).origin;
    } catch {
      return { ok: false, message: "Header Origin tidak valid." };
    }
    if (!allowedOrigins.has(normalizedOrigin)) {
      return {
        ok: false,
        message: "Akses lintas-origin tidak diizinkan untuk endpoint /api/ai.",
      };
    }
  }

  const secFetchSite = request.headers.get("Sec-Fetch-Site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return {
      ok: false,
      message: "Permintaan cross-site ditolak oleh kebijakan same-origin.",
    };
  }

  return { ok: true };
}

function stripControlChars(input: string): string {
  // Remove non-printable ASCII control chars except newline and tab
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export async function parseAndValidateRequestBody(
  request: Request
): Promise<PayloadValidationResult> {
  const contentType = request.headers.get("Content-Type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return {
      ok: false,
      status: 415,
      code: "UNSUPPORTED_MEDIA_TYPE",
      message: "Header Content-Type wajib berupa application/json.",
    };
  }

  const contentLengthRaw = request.headers.get("Content-Length");
  if (contentLengthRaw !== null) {
    const declaredBytes = Number(contentLengthRaw);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_REQUEST_BYTES) {
      return {
        ok: false,
        status: 413,
        code: "PAYLOAD_TOO_LARGE",
        message: `Ukuran payload melebihi batas maksimal ${MAX_REQUEST_BYTES} byte.`,
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      code: "INVALID_JSON",
      message: "Gagal membaca body permintaan.",
    };
  }

  const actualBytes = new TextEncoder().encode(rawText).byteLength;
  if (actualBytes > MAX_REQUEST_BYTES) {
    return {
      ok: false,
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
      message: `Ukuran payload (${actualBytes} byte) melebihi batas maksimal ${MAX_REQUEST_BYTES} byte.`,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      status: 400,
      code: "INVALID_JSON",
      message: "Format JSON pada body permintaan tidak valid.",
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: "Body permintaan harus berupa objek JSON.",
    };
  }

  const body = parsed as Record<string, unknown>;
  if (typeof body.message !== "string") {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: "Field 'message' wajib berupa teks string.",
    };
  }

  const message = stripControlChars(body.message);
  if (message.length === 0) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: "Pertanyaan ('message') tidak boleh kosong.",
    };
  }

  if (message.length > MAX_MESSAGE_CHARS) {
    return {
      ok: false,
      status: 400,
      code: "MESSAGE_TOO_LONG",
      message: `Panjang pertanyaan melebihi batas maksimal ${MAX_MESSAGE_CHARS} karakter.`,
    };
  }

  // Validate optional conversation history (strictly bounded)
  const history: SanitizedHistoryTurn[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_INPUT",
        message: "Field 'history' harus berupa array percakapan.",
      };
    }
    if (body.history.length > MAX_HISTORY_TURNS) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_INPUT",
        message: `Riwayat percakapan dibatasi maksimal ${MAX_HISTORY_TURNS} giliran.`,
      };
    }
    for (const item of body.history) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message: "Setiap item pada 'history' harus berupa objek { role, content }.",
        };
      }
      const turn = item as Record<string, unknown>;
      if (
        (turn.role !== "user" && turn.role !== "assistant") ||
        typeof turn.content !== "string"
      ) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message: "Setiap item 'history' wajib memiliki role ('user'|'assistant') dan content string.",
        };
      }
      const cleanContent = stripControlChars(turn.content);
      if (cleanContent.length > MAX_HISTORY_ITEM_CHARS) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message: `Panjang tiap pesan pada 'history' maksimal ${MAX_HISTORY_ITEM_CHARS} karakter.`,
        };
      }
      if (cleanContent.length > 0) {
        history.push(Object.freeze({ role: turn.role, content: cleanContent }));
      }
    }
  }

  // Validate optional pageContext strictly against verified closed enumerations
  let pageContext: PageContextHint | undefined;
  if (body.pageContext !== undefined) {
    if (
      !body.pageContext ||
      typeof body.pageContext !== "object" ||
      Array.isArray(body.pageContext)
    ) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_INPUT",
        message: "Field 'pageContext' harus berupa objek.",
      };
    }
    const ctx = body.pageContext as Record<string, unknown>;
    let pathname: string | undefined;
    let defaultIndicator: IndicatorId | undefined;
    let activeRegions: RegionCode[] | undefined;
    let activeYear: ApprovedYear | undefined;

    if (ctx.pathname !== undefined) {
      if (typeof ctx.pathname !== "string" || ctx.pathname.length > 100) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message: "Nilai 'pageContext.pathname' tidak valid.",
        };
      }
      pathname = stripControlChars(ctx.pathname);
    }

    if (ctx.defaultIndicator !== undefined) {
      if (
        typeof ctx.defaultIndicator !== "string" ||
        !isIndicatorId(ctx.defaultIndicator)
      ) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message:
            "Nilai 'pageContext.defaultIndicator' tidak valid (gunakan kemiskinan, rls, atau uhh).",
        };
      }
      defaultIndicator = ctx.defaultIndicator;
    }

    if (ctx.activeRegions !== undefined) {
      if (
        !Array.isArray(ctx.activeRegions) ||
        ctx.activeRegions.length > MAX_PAGE_CONTEXT_REGIONS
      ) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message:
            "Field 'pageContext.activeRegions' harus berupa array kode BPS resmi (maks 15).",
        };
      }
      activeRegions = [];
      for (const code of ctx.activeRegions) {
        if (typeof code !== "string" || !isRegionCode(code)) {
          return {
            ok: false,
            status: 400,
            code: "INVALID_INPUT",
            message: `Kode wilayah '${String(code)}' pada pageContext bukan kode BPS resmi Lampung (1801–1813, 1871, 1872).`,
          };
        }
        activeRegions.push(code);
      }
    }

    if (ctx.activeYear !== undefined) {
      if (typeof ctx.activeYear !== "number" || !isApprovedYear(ctx.activeYear)) {
        return {
          ok: false,
          status: 400,
          code: "INVALID_INPUT",
          message:
            "Nilai 'pageContext.activeYear' berada di luar cakupan dataset (2021–2025).",
        };
      }
      activeYear = ctx.activeYear;
    }

    pageContext = Object.freeze({
      ...(pathname !== undefined ? { pathname } : {}),
      ...(defaultIndicator !== undefined ? { defaultIndicator } : {}),
      ...(activeRegions !== undefined
        ? { activeRegions: Object.freeze(activeRegions) }
        : {}),
      ...(activeYear !== undefined ? { activeYear } : {}),
    });
  }

  return {
    ok: true,
    payload: Object.freeze({
      message,
      history: Object.freeze(history),
      ...(pageContext ? { pageContext } : {}),
    }),
  };
}

/* ==========================================================================
 * Rate Limiting (Cloudflare Native Per-PoP Binding + Local Dev Safeguard)
 * ========================================================================== */

interface LocalWindowEntry {
  count: number;
  resetAt: number;
}

const localIsolateBuckets = new Map<string, LocalWindowEntry>();

export function resetLocalRateLimitStore(): void {
  localIsolateBuckets.clear();
}

export function extractClientRateLimitKey(request: Request): string {
  const cfIp = request.headers.get("CF-Connecting-IP")?.trim();
  if (cfIp) return `ip:${cfIp}`;
  const xff = request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim();
  if (xff) return `ip:${xff}`;
  return "ip:local-anonymous";
}

export interface RateLimitCheckResult {
  readonly allowed: boolean;
  readonly strategy: "cloudflare_binding_per_pop" | "local_isolate_dev_safeguard";
  readonly retryAfterSeconds: number;
}

/**
 * Checks rate limits:
 * 1. If `env.AI_RATE_LIMITER` Cloudflare binding is configured, uses Cloudflare's
 *    approximate per-location (per-PoP) rate limiter.
 * 2. Otherwise falls back to a lightweight local-isolate window (for local dev and
 *    single-isolate tests only; NOT a distributed global production quota).
 */
export async function checkRateLimit(
  request: Request,
  env: AiFunctionEnv,
  nowMs: number = Date.now()
): Promise<RateLimitCheckResult> {
  const key = extractClientRateLimitKey(request);

  if (env.AI_RATE_LIMITER && typeof env.AI_RATE_LIMITER.limit === "function") {
    try {
      const outcome = await env.AI_RATE_LIMITER.limit({ key });
      return Object.freeze({
        allowed: Boolean(outcome.success),
        strategy: "cloudflare_binding_per_pop" as const,
        retryAfterSeconds: 60,
      });
    } catch {
      // Fail-open to local safeguard if edge binding throws unexpectedly rather than crashing
    }
  }

  const parsedLimit = env.AI_LOCAL_RATE_LIMIT_MAX
    ? Number(env.AI_LOCAL_RATE_LIMIT_MAX)
    : DEFAULT_LOCAL_RATE_LIMIT_PER_MINUTE;
  const maxPerMinute =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? parsedLimit
      : DEFAULT_LOCAL_RATE_LIMIT_PER_MINUTE;

  // Bounded memory cleanup so local dev map cannot grow unbounded
  if (localIsolateBuckets.size > 500) {
    for (const [bucketKey, entry] of localIsolateBuckets.entries()) {
      if (entry.resetAt <= nowMs) {
        localIsolateBuckets.delete(bucketKey);
      }
    }
  }

  const existing = localIsolateBuckets.get(key);
  if (!existing || existing.resetAt <= nowMs) {
    localIsolateBuckets.set(key, {
      count: 1,
      resetAt: nowMs + RATE_LIMIT_WINDOW_MS,
    });
    return Object.freeze({
      allowed: true,
      strategy: "local_isolate_dev_safeguard" as const,
      retryAfterSeconds: 0,
    });
  }

  if (existing.count >= maxPerMinute) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - nowMs) / 1000)
    );
    return Object.freeze({
      allowed: false,
      strategy: "local_isolate_dev_safeguard" as const,
      retryAfterSeconds,
    });
  }

  existing.count += 1;
  return Object.freeze({
    allowed: true,
    strategy: "local_isolate_dev_safeguard" as const,
    retryAfterSeconds: 0,
  });
}
