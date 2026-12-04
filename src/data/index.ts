// MindScope V2.0 — bank registry (generated).
export { COGNITIVE_BANK } from "./cognitive";
export { BIGFIVE_BANK } from "./bigfive";
export { MBTI_BANK } from "./mbti";
export { EQ_BANK } from "./eq";
export { SELF_BANK } from "./self";
export { HEXACO_BANK } from "./hexaco";
export { RIASEC_BANK } from "./riasec";
export { VALUES_BANK } from "./values";
export { CRITICAL_BANK } from "./critical";
export { LEARNING_BANK } from "./learning";
import { COGNITIVE_BANK } from "./cognitive";
import { BIGFIVE_BANK } from "./bigfive";
import { MBTI_BANK } from "./mbti";
import { EQ_BANK } from "./eq";
import { SELF_BANK } from "./self";
import { HEXACO_BANK } from "./hexaco";
import { RIASEC_BANK } from "./riasec";
import { VALUES_BANK } from "./values";
import { CRITICAL_BANK } from "./critical";
import { LEARNING_BANK } from "./learning";
import type { BankTest } from "../psychometrics/types";

export const ALL_BANKS: BankTest[] = [COGNITIVE_BANK, BIGFIVE_BANK, MBTI_BANK, EQ_BANK, SELF_BANK, HEXACO_BANK, RIASEC_BANK, VALUES_BANK, CRITICAL_BANK, LEARNING_BANK];
export const BANK_BY_SLUG: Record<string, BankTest> = Object.fromEntries(ALL_BANKS.map((b) => [b.slug, b]));
