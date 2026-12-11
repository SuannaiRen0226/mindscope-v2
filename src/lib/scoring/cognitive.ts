import type {
  DifficultyBreakdownItem,
  DifficultyLevel,
  DimensionScoreItem,
  TestCategory,
} from "@/types/assessment";
import type { ComputeScoreParams, ScoringComputationOutput } from "./types";
import {
  buildAnswerMap,
  computeTimingStats,
  countAnsweredQuestions,
  pickDimensionInterpretation,
  pickScoreLevelLabel,
  resolveSelectedOption,
} from "./helpers";

const DIFFICULTY_META: Array<{ level: DifficultyLevel; label: string }> = [
  { level: "basic", label: "基础梯度" },
  { level: "medium", label: "中等梯度" },
  { level: "hard", label: "高难梯度" },
];

export function scoreCognitiveAssessment(
  params: ComputeScoreParams
): ScoringComputationOutput {
  const { test, dimensions, questions, answers, totalElapsedSec } = params;
  const answerMap = buildAnswerMap(answers);
  const answeredCount = countAnsweredQuestions(questions, answerMap);

  let totalCorrect = 0;
  let totalRaw = 0;
  let totalMaxRaw = 0;

  const diffTotals: Record<DifficultyLevel, { correct: number; total: number }> = {
    basic: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };

  const dimensionScores: DimensionScoreItem[] = dimensions.map((dim) => {
    const dimQuestions = questions.filter((q) => q.dimensionCode === dim.code);
    let dimRaw = 0;
    let dimMax = 0;
    let dimCorrect = 0;

    for (const q of dimQuestions) {
      const weight = q.weight > 0 ? q.weight : 1;
      dimMax += weight;
      totalMaxRaw += weight;

      const selected = resolveSelectedOption(q, answerMap.get(q.id));
      const isCorrect = Boolean(selected?.isCorrect);
      if (isCorrect) {
        dimRaw += weight;
        totalRaw += weight;
        dimCorrect += 1;
        totalCorrect += 1;
      }

      const level = q.difficulty as DifficultyLevel | undefined;
      if (level && diffTotals[level]) {
        diffTotals[level].total += 1;
        if (isCorrect) {
          diffTotals[level].correct += 1;
        }
      }
    }

    const normalizedScore =
      dimMax > 0 ? Math.round((dimRaw / dimMax) * 100) : 0;

    return {
      code: dim.code,
      name: dim.name,
      shortName: dim.shortName,
      rawScore: Number(dimRaw.toFixed(2)),
      maxRawScore: Number(dimMax.toFixed(2)),
      normalizedScore,
      correctCount: dimCorrect,
      totalCount: dimQuestions.length,
      levelLabel: pickScoreLevelLabel(normalizedScore),
      interpretation: pickDimensionInterpretation(normalizedScore, dim),
    };
  });

  const overallAccuracyPercent =
    questions.length > 0
      ? Math.round((totalCorrect / questions.length) * 100)
      : 0;
  const overallPercent =
    totalMaxRaw > 0 ? Math.round((totalRaw / totalMaxRaw) * 100) : 0;

  const difficultyBreakdown: DifficultyBreakdownItem[] = DIFFICULTY_META.map(
    ({ level, label }) => {
      const stats = diffTotals[level];
      return {
        difficulty: level,
        label,
        correct: stats.correct,
        total: stats.total,
        accuracyPercent:
          stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
      };
    }
  );

  const timingStats = computeTimingStats(
    totalElapsedSec,
    questions,
    answers,
    "用时统计仅反映您本次浏览与作答节奏，工作记忆题 6–7 秒呈现期与本地网络延迟不计入能力扣分。"
  );

  return {
    scoringModel: "cognitive_objective_v1",
    rawSummary: {
      testSlug: test.slug,
      testTitle: test.title,
      category: test.category as TestCategory,
      evidenceTier: test.evidenceTier,
      answeredCount,
      totalQuestions: questions.length,
      overallPercent,
      overallAccuracyPercent,
      totalCorrect,
    },
    dimensionScores,
    difficultyBreakdown,
    timingStats,
    interpretationScope:
      "本结果仅反映您本次在 8 类探索性认知任务上的客观正确率与解题耗时特征（0–100 内部维度得分率），不代表临床智力测验结果或全面认知潜能上限。",
    normativeNote:
      "暂无经过验证的全国代表性常模数据。严禁将本次正确率或内部得分换算为韦氏（WAIS）或瑞文（Raven）标准 IQ 分数，亦不提供虚假全球百分位排名。",
    confidenceNote:
      "每维度包含 4 道题目，样本题目有限且易受当下专注度、疲劳、屏幕视距及工作记忆瞬间波动影响，建议在安静状态复盘错题思路而非盯住单一总分。",
  };
}
