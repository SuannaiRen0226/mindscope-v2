import type { DimensionScoreItem, RawSummaryData } from "@/types/assessment";

export interface CompositeReportInput {
  sessionId: string;
  testSlug: string;
  testTitle: string;
  category: string;
  versionNumber?: number;
  rawSummary: RawSummaryData;
  dimensionScores: DimensionScoreItem[];
  createdAt: string | Date;
}

export interface CompositeItemEvaluation {
  slug: string;
  title: string;
  section: string;
  status: "completed" | "pending";
  attemptCount: number;
  latestSessionId: string | null;
  latestCompletedAt: string | null;
  displayScore: string;
  subLabel: string;
  /** 0-100 内部量化参考尺度；MBTI 等纯偏好分型与未测项为 null */
  normalizedIndex: number | null;
  ratingLabel: string;
  oneLineSummary: string;
  selfHarmFlag: boolean;
}

export interface CompositeRecommendation {
  slug: string;
  title: string;
  reason: string;
}

export interface CompositeEvaluation {
  completedCount: number;
  totalTests: number;
  completionPercent: number;
  cognitiveIndex: number | null;
  eqIndex: number | null;
  wellbeingIndex: number | null;
  personalityTags: string[];
  overallCompositeScore: number | null;
  overallGradeLabel: string;
  selfHarmAttention: boolean;
  itemEvaluations: CompositeItemEvaluation[];
  overallEvaluation: {
    headline: string;
    strengths: string[];
    watchouts: string[];
    nextRecommendations: CompositeRecommendation[];
    methodologyNote: string;
  };
}

interface CatalogItemSpec {
  slug: string;
  title: string;
  section: string;
  recommendReason: string;
}

const CATALOG_ORDER: CatalogItemSpec[] = [
  {
    slug: "cognitive",
    title: "多维认知能力评估",
    section: "思维与认知",
    recommendReason: "补充 8 维客观思维与工作记忆表现基线",
  },
  {
    slug: "mbti",
    title: "MBTI 16 型人格偏好探索",
    section: "人格偏好",
    recommendReason: "定位能量、认知、决策与生活节奏四组偏好方向",
  },
  {
    slug: "bigfive",
    title: "大五人格特质评估（IPIP-50）",
    section: "人格偏好",
    recommendReason: "用学术五因素连续光谱补齐外向性、开放性与尽责性画像",
  },
  {
    slug: "eq",
    title: "情商与情绪能力评估",
    section: "情绪与状态",
    recommendReason: "对比客观情绪策略判断（SJT）与主观自我信念差异",
  },
  {
    slug: "phq9",
    title: "抑郁情绪筛查（PHQ-9）",
    section: "情绪与状态",
    recommendReason: "检视近两周心情低落与精力睡眠状态的自我觉察",
  },
  {
    slug: "gad7",
    title: "焦虑情绪筛查（GAD-7）",
    section: "情绪与状态",
    recommendReason: "追踪近两周紧张担忧、思虑过载与放松难度",
  },
  {
    slug: "pss",
    title: "压力感受自评（PSS-10）",
    section: "情绪与状态",
    recommendReason: "评估近一月生活失控感与高压应对效能感",
  },
];

function toIsoString(val: string | Date): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function toTimestamp(val: string | Date): number {
  return val instanceof Date ? val.getTime() : new Date(val).getTime();
}

function getScreeningCalmnessLabel(calmness: number): string {
  if (calmness >= 80) return "状态平稳";
  if (calmness >= 60) return "轻度波动关注";
  if (calmness >= 40) return "中度负担提示";
  return "建议积极调节与支持";
}

function getGradeLabel(
  score: number | null,
  completedCount: number
): string {
  if (completedCount === 0) return "待开始评估";
  if (score === null) return "人格风格画像";
  if (score >= 80) return "综合表现优秀";
  if (score >= 65) return "状态稳健均衡";
  if (score >= 50) return "发展空间清晰";
  return "建议重点关注";
}

function evaluateSingleItem(
  spec: CatalogItemSpec,
  latest: CompositeReportInput | null,
  attemptCount: number
): CompositeItemEvaluation {
  if (!latest) {
    return {
      slug: spec.slug,
      title: spec.title,
      section: spec.section,
      status: "pending",
      attemptCount: 0,
      latestSessionId: null,
      latestCompletedAt: null,
      displayScore: "未完成",
      subLabel: "待测评",
      normalizedIndex: null,
      ratingLabel: "待开始",
      oneLineSummary: spec.recommendReason,
      selfHarmFlag: false,
    };
  }

  const completedAt = toIsoString(latest.createdAt);
  const { rawSummary, dimensionScores } = latest;
  const sortedDims = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );
  const topDim = sortedDims[0];
  const lowDim = sortedDims[sortedDims.length - 1];

  if (spec.slug === "cognitive") {
    const acc = rawSummary.overallAccuracyPercent ?? 0;
    const ratingLabel =
      acc >= 80 ? "表现突出" : acc >= 60 ? "稳健达标" : "待加强强化";
    const oneLineSummary = topDim && lowDim
      ? `优势集中在「${topDim.shortName}」(${topDim.normalizedScore}%)，相对待巩固项为「${lowDim.shortName}」(${lowDim.normalizedScore}%)。`
      : `已完成 ${rawSummary.answeredCount} 道多维认知客观任务。`;
    return {
      slug: spec.slug,
      title: spec.title,
      section: spec.section,
      status: "completed",
      attemptCount,
      latestSessionId: latest.sessionId,
      latestCompletedAt: completedAt,
      displayScore: `${acc}%`,
      subLabel: `答对 ${rawSummary.totalCorrect ?? 0} / ${rawSummary.totalQuestions} 题（非标准 IQ）`,
      normalizedIndex: acc,
      ratingLabel,
      oneLineSummary,
      selfHarmFlag: false,
    };
  }

  if (spec.slug === "eq") {
    const overall = rawSummary.overallPercent ?? 0;
    const gap = rawSummary.objectiveVsSubjectiveGap;
    const ratingLabel =
      overall >= 80 ? "协调度高" : overall >= 60 ? "发展均衡" : "建议重点觉察";
    const gapText = gap
      ? `客观 ${gap.objectivePercent}% · 自评 ${gap.subjectivePercent}%（差值 ${
          gap.gapPoints >= 0 ? `+${gap.gapPoints}` : gap.gapPoints
        }）`
      : "双轨情绪综合表现";
    const oneLineSummary = topDim
      ? `「${topDim.shortName}」表现突出（${topDim.normalizedScore} 分）；${
          gap && Math.abs(gap.gapPoints) >= 15
            ? "存在主客观认知落差，建议结合报告差值复盘。"
            : "主观信念与情境策略整体一致。"
        }`
      : "已完成情绪认知与情境策略双轨评估。";
    return {
      slug: spec.slug,
      title: spec.title,
      section: spec.section,
      status: "completed",
      attemptCount,
      latestSessionId: latest.sessionId,
      latestCompletedAt: completedAt,
      displayScore: `${overall} 分`,
      subLabel: gapText,
      normalizedIndex: overall,
      ratingLabel,
      oneLineSummary,
      selfHarmFlag: false,
    };
  }

  if (spec.slug === "bigfive") {
    const avg =
      dimensionScores.length > 0
        ? Math.round(
            dimensionScores.reduce((acc, d) => acc + d.normalizedScore, 0) /
              dimensionScores.length
          )
        : (rawSummary.overallPercent ?? 0);
    const topTwoText = sortedDims
      .slice(0, 2)
      .map((d) => `${d.shortName}(${d.normalizedScore})`)
      .join(" · ");
    return {
      slug: spec.slug,
      title: spec.title,
      section: spec.section,
      status: "completed",
      attemptCount,
      latestSessionId: latest.sessionId,
      latestCompletedAt: completedAt,
      displayScore: `均分 ${avg} 分`,
      subLabel: topTwoText ? `高倾向：${topTwoText}` : "五因素连续特质谱",
      normalizedIndex: avg,
      ratingLabel: "连续光谱特征",
      oneLineSummary:
        "大五特质反映个人稳定行为倾向重心，五个维度均无优劣对错之分。",
      selfHarmFlag: false,
    };
  }

  if (spec.slug === "mbti") {
    const code = rawSummary.mbtiCode || "----";
    const uncertain = rawSummary.mbtiUncertainAxes ?? [];
    return {
      slug: spec.slug,
      title: spec.title,
      section: spec.section,
      status: "completed",
      attemptCount,
      latestSessionId: latest.sessionId,
      latestCompletedAt: completedAt,
      displayScore: code,
      subLabel:
        uncertain.length > 0
          ? `临界区轴：${uncertain.join("、")}`
          : "四组偏好轴分化清晰",
      normalizedIndex: null,
      ratingLabel: uncertain.length === 0 ? "倾向明确" : "含临界中间轴",
      oneLineSummary:
        uncertain.length > 0
          ? `${uncertain.join(" / ")} 处于 45%–55% 临界弹性区间，情境适应面较宽。`
          : "四轴连续偏好方向稳定，可供沟通与工作环境匹配参考。",
      selfHarmFlag: false,
    };
  }

  const screening = rawSummary.screening;
  const total = screening?.totalScore ?? 0;
  const max = Math.max(screening?.maxScore ?? 1, 1);
  const calmness = Math.max(
    0,
    Math.min(100, 100 - Math.round((total / max) * 100))
  );
  const selfHarmFlag = spec.slug === "phq9" && Boolean(screening?.selfHarmFlag);
  const ratingLabel = selfHarmFlag
    ? "需立即关注"
    : getScreeningCalmnessLabel(calmness);
  const subLabel = screening?.referenceBand
    ? `文献区间：${screening.referenceBand} · 平稳度 ${calmness}`
    : `无公认临床分界 · 平稳度 ${calmness}`;
  const oneLineSummary = selfHarmFlag
    ? "第 9 题提示存在近期困扰念头，请优先拨打全国统一 24 小时心理援助热线 12356 并联系信任的人。"
    : calmness >= 80
      ? "近期主观情绪或压力感受处于平稳低负荷范围，继续保持现有自我调节节奏。"
      : "提示近期存在一定情绪或压力负荷，建议关注作息恢复，必要时与可信赖伙伴或专业咨询师交流。";

  return {
    slug: spec.slug,
    title: spec.title,
    section: spec.section,
    status: "completed",
    attemptCount,
    latestSessionId: latest.sessionId,
    latestCompletedAt: completedAt,
    displayScore: `${total}/${max} 分`,
    subLabel,
    normalizedIndex: calmness,
    ratingLabel,
    oneLineSummary,
    selfHarmFlag,
  };
}

export function computeCompositeEvaluation(
  reports: CompositeReportInput[]
): CompositeEvaluation {
  const latestMap = new Map<string, CompositeReportInput>();
  const countMap = new Map<string, number>();

  for (const r of reports) {
    const slug = r.testSlug;
    countMap.set(slug, (countMap.get(slug) ?? 0) + 1);
    const existing = latestMap.get(slug);
    if (!existing || toTimestamp(r.createdAt) >= toTimestamp(existing.createdAt)) {
      latestMap.set(slug, r);
    }
  }

  const itemEvaluations = CATALOG_ORDER.map((spec) =>
    evaluateSingleItem(spec, latestMap.get(spec.slug) ?? null, countMap.get(spec.slug) ?? 0)
  );

  const bySlug = new Map(itemEvaluations.map((i) => [i.slug, i]));
  const completedItems = itemEvaluations.filter((i) => i.status === "completed");
  const completedCount = completedItems.length;
  const totalTests = CATALOG_ORDER.length;
  const completionPercent = Math.round((completedCount / totalTests) * 100);

  const cognitiveIndex =
    bySlug.get("cognitive")?.status === "completed"
      ? (bySlug.get("cognitive")?.normalizedIndex ?? null)
      : null;
  const eqIndex =
    bySlug.get("eq")?.status === "completed"
      ? (bySlug.get("eq")?.normalizedIndex ?? null)
      : null;
  const screeningIndices = ["phq9", "gad7", "pss"]
    .map((slug) => bySlug.get(slug))
    .filter(
      (item): item is CompositeItemEvaluation =>
        Boolean(item && item.status === "completed" && item.normalizedIndex !== null)
    )
    .map((item) => item.normalizedIndex!);
  const wellbeingIndex =
    screeningIndices.length > 0
      ? Math.round(
          screeningIndices.reduce((acc, v) => acc + v, 0) / screeningIndices.length
        )
      : null;

  const personalityTags: string[] = [];
  const mbtiLatest = latestMap.get("mbti");
  if (mbtiLatest?.rawSummary.mbtiCode) {
    personalityTags.push(`MBTI ${mbtiLatest.rawSummary.mbtiCode}`);
  }
  const bigfiveLatest = latestMap.get("bigfive");
  if (bigfiveLatest && bigfiveLatest.dimensionScores.length > 0) {
    const topTwoBigFive = [...bigfiveLatest.dimensionScores]
      .sort((a, b) => b.normalizedScore - a.normalizedScore)
      .slice(0, 2);
    for (const dim of topTwoBigFive) {
      personalityTags.push(`${dim.shortName} ${dim.normalizedScore}`);
    }
  }

  const components = [cognitiveIndex, eqIndex, wellbeingIndex].filter(
    (v): v is number => v !== null
  );
  const overallCompositeScore =
    components.length > 0
      ? Math.round(components.reduce((acc, v) => acc + v, 0) / components.length)
      : null;

  const selfHarmAttention = Boolean(bySlug.get("phq9")?.selfHarmFlag);
  const overallGradeLabel = getGradeLabel(overallCompositeScore, completedCount);

  const strengths: string[] = [];
  const watchouts: string[] = [];

  if (selfHarmAttention) {
    watchouts.push(
      "安全关怀优先：PHQ-9 第 9 题提示存在自我伤害或轻生意念线索，请立即拨打全国统一 24 小时心理援助热线 12356，并联系亲友或专业医疗心理机构获得面对面支持。"
    );
  }

  if (cognitiveIndex !== null) {
    if (cognitiveIndex >= 70) {
      strengths.push(`思维认知整体准确率为 ${cognitiveIndex}%，多模态规则提取与推演基线扎实。`);
    } else {
      watchouts.push(`多维认知任务当前正确率为 ${cognitiveIndex}%，可在复杂规则题型中利用草稿分解降低记忆负荷。`);
    }
  }

  if (eqIndex !== null) {
    const eqLatest = latestMap.get("eq");
    const gap = eqLatest?.rawSummary.objectiveVsSubjectiveGap;
    if (eqIndex >= 70) {
      strengths.push(`情绪能力综合内部尺度达到 ${eqIndex} 分，具备较稳健的情境觉察与策略储备。`);
    }
    if (gap && gap.gapPoints >= 15) {
      watchouts.push(`情商主客观差值 +${gap.gapPoints} 分（主观自评高于客观 SJT 得分），实际冲突中易受高压状态影响发挥。`);
    } else if (gap && gap.gapPoints <= -15) {
      strengths.push(`客观 SJT 情绪策略准确率（${gap.objectivePercent}%）高于自评分数，其实比自己想象中更懂得建设性回应。`);
    }
  }

  if (wellbeingIndex !== null) {
    if (wellbeingIndex >= 75) {
      strengths.push(`近期情绪与压力平稳度指数为 ${wellbeingIndex} 分，心理负荷处于良好可控范围。`);
    } else if (wellbeingIndex < 65) {
      watchouts.push(`近期情绪与压力平稳度指数为 ${wellbeingIndex} 分，提示可能存在持续精神紧绷或情绪疲惫，注意留白与规律作息。`);
    }
  }

  if (personalityTags.length > 0) {
    strengths.push(`个人风格画像已清晰成形（${personalityTags.join(" · ")}），适合据此选择匹配的学习与协作环境。`);
  }

  if (completedCount === 0) {
    strengths.push("您尚未完成正式测评；任选一套量表或认知任务完成后，此处将即时生成专属跨测评综合评分与个人评价。");
  }

  if (watchouts.length === 0 && completedCount > 0) {
    watchouts.push("当前已测项目整体运行平稳；心理特征与情绪状态会随工作生活周期自然波动，建议每隔 1–3 个月复测追踪趋势。");
  }

  const headline =
    completedCount === 0
      ? "尚未采集到已完成测评记录，完成任意测评后将自动为您生成综合得分与跨维度画像。"
      : overallCompositeScore !== null
        ? `已完成 ${completedCount}/${totalTests} 项测评，跨维度综合参考分 ${overallCompositeScore} 分（${overallGradeLabel}）${
            personalityTags.length > 0 ? `，呈现「${personalityTags.join(" · ")}」特征。` : "。"
          }`
        : `已完成 ${completedCount}/${totalTests} 项人格偏好测评，已为您绘出「${personalityTags.join(" · ")}」连续风格轮廓（再完成认知或情绪测评即可解锁综合数值分）。`;

  const nextRecommendations: CompositeRecommendation[] = CATALOG_ORDER.filter(
    (spec) => !latestMap.has(spec.slug)
  )
    .slice(0, 3)
    .map((spec) => ({
      slug: spec.slug,
      title: spec.title,
      reason: spec.recommendReason,
    }));

  return {
    completedCount,
    totalTests,
    completionPercent,
    cognitiveIndex,
    eqIndex,
    wellbeingIndex,
    personalityTags,
    overallCompositeScore,
    overallGradeLabel,
    selfHarmAttention,
    itemEvaluations,
    overallEvaluation: {
      headline,
      strengths,
      watchouts,
      nextRecommendations,
      methodologyNote:
        "综合参考分仅对已完成的「思维认知」「情绪能力」「情绪平稳度」内部尺度（0–100）作等权均值计算；MBTI 与大五人格仅作为无高低优劣的风格特征独立呈现。所有指标均不换算标准 IQ，不代表人群常模百分位，亦不构成医疗或心理临床诊断。",
    },
  };
}
