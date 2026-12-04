// Stage 2 — Likert / MBTI / Self / HEXACO / RIASEC / Values scoring tests.
import { describe, expect, it } from "vitest";
import { BIGFIVE_BANK } from "../../src/data/bigfive";
import { HEXACO_BANK } from "../../src/data/hexaco";
import { MBTI_BANK } from "../../src/data/mbti";
import { RIASEC_BANK } from "../../src/data/riasec";
import { SELF_BANK } from "../../src/data/self";
import { VALUES_BANK } from "../../src/data/values";
import type { BankTest } from "../../src/psychometrics/types";
import type { AnswerMap } from "../../src/psychometrics/scoring";
import {
  MBTI_NO_PREFERENCE_BAND,
  scoreBigFive,
  scoreHexaco,
  scoreMbti,
  scoreRiasec,
  scoreSelf,
  scoreValues,
} from "../../src/psychometrics/scoring";

function allLikert(bank: { questions: { code: string }[] }, value: number): AnswerMap {
  return Object.fromEntries(bank.questions.map((q) => [q.code, value]));
}

describe("scoreBigFive (IPIP-50)", () => {
  it("all 3s -> every mean 3, raw 30 per dimension", () => {
    const s = scoreBigFive(BIGFIVE_BANK, allLikert(BIGFIVE_BANK, 3));
    expect(s.dimensions).toHaveLength(5);
    for (const d of s.dimensions) {
      expect(d.mean).toBe(3);
      expect(d.raw).toBe(30);
      expect(d.rawMin).toBe(10);
      expect(d.rawMax).toBe(50);
    }
    expect(s.grandMean).toBe(3);
    expect(s.levelThresholds).toBeNull();
    expect(s.translationNote).toContain("非标准化译写");
  });

  it("all 5s: reverse items flip to 1 (6 - v), raw matches the bank key", () => {
    const s = scoreBigFive(BIGFIVE_BANK, allLikert(BIGFIVE_BANK, 5));
    for (const d of s.dimensions) {
      const qs = BIGFIVE_BANK.questions.filter((q) => q.dimension === d.key);
      const rev = qs.filter((q) => q.reverseScored).length;
      expect(d.raw).toBe(5 * (qs.length - rev) + 1 * rev);
      expect(d.mean).toBeCloseTo((5 * (qs.length - rev) + rev) / qs.length, 2);
    }
  });

  it("partial answers: raw is null, mean uses answered items only", () => {
    const answers = allLikert(BIGFIVE_BANK, 4);
    const eCodes = BIGFIVE_BANK.questions.filter((q) => q.dimension === "E").map((q) => q.code);
    for (const c of eCodes.slice(0, 5)) delete answers[c];
    const s = scoreBigFive(BIGFIVE_BANK, answers);
    const e = s.dimensions.find((d) => d.key === "E")!;
    expect(e.answered).toBe(5);
    expect(e.raw).toBeNull();
    expect(e.mean).not.toBeNull();
    const o = s.dimensions.find((d) => d.key === "O")!;
    const oExpected = BIGFIVE_BANK.questions
      .filter((q) => q.dimension === "O")
      .reduce((sum, q) => sum + (q.reverseScored ? 6 - 4 : 4), 0);
    expect(o.raw).toBe(oExpected); // 34: O 维含反向题，全答 4 时反向题计 2 分
  });

  it("out-of-range Likert values are invalid, not scored", () => {
    const answers = allLikert(BIGFIVE_BANK, 3);
    answers["BIG5-001"] = 9;
    const s = scoreBigFive(BIGFIVE_BANK, answers);
    expect(s.invalid).toHaveLength(1);
    expect(s.invalid[0].code).toBe("BIG5-001");
  });
});

describe("scoreMbti — 45%/55% boundary lock", () => {
  function makeMbtiBank(nE: number, nI: number, nM: number): BankTest {
    const questions: {
      code: string;
      dimension: string;
      responseType: string;
      stem: string;
      options: { key: string; text: string; pole: string }[];
      explanation: string;
      source: string;
      reviewStatus: string;
      _want: string;
    }[] = [];
    let i = 0;
    const push = (pole: string) => {
      questions.push({
        code: `T-${String(i++).padStart(2, "0")}`,
        dimension: "EI",
        responseType: "forced_3",
        stem: "x",
        options: [
          { key: "a", text: "E", pole: "E" },
          { key: "m", text: "看情况", pole: "middle" },
          { key: "b", text: "I", pole: "I" },
        ],
        explanation: "",
        source: "",
        reviewStatus: "reviewed",
        _want: pole,
      });
    };
    for (let k = 0; k < nE; k++) push("E");
    for (let k = 0; k < nI; k++) push("I");
    for (let k = 0; k < nM; k++) push("middle");
    const bank = {
      slug: "mbti",
      dimensions: [{ key: "EI", name: "精力方向", subConstructs: [], description: "", displayOrder: 0 }],
      questions,
    };
    const answers: AnswerMap = {};
    for (const q of questions) {
      answers[q.code] = q._want === "E" ? "a" : q._want === "I" ? "b" : "m";
    }
    (bank as unknown as Record<string, unknown>)._answers = answers;
    return bank as unknown as BankTest;
  }

  function scoreSynthetic(nE: number, nI: number, nM: number) {
    const bank = makeMbtiBank(nE, nI, nM);
    const answers = (bank as unknown as Record<string, unknown>)._answers as AnswerMap;
    return scoreMbti(bank, answers).dimensions[0];
  }

  it("band is [0.45, 0.55] inclusive", () => {
    expect(MBTI_NO_PREFERENCE_BAND).toEqual([0.45, 0.55]);
  });

  it("exactly 45% (9/20) and exactly 55% (11/20) both lock to ×", () => {
    const at45 = scoreSynthetic(9, 11, 0);
    expect(at45.poleAPct).toBe(0.45);
    expect(at45.noPreference).toBe(true);
    expect(at45.preference).toBe("×");
    const at55 = scoreSynthetic(11, 9, 0);
    expect(at55.poleAPct).toBe(0.55);
    expect(at55.noPreference).toBe(true);
    expect(at55.preference).toBe("×");
  });

  it("just outside the band prefers a pole: 40% -> I, 60% -> E", () => {
    expect(scoreSynthetic(8, 12, 0).preference).toBe("I");
    expect(scoreSynthetic(12, 8, 0).preference).toBe("E");
  });

  it("middle option counts 0.5 to each pole; all-middle is 50% -> ×", () => {
    const d = scoreSynthetic(0, 0, 20);
    expect(d.poleAPct).toBe(0.5);
    expect(d.poleAPoints).toBe(10);
    expect(d.poleBPoints).toBe(10);
    expect(d.preference).toBe("×");
    // 4 E + 4 I + 12 middle -> (4+6)/20 = 50% -> ×
    expect(scoreSynthetic(4, 4, 12).preference).toBe("×");
  });

  it("real bank: all first-pole answers -> E/S/T/J, typeCode consistent", () => {
    const answers: AnswerMap = {};
    for (const q of MBTI_BANK.questions) {
      const [poleA] = { EI: ["E"], SN: ["S"], TF: ["T"], JP: ["J"] }[q.dimension] ?? ["?"];
      answers[q.code] = q.options!.find((o) => o.pole === poleA)!.key;
    }
    const s = scoreMbti(MBTI_BANK, answers);
    expect(s.typeCode).toBe("ESTJ");
    expect(s.dimensions.every((d) => d.poleAPct === 1)).toBe(true);
    expect(s.renderingContract).toContain("45%–55%");
  });

  it("no answers -> pct null, preference ×", () => {
    const s = scoreMbti(MBTI_BANK, {});
    expect(s.dimensions.every((d) => d.poleAPct === null && d.preference === "×")).toBe(true);
    expect(s.typeCode).toBe("××××");
  });
});

describe("scoreSelf", () => {
  it("all 3s -> every theme and sub-construct mean is 3; no 0-100 index", () => {
    const s = scoreSelf(SELF_BANK, allLikert(SELF_BANK, 3));
    expect(s.psychologicalIndex).toBeNull();
    for (const t of s.themes) {
      expect(t.mean).toBe(3);
      expect(t.subConstructs).toHaveLength(4);
      for (const sub of t.subConstructs) {
        expect(sub.items).toBe(3);
        expect(sub.mean).toBe(3);
      }
    }
  });

  it("sub-construct with < 2 answered items reports raw values only, no mean", () => {
    const answers = allLikert(SELF_BANK, 4);
    // stress/应对策略 has 3 items; leave only 1 answered
    const subQs = SELF_BANK.questions.filter(
      (q) => q.dimension === "stress" && q.subDimension === "应对策略",
    );
    delete answers[subQs[1].code];
    delete answers[subQs[2].code];
    const s = scoreSelf(SELF_BANK, answers);
    const theme = s.themes.find((t) => t.key === "stress")!;
    const sub = theme.subConstructs.find((x) => x.key === "应对策略")!;
    expect(sub.answered).toBe(1);
    expect(sub.mean).toBeNull();
    expect(sub.rawValues).toHaveLength(1);
    // theme mean still uses the answered items
    expect(theme.mean).not.toBeNull();
  });
});

describe("scoreHexaco / scoreRiasec / scoreValues", () => {
  it("hexaco all 3s -> raw 12, mean 3 per dimension", () => {
    const s = scoreHexaco(HEXACO_BANK, allLikert(HEXACO_BANK, 3));
    for (const d of s.dimensions) {
      expect(d.raw).toBe(12);
      expect(d.mean).toBe(3);
    }
  });

  it("riasec top-3 code follows the ranking; interest note forbids ability/fit reading", () => {
    const answers: AnswerMap = {};
    for (const q of RIASEC_BANK.questions) {
      answers[q.code] = q.dimension === "R" ? 5 : q.dimension === "I" ? 4 : 1;
    }
    const s = scoreRiasec(RIASEC_BANK, answers);
    expect(s.top3Code).toBe("RIA");
    expect(s.interestNote).toContain("不等于职业能力");
    expect(s.interestNote).toContain("不等于未来职业适配度");
  });

  it("values ranking is relative only; evaluative labels are always null", () => {
    const answers: AnswerMap = {};
    for (const q of VALUES_BANK.questions) {
      answers[q.code] = q.dimension === "autonomy" ? 5 : q.dimension === "care" ? 4 : 2;
    }
    const s = scoreValues(VALUES_BANK, answers);
    expect(s.ranking[0]).toBe("autonomy");
    expect(s.ranking[1]).toBe("care");
    expect(s.evaluativeLabels).toBeNull();
    expect(s.notes.join("")).toContain("没有正确与高级之分");
  });
});
