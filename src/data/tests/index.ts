import type { SeedTestDefinition } from "./types";
import { cognitiveTest } from "./cognitive";
import { bigfiveTest } from "./bigfive";
import { eqTest } from "./eq";
import { mbtiTest } from "./mbti";
import { phq9Test } from "./phq9";
import { gad7Test } from "./gad7";
import { pssTest } from "./pss";

export const SEED_TESTS: SeedTestDefinition[] = [
  cognitiveTest,
  mbtiTest,
  bigfiveTest,
  eqTest,
  phq9Test,
  gad7Test,
  pssTest,
];

export const SEED_TEST_BY_SLUG: Record<string, SeedTestDefinition> = {
  cognitive: cognitiveTest,
  mbti: mbtiTest,
  bigfive: bigfiveTest,
  eq: eqTest,
  phq9: phq9Test,
  gad7: gad7Test,
  pss: pssTest,
};
