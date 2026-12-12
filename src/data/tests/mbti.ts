import type { SeedTestDefinition } from "./types";
import { mbtiMetadata } from "./mbti-meta";
import { mbtiQuestionsPart1 } from "./mbti-q1";
import { mbtiQuestionsPart2 } from "./mbti-q2";
import { mbtiQuestionsPart3 } from "./mbti-q3";

export const mbtiTest: SeedTestDefinition = {
  ...mbtiMetadata,
  questions: [
    ...mbtiQuestionsPart1,
    ...mbtiQuestionsPart2,
    ...mbtiQuestionsPart3,
  ],
};
