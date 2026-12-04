// MindScope V2.0 — GET /api/results/[id]/html (Stage 4).
// Standalone HTML export: the server renders the same print view
// (/reports/[id]/print) internally and serves its HTML as a download,
// so the file is byte-identical to the print view (same frozen score,
// same AI/fallback interpretation when present). Next.js forbids
// react-dom/server in route handlers, hence the internal fetch.
import { NextResponse } from "next/server";
import { loadResultView } from "@/lib/result-view";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { view, status, error } = await loadResultView(id);
  if (!view) {
    return NextResponse.json({ error: error ?? "未找到该测评结果。" }, { status });
  }
  const origin = new URL(req.url).origin;
  const cookieHeader = req.headers.get("cookie") ?? "";
  const res = await fetch(`${origin}/reports/${id}/print`, {
    headers: cookieHeader ? { cookie: cookieHeader } : {},
    cache: "no-store",
  });
  if (!res.ok) {
    return NextResponse.json({ error: `HTML 导出失败（打印页返回 ${res.status}）。` }, { status: 500 });
  }
  const html = await res.text();
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="mindscope-report-${view.result.testSlug}-${id.slice(0, 8)}.html"`,
    },
  });
}
