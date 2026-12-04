# CHANGELOG — Stage 5（管理后台与全端最终验收）

## 阶段四收尾（3 项）

- **IPIP-50 英文原文回填**：从 V1.2 基准代码 `_B5` 块注释提取 50 条英文原文，
  写入 `src/data/bigfive.ts` 新增 `enStem` 字段；脚本核对 50/50 对应无误，
  反向计分键与 V1.2 一致。中文译写与评分键未变；大五版本升为 v2.0.1
  （新版本流程，旧版归档）。字段经 `prisma/seed.ts`（`payloadFor`）与
  `src/lib/bank.ts`（`loadBank` / 新增 `loadBankByVersionId`）落库与读取。
  `bigfive.ts` 文件头已注明：重跑 `tools/migrate-v12.py` 会丢掉 `enStem`，
  重跑前须先把映射并回脚本。
- **`db:seed` 离线可用**：`package.json` 的 `db:seed` 改为 `tsx prisma/seed.ts`；
  `.env.example` 默认写入 `CHECKPOINT_DISABLE=1`，并补全为完整模板
  （数据库、Auth Secret、AI 三变量及说明）。
- **`/tests` 动态化**：`src/app/tests/page.tsx` 加 `export const dynamic =
  "force-dynamic"`；构建输出确认 `/tests` 为动态页（ƒ）。

## 管理后台

- 新增 `src/lib/admin.ts`（服务端守卫、CSRF、审计、克隆、发布）与
  `src/lib/admin-pure.ts`（`nextVersionCode`、`checkCsrf` 纯函数，可单测）；
  新增 `src/lib/consent.ts`（研究贡献守卫纯函数，自 `src/lib/account.ts` 抽出，
  行为未变）。
- 新增 `/api/admin/*` 共 13 条路由：overview、tests、versions/[id]、
  versions/[id]/clone、versions/[id]/publish、versions/[id]/questions、
  questions/[id]（PATCH/DELETE）、evidence、evidence/[id]、references、
  references/[id]、stats/[versionId]、audit。全部先过 `requireAdminApi()`；
  写接口另过 `checkCsrf`（Origin 存在且不一致时 403）。
- 新增 `/admin` 页面：总览、测评与题库、版本工作台、证据库、题目分析看板、
  操作审计；布局层服务端守卫，未登录重定向登录页，非管理员显示 403。
- 新增 `scripts/promote-admin.ts <email>` 提权脚本（仅服务器端 CLI，
  无默认管理员、无弱密码、前台注册一律普通用户）。
- 新增 `scripts/count-contributions.ts` 只读脚本（E2E 的 &lt;14 检查用，不写库）。

## 不可变版本流

- `inPlaceEditBlockReason`：PUBLISHED 且有作答、或 ARCHIVED 的版本一律 409，
  必须走「克隆为新草稿 → 草稿内编辑 → linter 质检 → 发布并归档旧版」。
- `cloneVersion`：整版复制维度、题目、证据、文献（不复制作答/结果），
  新版本号为补丁位 +1 的 DRAFT。
- `publishVersion`：先跑 `lintBanks`，有错误拒绝发布；通过后事务内归档旧已发布版、
  发布新版，写审计日志。
- **种子守卫补强（门禁中发现的真实缺陷）**：旧守卫只拦「已发布且有作答」，
  阶段五门禁重跑 seed 时把已归档的 bigfive v2.0.1 重新发布为 PUBLISHED，
  随后删题因 `AnswerRecord` 外键失败（seed 中断）。已修为：有作答（任何状态）
  或已归档的版本一律跳过不碰；删除前再查一次作答记录。并把 v2.0.1 状态
  手工恢复为 ARCHIVED（50 道题完整无损，未删改任何题目）。
  此后 seed 两次重跑幂等通过。

## 证据库与项目分析看板

- 新增 `src/lib/admin-stats.ts`：只读脱敏 `ResearchContribution` 行，
  N &lt; 30 锁定（仅报当前 N），N ≥ 30 调阶段二引擎输出 p / D / Alpha / r_it。
- `contributionsFromRows`：把库内答案矩阵（`{code: {value, responseTimeMs}}`）
  转为统计引擎的 Contribution 形状（纯函数，单测覆盖）。
- 证据说明与文献可在后台按版本增改删，均写审计日志。

## 测试

- 新增 `tests/unit/admin.test.ts`（14 项）：版本号递增、CSRF 判定、
  研究贡献守卫（含 UNDER_14/NOT_PROVIDED/无同意三路拦截）、
  答案矩阵转换、N=30 合成数据下 Likert 的 Alpha/r_it 与表现题的 p/D、
  N=29 两路锁定、克隆题库 lint 0 错误。
- 新增 `tests/e2e/stage5.spec.ts`（4 项）：RBAC + 不可变版本流 + CSRF +
  统计锁定；四视口无横向溢出且无 404；减动效生效；&lt;14 岁无法写入
  ResearchContribution。测试中修掉的测试侧问题：注册辅助函数用
  `toHaveURL(/\/account/)` 会误匹配 `/account/register`（登录未完成就继续跑，
  导致 401），改为等「个人中心」标题出现；跨测试不用 `test-results/` 传
  结果 ID（Playwright 每次运行会清空该目录），视口测试改为自做一套短测评。
- 全量门禁：Vitest 110/110；Playwright 17/17（full-flow 12 + stage4 1 + stage5 4）。

## 文档

- 新增 `docs/deployment.md`（本地两种数据库方式、线上部署、管理员安全、备份恢复）。
- 新增 `docs/psychometric-unverified-checklist.md`（最终实测验证清单）。
- `.env.example` 重写为完整模板；`README_STAGE5.md` 为阶段五总说明。

## 已知缺口（未伪装）

- 无真实 AI Key、无真实作答样本（各版本研究样本 N=0）；未测量任何信度/效度。
- 批判性思维无逐题文献来源；EQ/学习自陈题无反向题；OAuth 未实现。
- ~~E2E 每次运行会在 bigfive 上产生一个克隆→发布的新版本~~（部署前收尾已修复，
  见下）：版本流用例只在隔离测试库运行，不再碰真实 bigfive 版本历史。

## 部署前收尾（Stage 5 之后，不改核心架构）

- **bigfive 已发布版本清理**：核查发现已发布 v2.0.9 的 BIG5-001 解析残留 E2E
  草稿编辑痕迹（“草稿内编辑：解析文字微调（Stage 5 验收）”），其余 49 题的
  题干、评分键、反向键、enStem 与 v2.0.1 原始版本逐项比对全部一致。按不可变
  版本流合法处理（未原地改已发布版本）：`scripts/cleanup-bigfive-v209.ts`
  克隆 v2.0.9 → 在草稿内把 BIG5-001 解析恢复为种子原文 → 发布并通过 linter
  质检 → v2.0.9 归档，新发布 v2.0.10（50 题）干净无残留。已归档的 v2.0.2–
  v2.0.9 仍保留该痕迹——它们是不可变的历史记录，改写历史会违反不可变原则，
  故如实保留。审计日志含本次克隆、发布与题目更新。
- **版本流用例隔离**：`tests/e2e/stage5.spec.ts` 的不可变版本流用例改为只在
  独立测试数据库运行。新增 `playwright.isolated.config.ts`（端口 3100，
  `reuseExistingServer: false`）、`scripts/run-stage5-e2e.sh`（新建
  `mindscope_e2e` 库 → `prisma migrate deploy` → seed → 跑隔离用例 → 通过后
  删库）与 `npm run test:e2e:stage5`。默认 `npx playwright test` 会跳过该用例
  （1 skipped），不再污染真实版本历史。`runScript` 支持 `E2E_DATABASE_URL`
  覆盖，隔离脚本另导出 `NEXTAUTH_URL=http://localhost:3100`——Auth.js 登录后
  按该变量跳转，首次隔离运行因沿用 .env 的 `:3000` 导致注册后跳错端口而
  2 项失败，修复后 5/5 通过（失败过程如实记在 `stage5-final-gates.log`）。
- **答题页视口用例**：`stage5.spec.ts` 新增用例，认知 64 题卷中定位到含 SVG
  图形题的一题、价值观五点量表题，在 360px 与 390px 各测一次，断言
  `scrollWidth <= clientWidth`；两段草稿会话事后由 `scripts/delete-session.ts`
  删除（只删未交卷草稿，已评分记录拒绝删除）。实测无需改布局，360/390 均
  无溢出。注：门禁后库里仍有 1 条未交卷 values 草稿，是阶段三既有断点续答
  用例故意留下的（答 2 题后刷新验证），非本次新增用例残留。
- **AI JSON 解析围栏兼容**：核查 `src/lib/ai/client.ts` 的 `extractJsonObject`
  已支持 ` ```json ` 围栏、无线语言标签围栏与前后散文；围栏语言标签匹配改
  为大小写不敏感（` ```JSON ` 也能解析）。`tests/unit/ai.test.ts` 新增 7 项
  单测：原始 JSON、json 围栏、无标签围栏、带散文围栏、大写 JSON 围栏、无
  JSON 时抛错，以及 mock 上游返回围栏 JSON 时 `generateAiReport` 返回
  READY。Vitest 由 110 升至 117。
- **最终门禁复核**（`stage5-final-gates.log`）：tsc 0 错误、eslint 0 错误、
  `lint:bank` 0 错误 0 警告、Vitest 117/117、build 通过（路由表确认 `/tests`
  为 ƒ 动态页，`/` 与 `/evidence` 同为 ƒ）、默认 Playwright 17 passed +
  1 skipped（版本流用例）、隔离 Playwright 5 passed。真实库 bigfive 仍为
  v2.0.10 已发布，隔离库已删。

## PDF 导出移除（2026-12-05，用户明确要求不要 PDF）

已移除服务端 PDF 导出；如需保存报告请用浏览器打印功能（打印视图 `/reports/[id]/print` 保留，按钮为“打印”，浏览器打印对话框可另存为 PDF；HTML 下载保留）。

- 删除：`src/app/api/results/[id]/pdf/route.ts`（服务端 Playwright 无头 Chromium 生成 A4 PDF 的整条路由）。
- 删除：结果页导出弹窗中的「下载 PDF 报告」入口；导出按钮文案由「导出报告（PDF / HTML）」改为「导出报告（HTML）」。
- 删除：`src/components/PrintButton.tsx` 文案中的“另存为 PDF”，改为“打印”。
- 清理注释与文档：`PrintReport.tsx`、`print/page.tsx`、`result-view.ts` 中关于服务端 PDF 渲染的注释已改写；`docs/deployment.md` 删除 PDF 部署步骤；`public/fonts/README.md` 改为打印视图用字体；`README_STAGE4.md` 与 `CHANGELOG_STAGE4.md` 顶部加移除提示（以下为阶段四当时的历史记录）；`package.json` 删除仅供 PDF 路由使用的 `playwright` 直接依赖（`@playwright/test` 仍保留供 E2E 测试使用，`playwright` 仍作为其传递依赖存在于 lockfile 中）。
- 测试：`tests/e2e/stage4.spec.ts` 删除 PDF 字节流断言，改为断言导出弹窗中无「下载 PDF 报告」且 `GET /api/results/[id]/pdf` 返回 404。
- 保留未动：打印视图与两个 `.ttc` 中文字体文件（打印视图仍用它们渲染中文）、HTML 导出、评分引擎、AI 解读、管理后台、数据库。阶段一至三文档中“PDF 属于阶段四范围 / 当时未实现”的表述为历史记录，未改写。
- 门禁结果见 `pdf-removal-gates.log`：`npm run build` 通过（路由表确认无 `/api/results/[id]/pdf`，`/api/results/[id]/html` 与 `/reports/[id]/print` 仍在）、`tsc --noEmit` 0 错误、eslint 0 错误、`lint:bank` 0 错误 0 警告、Vitest 117/117；Playwright `stage4.spec.ts` 1 passed（含导出弹窗无 PDF 入口与 PDF 路由返回 404 的断言）。注：首轮门禁曾出现陈旧 `.next/types` 残留的 tsc 报错与本地 PostgreSQL 未启动导致的 bank-db 单测失败，两者均与本次改动无关（重新构建与重建本地库后通过；本地库当时不存在，重建方式为 migrate + seed 幂等恢复 387 题，未删除任何已有数据）。
