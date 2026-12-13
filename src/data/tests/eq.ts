import type { SeedTestDefinition } from "./types";
import { eqMetadata } from "./eq-meta";
import { eqObjectiveQuestions } from "./eq-q1";
import { eqSelfReportQuestions } from "./eq-q2";
import { eqExtraObjectiveQuestions, eqExtraSelfReportQuestions } from "./eq-q3";
import { eqExtraObjectiveQuestions2, eqExtraSelfReportQuestions2 } from "./eq-q4";

export const eqTest: SeedTestDefinition = {
  ...eqMetadata,
  questions: [
    ...eqObjectiveQuestions,
    ...eqExtraObjectiveQuestions,
    ...eqExtraObjectiveQuestions2,
    ...eqSelfReportQuestions,
    ...eqExtraSelfReportQuestions,
    ...eqExtraSelfReportQuestions2,
  ],
};
