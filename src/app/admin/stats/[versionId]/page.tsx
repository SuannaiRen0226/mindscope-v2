// MindScope V2.0 — admin item-analysis dashboard page (Stage 5).
// N < 30: locked, only the current N is shown. N >= 30: real p / D /
// Alpha / r_it from the Stage 2 engine over de-identified contributions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { versionDashboard } from "@/lib/admin-stats";

export const dynamic = "force-dynamic";

export default async function AdminStatsPage({ params }: { params: Promise<{ versionId: string }> }) {
  const { versionId } = await params;
  const data = await versionDashboard(versionId);
  if (!data) notFound();
  return (
    <main>
      <p>
        <Link href="/admin">← 总览</Link>
      </p>
      <h1>题目分析 · {data.testSlug} {data.versionCode}</h1>
      <p className="muted">{data.scopeNote}</p>
      {data.status === "INSUFFICIENT_SAMPLE" ? (
        <div className="card" style={{ padding: 16 }}>
          <p style={{ fontSize: 18, fontWeight: 700 }}>未测试 / 实测样本不足（当前 N={data.n}，需 N &gt;= {data.minN}）</p>
          <p className="muted">{data.note}。在样本达到 {data.minN} 之前，不计算、不展示任何题目统计值。</p>
        </div>
      ) : (
        <div>
          <p>样本 N={data.n}（当前平台样本的初步探索统计，非全国常模）。</p>
          {data.performance && (
            <section>
              <h2>表现型题目（难度 p / 区分度 D）</h2>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                    <th style={{ padding: "6px" }}>题号</th>
                    <th style={{ padding: "6px" }}>维度</th>
                    <th style={{ padding: "6px" }}>N</th>
                    <th style={{ padding: "6px" }}>难度 p</th>
                    <th style={{ padding: "6px" }}>区分度 D</th>
                    <th style={{ padding: "6px" }}>缺失率</th>
                  </tr>
                </thead>
                <tbody>
                  {data.performance.items.map((it) => (
                    <tr key={it.code} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "6px" }}>{it.code}</td>
                      <td style={{ padding: "6px" }}>{it.dimension}</td>
                      <td style={{ padding: "6px" }}>{it.n}</td>
                      <td style={{ padding: "6px" }}>{it.p ?? "—"}</td>
                      <td style={{ padding: "6px" }}>{it.d ?? "—"}</td>
                      <td style={{ padding: "6px" }}>{it.missingRate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {data.likert && (
            <section>
              <h2>李克特量表（Cronbach&apos;s Alpha / 校正题总相关 r_it）</h2>
              {data.likert.dimensions.map((dim) => (
                <div key={dim.key} className="card" style={{ padding: 14, marginBottom: 12 }}>
                  <h3 style={{ margin: "0 0 6px" }}>
                    {dim.name}（{dim.key}）· Alpha = {dim.alpha ?? "—"} · N={dim.n}
                  </h3>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                    <thead>
                      <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                        <th style={{ padding: "6px" }}>题号</th>
                        <th style={{ padding: "6px" }}>均值</th>
                        <th style={{ padding: "6px" }}>标准差</th>
                        <th style={{ padding: "6px" }}>r_it</th>
                        <th style={{ padding: "6px" }}>异常</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dim.items.map((it) => (
                        <tr key={it.code} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: "6px" }}>{it.code}</td>
                          <td style={{ padding: "6px" }}>{it.mean ?? "—"}</td>
                          <td style={{ padding: "6px" }}>{it.sd ?? "—"}</td>
                          <td style={{ padding: "6px" }}>{it.rIt ?? "—"}</td>
                          <td style={{ padding: "6px" }}>{it.anomalyWarning ? "反向题异常（r_it < 0）" : ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </section>
          )}
          {!data.performance && !data.likert && (
            <p className="muted">该测评类型暂无适用的单维度题目分析（混合题型按版本分部分统计，见阶段三说明）。</p>
          )}
        </div>
      )}
    </main>
  );
}
