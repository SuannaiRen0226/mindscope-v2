// MindScope V2.0 — deterministic scoring engine (Stage 2, pure TS).
// Zero React / DOM / DB dependency. All rules read scoring keys from the
// bank data (src/data/*, as seeded); nothing here invents or rewrites a
// question or a scoring key.
//
// Hard prohibitions enforced by construction (fields are present and null,
// so a renderer cannot accidentally render a forbidden number):
//   - cognitive: no IQ, no percentile; forms are NOT equated, raw scores
//     across forms must not be directly compared (see comparabilityNote).
//   - bigfive: no high/medium/low cut-offs without evidence; the Chinese
//     IPIP items are labelled non-standardised translation.
//   - mbti: 45%-55% is locked to "no clear preference (×)" everywhere.
//   - eq: three parts scored independently; NO composite total; NO inference
//     of over-/under-estimation from any gap between parts.
//   - self: NO 0-100 psychological index; sub-constructs with < 2 answered
//     items report raw responses only, never a mean.
//   - learning: task part and self-report are NEVER combined into a total.
//   - riasec: interest != ability and != fit. values: ranking carries NO
//     evaluative (better/worse) judgement.

import type { BankQuestion, BankTest } from "./types";
import { interleaveRoundRobin, sampleBalanced, shuffleWithStringSeed } from "./shuffle";

export const SCORE_CONTRACT_VERSION = "v2.0.0-stage2";

/** One response. Choice items: the stable option `key` (preferred) or a
 *  0-based option index (accepted for robustness, resolved to the key).
 *  Likert items: the number 1-5. */
export type AnswerValue = string | number;
export type AnswerMap = Record<string, AnswerValue>;

export interface ScoreIssue {
  code: string;
  reason: string;
}

export interface BaseScore {
  testSlug: string;
  /** Questions the form actually contains. */
  total: number;
  answered: number;
  missing: string[];
  /** Responses that could not be interpreted (unknown key / out-of-range). */
  invalid: ScoreIssue[];
  notes: string[];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return round2(values.reduce((a, b) => a + b, 0) / values.length);
}

/** Resolve a response to the stable option key, or null (recorded invalid). */
function resolveOptionKey(
  q: BankQuestion,
  value: AnswerValue,
  invalid: ScoreIssue[],
): string | null {
  const options = q.options ?? [];
  if (typeof value === "string") {
    if (options.some((o) => o.key === value)) return value;
    invalid.push({ code: q.code, reason: `未知选项 key: ${value}` });
    return null;
  }
  if (Number.isInteger(value) && value >= 0 && value < options.length) {
    return options[value].key;
  }
  invalid.push({ code: q.code, reason: `选项序号越界: ${value}` });
  return null;
}

/** Resolve a Likert 1-5 response (number, or numeric string), or null. */
function resolveLikert(
  q: BankQuestion,
  value: AnswerValue,
  invalid: ScoreIssue[],
): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isFinite(n) && Number.isInteger(n) && n >= 1 && n <= 5) return n;
  invalid.push({ code: q.code, reason: `李克特作答超出 1-5: ${String(value)}` });
  return null;
}

function likertScoredValue(q: BankQuestion, raw: number): number {
  return q.reverseScored ? 6 - raw : raw;
}

function questionsByDimension(bank: BankTest): Map<string, BankQuestion[]> {
  const m = new Map<string, BankQuestion[]>();
  for (const q of bank.questions) {
    const list = m.get(q.dimension) ?? [];
    list.push(q);
    m.set(q.dimension, list);
  }
  return m;
}

export interface LikertDimensionScore {
  key: string;
  name: string;
  /** Items in the dimension (bank). */
  items: number;
  answered: number;
  /** Raw sum; null unless every item in the dimension was answered. */
  raw: number | null;
  rawMin: number;
  rawMax: number;
  /** Mean of answered items, 1-5; null when nothing answered. */
  mean: number | null;
  /** Rank of this mean among dimensions (1 = highest); null if no mean. */
  rankWithinScale: number | null;
  /** Mean minus the test grand mean (scale-internal relative position). */
  deviationFromGrandMean: number | null;
}

/**
 * Generic Likert scorer (bigfive / hexaco / riasec / values / self /
 * eq self-report & empathy / learning self-report). Reverse items use
 * 6 - v. No high/medium/low thresholds are produced anywhere.
 */
export function scoreLikertDimensions(
  bank: BankTest,
  answers: AnswerMap,
  dimensionKeys?: string[],
): { dimensions: LikertDimensionScore[]; grandMean: number | null; invalid: ScoreIssue[] } {
  const invalid: ScoreIssue[] = [];
  const byDim = questionsByDimension(bank);
  const keys = dimensionKeys ?? bank.dimensions.map((d) => d.key);
  const dims: LikertDimensionScore[] = [];
  const allValues: number[] = [];
  for (const key of keys) {
    const dim = bank.dimensions.find((d) => d.key === key);
    const qs = byDim.get(key) ?? [];
    const values: number[] = [];
    for (const q of qs) {
      const raw = answers[q.code];
      if (raw === undefined) continue;
      const v = resolveLikert(q, raw, invalid);
      if (v === null) continue;
      const scored = likertScoredValue(q, v);
      values.push(scored);
      allValues.push(scored);
    }
    const m = mean(values);
    dims.push({
      key,
      name: dim?.name ?? key,
      items: qs.length,
      answered: values.length,
      raw: values.length === qs.length && qs.length > 0 ? values.reduce((a, b) => a + b, 0) : null,
      rawMin: qs.length,
      rawMax: qs.length * 5,
      mean: m,
      rankWithinScale: null,
      deviationFromGrandMean: null,
    });
  }
  const grandMean = mean(allValues);
  const ranked = dims
    .filter((d) => d.mean !== null)
    .sort((a, b) => (b.mean as number) - (a.mean as number));
  ranked.forEach((d, i) => {
    d.rankWithinScale = i + 1;
    d.deviationFromGrandMean =
      grandMean === null || d.mean === null ? null : round2(d.mean - grandMean);
  });
  return { dimensions: dims, grandMean, invalid };
}

// ---------------------------------------------------------------------------
// Cognitive
// ---------------------------------------------------------------------------

export type CognitiveFormCode = "COG-CLASSIC-48" | "COG-FORM-64" | "COG-FORM-80";

export const COGNITIVE_FORM_SIZES: Record<CognitiveFormCode, number> = {
  "COG-CLASSIC-48": 48,
  "COG-FORM-64": 64,
  "COG-FORM-80": 80,
};

export const COGNITIVE_COMPARABILITY_NOTE =
  "不同试卷（经典 48 / 标准 64 / 进阶 80）未经等值性验证，原始分不可直接比较；本报告不换算 IQ，不提供百分位。";

/** Working-memory grouping. Bank subDimension values (Stage 1 seed):
 *  "短时保持" = retention; "工作记忆操作（倒序/重组）" = operation.
 *  GAP (see CHANGELOG_STAGE2.md): COG-034 / COG-036 / COG-083 carry no
 *  subDimension and no stimulus — their stems are mental-operation tasks
 *  ("请在心里完成…把每个数…"), so they are classified as operation by
 *  this rule, not by editing the bank. */
export type MemoryGroup = "retention" | "operation";
export function classifyMemoryItem(q: BankQuestion): MemoryGroup {
  if (q.subDimension === "短时保持") return "retention";
  return "operation";
}

export interface CognitiveForm {
  formCode: CognitiveFormCode;
  items: BankQuestion[];
  /** Per-dimension item counts actually drawn. */
  perDimension: Record<string, number>;
  /** Difficulty counts actually drawn, per dimension. */
  difficultyPerDimension: Record<string, Record<string, number>>;
  /** Memory items, forced into one contiguous block (retention group
   *  first, then operation group). This block is the documented exception
   *  to the no-same-dimension-consecutive rule, which otherwise holds for
   *  the interleaved part of the form. */
  memoryBlock: { retention: string[]; operation: string[] };
  seed: string;
}

const COGNITIVE_DIM_ORDER = [
  "logic",
  "abstract",
  "number",
  "verbal",
  "spatial",
  "memory",
  "pattern",
  "solve",
];

/**
 * Build a cognitive form from the 120-item pool (15/dimension, 5/5/5
 * difficulty per dimension since Stage 6).
 *  - 48 classic: the fixed `classic === true` items (6/dimension).
 *  - 64 standard: 8/dimension, difficulty-balanced take rotating
 *    3/3/2 across dimensions (deterministic seeded shuffle per stratum).
 *  - 80 advanced: 10/dimension, difficulty-balanced take rotating
 *    4/3/3 across dimensions.
 * Order: the 7 non-memory dimensions round-robin interleaved (no two
 * adjacent items share a dimension); the memory block is appended as one
 * contiguous block (retention group, then operation group).
 */
export function buildCognitiveForm(
  bank: BankTest,
  formCode: CognitiveFormCode,
  seed = "mindscope-v2",
): CognitiveForm {
  const byDim = questionsByDimension(bank);
  const dims = COGNITIVE_DIM_ORDER.filter((d) => byDim.has(d));
  if (dims.length !== 8) {
    throw new Error(`认知题库维度不完整: 期望 8 个，实际 ${dims.length}`);
  }
  const perDimension: Record<string, number> = {};
  const difficultyPerDimension: Record<string, Record<string, number>> = {};
  const picked: BankQuestion[] = [];

  if (formCode === "COG-CLASSIC-48") {
    for (const d of dims) {
      const items = (byDim.get(d) ?? []).filter((q) => q.classic === true);
      if (items.length !== 6) {
        throw new Error(`经典 48 卷: 维度 ${d} 的 classic 题应为 6 道，实际 ${items.length}`);
      }
      picked.push(...items);
      perDimension[d] = 6;
      difficultyPerDimension[d] = countDifficulties(items);
    }
  } else {
    const perDim = formCode === "COG-FORM-64" ? 8 : 10;
    // Rotating take patterns keep the total difficulty balance near-even
    // across dimensions instead of favouring one stratum everywhere.
    const patterns64: Record<string, number>[] = [
      { basic: 3, medium: 3, hard: 2 },
      { basic: 3, medium: 2, hard: 3 },
      { basic: 2, medium: 3, hard: 3 },
    ];
    const patterns80: Record<string, number>[] = [
      { basic: 4, medium: 3, hard: 3 },
      { basic: 3, medium: 4, hard: 3 },
      { basic: 3, medium: 3, hard: 4 },
    ];
    const patterns = formCode === "COG-FORM-64" ? patterns64 : patterns80;
    dims.forEach((d, i) => {
      const pool = byDim.get(d) ?? [];
      const take = patterns[i % patterns.length];
      const drawn = sampleBalanced(pool, take, `${seed}:${formCode}:${d}`);
      if (drawn.length !== perDim) {
        throw new Error(`抽题失败: 维度 ${d} 应抽 ${perDim} 道，实际 ${drawn.length}`);
      }
      picked.push(...drawn);
      perDimension[d] = perDim;
      difficultyPerDimension[d] = countDifficulties(drawn);
    });
  }

  const memoryItems = picked.filter((q) => q.dimension === "memory");
  const retention = memoryItems
    .filter((q) => classifyMemoryItem(q) === "retention")
    .map((q) => q.code);
  const operation = memoryItems
    .filter((q) => classifyMemoryItem(q) === "operation")
    .map((q) => q.code);
  // Deterministic order inside the memory block: bank order within group.
  const memoryBlockItems = [
    ...memoryItems.filter((q) => classifyMemoryItem(q) === "retention"),
    ...memoryItems.filter((q) => classifyMemoryItem(q) === "operation"),
  ];
  const otherGroups = dims
    .filter((d) => d !== "memory")
    .map((d) => shuffleWithStringSeed(picked.filter((q) => q.dimension === d), `${seed}:${formCode}:${d}:order`));
  const items = [...interleaveRoundRobin(otherGroups), ...memoryBlockItems];
  return {
    formCode,
    items,
    perDimension,
    difficultyPerDimension,
    memoryBlock: { retention, operation },
    seed,
  };
}

function countDifficulties(items: BankQuestion[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const q of items) m[q.difficulty ?? "null"] = (m[q.difficulty ?? "null"] ?? 0) + 1;
  return m;
}

export interface CognitiveDimensionScore {
  key: string;
  name: string;
  correct: number;
  total: number;
  accuracy: number | null;
}

export interface CognitiveScore extends BaseScore {
  formCode: CognitiveFormCode;
  correct: number;
  accuracy: number | null;
  byDimension: CognitiveDimensionScore[];
  byDifficulty: Record<string, { correct: number; total: number; accuracy: number | null }>;
  memory: {
    retention: { correct: number; total: number };
    operation: { correct: number; total: number };
  };
  /** Always null: IQ is never computed. */
  iq: null;
  /** Always null: percentiles are never computed (no norms). */
  percentile: null;
  comparabilityNote: string;
}

export function scoreCognitive(
  bank: BankTest,
  form: CognitiveForm,
  answers: AnswerMap,
): CognitiveScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  let correct = 0;
  const byDim = new Map<string, { correct: number; total: number }>();
  const byDiff = new Map<string, { correct: number; total: number }>();
  const memory = {
    retention: { correct: 0, total: 0 },
    operation: { correct: 0, total: 0 },
  };
  for (const q of form.items) {
    const dim = byDim.get(q.dimension) ?? { correct: 0, total: 0 };
    const diff = byDiff.get(q.difficulty ?? "null") ?? { correct: 0, total: 0 };
    dim.total += 1;
    diff.total += 1;
    if (q.dimension === "memory") {
      memory[classifyMemoryItem(q)].total += 1;
    }
    const raw = answers[q.code];
    if (raw === undefined) {
      missing.push(q.code);
      byDim.set(q.dimension, dim);
      byDiff.set(q.difficulty ?? "null", diff);
      continue;
    }
    const key = resolveOptionKey(q, raw, invalid);
    if (key === null) {
      byDim.set(q.dimension, dim);
      byDiff.set(q.difficulty ?? "null", diff);
      continue;
    }
    const correctKey = (q.options ?? [])[q.answer ?? -1]?.key;
    if (key === correctKey) {
      correct += 1;
      dim.correct += 1;
      diff.correct += 1;
      if (q.dimension === "memory") memory[classifyMemoryItem(q)].correct += 1;
    }
    byDim.set(q.dimension, dim);
    byDiff.set(q.difficulty ?? "null", diff);
  }
  const total = form.items.length;
  const byDimension: CognitiveDimensionScore[] = bank.dimensions
    .filter((d) => byDim.has(d.key))
    .map((d) => {
      const s = byDim.get(d.key) as { correct: number; total: number };
      return {
        key: d.key,
        name: d.name,
        correct: s.correct,
        total: s.total,
        accuracy: s.total > 0 ? round2(s.correct / s.total) : null,
      };
    });
  const byDifficulty: CognitiveScore["byDifficulty"] = {};
  for (const [k, s] of byDiff) {
    byDifficulty[k] = {
      correct: s.correct,
      total: s.total,
      accuracy: s.total > 0 ? round2(s.correct / s.total) : null,
    };
  }
  return {
    testSlug: bank.slug,
    formCode: form.formCode,
    total,
    answered: total - missing.length,
    missing,
    invalid,
    correct,
    accuracy: total > 0 ? round2(correct / total) : null,
    byDimension,
    byDifficulty,
    memory,
    iq: null,
    percentile: null,
    comparabilityNote: COGNITIVE_COMPARABILITY_NOTE,
    notes: [COGNITIVE_COMPARABILITY_NOTE, "工作记忆分短时保持与工作记忆操作两组报告。"],
  };
}

// ---------------------------------------------------------------------------
// Big Five (IPIP-50)
// ---------------------------------------------------------------------------

export interface BigFiveScore extends BaseScore {
  dimensions: LikertDimensionScore[];
  grandMean: number | null;
  /** Always present: the Chinese items are a non-standardised translation. */
  translationNote: string;
  /** No cut-offs exist: this is always null by design. */
  levelThresholds: null;
}

export function scoreBigFive(bank: BankTest, answers: AnswerMap): BigFiveScore {
  const { dimensions, grandMean, invalid } = scoreLikertDimensions(bank, answers);
  const missing = bank.questions.filter((q) => answers[q.code] === undefined).map((q) => q.code);
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    dimensions,
    grandMean,
    translationNote:
      "中文条目为本站参照 IPIP 英文原文的译写，未经过翻译—回译与跨文化等值性验证，非标准化译写；英文原版的研究数据不能直接当作本译写版的信效度。",
    levelThresholds: null,
    notes: [
      "按 IPIP 官方评分键反向计分（6 − 原始分）；原始总分 10–50，均分 1–5；仅报告量表内相对位置，不使用无依据的高/中/低分级阈值。",
    ],
  };
}

// ---------------------------------------------------------------------------
// MBTI (forced 3-choice)
// ---------------------------------------------------------------------------

export const MBTI_POLES: Record<string, [string, string]> = {
  EI: ["E", "I"],
  SN: ["S", "N"],
  TF: ["T", "F"],
  JP: ["J", "P"],
};

/** Inclusive band: inside [0.45, 0.55] the dimension is locked to ×. */
export const MBTI_NO_PREFERENCE_BAND: [number, number] = [0.45, 0.55];

export interface MbtiDimensionScore {
  key: string;
  name: string;
  poleA: string;
  poleB: string;
  poleAPoints: number;
  poleBPoints: number;
  answered: number;
  /** Share of pole A among answered points; null when nothing answered. */
  poleAPct: number | null;
  preference: string;
  noPreference: boolean;
}

export interface MbtiScore extends BaseScore {
  dimensions: MbtiDimensionScore[];
  /** e.g. "ENFP" or "E×FP": × marks a locked no-preference dimension. */
  typeCode: string;
  renderingContract: string;
}

export function scoreMbti(bank: BankTest, answers: AnswerMap): MbtiScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  const byDim = questionsByDimension(bank);
  const dimensions: MbtiDimensionScore[] = [];
  for (const dim of bank.dimensions) {
    const [poleA, poleB] = MBTI_POLES[dim.key] ?? ["?", "?"];
    let a = 0;
    let b = 0;
    let answered = 0;
    for (const q of byDim.get(dim.key) ?? []) {
      const raw = answers[q.code];
      if (raw === undefined) {
        missing.push(q.code);
        continue;
      }
      const key = resolveOptionKey(q, raw, invalid);
      if (key === null) continue;
      const pole = (q.options ?? []).find((o) => o.key === key)?.pole;
      if (pole === "middle") {
        a += 0.5;
        b += 0.5;
      } else if (pole === poleA) {
        a += 1;
      } else if (pole === poleB) {
        b += 1;
      } else {
        invalid.push({ code: q.code, reason: `未知 pole: ${String(pole)}` });
        continue;
      }
      answered += 1;
    }
    const total = a + b;
    const pct = total > 0 ? round2(a / total) : null;
    const noPreference =
      pct === null || (pct >= MBTI_NO_PREFERENCE_BAND[0] && pct <= MBTI_NO_PREFERENCE_BAND[1]);
    const preference = noPreference ? "×" : pct !== null && pct > MBTI_NO_PREFERENCE_BAND[1] ? poleA : poleB;
    dimensions.push({
      key: dim.key,
      name: dim.name,
      poleA,
      poleB,
      poleAPoints: a,
      poleBPoints: b,
      answered,
      poleAPct: pct,
      preference,
      noPreference,
    });
  }
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    dimensions,
    typeCode: dimensions.map((d) => d.preference).join(""),
    renderingContract:
      "45%–55% 强制锁定为无明显偏好（×）；图表、字母卡、综述与分析文案必须以同一 typeCode 与各维度 preference 为准，不得各自重新判定。",
    notes: [
      "每题三选一：两极各计 1 分，中间项（看情况）两极各计 0.5 分；45%–55% 判定为无明显偏好。本模块为非官方探索，与 MBTI® 官方量表无关。",
    ],
  };
}

// ---------------------------------------------------------------------------
// EQ — Emotional Scenario Assessment: three parts, never combined
// ---------------------------------------------------------------------------

export interface EqBranchScore {
  key: string;
  name: string;
  pts: number;
  max: number;
  /** pts/max; null when max is 0 or nothing answered. */
  ratio: number | null;
  answered: number;
  total: number;
}

/**
 * Corrected reference ordering (Stage 1 fix): compare ratios within each
 * branch's own maximum — b.pts/b.max - a.pts/a.max. The V1.2 formula
 * b.pts/a.max - a.pts/b.max crossed the denominators and is forbidden.
 */
export function compareEqReferenceBranches(a: EqBranchScore, b: EqBranchScore): number {
  const ra = a.ratio ?? -1;
  const rb = b.ratio ?? -1;
  return rb - ra;
}

export function sortEqBranches(branches: EqBranchScore[]): EqBranchScore[] {
  return [...branches].sort(compareEqReferenceBranches);
}

export interface EqScore extends BaseScore {
  scenario: { branches: EqBranchScore[]; sortedByRatio: EqBranchScore[] };
  selfReport: LikertDimensionScore[];
  empathy: {
    perspective: LikertDimensionScore | null;
    resonance: LikertDimensionScore | null;
  };
  /** Always null: the three parts are never combined into a total. */
  composite: null;
  /** Gap-based over-/under-estimation inference is forbidden. */
  gapInference: "forbidden";
}

const EQ_SCENARIO_DIMS = ["perceive", "facilitate", "understand", "manage"];
const EQ_SELF_DIMS = ["aware", "sunderstand", "sregulate", "recovery"];

export function scoreEq(bank: BankTest, answers: AnswerMap): EqScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  const byDim = questionsByDimension(bank);
  const branches: EqBranchScore[] = [];
  for (const key of EQ_SCENARIO_DIMS) {
    const qs = byDim.get(key) ?? [];
    let pts = 0;
    let max = 0;
    let answered = 0;
    for (const q of qs) {
      const optionMax = Math.max(...(q.options ?? []).map((o) => o.pts ?? 0));
      max += optionMax;
      const raw = answers[q.code];
      if (raw === undefined) {
        missing.push(q.code);
        continue;
      }
      const optKey = resolveOptionKey(q, raw, invalid);
      if (optKey === null) continue;
      const opt = (q.options ?? []).find((o) => o.key === optKey);
      pts += opt?.pts ?? 0;
      answered += 1;
    }
    const dim = bank.dimensions.find((d) => d.key === key);
    branches.push({
      key,
      name: dim?.name ?? key,
      pts,
      max,
      ratio: max > 0 && answered > 0 ? round2(pts / max) : null,
      answered,
      total: qs.length,
    });
  }
  const self = scoreLikertDimensions(bank, answers, EQ_SELF_DIMS);
  const empathyAll = scoreLikertDimensions(bank, answers, ["perspective", "resonance"]);
  invalid.push(...self.invalid, ...empathyAll.invalid);
  for (const q of bank.questions) {
    if (answers[q.code] === undefined && !missing.includes(q.code)) missing.push(q.code);
  }
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    scenario: { branches, sortedByRatio: sortEqBranches(branches) },
    selfReport: self.dimensions,
    empathy: {
      perspective: empathyAll.dimensions.find((d) => d.key === "perspective") ?? null,
      resonance: empathyAll.dimensions.find((d) => d.key === "resonance") ?? null,
    },
    composite: null,
    gapInference: "forbidden",
    notes: [
      "情境任务（Mayer–Salovey 四分支，0–3 参考赋分）、自我报告、共情（观点采择 vs 情绪共鸣）三部分独立计分，不合成总分；不由分差推断高估或低估。",
      "情境任务赋分仅为依据理论一般原则的练习性参考赋分，无专家共识评分程序；本模块不是标准化情绪智力测验，不输出 EQ 分数。",
    ],
  };
}

// ---------------------------------------------------------------------------
// Self (48: 4 themes x 4 sub-constructs x 3 items)
// ---------------------------------------------------------------------------

export interface SelfSubConstructScore {
  key: string;
  answered: number;
  items: number;
  /** Null when fewer than 2 items were answered: raw responses only. */
  mean: number | null;
  rawValues: number[];
}

export interface SelfThemeScore {
  key: string;
  name: string;
  mean: number | null;
  answered: number;
  items: number;
  subConstructs: SelfSubConstructScore[];
}

export interface SelfScore extends BaseScore {
  themes: SelfThemeScore[];
  /** Always null: no 0-100 psychological index is ever computed. */
  psychologicalIndex: null;
}

export function scoreSelf(bank: BankTest, answers: AnswerMap): SelfScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  const byDim = questionsByDimension(bank);
  const themes: SelfThemeScore[] = [];
  for (const dim of bank.dimensions) {
    const qs = byDim.get(dim.key) ?? [];
    const themeValues: number[] = [];
    const subMap = new Map<string, { values: number[]; items: number }>();
    for (const q of qs) {
      const sub = q.subDimension ?? "未分类";
      const entry = subMap.get(sub) ?? { values: [], items: 0 };
      entry.items += 1;
      subMap.set(sub, entry);
      const raw = answers[q.code];
      if (raw === undefined) {
        missing.push(q.code);
        continue;
      }
      const v = resolveLikert(q, raw, invalid);
      if (v === null) continue;
      const scored = likertScoredValue(q, v);
      themeValues.push(scored);
      entry.values.push(scored);
    }
    const subConstructs: SelfSubConstructScore[] = [...subMap.entries()].map(([key, e]) => ({
      key,
      answered: e.values.length,
      items: e.items,
      mean: e.values.length >= 2 ? mean(e.values) : null,
      rawValues: e.values,
    }));
    themes.push({
      key: dim.key,
      name: dim.name,
      mean: mean(themeValues),
      answered: themeValues.length,
      items: qs.length,
      subConstructs,
    });
  }
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    themes,
    psychologicalIndex: null,
    notes: [
      "反向题翻转后按主题与子构念报告均分（1–5）；子构念不足 2 题时仅展示原始作答，不计算均分；不换算 0–100 心理指数，不作临床推断。",
    ],
  };
}

// ---------------------------------------------------------------------------
// HEXACO / RIASEC / Values (Likert, each with its own guard)
// ---------------------------------------------------------------------------

export interface HexacoScore extends BaseScore {
  dimensions: LikertDimensionScore[];
  grandMean: number | null;
}

export function scoreHexaco(bank: BankTest, answers: AnswerMap): HexacoScore {
  const { dimensions, grandMean, invalid } = scoreLikertDimensions(bank, answers);
  const missing = bank.questions.filter((q) => answers[q.code] === undefined).map((q) => q.code);
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    dimensions,
    grandMean,
    notes: [
      "探索性自编条目，未使用官方 HEXACO-PI-R 条目；每维仅 4 题，结果只适合作为自我观察线索，不能与官方结果等同或比较。",
    ],
  };
}

export interface RiasecScore extends BaseScore {
  dimensions: LikertDimensionScore[];
  /** Top-3 interest code, e.g. "RIA"; null when nothing answered. */
  top3Code: string | null;
  interestNote: string;
}

export function scoreRiasec(bank: BankTest, answers: AnswerMap): RiasecScore {
  const { dimensions, invalid } = scoreLikertDimensions(bank, answers);
  const missing = bank.questions.filter((q) => answers[q.code] === undefined).map((q) => q.code);
  const ranked = dimensions.filter((d) => d.mean !== null).sort((a, b) => (b.mean as number) - (a.mean as number));
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    dimensions,
    top3Code: ranked.length > 0 ? ranked.slice(0, 3).map((d) => d.key).join("") : null,
    interestNote: "兴趣倾向不等于职业能力，更不等于未来职业适配度或成就；青少年兴趣仍在发展变化，本结果只适合作为探索起点。",
    notes: ["按维度报告原始总分（5–25）与均分，给出兴趣排序与前三位组合代码。"],
  };
}

export interface ValuesScore extends BaseScore {
  dimensions: LikertDimensionScore[];
  /** Ranking by mean (relative order only). */
  ranking: string[];
  /** Evaluative ranking labels are forbidden: always null. */
  evaluativeLabels: null;
}

export function scoreValues(bank: BankTest, answers: AnswerMap): ValuesScore {
  const { dimensions, invalid } = scoreLikertDimensions(bank, answers);
  const missing = bank.questions.filter((q) => answers[q.code] === undefined).map((q) => q.code);
  const ranked = dimensions
    .filter((d) => d.mean !== null)
    .sort((a, b) => (b.mean as number) - (a.mean as number) || a.key.localeCompare(b.key));
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    dimensions,
    ranking: ranked.map((d) => d.key),
    evaluativeLabels: null,
    notes: [
      "按取向报告均分并给出相对排序；价值观没有正确与高级之分，排序不作优劣评价，不得据此推断政治、宗教等敏感身份。",
    ],
  };
}

// ---------------------------------------------------------------------------
// Critical thinking (performance) & Learning (task + self-report, split)
// ---------------------------------------------------------------------------

export interface CriticalScore extends BaseScore {
  correct: number;
  accuracy: number | null;
  byDimension: CognitiveDimensionScore[];
}

export function scoreCritical(bank: BankTest, answers: AnswerMap): CriticalScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  let correct = 0;
  const byDim = new Map<string, { correct: number; total: number }>();
  for (const q of bank.questions) {
    const s = byDim.get(q.dimension) ?? { correct: 0, total: 0 };
    s.total += 1;
    const raw = answers[q.code];
    if (raw === undefined) {
      missing.push(q.code);
      byDim.set(q.dimension, s);
      continue;
    }
    const key = resolveOptionKey(q, raw, invalid);
    if (key !== null) {
      const correctKey = (q.options ?? [])[q.answer ?? -1]?.key;
      if (key === correctKey) {
        correct += 1;
        s.correct += 1;
      }
    }
    byDim.set(q.dimension, s);
  }
  const total = bank.questions.length;
  return {
    testSlug: bank.slug,
    total,
    answered: total - missing.length,
    missing,
    invalid,
    correct,
    accuracy: total > 0 ? round2(correct / total) : null,
    byDimension: bank.dimensions.map((d) => {
      const s = byDim.get(d.key) ?? { correct: 0, total: 0 };
      return {
        key: d.key,
        name: d.name,
        correct: s.correct,
        total: s.total,
        accuracy: s.total > 0 ? round2(s.correct / s.total) : null,
      };
    }),
    notes: ["逐题正误判定；每子维度仅 3 题，单个子维度的对错带有偶然性，请结合逐题解析看具体的推理环节；不换算标准化分数，不提供人群排名。"],
  };
}

export interface LearningScore extends BaseScore {
  task: { byDimension: CognitiveDimensionScore[]; correct: number; total: number; accuracy: number | null };
  selfReport: LikertDimensionScore[];
  /** Always null: task and self-report are never combined. */
  composite: null;
}

const LEARNING_TASK_DIMS = ["plan", "monitor", "check", "reflect"];
const LEARNING_SELF_DIMS = ["recall", "selfreg", "goal", "integrate"];

export function scoreLearning(bank: BankTest, answers: AnswerMap): LearningScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  let correct = 0;
  let taskTotal = 0;
  const byDim = new Map<string, { correct: number; total: number }>();
  for (const q of bank.questions.filter((x) => LEARNING_TASK_DIMS.includes(x.dimension))) {
    taskTotal += 1;
    const s = byDim.get(q.dimension) ?? { correct: 0, total: 0 };
    s.total += 1;
    const raw = answers[q.code];
    if (raw === undefined) {
      missing.push(q.code);
      byDim.set(q.dimension, s);
      continue;
    }
    const key = resolveOptionKey(q, raw, invalid);
    if (key !== null) {
      const correctKey = (q.options ?? [])[q.answer ?? -1]?.key;
      if (key === correctKey) {
        correct += 1;
        s.correct += 1;
      }
    }
    byDim.set(q.dimension, s);
  }
  const self = scoreLikertDimensions(bank, answers, LEARNING_SELF_DIMS);
  invalid.push(...self.invalid);
  for (const q of bank.questions.filter((x) => LEARNING_SELF_DIMS.includes(x.dimension))) {
    if (answers[q.code] === undefined) missing.push(q.code);
  }
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    task: {
      byDimension: bank.dimensions
        .filter((d) => LEARNING_TASK_DIMS.includes(d.key))
        .map((d) => {
          const s = byDim.get(d.key) ?? { correct: 0, total: 0 };
          return {
            key: d.key,
            name: d.name,
            correct: s.correct,
            total: s.total,
            accuracy: s.total > 0 ? round2(s.correct / s.total) : null,
          };
        }),
      correct,
      total: taskTotal,
      accuracy: taskTotal > 0 ? round2(correct / taskTotal) : null,
    },
    selfReport: self.dimensions,
    composite: null,
    notes: [
      "情境任务与自我报告严格分开呈现，不合总分；自我评价不直接视为实际学习能力；不生成学习风格类型。",
    ],
  };
}

// ---------------------------------------------------------------------------
// Screening scales (Stage 6): PHQ-9 / GAD-7 / PSS-10.
// Items are single_choice with pts on every option (0-3 for PHQ-9/GAD-7,
// 0-4 for PSS-10; PSS reverse items carry reversed pts in the bank).
// The score is the plain sum of pts — never a standardised score, never
// a percentile. Bands use ONLY the published cut-offs of the original
// papers (Kroenke 2001: 5/10/15/20; Spitzer 2006: 5/10/15); PSS-10 has
// no published cut-off, so it reports the total only. A band is a prompt
// to pay attention, never a diagnosis.
// ---------------------------------------------------------------------------

export interface ScreeningBand {
  min: number;
  max: number;
  label: string;
}

export const SCREENING_BANDS: Record<string, ScreeningBand[]> = {
  phq9: [
    { min: 0, max: 4, label: "轻微范围" },
    { min: 5, max: 9, label: "轻度范围" },
    { min: 10, max: 14, label: "中度范围" },
    { min: 15, max: 19, label: "中重度范围" },
    { min: 20, max: 27, label: "重度范围" },
  ],
  gad7: [
    { min: 0, max: 4, label: "轻微范围" },
    { min: 5, max: 9, label: "轻度范围" },
    { min: 10, max: 14, label: "中度范围" },
    { min: 15, max: 21, label: "重度范围" },
  ],
  pss: [],
};

export interface ScreeningScore extends BaseScore {
  /** Sum of pts across answered items. */
  pointsTotal: number;
  pointsMax: number;
  /** Published-cut-off band label, or null when the scale has no cut-offs. */
  band: string | null;
  /** Always present: screening is not a diagnosis. */
  screeningNote: string;
}

export function scoreScreening(bank: BankTest, answers: AnswerMap): ScreeningScore {
  const invalid: ScoreIssue[] = [];
  const missing: string[] = [];
  let pointsTotal = 0;
  let pointsMax = 0;
  for (const q of bank.questions) {
    const optionMax = Math.max(...(q.options ?? []).map((o) => o.pts ?? 0));
    pointsMax += optionMax;
    const raw = answers[q.code];
    if (raw === undefined) {
      missing.push(q.code);
      continue;
    }
    const key = resolveOptionKey(q, raw, invalid);
    if (key === null) continue;
    const opt = (q.options ?? []).find((o) => o.key === key);
    pointsTotal += opt?.pts ?? 0;
  }
  const bands = SCREENING_BANDS[bank.slug] ?? [];
  const band =
    missing.length === 0
      ? (bands.find((b) => pointsTotal >= b.min && pointsTotal <= b.max)?.label ?? null)
      : null;
  const notes = [
    "筛查工具，不是诊断工具：分数不能确诊，也不能排除；是否需要进一步评估应由专业人员判断。",
  ];
  if (bands.length === 0) {
    notes.push("本量表没有公认的分界值，只报告总分与逐题作答，不划分轻重等级。");
  } else {
    notes.push("提示范围采用原量表文献的常用分界，仅用于提示是否值得进一步关注，不作诊断分级。");
  }
  if (missing.length > 0) {
    notes.push(`有 ${missing.length} 题未作答，总分按已答题计算，仅供参考；未答全时不显示提示范围。`);
  }
  return {
    testSlug: bank.slug,
    total: bank.questions.length,
    answered: bank.questions.length - missing.length,
    missing,
    invalid,
    pointsTotal,
    pointsMax,
    band,
    screeningNote: "筛查不是诊断。",
    notes,
  };
}

// ---------------------------------------------------------------------------
// Dispatcher (for Stage 3 callers; scoring only, no rendering / DB)
// ---------------------------------------------------------------------------

export type AnyScore =
  | CognitiveScore
  | BigFiveScore
  | MbtiScore
  | EqScore
  | SelfScore
  | HexacoScore
  | RiasecScore
  | ValuesScore
  | CriticalScore
  | LearningScore
  | ScreeningScore;

export function scoreTest(
  bank: BankTest,
  answers: AnswerMap,
  opts?: { cognitiveForm?: CognitiveForm },
): AnyScore {
  switch (bank.slug) {
    case "cognitive": {
      const form = opts?.cognitiveForm ?? buildCognitiveForm(bank, "COG-FORM-64");
      return scoreCognitive(bank, form, answers);
    }
    case "bigfive":
      return scoreBigFive(bank, answers);
    case "mbti":
      return scoreMbti(bank, answers);
    case "eq":
      return scoreEq(bank, answers);
    case "self":
      return scoreSelf(bank, answers);
    case "hexaco":
      return scoreHexaco(bank, answers);
    case "riasec":
      return scoreRiasec(bank, answers);
    case "values":
      return scoreValues(bank, answers);
    case "critical":
      return scoreCritical(bank, answers);
    case "learning":
      return scoreLearning(bank, answers);
    case "phq9":
    case "gad7":
    case "pss":
      return scoreScreening(bank, answers);
    default:
      throw new Error(`未知测评 slug: ${bank.slug}`);
  }
}
