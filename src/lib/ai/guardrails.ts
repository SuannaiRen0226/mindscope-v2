// MindScope V2.0 — AI output safety re-check (Stage 4).
// Runs AFTER Zod validation, on the serialised content. A single hit
// discards the whole AI output and the caller falls back to the local
// rule report. Patterns are deliberately narrow (claim-shaped, not
// mere mentions): the scientific-limits section is allowed to say
// "不作心理疾病诊断" or "不换算智商", so bare words are not banned.
export const GUARDRAIL_PATTERNS: { id: string; pattern: RegExp; reason: string }[] = [
  // Claim-shaped only: a disclaimer such as "不换算百分位" must NOT
  // trip the guardrail — only a concrete rank number does.
  {
    id: "percentile",
    pattern: /百分位(排名)?\s*(为|是|处于|达到|在)?\s*\d/,
    reason: "输出包含百分位排名",
  },
  {
    id: "percent-rank",
    pattern: /超过(了)?\s*\d+(\.\d+)?\s*%|前\s*\d+(\.\d+)?\s*%/,
    reason: "输出包含百分比人群排名",
  },
  { id: "rank-number", pattern: /排名\s*(第)?\s*\d+/, reason: "输出包含数字排名" },
  {
    id: "diagnosis",
    pattern: /诊断为|确诊为|你患有|你有抑郁|你有焦虑|你患有.*症/,
    reason: "输出包含临床诊断断言",
  },
  {
    id: "sensitive-identity",
    pattern: /政治倾向|支持.{0,6}政党|宗教信仰|你信教/,
    reason: "输出推断政治或宗教身份",
  },
  {
    id: "iq-number",
    pattern: /智商(为|是|达到|约)?\s*\d+/,
    reason: "输出包含 IQ 数值",
  },
  {
    id: "causal-claim",
    pattern: /因此你一定|所以你必然|这证明你/,
    reason: "输出包含绝对因果断言",
  },
];

export interface GuardrailHit {
  id: string;
  reason: string;
}

/** Return every guardrail violation found in the serialised content. */
export function checkGuardrails(content: unknown): GuardrailHit[] {
  const text = typeof content === "string" ? content : JSON.stringify(content ?? "");
  return GUARDRAIL_PATTERNS.filter((p) => p.pattern.test(text)).map((p) => ({
    id: p.id,
    reason: p.reason,
  }));
}
