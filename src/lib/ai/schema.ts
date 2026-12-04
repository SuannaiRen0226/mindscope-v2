// MindScope V2.0 — AI report structured-output contract (Stage 4).
// The AI layer may ONLY produce this 8-section JSON. It never changes a
// score: scores arrive pre-computed and frozen. Any output that fails
// this schema is discarded and the caller falls back to the local
// deterministic rule report.
import { z } from "zod";

export const AI_REPORT_VERSION = "ai-report-v1";

const SCENARIO_AREAS = ["学习", "日常", "人际", "沟通", "决策", "压力"] as const;

export const aiReportSchema = z.object({
  overview: z.string().min(20).max(2000),
  dimensions: z
    .array(
      z.object({
        name: z.string().min(1).max(40),
        represents: z.string().min(10).max(800),
        doesNotRepresent: z.string().min(10).max(800),
      }),
    )
    .min(1)
    .max(12),
  interactions: z.array(z.string().min(10).max(600)).max(5),
  strengths: z.array(z.string().min(5).max(400)).min(1).max(6),
  watchOuts: z.array(z.string().min(5).max(400)).min(1).max(5),
  realWorldScenarios: z
    .array(
      z.object({
        area: z.enum(SCENARIO_AREAS),
        text: z.string().min(10).max(600),
      }),
    )
    .length(6),
  suggestions: z.array(z.string().min(5).max(400)).min(1).max(7),
  scientificLimits: z.string().min(20).max(1500),
});

export type AiReportContent = z.infer<typeof aiReportSchema>;

export const SCENARIO_AREA_LABELS: readonly string[] = SCENARIO_AREAS;
