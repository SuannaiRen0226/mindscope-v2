# MindScope V2.0 — Stage 4 Changelog

阶段四：AI 分析层、PDF 导出、登录态与用户中心。日期：2026-12-04。

> 注意（2026-12-05）：本阶段交付的服务端 PDF 导出已移除，见 CHANGELOG_STAGE5.md 末尾「PDF 导出移除」一节。已移除服务端 PDF 导出；如需保存报告请用浏览器打印功能。以下为阶段四当时的历史记录。
完成后停下，等待确认，不进入阶段五（管理后台）。

## A. 内容复核项修复（阶段二、三遗留，全部记入此处）

### 认知题库 v2.0.1（不可变快照：克隆新版本，旧版归档）

- **COG-074 题干修正**：原题干「直立的圆柱体（平放在桌面上）」自相矛盾。按答案与解析成立的「直立」改题干为「从正上方俯视一个直立的圆柱体，看到的平面图形是：」。答案与解析未改动。
- **COG-034 / COG-036 / COG-083 补齐 subDimension**：按工作记忆分组规则归类——COG-034「工作记忆操作（重组）」、COG-036「工作记忆操作（倒序）」、COG-083「工作记忆操作（加工）」。
- **批判性思维 24 题逐题来源**：逐题核对后，未找到逐题文献来源；不编造来源。每题补入诚实的 `designBasis`（依据题干与解析本身指出的技能，如「论证结构分析：区分前提与结论」，并注明「无逐题文献来源」），`reviewStatus` 由 `needs_review` 改为 `reviewed`。
- **大五英文原文未迁移**：迁移报告称英文原文在源文件注释中，但仓库源文件中未保留，未找到可补入的原文。**不编造英文条目**，如实记录缺失。当前大五题库仍为简体中文（标注为非标准化译写），与 V1.2 一致。
- **EQ / 学习自陈题无反向题**：如实记录为量表结构现状，未改写题目、未编造反向键。如需新增反向题，必须走新 TestVersion 流程。

### 版本与 seed 幂等性

- 认知题库版本由 v2.0.0 升至 v2.0.1；seed 采用「新版本克隆、旧 PUBLISHED 版本归档（仅改状态，不动题目）」规则；已有会话的已发布版本直接跳过、不抛错。
- 幂等性重跑后：tests=10、versions=11、dimensions=74、questions=483（387 道现行题 + 96 道归档旧版认知题）、evidence=11、references=19。现行题数仍为 387。
- 备注：`prisma db seed` CLI 包装层在本机因自身网络检查报 ECONNRESET 而失败；直接 `npx tsx prisma/seed.ts` 正常通过并幂等。seed 本身无问题，属 CLI 包装层环境问题。

## B. AI 分析层（`src/lib/ai/`）

- OpenAI-Compatible 服务端适配层：环境变量 `AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL` 自由切换供应商；密钥只在服务端读取，严禁流入前端。
- Zod 强制 8 段结构化输出（`ai-report-v1`）：overview、dimensions（每维说明代表什么与不代表什么）、interactions（假设性联动，禁用因果断言）、strengths、watchOuts（禁用贬义标签）、realWorldScenarios（学习/日常/人际/沟通/决策/压力 6 视角，条件性措辞）、suggestions（一周微行动）、scientificLimits。
- 输入隔离：仅传入脱敏结构化 JSON（测评名、版本、理论与限制、各维度确定性得分、子构念与 noPref 标记）；严禁传入 PII，严禁要求 AI 重新算分。AI 只解读冻结分数。
- 安全护栏：系统提示词禁止临床诊断、编造文献或百分比排名、推断政治/宗教敏感身份、评价人格优劣；后端用 Zod + 敏感词/虚构百分位正则复检。**本阶段发现并修复护栏缺陷**：原百分位正则 `/百分位/` 为裸词匹配，会误伤「不换算百分位」类合法免责声明，同时漏掉「前 5%」类真实排名断言。已改为断言形（百分位后接数字才命中），并在百分比排名中补入「前 X%」形状；回退报告自身通过护栏自检。
- 降级：命中违规、超时、未配置 `AI_API_KEY` 时无缝降级为本地确定性规则报告（状态 FALLBACK），并透明标注「规则解读」与降级原因。
- 按 resultId 缓存复用（`AIReport` 表 upsert）；滑动窗口限流 10 次/60 秒/owner。
- API：`POST /api/results/[id]/ai-report`。交卷后后端先同步完成确定性评分并落库，随后前端异步请求该接口；AI 加载失败不阻塞结果页。
- **诚实记录**：本机 `.env` 中 `AI_API_KEY` 为空，未配置真实模型；门禁验证的是降级路径（FALLBACK）与模拟供应商的 READY 路径（单测 mock），未伪造任何真实 AI 返回。

## C. PDF / HTML 导出

- 专用打印视图 `/reports/[id]/print`（服务端渲染，本地 Noto Sans CJK SC 字体，章节 `break-inside: avoid` 防跨页截断，14–17 岁在成人样本量表上显示青少年审慎解读提示）。
- 服务端 Playwright 无头 Chromium 渲染打印页生成 A4 PDF（`GET /api/results/[id]/pdf`，转发请求 cookie 以复用同一 owner 校验，返回 `application/pdf`，实测以 `%PDF-` 开头、内嵌字体、>10KB）。
- `GET /api/results/[id]/html`：内部渲染同一打印页并作为下载文件返回，与打印页字节一致（Next.js 禁止在路由里使用 react-dom/server，故采用内部抓取打印页的方式）。
- 结果页原先的诚实占位导出弹窗已替换为真实入口：下载 PDF / 下载 HTML / 打开打印版。

## D. 登录态与用户中心

- 登录方案：**Auth.js v5（Credentials 邮箱+密码）**，未选 Supabase Auth。原因：本项目已自建本地 PostgreSQL，无需引入外部托管服务；Auth.js 与现有 Next.js/Prisma 栈同构，JWT 会话无需额外表；匿名优先不变，登录纯属可选。密码以 scrypt 加盐哈希保存（`scrypt$salt$hash`）。
- 个人中心 `/account`：历史报告列表、单条报告删除、同测试两次记录的原始分纵向并排对比（**明确提示未作显著性检验**，差值仅作参考）。
- 两级同意：`PERSONAL_STORAGE`（个人保存）与 `DEIDENTIFIED_RESEARCH`（脱敏研究贡献），默认均关闭，需主动勾选；同意记录追加保存，最新一条生效。
- 脱敏研究贡献：交卷时仅在显式同意且年龄段合规时写入 `ResearchContribution`；该行不含 userId、sessionId、IP，仅含版本、试卷、年龄段、作答矩阵、用时与提交月份。
- 未成年人保护：轻量年龄段选择（不收集出生日期）；<14 岁注册需监护人知情同意（勾选后写入 `GUARDIAN_CONFIRMED` 同意记录），并**强制禁用**脱敏研究数据收集（服务端双重校验：提交路由与同意接口均拦截）；14–17 岁在成人样本量表（大五/HEXACO/MBTI）结果页与打印页顶部固定显示青少年审慎解读提示。
- 硬删除：单条报告删除（删会话级联作答、结果与 AI 报告）；账号注销一键硬删除账号、全部会话/作答/报告与同意记录（事务内完成，会话 cookie 同步清除）。脱敏研究统计行不含个人信息，不受影响。
- 服务端日志禁止打印原始作答与报告正文（本阶段未新增任何此类日志）。
- `GET /api/results/[id]` 现同时接受登录态 owner 与访客 owner；访客注册后首次进入 `/account` 时将其访客会话与结果幂等并入账号。

## E. 修复的真实缺陷（阶段四开发中发现）

1. `src/lib/ai/guardrails.ts` 百分位正则过宽且漏检「前 X%」（见 B 节）。
2. `src/app/api/results/[id]/html/route.tsx` 构建失败：Next.js 禁止路由内使用 react-dom/server，改为内部抓取打印页（见 C 节）。
3. 结果页 `ResultClient` 的 AI 区与导出入口为阶段三占位，已替换为真实实现。
4. **`src/components/charts.tsx` MBTI 图表 Tooltip/LabelList formatter 未防护（全量回归发现，阶段三遗留缺陷）**：Recharts 在重渲染（阶段四结果页 AI 解读异步返回触发 `setAi` 重渲染）时可能以 `undefined` 的 payload/entry 调用 formatter，`props.payload` / `entry.payload` 直接读取导致 `TypeError: Cannot read properties of undefined (reading 'payload')`，MBTI 结果页整体白屏崩溃（Application error）。已对两处 formatter 加 `?.` 防护（缺失时显示 "—" / 空字符串）。LabelList formatter 原先只防护了 `payload` 为空、未防护 `entry` 本身为 `undefined`，第一次修复后仍崩溃一次，从编译产物确认第二处崩溃点后补齐。修复后全量回归 12/12 通过。
5. **`.env` 中 `NEXTAUTH_SECRET` 为空**：生产服务启动时 Auth.js 报 `MissingSecret`，登录/注册无法工作。已生成随机密钥写入本地 `.env`（仅本地开发用，不提交），并补 `NEXTAUTH_URL="http://localhost:3000"`；`.env.example` 已有对应占位说明。

## E2. 顺手修复的阶段三日志细节（用户澄清补充要求）

1. **数据新鲜度**：`/` 与 `/evidence` 是服务端直连 Prisma 读库的页面，却被编译为静态页（构建期数据冻结）。两者已加 `export const dynamic = "force-dynamic"`；构建输出确认 `/` 与 `/evidence` 变为 ƒ（动态），`/tests` 本就是客户端调 `/api/tests` 动态拉取，无需改动；`/about` 为纯静态内容，保持静态。
2. **`lint:bank` 记忆题查重误报**：记忆题共用同一题干（「刚才屏幕上出现的数字序列，倒序排列是：」），仅 stimulus（「7 3 9 2」等）不同，原按 `dimension::stem` 去重误报 2 条警告。`src/psychometrics/linter.ts` 现对含 stimulus 的题改用 `stem + "::" + stimulus` 作去重键；`npm run lint:bank` 达到 **0 errors, 0 warnings**。
3. **补齐 `/about` 入口**：新增 `src/app/about/page.tsx`（平台原则、适用边界、未成年人说明、尚未完成实测验证清单），顶部导航已加「关于」链接。

## F. 未完成 / 已知缺口（诚实记录，不伪装）

- 未配置真实 AI 模型（无 `AI_API_KEY`）；READY 路径仅由 mock 单测覆盖。
- 无真实样本：未测量任何信度（Alpha）、效度或 p 值；报告中所有「暂无经过验证的数据」标注保持不变。
- 大五英文原文仍缺失（见 A 节）。
- EQ / 学习自陈题无反向题（见 A 节）。
- OAuth 登录未实现（仅邮箱+密码）；阶段五管理后台未做（按计划）。
- `prisma db seed` CLI 包装层网络 ECONNRESET（见 A 节备注）；seed 本身正常。

## G. 门禁调整——数据库清零的边界（用户澄清，以 2026-12-04 澄清为准，取代此前「不必清零」的笼统说法）

- **不重置整个 PostgreSQL 数据库，不清空或重建已落库的 10 套题库与元数据。**
- 账号注销的级联硬删除仍按规范正常实现（见 D 节）。
- 验收方式（已执行）：Playwright 测试脚本新建独立临时测试账号（`stage4-<时间戳>@example.test`），完成 1 套短测试（values，21 题；另含此前认领的大五 50 题），点击注销后断言**仅该临时账号自身**关联的 User / AssessmentSession / AnswerRecord / AssessmentResult / AIReport / ConsentRecord 在数据库中归零。验证由只读脚本 `scripts/verify-isolated-delete.ts` 执行（只计数、不删除不修改；邮箱须匹配 `stage4-\d+@example.test` 才放行；附带题库只读 sanity 行）。实测 8 项计数全部为 0，题库 sanity：tests=10、questions=483（387 现行 + 96 归档旧版认知题），原有数据与其他测试记录未受影响。
- 不做全库记录清零检查，不跑任何全库计数归零脚本。

## H. 门禁结果（真实输出见 `stage4-gates.log`）

- `npm run build`：通过（最终构建；`/` 与 `/evidence` 为 ƒ 动态，`/about` 为 ○ 静态）。
- `npx tsc --noEmit`：通过（0 错误）。
- `npx eslint src/ tests/ scripts/`：通过（0 错误）。
- `npx vitest run`：96/96 通过（原 82 + 新增 AI 层 14）。
- `npm run lint:bank`：PASS，**0 错误 0 警告**（记忆题查重误报已修，见 E2.2）。
- seed 幂等性（`npx tsx prisma/seed.ts`）：通过，tests=10、versions=11、dimensions=74、questions=483、evidence=11、references=19，题数不变。
- Playwright `tests/e2e/stage4.spec.ts`：**通过**（最终构建重跑：1 passed，47.7s）。覆盖：无 key 时 AI 降级为标注的规则解读、PDF 返回真实 `%PDF-` 字节流（内嵌字体）、HTML 导出与打印页、注册→访客记录认领→历史、两次价值观测评原始分纵向对比（明确提示未作显著性检验）、隔离测试账号硬删除后登出且其结果返回 404、零控制台错误。注：早期运行失败均为测试脚本自身问题（交卷按钮名猜错、两处定位器严格模式冲突、HTML 断言字符串写错），与应用代码无关。
- `scripts/verify-isolated-delete.ts`：**PASS**（最终构建）。隔离测试账号 `stage4-1796393276420@example.test` 的 User / AssessmentSession / AnswerRecord / AssessmentResult（按 id 与按 userId）/ AIReport（按 resultId 与按 userId）/ ConsentRecord 8 项计数全部为 0；题库 sanity：tests=10、questions=483。
- Playwright 全量回归 `tests/e2e/full-flow.spec.ts`：**通过**（最终构建：12 passed，3.1m）。首轮 11/12，MBTI 一项因 E.4 的 formatter 缺陷崩溃，修复两处防护后重跑 12/12。
- 数据库清零边界：按 G 节澄清执行——未重置数据库，未清空题库与元数据；仅隔离账号自身行归零已验证。
