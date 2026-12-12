import { describe, expect, it } from "vitest";
import {
  computeCompositeEvaluation,
  type CompositeReportInput,
} from "@/lib/scoring/composite";

function makeBaseSummary(
  slug: string,
  title: string,
  category: CompositeReportInput["rawSummary"]["category"],
  overrides: Partial<CompositeReportInput["rawSummary"]> = {}
): CompositeReportInput["rawSummary"] {
  return {
    testSlug: slug,
    testTitle: title,
    category,
    evidenceTier: "exploratory_self_developed",
    answeredCount: 10,
    totalQuestions: 10,
    ...overrides,
  };
}

describe("MindScope 跨测评每项评分与综合评价引擎", () => {
  it("空记录时返回 0/7 进度、null 综合分及 3 项首推测评", () => {
    const res = computeCompositeEvaluation([]);
    expect(res.completedCount).toBe(0);
    expect(res.totalTests).toBe(7);
    expect(res.overallCompositeScore).toBeNull();
    expect(res.overallGradeLabel).toBe("待开始评估");
    expect(res.itemEvaluations).toHaveLength(7);
    expect(res.itemEvaluations.every((i) => i.status === "pending")).toBe(true);
    expect(res.overallEvaluation.nextRecommendations).toHaveLength(3);
  });

  it("仅完成人格测评（MBTI + 大五人格）时返回人格风格画像而非高低总分", () => {
    const res = computeCompositeEvaluation([
      {
        sessionId: "s_mbti_1",
        testSlug: "mbti",
        testTitle: "MBTI 16 型人格偏好探索",
        category: "mbti",
        rawSummary: makeBaseSummary("mbti", "MBTI", "mbti", {
          mbtiCode: "INTJ",
          mbtiUncertainAxes: ["T/F"],
        }),
        dimensionScores: [],
        createdAt: "2026-12-10T10:00:00Z",
      },
      {
        sessionId: "s_big5_1",
        testSlug: "bigfive",
        testTitle: "大五人格特质评估（IPIP-50）",
        category: "personality",
        rawSummary: makeBaseSummary("bigfive", "大五人格", "personality", {
          overallPercent: 72,
        }),
        dimensionScores: [
          {
            code: "O",
            name: "开放性",
            shortName: "开放性",
            rawScore: 42,
            maxRawScore: 50,
            normalizedScore: 85,
            levelLabel: "偏高倾向",
            interpretation: "test",
          },
          {
            code: "C",
            name: "尽责性",
            shortName: "尽责性",
            rawScore: 38,
            maxRawScore: 50,
            normalizedScore: 76,
            levelLabel: "偏高倾向",
            interpretation: "test",
          },
        ],
        createdAt: "2026-12-10T11:00:00Z",
      },
    ]);

    expect(res.completedCount).toBe(2);
    expect(res.overallCompositeScore).toBeNull();
    expect(res.overallGradeLabel).toBe("人格风格画像");
    expect(res.personalityTags).toEqual(["MBTI INTJ", "开放性 85", "尽责性 76"]);
  });

  it("完成全部 7 项并按最新作答去重汇总综合分与重测次数", () => {
    const reports: CompositeReportInput[] = [
      // 认知旧作答 40% 与新作答 88%
      {
        sessionId: "s_cog_old",
        testSlug: "cognitive",
        testTitle: "多维认知能力评估",
        category: "cognitive",
        rawSummary: makeBaseSummary("cognitive", "认知", "cognitive", {
          overallAccuracyPercent: 40,
          totalCorrect: 26,
          totalQuestions: 64,
        }),
        dimensionScores: [],
        createdAt: "2026-12-01T08:00:00Z",
      },
      {
        sessionId: "s_cog_new",
        testSlug: "cognitive",
        testTitle: "多维认知能力评估",
        category: "cognitive",
        rawSummary: makeBaseSummary("cognitive", "认知", "cognitive", {
          overallAccuracyPercent: 88,
          totalCorrect: 56,
          totalQuestions: 64,
        }),
        dimensionScores: [
          {
            code: "logic",
            name: "逻辑推理",
            shortName: "逻辑",
            rawScore: 8,
            maxRawScore: 8,
            normalizedScore: 100,
            levelLabel: "高",
            interpretation: "",
          },
          {
            code: "spatial",
            name: "空间推理",
            shortName: "空间",
            rawScore: 6,
            maxRawScore: 8,
            normalizedScore: 75,
            levelLabel: "中",
            interpretation: "",
          },
        ],
        createdAt: "2026-12-11T09:00:00Z",
      },
      {
        sessionId: "s_eq_1",
        testSlug: "eq",
        testTitle: "情商与情绪能力评估",
        category: "emotional",
        rawSummary: makeBaseSummary("eq", "情商", "emotional", {
          overallPercent: 82,
          objectiveVsSubjectiveGap: {
            objectivePercent: 85,
            subjectivePercent: 80,
            gapPoints: -5,
            note: "一致",
          },
        }),
        dimensionScores: [
          {
            code: "empathy",
            name: "共情",
            shortName: "共情",
            rawScore: 45,
            maxRawScore: 50,
            normalizedScore: 90,
            levelLabel: "高",
            interpretation: "",
          },
        ],
        createdAt: "2026-12-11T10:00:00Z",
      },
      {
        sessionId: "s_mbti_1",
        testSlug: "mbti",
        testTitle: "MBTI",
        category: "mbti",
        rawSummary: makeBaseSummary("mbti", "MBTI", "mbti", {
          mbtiCode: "ENFJ",
          mbtiUncertainAxes: [],
        }),
        dimensionScores: [],
        createdAt: "2026-12-11T11:00:00Z",
      },
      {
        sessionId: "s_big5_1",
        testSlug: "bigfive",
        testTitle: "大五",
        category: "personality",
        rawSummary: makeBaseSummary("bigfive", "大五", "personality", {
          overallPercent: 78,
        }),
        dimensionScores: [
          {
            code: "A",
            name: "宜人性",
            shortName: "宜人",
            rawScore: 44,
            maxRawScore: 50,
            normalizedScore: 88,
            levelLabel: "高",
            interpretation: "",
          },
        ],
        createdAt: "2026-12-11T12:00:00Z",
      },
      {
        sessionId: "s_phq_1",
        testSlug: "phq9",
        testTitle: "PHQ-9",
        category: "screening",
        rawSummary: makeBaseSummary("phq9", "PHQ-9", "screening", {
          screening: {
            totalScore: 0,
            maxScore: 27,
            referenceBand: "0–4 分：极轻微关注区间",
            referenceBandNote: "仅参考",
            timeframeLabel: "过去两周",
            selfHarmFlag: false,
            supportNotice: "",
          },
        }),
        dimensionScores: [],
        createdAt: "2026-12-11T13:00:00Z",
      },
      {
        sessionId: "s_gad_1",
        testSlug: "gad7",
        testTitle: "GAD-7",
        category: "screening",
        rawSummary: makeBaseSummary("gad7", "GAD-7", "screening", {
          screening: {
            totalScore: 0,
            maxScore: 21,
            referenceBand: "0–4 分：极轻微关注区间",
            referenceBandNote: "仅参考",
            timeframeLabel: "过去两周",
            selfHarmFlag: false,
            supportNotice: "",
          },
        }),
        dimensionScores: [],
        createdAt: "2026-12-11T14:00:00Z",
      },
      {
        sessionId: "s_pss_1",
        testSlug: "pss",
        testTitle: "PSS-10",
        category: "screening",
        rawSummary: makeBaseSummary("pss", "PSS-10", "screening", {
          screening: {
            totalScore: 8,
            maxScore: 40,
            referenceBand: null,
            referenceBandNote: "无临床分界",
            timeframeLabel: "过去一个月",
            selfHarmFlag: false,
            supportNotice: "",
          },
        }),
        dimensionScores: [],
        createdAt: "2026-12-11T15:00:00Z",
      },
    ];

    const res = computeCompositeEvaluation(reports);
    expect(res.completedCount).toBe(7);
    expect(res.cognitiveIndex).toBe(88);
    expect(res.eqIndex).toBe(82);
    expect(res.wellbeingIndex).toBe(93);
    expect(res.overallCompositeScore).toBe(88);
    expect(res.overallGradeLabel).toBe("综合表现优秀");
    expect(res.overallEvaluation.nextRecommendations).toHaveLength(0);

    const cogItem = res.itemEvaluations.find((i) => i.slug === "cognitive");
    expect(cogItem?.attemptCount).toBe(2);
    expect(cogItem?.latestSessionId).toBe("s_cog_new");
  });

  it("PHQ-9 触发 selfHarmFlag 时强制开启安全关怀预警并置顶 12356 热线", () => {
    const res = computeCompositeEvaluation([
      {
        sessionId: "s_phq_alert",
        testSlug: "phq9",
        testTitle: "PHQ-9",
        category: "screening",
        rawSummary: makeBaseSummary("phq9", "PHQ-9", "screening", {
          screening: {
            totalScore: 14,
            maxScore: 27,
            referenceBand: "10–14 分：中度关注区间",
            referenceBandNote: "仅参考",
            timeframeLabel: "过去两周",
            selfHarmFlag: true,
            supportNotice: "请拨打 12356",
          },
        }),
        dimensionScores: [],
        createdAt: "2026-12-12T10:00:00Z",
      },
    ]);

    expect(res.selfHarmAttention).toBe(true);
    const phqItem = res.itemEvaluations.find((i) => i.slug === "phq9");
    expect(phqItem?.ratingLabel).toBe("需立即关注");
    expect(phqItem?.oneLineSummary).toContain("12356");
    expect(res.overallEvaluation.watchouts[0]).toContain("12356");
  });
});
