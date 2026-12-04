// MindScope V2.0 — GET /api/results/[id]/pdf (Stage 4).
// Server-side headless Chromium (Playwright) renders the dedicated
// print view /reports/[id]/print and prints it to A4 PDF. The print
// view uses the locally served Noto Sans CJK SC font, so Chinese text
// and bars render identically to the browser print view and do not
// get cut across pages (sections use break-inside: avoid).
// The request's own cookies are forwarded so the print view sees the
// same guest/user owner; nothing is logged (no answers, no report text).
import { NextResponse } from "next/server";
import { chromium } from "playwright";
import { loadResultView } from "@/lib/result-view";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { view, status, error } = await loadResultView(id);
  if (!view) {
    return NextResponse.json({ error: error ?? "未找到该测评结果。" }, { status });
  }
  const origin = new URL(req.url).origin;
  const printUrl = `${origin}/reports/${id}/print`;
  const cookieHeader = req.headers.get("cookie") ?? "";

  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;
  try {
    browser = await chromium.launch({
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
    });
    const context = await browser.newContext({
      extraHTTPHeaders: cookieHeader ? { cookie: cookieHeader } : {},
    });
    const page = await context.newPage();
    await page.goto(printUrl, { waitUntil: "networkidle", timeout: 30_000 });
    await page.waitForSelector("[data-print-ready]", { timeout: 15_000 });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "14mm", bottom: "14mm", left: "12mm", right: "12mm" },
    });
    await context.close();
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="mindscope-report-${view.result.testSlug}-${id.slice(0, 8)}.pdf"`,
        "Content-Length": String(pdf.length),
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: `PDF 生成失败：${e instanceof Error ? e.message : String(e)}` },
      { status: 500 },
    );
  } finally {
    await browser?.close().catch(() => undefined);
  }
}
