/**
 * AI 输出后置安全复检护栏。
 * 在 Zod 结构化校验通过之后对序列化文本执行正则检测；
 * 一旦命中任一高风险越界断言，直接丢弃外部 LLM 输出并无缝切换至确定性规则报告引擎。
 *
 * 注意：规则按“断言形态”精准编写，允许科学局限段落正常写“不换算智商”“不作心理疾病诊断”。
 */

export interface GuardrailRule {
  id: string;
  pattern: RegExp;
  reason: string;
}

export const GUARDRAIL_PATTERNS: GuardrailRule[] = [
  {
    id: "percentile",
    pattern: /百分位(排名)?\s*(为|是|处于|达到|在)?\s*\d/,
    reason: "输出包含未经校准的人群百分位数值",
  },
  {
    id: "percent-rank",
    pattern: /超过(了)?\s*\d+(\.\d+)?\s*%|前\s*\d+(\.\d+)?\s*%/,
    reason: "输出包含人群排名百分比断言",
  },
  {
    id: "rank-number",
    pattern: /排名\s*(第)?\s*\d+/,
    reason: "输出包含具体人群名次断言",
  },
  {
    id: "diagnosis",
    pattern: /诊断为|确诊为|你患有|你有抑郁症|你有焦虑症|属于.{0,4}障碍患者/,
    reason: "输出包含临床医学或精神心理诊断断言",
  },
  {
    id: "sensitive-identity",
    pattern: /政治倾向|支持.{0,6}政党|宗教信仰|你信教/,
    reason: "输出推断政治立场或宗教身份",
  },
  {
    id: "iq-number",
    pattern:
      /(智商|IQ)\s*(?:大约为|大约|约为|约等于|约在|约|大概|接近|相当于|折合|达到|为|是|在|:|：)?\s*\d{2,3}/i,
    reason: "输出将探索性认知得分换算为具体 IQ 数值",
  },
  {
    id: "causal-claim",
    pattern: /因此你一定|所以你必然|这证明你绝对/,
    reason: "输出包含绝对化宿命或因果断言",
  },
];

export interface GuardrailHit {
  id: string;
  reason: string;
}

export function checkAiOutputGuardrails(content: unknown): GuardrailHit[] {
  const text =
    typeof content === "string" ? content : JSON.stringify(content ?? "");
  return GUARDRAIL_PATTERNS.filter((rule) => rule.pattern.test(text)).map(
    (rule) => ({
      id: rule.id,
      reason: rule.reason,
    })
  );
}
