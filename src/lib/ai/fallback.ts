// MindScope V2.0 — deterministic fallback report (Stage 4).
// Used whenever the AI provider is unconfigured, times out, returns
// invalid output or trips a guardrail. Every sentence is generated from
// the frozen score (normalized rows + the test's own notes/limits) by
// fixed rules — no model, no invented facts. The report is always
// labelled as a rule-based interpretation (status FALLBACK).
import type { AiReportContent } from "./schema";
import type { NormalizedRow, NormalizedScore } from "./normalize";

const AREAS = ["学习", "日常", "人际", "沟通", "决策", "压力"] as const;

function fmtRow(r: NormalizedRow): string {
  return `${r.name}：${r.display}`;
}

/** Rows ordered by value, ignoring nulls. */
function ranked(rows: NormalizedRow[]): NormalizedRow[] {
  return rows.filter((r) => r.value !== null).sort((a, b) => (b.value as number) - (a.value as number));
}

export function buildFallbackReport(
  meta: { testName: string; version: string; limits: string },
  normalized: NormalizedScore,
): AiReportContent {
  const rows = normalized.rows;
  const ordered = ranked(rows);
  const top = ordered[0] ?? null;
  const bottom = ordered.length > 1 ? ordered[ordered.length - 1] : null;
  const answeredLine = `本次共作答 ${normalized.answered} / ${normalized.total} 题；结果为「${normalized.headline}」。`;

  const dimensions = rows.map((r) => ({
    name: r.name,
    represents: `在本次作答中，${fmtRow(r)}。这表示在本次测评的作答范围内，该维度呈现出这一相对位置；同一量表内不同维度的比较只在相同计分单位下有意义。`,
    doesNotRepresent: `这不代表${r.name}在所有情境下都会如此表现，也不代表与他人比较的结果，更不构成对能力或人格的定论。单次测评的分数会受作答状态、题目取样与测量误差影响。`,
  }));

  const interactions: string[] = [];
  if (top && bottom && top.name !== bottom.name) {
    interactions.push(
      `${top.name}相对靠前、${bottom.name}相对靠后同时出现时，可能反映出两者之间的一种张力或互补：例如在需要${top.name}的任务上更顺手，而在涉及${bottom.name}的情境下可能需要多留一点注意力。这只是基于维度组合的假设性解释，不是因果结论，也不能据此预测具体行为。`,
    );
  }

  const strengths = top
    ? [`在本次作答中，${fmtRow(top)}，相对靠前；在需要该方面表现的任务中，这可能是一个可以留意的优势起点。`]
    : ["本次作答未形成可比较的维度排序，请结合逐题解析查看具体作答。"];

  const watchOuts = bottom
    ? [`${fmtRow(bottom)}，相对靠后；值得在日常中进一步观察它在不同情境下的表现，而不是直接把它当作缺点。`]
    : ["本次作答未形成可比较的维度排序，没有可提示的待观察特征。"];

  const realWorldScenarios = AREAS.map((area) => ({
    area,
    text: top
      ? `在${area}方面，本次结果提示${fmtRow(top)}；这可能意味着在${area}中遇到相关任务时相对顺手，但具体表现仍取决于情境、任务要求与当时的状态，一次测评不能断定实际行为。`
      : `在${area}方面，本次作答未形成可比较的维度排序，建议结合逐题解析与日常观察再作判断。`,
  }));

  const suggestions = [
    top
      ? `本周选一件与「${top.name}」相关的小事，刻意用一次它（例如在一次学习或工作任务中主动运用），事后简单记录结果是否如预期。`
      : "本周挑一道本次答错或不确定的题目，重新读一遍解析，写下一句话总结它考察的是什么。",
    bottom
      ? `针对「${bottom.name}」，本周只做一次低成本的自我观察：在相关情境出现时停顿一下，记下当时的反应，看看是否与本次结果一致。`
      : "本周复核一次本次报告中你最在意的一个维度，看看它在日常中是否出现。",
    "如果两周后想再测一次，请使用同一套测评与同一试卷版本再比较原始分；不同试卷版本未经等值验证，原始分不可直接比较。",
  ];

  return {
    overview: `${meta.testName}（版本 ${meta.version}）的确定性计分结果如下。${answeredLine}${
      top ? `相对靠前的维度是${fmtRow(top)}；` : ""
    }${bottom ? `相对靠后的维度是${fmtRow(bottom)}。` : ""}以下解读全部来自本次作答的实际分数，未使用 AI 模型生成。`,
    dimensions,
    interactions,
    strengths,
    watchOuts,
    realWorldScenarios,
    suggestions,
    scientificLimits: [
      "本报告由本地确定性规则生成，未调用 AI 模型；它只整理本次作答的分数，不增加新的结论。",
      meta.limits || "本测评的科学依据与限制见科学依据页；无常模的测评不展示百分位，未经验证的信效度数据标注为「暂无经过验证的数据」。",
      "单次测评不能用于临床诊断、教育分流或招聘淘汰；如需进一步了解，请结合多次测评与日常观察，或咨询专业人士。",
    ].join(""),
  };
}
