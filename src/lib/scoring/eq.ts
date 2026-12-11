import type { DimensionScoreItem, TestCategory } from "@/types/assessment";
import type { ComputeScoreParams, ScoringComputationOutput } from "./types";
import {
  buildAnswerMap,
  computeTimingStats,
  countAnsweredQuestions,
  pickDimensionInterpretation,
  pickScoreLevelLabel,
  resolveSelectedOption,
} from "./helpers";

function resolveLikertRawValue(
  question: ComputeScoreParams["questions"][number],
  answer: ReturnType<Map<string, ComputeScoreParams["answers"][number]>["get"]>,
  scaleMin: number,
  scaleMax: number
): number | null {
  if (!answer) return null;
  const opt = resolveSelectedOption(question, answer);
  const raw =
    opt && Number.isFinite(opt.value)
      ? opt.value
      : typeof answer.numericValue === "number" &&
          Number.isFinite(answer.numericValue)
        ? answer.numericValue
        : null;
  if (raw === null) return null;
  const clamped = Math.min(scaleMax, Math.max(scaleMin, raw));
  return question.reverseScored ? scaleMin + scaleMax - clamped : clamped;
}

export function scoreEqAssessment(
  params: ComputeScoreParams
): ScoringComputationOutput {
  const { test, scoringConfig, dimensions, questions, answers, totalElapsedSec } =
    params;
  const scaleMin = scoringConfig.scaleMin ?? 1;
  const scaleMax = scoringConfig.scaleMax ?? 5;
  const answerMap = buildAnswerMap(answers);
  const answeredCount = countAnsweredQuestions(questions, answerMap);

  let globalObjRaw = 0;
  let globalObjMax = 0;
  let globalSubjSum = 0;
  let globalSubjCount = 0;

  const dimensionScores: DimensionScoreItem[] = dimensions.map((dim) => {
    const dimQuestions = questions.filter((q) => q.dimensionCode === dim.code);
    const objQuestions = dimQuestions.filter(
      (q) => q.assessmentMode === "objective_task"
    );
    const subjQuestions = dimQuestions.filter(
      (q) => q.assessmentMode !== "objective_task"
    );

    // 1. 客观情境判断任务 (SJT: 0/1/2/3 分 * weight)
    let dimObjRaw = 0;
    let dimObjMax = 0;
    for (const q of objQuestions) {
      const weight = q.weight > 0 ? q.weight : 1;
      const optionMax =
        q.options.length > 0
          ? Math.max(...q.options.map((o) => o.value))
          : 3;
      const qMax = optionMax * weight;
      dimObjMax += qMax;
      globalObjMax += qMax;

      const selected = resolveSelectedOption(q, answerMap.get(q.id));
      if (selected) {
        const earned = selected.value * weight;
        dimObjRaw += earned;
        globalObjRaw += earned;
      }
    }

    const objectiveScore =
      dimObjMax > 0 ? Math.round((dimObjRaw / dimObjMax) * 100) : null;

    // 2. 主观自我报告量表 (5点 Likert，支持反向计分 6 - value)
    let dimSubjSum = 0;
    let dimSubjAnswered = 0;
    for (const q of subjQuestions) {
      const val = resolveLikertRawValue(
        q,
        answerMap.get(q.id),
        scaleMin,
        scaleMax
      );
      if (val !== null) {
        dimSubjSum += val;
        dimSubjAnswered += 1;
        globalSubjSum += val;
        globalSubjCount += 1;
      }
    }

    const meanScore =
      dimSubjAnswered > 0
        ? Number((dimSubjSum / dimSubjAnswered).toFixed(2))
        : undefined;
    const span = scaleMax - scaleMin;
    const subjectiveScore =
      meanScore !== undefined && span > 0
        ? Math.round(((meanScore - scaleMin) / span) * 100)
        : null;

    // 3. 主客观合成内部展示分（二者皆有时各 50%，仅有其一时取已有分）
    let normalizedScore = 0;
    if (objectiveScore !== null && subjectiveScore !== null) {
      normalizedScore = Math.round((objectiveScore + subjectiveScore) / 2);
    } else if (objectiveScore !== null) {
      normalizedScore = objectiveScore;
    } else if (subjectiveScore !== null) {
      normalizedScore = subjectiveScore;
    }

    const combinedRaw = Number(
      (dimObjRaw + (dimSubjAnswered > 0 ? dimSubjSum : 0)).toFixed(2)
    );
    const combinedMax = Number(
      (dimObjMax + subjQuestions.length * scaleMax).toFixed(2)
    );

    return {
      code: dim.code,
      name: dim.name,
      shortName: dim.shortName,
      rawScore: combinedRaw,
      maxRawScore: combinedMax,
      normalizedScore,
      meanScore,
      totalCount: dimQuestions.length,
      levelLabel: pickScoreLevelLabel(normalizedScore),
      objectiveScore,
      subjectiveScore,
      interpretation: pickDimensionInterpretation(normalizedScore, dim),
    };
  });

  const overallPercent =
    dimensionScores.length > 0
      ? Math.round(
          dimensionScores.reduce((acc, d) => acc + d.normalizedScore, 0) /
            dimensionScores.length
        )
      : 0;

  const objectivePercent =
    globalObjMax > 0 ? Math.round((globalObjRaw / globalObjMax) * 100) : 0;
  const span = scaleMax - scaleMin;
  const globalMean = globalSubjCount > 0 ? globalSubjSum / globalSubjCount : scaleMin;
  const subjectivePercent =
    globalSubjCount > 0 && span > 0
      ? Math.round(((globalMean - scaleMin) / span) * 100)
      : 0;

  const gapPoints = subjectivePercent - objectivePercent;
  let gapNote =
    "您的主观自我评估与客观情境策略判断整体较为一致，自我觉察校准度良好。";
  if (gapPoints >= 15) {
    gapNote = `您的主观自评（${subjectivePercent}%）显著高于客观情境判断任务表现（${objectivePercent}%），提示在部分高压或复杂冲突场景下，实际策略选择可能不如日常自我感觉从容（或存在社交赞许高估倾向）。`;
  } else if (gapPoints <= -15) {
    gapNote = `您的客观情境策略识别表现（${objectivePercent}%）高于主观自我评分（${subjectivePercent}%），说明您其实具备良好的情绪策略知识储备，但自我评价往往偏严格或自信不足。`;
  }

  const isEqHybrid =
    scoringConfig.scoringType === "eq_hybrid" && globalObjMax > 0;
  const objCount = questions.filter(
    (q) => q.assessmentMode === "objective_task"
  ).length;
  const subjCount = questions.length - objCount;
  const isBigFive = test.slug === "bigfive" || test.category === "personality";

  const timingStats = computeTimingStats(
    totalElapsedSec,
    questions,
    answers,
    isEqHybrid
      ? "情绪评估注重真实反应与情境理解，耗时快慢不构成任何优劣扣分。"
      : "人格自评重在贴近日常真实倾向，答题快慢不构成任何优劣扣分。"
  );

  return {
    scoringModel: isEqHybrid ? "eq_hybrid_sjt_likert_v1" : "likert_mean_v1",
    rawSummary: {
      testSlug: test.slug,
      testTitle: test.title,
      category: test.category as TestCategory,
      evidenceTier: test.evidenceTier,
      answeredCount,
      totalQuestions: questions.length,
      overallPercent,
      objectiveVsSubjectiveGap: isEqHybrid
        ? {
            objectivePercent,
            subjectivePercent,
            gapPoints,
            note: gapNote,
          }
        : null,
    },
    dimensionScores,
    difficultyBreakdown: null,
    timingStats,
    interpretationScope: isEqHybrid
      ? `本结果整合了 ${objCount} 道客观情境策略识别（SJT）与 ${subjCount} 道 5 点主观自评，仅反映当前自我觉察信念与情境策略倾向，严禁将其称为标准化商业 EQ 分数。`
      : isBigFive
        ? `本结果基于 ${questions.length} 道 IPIP-50 五点自陈量表（含官方反向计分键 6 − 原值）计算，仅呈现您在开放性、尽责性、外向性、宜人性与情绪敏感度上的相对位置，五个维度均无优劣之分，亦非临床诊断。`
        : `本结果基于 ${questions.length} 道 5 点自评量表计算，仅作个人自我觉察与反思参考，不构成任何医学或心理诊断。`,
    normativeNote: isBigFive
      ? "本站简体中文条目为非标准化译写，尚未完成跨文化翻译—回译等值校验与中国人群常模建立，不展示群体百分位排名。"
      : "暂无经过验证的中国人群常模数据（0–100 仅为内部维度加权尺度），不提供群体百分位排名，亦不可用于职场淘汰或心理临床诊断。",
    confidenceNote: isEqHybrid
      ? "主观量表容易受近期情绪与社会期许影响，情境判断测验反映“知道哪种策略更优”而非高压现场的必选动作，结合主客观差值对照阅读最有参考价值。"
      : "自陈特质分数反映一段时期内的平均行为倾向而非固化宿命，会随环境角色与生活阶段自然波动；建议结合自身不同时期的历史结果做纵向对比。",
  };
}
