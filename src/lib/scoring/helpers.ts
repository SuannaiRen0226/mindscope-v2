import type { TimingStatsData } from "@/types/assessment";
import type {
  ScoringAnswerInput,
  ScoringDimensionInput,
  ScoringOptionInput,
  ScoringQuestionInput,
} from "./types";

export function buildAnswerMap(
  answers: ScoringAnswerInput[]
): Map<string, ScoringAnswerInput> {
  const map = new Map<string, ScoringAnswerInput>();
  for (const ans of answers) {
    if (ans.questionId) {
      map.set(ans.questionId, ans);
    }
  }
  return map;
}

export function resolveSelectedOption(
  question: ScoringQuestionInput,
  answer: ScoringAnswerInput | undefined
): ScoringOptionInput | undefined {
  if (!answer?.selectedOptionId) return undefined;
  return question.options.find((opt) => opt.id === answer.selectedOptionId);
}

export function countAnsweredQuestions(
  questions: ScoringQuestionInput[],
  answerMap: Map<string, ScoringAnswerInput>
): number {
  let count = 0;
  for (const q of questions) {
    const ans = answerMap.get(q.id);
    if (!ans) continue;
    const hasOption = Boolean(ans.selectedOptionId && resolveSelectedOption(q, ans));
    const hasNumeric =
      typeof ans.numericValue === "number" && Number.isFinite(ans.numericValue);
    if (hasOption || hasNumeric) {
      count += 1;
    }
  }
  return count;
}

export function computeTimingStats(
  totalElapsedSec: number,
  questions: ScoringQuestionInput[],
  answers: ScoringAnswerInput[],
  notice: string
): TimingStatsData {
  const safeTotal =
    Number.isFinite(totalElapsedSec) && totalElapsedSec >= 0
      ? Math.round(totalElapsedSec)
      : 0;
  const totalCount = questions.length > 0 ? questions.length : 1;
  const averageSecPerQuestion = Number((safeTotal / totalCount).toFixed(1));

  const validSecList = answers
    .map((a) => a.reactionTimeMs)
    .filter((ms): ms is number => typeof ms === "number" && Number.isFinite(ms) && ms > 0)
    .map((ms) => Number((ms / 1000).toFixed(1)));

  const fastestSec =
    validSecList.length > 0 ? Math.min(...validSecList) : undefined;
  const slowestSec =
    validSecList.length > 0 ? Math.max(...validSecList) : undefined;

  return {
    totalElapsedSec: safeTotal,
    averageSecPerQuestion,
    fastestSec,
    slowestSec,
    notice,
  };
}

export function pickScoreLevelLabel(normalizedScore: number): string {
  if (normalizedScore >= 75) return "较高区间（相对优势）";
  if (normalizedScore >= 50) return "中等稳健区间";
  if (normalizedScore >= 25) return "待强化发展区间";
  return "低位波动区间";
}

export function pickDimensionInterpretation(
  normalizedScore: number,
  dim: ScoringDimensionInput
): string {
  if (normalizedScore >= 75) return dim.interpretationHigh;
  if (normalizedScore >= 45) return dim.interpretationMid;
  return dim.interpretationLow;
}
