import type { SeedOption, SeedTestDefinition } from "./types";

const LIKERT_5_OPTIONS: SeedOption[] = [
  { label: "1", text: "非常不符合", value: 1 },
  { label: "2", text: "比较不符合", value: 2 },
  { label: "3", text: "中立 / 不确定", value: 3 },
  { label: "4", text: "比较符合", value: 4 },
  { label: "5", text: "非常符合", value: 5 },
];

const BIGFIVE_ITEMS: Array<{
  dimensionCode: string;
  prompt: string;
  reverseScored: boolean;
  theoreticalNote: string;
}> = [
  {
    "dimensionCode": "E",
    "prompt": "我是聚会中的气氛中心，大家常围着我转。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-001): \"Am the life of the party\""
  },
  {
    "dimensionCode": "A",
    "prompt": "我很少关心他人。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-002): \"Feel little concern for others\"（反向计分）"
  },
  {
    "dimensionCode": "C",
    "prompt": "我总是提前做好准备。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-003): \"Am always prepared\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我很容易感到压力山大。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-004): \"Get stressed out easily\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我的词汇量很丰富。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-005): \"Have a rich vocabulary\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我话不多。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-006): \"Don't talk a lot\"（反向计分）"
  },
  {
    "dimensionCode": "A",
    "prompt": "我对别人和他们的事情感兴趣。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-007): \"Am interested in people\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我常把自己的东西随手乱放。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-008): \"Leave my belongings around\"（反向计分）"
  },
  {
    "dimensionCode": "N",
    "prompt": "我大多数时候是放松的。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-009): \"Am relaxed most of the time\"（反向计分）"
  },
  {
    "dimensionCode": "O",
    "prompt": "我难以理解抽象的想法。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-010): \"Have difficulty understanding abstract ideas\"（反向计分）"
  },
  {
    "dimensionCode": "E",
    "prompt": "我在人群中感到自在。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-011): \"Feel comfortable around people\""
  },
  {
    "dimensionCode": "A",
    "prompt": "我有时会说出侮辱、伤人的话。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-012): \"Insult people\"（反向计分）"
  },
  {
    "dimensionCode": "C",
    "prompt": "我注重细节。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-013): \"Pay attention to details\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我会为各种事情担忧。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-014): \"Worry about things\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我的想象力很丰富、很生动。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-015): \"Have a vivid imagination\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我倾向于待在不显眼的位置，不引人注意。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-016): \"Keep in the background\"（反向计分）"
  },
  {
    "dimensionCode": "A",
    "prompt": "我能体谅他人的感受。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-017): \"Sympathize with others' feelings\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我常把事情弄得一团糟。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-018): \"Make a mess of things\"（反向计分）"
  },
  {
    "dimensionCode": "N",
    "prompt": "我很少感到情绪低落。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-019): \"Seldom feel blue\"（反向计分）"
  },
  {
    "dimensionCode": "O",
    "prompt": "我对抽象的想法不感兴趣。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-020): \"Am not interested in abstract ideas\"（反向计分）"
  },
  {
    "dimensionCode": "E",
    "prompt": "我会主动开启话题与人交谈。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-021): \"Start conversations\""
  },
  {
    "dimensionCode": "A",
    "prompt": "我对别人的烦恼不感兴趣。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-022): \"Am not interested in other people's problems\"（反向计分）"
  },
  {
    "dimensionCode": "C",
    "prompt": "我会立刻把该做的杂事做完，不拖着。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-023): \"Get chores done right away\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我很容易被扰乱心绪。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-024): \"Am easily disturbed\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我常有出色的点子。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-025): \"Have excellent ideas\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我常常觉得没什么可说的。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-026): \"Have little to say\"（反向计分）"
  },
  {
    "dimensionCode": "A",
    "prompt": "我心肠比较软。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-027): \"Have a soft heart\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我常忘记把东西放回原来的地方。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-028): \"Often forget to put things back\"（反向计分）"
  },
  {
    "dimensionCode": "N",
    "prompt": "我很容易心烦意乱。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-029): \"Get upset easily\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我没什么想象力。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-030): \"Do not have a good imagination\"（反向计分）"
  },
  {
    "dimensionCode": "E",
    "prompt": "在聚会中，我会和许多不同的人交谈。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-031): \"Talk to a lot of different people at parties\""
  },
  {
    "dimensionCode": "A",
    "prompt": "我对他人其实并不怎么感兴趣。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-032): \"Am not really interested in others\"（反向计分）"
  },
  {
    "dimensionCode": "C",
    "prompt": "我喜欢井然有序。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-033): \"Like order\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我的情绪变化很大。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-034): \"Change my mood a lot\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我能很快理解新事物。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-035): \"Am quick to understand things\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我不喜欢让自己成为众人注意的焦点。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-036): \"Don't like to draw attention to myself\"（反向计分）"
  },
  {
    "dimensionCode": "A",
    "prompt": "我愿意抽出自己的时间去帮助别人。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-037): \"Take time out for others\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我会逃避自己应尽的职责。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-038): \"Shirk my duties\"（反向计分）"
  },
  {
    "dimensionCode": "N",
    "prompt": "我的情绪经常起伏波动。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-039): \"Have frequent mood swings\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我会使用比较生僻、难懂的词语。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-040): \"Use difficult words\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我不介意成为众人关注的中心。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-041): \"Don't mind being the center of attention\""
  },
  {
    "dimensionCode": "A",
    "prompt": "我能感受到他人的情绪。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-042): \"Feel others' emotions\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我会按照时间表或计划行事。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-043): \"Follow a schedule\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我很容易被惹恼。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-044): \"Get irritated easily\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我会花时间反思各种事情。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-045): \"Spend time reflecting on things\""
  },
  {
    "dimensionCode": "E",
    "prompt": "我在陌生人面前比较沉默寡言。",
    "reverseScored": true,
    "theoreticalNote": "IPIP-50 原题 (BIG5-046): \"Am quiet around strangers\"（反向计分）"
  },
  {
    "dimensionCode": "A",
    "prompt": "我能让周围的人感到自在放松。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-047): \"Make people feel at ease\""
  },
  {
    "dimensionCode": "C",
    "prompt": "我对自己的工作要求严格、精益求精。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-048): \"Am exacting in my work\""
  },
  {
    "dimensionCode": "N",
    "prompt": "我经常感到情绪低落。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-049): \"Often feel blue\""
  },
  {
    "dimensionCode": "O",
    "prompt": "我的脑子里充满了各种想法。",
    "reverseScored": false,
    "theoreticalNote": "IPIP-50 原题 (BIG5-050): \"Am full of ideas\""
  }
];

export const bigfiveTest: SeedTestDefinition = {
  slug: "bigfive",
  title: "大五人格测评（IPIP-50）",
  subtitle: "Big Five Personality · 国际公开 IPIP 五因素量表简体译写版（非临床诊断）",
  category: "personality",
  evidenceTier: "public_research_unvalidated_zh",
  evidenceBadgeText: "公开题库 IPIP-50 · 待本土验证",
  description:
    "采用心理学界公认实证基础最雄厚的五因素人格模型（OCEAN）与公共领域 IPIP-50 题库，全面评估开放性、尽责性、外向性、宜人性与神经质五个稳定特质维度。",
  purpose:
    "通过 50 道行为习惯自陈题（含正反向双平衡校验），清晰勾勒您在五大基本人格维度上的相对坐标与组合倾向，避免单一刻板类型标签。",
  theoreticalBasis:
    "Goldberg (1992, 1999) 维护的 International Personality Item Pool (IPIP) Big-Five Factor Markers 50 条目量表，对应五因素模型（Costa & McCrae, 1992）。",
  limitations:
    "1. 英文原版 IPIP-50 拥有大量学术研究，但本站简体中文条目的跨文化翻译—回译等值性与本土人群常模尚未完成独立实证验证，故不展示人群百分位排名。\n2. 人格维度无高低优劣之分：例如外向与内向、高神经质敏感与低神经质沉稳各有适应场景。\n3. 本评估仅用于个人探索与自我理解，不得用于招聘淘汰、学业分流或临床精神医学诊断。",
  privacySummary:
    "支持完全匿名作答；原始选项不写入服务器日志，随时可在个人中心查看多期对比或一键彻底清除全部记录。",
  estimatedMinutes: 10,
  targetAge: "通用人群",
  targetAudience: "希望基于主流学术人格科学框架系统了解自身特质轮廓的用户",
  sortOrder: 3,
  scoringConfig: {
    scoringType: "likert_5_mean",
    scaleMin: 1,
    scaleMax: 5,
    allowNormPercentile: false,
    allowIqConversion: false,
    customNotes:
      "每维 10 题按 1–5 点 Likert 计分（严格遵循 IPIP-50 官方反向键 6 - v 翻转），报告维度均值（1.00–5.00）及 0–100 内部尺度。",
  },
  evidence: {
    developerOrTeam: "Lewis R. Goldberg / IPIP 公共领域维护组（本站简体中文译写）",
    theoreticalFramework: "五因素人格模型（Five-Factor Model: O / C / E / A / N）",
    originalPublication: "A broad-bandwidth, public-domain, personality inventory measuring the lower-level facets of several five-factor models (1999)",
    firstPublishedYear: "1999",
    scaleVersion: "IPIP-50 简体中文译写 v1.0",
    licenseStatus: "国际公共领域开放量表（Public Domain, ipip.ori.org）",
    licenseNote: "原始英文条目免费向学术界与公众开放；中文译本尚未完成独立本土化验证。",
    targetAge: "一般成年人及青少年",
    targetPopulation: "一般人群自我探索与科研参考",
    scoringMethodSummary: "5 大维度各 10 题，按官方正反向键计分后计算 1.00–5.00 维度均值与 0–100 内部展示尺度。",
    reliabilityCronbachAlpha: "暂无经过验证的数据（本站中文译写版待真实样本 N≥30 检验）",
    reliabilityMcdonaldsOmega: "暂无经过验证的数据（待验证）",
    testRetestReliability: "暂无经过验证的数据（待验证）",
    reliabilityDetail: [
      {
        dimension: "O / C / E / A / N 五维度（各 10 题）",
        status: "待验证",
        value: "暂无经过验证的数据",
        note: "英文原版曾报告良好内部一致性，不得直接替代本站中文版的实证数据。",
      },
    ],
    validityContent: "已逐题回填对应 IPIP-50 英文原文及官方正反向计分键",
    validityConstruct: "暂无经过验证的数据（待跨文化五因子验证性因素分析）",
    validityConvergent: "暂无经过验证的数据（待验证）",
    validityDiscriminant: "暂无经过验证的数据（待验证）",
    validityCriterion: "暂无经过验证的数据（待验证）",
    normSource: "暂无经过验证的数据（不提供人群百分位）",
    normSampleSize: "0（尚未建立平台代表性常模）",
    normSamplingMethod: "暂无经过验证的数据",
    normAgeRange: "待采集验证",
    normRegionLanguage: "中国大陆简体中文（未经翻译—回译等值校验）",
    normCollectionDate: "尚未启动",
    normVerified: false,
    languageCulturalApplicability: "本站参照英文原题进行通俗化简体中文译写，但尚未经过跨文化测量等值检验。",
  },
  dimensions: [
    {
      code: "O",
      name: "开放性 (Openness)",
      shortName: "开放性",
      description: "反映好奇心、想象力、审美敏感度与对抽象新观念的接纳程度。",
      interpretationLow: "更倾向务实、熟悉与确定感，偏好经过验证的清晰路径而非抽象发散探索。",
      interpretationMid: "在务实落地与新鲜尝试之间保持均衡，既接纳合理创新也重视现实可行性。",
      interpretationHigh: "想象力活跃、好奇心旺盛，乐于思考抽象概念、多元视角与非传统路径。",
    },
    {
      code: "C",
      name: "尽责性 (Conscientiousness)",
      shortName: "尽责性",
      description: "反映自律性、计划条理、责任感与按步骤推进目标的持续能力。",
      interpretationLow: "偏好松弛随性的节奏，讨厌繁琐细则与死板日程，适合配合外部提醒机制收口。",
      interpretationMid: "具备基础的任务条理与执行自觉，在重大节点能稳住节奏，日常仍保留弹性。",
      interpretationHigh: "条理清晰、守时可靠且目标感强，习惯提前规划并把细节落实到位。",
    },
    {
      code: "E",
      name: "外向性 (Extraversion)",
      shortName: "外向性",
      description: "反映社交互动中的主动能量、群体活跃度与外部刺激唤醒偏好。",
      interpretationLow: "更习惯在独处或少数熟人深度对话中恢复能量，人群嘈杂环境下容易耗竭。",
      interpretationMid: "在社交活跃与安静独处之间切换自如，能量倾向随熟悉度与话题弹性调整。",
      interpretationHigh: "乐于发起互动并在热闹交流中感到振奋，通常更容易快速融入陌生群体。",
    },
    {
      code: "A",
      name: "宜人性 (Agreeableness)",
      shortName: "宜人性",
      description: "反映同理关怀、合作信任倾向、体恤他人与人际冲突缓和意愿。",
      interpretationLow: "沟通更直接客观、坚持原则边界，不容易为了迎合气氛而轻易妥协让步。",
      interpretationMid: "能在善意体谅他人与维护自身立场之间保持平衡，通常就事论事且友善。",
      interpretationHigh: "对他人感受敏锐而富有同理心，乐于配合与照顾团队和谐，给人温和可信之感。",
    },
    {
      code: "N",
      name: "神经质 / 情绪敏感度 (Neuroticism)",
      shortName: "情绪敏感度",
      description: "反映面对压力、不确定性或负面线索时的情绪唤醒强度与波动恢复特征。",
      interpretationLow: "面对日常波折与压力时情绪反应较平稳，较少长时间沉浸在焦虑或自责中。",
      interpretationMid: "面对压力会出现正常起伏与短暂担忧，但整体上能在合理时间内自我平复。",
      interpretationHigh: "对环境潜在风险与评价线索更为敏感，高压期容易感到紧张或反刍，建议配备减压锚点。",
    },
  ],
  questions: BIGFIVE_ITEMS.map((item) => ({
    dimensionCode: item.dimensionCode,
    questionType: "likert_5",
    assessmentMode: "self_report",
    prompt: item.prompt,
    reverseScored: item.reverseScored,
    theoreticalNote: item.theoreticalNote,
    explanation:
      "IPIP-50 五点自评条目（反向题由服务端自动按 6 - 原值 转换），所有维度均无优劣之分。",
    options: LIKERT_5_OPTIONS,
  })),
  references: [
    {
      citation:
        "Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. Psychological Assessment, 4(1), 26–42.",
      authors: "Goldberg, L. R.",
      year: "1992",
      title: "The development of markers for the Big-Five factor structure",
      journalOrPublisher: "Psychological Assessment",
      doiOrUrl: "https://doi.org/10.1037/1040-3590.4.1.26",
      relevanceNote: "奠定大五人格词汇学与因子标记条目框架。",
      verificationStatus: "verified_literature",
    },
    {
      citation:
        "Goldberg, L. R., et al. (2006). The international personality item pool and the future of public-domain personality measures. Journal of Research in Personality, 40(1), 84–96.",
      authors: "Goldberg, L. R., et al.",
      year: "2006",
      title: "The international personality item pool and the future of public-domain personality measures",
      journalOrPublisher: "Journal of Research in Personality",
      doiOrUrl: "https://doi.org/10.1016/j.jrp.2005.08.007",
      relevanceNote: "IPIP 公共领域题库（含 IPIP-50）方法论与开放版权体系出处。",
      verificationStatus: "verified_literature",
    },
  ],
};
