/**
 * Public entry point for the Lampung Insight AI deterministic core (Phase 2A).
 * Re-exports pure TypeScript statistical engine, intent router, deterministic narrator,
 * and structured numeric verifier without any external LLM SDK or UI dependency.
 */

export * from "@/lib/ai/types";
export * from "@/lib/ai/statistical-engine";
export * from "@/lib/ai/intent-router";
export * from "@/lib/ai/deterministic-narrator";
export * from "@/lib/ai/numeric-verifier";
