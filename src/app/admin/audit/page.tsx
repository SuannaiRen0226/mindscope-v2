// MindScope V2.0 — admin audit log (Stage 5). Read-only table.
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAudit() {
  const rows = await db.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { actor: { select: { email: true } } },
  });
  return (
    <main>
      <h1>操作审计</h1>
      <p className="muted">后台所有增删改、版本克隆与发布均写入此日志（最近 100 条）。日志不记录作答内容与报告正文。</p>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
            <th style={{ padding: "8px 6px" }}>时间</th>
            <th style={{ padding: "8px 6px" }}>操作</th>
            <th style={{ padding: "8px 6px" }}>对象</th>
            <th style={{ padding: "8px 6px" }}>摘要</th>
            <th style={{ padding: "8px 6px" }}>操作人</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} style={{ borderBottom: "1px solid var(--line)" }}>
              <td style={{ padding: "8px 6px" }}>{r.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
              <td style={{ padding: "8px 6px" }}>{r.action}</td>
              <td style={{ padding: "8px 6px" }}>{r.entityType}</td>
              <td style={{ padding: "8px 6px" }}>{r.summary}</td>
              <td style={{ padding: "8px 6px" }}>{r.actor?.email ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="muted">暂无审计记录。</p>}
    </main>
  );
}
