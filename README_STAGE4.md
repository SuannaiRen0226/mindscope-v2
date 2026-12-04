# MindScope V2.0 — Stage 4：AI 分析层、PDF 导出、登录态与用户中心

> 注意（2026-12-05）：本阶段交付的服务端 PDF 导出已移除，见 CHANGELOG_STAGE5.md 末尾「PDF 导出移除」一节。已移除服务端 PDF 导出；如需保存报告请用浏览器打印功能。以下第 2 节为阶段四当时的历史记录，不代表现行功能。

阶段四已完成并停下，等待确认；**不要进入阶段五（管理后台）**。

## 本阶段交付了什么

### 1. AI 深度解读（`src/lib/ai/`）

- `POST /api/results/[id]/ai-report`：交卷后前端异步请求；确定性评分先同步落库，AI 只解读冻结分数。
- OpenAI-Compatible 服务端适配（`AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL`），密钥不进前端。
- Zod 强制 8 段结构化输出；输入仅为脱敏 JSON（测评名、版本、理论与限制、维度得分、子构念、noPref 标记），不传 PII、不让 AI 重新算分。
- 护栏：系统提示词禁令 + 后端 Zod/正则复检（诊断、虚构百分位/IQ、政治宗教推断、人格价值判断、绝对因果）。命中即丢弃整份 AI 输出。
- 降级：未配置 key、超时、500、Schema 失败、护栏命中时，一律返回本地确定性规则报告，状态 `FALLBACK`，页面透明标注「规则解读」与降级原因。
- 按 resultId 缓存；滑动窗口限流 10 次/60 秒/owner。

> 当前状态：本机未配置真实 AI 模型，门禁验证的是降级路径与 mock 供应商的 READY 路径。没有伪造过任何 AI 返回。

### 2. PDF / HTML 导出

- 打印视图 `/reports/[id]/print`（本地 Noto Sans CJK SC，防跨页截断）。
- `GET /api/results/[id]/pdf`：服务端 Playwright 无头 Chromium 生成 A4 PDF，内嵌中文字体。
- `GET /api/results/[id]/html`：与打印页字节一致的独立 HTML 下载。
- 结果页导出入口为真实下载链接，不再是占位弹窗。

### 3. 登录与个人中心

- Auth.js v5 邮箱+密码登录（scrypt 哈希）；匿名优先不变，登录纯属可选。未用 Supabase Auth：已有本地 PostgreSQL，无需外部托管服务。
- `/account`：历史报告、单条删除、同测试两次记录的原始分纵向对比（**明确提示未作显著性检验**）。
- 两级同意（`PERSONAL_STORAGE` / `DEIDENTIFIED_RESEARCH`，默认关闭）；脱敏研究贡献仅在显式同意且年龄段合规时写入，且不含任何个人信息。
- 未成年人保护：<14 岁需监护人知情同意并强制禁用研究收集；14–17 岁在成人样本量表上固定显示审慎解读提示。
- 账号注销：一键硬删除账号与全部个人作答、报告、同意记录。

### 4. 内容复核修复（阶段二、三遗留）

- COG-074 题干矛盾已修正（认知题库升至 v2.0.1，克隆新版本、旧版归档；现行题数仍为 387）。
- COG-034/036/083 补齐工作记忆 subDimension；批判性思维 24 题补入诚实 designBasis（无逐题文献来源，不编造）。
- 大五英文原文未找到来源，**如实记录缺失**；EQ/学习自陈题无反向题，如实记录为结构现状。

### 5. 顺手修复的三项细节（阶段三日志遗留）

- `/` 与 `/evidence` 改为 `force-dynamic`（原为构建期静态，直连 Prisma 读库会显示旧数据）；`/tests` 本就走接口动态拉取，无需改动。
- `lint:bank` 记忆题查重误报已修：含 stimulus 的题改用 `stem + "::" + stimulus` 作去重键，现为 0 错误 0 警告。
- 新增 `/about` 页（平台原则、适用边界、未成年人说明、尚未完成实测验证清单），顶部导航已加「关于」入口。

### 6. 回归中发现并修复的真实缺陷

- MBTI 结果页曾因 `MbtiChart` 的 Tooltip/LabelList formatter 对 `undefined` 的 payload/entry 未防护而白屏崩溃（AI 解读异步返回触发重渲染时暴露）。两处均已加 `?.` 防护，全量回归 12/12 通过。详见 `CHANGELOG_STAGE4.md` E.4。

## 门禁（真实输出：`stage4-gates.log`）

| 门禁 | 结果 |
| --- | --- |
| `npm run build` | 通过（`/` 与 `/evidence` 已为动态页） |
| `npx tsc --noEmit` | 通过（0 错误） |
| `npx eslint src/ tests/ scripts/` | 通过（0 错误） |
| `npx vitest run` | 96/96（原 82 + AI 层 14） |
| `npm run lint:bank` | PASS（**0 错误 0 警告**，记忆题查重误报已修） |
| seed 幂等性 | 通过（题数不变；`prisma db seed` CLI 包装层因自身网络 ECONNRESET 失败，改用 `npx tsx prisma/seed.ts` 通过） |
| Playwright `stage4.spec.ts` | 通过（最终构建：1 passed，47.7s） |
| Playwright 全量回归 | 通过（最终构建：12 passed，3.1m） |
| 隔离账号级联硬删除 | 通过（`scripts/verify-isolated-delete.ts`：8 项计数全 0；题库 tests=10、questions=483 完好） |
| 全库记录清零 | **不做**（用户 2026-12-04 澄清边界）：不重置数据库、不清空题库；仅隔离账号自身行归零已验证（见 `CHANGELOG_STAGE4.md` G 节） |

## 关键文件

- AI 层：`src/lib/ai/{client,prompt,schema,guardrails,normalize,fallback,rate-limit,index}.ts`
- 导出：`src/app/api/results/[id]/{pdf,html}/route.ts`、`src/app/reports/[id]/print/page.tsx`、`src/components/PrintReport.tsx`
- 账号：`src/auth.ts`、`src/lib/{account,auth-actions,password}.ts`、`src/app/account/{page,login,register}/page.tsx`、`src/components/AccountClient.tsx`
- 测试：`tests/unit/ai.test.ts`、`tests/e2e/stage4.spec.ts`、`scripts/verify-isolated-delete.ts`（只读计数脚本）
- 其他：`src/app/about/page.tsx`、图表防护 `src/components/charts.tsx`
- 日志：`stage4-gates.log`、`CHANGELOG_STAGE4.md`（含全部已知缺口）

## 下一步（阶段五，待确认后才开始）

管理后台：题库版本管理、作答统计（N≥30 才展示）、脱敏研究数据查看、用户管理。阶段四不包含这些。
