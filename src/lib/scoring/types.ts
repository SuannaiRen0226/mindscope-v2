import type {
  DifficultyBreakdownItem,
  DifficultyLevel,
  DimensionScoreItem,
  QuestionType,
  RawSummaryData,
  TestCategory,
  TimingStatsData,
} from "@/types/assessment";

export interface ScoringOptionInput {
  id: string;
  label: string;
  text: string;
  value: number;
  pole?: string | null;
  isCorrect: boolean;
}

export interface ScoringQuestionInput {
  id: string;
  dimensionCode: string;
  secondaryDimensionCode?: string | null;
  questionType: QuestionType | string;
  assessmentMode: string; // 'objective_task' | 'self_report' | 'situational_preference'
  difficulty?: DifficultyLevel | string | null;
  reverseScored: boolean;
  weight: number;
  options: ScoringOptionInput[];
}

export interface ScoringDimensionInput {
  code: string;
  name: string;
  shortName: string;
  description: string;
  interpretationLow: string;
  interpretationMid: string;
  interpretationHigh: string;
  poleLeft?: string | null;
  poleRight?: string | null;
}

export interface ScoringAnswerInput {
  questionId: string;
  selectedOptionId?: string | null;
  numericValue?: number | null;
  reactionTimeMs?: number | null;
}

export interface ScoringConfigInput {
  scoringType:
    | "cognitive_objective"
    | "likert_5_mean"
    | "bipolar_preference"
    | "eq_hybrid"
    | "screening_sum"
    | "reflective_likert";
  scaleMin?: number;
  scaleMax?: number;
  allowNormPercentile: boolean;
  allowIqConversion: boolean;
  uncertaintyBandLow?: number;
  uncertaintyBandHigh?: number;
  customNotes?: string;
}

export interface ScoringTestMeta {
  slug: string;
  title: string;
  category: TestCategory | string;
  evidenceTier: string;
}

export interface ComputeScoreParams {
  test: ScoringTestMeta;
  scoringConfig: ScoringConfigInput;
  dimensions: ScoringDimensionInput[];
  questions: ScoringQuestionInput[];
  answers: ScoringAnswerInput[];
  totalElapsedSec: number;
}

export interface ScoringComputationOutput {
  scoringModel: string;
  rawSummary: RawSummaryData;
  dimensionScores: DimensionScoreItem[];
  difficultyBreakdown: DifficultyBreakdownItem[] | null;
  timingStats: TimingStatsData;
  interpretationScope: string;
  normativeNote: string;
  confidenceNote: string;
}
