// MindScope V2.0 — /api/account/consents (Stage 4).
// Two-level explicit consent, both OFF by default:
//   PERSONAL_STORAGE — keep my results in my account history.
//   DEIDENTIFIED_RESEARCH — contribute fully de-identified answers
//     (no user/session/IP) to platform research statistics.
// UNDER_14 can never grant DEIDENTIFIED_RESEARCH (server-enforced).
// GET returns the latest state of both; POST records a new decision
// (consent history is append-only; the latest row wins).
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentOwner, guestTokenHash, latestConsent } from "@/lib/account";
import { jsonError } from "@/lib/api";

const TYPES = ["PERSONAL_STORAGE", "DEIDENTIFIED_RESEARCH", "GUARDIAN_CONFIRMED"] as const;

const postSchema = z.object({
  type: z.enum(TYPES),
  granted: z.boolean(),
});

export async function GET() {
  const owner = await currentOwner();
  const out: Record<string, boolean> = {};
  for (const t of TYPES) out[t] = await latestConsent(owner, t);
  return NextResponse.json({ consents: out, ageBand: owner.ageBand });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return jsonError(400, "同意类型或取值无效。");
  const owner = await currentOwner();
  if (!owner.userId && !owner.guestId) return jsonError(401, "未识别到用户或访客会话。");
  if (
    parsed.data.type === "DEIDENTIFIED_RESEARCH" &&
    parsed.data.granted &&
    owner.ageBand === "UNDER_14"
  ) {
    return jsonError(403, "未满 14 岁不能参与脱敏研究数据收集。");
  }
  await db.consentRecord.create({
    data: {
      userId: owner.userId,
      guestTokenHash: owner.userId ? null : owner.guestId ? guestTokenHash(owner.guestId) : null,
      type: parsed.data.type,
      granted: parsed.data.granted,
      policyVersion: "privacy-v1",
    },
  });
  return NextResponse.json({ ok: true });
}
