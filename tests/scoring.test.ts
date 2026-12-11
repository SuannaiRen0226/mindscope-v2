import { describe, expect, it } from "vitest";
import { cognitiveTest } from "@/data/tests/cognitive";
import { eqTest } from "@/data/tests/eq";
import { mbtiTest } from "@/data/tests/mbti";
import type { SeedTestDefinition } from "@/data/tests/types";
import { computeAssessmentScore } from "@/lib/scoring";
import type {
  ScoringAnswerInput,
  ScoringQuestionInput,
} from "@/lib/scoring/types";
import { generateAssessmentReportAnalysis } from "@/lib/ai/provider";
import { aiReportSectionsSchema } from "@/lib/ai/prompt";

function toScoringQuestions(def: SeedTestDefinition): ScoringQuestionInput[] {
  return def.questions.map((q, qIdx) => ({
    id: `${def.slug}_q_${qIdx + 1}`,
    dimensionCode: q.dimensionCode,
    secondaryDimensionCode: q.secondaryDimensionCode ?? null,
    questionType: q.questionType,
    assessmentMode: q.assessmentMode,
    difficulty: q.difficulty ?? null,
    reverseScored: q.reverseScored ?? false,
    weight: q.weight ?? 1,
    options: q.options.map((o) => ({
      id: `${def.slug}_q_${qIdx + 1}_${o.label}`,
      label: o.label,
      text: o.text,
      value: o.value,
      pole: o.pole ?? null,
      isCorrect: o.isCorrect ?? false,
    })),
  }));
}

describe("题库结构完整性校验", () => {
  it("七大测评题量与正确选项约束准确无误", () => {
    expect(cognitiveTest.questions).toHaveLength(64);
    for (const q of cognitiveTest.questions) {
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
    }

    expect(eqTest.questions).toHaveLength(40);
    const objEq = eqTest.questions.filter((q) => q.assessmentMode === "objective_task");
    const subjEq = eqTest.questions.filter((q) => q.assessmentMode === "self_report");
    expect(objEq).toHaveLength(20);
    expect(subjEq).toHaveLength(20);
    expect(subjEq.some((q) => q.reverseScored)).toBe(true);

    expect(mbtiTest.questions).toHaveLength(60);
    for (const q of mbtiTest.questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      for (const o of q.options) {
        expect(o.pole).toBeTruthy();
      }
    }
  });
});

describe("认知能力评估确定性计分", () => {
  const questions = toScoringQuestions(cognitiveTest);

  it("全对时返回 100% 准确率与三层难度 100%", () => {
    const answers: ScoringAnswerInput[] = questions.map((q, idx) => ({
      questionId: q.id,
      selectedOptionId: q.options.find((o) => o.isCorrect)!.id,
      reactionTimeMs: 4000 + idx * 100,
    }));

    const out = computeAssessmentScore({
      test: {
        slug: cognitiveTest.slug,
        title: cognitiveTest.title,
        category: cognitiveTest.category,
        evidenceTier: cognitiveTest.evidenceTier,
      },
      scoringConfig: cognitiveTest.scoringConfig,
      dimensions: cognitiveTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 320,
    });

    expect(out.rawSummary.overallAccuracyPercent).toBe(100);
    expect(out.rawSummary.totalCorrect).toBe(64);
    expect(out.dimensionScores.every((d) => d.normalizedScore === 100)).toBe(true);
    expect(out.difficultyBreakdown?.every((b) => b.accuracyPercent === 100)).toBe(true);
    expect(out.timingStats.totalElapsedSec).toBe(320);
    expect(out.timingStats.averageSecPerQuestion).toBe(5);
    expect(out.timingStats.fastestSec).toBe(4);
    expect(out.timingStats.slowestSec).toBe(10.3);
  });

  it("全错时返回 0% 且各难度层准确率为 0%", () => {
    const answers: ScoringAnswerInput[] = questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: q.options.find((o) => !o.isCorrect)!.id,
    }));

    const out = computeAssessmentScore({
      test: {
        slug: cognitiveTest.slug,
        title: cognitiveTest.title,
        category: cognitiveTest.category,
        evidenceTier: cognitiveTest.evidenceTier,
      },
      scoringConfig: cognitiveTest.scoringConfig,
      dimensions: cognitiveTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 160,
    });

    expect(out.rawSummary.overallAccuracyPercent).toBe(0);
    expect(out.rawSummary.totalCorrect).toBe(0);
    expect(out.dimensionScores.every((d) => d.normalizedScore === 0)).toBe(true);
    expect(out.difficultyBreakdown?.every((b) => b.accuracyPercent === 0)).toBe(true);
  });

  it("部分缺失作答容错与难度梯度拆分精确", () => {
    // 仅答对全部 basic 题，medium/hard 缺答或错答
    const answers: ScoringAnswerInput[] = questions
      .filter((q) => q.difficulty === "basic")
      .map((q) => ({
        questionId: q.id,
        selectedOptionId: q.options.find((o) => o.isCorrect)!.id,
      }));

    const out = computeAssessmentScore({
      test: {
        slug: cognitiveTest.slug,
        title: cognitiveTest.title,
        category: cognitiveTest.category,
        evidenceTier: cognitiveTest.evidenceTier,
      },
      scoringConfig: cognitiveTest.scoringConfig,
      dimensions: cognitiveTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 96,
    });

    expect(out.rawSummary.answeredCount).toBe(16);
    expect(out.rawSummary.totalCorrect).toBe(16);
    expect(out.rawSummary.overallAccuracyPercent).toBe(25);
    const basic = out.difficultyBreakdown?.find((d) => d.difficulty === "basic");
    const medium = out.difficultyBreakdown?.find((d) => d.difficulty === "medium");
    expect(basic?.accuracyPercent).toBe(100);
    expect(medium?.accuracyPercent).toBe(0);
  });
});

describe("情商与情绪能力反向计分与主客观偏差", () => {
  const questions = toScoringQuestions(eqTest);

  it("反向计分题正确翻转（选5计1，选1计5）并识别高估偏差", () => {
    // 客观题全选 0 分最差选项；主观题正向全选 5、反向全选 1（实际均为最高自评 5 分 -> 100%）
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      if (q.assessmentMode === "objective_task") {
        const worst = [...q.options].sort((a, b) => a.value - b.value)[0];
        return { questionId: q.id, selectedOptionId: worst.id };
      }
      const targetVal = q.reverseScored ? 1 : 5;
      const picked = q.options.find((o) => o.value === targetVal)!;
      return { questionId: q.id, selectedOptionId: picked.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: eqTest.slug,
        title: eqTest.title,
        category: eqTest.category,
        evidenceTier: eqTest.evidenceTier,
      },
      scoringConfig: eqTest.scoringConfig,
      dimensions: eqTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 300,
    });

    const gap = out.rawSummary.objectiveVsSubjectiveGap;
    expect(gap).toBeTruthy();
    expect(gap?.objectivePercent).toBe(0);
    expect(gap?.subjectivePercent).toBe(100);
    expect(gap?.gapPoints).toBe(100);
    expect(gap?.note).toContain("显著高于");
    // 每个维度 meanScore 应为 5, objectiveScore 0, subjectiveScore 100, normalized 50
    for (const d of out.dimensionScores) {
      expect(d.meanScore).toBe(5);
      expect(d.objectiveScore).toBe(0);
      expect(d.subjectiveScore).toBe(100);
      expect(d.normalizedScore).toBe(50);
    }
  });

  it("客观表现高而自评极低（反向题选5计1）触发自我苛责提醒", () => {
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      if (q.assessmentMode === "objective_task") {
        const best = [...q.options].sort((a, b) => b.value - a.value)[0];
        return { questionId: q.id, selectedOptionId: best.id };
      }
      // 主观自评反向题故意选 5（折算1），正向题选 1
      const targetVal = q.reverseScored ? 5 : 1;
      const picked = q.options.find((o) => o.value === targetVal)!;
      return { questionId: q.id, selectedOptionId: picked.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: eqTest.slug,
        title: eqTest.title,
        category: eqTest.category,
        evidenceTier: eqTest.evidenceTier,
      },
      scoringConfig: eqTest.scoringConfig,
      dimensions: eqTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 300,
    });

    const gap = out.rawSummary.objectiveVsSubjectiveGap;
    expect(gap?.objectivePercent).toBe(100);
    expect(gap?.subjectivePercent).toBe(0);
    expect(gap?.gapPoints).toBe(-100);
    expect(gap?.note).toContain("高于主观自我评分");
  });

  it("部分缺失选项不会产生 NaN", () => {
    const partialAnswers: ScoringAnswerInput[] = questions
      .slice(0, 6)
      .map((q) => ({
        questionId: q.id,
        selectedOptionId: q.options[0].id,
      }));

    const out = computeAssessmentScore({
      test: {
        slug: eqTest.slug,
        title: eqTest.title,
        category: eqTest.category,
        evidenceTier: eqTest.evidenceTier,
      },
      scoringConfig: eqTest.scoringConfig,
      dimensions: eqTest.dimensions,
      questions,
      answers: partialAnswers,
      totalElapsedSec: 60,
    });

    expect(Number.isNaN(out.rawSummary.overallPercent)).toBe(false);
    for (const d of out.dimensionScores) {
      expect(Number.isNaN(d.normalizedScore)).toBe(false);
    }
  });
});

describe("MBTI 连续谱与中间临界区识别", () => {
  const questions = toScoringQuestions(mbtiTest);

  it("典型单极偏向准确生成四字母编码且无不确定轴", () => {
    const targetPoles: Record<string, string> = {
      EI: "E",
      SN: "N",
      TF: "T",
      JP: "J",
    };

    const answers: ScoringAnswerInput[] = questions.map((q) => {
      const wantPole = targetPoles[q.dimensionCode];
      const opt = q.options
        .filter((o) => o.pole === wantPole)
        .sort((a, b) => b.value - a.value)[0];
      return { questionId: q.id, selectedOptionId: opt.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: mbtiTest.slug,
        title: mbtiTest.title,
        category: mbtiTest.category,
        evidenceTier: mbtiTest.evidenceTier,
      },
      scoringConfig: mbtiTest.scoringConfig,
      dimensions: mbtiTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 400,
    });

    expect(out.rawSummary.mbtiCode).toBe("ENTJ");
    expect(out.rawSummary.mbtiUncertainAxes).toEqual([]);
    expect(out.dimensionScores.every((d) => !d.uncertainZone)).toBe(true);
  });

  it("精确 50%/50% 与 45%-55% 临界区识别并记录不确定提示", () => {
    // 每轴 15 题：前 7 题选左极 value=2，接着 7 题选右极 value=2，第 15 题选 middle 等分 -> 精确 50%/50%
    const perDimCounter: Record<string, number> = {};
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      const idx = perDimCounter[q.dimensionCode] ?? 0;
      perDimCounter[q.dimensionCode] = idx + 1;
      const poleLeft = q.dimensionCode[0];
      const poleRight = q.dimensionCode[1];
      const middleOpt = q.options.find((o) => o.pole === "middle");
      const opt =
        idx >= 14 && middleOpt
          ? middleOpt
          : q.options.find(
              (o) =>
                o.pole === (idx < 7 ? poleLeft : poleRight) && o.value === 2
            )!;
      return { questionId: q.id, selectedOptionId: opt.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: mbtiTest.slug,
        title: mbtiTest.title,
        category: mbtiTest.category,
        evidenceTier: mbtiTest.evidenceTier,
      },
      scoringConfig: mbtiTest.scoringConfig,
      dimensions: mbtiTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 250,
    });

    expect(out.rawSummary.mbtiUncertainAxes).toEqual(["E/I", "S/N", "T/F", "J/P"]);
    expect(out.dimensionScores.every((d) => d.leftPercent === 50 && d.uncertainZone)).toBe(true);
    expect(out.confidenceNote).toContain("45%–55%");
  });

  it("完全未作答时容错返回 50%/50% 且标记全部轴为不确定区", () => {
    const out = computeAssessmentScore({
      test: {
        slug: mbtiTest.slug,
        title: mbtiTest.title,
        category: mbtiTest.category,
        evidenceTier: mbtiTest.evidenceTier,
      },
      scoringConfig: mbtiTest.scoringConfig,
      dimensions: mbtiTest.dimensions,
      questions,
      answers: [],
      totalElapsedSec: 0,
    });

    expect(out.rawSummary.answeredCount).toBe(0);
    expect(out.rawSummary.mbtiUncertainAxes).toHaveLength(4);
  });
});

describe("AI 分析降级引擎完整性校验", () => {
  it("无 AI_API_KEY 时无缝降级生成合法 8 段式报告", async () => {
    const oldKey = process.env.AI_API_KEY;
    delete process.env.AI_API_KEY;

    const questions = toScoringQuestions(cognitiveTest);
    const answers: ScoringAnswerInput[] = questions.map((q, idx) => ({
      questionId: q.id,
      selectedOptionId:
        idx % 2 === 0
          ? q.options.find((o) => o.isCorrect)!.id
          : q.options.find((o) => !o.isCorrect)!.id,
    }));

    const scoreOut = computeAssessmentScore({
      test: {
        slug: cognitiveTest.slug,
        title: cognitiveTest.title,
        category: cognitiveTest.category,
        evidenceTier: cognitiveTest.evidenceTier,
      },
      scoringConfig: cognitiveTest.scoringConfig,
      dimensions: cognitiveTest.dimensions,
      questions,
      answers,
      totalElapsedSec: 420,
    });

    const report = await generateAssessmentReportAnalysis({
      testSlug: cognitiveTest.slug,
      testTitle: cognitiveTest.title,
      theoreticalBasis: cognitiveTest.theoreticalBasis,
      limitations: cognitiveTest.limitations,
      ...scoreOut,
    });

    if (oldKey !== undefined) process.env.AI_API_KEY = oldKey;

    expect(report.provider).toBe("deterministic_fallback");
    expect(report.sections.dimensionAnalyses).toHaveLength(8);
    expect(aiReportSectionsSchema.safeParse(report.sections).success).toBe(true);
  });
});
