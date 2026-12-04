// MindScope V2.0 — AI prompt templates (Stage 4).
// The model receives ONLY the de-identified structured input below:
// test name/version/theory/limits + frozen dimension rows + notes.
// No answers, no PII, no request to re-score. The system prompt states
// the hard prohibitions; the backend re-checks the output anyway.
import type { NormalizedScore } from "./normalize";

export const PROMPT_VERSION = "ai-prompt-v1";

export const SYSTEM_PROMPT = `你是 MindScope（心智视界）的测评解读助手。你解读的是已经由确定性程序算好的测评结果，你的工作只是把这些数字整理成易读、克制、条件性的文字。

硬性规则（违反任何一条都会导致你的回答被丢弃）：
1. 只使用输入中给出的分数与事实；不要修改、重算或推测任何分数；不要输出 IQ、百分位、全球排名或任何人群比较数字。
2. 不要做临床心理诊断，不要使用抑郁、焦虑等疾病标签，不要说用户"患有"或"确诊"任何心理问题。
3. 不要编造论文、作者、研究数据或 DOI；没有证据时明确说"暂无经过验证的数据"。
4. 不要推断用户的政治立场、宗教信仰等敏感身份；不要把任何人格特征评价为优越或低劣。
5. 所有行为描述必须用条件性、概率性措辞（"可能"、"在某些情境下"、"倾向于"），一次测评不能断定一个人一定会如何行动；维度之间的联系只写假设性解释，禁用因果断言。
6. 只输出 JSON，不要输出 JSON 之外的任何文字。JSON 结构：
{"overview": string, "dimensions": [{"name": string, "represents": string, "doesNotRepresent": string}], "interactions": string[], "strengths": string[], "watchOuts": string[], "realWorldScenarios": [{"area": "学习"|"日常"|"人际"|"沟通"|"决策"|"压力", "text": string}], "suggestions": string[], "scientificLimits": string}
其中 realWorldScenarios 必须恰好包含"学习、日常、人际、沟通、决策、压力"六个视角各一项；watchOuts 描述"值得进一步观察的行为模式"，不得使用贬义人格标签。`;

export interface AiInput {
  testName: string;
  testSlug: string;
  version: string;
  theory: string;
  limits: string;
  headline: string;
  answered: number;
  total: number;
  rows: { name: string; metricLabel: string; display: string }[];
  notes: string[];
  noPreferenceDimensions: string[];
}

export function buildAiInput(
  meta: { testName: string; testSlug: string; version: string; theory: string; limits: string },
  normalized: NormalizedScore,
  noPreferenceDimensions: string[],
): AiInput {
  return {
    testName: meta.testName,
    testSlug: meta.testSlug,
    version: meta.version,
    theory: meta.theory,
    limits: meta.limits,
    headline: normalized.headline,
    answered: normalized.answered,
    total: normalized.total,
    rows: normalized.rows.map((r) => ({ name: r.name, metricLabel: r.metricLabel, display: r.display })),
    notes: normalized.notes,
    noPreferenceDimensions,
  };
}

export function buildUserPrompt(input: AiInput): string {
  return [
    "以下是本次测评已确定的结构化结果（分数由确定性程序算出，你只需解读）：",
    JSON.stringify(input, null, 2),
    "请按系统提示词要求的 JSON 结构输出本次解读。注意：无明显偏好的维度（见 noPreferenceDimensions）不得写单侧人格描述；不同计分单位的分数不得直接比较大小。",
  ].join("\n");
}
