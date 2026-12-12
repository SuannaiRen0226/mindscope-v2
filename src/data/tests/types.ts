import type { CognitiveStimulusData, DifficultyLevel, QuestionType, TestCategory } from "@/types/assessment";
import type { EvidenceTier } from "@/lib/utils";

export interface SeedOption {
  label: string;
  text: string;
  value: number;
  pole?: string;
  isCorrect?: boolean;
}

export interface SeedQuestion {
  dimensionCode: string;
  secondaryDimensionCode?: string;
  questionType: QuestionType;
  assessmentMode: "objective_task" | "self_report" | "situational_preference";
  prompt: string;
  stimulus?: CognitiveStimulusData;
  difficulty?: DifficultyLevel;
  reverseScored?: boolean;
  timeLimitSec?: number;
  theoreticalNote?: string;
  explanation?: string;
  weight?: number;
  options: SeedOption[];
}

export interface SeedDimension {
  code: string;
  name: string;
  shortName: string;
  description: string;
  interpretationLow: string;
  interpretationMid: string;
  interpretationHigh: string;
  poleLeft?: string;
  poleRight?: string;
}

export interface SeedReference {
  citation: string;
  authors: string;
  year: string;
  title: string;
  journalOrPublisher: string;
  doiOrUrl?: string;
  relevanceNote: string;
  verificationStatus: "verified_literature" | "theory_reference" | "pending";
}

export interface SeedTestDefinition {
  slug: string;
  title: string;
  subtitle: string;
  category: TestCategory;
  evidenceTier: EvidenceTier;
  evidenceBadgeText: string;
  description: string;
  purpose: string;
  theoreticalBasis: string;
  limitations: string;
  privacySummary: string;
  estimatedMinutes: number;
  targetAge: string;
  targetAudience: string;
  sortOrder: number;
  scoringConfig: {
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
  };
  evidence: {
    developerOrTeam: string;
    theoreticalFramework: string;
    originalPublication: string;
    firstPublishedYear: string;
    scaleVersion: string;
    licenseStatus: string;
    licenseNote: string;
    targetAge: string;
    targetPopulation: string;
    scoringMethodSummary: string;
    reliabilityCronbachAlpha: string;
    reliabilityMcdonaldsOmega: string;
    testRetestReliability: string;
    reliabilityDetail: Array<{
      dimension: string;
      status: string;
      value: string;
      note: string;
    }>;
    validityContent: string;
    validityConstruct: string;
    validityConvergent: string;
    validityDiscriminant: string;
    validityCriterion: string;
    normSource: string;
    normSampleSize: string;
    normSamplingMethod: string;
    normAgeRange: string;
    normRegionLanguage: string;
    normCollectionDate: string;
    normVerified: boolean;
    languageCulturalApplicability: string;
  };
  dimensions: SeedDimension[];
  questions: SeedQuestion[];
  references: SeedReference[];
}
