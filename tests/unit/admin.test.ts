// MindScope V2.0 — Stage 5 unit tests (no DB writes, no network).
// - Version-code bump + CSRF origin check (pure functions in lib/admin).
// - <14 research-contribution gate (lib/account).
// - N >= 30 synthetic in-memory contributions: the stats engine must
//   return real p / D / Alpha / r_it; N = 29 must return
//   INSUFFICIENT_SAMPLE with no statistical values.
// - lintBanks over a cloned bank (same questions, new version code)
//   must pass with 0 errors (publish-time QC input).
import { describe, it, expect } from "vitest";
import { nextVersionCode, checkCsrf } from "@/lib/admin-pure";
import { researchContributionAllowed, type CurrentOwner } from "@/lib/consent";
import { contributionsFromRows } from "@/lib/admin-stats";
import { analyzeLikert, analyzePerformance, MIN_SAMPLE_N } from "@/psychometrics/stats";
import { lintBanks } from "@/psychometrics/linter";
import { BIGFIVE_BANK } from "@/data/bigfive";
import { CRITICAL_BANK } from "@/data/critical";

describe("nextVersionCode", () => {
  it("bumps the patch segment", () => {
    expect(nextVersionCode("v2.0.1")).toBe("v2.0.2");
    expect(nextVersionCode("v2.0.0")).toBe("v2.0.1");
  });
  it("falls back for non-semver codes", () => {
    expect(nextVersionCode("draft")).toBe("draft-clone-1");
  });
});

describe("checkCsrf", () => {
  it("rejects a foreign Origin", () => {
    const req = new Request("http://localhost:3000/api/admin/tests", {
      headers: { origin: "https://evil.example.com", host: "localhost:3000" },
    });
    expect(checkCsrf(req)).toBe(false);
  });
  it("accepts a same-host Origin and a missing Origin", () => {
    const same = new Request("http://localhost:3000/api/admin/tests", {
      headers: { origin: "http://localhost:3000", host: "localhost:3000" },
    });
    expect(checkCsrf(same)).toBe(true);
    const none = new Request("http://localhost:3000/api/admin/tests");
    expect(checkCsrf(none)).toBe(true);
  });
});

describe("researchContributionAllowed", () => {
  const owner = (ageBand: string): CurrentOwner => ({ userId: "u1", guestId: null, ageBand });
  it("blocks UNDER_14 even with explicit consent", () => {
    expect(researchContributionAllowed(owner("UNDER_14"), true)).toBe(false);
  });
  it("blocks NOT_PROVIDED even with explicit consent", () => {
    expect(researchContributionAllowed(owner("NOT_PROVIDED"), true)).toBe(false);
  });
  it("blocks without consent at any age", () => {
    expect(researchContributionAllowed(owner("AGE_18_24"), false)).toBe(false);
  });
  it("allows an adult with explicit consent", () => {
    expect(researchContributionAllowed(owner("AGE_18_24"), true)).toBe(true);
  });
});

describe("contributionsFromRows", () => {
  it("converts stored answer matrices into engine contributions", () => {
    const rows = [
      {
        formCode: "standard",
        durationSec: 120,
        answersMatrixJson: {
          "BIG5-001": { value: 4, responseTimeMs: 1200 },
          "BIG5-002": { value: "x", responseTimeMs: null },
        },
      },
    ];
    const out = contributionsFromRows(rows);
    expect(out).toHaveLength(1);
    const first = out[0]!;
    expect(first.answers["BIG5-001"]).toBe(4);
    expect(first.responseTimeMs?.["BIG5-001"]).toBe(1200);
    expect(first.answers["BIG5-002"]).toBe("x");
  });
});

function bigfiveContributions(n: number) {
  return Array.from({ length: n }, (_, r) => ({
    formCode: "standard",
    answers: Object.fromEntries(
      BIGFIVE_BANK.questions.map((q, j) => [q.code, ((r + j) % 5) + 1]),
    ),
    durationSec: 300,
    responseTimeMs: {},
  }));
}

describe("admin dashboard stats with synthetic N >= 30", () => {
  it("analyzeLikert returns real Alpha and r_it at N=30", () => {
    const res = analyzeLikert(BIGFIVE_BANK, bigfiveContributions(30));
    expect(res.status).toBe("OK");
    if (res.status !== "OK") return;
    expect(res.n).toBe(30);
    expect(res.dimensions).toHaveLength(5);
    for (const dim of res.dimensions) {
      expect(dim.items).toHaveLength(10);
      expect(typeof dim.alpha === "number" || dim.alpha === null).toBe(true);
      for (const item of dim.items) {
        expect(item.rIt === null || (typeof item.rIt === "number" && item.rIt >= -1 && item.rIt <= 1)).toBe(true);
      }
    }
  });

  it("analyzeLikert refuses N=29 with no statistical values", () => {
    const res = analyzeLikert(BIGFIVE_BANK, bigfiveContributions(MIN_SAMPLE_N - 1));
    expect(res.status).toBe("INSUFFICIENT_SAMPLE");
    if (res.status === "INSUFFICIENT_SAMPLE") {
      expect(res.n).toBe(29);
      expect("dimensions" in res).toBe(false);
    }
  });

  it("analyzePerformance returns real p and D at N=30", () => {
    // First 15 respondents answer everything correctly, the rest answer
    // the first option of every item (mixed right/wrong by design).
    const contributions = Array.from({ length: 30 }, (_, r) => ({
      formCode: "standard",
      answers: Object.fromEntries(
        CRITICAL_BANK.questions.map((q) => {
          const correctKey = q.options?.[q.answer ?? 0]?.key ?? "a";
          const firstKey = q.options?.[0]?.key ?? "a";
          return [q.code, r < 15 ? correctKey : firstKey];
        }),
      ),
      durationSec: 400,
      responseTimeMs: {},
    }));
    const res = analyzePerformance(CRITICAL_BANK, contributions);
    expect(res.status).toBe("OK");
    if (res.status !== "OK") return;
    expect(res.n).toBe(30);
    expect(res.items.length).toBeGreaterThan(0);
    for (const item of res.items) {
      expect(item.p === null || (item.p >= 0 && item.p <= 1)).toBe(true);
      expect(item.d === null || (item.d >= -1 && item.d <= 1)).toBe(true);
    }
  });

  it("analyzePerformance refuses N=29", () => {
    const contributions = bigfiveContributions(MIN_SAMPLE_N - 1).map((c) => ({
      ...c,
      answers: Object.fromEntries(
        CRITICAL_BANK.questions.map((q) => [q.code, q.options?.[0]?.key ?? "a"]),
      ),
    }));
    const res = analyzePerformance(CRITICAL_BANK, contributions);
    expect(res.status).toBe("INSUFFICIENT_SAMPLE");
  });
});

describe("publish-time lint on a cloned bank", () => {
  it("a clone of the bigfive bank (new version code, same questions) lints clean", () => {
    const cloned = { ...BIGFIVE_BANK, version: "v2.0.2" };
    const report = lintBanks([cloned]);
    expect(report.errors).toHaveLength(0);
  });
});
