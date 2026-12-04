// MindScope V2.0 — environment validation (Zod). Stage 1: DATABASE_URL only.
// AI_* / NEXTAUTH_SECRET are validated from Stage 4, when the AI layer lands.
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  AI_BASE_URL: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  AI_MODEL: z.string().optional(),
  NEXTAUTH_SECRET: z.string().optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export const env = envSchema.parse(process.env);
