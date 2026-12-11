import type { DimensionScoreItem, TestCategory } from "@/types/assessment";
import type { ComputeScoreParams, ScoringComputationOutput } from "./types";
import {
  buildAnswerMap,
  computeTimingStats,
  countAnsweredQuestions,
  resolveSelectedOption,
} from "./helpers";

function pickMbtiAxisLabel(
  leftPercent: number,
  poleLeft: string,
  poleRight: string,
  uncertainZone: boolean
): string {
  if (uncertainZone) {
    return `居中均衡区间（${poleLeft} ${leftPercent}% / ${poleRight} ${100 - leftPercent}%，存在不确定性）`;
  }
  const dominant = leftPercent >= 50 ? poleLeft : poleRight;
  const domPct = leftPercent >= 50 ? leftPercent : 100 - leftPercent;
  if (domPct >= 75) return `显著偏好 ${dominant}（${domPct}%）`;
  return `倾向 ${dominant}（${domPct}%）`;
}

export function scoreMbtiAssessment(
  params: ComputeScoreParams
): ScoringComputationOutput {
  const { test, scoringConfig, dimensions, questions, answers, totalElapsedSec } =
    params;
  const bandLow = scoringConfig.uncertaintyBandLow ?? 45;
  const bandHigh = scoringConfig.uncertaintyBandHigh ?? 55;
  const answerMap = buildAnswerMap(answers);
  const answeredCount = countAnsweredQuestions(questions, answerMap);

  const uncertainAxes: string[] = [];
  let mbtiCode = "";

  const dimensionScores: DimensionScoreItem[] = dimensions.map((dim) => {
    const poleLeft = dim.poleLeft || dim.code[0] || "L";
    const poleRight = dim.poleRight || dim.code[1] || "R";
    const dimQuestions = questions.filter((q) => q.dimensionCode === dim.code);

    let leftScore = 0;
    let rightScore = 0;
    let maxAxisScore = 0;

    for (const q of dimQuestions) {
      const weight = q.weight > 0 ? q.weight : 1;
      const optionMax =
        q.options.length > 0
          ? Math.max(...q.options.map((o) => o.value))
          : 2;
      maxAxisScore += optionMax * weight;

      const selected = resolveSelectedOption(q, answerMap.get(q.id));
      if (!selected) continue;
      const val = selected.value * weight;
      if (selected.pole === poleLeft) {
        leftScore += val;
      } else if (selected.pole === poleRight) {
        rightScore += val;
      } else if (selected.pole === "middle") {
        leftScore += val * 0.5;
        rightScore += val * 0.5;
      }
    }

    const totalPoleScore = leftScore + rightScore;
    const leftPercent =
      totalPoleScore > 0 ? Math.round((leftScore / totalPoleScore) * 100) : 50;
    const rightPercent = 100 - leftPercent;

    const uncertainZone = leftPercent >= bandLow && leftPercent <= bandHigh;
    const axisDominant = leftPercent >= 50 ? poleLeft : poleRight;
    mbtiCode += axisDominant;
    if (uncertainZone) {
      uncertainAxes.push(`${poleLeft}/${poleRight}`);
    }

    let interpretation = dim.interpretationMid;
    if (!uncertainZone) {
      interpretation =
        leftPercent > bandHigh ? dim.interpretationHigh : dim.interpretationLow;
    }

    return {
      code: dim.code,
      name: dim.name,
      shortName: dim.shortName,
      rawScore: Number(leftScore.toFixed(2)),
      maxRawScore: Number(maxAxisScore.toFixed(2)),
      normalizedScore: leftPercent,
      totalCount: dimQuestions.length,
      poleLeft,
      poleRight,
      leftPercent,
      rightPercent,
      uncertainZone,
      levelLabel: pickMbtiAxisLabel(
        leftPercent,
        poleLeft,
        poleRight,
        uncertainZone
      ),
      interpretation,
    };
  });

  const timingStats = computeTimingStats(
    totalElapsedSec,
    questions,
    answers,
    "情境偏好选择无对错及快慢限制，真实贴近第一直觉即可。"
  );

  const uncertaintyHint =
    uncertainAxes.length > 0
      ? `请注意：您在 ${uncertainAxes.join("、")} 维度落在 ${bandLow}%–${bandHigh}% 中间均衡带，这说明您在该维度上具备双向调适弹性，四字母代码在该轴上存在较高重测不确定性，请重点参考连续光谱比例而非单一字母标签。`
      : `四组维度本次均呈现出高于 ${bandHigh}% 的相对稳定倾向，但仍属连续偏好光谱中的相对位置而非绝对性格分类边界。`;

  return {
    scoringModel: "bipolar_continuous_preference_v1",
    rawSummary: {
      testSlug: test.slug,
      testTitle: test.title,
      category: test.category as TestCategory,
      evidenceTier: test.evidenceTier,
      answeredCount,
      totalQuestions: questions.length,
      mbtiCode,
      mbtiUncertainAxes: uncertainAxes,
    },
    dimensionScores,
    difficultyBreakdown: null,
    timingStats,
    interpretationScope:
      "本工具为非官方独立设计的 16 型人格偏好连续光谱探索工具，非商业版权 MBTI® 量表，亦非临床心理诊断或人才筛选标准。任何字母组合都不代表能力强弱或优劣。",
    normativeNote:
      "采用受测者个体内双向偏好相对比重（0%–100%）呈现连续分布，不使用强制二分常模对群体进行刻板贴签。",
    confidenceNote: uncertaintyHint,
  };
}
