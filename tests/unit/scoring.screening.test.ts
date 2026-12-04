// MindScope V2.0 — Stage 6 unit tests: PHQ-9 / GAD-7 / PSS-10 screening
// scoring. Bands use ONLY the published cut-offs of the original papers;
// PSS-10 has no published cut-off and reports the total only. Screening
// is never a diagnosis; incomplete sittings report no band.
import { describe, expect, it } from "vitest";
import { PHQ9_BANK } from "@/data/phq9";
import { GAD7_BANK } from "@/data/gad7";
import { PSS_BANK } from "@/data/pss";
import { scoreScreening, scoreTest, SCREENING_BANDS } from "@/psychometrics/scoring";
import type { AnswerMap } from "@/psychometrics/scoring";

function allAt(bank: { questions: { code: string; options?: { key: string; pts?: number }[] }[] }, pts: number): AnswerMap {
  const out: AnswerMap = {};
  for (const q of bank.questions) {
    const opt = (q.options ?? []).find((o) => o.pts === pts);
    expect(opt, `${q.code} has no ${pts}-point option`).toBeDefined();
    out[q.code] = opt?.key as string;
  }
  return out;
}

describe("PHQ-9 bands (Kroenke 2001: 5/10/15/20)", () => {
  it("all-zero answers score 0, band 轻微范围", () => {
    const s = scoreScreening(PHQ9_BANK, allAt(PHQ9_BANK, 0));
    expect(s.pointsTotal).toBe(0);
    expect(s.pointsMax).toBe(27);
    expect(s.band).toBe("轻微范围");
  });
  it("all-ones score 9, band 轻度范围", () => {
    const s = scoreScreening(PHQ9_BANK, allAt(PHQ9_BANK, 1));
    expect(s.pointsTotal).toBe(9);
    expect(s.band).toBe("轻度范围");
  });
  it("all-twos score 18, band 中重度范围", () => {
    const s = scoreScreening(PHQ9_BANK, allAt(PHQ9_BANK, 2));
    expect(s.pointsTotal).toBe(18);
    expect(s.band).toBe("中重度范围");
  });
  it("all-threes score 27, band 重度范围", () => {
    const s = scoreScreening(PHQ9_BANK, allAt(PHQ9_BANK, 3));
    expect(s.pointsTotal).toBe(27);
    expect(s.band).toBe("重度范围");
  });
  it("boundary totals map to the published bands", () => {
    // 4 -> 轻微, 5 -> 轻度, 10 -> 中度, 15 -> 中重度, 20 -> 重度.
    const mk = (total: number): AnswerMap => {
      const out: AnswerMap = {};
      let rest = total;
      for (const q of PHQ9_BANK.questions) {
        const take = Math.min(3, rest);
        rest -= take;
        out[q.code] = (q.options ?? []).find((o) => o.pts === take)?.key as string;
      }
      return out;
    };
    expect(scoreScreening(PHQ9_BANK, mk(4)).band).toBe("轻微范围");
    expect(scoreScreening(PHQ9_BANK, mk(5)).band).toBe("轻度范围");
    expect(scoreScreening(PHQ9_BANK, mk(10)).band).toBe("中度范围");
    expect(scoreScreening(PHQ9_BANK, mk(15)).band).toBe("中重度范围");
    expect(scoreScreening(PHQ9_BANK, mk(20)).band).toBe("重度范围");
  });
  it("incomplete sitting reports no band", () => {
    const answers = allAt(PHQ9_BANK, 3);
    delete answers["PHQ9-001"];
    const s = scoreScreening(PHQ9_BANK, answers);
    expect(s.pointsTotal).toBe(24);
    expect(s.band).toBeNull();
    expect(s.missing).toContain("PHQ9-001");
  });
  it("scoreTest dispatches phq9", () => {
    const s = scoreTest(PHQ9_BANK, allAt(PHQ9_BANK, 0));
    expect(s.testSlug).toBe("phq9");
  });
});

describe("GAD-7 bands (Spitzer 2006: 5/10/15)", () => {
  it("all-zero answers score 0, band 轻微范围; all-threes score 21, band 重度范围", () => {
    expect(scoreScreening(GAD7_BANK, allAt(GAD7_BANK, 0)).band).toBe("轻微范围");
    const s = scoreScreening(GAD7_BANK, allAt(GAD7_BANK, 3));
    expect(s.pointsTotal).toBe(21);
    expect(s.pointsMax).toBe(21);
    expect(s.band).toBe("重度范围");
  });
  it("scoreTest dispatches gad7", () => {
    expect(scoreTest(GAD7_BANK, allAt(GAD7_BANK, 1)).testSlug).toBe("gad7");
  });
});

describe("PSS-10 (Cohen 1983): total only, no bands, reverse items", () => {
  it("has no bands configured", () => {
    expect(SCREENING_BANDS.pss).toEqual([]);
  });
  it("answering '从不' (key a) to every item scores 16 (reverse items count 4 each)", () => {
    // Forward items (6): 0 each. Reverse items (4): 4 each -> 16.
    const answers: AnswerMap = {};
    for (const q of PSS_BANK.questions) answers[q.code] = "a";
    const s = scoreScreening(PSS_BANK, answers);
    expect(s.pointsTotal).toBe(16);
    expect(s.pointsMax).toBe(40);
    expect(s.band).toBeNull();
  });
  it("answering '总是' (key e) to every item scores 24 (reverse items count 0 each)", () => {
    const answers: AnswerMap = {};
    for (const q of PSS_BANK.questions) answers[q.code] = "e";
    const s = scoreScreening(PSS_BANK, answers);
    expect(s.pointsTotal).toBe(24);
    expect(s.band).toBeNull();
  });
  it("scoreTest dispatches pss", () => {
    expect(scoreTest(PSS_BANK, allAt(PSS_BANK, 2)).testSlug).toBe("pss");
  });
});
