import type { SeedOption, SeedTestDefinition } from "./types";

const PSS_OPTIONS: SeedOption[] = [
  { label: "0", text: "从不", value: 0 },
  { label: "1", text: "偶尔", value: 1 },
  { label: "2", text: "有时", value: 2 },
  { label: "3", text: "常常", value: 3 },
  { label: "4", text: "总是", value: 4 },
];

/**
 * PSS-10 原题中文转写（Cohen et al., 1983 / Cohen & Williamson, 1988）。
 * 第 4、5、7、8 题为反向计分题（仅由服务端 reverseScored 标记自动按 4 - value 转换，
 * 题干绝不暴露“反向题”字样，避免作答引导偏差）。
 */
const PSS_ITEMS: Array<{ prompt: string; reverseScored: boolean }> = [
  { prompt: "过去一个月里，因为发生了意料之外的事情而感到心烦意乱", reverseScored: false },
  { prompt: "过去一个月里，感到无法控制生活中的重要事情", reverseScored: false },
  { prompt: "过去一个月里，感到紧张和压力很大", reverseScored: false },
  { prompt: "过去一个月里，对处理个人问题感到有信心", reverseScored: true },
  { prompt: "过去一个月里，感到事情正按自己的意愿顺利进展", reverseScored: true },
  { prompt: "过去一个月里，感到无法应付所有要做的事情", reverseScored: false },
  { prompt: "过去一个月里，能够控制生活中的烦恼", reverseScored: true },
  { prompt: "过去一个月里，感到自己能够驾驭局面", reverseScored: true },
  { prompt: "过去一个月里，因为自己无法控制的事情而生气", reverseScored: false },
  { prompt: "过去一个月里，感到困难越积越多，难以克服", reverseScored: false },
];

export const pssTest: SeedTestDefinition = {
  slug: "pss",
  title: "压力感受自评（PSS-10）",
  subtitle: "Perceived Stress Scale · PSS-10（公开学术量表中文转写 · 仅报总分无临床分界）",
  category: "screening",
  evidenceTier: "public_research_unvalidated_zh",
  evidenceBadgeText: "公开研究量表 · 仅报总分",
  description:
    "基于 Cohen 等人（1983/1988）开发的知觉压力量表（PSS-10），回顾过去一个月内对生活不可预测感、失控感与超负荷感的主观体验。该量表没有公认的临床诊断分界，报告仅呈现总分与自我观察建议。",
  purpose:
    "帮助受测者量化过去一个月内的主观压力负荷与掌控感平衡，为时间管理、休整与压力复盘提供纵向自我对比基线。",
  theoreticalBasis:
    "Cohen, Kamarck & Mermelstein (1983) 与 Cohen & Williamson (1988) 提出的知觉压力模型（Perceived Stress Scale, 10-item version），包含 6 道正向压力条目与 4 道反向掌控感条目。",
  limitations:
    "1. PSS-10 属于主观压力自评工具，不是诊断工具。\n2. 学术界对 PSS-10 没有公认的临床轻/中/重度分界线，本平台严格遵守这一边界，仅报告总分（0–40）而不强行划分诊断等级。\n3. 尚未完成本站简体中文人群的实证信效度与常模建设，建议优先与自己不同时期的历史结果做纵向对比。",
  privacySummary:
    "支持匿名使用；服务器日志不记录原始作答，随时可在个人中心删除单条记录或清空全部数据。",
  estimatedMinutes: 3,
  targetAge: "通用人群",
  targetAudience: "希望了解近一个月主观压力负荷与生活掌控感的一般人群",
  sortOrder: 6,
  scoringConfig: {
    scoringType: "screening_sum",
    scaleMin: 0,
    scaleMax: 4,
    allowNormPercentile: false,
    allowIqConversion: false,
    customNotes:
      "总分范围 0–40；第 4/5/7/8 题为反向计分（4 - value），无公认临床分界，仅报告总分。",
  },
  evidence: {
    developerOrTeam: "Cohen, S., Kamarck, T., & Mermelstein, R.（本站简体中文转写）",
    theoreticalFramework: "知觉压力模型（不可预测、不可控与超负荷主观体验）",
    originalPublication:
      "A global measure of perceived stress (Journal of Health and Social Behavior)",
    firstPublishedYear: "1983",
    scaleVersion: "MindScope PSS-10 中文转写 v1.0",
    licenseStatus: "国际公开学术研究量表（非商业学术与自我评估用途免费开放）",
    licenseNote: "仅用于个人压力觉察，不划定临床分级，不构成医疗建议。",
    targetAge: "14 岁及以上",
    targetPopulation: "一般成年人及青少年（未满 14 周岁须监护人知情同意）",
    scoringMethodSummary:
      "10 题按 0–4 分计分，其中第 4、5、7、8 题由服务端自动执行反向转换（4 - value），总分 0–40；不设置未经公认的诊断切分点。",
    reliabilityCronbachAlpha: "暂无经过验证的数据（本站中文转写版本待真实样本 N≥30 检验）",
    reliabilityMcdonaldsOmega: "暂无经过验证的数据（待验证）",
    testRetestReliability: "暂无经过验证的数据（待验证）",
    reliabilityDetail: [
      {
        dimension: "知觉压力总分（含 4 题反向计分）",
        status: "待验证",
        value: "暂无经过验证的数据",
        note: "原量表结构包含 4 题反向掌控感条目，本站将在真实样本达到 N≥30 后公布内部一致性探索结果。",
      },
    ],
    validityContent: "与 PSS-10 公开原题语义一一对应，答题端隐藏反向题标记以防止作答诱导",
    validityConstruct: "暂无经过验证的数据（待验证）",
    validityConvergent: "暂无经过验证的数据（待验证）",
    validityDiscriminant: "暂无经过验证的数据（待验证）",
    validityCriterion: "暂无经过验证的数据（待验证）",
    normSource: "无本站人群常模，亦不采用未经公认的民间等级划分",
    normSampleSize: "0（尚未建立平台代表性常模）",
    normSamplingMethod: "暂无经过验证的数据",
    normAgeRange: "待采集验证",
    normRegionLanguage: "中国大陆简体中文（未完成跨文化等值检验）",
    normCollectionDate: "尚未启动",
    normVerified: false,
    languageCulturalApplicability:
      "已完成简体中文自然表述审校，去除了题干反向标识剧透；待开展本站实证信效度评估。",
  },
  dimensions: [
    {
      code: "stress",
      name: "近一个月知觉压力总分",
      shortName: "压力自评",
      description: "综合反映过去一个月内的生活超负荷感受与个人可控感（反向题已自动转换计入）。",
      interpretationLow:
        "总分处于 0–40 尺度的较低区段，提示过去一个月整体掌控感较稳、压力负荷相对温和（无公认临床分界）。",
      interpretationMid:
        "总分处于 0–40 尺度的中段位置，提示近期存在一定程度的节奏紧凑或不确定感，可适度盘点精力分配（无公认临床分界）。",
      interpretationHigh:
        "总分处于 0–40 尺度的较高区段，提示过去一个月主观压力感较重或掌控感下降，建议优先减负、保证恢复与寻求支持（无公认临床分界）。",
    },
  ],
  questions: PSS_ITEMS.map((item) => ({
    dimensionCode: "stress",
    questionType: "single_choice",
    assessmentMode: "self_report",
    prompt: item.prompt,
    reverseScored: item.reverseScored,
    theoreticalNote: item.reverseScored
      ? "PSS-10 反向计分掌控感条目（服务端按 4 - value 转换，Cohen et al., 1983）。"
      : "PSS-10 正向压力感知条目（Cohen et al., 1983）。",
    explanation: item.reverseScored
      ? "本题为 PSS-10 掌控感反向条目，服务端计分时已自动按 4 - 分值 反向计入总分；PSS-10 无公认临床分界，仅用于自我纵向觉察。"
      : "本题询问过去一个月内该压力感受的出现频率；PSS-10 无公认临床分界，总分仅用于自我压力觉察与跨期对比。",
    options: PSS_OPTIONS,
  })),
  references: [
    {
      citation:
        "Cohen, S., Kamarck, T., & Mermelstein, R. (1983). A global measure of perceived stress. Journal of Health and Social Behavior, 24(4), 385–396.",
      authors: "Cohen, S., Kamarck, T., & Mermelstein, R.",
      year: "1983",
      title: "A global measure of perceived stress",
      journalOrPublisher: "Journal of Health and Social Behavior",
      doiOrUrl: "https://doi.org/10.2307/2136404",
      relevanceNote: "知觉压力量表（PSS）理论框架与原始文献。",
      verificationStatus: "verified_literature",
    },
    {
      citation:
        "Cohen, S., & Williamson, G. (1988). Perceived stress in a probability sample of the United States. In S. Spacapan & S. Oskamp (Eds.), The Social Psychology of Health (pp. 31–67). Sage.",
      authors: "Cohen, S., & Williamson, G.",
      year: "1988",
      title: "Perceived stress in a probability sample of the United States",
      journalOrPublisher: "Sage Publications",
      relevanceNote: "PSS-10 精简 10 题版本及第 4/5/7/8 题反向计分规范。",
      verificationStatus: "verified_literature",
    },
  ],
};
