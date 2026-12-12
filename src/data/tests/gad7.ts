import type { SeedOption, SeedTestDefinition } from "./types";

const GAD7_OPTIONS: SeedOption[] = [
  { label: "0", text: "完全不会", value: 0 },
  { label: "1", text: "好几天", value: 1 },
  { label: "2", text: "一半以上的天数", value: 2 },
  { label: "3", text: "几乎每天", value: 3 },
];

const GAD7_PROMPTS = [
  "过去两周里，感到紧张、焦虑或急切",
  "过去两周里，不能停止或无法控制担忧",
  "过去两周里，对各种各样的事情担忧过多",
  "过去两周里，很难放松下来",
  "过去两周里，由于不安而无法静坐",
  "过去两周里，变得容易烦恼或急躁",
  "过去两周里，感到害怕，好像有什么可怕的事情会发生",
];

export const gad7Test: SeedTestDefinition = {
  slug: "gad7",
  title: "焦虑情绪筛查（GAD-7）",
  subtitle: "Anxiety Screening · GAD-7（公开学术量表中文转写 · 非临床诊断）",
  category: "screening",
  evidenceTier: "public_research_unvalidated_zh",
  evidenceBadgeText: "公开研究量表 · 筛查非诊断",
  description:
    "基于 Spitzer 等人（2006）发表的 7 条目广泛性焦虑筛查量表（GAD-7），评估过去两周内紧张、过度担忧、难以放松与烦躁不安的出现频率，帮助觉察近期焦虑负荷。",
  purpose:
    "以简明、结构化的方式回顾过去两周内的焦虑体验频率，协助判断近期紧张情绪是否需要进一步关注、休整或寻求专业支持。",
  theoreticalBasis:
    "Spitzer, Kroenke, Williams & Löwe (2006) 开发的 Generalized Anxiety Disorder-7 (GAD-7)，国际文献常用筛查提示分界为 5 / 10 / 15（仅作进一步关注提示，不作医学确诊）。",
  limitations:
    "1. GAD-7 是焦虑情绪筛查工具，不是精神科或医学诊断工具；分数不能确诊焦虑障碍，也不能排除焦虑障碍。\n2. 本站采用公开原题的简体中文转写，尚未完成基于本站样本的本地化信效度验证与人群常模建立。\n3. 短期应激事件（如考试、汇报、突发变故）也会短暂推高分值，请结合现实处境理性看待。",
  privacySummary:
    "支持匿名作答；作答记录不输出到服务日志，随时可在个人中心删除单条或清空全部数据。",
  estimatedMinutes: 2,
  targetAge: "通用人群",
  targetAudience: "希望了解近期两周焦虑、紧张与担忧频率的一般人群",
  sortOrder: 5,
  scoringConfig: {
    scoringType: "screening_sum",
    scaleMin: 0,
    scaleMax: 3,
    allowNormPercentile: false,
    allowIqConversion: false,
    customNotes:
      "总分范围 0–21；文献提示分界 5/10/15（Spitzer et al., 2006），仅提示是否值得进一步关注。",
  },
  evidence: {
    developerOrTeam: "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B.（本站简体中文转写）",
    theoreticalFramework: "GAD-7 焦虑情绪筛查框架（7 项核心体验频率自评）",
    originalPublication:
      "A brief measure for assessing generalized anxiety disorder: The GAD-7 (Archives of Internal Medicine)",
    firstPublishedYear: "2006",
    scaleVersion: "MindScope GAD-7 中文转写 v1.0",
    licenseStatus: "国际公开学术量表（原版权方 Pfizer 公开允许免费非商业使用）",
    licenseNote: "仅供个人觉察与科普参考，不可作为临床诊断或用药依据。",
    targetAge: "14 岁及以上",
    targetPopulation: "一般成年人及青少年（未满 14 周岁须监护人知情同意）",
    scoringMethodSummary:
      "7 题均按过去两周频率计 0–3 分求和（总分 0–21），对照文献常用提示分界（0–4 / 5–9 / 10–14 / 15–21）。",
    reliabilityCronbachAlpha: "暂无经过验证的数据（本站中文转写版本待真实样本 N≥30 检验）",
    reliabilityMcdonaldsOmega: "暂无经过验证的数据（待验证）",
    testRetestReliability: "暂无经过验证的数据（待验证）",
    reliabilityDetail: [
      {
        dimension: "焦虑情绪筛查总分",
        status: "待验证",
        value: "暂无经过验证的数据",
        note: "英文原版信效度数据不可直接代表本站中文转写版的实证检验结果。",
      },
    ],
    validityContent: "与公开原量表 7 项核心条目语义一一对应，已完成可读性审查",
    validityConstruct: "暂无经过验证的数据（待验证）",
    validityConvergent: "暂无经过验证的数据（待验证）",
    validityDiscriminant: "暂无经过验证的数据（待验证）",
    validityCriterion: "暂无经过验证的数据（未与临床访谈进行效标验证）",
    normSource: "无本站人群常模（仅引用原文献 5/10/15 提示分界）",
    normSampleSize: "0（尚未建立平台代表性常模）",
    normSamplingMethod: "暂无经过验证的数据",
    normAgeRange: "待采集验证",
    normRegionLanguage: "中国大陆简体中文（未完成跨文化等值检验）",
    normCollectionDate: "尚未启动",
    normVerified: false,
    languageCulturalApplicability:
      "已完成简体中文自然语感核对，暂缺本站样本独立信效度检验。",
  },
  dimensions: [
    {
      code: "anxiety",
      name: "焦虑与担忧频率",
      shortName: "焦虑筛查",
      description: "评估过去两周内紧张急切、难以控制担忧、坐立不安与预期恐惧的出现频率。",
      interpretationLow:
        "过去两周内焦虑与紧张体验报告较少，整体处于文献较低提示区间。",
      interpretationMid:
        "过去两周内出现一定频率的紧张、担忧或不易放松感，建议留意近期压力源并配合放松与节律调整。",
      interpretationHigh:
        "过去两周内多项焦虑体验出现频繁，建议重视身体与心理负荷，并考虑联系专业心理咨询师或医院心理科评估。",
    },
  ],
  questions: GAD7_PROMPTS.map((prompt) => ({
    dimensionCode: "anxiety",
    questionType: "single_choice",
    assessmentMode: "self_report",
    prompt,
    reverseScored: false,
    theoreticalNote: "GAD-7 过去两周焦虑体验频率条目（Spitzer et al., 2006）。",
    explanation:
      "本题询问过去两周内该体验出现的频率；筛查分数仅反映近期自我报告状态，不构成诊断。",
    options: GAD7_OPTIONS,
  })),
  references: [
    {
      citation:
        "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. Archives of Internal Medicine, 166(10), 1092–1097.",
      authors: "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B.",
      year: "2006",
      title: "A brief measure for assessing generalized anxiety disorder: The GAD-7",
      journalOrPublisher: "Archives of Internal Medicine",
      doiOrUrl: "https://doi.org/10.1001/archinte.166.10.1092",
      relevanceNote: "GAD-7 原始量表、0–21 计分方式与 5/10/15 提示分界出处。",
      verificationStatus: "verified_literature",
    },
  ],
};
