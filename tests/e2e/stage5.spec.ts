// MindScope V2.0 — Stage 5 E2E gate (real browser, production server).
// Covers:
//   1. Admin RBAC: non-admin API calls get 403; /admin shows 403.
//   2. Immutable version flow: PATCH on a PUBLISHED version with sessions
//      is rejected 409; clone -> edit draft -> publish (linter QC) works;
//      the old version is archived and the audit log records both steps.
//      ISOLATION: this test clones + publishes, which churns version
//      history (it turned the real bigfive into v2.0.2-v2.0.9 before the
//      fix). It ONLY runs when MINDSCOPE_E2E_ISOLATED_DB=1, i.e. via
//      `npm run test:e2e:stage5`, which uses a disposable mindscope_e2e
//      database on port 3100 (playwright.isolated.config.ts). A plain
//      `npx playwright test` skips it and never touches real versions.
//   3. CSRF: a state-changing admin call with a foreign Origin is 403.
//   4. Dashboard stats lock: N < 30 returns INSUFFICIENT_SAMPLE only.
//   5. Viewports 360/390/768/1440: no horizontal overflow on the five
//      core pages; prefers-reduced-motion: reduce is honoured.
//   6. Quiz page (/quiz/[sessionId]) at 360/390: no horizontal overflow
//      on a question with an SVG graphic task and on a 5-point Likert
//      question; the two draft sessions are deleted afterwards.
//   7. <14 users can never write a ResearchContribution row, even after
//      attempting to grant research consent and completing an assessment.
// Console/page errors fail the tests. Temporary test accounts are
// isolated (stage5-*@example.test) and the seed question bank is never
// edited in place.
import { execSync } from "node:child_process";
import { test, expect, type Page } from "@playwright/test";

function installErrorTrap(page: Page, errors: string[]) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
}

function runScript(cmd: string): string {
  // The isolated run (npm run test:e2e:stage5) exports E2E_DATABASE_URL
  // pointing at the disposable test database; helpers must use it instead
  // of the real DATABASE_URL from .env. Plain runs have no override.
  return execSync(
    `bash -c 'set -a; source .env; set +a; if [ -n "$E2E_DATABASE_URL" ]; then DATABASE_URL="$E2E_DATABASE_URL"; export DATABASE_URL; fi; ${cmd}'`,
    {
      cwd: process.cwd(),
      encoding: "utf-8",
    },
  );
}

function contributionCount(): number {
  const out = runScript("npx tsx scripts/count-contributions.ts");
  return JSON.parse(out).total as number;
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

async function register(page: Page, email: string, ageBand: string) {
  await page.goto("/account/register");
  await page.getByLabel(/邮箱/).fill(email);
  await page.getByLabel(/密码/).fill("stage5-password");
  await page.getByLabel(/年龄段/).selectOption(ageBand);
  if (ageBand === "UNDER_14") {
    await page.getByLabel(/监护人已知情/).check();
  }
  await page.getByRole("button", { name: /注册并登录/ }).click();
  // NOTE: toHaveURL(/\/account/) would also match /account/register, so
  // wait for the real account heading instead — otherwise the session
  // cookie may not exist yet when the next request runs.
  await expect(page.getByRole("heading", { name: "个人中心" })).toBeVisible({ timeout: 20_000 });
}

// NOTE: do not share a result id between tests via test-results/ —
// Playwright wipes that directory at the start of every run. Each test
// that needs a result completes its own short assessment instead.

test("stage 5: RBAC + immutable version flow + CSRF + stats lock", async ({ page }) => {
  // Clones + publishes a version: only safe against the disposable test
  // database (npm run test:e2e:stage5). Skipped on the real database so
  // repeated runs can never churn real version history again.
  test.skip(
    process.env.MINDSCOPE_E2E_ISOLATED_DB !== "1",
    "version-flow test needs the isolated test DB (npm run test:e2e:stage5)",
  );
  const errors: string[] = [];
  installErrorTrap(page, errors);

  // 0. One guest bigfive run creates a session on the published v2.0.1,
  //    so the immutability rule has something to protect.
  const bigfiveResultId = await completeLikertAssessment(page, "bigfive", 50);

  // 1. Non-admin: API 403 and /admin 403 page.
  const userEmail = `stage5-user-${Date.now()}@example.test`;
  await register(page, userEmail, "AGE_18_24");
  const forbidden = await page.request.get("/api/admin/tests");
  expect(forbidden.status()).toBe(403);
  await page.goto("/admin");
  await expect(page.getByText("403 · 需要管理员权限")).toBeVisible({ timeout: 15_000 });

  // 2. Promote a second account to ADMIN (server-side script only).
  const adminEmail = `stage5-admin-${Date.now()}@example.test`;
  await register(page, adminEmail, "AGE_18_24");
  runScript(`npx tsx scripts/promote-admin.ts ${adminEmail}`);
  const ok = await page.request.get("/api/admin/tests");
  expect(ok.status()).toBe(200);
  const testsJson = await ok.json();
  const bigfive = testsJson.tests.find((t: { slug: string }) => t.slug === "bigfive");
  const published = bigfive.versions.find((v: { status: string }) => v.status === "PUBLISHED");
  // Version-agnostic: the suite may re-run after a previous publish.
  const bump = (code: string) => {
    const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(code);
    return m ? `v${m[1]}.${m[2]}.${Number(m[3]) + 1}` : `${code}-clone-1`;
  };
  const expectedCloneCode = bump(published.versionCode as string);
  const versionRes = await page.request.get(`/api/admin/versions/${published.id}`);
  expect(versionRes.status()).toBe(200);
  const versionJson = await versionRes.json();
  const firstQuestion = versionJson.version.questions[0];
  expect(versionJson.version.questions).toHaveLength(50);
  // English originals backfilled in Stage 5 are visible in the workbench.
  expect(versionJson.version.questions[0].enStem).toBe("Am the life of the party");

  // 3. CSRF: foreign Origin on a state-changing admin call is rejected.
  const csrf = await page.request.post(`/api/admin/versions/${published.id}/clone`, {
    headers: { origin: "https://evil.example.com" },
  });
  expect(csrf.status()).toBe(403);

  // 4. In-place edit of the published-with-sessions version is rejected.
  const blocked = await page.request.patch(`/api/admin/questions/${firstQuestion.id}`, {
    data: { stem: "这是一次非法原地修改" },
  });
  expect(blocked.status()).toBe(409);
  const blockedJson = await blocked.json();
  expect(blockedJson.error).toMatch(/克隆/);

  // 5. Clone -> edit draft -> publish (linter QC) -> old version archived.
  const clone = await page.request.post(`/api/admin/versions/${published.id}/clone`);
  expect(clone.status()).toBe(201);
  const cloneJson = await clone.json();
  expect(cloneJson.versionCode).toBe(expectedCloneCode);
  const draftRes = await page.request.get(`/api/admin/versions/${cloneJson.versionId}`);
  const draftJson = await draftRes.json();
  expect(draftJson.version.status).toBe("DRAFT");
  expect(draftJson.version.questions).toHaveLength(50);
  const draftQuestion = draftJson.version.questions[0];
  const edit = await page.request.patch(`/api/admin/questions/${draftQuestion.id}`, {
    data: { explanation: "草稿内编辑：解析文字微调（Stage 5 验收）" },
  });
  expect(edit.status()).toBe(200);
  const publish = await page.request.post(`/api/admin/versions/${cloneJson.versionId}/publish`);
  expect(publish.status()).toBe(200);
  const after = await (await page.request.get("/api/admin/tests")).json();
  const bigfiveAfter = after.tests.find((t: { slug: string }) => t.slug === "bigfive");
  const oldVersion = bigfiveAfter.versions.find((v: { id: string }) => v.id === published.id);
  const newVersion = bigfiveAfter.versions.find((v: { id: string }) => v.id === cloneJson.versionId);
  expect(oldVersion.status).toBe("ARCHIVED");
  expect(newVersion.status).toBe("PUBLISHED");
  // The frozen guest result still resolves (it points at the archived version).
  const stillThere = await page.request.get(`/api/results/${bigfiveResultId}`);
  expect(stillThere.status()).toBe(200);

  // 6. Audit log records clone + publish; dashboard stats stay locked.
  const auditRes = await page.request.get("/api/admin/audit");
  const auditJson = await auditRes.json();
  const actions = auditJson.audit.map((a: { action: string }) => a.action);
  expect(actions).toContain("VERSION_CLONE");
  expect(actions).toContain("VERSION_PUBLISH");
  expect(actions).toContain("QUESTION_UPDATE");
  const statsRes = await page.request.get(`/api/admin/stats/${published.id}`);
  expect(statsRes.status()).toBe(200);
  const statsJson = await statsRes.json();
  expect(statsJson.status).toBe("INSUFFICIENT_SAMPLE");
  expect(statsJson.n).toBe(0);
  expect("performance" in statsJson).toBe(false);
  expect("likert" in statsJson).toBe(false);

  // 7. Admin UI renders.
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "管理后台 · 总览" })).toBeVisible();
  await expect(page.getByText("未测试 / 实测样本不足").first()).toBeVisible();
  await page.goto("/admin/tests");
  await expect(page.getByRole("heading", { name: "测评与题库" })).toBeVisible();
  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: "操作审计" })).toBeVisible();
  await expect(page.getByText("VERSION_PUBLISH").first()).toBeVisible();

  expect(errors).toEqual([]);
});

test("stage 5: viewports have no horizontal overflow; reduced motion honoured", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  // Self-sufficient: complete one short assessment for a real result page.
  const bigfiveResultId = await completeLikertAssessment(page, "values", 21);
  const urls = ["/", "/tests", "/tests/bigfive", "/evidence", `/results/${bigfiveResultId}`];
  const notFound: string[] = [];
  page.on("response", (res) => {
    if (res.status() === 404) notFound.push(`${res.request().method()} ${res.url()}`);
  });
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of urls) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${width}px ${url} scrollWidth-innerWidth`).toBeLessThanOrEqual(1);
    }
  }
  expect(notFound, "unexpected 404 responses").toEqual([]);
  expect(errors).toEqual([]);
});

test("stage 5: quiz page has no overflow at 360/390 (SVG + Likert)", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  const sessionIds: string[] = [];
  const checkNoOverflow = async (width: number, label: string) => {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${width}px ${label} scrollWidth-innerWidth`).toBeLessThanOrEqual(1);
  };
  try {
    // 1. Cognitive quiz: hunt for a question that renders an SVG task.
    await page.goto("/tests/cognitive");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("radio", { name: /标准 64 题/ }).click();
    await page.getByRole("button", { name: /开始/ }).first().click();
    await expect(page).toHaveURL(/\/quiz\//);
    sessionIds.push(page.url().split("/quiz/")[1].split(/[?#]/)[0]);
    await expect(page.locator(".nav-num").first()).toBeVisible({ timeout: 20_000 });
    const svgInQuestion = page.locator('section[aria-labelledby="quiz-stem"] svg');
    let foundSvg = false;
    const navCount = await page.locator(".nav-num").count();
    for (let i = 0; i < navCount && !foundSvg; i++) {
      await page.locator(".nav-num").nth(i).click();
      foundSvg = (await svgInQuestion.count()) > 0;
    }
    expect(foundSvg, "cognitive 64 form contains an SVG graphic question").toBe(true);
    await checkNoOverflow(360, "quiz SVG question");
    await checkNoOverflow(390, "quiz SVG question");

    // 2. Likert quiz: values Q1 is a 5-point Likert item.
    await page.goto("/tests/values");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: /开始/ }).first().click();
    await expect(page).toHaveURL(/\/quiz\//);
    sessionIds.push(page.url().split("/quiz/")[1].split(/[?#]/)[0]);
    await expect(page.getByRole("radiogroup")).toBeVisible({ timeout: 20_000 });
    await checkNoOverflow(360, "quiz Likert question");
    await checkNoOverflow(390, "quiz Likert question");
  } finally {
    // Delete the two abandoned draft sessions (never submitted, so no
    // result exists; delete-session.ts refuses anything already scored).
    for (const id of sessionIds) {
      try {
        runScript(`npx tsx scripts/delete-session.ts ${id}`);
      } catch {
        // Cleanup is best-effort; an abandoned draft is harmless.
      }
    }
  }
  expect(errors).toEqual([]);
});

test("stage 5: reduced motion", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors: string[] = [];
  installErrorTrap(page, errors);
  await page.goto("/");
  const matches = await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  expect(matches).toBe(true);
  const duration = await page.evaluate(() => getComputedStyle(document.body).transitionDuration);
  // Browsers normalise "0.01ms" to "1e-05s"; assert the value, not the unit.
  expect(parseFloat(duration)).toBeLessThanOrEqual(0.001);
  expect(errors).toEqual([]);
  await context.close();
});

test("stage 5: under-14 can never write a ResearchContribution", async ({ page }) => {
  const errors: string[] = [];
  installErrorTrap(page, errors);
  const before = contributionCount();
  const email = `stage5-u14-${Date.now()}@example.test`;
  await register(page, email, "UNDER_14");
  // Even an explicit attempt to grant research consent is refused server-side.
  const consent = await page.request.post("/api/account/consents", {
    data: { type: "DEIDENTIFIED_RESEARCH", granted: true },
  });
  expect(consent.status()).toBe(403);
  // Complete a short assessment as the under-14 user.
  await completeLikertAssessment(page, "values", 21);
  const after = contributionCount();
  expect(after).toBe(before);
  expect(errors).toEqual([]);
});
