// MindScope V2.0 — real item analysis & reliability statistics (Stage 2).
// Pure TS, zero React / DOM / DB dependency. Input is de-identified
// ResearchContribution-shaped aggregates only (answers matrix, duration,
// per-item response times) — no userId / sessionId / IP ever enters here.
//
// Gate: N < 30 returns status INSUFFICIENT_SAMPLE with the current N and
// NO statistical values at all (rendering fake statistics is forbidden).
// N >= 30 computes real values, labelled as preliminary exploration
// statistics of the current platform sample — NEVER as national norms.

import type { BankQuestion, BankTest } from "./types";

export const MIN_SAMPLE_N = 30;

export const STATS_SCOPE_NOTE =
  "当前平台样本的初步探索统计（非全国常模，不可用于人群比较或选拔）。";

export interface Contribution {
  formCode: string;
  ageBand?: string;
  /** questionCode -> selected option key (choice) or Likert 1-5. */
  answers: Record<string, string | number>;
  durationSec?: number;
  /** questionCode -> response time in ms. */
  responseTimeMs?: Record<string, number>;
}

export interface InsufficientSample {
  status: "INSUFFICIENT_SAMPLE";
  n: number;
  minN: number;
  note: string;
}

// --- basic statistics (exported for tests) ---------------------------------

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Population variance (divisor n); the n-1 choice cancels in Alpha's ratio. */
export function variance(values: number[]): number | null {
  if (values.length === 0) return null;
  const m = mean(values) as number;
  return values.reduce((s, v) => s + (v - m) * (v - m), 0) / values.length;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function pearson(xs: number[], ys: number[]): number | null {
  if (xs.length !== ys.length || xs.length < 2) return null;
  const mx = mean(xs) as number;
  const my = mean(ys) as number;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) * (xs[i] - mx);
    dy += (ys[i] - my) * (ys[i] - my);
  }
  if (dx === 0 || dy === 0) return null;
  return num / Math.sqrt(dx * dy);
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Cronbach's Alpha for a k-item scale. `matrix` is rows = respondents,
 * columns = items (already reverse-scored where applicable). Returns null
 * when k < 2 or the total-score variance is 0 (no variance to explain).
 * Negative values are returned as-is (callers surface them, never clip
 * to 0 silently — a negative Alpha is itself a scale warning).
 */
export function cronbachAlpha(matrix: number[][]): number | null {
  const k = matrix[0]?.length ?? 0;
  if (k < 2 || matrix.length === 0) return null;
  const itemVars: number[] = [];
  for (let j = 0; j < k; j++) {
    const col = matrix.map((row) => row[j]).filter((v) => Number.isFinite(v));
    const v = variance(col);
    if (v === null) return null;
    itemVars.push(v);
  }
  const totals = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const totalVar = variance(totals);
  if (totalVar === null || totalVar === 0) return null;
  return (k / (k - 1)) * (1 - itemVars.reduce((a, b) => a + b, 0) / totalVar);
}

/**
 * Corrected item-total correlation r_it for each item: Pearson between the
 * item and the sum of the OTHER items (item excluded, so the correlation
 * is not inflated by self-inclusion).
 */
export function correctedItemTotal(matrix: number[][]): (number | null)[] {
  const k = matrix[0]?.length ?? 0;
  return Array.from({ length: k }, (_, j) => {
    const item = matrix.map((row) => row[j]);
    const rest = matrix.map((row) => row.reduce((s, v, i) => (i === j ? s : s + v), 0));
    return pearson(item, rest);
  });
}

// --- performance items (cognitive / critical / learning task / EQ scenario) -

export interface PerformanceItemStat {
  code: string;
  dimension: string;
  /** Respondents who answered this item. */
  n: number;
  /** Difficulty index p = proportion correct among answered. */
  p: number | null;
  /** Discrimination D = p(top 27% by total) - p(bottom 27% by total). */
  d: number | null;
  /** Counts per option key (choice items). */
  optionDistribution: Record<string, number>;
  /** Proportion of all contributors who left this item blank. */
  missingRate: number;
  /** Median response time in ms; null when no times recorded. */
  medianResponseTimeMs: number | null;
}

export interface PerformanceAnalysis {
  status: "OK";
  n: number;
  formCode: string | null;
  items: PerformanceItemStat[];
  scopeNote: string;
}

function totalCorrectPerContribution(
  bank: BankTest,
  contributions: Contribution[],
): { total: number; perItem: Map<string, boolean | null> }[] {
  return contributions.map((c) => {
    let total = 0;
    const perItem = new Map<string, boolean | null>();
    for (const q of bank.questions) {
      if (q.answer === undefined) {
        perItem.set(q.code, null);
        continue;
      }
      const raw = c.answers[q.code];
      if (raw === undefined) {
        perItem.set(q.code, null);
        continue;
      }
      const key = typeof raw === "string" ? raw : (q.options ?? [])[raw]?.key;
      const ok = key !== undefined && key === (q.options ?? [])[q.answer]?.key;
      perItem.set(q.code, ok);
      if (ok) total += 1;
    }
    return { total, perItem };
  });
}

export function analyzePerformance(
  bank: BankTest,
  contributions: Contribution[],
): PerformanceAnalysis | InsufficientSample {
  const n = contributions.length;
  if (n < MIN_SAMPLE_N) {
    return {
      status: "INSUFFICIENT_SAMPLE",
      n,
      minN: MIN_SAMPLE_N,
      note: `当前样本 N=${n}，不足 ${MIN_SAMPLE_N}，不计算、不展示任何题目统计值。`,
    };
  }
  const totals = totalCorrectPerContribution(bank, contributions);
  const order = totals.map((t, i) => ({ total: t.total, i })).sort((a, b) => b.total - a.total);
  const groupSize = Math.max(1, Math.floor(n * 0.27));
  const top = new Set(order.slice(0, groupSize).map((o) => o.i));
  const bottom = new Set(order.slice(-groupSize).map((o) => o.i));

  const items: PerformanceItemStat[] = bank.questions
    .filter((q) => q.answer !== undefined)
    .map((q: BankQuestion) => {
      let answered = 0;
      let correct = 0;
      let topCorrect = 0;
      let topN = 0;
      let bottomCorrect = 0;
      let bottomN = 0;
      const optionDistribution: Record<string, number> = {};
      for (const o of q.options ?? []) optionDistribution[o.key] = 0;
      const times: number[] = [];
      contributions.forEach((c, i) => {
        const raw = c.answers[q.code];
        if (raw !== undefined) {
          answered += 1;
          const key = typeof raw === "string" ? raw : (q.options ?? [])[raw]?.key;
          if (key !== undefined && key in optionDistribution) optionDistribution[key] += 1;
          const ok = totals[i].perItem.get(q.code) === true;
          if (ok) correct += 1;
          if (top.has(i)) {
            topN += 1;
            if (ok) topCorrect += 1;
          }
          if (bottom.has(i)) {
            bottomN += 1;
            if (ok) bottomCorrect += 1;
          }
        }
        const t = c.responseTimeMs?.[q.code];
        if (typeof t === "number" && Number.isFinite(t) && t >= 0) times.push(t);
      });
      const p = answered > 0 ? correct / answered : null;
      const d =
        topN > 0 && bottomN > 0 ? topCorrect / topN - bottomCorrect / bottomN : null;
      return {
        code: q.code,
        dimension: q.dimension,
        n: answered,
        p: p === null ? null : round3(p),
        d: d === null ? null : round3(d),
        optionDistribution,
        missingRate: round3((n - answered) / n),
        medianResponseTimeMs: median(times),
      };
    });

  const formCodes = [...new Set(contributions.map((c) => c.formCode))];
  return {
    status: "OK",
    n,
    formCode: formCodes.length === 1 ? formCodes[0] : null,
    items,
    scopeNote: STATS_SCOPE_NOTE,
  };
}

// --- Likert scales ----------------------------------------------------------

export interface LikertItemStat {
  code: string;
  reverseScored: boolean;
  n: number;
  mean: number | null;
  sd: number | null;
  /** Corrected item-total correlation r_it (item excluded from total). */
  rIt: number | null;
  /** True when the item behaves against its scale (r_it < 0); for reverse
   *  items this is raised as a reverse-item anomaly warning. */
  anomalyWarning: boolean;
}

export interface LikertDimensionStat {
  key: string;
  name: string;
  k: number;
  n: number;
  alpha: number | null;
  items: LikertItemStat[];
}

export interface LikertAnalysis {
  status: "OK";
  n: number;
  dimensions: LikertDimensionStat[];
  scopeNote: string;
}

/**
 * Build the respondent x item matrix for one Likert dimension, applying
 * reverse scoring (6 - v). Rows with ANY missing item in the dimension
 * are excluded from Alpha / r_it (listwise within the dimension).
 */
export function likertMatrix(
  questions: BankQuestion[],
  contributions: Contribution[],
): { matrix: number[][]; n: number } {
  const matrix: number[][] = [];
  for (const c of contributions) {
    const row: number[] = [];
    let complete = true;
    for (const q of questions) {
      const raw = c.answers[q.code];
      const v = typeof raw === "number" ? raw : Number(raw);
      if (raw === undefined || !Number.isFinite(v) || !Number.isInteger(v) || v < 1 || v > 5) {
        complete = false;
        break;
      }
      row.push(q.reverseScored ? 6 - v : v);
    }
    if (complete) matrix.push(row);
  }
  return { matrix, n: matrix.length };
}

export function analyzeLikert(
  bank: BankTest,
  contributions: Contribution[],
  dimensionKeys?: string[],
): LikertAnalysis | InsufficientSample {
  const n = contributions.length;
  if (n < MIN_SAMPLE_N) {
    return {
      status: "INSUFFICIENT_SAMPLE",
      n,
      minN: MIN_SAMPLE_N,
      note: `当前样本 N=${n}，不足 ${MIN_SAMPLE_N}，不计算、不展示任何信度统计值。`,
    };
  }
  const keys = dimensionKeys ?? bank.dimensions.map((d) => d.key);
  const dimensions: LikertDimensionStat[] = keys.map((key) => {
    const dim = bank.dimensions.find((d) => d.key === key);
    const questions = bank.questions.filter(
      (q) => q.dimension === key && q.responseType === "likert_5",
    );
    const { matrix, n: nComplete } = likertMatrix(questions, contributions);
    const alpha = cronbachAlpha(matrix);
    const rIts = correctedItemTotal(matrix);
    const items: LikertItemStat[] = questions.map((q, j) => {
      const values = contributions
        .map((c) => c.answers[q.code])
        .filter((v): v is number => typeof v === "number" && v >= 1 && v <= 5)
        .map((v) => (q.reverseScored ? 6 - v : v));
      const sdRaw = variance(values);
      const rIt = rIts[j] ?? null;
      return {
        code: q.code,
        reverseScored: q.reverseScored ?? false,
        n: values.length,
        mean: mean(values) === null ? null : round3(mean(values) as number),
        sd: sdRaw === null ? null : round3(Math.sqrt(sdRaw)),
        rIt: rIt === null ? null : round3(rIt),
        anomalyWarning: rIt !== null && rIt < 0,
      };
    });
    return {
      key,
      name: dim?.name ?? key,
      k: questions.length,
      n: nComplete,
      alpha: alpha === null ? null : round3(alpha),
      items,
    };
  });
  return { status: "OK", n, dimensions, scopeNote: STATS_SCOPE_NOTE };
}
