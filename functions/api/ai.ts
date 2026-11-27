/**
 * Cloudflare Pages Function entrypoint for `/api/ai` (Phase 2B).
 * Thin adapter delegating all security, deterministic engine execution,
 * provider narration (Gemini -> Groq -> Deterministic Fallback), and
 * structured claim verification to `functions/_lib/handler.ts`.
 */

import { handleAiRequest } from "../_lib/handler";
import type { AiFunctionEnv } from "../_lib/security";

export const onRequest: PagesFunction<AiFunctionEnv> = async (context) => {
  return handleAiRequest(context.request, context.env);
};
