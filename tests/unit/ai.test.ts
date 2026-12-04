// MindScope V2.0 — Stage 4 unit tests: AI layer.
// All provider calls are mocked (no network, no real key). The fallback
// path is deterministic; the READY path only fires for schema-valid,
// guardrail-clean mock output.
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { generateAiReport, type AiReportMeta } from "@/lib/ai";
import { extractJsonObject } from "@/lib/ai/client";
import { buildFallbackReport } from "@/lib/ai/fallback";
import { checkGuardrails } from "@/lib/ai/guardrails";
import { checkRateLimit, __resetRateLimitsForTests } from "@/lib/ai/rate-limit";
import { normalizeScore, type NormalizedScore } from "@/lib/ai/normalize";
import type { AiReportContent } from "@/lib/ai/schema";

const META: AiReportMeta = {
  testName: "大五人格",
  testSlug: "bigfive",
  version: "v1.0.0",
  theory: "IPIP 五因素模型（非临床筛查工具）",
  limits: "暂无经过验证的中国青少年常模；不换算百分位。",
};

const NORMALIZED: NormalizedScore = {
  testSlug: "bigfive",
  answered: 50,
  total: 50,
  headline: "",
  notes: [],
  rows: [
    { name: "开放性", metricLabel: "均分（1–5）", value: 4.2, display: "4.20" },
    { name: "尽责性", metricLabel: "均分（1–5）", value: 3.1, display: "3.10" },
    { name: "外向性", metricLabel: "均分（1–5）", value: 2.4, display: "2.40" },
  ],
};

const VALID_CONTENT: AiReportContent = {
  overview: "本次结果显示开放性得分相对较高，尽责性处于中等区间，外向性相对偏低。以下解读仅描述本次作答呈现的倾向。",
  dimensions: [
    {
      name: "开放性",
      represents: "本次作答显示出对新想法和体验较为开放的倾向。",
      doesNotRepresent: "这不代表智力水平或创造力的高低。",
    },
    {
      name: "尽责性",
      represents: "本次作答显示出中等程度的计划性与条理性。",
      doesNotRepresent: "这不代表一个人是否可靠或有道德。",
    },
  ],
  interactions: ["开放性较高而外向性偏低时，可能更倾向于独自探索新想法。"],
  strengths: ["对新想法保持开放，可能有助于学习新领域。"],
  watchOuts: ["外向性偏低时，在需要频繁社交的场景中可能感到消耗。"],
  realWorldScenarios: [
    { area: "学习", text: "在学习中可能更愿意尝试不同的解题思路。" },
    { area: "日常", text: "日常中可能偏好安静、自主安排的活动。" },
    { area: "人际", text: "人际交往中可能更倾向于少量深入的关系。" },
    { area: "沟通", text: "沟通时可能更倾向于先思考再表达。" },
    { area: "决策", text: "决策时可能愿意考虑非常规选项。" },
    { area: "压力", text: "压力较大时可能需要独处时间来恢复。" },
  ],
  suggestions: ["本周每天留出 20 分钟尝试一种新的学习方式。"],
  scientificLimits:
    "本结果基于自陈量表，无临床意义；不存在经过验证的百分位排名；单次测量可能受作答状态影响。",
};

function mockFetch(body: unknown, status = 200): typeof fetch {
  return (async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })) as unknown as typeof fetch;
}

function mockOpenAiResponse(content: AiReportContent): unknown {
  return {
    choices: [{ message: { content: JSON.stringify(content) } }],
    model: "mock-model",
    usage: { prompt_tokens: 100, completion_tokens: 200 },
  };
}

describe("guardrails", () => {
  it("flags a fabricated IQ number", () => {
    const hits = checkGuardrails({ overview: "你的智商是 130，超过了大多数人。" });
    expect(hits.length).toBeGreaterThan(0);
  });
  it("flags a fabricated percentile rank", () => {
    const hits = checkGuardrails({ overview: "你在人群中处于前 5% 的水平。" });
    expect(hits.length).toBeGreaterThan(0);
  });
  it("flags a clinical diagnosis assertion", () => {
    const hits = checkGuardrails({ overview: "根据结果，你有抑郁症，建议尽快就医。" });
    expect(hits.length).toBeGreaterThan(0);
  });
  it("passes clean content", () => {
    expect(checkGuardrails(VALID_CONTENT)).toEqual([]);
  });
});

describe("fallback report", () => {
  it("is deterministic for the same frozen score", () => {
    const a = buildFallbackReport(META, NORMALIZED);
    const b = buildFallbackReport(META, NORMALIZED);
    expect(a).toEqual(b);
  });
  it("has all 8 sections and no diagnosis/percentile language", () => {
    const r = buildFallbackReport(META, NORMALIZED);
    expect(r.overview.length).toBeGreaterThan(20);
    expect(r.dimensions.length).toBe(3);
    expect(r.realWorldScenarios).toHaveLength(6);
    expect(r.scientificLimits.length).toBeGreaterThan(20);
    const text = JSON.stringify(r);
    // Claim-shaped only: the disclaimer "不换算百分位" is allowed.
    expect(text).not.toMatch(/你有抑郁|焦虑症|智商(为|是)\s*\d|百分位(排名)?\s*\d|前\s*\d+%/);
    // The fallback itself must pass the production guardrails.
    expect(checkGuardrails(r)).toEqual([]);
  });
});

describe("extractJsonObject", () => {
  const raw = JSON.stringify(VALID_CONTENT);
  it("parses raw JSON", () => {
    expect(extractJsonObject(raw)).toEqual(VALID_CONTENT);
  });
  it("parses a ```json fenced block (real-model format)", () => {
    expect(extractJsonObject(`\`\`\`json\n${raw}\n\`\`\``)).toEqual(VALID_CONTENT);
  });
  it("parses a fence without a language tag", () => {
    expect(extractJsonObject(`\`\`\`\n${raw}\n\`\`\``)).toEqual(VALID_CONTENT);
  });
  it("parses a fenced block with prose around it", () => {
    expect(extractJsonObject(`以下是结构化解读：\n\`\`\`json\n${raw}\n\`\`\`\n以上内容仅供参考。`)).toEqual(VALID_CONTENT);
  });
  it("parses a ```JSON fence with a capitalised tag", () => {
    expect(extractJsonObject(`\`\`\`JSON\n${raw}\n\`\`\``)).toEqual(VALID_CONTENT);
  });
  it("throws when there is no JSON object at all", () => {
    expect(() => extractJsonObject("这里没有任何 JSON，只有一段文字。")).toThrow();
  });
});

describe("generateAiReport", () => {
  const savedKey = process.env.AI_API_KEY;
  const savedModel = process.env.AI_MODEL;
  const savedBase = process.env.AI_BASE_URL;
  beforeEach(() => {
    process.env.AI_API_KEY = "test-key";
    process.env.AI_MODEL = "mock-model";
    process.env.AI_BASE_URL = "https://example.invalid/v1";
  });
  afterEach(() => {
    if (savedKey === undefined) delete process.env.AI_API_KEY;
    else process.env.AI_API_KEY = savedKey;
    if (savedModel === undefined) delete process.env.AI_MODEL;
    else process.env.AI_MODEL = savedModel;
    if (savedBase === undefined) delete process.env.AI_BASE_URL;
    else process.env.AI_BASE_URL = savedBase;
  });

  it("returns READY for valid mock provider output", async () => {
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch(mockOpenAiResponse(VALID_CONTENT)));
    expect(r.status).toBe("READY");
    expect(r.content.overview).toBe(VALID_CONTENT.overview);
    expect(r.providerModel).toBe("mock-model");
  });

  it("returns READY when the model wraps JSON in a ```json fence", async () => {
    const fenced = { choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(VALID_CONTENT)}\n\`\`\`` } }], model: "mock-model" };
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch(fenced));
    expect(r.status).toBe("READY");
    expect(r.content.overview).toBe(VALID_CONTENT.overview);
  });

  it("falls back on provider 500", async () => {
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch({ error: "boom" }, 500));
    expect(r.status).toBe("FALLBACK");
    expect(r.fallbackReason).toMatch(/500/);
    expect(r.content.dimensions.length).toBe(3);
  });

  it("falls back when the model output hits a guardrail", async () => {
    const bad = { ...VALID_CONTENT, overview: "你的智商是 130，超过了大多数人，请参考。" };
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch(mockOpenAiResponse(bad)));
    expect(r.status).toBe("FALLBACK");
    expect(r.fallbackReason).toMatch(/护栏|guardrail|违规/i);
  });

  it("falls back when the model output fails the schema", async () => {
    const bad = { ...VALID_CONTENT, realWorldScenarios: VALID_CONTENT.realWorldScenarios.slice(0, 2) };
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch(mockOpenAiResponse(bad)));
    expect(r.status).toBe("FALLBACK");
  });

  it("falls back when no key is configured", async () => {
    delete process.env.AI_API_KEY;
    const r = await generateAiReport(META, NORMALIZED, [], mockFetch(mockOpenAiResponse(VALID_CONTENT)));
    expect(r.status).toBe("FALLBACK");
    expect(r.fallbackReason).toMatch(/未配置/);
  });
});

describe("rate limit", () => {
  it("allows 10 requests then blocks the 11th in a 60s window", () => {
    __resetRateLimitsForTests();
    const now = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) expect(checkRateLimit("owner-a", now + i * 100)).toBe(true);
    expect(checkRateLimit("owner-a", now + 1000)).toBe(false);
    expect(checkRateLimit("owner-b", now + 1000)).toBe(true);
    expect(checkRateLimit("owner-a", now + 61_000)).toBe(true);
  });
});

describe("normalizeScore", () => {
  it("copies Likert means as-is without re-scoring", () => {
    const n = normalizeScore(
      "bigfive",
      {
        answered: 10,
        total: 10,
        dimensions: [{ name: "开放性", mean: 4.2, answered: 10, total: 10 }],
      },
      "",
    );
    expect(n.rows[0]).toMatchObject({ name: "开放性", value: 4.2, display: "4.20" });
    expect(n.answered).toBe(10);
  });
  it("copies cognitive accuracy as-is", () => {
    const n = normalizeScore(
      "cognitive",
      { byDimension: [{ name: "言语推理", accuracy: 0.75, correct: 6, total: 8 }] },
      "",
    );
    expect(n.rows[0]).toMatchObject({ name: "言语推理", value: 0.75, display: "75%" });
  });
});
