// MindScope V2.0 — Stage 3 unit tests: the DB is the source of truth for
// what is served, so loadBank must reproduce the bank order exactly
// (questions are ordered by questionCode; every bank file stores them
// in code order). Also: stats stay locked while N < 30.
// Requires DATABASE_URL (run with .env sourced, as in the stage gates).
import { describe, expect, it } from "vitest";
import { ALL_BANKS } from "@/data/index";
import { loadBank } from "@/lib/bank";
import { statsForTest } from "@/lib/stats-service";

describe("loadBank from DB", () => {
  it.each(ALL_BANKS.map((b) => [b.slug] as [string]))(
    "%s reproduces the bank (order, counts, dimensions)",
    async (slug) => {
      const bank = ALL_BANKS.find((b) => b.slug === slug);
      const loaded = await loadBank(slug);
      expect(loaded).not.toBeNull();
      expect(loaded?.questions.map((q) => q.code)).toEqual(
        bank?.questions.map((q) => q.code),
      );
      expect(loaded?.dimensions.map((d) => d.key)).toEqual(
        bank?.dimensions.map((d) => d.key),
      );
      // Scoring keys survive the round-trip (needed by the engine).
      // Choice banks carry a numeric `answer` index; Likert / forced-3
      // banks carry no answer and must not be forced to have one.
      const choiceQ = loaded?.questions.find((q) => q.answer !== undefined);
      if (choiceQ) {
        expect(choiceQ.answer).toBeTypeOf("number");
        expect(choiceQ.options?.length).toBeGreaterThan(0);
      } else {
        // No numeric answer anywhere: every item must be Likert, forced-3,
        // or a pts-based scenario item (EQ: single_choice scored by pts).
        expect(
          loaded?.questions.every(
            (q) =>
              q.responseType === "likert_5" ||
              q.responseType === "forced_3" ||
              (q.options ?? []).some((o) => o.pts !== undefined && o.pts !== null),
          ),
        ).toBe(true);
      }
    },
  );
});

describe("stats gate", () => {
  it("returns INSUFFICIENT_SAMPLE with no statistical values while N < 30", async () => {
    const stats = await statsForTest("bigfive");
    expect(stats).not.toBeNull();
    expect(stats?.status).toBe("INSUFFICIENT_SAMPLE");
    if (stats?.status === "INSUFFICIENT_SAMPLE") {
      expect(stats.n).toBeLessThan(30);
      expect(stats).not.toHaveProperty("performance");
      expect(stats).not.toHaveProperty("likert");
    }
  });
});
