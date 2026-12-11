import type {
  DimensionScoreItem,
  ScreeningSummaryData,
  TestCategory,
} from "@/types/assessment";
import {
  buildAnswerMap,
  computeTimingStats,
  countAnsweredQuestions,
  pickDimensionInterpretation,
  resolveSelectedOption,
} from "./helpers";
import type { ComputeScoreParams, ScoringComputationOutput } from "./types";

const HOTLINE_SUPPORT_NOTICE =
  "本结果仅为个人情绪或压力自我筛查参考，不构成任何医学或精神心理诊断。若近期持续情绪困扰、难以缓解或影响学习工作与睡眠，建议联系信任的亲友、学校/单位心理支持或医院心理科；全国统一心理援助热线：12356（24 小时）。";

const SELF_HARM_SUPPORT_NOTICE =
  "【重要安全关怀提示】您在第 9 题关于自我伤害或轻生意念的条目中选择了非零频率。您不必独自承受这份痛苦——请立刻联系身边信任的亲友或监护人，尽快前往当地医院心理科/精神卫生中心，或直接拨打全国统一 24 小时心理援助热线 12356。";

function resolveScreeningReferenceBand(
  slug: string,
  totalScore: number,
  allAnswered: boolean
): {
  band: string | null;
  bandNote: string;
  timeframeLabel: string;
} {
  if (slug === "phq9") {
    const timeframeLabel = "过去两周（PHQ-9，0–27 分）";
    if (!allAnswered) {
      return {
        band: null,
        bandNote: "存在未作答题目，暂不对应文献提示区间。",
        timeframeLabel,
      };
    }
    if (totalScore <= 4) {
      return {
        band: "0–4 分 · 文献低频率提示区间",
        bandNote:
          "对照 Kroenke 等（2001）常用筛查分界（5/10/15/20），当前总分处于最低频率区段；仅作觉察参考，不作排除诊断。",
        timeframeLabel,
      };
    }
    if (totalScore <= 9) {
      return {
        band: "5–9 分 · 文献轻度关注提示区间",
        bandNote:
          "对照 Kroenke 等（2001）常用筛查分界，提示近两周存在一定频率的情绪低落或疲惫体验，建议留意作息与自我照料。",
        timeframeLabel,
      };
    }
    if (totalScore <= 14) {
      return {
        band: "10–14 分 · 文献中度关注提示区间",
        bandNote:
          "对照 Kroenke 等（2001）常用筛查分界，总分已达到建议进一步关注的区间，可考虑与专业心理咨询师或医生沟通。",
        timeframeLabel,
      };
    }
    if (totalScore <= 19) {
      return {
        band: "15–19 分 · 文献中重度关注提示区间",
        bandNote:
          "对照 Kroenke 等（2001）常用筛查分界，提示近两周困扰频次较高，建议尽快寻求医院心理科或专业咨询评估支持。",
        timeframeLabel,
      };
    }
    return {
      band: "20–27 分 · 文献高度关注提示区间",
      bandNote:
        "对照 Kroenke 等（2001）常用筛查分界，提示近两周多项情绪与躯体困扰几乎每日出现，请优先联系专业医疗机构获得面对面评估与支持。",
      timeframeLabel,
    };
  }

  if (slug === "gad7") {
    const timeframeLabel = "过去两周（GAD-7，0–21 分）";
    if (!allAnswered) {
      return {
        band: null,
        bandNote: "存在未作答题目，暂不对应文献提示区间。",
        timeframeLabel,
      };
    }
    if (totalScore <= 4) {
      return {
        band: "0–4 分 · 文献低频率提示区间",
        bandNote:
          "对照 Spitzer 等（2006）常用筛查分界（5/10/15），当前焦虑体验频率偏低；仅作觉察参考，不作排除诊断。",
        timeframeLabel,
      };
    }
    if (totalScore <= 9) {
      return {
        band: "5–9 分 · 文献轻度关注提示区间",
        bandNote:
          "对照 Spitzer 等（2006）常用筛查分界，提示近两周有一定紧张或担忧体验，可结合近期事件安排放松与减压。",
        timeframeLabel,
      };
    }
    if (totalScore <= 14) {
      return {
        band: "10–14 分 · 文献中度关注提示区间",
        bandNote:
          "对照 Spitzer 等（2006）常用筛查分界，总分达到建议进一步关注的区间，建议留意持续时长并考虑咨询专业人员。",
        timeframeLabel,
      };
    }
    return {
      band: "15–21 分 · 文献高度关注提示区间",
      bandNote:
        "对照 Spitzer 等（2006）常用筛查分界，提示近两周焦虑与难以放松体验频率很高，建议及时联系医院心理科或专业咨询评估。",
      timeframeLabel,
    };
  }

  // PSS-10 等无公认临床分界量表
  return {
    band: null,
    bandNote:
      "学术界对 PSS-10 没有公认的临床轻/中/重度分界线，本平台严格仅报告总分（0–40），不作主观等级划分；建议用于自身跨期压力变化对照。",
    timeframeLabel: "过去一个月（PSS-10，0–40 分，无公认临床分界）",
  };
}

export function scoreScreeningAssessment(
  params: ComputeScoreParams
): ScoringComputationOutput {
  const { test, scoringConfig, dimensions, questions, answers, totalElapsedSec } =
    params;
  const answerMap = buildAnswerMap(answers);
  const scaleMin = scoringConfig.scaleMin ?? 0;
  const scaleMax = scoringConfig.scaleMax ?? 3;

  let totalScore = 0;
  let maxScore = 0;
  let selfHarmFlag = false;

  questions.forEach((q, idx) => {
    const qMax =
      q.options.length > 0
        ? Math.max(...q.options.map((o) => o.value))
        : scaleMax;
    const qMin =
      q.options.length > 0
        ? Math.min(...q.options.map((o) => o.value))
        : scaleMin;
    maxScore += qMax;

    const ans = answerMap.get(q.id);
    const opt = resolveSelectedOption(q, ans);
    const val = opt
      ? opt.value
      : typeof ans?.numericValue === "number"
        ? ans.numericValue
        : null;

    if (val !== null) {
      const effectiveVal = q.reverseScored ? qMin + qMax - val : val;
      totalScore += effectiveVal;
      // PHQ-9 第 9 题（索引 8 或题干提及伤害自己/不如死掉）任意 > 0 触发强安全提示
      if (test.slug === "phq9" && idx === 8 && effectiveVal > 0) {
        selfHarmFlag = true;
      }
    }
  });

  const answeredCount = countAnsweredQuestions(questions, answerMap);
  const allAnswered = answeredCount === questions.length && questions.length > 0;
  const normalizedPercent =
    maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  const { band, bandNote, timeframeLabel } = resolveScreeningReferenceBand(
    test.slug,
    totalScore,
    allAnswered
  );

  const screening: ScreeningSummaryData = {
    totalScore: Math.round(totalScore * 10) / 10,
    maxScore: Math.round(maxScore * 10) / 10,
    referenceBand: band,
    referenceBandNote: bandNote,
    timeframeLabel,
    selfHarmFlag,
    supportNotice: selfHarmFlag
      ? SELF_HARM_SUPPORT_NOTICE
      : HOTLINE_SUPPORT_NOTICE,
  };

  const dimensionScores: DimensionScoreItem[] = dimensions.map((dim) => {
    const dimQs = questions.filter((q) => q.dimensionCode === dim.code);
    let dimRaw = 0;
    let dimMax = 0;
    for (const q of dimQs) {
      const qMax =
        q.options.length > 0
          ? Math.max(...q.options.map((o) => o.value))
          : scaleMax;
      const qMin =
        q.options.length > 0
          ? Math.min(...q.options.map((o) => o.value))
          : scaleMin;
      dimMax += qMax;
      const ans = answerMap.get(q.id);
      const opt = resolveSelectedOption(q, ans);
      const rawVal = opt
        ? opt.value
        : typeof ans?.numericValue === "number"
          ? ans.numericValue
          : null;
      if (rawVal !== null) {
        dimRaw += q.reverseScored ? qMin + qMax - rawVal : rawVal;
      }
    }
    const dimPct = dimMax > 0 ? Math.round((dimRaw / dimMax) * 100) : 0;
    return {
      code: dim.code,
      name: dim.name,
      shortName: dim.shortName,
      rawScore: Math.round(dimRaw * 10) / 10,
      maxRawScore: Math.round(dimMax * 10) / 10,
      normalizedScore: dimPct,
      totalCount: dimQs.length,
      levelLabel: band ?? `总分 ${Math.round(dimRaw)} / ${Math.round(dimMax)}`,
      interpretation: pickDimensionInterpretation(dimPct, dim),
    };
  });

  const timingStats = computeTimingStats(
    totalElapsedSec,
    questions,
    answers,
    "筛查/自评耗时仅用于回顾作答专注度，不参与分值折算。"
  );

  return {
    scoringModel: "screening_sum",
    rawSummary: {
      testSlug: test.slug,
      testTitle: test.title,
      category: (test.category as TestCategory) || "screening",
      evidenceTier: test.evidenceTier,
      answeredCount,
      totalQuestions: questions.length,
      overallPercent: normalizedPercent,
      screening,
    },
    dimensionScores,
    difficultyBreakdown: null,
    timingStats,
    interpretationScope:
      "本工具属于情绪与压力自评筛查，仅用于自我觉察与是否进一步寻求专业支持的参考，绝非精神心理或医学诊断。",
    normativeNote:
      "本站采用公开量表简体中文转写，暂未建立本站大样本代表性人群常模，不展示群体百分位排名。",
    confidenceNote:
      test.slug === "pss"
        ? "PSS-10 学术界无公认临床切分点，报告仅呈现 0–40 总分（第 4/5/7/8 题已自动反向计分），请勿自行贴病态标签。"
        : "量表参考区间引自国际原文献常用提示分界，短期事件与睡眠波动均会显著影响得分，切勿单独依据单次分数自我确诊。",
  };
}
