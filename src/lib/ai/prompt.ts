import { z } from "zod";
import type {
  AIReportSections,
  DifficultyBreakdownItem,
  DimensionScoreItem,
  RawSummaryData,
  TimingStatsData,
} from "@/types/assessment";

export const AI_PROMPT_VERSION = "mindscope-analysis-v2.2";

export const aiReportSectionsSchema: z.ZodType<AIReportSections> = z.object({
  overview: z.string().min(20),
  dimensionAnalyses: z
    .array(
      z.object({
        dimensionCode: z.string().min(1),
        dimensionName: z.string().min(1),
        whatItSuggests: z.string().min(10),
        whatItDoesNotMean: z.string().min(10),
      })
    )
    .min(1),
  crossDimensionLinks: z.array(z.string().min(8)).min(2),
  strengths: z.array(z.string().min(6)).min(2),
  potentialBlindSpots: z.array(z.string().min(6)).min(2),
  realLifeManifestations: z.object({
    learning: z.string().min(10),
    dailyLife: z.string().min(10),
    relationships: z.string().min(10),
    communication: z.string().min(10),
    decisionMaking: z.string().min(10),
    stressCoping: z.string().min(10),
  }),
  developmentSuggestions: z
    .array(
      z.object({
        target: z.string().min(2),
        action: z.string().min(8),
      })
    )
    .min(2),
  scientificLimitations: z.string().min(20),
});

export interface AnalysisGenerationInput {
  testSlug: string;
  testTitle: string;
  theoreticalBasis: string;
  limitations: string;
  rawSummary: RawSummaryData;
  dimensionScores: DimensionScoreItem[];
  difficultyBreakdown: DifficultyBreakdownItem[] | null;
  timingStats: TimingStatsData | null;
  interpretationScope: string;
  normativeNote: string;
  confidenceNote: string;
}

export function buildAnalysisMessages(input: AnalysisGenerationInput): Array<{
  role: "system" | "user";
  content: string;
}> {
  const systemPrompt = [
    "你是 MindScope（心智视界）心理测量与认知分析写作助手。",
    "你只负责根据已经由确定性程序计算好的结构化分数，用客观、专业、温和、可理解的简体中文撰写解读报告。",
    "",
    "【绝对禁令（不可违反任何一条）】",
    "1. 严禁修改、重算或编造任何原始分数、百分比、正确率、等级或常模排名。",
    "2. 严禁将自研认知得分换算为标准 IQ 分数，严禁将自研情商分称为标准化商业 EQ 分数。",
    "3. 严禁编造心理学论文、作者姓名、实验数据、Cronbach Alpha 或未提供的样本常模。",
    "4. 严禁进行任何医学或精神疾病诊断（不得提及抑郁症、焦虑症、ADHD、人格障碍诊断结论）。",
    "5. 严禁对人格偏好（如 MBTI E/I、S/N、T/F、J/P）作高低优劣评价，不得推断政治立场、宗教信仰或婚恋宿命论。",
    "6. 必须使用概率性、条件性、探索性表达（例如“本次任务表现出……倾向”、“在特定情境下可能体现为……”），避免绝对化断言。",
    "7. 每条维度分析必须明确写出“代表什么（whatItSuggests）”与“不代表什么（whatItDoesNotMean）”。",
    "8. 仅输出严格合法的 JSON 对象，不得包含 markdown 代码块标记或其他多余解释文字。",
  ].join("\n");

  const structuredPayload = {
    testSlug: input.testSlug,
    testTitle: input.testTitle,
    theoreticalBasis: input.theoreticalBasis,
    rawSummary: input.rawSummary,
    dimensionScores: input.dimensionScores,
    difficultyBreakdown: input.difficultyBreakdown,
    timingStats: input.timingStats,
    interpretationScope: input.interpretationScope,
    normativeNote: input.normativeNote,
    confidenceNote: input.confidenceNote,
    requiredJsonShape: {
      overview: "string (200-350字综合概述)",
      dimensionAnalyses: [
        {
          dimensionCode: "对应 dimensionScores.code",
          dimensionName: "对应 dimensionScores.name",
          whatItSuggests: "该结果本次反映出什么特征",
          whatItDoesNotMean: "明确划定不能据此过度推论什么",
        },
      ],
      crossDimensionLinks: ["2-4条跨维度联动特征"],
      strengths: ["3-4条基于高分/偏好特征的实际优势"],
      potentialBlindSpots: ["2-4条基于低分/单侧偏重/主客观偏差的潜在盲点"],
      realLifeManifestations: {
        learning: "学习风格表现",
        dailyLife: "日常生活习惯",
        relationships: "人际与亲密关系互动",
        communication: "沟通与协作风格",
        decisionMaking: "决策模式倾向",
        stressCoping: "压力下的应对反应",
      },
      developmentSuggestions: [
        {
          target: "建议目标维度或场景",
          action: "具体可执行、可观测的微习惯建议",
        },
      ],
      scientificLimitations: "重申科学边界、测量误差与非诊断声明",
    },
  };

  return [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `请严格基于以下确定性评估数据生成 8 段式 JSON 报告：\n${JSON.stringify(
        structuredPayload
      )}`,
    },
  ];
}
