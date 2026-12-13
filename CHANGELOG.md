# 更新日志（CHANGELOG）

本项目遵循语义化版本规范。所有版本更新均以「科学边界不妥协、统计门槛可核验、工程底座低依赖」为核心准则。

---

## [v2.2.2] - 2026-12-13（深浅双主题全域修复 · Hero 双栏板块速览 · 图表暗色响应式优化）

### 修复与优化（Fixed / Improved）
- **根治深色/跟随系统主题下局部“白底/低对比”缺陷（`src/app/globals.css`、`src/lib/utils.ts`）**：
  - 重构全局 CSS 变量体系（`--bg-page`、`--hero-bg`、`--chart-*`）：解决此前开启 `html[data-theme="dark"]` 时首页 Hero 硬编码亮白渐变（`from-mist-50 via-white to-slate-50`）导致「白底浅白字」的问题；
  - 新增语义徽章类 `.badge-tier-standardized / research / exploration / exploratory / reflective` 替代 `EVIDENCE_TIER_META` 原硬编码 hex 类，确保 5 级科学依据徽章在浅/深双色下对比清晰柔和；
  - 补齐 `bg-slate-50/60`、`bg-red-50/50`、`bg-emerald-50`、`bg-amber-50`、`bg-accent-purpleSoft*`、`hover:bg-*` 及原生表单控件（`input`、`select`、`textarea`）在暗色模式下的完整覆写；保留 `.stimulus-light-surface` 专供认知几何图形黑线高对比呈现。
- **首页层次与交互视图打磨（`src/app/layout.tsx`、`src/app/page.tsx`、`src/components/ReportCharts.tsx`、`src/components/VisualStimulus.tsx`、`src/components/CompositeProfileCard.tsx`）**：
  - 浅色画布微调为 `--bg-page: #f1f5f9` 与纯白卡片及底部原则区形成清晰轮廓分层；首页 Hero 升级为 12 列双栏，右侧展示「三大主题板块 · 7 套 / 286 题」锚点速览卡片；
  - `ReportCharts.tsx` 全面接入 `var(--chart-*)` 变量支持暗色坐标轴/网格/Tooltip 切换；修复 `VisualStimulus` 放大弹窗外层误用白底遮罩及 `CompositeProfileCard` 在 `0/7` 空态下的空壳留白框问题。

---

## [v2.2.1] - 2026-12-13（7 套 286 题扩充 · 全局登录与综合评价 · 云端批量入库优化）

### 新增与增强（Added / Enhanced）
- **自研/探索题库再度扩充（总题量 240 题 → 286 题；国际标准量表维持原题量不动）**：
  - 多维认知能力评估（`cognitive`）：**64 题 → 80 题**（新增 `cognitive-q4.ts`，8 维度全补齐至每维 2 基础 / 5 中等 / 3 高难，含 2 道新 3x3 图形矩阵、2 道手性旋转 SVG 与 2 道选择性工作记忆序列任务）。
  - MBTI 16 型人格偏好探索（`mbti`）：**60 题 → 80 题**（新增 `mbti-q4.ts`，每组双极轴补至 20 题，均配中立“视情况”双极等分项）。
  - 情商与情绪能力评估（`eq`）：**40 题 → 50 题**（新增 `eq-q4.ts`，25 道客观 SJT + 25 道 Likert 自评，5 维度各 5+5）。
- **全局随时可登录体验与匿名历史合并**：
  - 新增 `AuthModal` 并集成进 `Navbar`（桌面/移动端顶栏随时弹窗登录/注册或一键退出）；`bindAnonRecordsToUser` 补全绑定 `user_feedbacks` 用户归属；个人中心支持行内修改昵称。
- **跨测评每项评分与综合评分评价体系**：
  - 新增确定性综合引擎（`src/lib/scoring/composite.ts`）与 `CompositeProfileCard`，自动聚合 7 套测评最新结果与重测次数，展示思维认知/情绪能力/情绪平稳度等权综合分与分项评分点评；MBTI 与大五人格独立输出无优劣标签；PHQ-9 高危信号强制置顶 `12356` 求助指引。
- **生产部署与性能加固**：
  - `POST /api/sessions/[id]/submit` 增量作答改为单次批量 `upsert`，`src/db/seed.ts` 维度/题干/选项改用批量插入与分块写入（防跨网 Neon PostgreSQL Serverless 超时）；
  - 添加 `vercel.json` 覆盖旧版构建指令、支持 `NEXTAUTH_SECRET` 与 PostgreSQL 会话咨询锁冷启动建表，并完成主分支正式生产发布。

---

## [v2.2.0] - 2026-12-12（7 套 240 题扩充 · 丝滑体验与反馈闭环版）

依据「国际对照补全、扩充有理有据、减少用户摩擦、打通采集反馈闭环」原则，在 v2.1.0 融合底座上全面升级题库容量、作答交互、报告分享及后台数据导出工具链。

### 新增与增强（Added / Enhanced）
- **新增第 7 套公开研究量表：大五人格特质评估 IPIP-50（`bigfive`）**：
  - 严格依据 Goldberg (1992/1999) 国际人格题库 IPIP-50 编制（50 题 = 5 维度 × 10 题），正反向均衡设计，使用独立确定性规则报告引擎（`buildBigFiveFallback`）与 `ReportShareCard` / 五维均值封面卡片，不显示误导性的“主客观差值”。
- **大幅扩充核心自研题库（总题量 128 题 → 240 题）**：
  - 多维认知能力评估（`cognitive`）：**32 题 → 64 题**（8 维度各扩充至 2 基础 / 4 中等 / 2 高难；新增 3x3 Raven 矩阵 SVG、4 道严格手性旋转 `F`/`P`/`L` 图形 SVG、4 道工作记忆序列倒计时与推理题目）。
  - MBTI 16 型人格偏好探索（`mbti`）：**40 题 → 60 题**（4 双极轴每轴 15 题；新增 `pole: "middle"`“视情况/中立”选项按 `0.5` 等权重分摊两极）。
  - 情商与情绪能力评估（`eq`）：**30 题 → 40 题**（20 道客观 SJT + 20 道 Likert 自评，报告标题与 fallback 文案全部改为动态题量计算）。
- **无痛开测与丝滑答题体验优化**：
  - **一键即刻开测**：`ConsentStartForm` 与 `/api/sessions` 去除强迫逐项勾选及未满 14 周岁年龄阻断门槛，保留简洁单行合规说明；目录页与详情页简化冗余年龄限制修饰（统一标示 `通用人群`）。
  - **智能自动切题与进度激励**：`TakeAssessmentClient` 新增 `autoAdvance`（记忆本地 `mindscope_auto_advance`；量表默认开启选后 220ms 自动进入下一题，视觉认知/工作记忆默认手动切题），支持顶栏切换按钮、25%/50%/75%/100% 进度里程碑鼓励提示与末题全答 `Enter` 提交。
- **报告分享摘要、用户反馈闭环与本地去标识化导出**：
  - 新增 `ReportShareCard`：一键复制纯文本测评总结卡片分享给朋友（覆盖 MBTI、大五人格、认知、情商及筛查摘要）。
  - 新增 `user_feedbacks` 数据表（系统共 16 张表）、`/api/reports/[sessionId]/feedback`（支持同会话幂等修改）与报告底部 `.no-print` `ReportFeedbackCard`（参考度/题量长度体感/流畅度/文字建议）。
  - 升级 `/api/admin/stats`、`AdminConsoleClient` 及新建 `/api/admin/export`：教研后台可查看用户反馈均分与题量分布，并一键导出纯去标识化（SHA-256 12 位 `sessionHash`）JSON / UTF-8 BOM CSV 数据包；显式警示 `./data/pgdata` 与 `.env` 不入库。
- **无损增量题库版本升级引擎（`src/db/seed.ts`）**：检测到系统默认种子版本与最新代码题量不一致且未被管理员手动改写时，自动递增发布 `v(N+1)`，完整保留旧版本作答记录不覆盖。

---

## [v2.1.0] - 2026-12-08（融合精炼版）

将本地 MindScope（Next.js 15.3 + React 19 + Tailwind CSS v4 + Drizzle ORM + PGlite/PostgreSQL）与 GitHub 仓库 `mindscope-v2` 的核心工程、测量学护栏及高频刚需模块深度融合，**去其糟粕，留其精华**。

### 新增与融合精华（Added / Integrated）
- **新增 3 套高频情绪与压力筛查量表**（隶属「情绪与状态」板块）：
  - `phq9`：抑郁情绪筛查（9 题，0–27 分，引用 Kroenke 等 2001 文献分界 5/10/15/20），**第 9 题非零作答实时触发高优先级安全护栏与全国 24 小时心理援助热线 12356 指引**。
  - `gad7`：焦虑情绪筛查（7 题，0–21 分，引用 Spitzer 等 2006 文献分界 5/10/15）。
  - `pss`：压力感受自评（10 题，0–40 分，第 4/5/7/8 题服务端自动反向计分，严守 Cohen 等 1983/1988 无公认临床分界红线，仅报总分）。
- **确定性选项洗牌引擎（`src/lib/psychometrics/shuffle.ts`）**：基于 `FNV-1a + xorshift32` 对认知客观题与情商 SJT 选项按 `(sessionId, questionId)` 确定性洗牌，计分严格绑定 `option.id`，同时保留 `originalLabel` 映射 SVG 选项图形；有序量表保持自然递增顺序不打乱。
- **心理测量学实证统计引擎（`src/lib/psychometrics/stats.ts`）**：内置 Cronbach's α、校正题总相关 `r_it`、客观题难度 `p` 与高低 27% 区分度 `D` 算法，严守 `N ≥ 30` 样本门槛；接入 `/science` 实时样本量公示与 `/admin` 后台统计看板。
- **AI 后置安全护栏与滑动窗口限流**：新增 `src/lib/ai/guardrails.ts` 在 Zod 结构化校验后拦截越界断言（具体 IQ 数值、人群排名百分比、临床确诊、绝对宿命），命中即自动降级为确定性规则报告引擎；`regenerate-ai` 接口新增单用户 60 秒 10 次限流（`src/lib/ai/rate-limit.ts`）。
- **答题体验与视觉增强**：
  - 答题页彻底隐藏维度、难度、作答模式及题干反向题剧透提示，新增键盘快捷键（`1–5` 选答、`← / →` 切题）、手动/切标签页自动暂停计时与认知 SVG 模态框放大查看（`Esc` 或点击遮罩关闭）。
  - 新增浅色 / 深色 / 跟随系统三态主题切换（`ThemeToggle` + 无闪烁初始化脚本 + 参数化图形强制白底高对比保护）。
  - 首页与测试中心重构为「核心热门直达 + 三大主题板块（思维与认知 / 人格偏好 / 情绪与状态）」，新增实时关键词搜索与即时收藏计数更新。
- **质量门禁与测试体系**：新增 `pnpm lint:bank`（`scripts/lint-bank.ts`）与 `tests/v21-features.test.ts`，覆盖 6 套 128 题静态质量、防剧透检查、1000 种子洗牌均衡性及所有新模块单元测试。

### 剔除与修复项（Removed / Fixed）
- **保留纯 Drizzle + PGlite/PostgreSQL 双模架构**：未引入 Prisma 双引擎维护包袱及外部强制 PostgreSQL 依赖，确保零配置本地启动并支持旧库无损增量补种（`src/db/index.ts`）。
- **剔除同质化冗杂轻测试**：坚持“精简做深”收口原则，未搬运未经充分区分的 7 套泛人格拼盘测试，聚焦认知、MBTI、双轨 EQ 及 PHQ-9/GAD-7/PSS-10 共 6 套高价值工具。
- **消除多项工程与安全隐患**：删除已失效的 `HANDOFF_TODO.md`；统一 `src/lib/version.ts` 单一版本源；移除答题页 `TakeAssessmentClient` 中未使用的 `testSlug` 解构与剧透提示。

---

## [v2.0.0] - 2026-12-04（GitHub `mindscope-v2` 演进参考版）
- 引入三板块归并、PHQ-9/GAD-7/PSS-10 筛查量表、答题去维度剧透、`FNV-1a` 确定性洗牌、`N ≥ 30` 测量学统计门槛、AI 安全护栏及深浅色主题切换等重要工程设计。

## [v1.0.0] - 2026-12-03（MindScope 本地奠基版）
- 建立 Next.js 15.3 + Tailwind v4 + Drizzle ORM + PGlite/PostgreSQL 15 张表架构；完成多维认知（32 题含 SVG/倒计时）、双轨情商（30 题）、连续 MBTI（40 题）三大测评及 8 段式 AI/确定性降级报告、PIPL 未成年人监护人确认、个人数据一键清除与版本化教研后台。
