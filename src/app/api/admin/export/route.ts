import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

function toShortSessionHash(sessionId: string): string {
  return createHash("sha256").update(sessionId).digest("hex").slice(0, 12);
}

function escapeCsvCell(value: unknown): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value
        : JSON.stringify(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type") === "feedbacks" ? "feedbacks" : "responses";
    const format = url.searchParams.get("format") === "csv" ? "csv" : "json";
    const db = await getDb();

    if (type === "feedbacks") {
      const feedbacks = await db
        .select({
          testSlug: schema.userFeedbacks.testSlug,
          sessionId: schema.userFeedbacks.sessionId,
          accuracyRating: schema.userFeedbacks.accuracyRating,
          lengthRating: schema.userFeedbacks.lengthRating,
          experienceRating: schema.userFeedbacks.experienceRating,
          comment: schema.userFeedbacks.comment,
          createdAt: schema.userFeedbacks.createdAt,
        })
        .from(schema.userFeedbacks)
        .orderBy(desc(schema.userFeedbacks.createdAt));

      const sanitized = feedbacks.map((f) => ({
        sessionHash: toShortSessionHash(f.sessionId),
        testSlug: f.testSlug,
        accuracyRating: f.accuracyRating,
        lengthRating: f.lengthRating,
        experienceRating: f.experienceRating,
        comment: f.comment ?? "",
        createdAt: f.createdAt.toISOString(),
      }));

      if (format === "csv") {
        const header = [
          "sessionHash",
          "testSlug",
          "accuracyRating",
          "lengthRating",
          "experienceRating",
          "comment",
          "createdAt",
        ];
        const lines = [
          header.join(","),
          ...sanitized.map((row) =>
            [
              row.sessionHash,
              row.testSlug,
              row.accuracyRating,
              row.lengthRating,
              row.experienceRating,
              row.comment,
              row.createdAt,
            ]
              .map(escapeCsvCell)
              .join(",")
          ),
        ];
        const csvBody = `\uFEFF${lines.join("\r\n")}`;
        return new NextResponse(csvBody, {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition":
              'attachment; filename="mindscope-feedbacks-deidentified.csv"',
          },
        });
      }

      return new NextResponse(
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            privacyNote: "已剔除全部 userId/email/anonId 等身份字段",
            count: sanitized.length,
            feedbacks: sanitized,
          },
          null,
          2
        ),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition":
              'attachment; filename="mindscope-feedbacks-deidentified.json"',
          },
        }
      );
    }

    // 导出全量去标识化已完成测评作答样本
    const [tests, versions, completedSessions, results] = await Promise.all([
      db.select().from(schema.tests),
      db.select().from(schema.testVersions),
      db
        .select()
        .from(schema.testSessions)
        .where(eq(schema.testSessions.status, "completed"))
        .orderBy(desc(schema.testSessions.completedAt)),
      db.select().from(schema.testResults),
    ]);

    const testMap = new Map(tests.map((t) => [t.id, t]));
    const verMap = new Map(versions.map((v) => [v.id, v]));
    const resultBySession = new Map(results.map((r) => [r.sessionId, r]));

    const sessionIds = completedSessions.map((s) => s.id);
    const answerRows =
      sessionIds.length > 0
        ? await db
            .select()
            .from(schema.userAnswers)
            .where(inArray(schema.userAnswers.sessionId, sessionIds))
            .orderBy(asc(schema.userAnswers.answeredAt))
        : [];

    const qIds = Array.from(new Set(answerRows.map((a) => a.questionId)));
    const [qRows, optRows] = await Promise.all([
      qIds.length > 0
        ? db
            .select({
              id: schema.questions.id,
              sortOrder: schema.questions.sortOrder,
              dimensionCode: schema.questions.dimensionCode,
            })
            .from(schema.questions)
            .where(inArray(schema.questions.id, qIds))
        : [],
      qIds.length > 0
        ? db
            .select({
              id: schema.questionOptions.id,
              label: schema.questionOptions.label,
              value: schema.questionOptions.value,
              pole: schema.questionOptions.pole,
            })
            .from(schema.questionOptions)
            .where(inArray(schema.questionOptions.questionId, qIds))
        : [],
    ]);
    const qMap = new Map(qRows.map((q) => [q.id, q]));
    const optMap = new Map(optRows.map((o) => [o.id, o]));

    const answersBySession = new Map<
      string,
      Array<{
        order: number;
        dimensionCode: string;
        selectedLabel: string | null;
        value: number | null;
        pole: string | null;
        reactionTimeMs: number | null;
      }>
    >();

    for (const a of answerRows) {
      const q = qMap.get(a.questionId);
      const opt = a.selectedOptionId ? optMap.get(a.selectedOptionId) : undefined;
      const list = answersBySession.get(a.sessionId) ?? [];
      list.push({
        order: q?.sortOrder ?? 0,
        dimensionCode: q?.dimensionCode ?? "",
        selectedLabel: opt?.label ?? null,
        value: opt?.value ?? a.numericValue ?? null,
        pole: opt?.pole ?? null,
        reactionTimeMs: a.reactionTimeMs ?? null,
      });
      answersBySession.set(a.sessionId, list);
    }

    const exportedRecords = completedSessions.map((s) => {
      const t = testMap.get(s.testId);
      const v = verMap.get(s.versionId);
      const res = resultBySession.get(s.id);
      const ansList = (answersBySession.get(s.id) ?? []).sort(
        (a, b) => a.order - b.order
      );
      return {
        sessionHash: toShortSessionHash(s.id),
        testSlug: t?.slug ?? "",
        testTitle: t?.title ?? "",
        versionNumber: v?.versionNumber ?? 1,
        elapsedSec: s.elapsedSec,
        completedAt: (s.completedAt ?? s.startedAt).toISOString(),
        scoringModel: res?.scoringModel ?? "",
        rawSummary: res?.rawSummary ?? null,
        dimensionScores: res?.dimensionScores ?? [],
        itemResponses: ansList,
      };
    });

    if (format === "csv") {
      const header = [
        "sessionHash",
        "testSlug",
        "versionNumber",
        "elapsedSec",
        "completedAt",
        "scoringModel",
        "rawSummaryJson",
        "dimensionScoresJson",
        "itemResponsesJson",
      ];
      const lines = [
        header.join(","),
        ...exportedRecords.map((r) =>
          [
            r.sessionHash,
            r.testSlug,
            r.versionNumber,
            r.elapsedSec,
            r.completedAt,
            r.scoringModel,
            r.rawSummary,
            r.dimensionScores,
            r.itemResponses,
          ]
            .map(escapeCsvCell)
            .join(",")
        ),
      ];
      const csvBody = `\uFEFF${lines.join("\r\n")}`;
      return new NextResponse(csvBody, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="mindscope-responses-deidentified.csv"',
        },
      });
    }

    return new NextResponse(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          privacyNote: "已剔除全部 userId/email/anonId 等个人身份字段",
          count: exportedRecords.length,
          records: exportedRecords,
        },
        null,
        2
      ),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="mindscope-responses-deidentified.json"',
        },
      }
    );
  } catch {
    return NextResponse.json({ error: "导出脱敏数据失败" }, { status: 500 });
  }
}
