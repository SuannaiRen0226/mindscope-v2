import { scoreCognitiveAssessment } from "./cognitive";
import { scoreEqAssessment } from "./eq";
import { scoreMbtiAssessment } from "./mbti";
import { scoreScreeningAssessment } from "./screening";
import type { ComputeScoreParams, ScoringComputationOutput } from "./types";

export * from "./types";

export function computeAssessmentScore(
  params: ComputeScoreParams
): ScoringComputationOutput {
  const { scoringType } = params.scoringConfig;

  switch (scoringType) {
    case "cognitive_objective":
      return scoreCognitiveAssessment(params);
    case "eq_hybrid":
    case "likert_5_mean":
    case "reflective_likert":
      return scoreEqAssessment(params);
    case "bipolar_preference":
      return scoreMbtiAssessment(params);
    case "screening_sum":
      return scoreScreeningAssessment(params);
    default:
      return scoreEqAssessment(params);
  }
}
