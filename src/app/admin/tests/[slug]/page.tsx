// MindScope V2.0 — admin version workbench (Stage 5).
// ?versionId= selects the version (default: published). Editing is only
// offered when the server rule allows in-place edits; published versions
// with sessions show the clone-first notice instead.
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { VersionActions } from "@/components/admin/AdminActions";
import { VersionPicker } from "@/components/admin/VersionPicker";
import { QuestionEditor } from "@/components/admin/QuestionEditor";
import { AddQuestionForm } from "@/components/admin/AddQuestionForm";

export const dynamic = "force-dynamic";

export default async function AdminWorkbench({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ versionId?: string }>;
}) {
  const { slug } = await params;
  const { versionId } = await searchParams;
  const test = await db.test.findUnique({
    where: { slug },
    include: {
      versions: {
        orderBy: { versionCode: "desc" },
        include: {
          dimensions: { orderBy: { displayOrder: "asc" } },
          questions: { orderBy: { questionCode: "asc" } },
          _count: { select: { sessions: true } },
        },
      },
    },
  });
  if (!test) notFound();
  const version =
    test.versions.find((v) => v.id === versionId) ??
    test.versions.find((v) => v.status === "PUBLISHED") ??
    test.versions[0];
  if (!version) notFound();
  const editable = version.status === "DRAFT" || (version.status === "PUBLISHED" && version._count.sessions === 0);
  return (
    <main>
      <p>
        <Link href="/admin/tests">← 测评列表</Link>
      </p>
      <h1>{test.name} · 工作台</h1>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
        <VersionPicker
          slug={slug}
          currentId={version.id}
          versions={test.versions.map((v) => ({ id: v.id, versionCode: v.versionCode, status: v.status }))}
        />
        <VersionActions versionId={version.id} status={version.status} slug={slug} />
      </div>
      <p className="muted">
        {version.versionCode} · {version.status} · {version.questions.length} 题 · {version._count.sessions} 次作答
        {version.status === "PUBLISHED" && version._count.sessions > 0
          ? " · 该版本已发布且已有作答，不可原地修改——请先克隆为新草稿。"
          : " · 可原地编辑（草稿，或未产生作答的已发布版本）。"}
      </p>
      {version.changelog && <p className="muted" style={{ fontSize: 13 }}>{version.changelog}</p>}
      <h2>题目（{version.questions.length}）</h2>
      {version.questions.map((q) => (
        <QuestionEditor
          key={q.id}
          editable={editable}
          q={{
            id: q.id,
            questionCode: q.questionCode,
            stem: q.stem,
            enStem: (q.payloadJson as Record<string, unknown>)?.enStem as string | null ?? null,
            responseType: q.responseType,
            difficulty: q.difficulty,
            subDimension: q.subDimension,
            reverseScored: q.reverseScored,
            explanation: q.explanation,
            source: q.source,
            designBasis: q.designBasis,
            reviewStatus: q.reviewStatus,
          }}
        />
      ))}
      {version.status === "DRAFT" && (
        <AddQuestionForm versionId={version.id} dimensionKeys={version.dimensions.map((d) => d.key)} />
      )}
    </main>
  );
}
