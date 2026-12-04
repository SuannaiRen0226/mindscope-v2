// MindScope V2.0 — Stage 3 E2E gate: an anonymous user completes all 13
// assessments in a real browser (cognitive with the 64-item form, learning
// included), with zero console errors and zero page errors. Every
// assessment is driven through the real UI: detail page -> start -> answer
// every question (memory presenters included) -> submit -> result page.
//
// Console/page errors fail the test. A failure here is recorded and fixed,
// never skipped.
import { test, expect, type Page } from "@playwright/test";

const ASSESSMENTS: { slug: string; formCode?: string; total: number }[] = [
  { slug: "bigfive", total: 50 },
  { slug: "mbti", total: 48 },
  { slug: "eq", total: 42 },
  { slug: "self", total: 48 },
  { slug: "hexaco", total: 24 },
  { slug: "riasec", total: 30 },
  { slug: "values", total: 21 },
  { slug: "critical", total: 24 },
  { slug: "learning", total: 24 },
  { slug: "phq9", total: 9 },
  { slug: "gad7", total: 7 },
  { slug: "pss", total: 10 },
  { slug: "cognitive", formCode: "COG-FORM-64", total: 64 },
];

function installErrorTrap(page: Page, errors: string[]) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
}

async function startAssessment(page: Page, slug: string, formCode?: string) {
  await page.goto(`/tests/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  if (formCode) {
    // Cognitive: pick the 64-item standard form (radio).
    await page.getByRole("radio", { name: /标准 64 题/ }).click();
  }
  await page.getByRole("button", { name: /开始/ }).first().click();
  await expect(page).toHaveURL(/\/quiz\//);
  await expect(page.getByText("正在加载测评…")).toHaveCount(0);
  await expect(page.getByRole("radiogroup")).toBeVisible({ timeout: 20_000 });
}

async function answerCurrentQuestion(page: Page) {
  // Memory presenter: practice mode can be skipped early; standard mode
  // is a fixed 6 s and the options appear on their own. Wait for either
  // the options or the skip button to appear first.
  const group = page.getByRole("radiogroup");
  const skipBtn = page.getByRole("button", { name: "我记住了，开始答题" });
  await expect(group.or(skipBtn)).toBeVisible({ timeout: 20_000 });
  if (await skipBtn.isVisible().catch(() => false)) {
    await skipBtn.click();
  }
  await group.waitFor({ timeout: 20_000 });
  const radios = group.getByRole("radio");
  const count = await radios.count();
  expect(count).toBeGreaterThan(0);
  // Likert items: pick "比较符合" (4). Choice items: pick the first
  // displayed option (display order is shuffled per session; scoring
  // resolves by stable key, so any choice is a valid answer).
  const likert = group.getByRole("radio", { name: /比较符合/ });
  if ((await likert.count()) > 0) {
    await likert.first().click();
  } else {
    await radios.first().click();
  }
}

async function completeAssessment(page: Page, slug: string, formCode: string | undefined, total: number) {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  await startAssessment(page, slug, formCode);
  for (let i = 0; i < total; i++) {
    await answerCurrentQuestion(page);
    // Progress text confirms the answer was registered.
    await expect(page.getByText(`已答 ${i + 1} / ${total}`)).toBeVisible({ timeout: 15_000 });
    if (i < total - 1) {
      await page.getByRole("button", { name: "下一题 →" }).click();
    }
  }
  await page.getByRole("button", { name: "检查并交卷" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText(`已答 ${total} / ${total} 题`)).toBeVisible();
  await page.getByRole("button", { name: "确认交卷" }).click();
  await expect(page).toHaveURL(/\/results\//, { timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Result page renders at least the review list. (getByText would match
  // the heading AND body copy mentioning 逐题解析; use the heading role.)
  await expect(page.getByRole("heading", { name: /逐题解析/ })).toBeVisible();
  expect(errors, `console/page errors during ${slug}`).toEqual([]);
}

for (const a of ASSESSMENTS) {
  test(`anonymous completes ${a.slug} (${a.total} items, zero console errors)`, async ({ page }) => {
    await completeAssessment(page, a.slug, a.formCode, a.total);
  });
}

test("breakpoint resume keeps answers after reload", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  await startAssessment(page, "values");
  await answerCurrentQuestion(page);
  // Answering does not auto-advance: move to Q2 before answering it,
  // otherwise the second answer overwrites Q1 and the count stays 1.
  await page.getByRole("button", { name: "下一题 →" }).click();
  await answerCurrentQuestion(page);
  await expect(page.getByText("已答 2 / 21")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radiogroup")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("已答 2 / 21")).toBeVisible();
  expect(errors).toEqual([]);
});

test("test centre filters, theme toggle, evidence page", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  await page.goto("/tests");
  await expect(page.getByText("共 13 套")).toBeVisible();
  await page.getByLabel("搜索测评").fill("大五");
  await expect(page.getByText("共 1 套")).toBeVisible();
  await page.getByLabel("搜索测评").fill("");
  await expect(page.getByText("共 13 套")).toBeVisible();
  // Theme: light -> dark -> system cycles without errors.
  const toggle = page.getByRole("button", { name: /切换主题/ });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", /^(light|dark)$/);
  await page.goto("/evidence");
  await expect(page.getByRole("heading", { level: 1, name: "科学依据" })).toBeVisible();
  // N < 30 everywhere: either "未测试" (N=0) or "实测样本不足" (0 < N < 30);
  // no statistical values are rendered in either case.
  await expect(page.getByText(/未测试|实测样本不足/).first()).toBeVisible();
  expect(errors).toEqual([]);
});
