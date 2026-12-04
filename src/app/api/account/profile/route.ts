// MindScope V2.0 — PATCH /api/account/profile (Stage 4).
// Self-declared age band only (never a birth date). Works for logged-in
// users and anonymous guests. UNDER_14 automatically blocks
// de-identified research contribution (see submit route).
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentOwner } from "@/lib/account";
import { jsonError } from "@/lib/api";

const bodySchema = z.object({
  ageBand: z.enum(["UNDER_14", "AGE_14_17", "AGE_18_24", "AGE_25_PLUS", "NOT_PROVIDED"]),
});

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return jsonError(400, "年龄段无效。");
  const owner = await currentOwner();
  if (owner.userId) {
    await db.user.update({ where: { id: owner.userId }, data: { ageBand: parsed.data.ageBand } });
  } else if (owner.guestId) {
    await db.guestSession.update({ where: { id: owner.guestId }, data: { ageBand: parsed.data.ageBand } });
  } else {
    return jsonError(401, "未识别到用户或访客会话。");
  }
  return NextResponse.json({ ok: true, ageBand: parsed.data.ageBand });
}
