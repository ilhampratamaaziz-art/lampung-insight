/**
 * Client-side deterministic fallback engine for Tanya AI.
 * Lazily imported ONLY when `/api/ai` is unavailable, rate-limited (429),
 * returns an upstream/server error, invalid JSON, or times out (> 10s).
 * Produces 100% dataset-grounded BPS narratives without exposing raw errors or stack traces.
 */

import {
  executeRoutedAnalysis,
  narrateAnalysisBundle,
  narrateRouteBoundary,
  routeUserQuery,
  type AiVerifiedResponse,
  type PageContextHint,
} from "@/lib/ai";

export function runClientDeterministicFallback(
  userMessage: string,
  pageContext?: PageContextHint
): AiVerifiedResponse {
  const route = routeUserQuery(userMessage, pageContext);
  if (route.status !== "routed") {
    return narrateRouteBoundary(route);
  }

  const bundle = executeRoutedAnalysis(route);
  return narrateAnalysisBundle(bundle, "deterministic_fallback");
}
