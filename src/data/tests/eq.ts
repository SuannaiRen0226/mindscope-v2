import type { SeedTestDefinition } from "./types";
import { eqMetadata } from "./eq-meta";
import { eqObjectiveQuestions } from "./eq-q1";
import { eqSelfReportQuestions } from "./eq-q2";
import { eqExtraObjectiveQuestions, eqExtraSelfReportQuestions } from "./eq-q3";

export const eqTest: SeedTestDefinition = {
  ...eqMetadata,
  questions: [
    ...eqObjectiveQuestions,
    ...eqExtraObjectiveQuestions,
    ...eqSelfReportQuestions,
    ...eqExtraSelfReportQuestions,
  ],
};
