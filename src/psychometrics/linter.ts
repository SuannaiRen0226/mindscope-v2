// MindScope V2.0 — bank static quality gate (pure TS, zero React/DOM/DB).
// Run before every seed / version publish: `npm run lint:bank`.
// Checks: structure & distribution vs spec, metadata completeness, EQ
// max-option word-ratio (WARN > 1.4), deterministic-shuffle position
// balance over 1000 seeds (ERROR if any 4-option position leaves 20-30%).
//
// NOTE: the hash/PRNG below is linter-internal. The runtime shuffle lives
// in src/psychometrics/shuffle.ts (Stage 2) and MUST use the same contract:
//   seed = fnv1a(sessionId + questionId); Fisher-Yates with xorshift32.

import type { BankTest, BankQuestion } from "./types";

export interface LintIssue {
  level: "ERROR" | "WARN";
  test: string;
  code: string;
  message: string;
}

export interface LintReport {
  errors: LintIssue[];
  warnings: LintIssue[];
  checks: string[];
}

/** FNV-1a 32-bit hash (deterministic, no dependency). */
export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** xorshift32 PRNG seeded from a 32-bit integer. */
export function xorshift32(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}

/** Deterministic Fisher-Yates shuffle of option keys for one (seed, question). */
export function shuffledKeys(questionCode: string, seedStr: string, keys: string[]): string[] {
  const rand = xorshift32(fnv1a(seedStr + questionCode));
  const arr = [...keys];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const EXPECTED: Record<string, { total: number; perDimension: Record<string, number> }> = {
  cognitive: { total: 120, perDimension: { logic: 15, abstract: 15, number: 15, verbal: 15, spatial: 15, memory: 15, pattern: 15, solve: 15 } },
  bigfive: { total: 50, perDimension: { O: 10, C: 10, E: 10, A: 10, N: 10 } },
  mbti: { total: 48, perDimension: { EI: 12, SN: 12, TF: 12, JP: 12 } },
  eq: { total: 42, perDimension: { perceive: 6, facilitate: 6, understand: 6, manage: 6, aware: 3, sunderstand: 3, sregulate: 3, recovery: 3, perspective: 3, resonance: 3 } },
  self: { total: 48, perDimension: { stress: 12, selfc: 12, inter: 12, think: 12 } },
  hexaco: { total: 24, perDimension: { H: 4, Em: 4, X: 4, A: 4, C: 4, O: 4 } },
  riasec: { total: 30, perDimension: { R: 5, I: 5, A: 5, S: 5, E: 5, C: 5 } },
  values: { total: 21, perDimension: { autonomy: 3, achieve: 3, security: 3, care: 3, fair: 3, openness: 3, tradition: 3 } },
  critical: { total: 24, perDimension: { argue: 3, evidence: 3, causal: 3, prob: 3, stat: 3, bias: 3, cond: 3, decision: 3 } },
  learning: { total: 24, perDimension: { plan: 3, monitor: 3, check: 3, reflect: 3, recall: 3, selfreg: 3, goal: 3, integrate: 3 } },
  phq9: { total: 9, perDimension: { depression: 9 } },
  gad7: { total: 7, perDimension: { anxiety: 7 } },
  pss: { total: 10, perDimension: { stress: 10 } },
};

function countBy<T>(items: T[], key: (x: T) => string): Record<string, number> {
  const m: Record<string, number> = {};
  for (const it of items) m[key(it)] = (m[key(it)] ?? 0) + 1;
  return m;
}

export function lintBanks(banks: BankTest[]): LintReport {
  const errors: LintIssue[] = [];
  const warnings: LintIssue[] = [];
  const checks: string[] = [];
  const err = (test: string, code: string, message: string) => errors.push({ level: "ERROR", test, code, message });
  const warn = (test: string, code: string, message: string) => warnings.push({ level: "WARN", test, code, message });

  for (const bank of banks) {
    const t = bank.slug;
    const exp = EXPECTED[t];
    if (!exp) { err(t, "unknown-test", `No spec expectation registered for test ${t}`); continue; }
    if (bank.questions.length !== exp.total)
      err(t, "total-count", `Expected ${exp.total} questions, found ${bank.questions.length}`);
    else checks.push(`${t}: total ${exp.total} OK`);

    // dimension distribution
    const dimCount = countBy(bank.questions, (q) => q.dimension);
    for (const [dim, n] of Object.entries(exp.perDimension)) {
      if ((dimCount[dim] ?? 0) !== n)
        err(t, "dim-count", `Dimension ${dim}: expected ${n}, found ${dimCount[dim] ?? 0}`);
    }
    const dimKeys = new Set(bank.dimensions.map((d) => d.key));
    for (const dim of Object.keys(dimCount)) {
      if (!dimKeys.has(dim)) err(t, "dim-unknown", `Question dimension ${dim} has no TestDimension entry`);
    }
    checks.push(`${t}: dimension distribution OK`);

    // cognitive difficulty balance 5/5/5 per dimension (Stage 6: 120 items)
    if (t === "cognitive") {
      for (const dim of Object.keys(exp.perDimension)) {
        const sub = bank.questions.filter((q) => q.dimension === dim);
        const dc = countBy(sub, (q) => q.difficulty ?? "null");
        for (const d of ["basic", "medium", "hard"]) {
          if ((dc[d] ?? 0) !== 5) err(t, "diff-balance", `Dimension ${dim}: difficulty ${d} expected 5, found ${dc[d] ?? 0}`);
        }
      }
      checks.push("cognitive: difficulty 5/5/5 per dimension OK");
      const svgSpatial = bank.questions.filter((q) => q.dimension === "spatial" && q.svg).length;
      const svgPattern = bank.questions.filter((q) => q.dimension === "pattern" && q.svg).length;
      if (svgSpatial < 6) err(t, "svg-coverage", `Spatial SVG coverage ${svgSpatial}/12 < 6 (50%)`);
      if (svgPattern < 6) err(t, "svg-coverage", `Pattern SVG coverage ${svgPattern}/12 < 6 (50%)`);
      checks.push(`cognitive: SVG coverage spatial ${svgSpatial}/12, pattern ${svgPattern}/12`);
    }

    // self sub-construct balance: 16 sub-constructs x 3
    if (t === "self") {
      const subCount = countBy(bank.questions, (q) => `${q.dimension}/${q.subDimension ?? "?"}`);
      for (const [k, n] of Object.entries(subCount)) {
        if (n !== 3) err(t, "sub-balance", `Sub-construct ${k}: expected 3, found ${n}`);
      }
      if (Object.keys(subCount).length !== 16) err(t, "sub-count", `Expected 16 sub-constructs, found ${Object.keys(subCount).length}`);
      checks.push("self: 16 sub-constructs x 3 OK");
    }

    // per-question metadata + scoring keys
    const codes = new Set<string>();
    const stems = new Set<string>();
    for (const q of bank.questions) {
      if (codes.has(q.code)) err(t, "dup-code", `Duplicate questionCode ${q.code}`);
      codes.add(q.code);
      // Memory items share one stem ("刚才屏幕上出现的数字序列，倒序排列
      // 是：") but differ in stimulus ("7 3 9 2" vs "4 8 1 6 3"); keying
      // on the stem alone was a false positive. For items with a
      // stimulus, the stimulus is part of the identity.
      const stemKey = q.stimulus?.trim()
        ? `${q.dimension}::${q.stem}::${q.stimulus.trim()}`
        : `${q.dimension}::${q.stem}`;
      if (stems.has(stemKey)) warn(t, "dup-stem", `Duplicate stem in ${q.dimension}: ${q.stem.slice(0, 40)}…`);
      stems.add(stemKey);
      if (!q.explanation?.trim()) err(t, "empty-explanation", `${q.code}: explanation is empty`);
      if (!q.source?.trim()) err(t, "empty-source", `${q.code}: source is empty`);
      if (q.responseType === "single_choice" || q.responseType === "memory_choice") {
        if (!q.options || q.options.length < 2) err(t, "options", `${q.code}: single/memory choice needs >= 2 options`);
        const keys = (q.options ?? []).map((o) => o.key);
        if (new Set(keys).size !== keys.length) err(t, "option-keys", `${q.code}: duplicate option keys`);
        const hasPts = (q.options ?? []).some((o) => o.pts !== undefined);
        if (hasPts) {
          // Reference-scored scenario item (EQ): no single "answer"; every
          // option carries pts and the max must be unique.
          if (!(q.options ?? []).every((o) => o.pts !== undefined))
            err(t, "pts", `${q.code}: reference-scored item needs pts on every option`);
          const maxPts = Math.max(...(q.options ?? []).map((o) => o.pts ?? -1));
          if ((q.options ?? []).filter((o) => o.pts === maxPts).length !== 1)
            err(t, "pts", `${q.code}: max pts (${maxPts}) is not unique`);
        } else if (q.answer === undefined || q.answer < 0 || (q.options && q.answer >= q.options.length)) {
          err(t, "answer", `${q.code}: answer index ${q.answer} out of range`);
        }
      }
      if (q.responseType === "likert_5" && !q.likertText?.trim())
        err(t, "likert-text", `${q.code}: likert_5 needs likertText`);
      if (q.responseType === "forced_3") {
        if (!q.options || q.options.length !== 3) err(t, "forced3", `${q.code}: forced_3 needs exactly 3 options`);
        if (q.options && !q.options.every((o) => o.pole)) err(t, "forced3-pole", `${q.code}: forced_3 options need pole`);
      }
    }
    checks.push(`${t}: metadata + scoring keys OK (${bank.questions.length} items)`);

    // EQ word-ratio gate (scenario items only): max-pts option length must be
    // <= 1.4x the mean length of the other options.
    if (t === "eq") {
      let worst = 0;
      let worstCode = "";
      for (const q of bank.questions) {
        if (!q.options || q.options.every((o) => o.pts === undefined)) continue;
        const scored = q.options.filter((o) => o.pts !== undefined);
        const maxPts = Math.max(...scored.map((o) => o.pts!));
        const best = scored.find((o) => o.pts === maxPts)!;
        const others = scored.filter((o) => o !== best);
        if (others.length === 0) continue;
        const ratio = best.text.length / (others.reduce((s, o) => s + o.text.length, 0) / others.length);
        if (ratio > worst) { worst = ratio; worstCode = q.code; }
        if (ratio > 1.4) warn(t, "word-ratio", `${q.code}: max-option length ratio ${ratio.toFixed(2)} > 1.4`);
      }
      checks.push(`eq: worst max-option word ratio ${worst.toFixed(2)} (${worstCode}) <= 1.4`);
    }

    // deterministic-shuffle balance: 1000 seeds, position frequency of the
    // correct / highest-pts option must stay in 20-30% (4 options).
    const fourOpt = bank.questions.filter((q) => q.options && q.options.length === 4);
    for (const q of fourOpt) {
      const keys = q.options!.map((o) => o.key);
      // Tracked key: correct answer, or the unique max-pts option (EQ scenario).
      let correctKey = q.answer !== undefined ? keys[q.answer] : undefined;
      if (correctKey === undefined) {
        const scored = q.options!.filter((o) => o.pts !== undefined);
        const maxPts = Math.max(...scored.map((o) => o.pts!));
        const best = scored.filter((o) => o.pts === maxPts);
        if (best.length !== 1) continue;
        correctKey = best[0].key;
      }
      const posCount = [0, 0, 0, 0];
      for (let s = 0; s < 1000; s++) {
        const order = shuffledKeys(q.code, `session-${s}`, keys);
        posCount[order.indexOf(correctKey)]++;
      }
      const freqs = posCount.map((c) => c / 10);
      if (freqs.some((f) => f < 20 || f > 30)) {
        err(t, "shuffle-balance", `${q.code}: correct-option position frequencies ${freqs.map((f) => f.toFixed(1)).join("/")}% outside 20-30%`);
        break;
      }
    }
    if (fourOpt.length > 0) checks.push(`${t}: shuffle balance 1000 seeds OK (${fourOpt.length} four-option items)`);
  }
  return { errors, warnings, checks };
}
