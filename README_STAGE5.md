# MindScope V2.0 — Stage 5：管理后台与全端最终验收

最后阶段。管理后台 `/admin`、不可变版本流、证据库与项目分析看板、操作审计、
四视口与减动效检查、部署文档与实测验证清单均已交付并通过最终全量门禁。
做完即停下，无下一阶段。

## 先做的三项阶段四收尾

1. **IPIP-50 英文原文回填**：从 V1.2 基准代码的 `_B5` 块注释中提取全部 50 条
   英文原文，按中文题干一一对应写入 `src/data/bigfive.ts` 的 `enStem` 字段，
   并经脚本核对：50/50 对应无误，反向计分键与 V1.2 一致。中文译写与评分键未变；
   按不可变版本流，大五版本升为 **v2.0.1**（旧版归档，历史报告不受影响）。
   字段经 `prisma/seed.ts`（`payloadFor`）与 `src/lib/bank.ts` 接进数据库与读取层。
   注意：`bigfive.ts` 仍标注为迁移生成文件，重跑 `tools/migrate-v12.py` 会丢掉
   `enStem`，重跑前须先把映射并回脚本（文件头已注明）。
2. **`db:seed` 离线可用**：`package.json` 的 `db:seed` 改为直接执行
   `tsx prisma/seed.ts`，绕开 Prisma CLI 遥测网络检查导致的 `ECONNRESET`；
   `.env.example` 默认写入 `CHECKPOINT_DISABLE=1`。
3. **`/tests` 数据新鲜度**：`src/app/tests/page.tsx` 加 `export const dynamic =
   "force-dynamic"`；`/tests` 本就走 `/api/tests` 动态拉取，现服务端也不再缓存
   构建期快照。`/` 与 `/evidence` 在阶段四已改为动态页。

## 管理后台（`/admin`）

- **服务端 RBAC**：`src/lib/admin.ts` 的 `requireAdmin()` / `requireAdminApi()`
  在每个 `/admin/**` 页面与 `/api/admin/**` 接口强制校验
  `session.user.role === "ADMIN"`；非管理员访问接口直接返回 403（页面显示 403），
  不是只隐藏前端按钮。写接口另有 Origin CSRF 校验（`checkCsrf`，
  纯函数在 `src/lib/admin-pure.ts`，可单测）。
- **提权**：`scripts/promote-admin.ts <email>`（服务器端 CLI）。无默认管理员账号、
  无默认管理员弱密码，前台注册一律为普通用户。
- **页面**：总览（计数 + 各版本样本锁定表）、测评与题库（版本列表、克隆/发布）、
  版本工作台（`/admin/tests/[slug]?versionId=`：题目查看、草稿内编辑/新增/删除）、
  证据库（证据说明 + 文献增删）、题目分析看板（`/admin/stats/[versionId]`）、
  操作审计（最近 100 条）。

## 不可变版本流

- 服务端硬拦截（`inPlaceEditBlockReason`）：`PUBLISHED` 且已有 `AssessmentSession`
  的版本，原地修改题目/评分键一律返回 409；`ARCHIVED` 版本同样不可改。
  唯一合法路径：**克隆为新草稿 → 草稿内编辑 → `linter.ts` 质检 → 发布新版本并归档旧版**。
  历史报告永远指向归档版本，不会被新算法静默重算（E2E 已验证旧结果在归档后仍可访问）。
- 发布（`publishVersion`）：先对该版本的题库形状跑 `lintBanks`，有错误即拒绝发布；
  通过后在事务内归档当前已发布版本、发布新版本，并写审计日志。
- **种子守卫补强（门禁中发现的真实缺陷）**：旧守卫只拦「已发布且有作答」的版本，
  导致重跑 seed 时把已归档的 bigfive v2.0.1 重新发布为 PUBLISHED，
  随后删题因 `AnswerRecord` 外键失败。已修为：有作答（任何状态）或已归档的版本
  一律跳过不碰；删除前再查一次作答记录。并把 v2.0.1 的状态手工恢复为 ARCHIVED
  （题目 50 道完整无损）。详见 CHANGELOG_STAGE5.md。

## 证据库与项目分析看板

- 证据说明与 `ResearchReference` 文献可在后台按版本管理（增/改/删均写审计）。
- 看板（`src/lib/admin-stats.ts`）只读脱敏 `ResearchContribution` 行：
  **N &lt; 30 时锁定**，只显示「未测试 / 实测样本不足（当前 N=x，需 N &gt;= 30）」，
  不计算、不展示任何统计值；N ≥ 30 时用阶段二统计引擎输出难度 `p`、区分度 `D`、
  Cronbach's Alpha 与校正题总相关 `r_it`，并标注「当前平台样本的初步探索统计」。
- N ≥ 30 的验证用**内存合成数据**的单元测试完成（`tests/unit/admin.test.ts`），
  不向数据库写入任何假数据。当前真实样本 N=0，各版本看板均锁定。
- **&lt;14 岁拦截**：研究贡献写入守卫（`src/lib/consent.ts` 的
  `researchContributionAllowed`）在任何情况下都拒绝 UNDER_14；
  E2E 已验证：未满 14 岁用户即使主动尝试授权研究收集（接口返回 403），
  完成一套测评后 `ResearchContribution` 行数仍不变。

## 操作审计

后台所有增删改、版本克隆与发布均写入 `AdminAuditLog`（`audit()`），
在 `/admin/audit` 与 `GET /api/admin/audit` 可查；日志不记录作答内容与报告正文。

## 多端适配与无障碍

- Playwright 覆盖 360 / 390 / 768 / 1440 四个视口，首页、测试中心、详情页、
  结果页、科学依据页均断言 `scrollWidth <= clientWidth`，且无 404 响应。
- `prefers-reduced-motion: reduce` 已验证生效（`globals.css` 将过渡/动画时长压到
  0.01ms；E2E 断言计算值 ≤ 0.001s）。

## 文档与交付包

- `.env.example`：完整模板（数据库、Auth Secret、OpenAI-Compatible
  `AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL`、`CHECKPOINT_DISABLE=1` 及说明）。
- `docs/deployment.md`：本地运行（apt PostgreSQL 16 与 Docker PostgreSQL 两种方式）、
  线上部署、管理员安全须知、备份与恢复。
- `docs/psychometric-unverified-checklist.md`：最终的尚未完成实测验证清单
  （无常模、未验信效度，按测评逐项列出，与 `/about` 页口径一致）。
- 本文件、CHANGELOG_STAGE5.md、stage5-gates.log（真实完整命令输出）。

## 本地运行（简版，详见 docs/deployment.md）

```bash
pg_ctlcluster 16 main start
cp .env.example .env   # 填 NEXTAUTH_SECRET（openssl rand -base64 32）
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npx tsx scripts/promote-admin.ts <你的邮箱>   # 先在 /account/register 注册
npm run dev
```

## 门禁结果（真实输出见 stage5-gates.log）

| 门禁 | 结果 |
|---|---|
| `npx tsc --noEmit` | 通过，0 错误 |
| `npx eslint src/ tests/ scripts/` | 通过，0 错误 |
| `npm run lint:bank` | PASS，0 错误 0 警告 |
| `npx vitest run` | 110/110（原 96 + 管理后台 14） |
| `npm run db:seed`（两次） | 幂等通过，题库不变 |
| `npm run build` | 通过，`/tests` 为动态页 |
| Playwright 全量 | 17/17（full-flow 12 + stage4 1 + stage5 4），零控制台报错 |

## 已知缺口（诚实记录）

- 无真实 AI Key：AI 的 READY 路径只由 mock 单测覆盖，线上无 Key 时走 FALLBACK 规则解读。
- 无真实作答样本：未测量任何信度/效度/p 值；各版本研究样本 N=0，看板全部锁定。
- 大五英文原文已回填；批判性思维仍无逐题文献来源；EQ/学习自陈题无反向题。
- OAuth 未实现（仅邮箱 + 密码登录）。
- 已归档的 bigfive v2.0.2–v2.0.9 保留 E2E 草稿编辑痕迹（BIG5-001 解析），
  它们是不可变的历史记录，不改写；已发布版本 v2.0.10 已清理干净。

## 部署前收尾（Stage 5 之后，不改核心架构）

见 `CHANGELOG_STAGE5.md` 末节与 `stage5-final-gates.log`。要点：

- bigfive 已发布版本清理为 v2.0.10（干净，50 题），脚本
  `scripts/cleanup-bigfive-v209.ts`，走克隆→草稿改→发布→归档旧版。
- 版本流 E2E 用例改走隔离测试库：`npm run test:e2e:stage5`
  （新建 `mindscope_e2e` 库 → 迁移 → seed → 端口 3100 跑
  `stage5.spec.ts` → 通过后删库）。默认 `npx playwright test` 会跳过
  该用例，不再污染真实版本历史。
- 答题页视口用例：认知 SVG 图形题与价值观五点量表题在 360/390px 均无
  横向溢出；草稿会话事后删除。
- AI 解析兼容 ` ```json ` 围栏（含大写标签与前后散文），Vitest 117/117。
- 最终复核门禁：tsc / eslint / lint:bank（0 错误 0 警告）/ Vitest 117 /
  build（`/tests` 为 ƒ 动态页）/ 默认 Playwright 17 passed + 1 skipped /
  隔离 Playwright 5 passed。
