// MindScope V2.0 — /api/sessions : create a session, list the guest's
// unfinished sessions (used by the detail page's form-switch confirm).
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { loadBank, buildSessionItems } from "@/lib/bank";
import { jsonError, resolveGuestForRead, resolveGuestForWrite, withGuestCookie } from "@/lib/api";
import { COGNITIVE_FORM_SIZES, type CognitiveFormCode } from "@/psychometrics/scoring";

const createSchema = z.object({
  slug: z.string().min(1),
  formCode: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError(400, "请求体无效：需要 { slug, formCode? }");
  const { slug, formCode } = parsed.data;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);

  let finalFormCode = `${slug}-standard`;
  let itemOrder: string[] = bank.questions.map((q) => q.code);
  if (slug === "cognitive") {
    const wanted = (formCode ?? "COG-FORM-64") as CognitiveFormCode;
    if (!(wanted in COGNITIVE_FORM_SIZES)) {
      return jsonError(400, `无效的认知试卷：${formCode}`);
    }
    finalFormCode = wanted;
  }
  const { guestId, setCookie } = await resolveGuestForWrite();
  const sessionId = randomUUID();
  if (slug === "cognitive") {
    const built = buildSessionItems(bank, sessionId, finalFormCode);
    itemOrder = built.itemOrder;
    finalFormCode = built.formCode;
  }
  const version = await db.testVersion.findFirst({
    where: { test: { slug }, status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: { id: true },
  });
  if (!version) return jsonError(404, `未找到已发布版本：${slug}`);
  const session = await db.assessmentSession.create({
    data: {
      id: sessionId,
      testVersionId: version.id,
      formCode: finalFormCode,
      guestSessionId: guestId,
      itemOrderJson: itemOrder,
      optionSeed: sessionId,
    },
  });
  const res = NextResponse.json(
    { sessionId: session.id, slug, formCode: session.formCode, total: itemOrder.length },
    { status: 201 },
  );
  return withGuestCookie(res, guestId, setCookie);
}

export async function GET(req: Request) {
  const guestId = await resolveGuestForRead();
  if (!guestId) return NextResponse.json({ sessions: [] });
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug") ?? undefined;
  const status = url.searchParams.get("status") ?? "IN_PROGRESS";
  const sessions = await db.assessmentSession.findMany({
    where: {
      guestSessionId: guestId,
      status: status as "IN_PROGRESS",
      ...(slug ? { testVersion: { test: { slug } } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    select: { id: true, formCode: true, status: true, createdAt: true, updatedAt: true, testVersion: { select: { test: { select: { slug: true, name: true } } } } },
  });
  return NextResponse.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      slug: s.testVersion.test.slug,
      testName: s.testVersion.test.name,
      formCode: s.formCode,
      status: s.status,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    })),
  });
}
