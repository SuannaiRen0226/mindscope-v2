import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";
import {
  getActiveSessionForTest,
  getSanitizedQuestionsForVersion,
  getTestDetailBySlug,
} from "@/lib/queries";
import { TakeAssessmentClient } from "@/components/TakeAssessmentClient";

export const dynamic = "force-dynamic";

export default async function TakeAssessmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sessionId?: string }>;
}) {
  const { slug } = await params;
  const { sessionId: requestedSessionId } = await searchParams;
  const db = await getDb();
  const detail = await getTestDetailBySlug(db, slug);
  if (!detail) {
    redirect("/tests");
  }

  const actor = await getActorIdentity();
  let session: typeof schema.testSessions.$inferSelect | null = null;

  if (requestedSessionId) {
    const rows = await db
      .select()
      .from(schema.testSessions)
      .where(eq(schema.testSessions.id, requestedSessionId));
    const found = rows[0];
    if (found && canAccessRecord(found, actor)) {
      if (found.status === "completed") {
        redirect(`/reports/${found.id}`);
      }
      session = found;
    }
  }

  if (!session) {
    session = await getActiveSessionForTest(db, detail.test.id, actor);
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-semibold text-navy-900">
            请先完成知情同意确认
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            开始《{detail.test.title}》前，需先在详情页阅读科学边界并确认隐私及年龄声明。
          </p>
          <Link
            href={`/tests/${slug}`}
            className="mt-5 inline-flex rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-700"
          >
            前往详情页确认并开始
          </Link>
        </div>
      </div>
    );
  }

  const [questions, savedAnswers] = await Promise.all([
    getSanitizedQuestionsForVersion(db, session.versionId, session.id),
    db
      .select({
        questionId: schema.userAnswers.questionId,
        selectedOptionId: schema.userAnswers.selectedOptionId,
        reactionTimeMs: schema.userAnswers.reactionTimeMs,
      })
      .from(schema.userAnswers)
      .where(eq(schema.userAnswers.sessionId, session.id))
      .orderBy(asc(schema.userAnswers.answeredAt)),
  ]);

  return (
    <TakeAssessmentClient
      sessionId={session.id}
      testSlug={detail.test.slug}
      testTitle={detail.test.title}
      initialIndex={session.currentIndex}
      initialElapsedSec={session.elapsedSec}
      questions={questions}
      initialAnswers={savedAnswers}
    />
  );
}
