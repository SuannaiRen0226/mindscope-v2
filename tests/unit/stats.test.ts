// Stage 2 — stats.ts tests (sample gate, Alpha, r_it, item analysis).
import { describe, expect, it } from "vitest";
import type { BankTest } from "../../src/psychometrics/types";
import {
  analyzeLikert,
  analyzePerformance,
  correctedItemTotal,
  cronbachAlpha,
  likertMatrix,
  median,
  MIN_SAMPLE_N,
  pearson,
} from "../../src/psychometrics/stats";
import type { Contribution } from "../../src/psychometrics/stats";

/** Minimal 4-item performance bank (single_choice, answer index 0). */
function perfBank(): BankTest {
  const questions = [0, 1, 2, 3].map((i) => ({
    code: `Q${i + 1}`,
    dimension: i < 2 ? "d1" : "d2",
    responseType: "single_choice" as const,
    stem: `item ${i + 1}`,
    options: [
      { key: "a", text: "right" },
      { key: "b", text: "wrong" },
    ],
    answer: 0,
    explanation: "",
    source: "",
    reviewStatus: "reviewed" as const,
  }));
  return {
    slug: "synthetic-perf",
    dimensions: [
      { key: "d1", name: "D1", subConstructs: [], description: "", displayOrder: 0 },
      { key: "d2", name: "D2", subConstructs: [], description: "", displayOrder: 1 },
    ],
    questions,
  } as unknown as BankTest;
}

/** Minimal 5-item Likert bank, one dimension, no reverse items. */
function likertBank(): BankTest {
  const questions = [0, 1, 2, 3, 4].map((i) => ({
    code: `L${i + 1}`,
    dimension: "dim",
    responseType: "likert_5" as const,
    stem: `item ${i + 1}`,
    likertText: `item ${i + 1}`,
    reverseScored: false,
    explanation: "",
    source: "",
    reviewStatus: "reviewed" as const,
  }));
  return {
    slug: "synthetic-likert",
    dimensions: [{ key: "dim", name: "Dim", subConstructs: [], description: "", displayOrder: 0 }],
    questions,
  } as unknown as BankTest;
}

describe("sample gate (N < 30 lock)", () => {
  it("MIN_SAMPLE_N is 30", () => {
    expect(MIN_SAMPLE_N).toBe(30);
  });

  it("N=0 and N=29 return INSUFFICIENT_SAMPLE with no statistical values", () => {
    for (const n of [0, 29]) {
      const contribs: Contribution[] = Array.from({ length: n }, () => ({
        formCode: "F",
        answers: {},
      }));
      const perf = analyzePerformance(perfBank(), contribs);
      expect(perf.status).toBe("INSUFFICIENT_SAMPLE");
      if (perf.status === "INSUFFICIENT_SAMPLE") {
        expect(perf.n).toBe(n);
        expect(perf.minN).toBe(30);
        expect("items" in perf).toBe(false);
      }
      const lik = analyzeLikert(likertBank(), contribs);
      expect(lik.status).toBe("INSUFFICIENT_SAMPLE");
      if (lik.status === "INSUFFICIENT_SAMPLE") {
        expect("dimensions" in lik).toBe(false);
      }
    }
  });

  it("N=30 computes real values", () => {
    const contribs: Contribution[] = Array.from({ length: 30 }, () => ({
      formCode: "F",
      answers: { Q1: "a", Q2: "a", Q3: "a", Q4: "a" },
    }));
    const perf = analyzePerformance(perfBank(), contribs);
    expect(perf.status).toBe("OK");
    if (perf.status === "OK") {
      expect(perf.n).toBe(30);
      expect(perf.items).toHaveLength(4);
      expect(perf.scopeNote).toContain("非全国常模");
    }
  });
});

describe("cronbachAlpha / correctedItemTotal — formula benchmarks", () => {
  it("identical columns (perfectly consistent scale) -> Alpha = 1", () => {
    // 40 respondents, 5 items, every item equals the respondent's level.
    const matrix = Array.from({ length: 40 }, (_, i) => {
      const level = (i % 5) + 1;
      return [level, level, level, level, level];
    });
    expect(cronbachAlpha(matrix)).toBeCloseTo(1, 9);
    const rIts = correctedItemTotal(matrix);
    expect(rIts.every((r) => r !== null && Math.abs(r - 1) < 1e-9)).toBe(true);
  });

  it("independent items -> Alpha near 0", () => {
    // Deterministic LCG, 60 respondents x 5 items, values 1-5.
    let s = 987654321;
    const next = () => {
      s = (Math.imul(s, 1103515245) + 12345) >>> 0;
      return (s % 5) + 1;
    };
    const matrix = Array.from({ length: 60 }, () => Array.from({ length: 5 }, () => next()));
    const alpha = cronbachAlpha(matrix);
    expect(alpha).not.toBeNull();
    expect(alpha as number).toBeLessThan(0.4);
    expect(alpha as number).toBeGreaterThan(-0.4);
  });

  it("degenerate inputs return null, never a fabricated value", () => {
    expect(cronbachAlpha([])).toBeNull();
    expect(cronbachAlpha([[1]])).toBeNull();
    // constant total -> zero total variance
    expect(cronbachAlpha([[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]])).toBeNull();
    expect(pearson([1, 1, 1], [1, 2, 3])).toBeNull();
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });
});

describe("analyzePerformance — known values", () => {
  it("p=0.5, D=1, option counts, missing rate and median time are exact", () => {
    const contribs: Contribution[] = [];
    for (let i = 0; i < 30; i++) {
      const allCorrect = i < 15;
      const answers: Record<string, string> = {
        Q1: allCorrect ? "a" : "b",
        Q2: allCorrect ? "a" : "b",
        Q3: allCorrect ? "a" : "b",
        Q4: allCorrect ? "a" : "b",
      };
      const c: Contribution = { formCode: "F", answers };
      if (i < 3) delete answers.Q4; // 3/30 missing on Q4
      c.responseTimeMs = { Q1: 1000 + i * 100 };
      contribs.push(c);
    }
    const res = analyzePerformance(perfBank(), contribs);
    expect(res.status).toBe("OK");
    if (res.status !== "OK") return;
    const q1 = res.items.find((x) => x.code === "Q1")!;
    expect(q1.p).toBe(0.5);
    expect(q1.d).toBe(1); // top 27% all correct, bottom 27% all wrong
    expect(q1.optionDistribution).toEqual({ a: 15, b: 15 });
    expect(q1.missingRate).toBe(0);
    expect(q1.medianResponseTimeMs).toBe(2450); // median of 1000..3900 step 100
    const q4 = res.items.find((x) => x.code === "Q4")!;
    expect(q4.n).toBe(27);
    expect(q4.missingRate).toBe(0.1);
    expect(q4.medianResponseTimeMs).toBeNull();
  });
});

describe("analyzeLikert — real Alpha and anomaly flags", () => {
  it("perfectly consistent 30-person sample -> Alpha 1, no anomalies", () => {
    const contribs: Contribution[] = Array.from({ length: 30 }, (_, i) => {
      const level = (i % 5) + 1;
      return {
        formCode: "F",
        answers: { L1: level, L2: level, L3: level, L4: level, L5: level },
      };
    });
    const res = analyzeLikert(likertBank(), contribs);
    expect(res.status).toBe("OK");
    if (res.status !== "OK") return;
    const dim = res.dimensions[0];
    expect(dim.alpha).toBeCloseTo(1, 9);
    expect(dim.n).toBe(30);
    expect(dim.items.every((it) => it.rIt !== null && Math.abs(it.rIt - 1) < 1e-9)).toBe(true);
    expect(dim.items.every((it) => it.anomalyWarning === false)).toBe(true);
    expect(res.scopeNote).toContain("非全国常模");
  });

  it("an item scored against its scale gets r_it < 0 and an anomaly warning", () => {
    const contribs: Contribution[] = Array.from({ length: 30 }, (_, i) => {
      const level = (i % 5) + 1;
      // L5 runs opposite to the other four items.
      return {
        formCode: "F",
        answers: { L1: level, L2: level, L3: level, L4: level, L5: 6 - level },
      };
    });
    const res = analyzeLikert(likertBank(), contribs);
    if (res.status !== "OK") throw new Error("expected OK");
    const dim = res.dimensions[0];
    const bad = dim.items.find((it) => it.code === "L5")!;
    expect(bad.rIt).not.toBeNull();
    expect(bad.rIt as number).toBeLessThan(0);
    expect(bad.anomalyWarning).toBe(true);
    expect(dim.items.filter((it) => it.code !== "L5").every((it) => it.anomalyWarning === false)).toBe(true);
  });

  it("likertMatrix applies reverse scoring and drops incomplete rows", () => {
    const bank = likertBank();
    bank.questions[0].reverseScored = true;
    const contribs: Contribution[] = [
      { formCode: "F", answers: { L1: 5, L2: 5, L3: 5, L4: 5, L5: 5 } },
      { formCode: "F", answers: { L1: 1, L2: 2 } }, // incomplete -> dropped
    ];
    const { matrix, n } = likertMatrix(bank.questions, contribs);
    expect(n).toBe(1);
    expect(matrix[0][0]).toBe(1); // 6 - 5
    expect(matrix[0][1]).toBe(5);
  });
});
