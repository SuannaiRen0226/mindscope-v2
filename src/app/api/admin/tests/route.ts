// MindScope V2.0 — admin test + version list (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const tests = await db.test.findMany({
    orderBy: { slug: "asc" },
    include: {
      versions: {
        orderBy: { versionCode: "desc" },
        select: {
          id: true,
          versionCode: true,
          status: true,
          changelog: true,
          publishedAt: true,
          createdAt: true,
          _count: { select: { questions: true, sessions: true, contributions: true } },
        },
      },
    },
  });
  return NextResponse.json({
    tests: tests.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      enName: t.enName,
      category: t.category,
      isActive: t.isActive,
      minutes: t.minutes,
      level: t.level,
      versions: t.versions.map((v) => ({
        id: v.id,
        versionCode: v.versionCode,
        status: v.status,
        changelog: v.changelog,
        publishedAt: v.publishedAt,
        createdAt: v.createdAt,
        questions: v._count.questions,
        sessions: v._count.sessions,
        contributions: v._count.contributions,
      })),
    })),
  });
}
