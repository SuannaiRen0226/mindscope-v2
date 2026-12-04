// Stage 2 — cognitive scoring & form building tests.
import { describe, expect, it } from "vitest";
import { COGNITIVE_BANK } from "../../src/data/cognitive";
import type { AnswerMap } from "../../src/psychometrics/scoring";
import {
  buildCognitiveForm,
  classifyMemoryItem,
  COGNITIVE_COMPARABILITY_NOTE,
  scoreCognitive,
  scoreTest,
} from "../../src/psychometrics/scoring";

function correctAnswers(codes: string[]): AnswerMap {
  const map: AnswerMap = {};
  for (const q of COGNITIVE_BANK.questions) {
    if (codes.includes(q.code)) map[q.code] = q.options![q.answer!].key;
  }
  return map;
}

function wrongAnswers(codes: string[]): AnswerMap {
  const map: AnswerMap = {};
  for (const q of COGNITIVE_BANK.questions) {
    if (!codes.includes(q.code)) continue;
    const wrong = q.options!.find((o, i) => i !== q.answer)!;
    map[q.code] = wrong.key;
  }
  return map;
}

describe("buildCognitiveForm — classic 48", () => {
  it("is the fixed classic set: 48 items, 6 per dimension", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48");
    expect(form.items).toHaveLength(48);
    for (const d of Object.keys(form.perDimension)) {
      expect(form.perDimension[d]).toBe(6);
    }
    expect(form.items.every((q) => q.classic === true)).toBe(true);
  });

  it("is deterministic for the same seed", () => {
    const a = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48", "s1");
    const b = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48", "s1");
    expect(a.items.map((q) => q.code)).toEqual(b.items.map((q) => q.code));
  });
});

describe("buildCognitiveForm — standard 64 / advanced 80", () => {
  it("64: 8 per dimension, difficulty take 2-3 per stratum", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-64");
    expect(form.items).toHaveLength(64);
    for (const d of Object.keys(form.perDimension)) {
      expect(form.perDimension[d]).toBe(8);
      const counts = Object.values(form.difficultyPerDimension[d]);
      expect(counts.sort()).toEqual([2, 3, 3]);
    }
  });

  it("80: 10 per dimension, difficulty take 3-4 per stratum", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-80");
    expect(form.items).toHaveLength(80);
    for (const d of Object.keys(form.perDimension)) {
      expect(form.perDimension[d]).toBe(10);
      const counts = Object.values(form.difficultyPerDimension[d]);
      expect(counts.sort()).toEqual([3, 3, 4]);
    }
  });

  it("80: different seeds draw different items", () => {
    const a = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-80", "seed-a");
    const b = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-80", "seed-b");
    expect(a.items.map((q) => q.code)).not.toEqual(b.items.map((q) => q.code));
  });

  it("80: no two adjacent items share a dimension in the interleaved part", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-80");
    const memStart = form.items.findIndex((q) => q.dimension === "memory");
    const interleaved = form.items.slice(0, memStart);
    expect(interleaved).toHaveLength(70);
    for (let i = 1; i < interleaved.length; i++) {
      expect(interleaved[i].dimension).not.toBe(interleaved[i - 1].dimension);
    }
  });
});

describe("memory grouping", () => {
  it("classifies retention vs operation from the bank (incl. null-sub items)", () => {
    expect(classifyMemoryItem(COGNITIVE_BANK.questions.find((q) => q.code === "COG-032")!)).toBe("retention");
    expect(classifyMemoryItem(COGNITIVE_BANK.questions.find((q) => q.code === "COG-031")!)).toBe("operation");
    // COG-034/036/083: no subDimension, no stimulus — mental-operation stems.
    for (const code of ["COG-034", "COG-036", "COG-083"]) {
      expect(classifyMemoryItem(COGNITIVE_BANK.questions.find((q) => q.code === code)!)).toBe("operation");
    }
  });

  it("memory items form one contiguous block at the end, retention first", () => {
    for (const formCode of ["COG-CLASSIC-48", "COG-FORM-64", "COG-FORM-80"] as const) {
      const form = buildCognitiveForm(COGNITIVE_BANK, formCode);
      const memIdx = form.items.map((q, i) => (q.dimension === "memory" ? i : -1)).filter((i) => i >= 0);
      expect(memIdx.length).toBe(form.perDimension.memory);
      for (let i = 1; i < memIdx.length; i++) expect(memIdx[i]).toBe(memIdx[i - 1] + 1);
      const block = form.items.slice(memIdx[0]);
      const retentionCodes = block.filter((q) => classifyMemoryItem(q) === "retention").map((q) => q.code);
      const operationCodes = block.filter((q) => classifyMemoryItem(q) === "operation").map((q) => q.code);
      expect(retentionCodes).toEqual(form.memoryBlock.retention);
      expect(operationCodes).toEqual(form.memoryBlock.operation);
      // retention group precedes operation group inside the block
      const lastRetention = Math.max(...block.map((q, i) => (classifyMemoryItem(q) === "retention" ? i : -1)));
      const firstOperation = Math.min(...block.map((q, i) => (classifyMemoryItem(q) === "operation" ? i : 999)));
      expect(lastRetention).toBeLessThan(firstOperation);
    }
  });
});

describe("scoreCognitive", () => {
  it("all correct -> full marks; IQ and percentile are always null", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-FORM-64");
    const codes = form.items.map((q) => q.code);
    const score = scoreCognitive(COGNITIVE_BANK, form, correctAnswers(codes));
    expect(score.correct).toBe(64);
    expect(score.accuracy).toBe(1);
    expect(score.iq).toBeNull();
    expect(score.percentile).toBeNull();
    expect(score.comparabilityNote).toBe(COGNITIVE_COMPARABILITY_NOTE);
    expect(score.byDimension.every((d) => d.correct === d.total)).toBe(true);
    expect(score.memory.retention.correct).toBe(score.memory.retention.total);
    expect(score.memory.operation.correct).toBe(score.memory.operation.total);
  });

  it("all wrong -> 0; numeric option-index answers also resolve", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48");
    const score = scoreCognitive(COGNITIVE_BANK, form, wrongAnswers(form.items.map((q) => q.code)));
    expect(score.correct).toBe(0);
    expect(score.accuracy).toBe(0);
    // numeric index form of the same wrong answers
    const numeric: AnswerMap = {};
    for (const q of form.items) {
      numeric[q.code] = q.answer === 0 ? 1 : 0;
    }
    expect(scoreCognitive(COGNITIVE_BANK, form, numeric).correct).toBe(0);
  });

  it("missing answers are listed, not scored; unknown keys are invalid", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48");
    const codes = form.items.map((q) => q.code);
    const partial = correctAnswers(codes.slice(0, 10));
    const score = scoreCognitive(COGNITIVE_BANK, form, partial);
    expect(score.answered).toBe(10);
    expect(score.missing).toHaveLength(38);
    const bad = { ...partial, [codes[0]]: "zzz" };
    const score2 = scoreCognitive(COGNITIVE_BANK, form, bad);
    expect(score2.invalid).toHaveLength(1);
    expect(score2.invalid[0].code).toBe(codes[0]);
    expect(score2.correct).toBe(9);
  });

  it("memory split counts retention and operation separately", () => {
    const form = buildCognitiveForm(COGNITIVE_BANK, "COG-CLASSIC-48");
    const answers: AnswerMap = {};
    for (const q of form.items.filter((x) => x.dimension === "memory")) {
      if (classifyMemoryItem(q) === "retention") {
        answers[q.code] = q.options![q.answer!].key;
      } else {
        answers[q.code] = q.options!.find((o, i) => i !== q.answer)!.key;
      }
    }
    const score = scoreCognitive(COGNITIVE_BANK, form, answers);
    expect(score.memory.retention.correct).toBe(score.memory.retention.total);
    expect(score.memory.retention.total).toBeGreaterThan(0);
    expect(score.memory.operation.correct).toBe(0);
    expect(score.memory.operation.total).toBeGreaterThan(0);
  });

  it("dispatcher defaults to the 64 form and rejects unknown slugs", () => {
    const score = scoreTest(COGNITIVE_BANK, {}) as ReturnType<typeof scoreCognitive>;
    expect(score.total).toBe(64);
    expect(() => scoreTest({ ...COGNITIVE_BANK, slug: "nope" }, {})).toThrow();
  });
});
