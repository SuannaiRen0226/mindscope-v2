// MindScope V2.0 — admin test/version list (Stage 5).
import Link from "next/link";
import { db } from "@/lib/db";
import { VersionActions } from "@/components/admin/AdminActions";

export const dynamic = "force-dynamic";

export default async function AdminTests() {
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
          _count: { select: { questions: true, sessions: true } },
        },
      },
    },
  });
  return (
    <main>
      <h1>测评与题库</h1>
      <p className="muted">
        已发布且已有作答的版本不可原地修改：先克隆为新草稿，在草稿里改题，再跑 linter 质检、发布并归档旧版。历史报告永远按当时版本解释。
      </p>
      {tests.map((t) => (
        <section key={t.id} className="card" style={{ padding: 16, marginBottom: 16 }}>
          <h2 style={{ margin: "0 0 4px" }}>
            {t.name} <span className="muted" style={{ fontSize: 13 }}>（{t.slug} · {t.category}）</span>
          </h2>
          {t.versions.map((v) => (
            <div key={v.id} style={{ borderTop: "1px solid var(--line)", padding: "10px 0" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <strong>{v.versionCode}</strong>
                <span>{v.status}</span>
                <span className="muted">{v._count.questions} 题 · {v._count.sessions} 次作答</span>
                {v.publishedAt && <span className="muted">发布于 {v.publishedAt.toISOString().slice(0, 10)}</span>}
                <VersionActions versionId={v.id} status={v.status} slug={t.slug} />
              </div>
              {v.changelog && <p className="muted" style={{ fontSize: 13, margin: "6px 0 0" }}>{v.changelog}</p>}
              <p style={{ fontSize: 13, margin: "6px 0 0" }}>
                <Link href={`/admin/stats/${v.id}`}>题目分析看板</Link>
              </p>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
