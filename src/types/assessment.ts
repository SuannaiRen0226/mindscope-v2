export type TestCategory =
  | "cognitive"
  | "personality"
  | "mbti"
  | "emotional"
  | "screening"
  | "psychological";

export type QuestionType =
  | "cognitive_mcq"
  | "likert_5"
  | "situational_choice"
  | "single_choice"
  | "memory_sequence";

export type DifficultyLevel = "basic" | "medium" | "hard";

export interface CognitiveStimulusData {
  kind:
    | "matrix_3x3"
    | "rotation_2d"
    | "memory_sequence"
    | "symbol_map"
    | "pattern_grid"
    | "none";
  caption?: string;
  items?: string[];
  displayMs?: number;
  cells?: Array<{
    shape: "circle" | "square" | "triangle" | "diamond" | "cross" | "ring" | "blank";
    fill?: "solid" | "outline" | "striped";
    count?: number;
    rotation?: number;
    size?: "sm" | "md" | "lg";
  }>;
  targetShape?: "L" | "F" | "Z" | "P" | "T";
  targetRotation?: number;
  targetMirrored?: boolean;
  optionVisuals?: Record<
    string,
    {
      shape?: "circle" | "square" | "triangle" | "diamond" | "cross" | "ring" | "L" | "F" | "Z" | "P" | "T";
      fill?: "solid" | "outline" | "striped";
      count?: number;
      rotation?: number;
      mirrored?: boolean;
      size?: "sm" | "md" | "lg";
    }
  >;
}

export interface DimensionScoreItem {
  code: string;
  name: string;
  shortName: string;
  rawScore: number;
  maxRawScore: number;
  normalizedScore: number; // 0-100 仅作内部尺度展示，非正式常模百分位
  meanScore?: number; // Likert 1-5 均值
  correctCount?: number;
  totalCount?: number;
  levelLabel: string;
  // 双极维度字段（用于 MBTI 偏好）
  poleLeft?: string;
  poleRight?: string;
  leftPercent?: number;
  rightPercent?: number;
  uncertainZone?: boolean;
  // 情绪能力主客观拆分
  objectiveScore?: number | null;
  subjectiveScore?: number | null;
  interpretation: string;
}

export interface DifficultyBreakdownItem {
  difficulty: DifficultyLevel;
  label: string;
  correct: number;
  total: number;
  accuracyPercent: number;
}

export interface TimingStatsData {
  totalElapsedSec: number;
  averageSecPerQuestion: number;
  fastestSec?: number;
  slowestSec?: number;
  notice: string;
}

export interface ScreeningSummaryData {
  totalScore: number;
  maxScore: number;
  /** 文献参考提示区间；如 PSS-10 无公认临床分界则为 null */
  referenceBand: string | null;
  referenceBandNote: string;
  timeframeLabel: string;
  /** PHQ-9 第 9 题（自伤/轻生意念）> 0 分时为 true，触发高优先级援助指引 */
  selfHarmFlag: boolean;
  supportNotice: string;
}

export interface RawSummaryData {
  testSlug: string;
  testTitle: string;
  category: TestCategory;
  evidenceTier: string;
  answeredCount: number;
  totalQuestions: number;
  overallPercent?: number;
  overallAccuracyPercent?: number;
  totalCorrect?: number;
  mbtiCode?: string;
  mbtiUncertainAxes?: string[];
  objectiveVsSubjectiveGap?: {
    objectivePercent: number;
    subjectivePercent: number;
    gapPoints: number;
    note: string;
  } | null;
  screening?: ScreeningSummaryData | null;
}

export interface AIReportSections {
  overview: string;
  dimensionAnalyses: Array<{
    dimensionCode: string;
    dimensionName: string;
    whatItSuggests: string;
    whatItDoesNotMean: string;
  }>;
  crossDimensionLinks: string[];
  strengths: string[];
  potentialBlindSpots: string[];
  realLifeManifestations: {
    learning: string;
    dailyLife: string;
    relationships: string;
    communication: string;
    decisionMaking: string;
    stressCoping: string;
  };
  developmentSuggestions: Array<{
    target: string;
    action: string;
  }>;
  scientificLimitations: string;
}
