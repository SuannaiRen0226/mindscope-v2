import { describe, expect, it } from "vitest";
import { phq9Test } from "@/data/tests/phq9";
import { gad7Test } from "@/data/tests/gad7";
import { pssTest } from "@/data/tests/pss";
import { computeAssessmentScore } from "@/lib/scoring";
import { generateDeterministicReport } from "@/lib/ai/fallback";
import { checkAiOutputGuardrails } from "@/lib/ai/guardrails";
import {
  __resetRateLimitsForTests,
  checkRateLimit,
} from "@/lib/ai/rate-limit";
import { deterministicShuffleOptions } from "@/lib/psychometrics/shuffle";
import {
  analyzeVersionPsychometrics,
  cronbachAlpha,
  MIN_SAMPLE_N,
  type DeidentifiedResponseRow,
  type PsychometricQuestionSpec,
} from "@/lib/psychometrics/stats";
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
    id: `${def.slug}_q_${idx + 1}`,
    dimensionCode: q.dimensionCode,
    questionType: q.questionType,
    assessmentMode: q.assessmentMode,
    difficulty: q.difficulty ?? null,
    reverseScored: Boolean(q.reverseScored),
    weight: q.weight ?? 1,
    options: q.options.map((o, oIdx) => ({
      id: `${def.slug}_q_${idx + 1}_opt_${oIdx + 1}`,
      label: o.label,
      text: o.text,
      value: o.value,
      pole: o.pole ?? null,
      isCorrect: Boolean(o.isCorrect),
    })),
  }));

  return { dimensions, questions };
}

describe("MindScope v2.1 筛查计分、安全护栏与心理测量学引擎", () => {
  it("PHQ-9 计分准确并在第 9 题 > 0 时触发危机求助标记与 12356 提示", () => {
    const { dimensions, questions } = buildScoringInputs(phq9Test);
    // 前 8 题选 1 分，第 9 题选 2 分 -> 总分 10 分（中度关注区间 + selfHarmFlag=true）
    const answers: ScoringAnswerInput[] = questions.map((q, idx) => {
      const targetVal = idx === 8 ? 2 : 1;
      const opt = q.options.find((o) => o.value === targetVal)!;
      return { questionId: q.id, selectedOptionId: opt.id, reactionTimeMs: 2500 };
    });

    const out = computeAssessmentScore({
      test: {
        slug: phq9Test.slug,
        title: phq9Test.title,
        category: phq9Test.category,
        evidenceTier: phq9Test.evidenceTier,
      },
      scoringConfig: phq9Test.scoringConfig,
      dimensions,
      questions,
      answers,
      totalElapsedSec: 90,
    });

    expect(out.scoringModel).toBe("screening_sum");
    expect(out.rawSummary.screening?.totalScore).toBe(10);
    expect(out.rawSummary.screening?.maxScore).toBe(27);
    expect(out.rawSummary.screening?.referenceBand).toContain("10–14");
    expect(out.rawSummary.screening?.selfHarmFlag).toBe(true);
    expect(out.rawSummary.screening?.supportNotice).toContain("12356");

    const fallback = generateDeterministicReport({
      testSlug: phq9Test.slug,
      testTitle: phq9Test.title,
      theoreticalBasis: phq9Test.theoreticalBasis,
      limitations: phq9Test.limitations,
      rawSummary: out.rawSummary,
      dimensionScores: out.dimensionScores,
      difficultyBreakdown: out.difficultyBreakdown,
      timingStats: out.timingStats,
      interpretationScope: out.interpretationScope,
      normativeNote: out.normativeNote,
      confidenceNote: out.confidenceNote,
    });
    expect(fallback.overview).toContain("12356");
    expect(checkAiOutputGuardrails(fallback)).toHaveLength(0);
  });

  it("GAD-7 正确计算 0–21 总分并映射 5/10/15 文献参考分界", () => {
    const { dimensions, questions } = buildScoringInputs(gad7Test);
    // 7 题全选 2 分 -> 总分 14（10–14 区间）
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      const opt = q.options.find((o) => o.value === 2)!;
      return { questionId: q.id, selectedOptionId: opt.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: gad7Test.slug,
        title: gad7Test.title,
        category: gad7Test.category,
        evidenceTier: gad7Test.evidenceTier,
      },
      scoringConfig: gad7Test.scoringConfig,
      dimensions,
      questions,
      answers,
      totalElapsedSec: 60,
    });

    expect(out.rawSummary.screening?.totalScore).toBe(14);
    expect(out.rawSummary.screening?.maxScore).toBe(21);
    expect(out.rawSummary.screening?.referenceBand).toContain("10–14");
    expect(out.rawSummary.screening?.selfHarmFlag).toBe(false);
  });

  it("PSS-10 自动翻转 4/5/7/8 反向题且严格不输出临床分界", () => {
    const { dimensions, questions } = buildScoringInputs(pssTest);
    // 10 题全选 4（总是）：6 道正向题各 4 分 = 24，4 道反向题各 0 分 = 0 -> 总分 24
    const answers: ScoringAnswerInput[] = questions.map((q) => {
      const opt = q.options.find((o) => o.value === 4)!;
      return { questionId: q.id, selectedOptionId: opt.id };
    });

    const out = computeAssessmentScore({
      test: {
        slug: pssTest.slug,
        title: pssTest.title,
        category: pssTest.category,
        evidenceTier: pssTest.evidenceTier,
      },
      scoringConfig: pssTest.scoringConfig,
      dimensions,
      questions,
      answers,
      totalElapsedSec: 80,
    });

    expect(out.rawSummary.screening?.totalScore).toBe(24);
    expect(out.rawSummary.screening?.maxScore).toBe(40);
    expect(out.rawSummary.screening?.referenceBand).toBeNull();
    // 确保题干不含剧透字样
    expect(pssTest.questions.every((q) => !q.prompt.includes("反向题"))).toBe(true);
  });

  it("确定性选项洗牌可复现、保留 originalLabel 且不打乱有序量表", () => {
    const opts = [
      { id: "o1", label: "A", text: "一", sortOrder: 1 },
      { id: "o2", label: "B", text: "二", sortOrder: 2 },
      { id: "o3", label: "C", text: "三", sortOrder: 3 },
      { id: "o4", label: "D", text: "四", sortOrder: 4 },
    ];

    const run1 = deterministicShuffleOptions(opts, "sess_abc", "q_01", "cognitive_mcq");
    const run2 = deterministicShuffleOptions(opts, "sess_abc", "q_01", "cognitive_mcq");
    expect(run1.map((o) => o.id)).toEqual(run2.map((o) => o.id));
    expect(run1.map((o) => o.label)).toEqual(["A", "B", "C", "D"]);
    expect(new Set(run1.map((o) => o.originalLabel))).toEqual(
      new Set(["A", "B", "C", "D"])
    );

    // Likert 与筛查量表必须保持原序
    const likert = deterministicShuffleOptions(opts, "sess_abc", "q_02", "likert_5");
    expect(likert.map((o) => o.id)).toEqual(["o1", "o2", "o3", "o4"]);
    const screening = deterministicShuffleOptions(opts, "sess_abc", "q_03", "single_choice");
    expect(screening.map((o) => o.id)).toEqual(["o1", "o2", "o3", "o4"]);
  });

  it("AI 后置安全护栏拦截越界断言并放行合规免责声明", () => {
    const badHits1 = checkAiOutputGuardrails({ overview: "你的智商约为 128，超过了 92% 的人。" });
    expect(badHits1.length).toBeGreaterThanOrEqual(2);

    const badHits2 = checkAiOutputGuardrails({ overview: "据此结果你确诊为中度抑郁症。" });
    expect(badHits2.some((h) => h.id === "diagnosis")).toBe(true);

    const safeHits = checkAiOutputGuardrails({
      overview:
        "本测评不换算智商，不提供群体百分位排名，不作任何心理疾病诊断，仅供个人反思。",
    });
    expect(safeHits).toHaveLength(0);
  });

  it("滑动窗口速率限制器正确拦截超额请求并在窗口过期后恢复", () => {
    __resetRateLimitsForTests();
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) {
      expect(checkRateLimit("user_1", { now: t0 + i * 100 }).allowed).toBe(true);
    }
    const blocked = checkRateLimit("user_1", { now: t0 + 2000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // 61 秒后窗口释放
    expect(checkRateLimit("user_1", { now: t0 + 61_000 }).allowed).toBe(true);
  });

  it("实证统计引擎严守 N < 30 门禁，达到 N = 30 时输出真实 Cronbach's α 与 r_it", () => {
    const qSpecs: PsychometricQuestionSpec[] = [1, 2, 3].map((idx) => ({
      id: `q${idx}`,
      sortOrder: idx,
      dimensionCode: "d1",
      assessmentMode: "self_report",
      reverseScored: false,
      scaleMin: 1,
      scaleMax: 5,
      options: [1, 2, 3, 4, 5].map((v) => ({
        id: `q${idx}_v${v}`,
        value: v,
        isCorrect: false,
      })),
    }));

    const buildRows = (count: number): DeidentifiedResponseRow[] =>
      Array.from({ length: count }, (_, i) => {
        const base = (i % 5) + 1;
        return {
          answers: {
            q1: { selectedOptionId: `q1_v${base}`, reactionTimeMs: 1200 },
            q2: {
              selectedOptionId: `q2_v${Math.min(5, Math.max(1, base + (i % 2 === 0 ? 0 : 1) - (base === 5 ? 1 : 0)))}`,
              reactionTimeMs: 1500,
            },
            q3: { selectedOptionId: `q3_v${base}`, reactionTimeMs: 1400 },
          },
        };
      });

    const locked = analyzeVersionPsychometrics(qSpecs, buildRows(MIN_SAMPLE_N - 1));
    expect(locked.status).toBe("INSUFFICIENT_SAMPLE");
    expect(locked.n).toBe(29);

    const unlocked = analyzeVersionPsychometrics(qSpecs, buildRows(MIN_SAMPLE_N));
    expect(unlocked.status).toBe("OK");
    if (unlocked.status === "OK") {
      expect(unlocked.n).toBe(30);
      expect(unlocked.overallCronbachAlpha).not.toBeNull();
      expect(unlocked.overallCronbachAlpha!).toBeGreaterThan(0.8);
      expect(unlocked.items[0].correctedItemTotalR).not.toBeNull();
    }

    // 直接核对完美相关矩阵的 alpha = 1
    expect(cronbachAlpha([[1, 1, 1], [3, 3, 3], [5, 5, 5]])).toBeCloseTo(1, 6);
  });
});
