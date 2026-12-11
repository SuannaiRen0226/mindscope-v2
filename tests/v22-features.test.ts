import { describe, expect, it } from "vitest";
import { bigfiveTest } from "@/data/tests/bigfive";
import { mbtiTest } from "@/data/tests/mbti";
import { SEED_TESTS } from "@/data/tests";
import { computeAssessmentScore } from "@/lib/scoring";
import { generateDeterministicReport } from "@/lib/ai/fallback";
import { checkAiOutputGuardrails } from "@/lib/ai/guardrails";
import { APP_VERSION } from "@/lib/version";
import type { SeedTestDefinition } from "@/data/tests/types";
import type {
  ScoringAnswerInput,
  ScoringDimensionInput,
  ScoringQuestionInput,
} from "@/lib/scoring/types";

function buildScoringInputs(def: SeedTestDefinition) {
  const dimensions: ScoringDimensionInput[] = def.dimensions.map((d) => ({
    code: d.code,
    name: d.name,
    shortName: d.shortName,
    description: d.description,
    interpretationLow: d.interpretationLow,
    interpretationMid: d.interpretationMid,
    interpretationHigh: d.interpretationHigh,
    poleLeft: d.poleLeft ?? null,
    poleRight: d.poleRight ?? null,
  }));

  const questions: ScoringQuestionInput[] = def.questions.map((q, idx) => ({
    id: `${def.slug}_v22_q_${idx + 1}`,
    dimensionCode: q.dimensionCode,
    questionType: q.questionType,
    assessmentMode: q.assessmentMode,
    difficulty: q.difficulty ?? null,
    reverseScored: Boolean(q.reverseScored),
    weight: q.weight ?? 1,
    options: q.options.map((o, oIdx) => ({
      id: `${def.slug}_v22_q_${idx + 1}_opt_${oIdx + 1}`,
      label: o.label,
      text: o.text,
      value: o.value,
      pole: o.pole ?? null,
      isCorrect: Boolean(o.isCorrect),
    })),
  }));

  return { dimensions, questions };
}

describe("MindScope v2.2.0 大五人格 IPIP-50、MBTI 中间极与全局一致性", () => {
  it("全局版本号为 2.2.0 且题库总计 7 套 240 题", () => {
    expect(APP_VERSION).toBe("2.2.0");
    expect(SEED_TESTS).toHaveLength(7);
    const total = SEED_TESTS.reduce((acc, t) => acc + t.questions.length, 0);
    expect(total).toBe(240);
  });

  it("Big Five IPIP-50 正反向计分与确定性报告通过护栏且无主客观差值字段", () => {
    expect(bigfiveTest.questions).toHaveLength(50);
    expect(bigfiveTest.dimensions).toHaveLength(5);

    const { dimensions, questions } = buildScoringInputs(bigfiveTest);
    // 正向全选 5、反向全选 1 -> 五维均值皆为 5.0（100 分）
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      const targetVal = q.reverseScored ? 1 : 5;
      const opt = q.options.find((o) => o.value === targetVal)!;
      return { questionId: q.id, selectedOptionId: opt.id, reactionTimeMs: 1800 };
    });

    const scoreOut = computeAssessmentScore({
      test: {
        slug: bigfiveTest.slug,
        title: bigfiveTest.title,
        category: bigfiveTest.category,
        evidenceTier: bigfiveTest.evidenceTier,
      },
      scoringConfig: bigfiveTest.scoringConfig,
      dimensions,
      questions,
      answers,
      totalElapsedSec: 180,
    });

    expect(scoreOut.scoringModel).toBe("likert_mean_v1");
    expect(scoreOut.rawSummary.objectiveVsSubjectiveGap).toBeNull();
    expect(scoreOut.rawSummary.overallPercent).toBe(100);
    expect(scoreOut.dimensionScores).toHaveLength(5);
    expect(scoreOut.dimensionScores.every((d) => d.normalizedScore === 100)).toBe(true);

    const report = generateDeterministicReport({
      testSlug: bigfiveTest.slug,
      testTitle: bigfiveTest.title,
      theoreticalBasis: bigfiveTest.theoreticalBasis,
      limitations: bigfiveTest.limitations,
      ...scoreOut,
    });
    expect(report.dimensionAnalyses).toHaveLength(5);
    expect(report.overview).toContain("大五人格");
    expect(checkAiOutputGuardrails(report)).toHaveLength(0);
  });

  it("MBTI 新增中立 option (pole: middle) 将权重对半均分给左右极", () => {
    const { dimensions, questions } = buildScoringInputs(mbtiTest);
    const middleQs = questions.filter((q) =>
      q.options.some((o) => o.pole === "middle")
    );
    expect(middleQs).toHaveLength(20);

    const answers: ScoringAnswerInput[] = middleQs.map((q) => ({
      questionId: q.id,
      selectedOptionId: q.options.find((o) => o.pole === "middle")!.id,
    }));

    const out = computeAssessmentScore({
      test: {
        slug: mbtiTest.slug,
        title: mbtiTest.title,
        category: mbtiTest.category,
        evidenceTier: mbtiTest.evidenceTier,
      },
      scoringConfig: mbtiTest.scoringConfig,
      dimensions,
      questions: middleQs,
      answers,
      totalElapsedSec: 60,
    });

    expect(out.rawSummary.mbtiUncertainAxes).toEqual(["E/I", "S/N", "T/F", "J/P"]);
    expect(out.dimensionScores.every((d) => d.leftPercent === 50)).toBe(true);
  });
});
