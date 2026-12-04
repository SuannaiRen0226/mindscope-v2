// MindScope V2.0 — OpenAI-compatible provider client (Stage 4).
// Server-only. The API key never leaves the server: it is read from
// env (AI_BASE_URL / AI_API_KEY / AI_MODEL) and sent only to the
// configured provider. Any transport error, non-2xx status, timeout
// or unparseable body is a plain Error — the caller falls back.
import { aiReportSchema, type AiReportContent } from "./schema";
import { checkGuardrails } from "./guardrails";
import { SYSTEM_PROMPT, buildUserPrompt, type AiInput } from "./prompt";

export const AI_TIMEOUT_MS = 30_000;

export function aiConfigured(): boolean {
  return Boolean(process.env.AI_API_KEY?.trim()) && Boolean(process.env.AI_MODEL?.trim());
}

export function aiModel(): string {
  return process.env.AI_MODEL?.trim() ?? "";
}

export class AiProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiProviderError";
  }
}

/** Extract a JSON object from model text (raw JSON, fenced block, or
 *  text with a JSON object embedded in it). Real models often wrap the
 *  answer in a Markdown fenced block (```json ... ```, sometimes with a
 *  capitalised or missing language tag, or with prose around it), so the
 *  fence match is case-insensitive and the brace scan is the last resort. */
export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // fall through
  }
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // fall through
    }
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return JSON.parse(trimmed.slice(start, end + 1));
  }
  throw new AiProviderError("模型返回的内容中没有找到合法的 JSON 对象");
}

export interface AiCallResult {
  content: AiReportContent;
  providerModel: string;
  tokenUsage: Record<string, unknown> | null;
}

/**
 * Call the configured OpenAI-compatible chat-completions endpoint and
 * return the validated, guardrail-checked structured report.
 * `fetchImpl` is injectable for tests (defaults to global fetch).
 */
export async function callAiProvider(
  input: AiInput,
  fetchImpl: typeof fetch = fetch,
): Promise<AiCallResult> {
  const baseUrl = (process.env.AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY?.trim() ?? "";
  const model = aiModel();
  if (!apiKey || !model) throw new AiProviderError("AI 服务未配置（缺少 AI_API_KEY 或 AI_MODEL）");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(input) },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });
  } catch (e) {
    throw new AiProviderError(
      `AI 服务请求失败：${e instanceof Error ? e.message : String(e)}`,
    );
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    throw new AiProviderError(`AI 服务返回 HTTP ${res.status}`);
  }
  const body = (await res.json().catch(() => null)) as {
    choices?: { message?: { content?: string | null } }[];
    usage?: Record<string, unknown>;
  } | null;
  const text = body?.choices?.[0]?.message?.content ?? "";
  if (!text) throw new AiProviderError("AI 服务返回了空内容");
  let parsed: unknown;
  try {
    parsed = extractJsonObject(text);
  } catch (e) {
    throw new AiProviderError(e instanceof Error ? e.message : "AI 返回无法解析");
  }
  const validated = aiReportSchema.safeParse(parsed);
  if (!validated.success) {
    throw new AiProviderError(
      `AI 返回不符合结构化要求：${validated.error.issues.map((i) => i.path.join(".")).join("、")}`,
    );
  }
  const hits = checkGuardrails(validated.data);
  if (hits.length > 0) {
    throw new AiProviderError(`AI 输出触发安全护栏：${hits.map((h) => h.reason).join("；")}`);
  }
  return {
    content: validated.data,
    providerModel: model,
    tokenUsage: (body?.usage as Record<string, unknown> | undefined) ?? null,
  };
}
