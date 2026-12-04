// MindScope V2.0 — Stage 4 E2E gate (real browser, production server).
// Covers, with no AI key configured (the honest environment state):
//   1. AI report degrades to the labelled local rule report (FALLBACK).
//   2. PDF export returns a real %PDF byte stream with embedded fonts.
//   3. HTML export + print view render the same frozen result.
//   4. Register -> guest results are claimed -> history shows them ->
//      two runs of the same test compare raw scores -> account hard
//      delete removes ONLY this isolated test account and its own
//      results (per user instruction 2026-12-04, the "DB records zero"
//      gate is cancelled: no whole-database zero check is performed and
//      no seed data is ever deleted for verification).
// AI 500 degradation is covered by unit tests (mocked provider 500).
// Console/page errors fail the test.
import { writeFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

function installErrorTrap(page: Page, errors: string[]) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
}

async function completeLikertAssessment(page: Page, slug: string, total: number) {
  await page.goto(`/tests/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: /开始/ }).first().click();
  await expect(page).toHaveURL(/\/quiz\//);
  for (let i = 0; i < total; i++) {
    const group = page.getByRole("radiogroup");
    await expect(group).toBeVisible({ timeout: 20_000 });
    await group.getByRole("radio", { name: /比较符合/ }).first().click();
    await expect(page.getByText(`已答 ${i + 1} / ${total}`)).toBeVisible({ timeout: 15_000 });
    if (i < total - 1) {
      await page.getByRole("button", { name: "下一题 →" }).click();
    }
  }
  await page.getByRole("button", { name: "检查并交卷" }).click();
  await page.getByRole("button", { name: "确认交卷" }).click();
  await expect(page).toHaveURL(/\/results\//, { timeout: 30_000 });
  return page.url().split("/results/")[1];
}

test("stage 4: fallback AI, PDF/HTML export, account lifecycle", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  const email = `stage4-${Date.now()}@example.test`;

  // 1. Complete Big Five as a guest; the AI section must show the
  //    labelled rule report (no AI key is configured in this env).
  const bigfiveId = await completeLikertAssessment(page, "bigfive", 50);
  await expect(page.getByText("规则解读（AI 服务不可用时由本地规则生成）")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/降级原因/)).toBeVisible();
  await expect(page.getByText(/深度解读/)).toBeVisible();

  // 2. Export dialog offers real downloads (no placeholder).
  await page.getByRole("button", { name: /导出/ }).first().click();
  await expect(page.getByText(/下载 PDF 报告/)).toBeVisible();
  await expect(page.getByText(/下载 HTML 报告/)).toBeVisible();

  // 3. PDF: real %PDF stream, content-type, embedded-font size.
  const pdf = await page.request.get(`/api/results/${bigfiveId}/pdf`);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  const pdfBody = await pdf.body();
  expect(pdfBody.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdfBody.length).toBeGreaterThan(10_000); // local CJK fonts embedded
  expect(pdfBody.toString("latin1")).toContain("/Font");

  // 4. HTML export + print view render the same frozen result.
  const html = await page.request.get(`/api/results/${bigfiveId}/html`);
  expect(html.status()).toBe(200);
  const htmlText = await html.text();
  expect(htmlText).toContain("测评报告");
  expect(htmlText).toContain("data-print-ready");
  const print = await page.request.get(`/reports/${bigfiveId}/print`);
  expect(print.status()).toBe(200);
  const printText = await print.text();
  expect(printText).toContain("data-print-ready");

  // 5. Register (age 14–17 to also exercise the youth path) and claim
  //    the guest result into the account history.
  await page.goto("/account/register");
  await page.getByLabel(/邮箱/).fill(email);
  await page.getByLabel(/密码/).fill("stage4-password");
  await page.getByLabel(/年龄段/).selectOption("AGE_14_17");
  await page.getByRole("button", { name: /注册并登录/ }).click();
  await expect(page).toHaveURL(/\/account/, { timeout: 20_000 });
  await expect(page.getByRole("link", { name: "大五人格测评" })).toBeVisible({ timeout: 20_000 });
  const meRes = await page.request.get("/api/account/me");
  const meJson = await meRes.json();
  expect(meJson.loggedIn).toBe(true);
  const userId = meJson.userId as string;

  // 6. Two runs of the same test -> longitudinal raw-score comparison.
  const valuesId1 = await completeLikertAssessment(page, "values", 21);
  const valuesId2 = await completeLikertAssessment(page, "values", 21);
  await page.goto("/account");
  await page.getByLabel(/选择测评/).selectOption("values");
  await expect(page.getByText(/未作显著性检验/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/仅并排展示两次的原始分/)).toBeVisible();

  // 7. Hard delete the account: history + results disappear, the
  //    session is signed out. The identifiers are recorded for the
  //    read-only DB verification script (scripts/verify-isolated-delete.ts),
  //    which asserts ONLY this account's rows are zero.
  await writeFile(
    "test-results/stage4-isolated-delete.json",
    JSON.stringify({ email, userId, resultIds: [bigfiveId, valuesId1, valuesId2] }, null, 2),
  );
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: /彻底注销账号/ }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 20_000 });
  const me = await page.request.get("/api/account/me");
  expect((await me.json()).loggedIn).toBe(false);
  const gone = await page.request.get(`/api/results/${bigfiveId}`);
  expect(gone.status()).toBe(404);

  expect(errors).toEqual([]);
});
