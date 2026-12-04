// MindScope V2.0 — admin evidence library (Stage 5).
// Pick a version, edit its 7-part evidence statement and references.
// Reliability / validity / norms must stay "暂无经过验证的数据" until
// real platform data exists — the UI labels remind editors of this.
import { db } from "@/lib/db";
import { EvidenceEditor } from "@/components/admin/EvidenceEditor";

export const dynamic = "force-dynamic";

export default async function AdminEvidence({
  searchParams,
}: {
  searchParams: Promise<{ versionId?: string }>;
}) {
  const { versionId } = await searchParams;
  const versions = await db.testVersion.findMany({
    orderBy: [{ test: { slug: "asc" } }, { versionCode: "desc" }],
    select: { id: true, versionCode: true, status: true, test: { select: { slug: true, name: true } } },
  });
  const current = versions.find((v) => v.id === versionId) ?? versions.find((v) => v.status === "PUBLISHED") ?? versions[0];
  return (
    <main>
      <h1>证据库</h1>
      <p className="muted">管理每套测评的证据说明、构念蓝图与文献。信度、效度、常模在无真实样本验证前一律写「暂无经过验证的数据」，不得编造数字。</p>
      <form method="get" action="/admin/evidence" style={{ marginBottom: 16 }}>
        <label>
          版本
          <select name="versionId" defaultValue={current?.id} style={{ marginLeft: 6 }}>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.test.name} {v.versionCode}（{v.status}）
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit" style={{ marginLeft: 8 }}>切换</button>
      </form>
      {current ? (
        <EvidenceEditor key={current.id} versionId={current.id} />
      ) : (
        <p className="muted">暂无版本。</p>
      )}
    </main>
  );
}
