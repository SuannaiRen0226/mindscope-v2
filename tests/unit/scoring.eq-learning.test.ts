// Stage 2 — EQ & Learning scoring tests.
import { describe, expect, it } from "vitest";
import { EQ_BANK } from "../../src/data/eq";
import { LEARNING_BANK } from "../../src/data/learning";
import type { AnswerMap } from "../../src/psychometrics/scoring";
import {
  compareEqReferenceBranches,
  scoreEq,
  scoreLearning,
} from "../../src/psychometrics/scoring";
import type { EqBranchScore } from "../../src/psychometrics/scoring";

describe("scoreEq — three independent parts", () => {
  it("all max-pts scenario options -> every branch ratio 1; no composite", () => {
    const answers: AnswerMap = {};
    for (const q of EQ_BANK.questions) {
      if (q.options?.some((o) => o.pts !== undefined)) {
        const best = q.options.reduce((a, b) => ((b.pts ?? 0) > (a.pts ?? 0) ? b : a));
        answers[q.code] = best.key;
      } else {
        answers[q.code] = 4;
      }
    }
    const s = scoreEq(EQ_BANK, answers);
    expect(s.composite).toBeNull();
    expect(s.gapInference).toBe("forbidden");
    for (const b of s.scenario.branches) {
      expect(b.ratio).toBe(1);
      expect(b.pts).toBe(b.max);
    }
    expect(s.selfReport).toHaveLength(4);
    expect(s.empathy.perspective).not.toBeNull();
    expect(s.empathy.resonance).not.toBeNull();
    expect(s.notes.join("")).toContain("不合成总分");
  });

  it("scenario branch maxima differ per branch (unequal max) and ratios use own max", () => {
    // perceive: 3,3,3,3 -> max 12; facilitate: 3,3,3,3 -> max 12; check from bank
    const answers: AnswerMap = {};
    for (const q of EQ_BANK.questions) {
      if (q.options?.some((o) => o.pts !== undefined)) {
        answers[q.code] = q.options.find((o) => o.pts === 1)!.key;
      }
    }
    const s = scoreEq(EQ_BANK, answers);
    for (const b of s.scenario.branches) {
      expect(b.pts).toBe(b.total); // one 1-pt option per item
      expect(b.ratio).toBeCloseTo(b.total / b.max, 2);
    }
  });

  it("corrected sort: compare ratios within each branch's own maximum", () => {
    // a: 6/12 = 0.50, b: 4/6 = 0.667 -> b must rank first.
    const a: EqBranchScore = { key: "a", name: "A", pts: 6, max: 12, ratio: 0.5, answered: 4, total: 4 };
    const b: EqBranchScore = { key: "b", name: "B", pts: 4, max: 6, ratio: 0.67, answered: 2, total: 2 };
    expect(compareEqReferenceBranches(a, b)).toBeGreaterThan(0); // b before a
    expect(compareEqReferenceBranches(b, a)).toBeLessThan(0);
    // The V1.2 bug (b.pts/a.max - a.pts/b.max = 4/12 - 6/6 < 0) would rank a first.
    const buggy = b.pts / a.max - a.pts / b.max;
    expect(buggy).toBeLessThan(0);
    // sortedByRatio from a real score is descending by ratio
    const answers: AnswerMap = {};
    for (const q of EQ_BANK.questions) {
      if (q.options?.some((o) => o.pts !== undefined)) {
        answers[q.code] = q.options.find((o) => o.pts === 3)!.key;
      }
    }
    const s = scoreEq(EQ_BANK, answers);
    const ratios = s.scenario.sortedByRatio.map((x) => x.ratio ?? -1);
    expect([...ratios].sort((x, y) => y - x)).toEqual(ratios);
  });

  it("self-report and empathy are Likert means, independent of scenario pts", () => {
    const answers: AnswerMap = {};
    for (const q of EQ_BANK.questions) {
      if (q.responseType === "likert_5") answers[q.code] = 5;
    }
    const s = scoreEq(EQ_BANK, answers);
    expect(s.selfReport.every((d) => d.mean === 5)).toBe(true);
    expect(s.empathy.perspective!.mean).toBe(5);
    expect(s.empathy.resonance!.mean).toBe(5);
    expect(s.scenario.branches.every((b) => b.ratio === null)).toBe(true);
  });
});

describe("scoreLearning — task and self-report never combined", () => {
  it("all task items correct -> task accuracy 1; self-report means independent", () => {
    const answers: AnswerMap = {};
    for (const q of LEARNING_BANK.questions) {
      if (q.responseType === "single_choice") {
        answers[q.code] = q.options![q.answer!].key;
      } else {
        answers[q.code] = 2;
      }
    }
    const s = scoreLearning(LEARNING_BANK, answers);
    expect(s.composite).toBeNull();
    expect(s.task.accuracy).toBe(1);
    expect(s.task.correct).toBe(12);
    expect(s.task.byDimension).toHaveLength(4);
    expect(s.task.byDimension.every((d) => d.correct === 3)).toBe(true);
    expect(s.selfReport).toHaveLength(4);
    expect(s.selfReport.every((d) => d.mean === 2)).toBe(true);
    expect(s.notes.join("")).toContain("不合总分");
  });

  it("task score ignores self-report answers and vice versa", () => {
    const answers: AnswerMap = {};
    for (const q of LEARNING_BANK.questions) {
      if (q.responseType === "single_choice") {
        answers[q.code] = q.options!.find((o, i) => i !== q.answer)!.key;
      } else {
        answers[q.code] = 5;
      }
    }
    const s = scoreLearning(LEARNING_BANK, answers);
    expect(s.task.correct).toBe(0);
    expect(s.selfReport.every((d) => d.mean === 5)).toBe(true);
  });
});
