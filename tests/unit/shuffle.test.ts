// Stage 2 — shuffle.ts tests.
import { describe, expect, it } from "vitest";
import { COGNITIVE_BANK } from "../../src/data/cognitive";
import { EQ_BANK } from "../../src/data/eq";
import {
  fnv1a,
  hashSessionQuestion,
  interleaveRoundRobin,
  sampleBalanced,
  shuffleOptions,
  shuffleWithSeed,
  xorshift32,
} from "../../src/psychometrics/shuffle";

describe("fnv1a / xorshift32", () => {
  it("is deterministic and distinguishes inputs", () => {
    expect(fnv1a("session-1COG-001")).toBe(fnv1a("session-1COG-001"));
    expect(fnv1a("session-1COG-001")).not.toBe(fnv1a("session-2COG-001"));
    expect(fnv1a("")).toBe(0x811c9dc5);
  });

  it("xorshift32 never yields a constant stream", () => {
    const rand = xorshift32(12345);
    const values = Array.from({ length: 10 }, () => rand());
    expect(new Set(values).size).toBe(10);
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
    const rand0 = xorshift32(0);
    expect(rand0()).toBeGreaterThan(0);
  });

  it("hashSessionQuestion matches the Stage 1 linter contract", () => {
    // linter: fnv1a(seedStr + questionCode)
    expect(hashSessionQuestion("session-7", "COG-001")).toBe(fnv1a("session-7COG-001"));
  });
});

describe("shuffleWithSeed", () => {
  it("is deterministic for the same seed and a permutation of the input", () => {
    const input = ["a", "b", "c", "d"];
    expect(shuffleWithSeed(input, 42)).toEqual(shuffleWithSeed(input, 42));
    expect([...shuffleWithSeed(input, 42)].sort()).toEqual([...input].sort());
    expect(input).toEqual(["a", "b", "c", "d"]); // input untouched
  });

  it("different seeds usually reorder", () => {
    const input = ["a", "b", "c", "d", "e", "f"];
    const orders = new Set(
      Array.from({ length: 20 }, (_, i) => shuffleWithSeed(input, i).join(",")),
    );
    expect(orders.size).toBeGreaterThan(10);
  });
});

describe("shuffleOptions", () => {
  it("is stable per (session, question) and resolves by key", () => {
    const q = COGNITIVE_BANK.questions[0];
    const a = shuffleOptions(q, "sess-001");
    const b = shuffleOptions(q, "sess-001");
    expect(a).toEqual(b);
    expect([...a.displayKeys].sort()).toEqual(["a", "b", "c", "d"]);
    // inverse mapping is consistent
    for (const [key, idx] of Object.entries(a.displayIndexByKey)) {
      expect(a.keyByDisplayIndex[idx]).toBe(key);
    }
  });

  it("correct-option position frequency stays 20-30% over 1000 seeds (cognitive)", () => {
    const q = COGNITIVE_BANK.questions[0]; // 4 options, answer index 0 -> key "a"
    const correctKey = q.options![q.answer!].key;
    const counts = [0, 0, 0, 0];
    for (let s = 0; s < 1000; s++) {
      const order = shuffleOptions(q, `session-${s}`);
      counts[order.displayIndexByKey[correctKey]]++;
    }
    const freqs = counts.map((c) => c / 10);
    for (const f of freqs) {
      expect(f).toBeGreaterThanOrEqual(20);
      expect(f).toBeLessThanOrEqual(30);
    }
  });

  it("max-pts option position frequency stays 20-30% over 1000 seeds (EQ scenario)", () => {
    const q = EQ_BANK.questions.find((x) => x.code === "EQ-001")!;
    const best = q.options!.find((o) => o.pts === 3)!;
    const counts = [0, 0, 0, 0];
    for (let s = 0; s < 1000; s++) {
      const order = shuffleOptions(q, `session-${s}`);
      counts[order.displayIndexByKey[best.key]]++;
    }
    const freqs = counts.map((c) => c / 10);
    for (const f of freqs) {
      expect(f).toBeGreaterThanOrEqual(20);
      expect(f).toBeLessThanOrEqual(30);
    }
  });

  it("scoring by key is invariant under shuffling", () => {
    const q = COGNITIVE_BANK.questions[0];
    const correctKey = q.options![q.answer!].key;
    for (let s = 0; s < 50; s++) {
      const order = shuffleOptions(q, `session-${s}`);
      const displayPos = order.displayIndexByKey[correctKey];
      expect(order.keyByDisplayIndex[displayPos]).toBe(correctKey);
    }
  });
});

describe("sampleBalanced / interleaveRoundRobin", () => {
  it("takes per-stratum counts deterministically", () => {
    const items = [
      ...Array.from({ length: 4 }, (_, i) => ({ difficulty: "basic" as const, id: `b${i}` })),
      ...Array.from({ length: 4 }, (_, i) => ({ difficulty: "medium" as const, id: `m${i}` })),
      ...Array.from({ length: 4 }, (_, i) => ({ difficulty: "hard" as const, id: `h${i}` })),
    ];
    const out = sampleBalanced(items, { basic: 3, medium: 3, hard: 2 }, "seed-x");
    expect(out).toHaveLength(8);
    expect(out.filter((x) => x.difficulty === "basic")).toHaveLength(3);
    expect(out.filter((x) => x.difficulty === "medium")).toHaveLength(3);
    expect(out.filter((x) => x.difficulty === "hard")).toHaveLength(2);
    expect(sampleBalanced(items, { basic: 3, medium: 3, hard: 2 }, "seed-x")).toEqual(out);
  });

  it("round-robin never puts the same group adjacent when sizes are equal", () => {
    const groups = [
      ["a1", "a2", "a3"],
      ["b1", "b2", "b3"],
      ["c1", "c2", "c3"],
    ];
    const out = interleaveRoundRobin(groups);
    expect(out).toHaveLength(9);
    for (let i = 1; i < out.length; i++) {
      expect(out[i][0]).not.toBe(out[i - 1][0]);
    }
  });
});
