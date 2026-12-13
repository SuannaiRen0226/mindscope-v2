import type { SeedTestDefinition } from "./types";
import { cognitiveMetadata } from "./cognitive-meta";
import { cognitiveQuestionsPart1 } from "./cognitive-q1";
import { cognitiveQuestionsPart2 } from "./cognitive-q2";
import { cognitiveQuestionsPart3 } from "./cognitive-q3";
import { cognitiveQuestionsPart4 } from "./cognitive-q4";

export const cognitiveTest: SeedTestDefinition = {
  ...cognitiveMetadata,
  questions: [
    ...cognitiveQuestionsPart1,
    ...cognitiveQuestionsPart2,
    ...cognitiveQuestionsPart3,
    ...cognitiveQuestionsPart4,
  ],
};
