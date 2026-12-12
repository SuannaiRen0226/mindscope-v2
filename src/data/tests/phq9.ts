import type { SeedOption, SeedTestDefinition } from "./types";

const PHQ9_OPTIONS: SeedOption[] = [
  { label: "0", text: "完全不会", value: 0 },
  { label: "1", text: "好几天", value: 1 },
  { label: "2", text: "一半以上的天数", value: 2 },
  { label: "3", text: "几乎每天", value: 3 },
];

const PHQ9_PROMPTS = [
  "过去两周里，做事时提不起劲或没有兴趣",
  "过去两周里，感到心情低落、沮丧或绝望",
  "过去两周里，入睡困难、睡不安稳或睡眠过多",
  "过去两周里，感到疲倦或没有活力",
  "过去两周里，食欲不振或吃太多",
  "过去两周里，觉得自己很糟，或觉得自己很失败，或让自己或家人失望",
  "过去两周里，对事物专注有困难，例如阅读报纸或看电视时",
  "过去两周里，动作或说话速度缓慢到别人已经察觉，或正好相反，烦躁或坐立不安、动来动去的情况比平常多",
  "过去两周里，有不如死掉或用某种方式伤害自己的念头",
];

export const phq9Test: SeedTestDefinition = {
  slug: "phq9",
  title: "抑郁情绪筛查（PHQ-9）",
  subtitle: "Depression Screening · PHQ-9（公开学术量表中文转写 · 非临床诊断）",
  category: "screening",
  evidenceTier: "public_research_unvalidated_zh",
  evidenceBadgeText: "公开研究量表 · 筛查非诊断",
  description:
    "基于 Kroenke 等人（2001）发表的 9 条目患者健康问卷（PHQ-9），回溯过去两周内情绪低落、兴趣减退、睡眠与精力波动等核心体验的发生频率，用于个人情绪觉察与是否进一步寻求专业支持的参考。",
  purpose:
    "帮助受测者结构化觉察过去两周内的抑郁相关情绪与躯体体验频率；当分数达到文献提示区间或第 9 题出现肯定作答时，及时提供情绪关怀与专业求助指引。",
  theoreticalBasis:
    "Kroenke, Spitzer & Williams (2001) 开发的 Patient Health Questionnaire-9 (PHQ-9)，对应 9 组抑郁相关核心体验；国际文献常用提示分界为 5 / 10 / 15 / 20（仅用于筛查提示，不作临床确诊分级）。",
  limitations:
    "1. PHQ-9 属于情绪筛查与自评工具，绝不是临床医学或精神科诊断工具；分数不能确诊抑郁症，低分亦不能排除抑郁症。\n2. 本站采用公开原题的简体中文转写，尚未完成基于本站人群的独立本土化信效度与常模校验。\n3. 若第 9 题作答大于 0 分或您正承受强烈情绪痛苦，请立刻与信任的亲友沟通、联系当地医院心理科或拨打全国统一心理援助热线 12356。",
  privacySummary:
    "支持完全匿名作答；原始作答不写入服务器运行日志，您可随时在个人中心删除单条记录或一键清空全部数据。",
  estimatedMinutes: 3,
  targetAge: "通用人群",
  targetAudience: "希望了解近期两周情绪状态、进行自我觉察的一般人群",
  sortOrder: 4,
  scoringConfig: {
    scoringType: "screening_sum",
    scaleMin: 0,
    scaleMax: 3,
    allowNormPercentile: false,
    allowIqConversion: false,
    customNotes:
      "总分范围 0–27；文献提示分界 5/10/15/20（Kroenke et al., 2001），第 9 题 > 0 触发危机援助强提示。",
  },
  evidence: {
    developerOrTeam: "Kroenke, K., Spitzer, R. L., & Williams, J. B. W.（本站简体中文转写）",
    theoreticalFramework: "PHQ-9 抑郁情绪筛查框架（9 项核心体验频率自评）",
    originalPublication:
      "The PHQ-9: Validity of a brief depression severity measure (JGIM)",
    firstPublishedYear: "2001",
    scaleVersion: "MindScope PHQ-9 中文转写 v1.0",
    licenseStatus: "国际公开学术量表（原版权方 Pfizer 公开允许免费非商业使用）",
    licenseNote: "仅用于个人自我觉察与科普筛查，不得替代专业医疗诊断。",
    targetAge: "14 岁及以上",
    targetPopulation: "一般成年人及青少年（未满 14 周岁须监护人知情同意）",
    scoringMethodSummary:
      "9 题均按过去两周频率计 0–3 分直接求和（总分 0–27），对照文献提示区间（0–4 / 5–9 / 10–14 / 15–19 / 20–27）并单独监测第 9 题风险信号。",
    reliabilityCronbachAlpha: "暂无经过验证的数据（本站中文转写版本待真实样本 N≥30 检验）",
    reliabilityMcdonaldsOmega: "暂无经过验证的数据（待验证）",
    testRetestReliability: "暂无经过验证的数据（待验证）",
    reliabilityDetail: [
      {
        dimension: "抑郁情绪筛查总分",
        status: "待验证",
        value: "暂无经过验证的数据",
        note: "原英文版文献曾报告较高内部一致性，但不得直接等同于本站简体中文转写版的实测信度。",
      },
    ],
    validityContent: "与公开原量表 9 项核心条目语义一一对应，已完成可读性审查",
    validityConstruct: "暂无经过验证的数据（待大样本验证性因子分析）",
    validityConvergent: "暂无经过验证的数据（待验证）",
    validityDiscriminant: "暂无经过验证的数据（待验证）",
    validityCriterion: "暂无经过验证的数据（本站未与临床结构化访谈对照校准）",
    normSource: "无本站人群常模（仅引用原文献 5/10/15/20 提示分界）",
    normSampleSize: "0（尚未建立平台代表性常模）",
    normSamplingMethod: "暂无经过验证的数据",
    normAgeRange: "待采集验证",
    normRegionLanguage: "中国大陆简体中文（未完成跨文化等值检验）",
    normCollectionDate: "尚未启动",
    normVerified: false,
    languageCulturalApplicability:
      "简体中文语境下已完成通俗化表述核对，但尚未开展独立翻译—回译与本地化等值校验。",
  },
  dimensions: [
    {
      code: "depression",
      name: "抑郁情绪体验频率",
      shortName: "抑郁筛查",
      description: "评估过去两周内情绪低落、兴趣减退、睡眠精力与自我评价等 9 项体验出现的频率。",
      interpretationLow:
        "过去两周内相关低落与耗竭体验报告较少，整体处于文献较低提示区间；仍可留意日常作息与情绪波动。",
      interpretationMid:
        "过去两周内出现一定频率的情绪低落、疲惫或专注困难，建议放慢节奏、向信任的人倾诉并持续观察变化。",
      interpretationHigh:
        "过去两周内多项抑郁相关体验频率较高，强烈建议尽早联系专业心理咨询师或医院心理科进行面对面评估与支持。",
    },
  ],
  questions: PHQ9_PROMPTS.map((prompt, idx) => ({
    dimensionCode: "depression",
    questionType: "single_choice",
    assessmentMode: "self_report",
    prompt,
    reverseScored: false,
    theoreticalNote:
      idx === 8
        ? "PHQ-9 第 9 题（自伤/轻生意念安全监测项）：任意大于 0 的作答均须触发即时专业求助提示。"
        : "PHQ-9 过去两周情绪与躯体频率条目（Kroenke et al., 2001）。",
    explanation:
      "本题询问过去两周内该体验出现的频率；筛查分数只反映近两周主观状态，不构成临床诊断。",
    options: PHQ9_OPTIONS,
  })),
  references: [
    {
      citation:
        "Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606–613.",
      authors: "Kroenke, K., Spitzer, R. L., & Williams, J. B. W.",
      year: "2001",
      title: "The PHQ-9: Validity of a brief depression severity measure",
      journalOrPublisher: "Journal of General Internal Medicine",
      doiOrUrl: "https://doi.org/10.1046/j.1525-1497.2001.016009606.x",
      relevanceNote: "PHQ-9 原始量表编制、计分规则与 5/10/15/20 提示分界出处。",
      verificationStatus: "verified_literature",
    },
  ],
};
