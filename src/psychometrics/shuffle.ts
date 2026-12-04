// MindScope V2.0 — deterministic seeded shuffle / sampling (Stage 2, pure TS).
// Zero React / DOM / DB dependency.
//
// Contract (locked in Stage 1, src/psychometrics/linter.ts):
//   seed = fnv1a(sessionId + questionId); Fisher-Yates with xorshift32.
// Scoring MUST resolve by stable `optionKey`, never by display position
// (V1.2 EQ bug: the highest-scoring option sat at position A in all 16
// scenario items). This module is the single runtime implementation of
// that contract; the linter keeps an independent copy for its gate.

import type { BankQuestion } from "./types";

/** FNV-1a 32-bit hash (deterministic, no dependency). */
export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** xorshift32 PRNG seeded from a 32-bit integer. Never returns 0-seed state. */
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

/** Seed for one (session, question) pair. */
export function hashSessionQuestion(sessionId: string, questionId: string): number {
  return fnv1a(`${sessionId}${questionId}`);
}

/** Seeded Fisher-Yates shuffle. Returns a new array; input untouched. */
export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const rand = xorshift32(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Shuffle by a string seed (hashed with fnv1a first). */
export function shuffleWithStringSeed<T>(items: readonly T[], seedStr: string): T[] {
  return shuffleWithSeed(items, fnv1a(seedStr));
}

export interface ShuffledOptions {
  /** Option keys in display order (position 0..n-1). */
  displayKeys: string[];
  /** displayIndex -> option key. */
  keyByDisplayIndex: Record<number, string>;
  /** option key -> displayIndex. */
  displayIndexByKey: Record<string, number>;
}

/**
 * Deterministic display order for one question in one session.
 * `sessionId` is the AssessmentSession id (or any stable per-session token).
 * Scoring must look up the selected display position in `keyByDisplayIndex`
 * and then score by that key.
 */
export function shuffleOptions(
  question: Pick<BankQuestion, "code" | "options">,
  sessionId: string,
): ShuffledOptions {
  const keys = (question.options ?? []).map((o) => o.key);
  const displayKeys = shuffleWithSeed(keys, hashSessionQuestion(sessionId, question.code));
  const keyByDisplayIndex: Record<number, string> = {};
  const displayIndexByKey: Record<string, number> = {};
  displayKeys.forEach((k, i) => {
    keyByDisplayIndex[i] = k;
    displayIndexByKey[k] = i;
  });
  return { displayKeys, keyByDisplayIndex, displayIndexByKey };
}

/**
 * Difficulty-balanced stratified sampling: from each difficulty stratum
 * take `takePerDifficulty[difficulty]` items, shuffled with a seed derived
 * from `seedStr`. Items without a difficulty fall in the "null" stratum and
 * are taken only if `takePerDifficulty.null` is given. Deterministic.
 */
export function sampleBalanced<T extends { difficulty?: string | null }>(
  items: readonly T[],
  takePerDifficulty: Record<string, number>,
  seedStr: string,
): T[] {
  const strata = new Map<string, T[]>();
  for (const it of items) {
    const d = it.difficulty ?? "null";
    const list = strata.get(d) ?? [];
    list.push(it);
    strata.set(d, list);
  }
  const out: T[] = [];
  for (const [difficulty, take] of Object.entries(takePerDifficulty)) {
    const stratum = strata.get(difficulty) ?? [];
    const shuffled = shuffleWithStringSeed(stratum, `${seedStr}:${difficulty}`);
    out.push(...shuffled.slice(0, Math.max(0, take)));
  }
  return out;
}

/**
 * Round-robin interleave of per-group item lists (groups in given order).
 * With equal group sizes this guarantees no two adjacent items share a
 * group. Groups of unequal size are exhausted in order; a trailing run
 * from the longest group is possible only when its size exceeds the sum
 * of all others + 1, which callers must avoid (see scoring.ts form build).
 */
export function interleaveRoundRobin<T>(groups: readonly (readonly T[])[]): T[] {
  const queues = groups.map((g) => [...g]);
  const out: T[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const q of queues) {
      const item = q.shift();
      if (item !== undefined) {
        out.push(item);
        progressed = true;
      }
    }
  }
  return out;
}

/** Deterministic seeded pick of `n` distinct items from a list. */
export function sampleSeeded<T>(items: readonly T[], n: number, seedStr: string): T[] {
  return shuffleWithStringSeed(items, seedStr).slice(0, Math.max(0, n));
}
