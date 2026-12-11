import type { AIReportSections } from "@/types/assessment";
import { generateDeterministicReport } from "./fallback";
import { checkAiOutputGuardrails } from "./guardrails";
import {
  AI_PROMPT_VERSION,
  aiReportSectionsSchema,
  buildAnalysisMessages,
  type AnalysisGenerationInput,
} from "./prompt";

export interface GeneratedReportResult {
  provider: "external_llm" | "deterministic_fallback";
  modelName: string;
  promptVersion: string;
  sections: AIReportSections;
  safetyNotices: string[];
}

const DEFAULT_SAFETY_NOTICES = [
  "本分析仅供自我认知探索与反思参考，不构成任何医学、精神心理诊断或选拔依据。",
  "所有维度与比例数据均由确定性计分程序生成，解读文字未改动原始分值。",
  "当前评估工具尚未完成大规模代表性人群常模校准，不展示群体百分位排名。",
];

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Unable to parse JSON object from LLM response");
  }
}

export async function generateAssessmentReportAnalysis(
  input: AnalysisGenerationInput
): Promise<GeneratedReportResult> {
  const apiKey = process.env.AI_API_KEY?.trim();
  const baseUrl = (
    process.env.AI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const model = process.env.AI_MODEL?.trim() || "gpt-4o-mini";

  if (!apiKey) {
    return {
      provider: "deterministic_fallback",
      modelName: "deterministic-rule-engine-v2",
      promptVersion: AI_PROMPT_VERSION,
      sections: generateDeterministicReport(input),
      safetyNotices: DEFAULT_SAFETY_NOTICES,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18_000);

  try {
    const messages = buildAnalysisMessages(input);
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LLM HTTP ${response.status}`);
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Empty LLM content");
    }

    const parsedRaw = extractJsonObject(content);
    const validated = aiReportSectionsSchema.safeParse(parsedRaw);
    if (!validated.success) {
      throw new Error("LLM output failed schema validation");
    }

    // 后置安全护栏复检：命中任何越界断言（IQ 数值、群体百分位、临床确诊、绝对宿命）即丢弃并无缝降级
    const guardrailHits = checkAiOutputGuardrails(validated.data);
    if (guardrailHits.length > 0) {
      return {
        provider: "deterministic_fallback",
        modelName: "deterministic-rule-engine-v2",
        promptVersion: AI_PROMPT_VERSION,
        sections: generateDeterministicReport(input),
        safetyNotices: [
          ...DEFAULT_SAFETY_NOTICES,
          "外部 AI 生成内容未通过科学伦理后置护栏核验，系统已自动拦截并切换为确定性规则解析报告。",
        ],
      };
    }

    return {
      provider: "external_llm",
      modelName: model,
      promptVersion: AI_PROMPT_VERSION,
      sections: validated.data,
      safetyNotices: DEFAULT_SAFETY_NOTICES,
    };
  } catch {
    return {
      provider: "deterministic_fallback",
      modelName: "deterministic-rule-engine-v2",
      promptVersion: AI_PROMPT_VERSION,
      sections: generateDeterministicReport(input),
      safetyNotices: [
        ...DEFAULT_SAFETY_NOTICES,
        "外部 AI 解析服务暂未就绪或校验超时，已自动无缝切换为确定性规则解析报告。",
      ],
    };
  } finally {
    clearTimeout(timer);
  }
}
