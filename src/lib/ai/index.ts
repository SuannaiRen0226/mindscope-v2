// MindScope V2.0 — AI report generation entry point (Stage 4).
// READY only when the provider returns schema-valid, guardrail-clean
// output. EVERY other path (unconfigured, timeout, HTTP error, invalid
// JSON, guardrail hit) returns the deterministic fallback report with
// status FALLBACK and a human-readable reason — never an error page.
import { aiConfigured, callAiProvider } from "./client";
import { buildFallbackReport } from "./fallback";
import { buildAiInput, PROMPT_VERSION } from "./prompt";
import type { AiReportContent } from "./schema";
import type { NormalizedScore } from "./normalize";

export interface AiReportMeta {
  testName: string;
  testSlug: string;
  version: string;
  theory: string;
  limits: string;
}

export interface GeneratedReport {
  status: "READY" | "FALLBACK";
  content: AiReportContent;
  providerModel: string | null;
  promptVersion: string;
  fallbackReason: string | null;
  tokenUsage: Record<string, unknown> | null;
}

export async function generateAiReport(
  meta: AiReportMeta,
  normalized: NormalizedScore,
  noPreferenceDimensions: string[],
  fetchImpl: typeof fetch = fetch,
): Promise<GeneratedReport> {
  const fallback = (reason: string): GeneratedReport => ({
    status: "FALLBACK",
    content: buildFallbackReport(meta, normalized),
    providerModel: null,
    promptVersion: PROMPT_VERSION,
    fallbackReason: reason,
    tokenUsage: null,
  });

  if (!aiConfigured()) {
    return fallback("未配置 AI 服务（AI_API_KEY / AI_MODEL 为空），当前为本地规则解读。");
  }
  const input = buildAiInput(meta, normalized, noPreferenceDimensions);
  try {
    const result = await callAiProvider(input, fetchImpl);
    return {
      status: "READY",
      content: result.content,
      providerModel: result.providerModel,
      promptVersion: PROMPT_VERSION,
      fallbackReason: null,
      tokenUsage: result.tokenUsage,
    };
  } catch (e) {
    return fallback(e instanceof Error ? e.message : String(e));
  }
}
