# MindScope（心智视界）v2.2.2

面向个人自我探索的科学心理测评与认知分析平台（融合精炼版）。聚焦**思维与认知**、**人格偏好**、**情绪与状态**三大主题板块，内置 **7 套精选测评（共 286 题）**，提供全局随时登录与匿名记录合并、跨测评每项评分与综合评价、一键极简开测、智能自动切题、确定性洗牌与计分、多维可视化与分享摘要、AI 安全护栏、用户反馈闭环及教研后台实证统计/导出能力。

---

## 一、v2.2.2 融合架构特性

本版本以本地 **Next.js 15.3 + React 19 + Tailwind CSS v4 + Drizzle ORM + PGlite / PostgreSQL** 零外部依赖双模底座为主干，在 v2.1.0 融合架构基础上完成题库全面加量、交互优化与研究反馈闭环：

1. **确定性洗牌与纯服务端计分**：
   - 客观认知题与情境判断（SJT）选项采用 `FNV-1a + xorshift32` 确定性种子洗牌（`src/lib/psychometrics/shuffle.ts`），计分严格绑定稳定 `option.id`，从根源消除选项位置偏差；Likert 与频率量表保持自然有序排列。
   - 所有原始分、维度分、难度梯度准确率、反向计分翻转（含 EQ 与 PSS-10）及 MBTI 双极连续百分比均由服务端确定性代码计算。
2. **科学边界与真实公示**：
   - **严禁伪造常模与信效度**：真实完成样本量达到 `N ≥ 30` 前，平台统计引擎（`src/lib/psychometrics/stats.ts`）锁定输出 `INSUFFICIENT_SAMPLE`，所有未实证指标统一标明「暂无经过验证的数据」或「待验证」。
   - **严禁越界下结论**：不换算标准 IQ，不提供虚假全球百分位排名，不将双轨情商问卷标榜为标准化商业 EQ 分数；筛查量表明确标注「筛查不是诊断」。
3. **AI 后置安全护栏与滑动窗口限流**：
   - AI 仅基于结构化只读分值撰写 8 段式解读（`src/lib/ai/`）；未配置 `AI_API_KEY` 或超时自动降级为确定性规则报告引擎。
   - 新增后置正则护栏（`src/lib/ai/guardrails.ts`），一旦外部模型输出具体 IQ 数值、人群排名百分比、临床确诊或宿命断言，即刻拦截并无缝降级。
   - `POST /api/reports/[sessionId]/regenerate-ai` 内置单用户每 60 秒 10 次的滑动窗口限流（`src/lib/ai/rate-limit.ts`）。
4. **答题零剧透、危机护栏与隐私合规**：
   - 答题期间不下发 `dimensionCode`、`difficulty`、`reverseScored` 或答案解析，PSS-10 题干去除反向题字样，避免作答引导与心理负担。
   - 支持纯键盘快捷键作答（数字 `1–5` 选答，`← / →` 切题，末题答满 `Enter` 交卷）、自评/偏好默认开启 220ms **智能自动切题**（顶栏可一键开关）及 25%/50%/75%/100% 进度鼓励；支持标签页切换自动暂停计时、认知 SVG 图形模态框放大查看、浅色/深色/跟随系统三态主题切换。
   - 内置 PHQ-9 第 9 题（自我伤害/轻生意念）高优先级安全监测，触发非零选择时置顶展示 **全国统一 24 小时心理援助热线 12356** 求助指引。
   - 去除冗长勾选与刚性年龄阻断，一键极简开测并遵循《个人信息保护法》留存默认隐私记录；个人中心支持单条删除与一键彻底清空全部个人数据（含反馈记录）。
5. **报告分享、用户反馈闭环与无损版本升级**：
   - 新增多形态结果 **分享摘要卡片**（一键复制纯文本）与报告底部 `.no-print` **3 秒反馈卡**；教研后台支持查看反馈统计及导出纯去标识化 JSON / UTF-8 BOM CSV 数据包。
   - **全局登录弹窗与跨测评综合评分**：顶栏支持随时登录/注册/退出并合并匿名作答及反馈历史；个人中心与报告页顶部实时汇聚 7 套测评的独立评分与等权综合评价。
   - 当种子题库扩充（如 v1 升至 v3）或后台修改题目/计分规则时自动递增生成新 `testVersion`，历史已生成的测评结果始终绑定作答当时的版本。

---

## 二、三大板块与 7 套精选测评（共 286 题）

| 板块 | 测评名称（Slug） | 题量 | 维度 / 结构 | 科学证据等级 | 核心理论与文献出处 |
|---|---|---|---|---|---|
| 思维与认知 | 多维认知能力评估（`cognitive`） | 80 题 | 8 维度（每维 2 基础 / 5 中等 / 3 高难，含 SVG 矩阵/手性旋转/工作记忆倒计时） | 探索性自研评估（非正式 IQ） | Cattell-Horn-Carroll (CHC) 模型（McGrew, 2009）；Raven 渐进矩阵（Raven, 2000）；Baddeley 工作记忆模型（Baddeley, 2000）；Wason 选择任务（Wason, 1968） |
| 人格偏好 | MBTI 16 型人格偏好探索（`mbti`） | 80 题 | 4 组连续偏好轴（E/I、S/N、T/F、J/P，每轴 20 题含中立“视情况”双极均分档及 45%–55% 不确定区提示） | 非官方探索工具（非临床诊断） | C.G. Jung 心理类型原型（Jung, 1921/1971）；McCrae & Costa (1989)；Pittenger (2005) |
| 人格偏好 | 大五人格特质评估 IPIP-50（`bigfive`） | 50 题 | 5 维度连续特质谱（O/C/E/A/N，每维 10 题含正反向计分，5 点 Likert 量表） | 公开研究量表（中文待本土化验证） | Goldberg (1992/1999) IPIP-50 国际人格题库；Costa & McCrae (1992) 五因素模型 |
| 情绪与状态 | 情商与情绪能力评估（`eq`） | 50 题 | 5 维度（25 道客观 SJT + 25 道含反向计分 Likert 自评，单独对照主客观差值） | 探索性自研评估（主客观双轨） | Salovey & Mayer (1990)；Mayer, Salovey & Caruso (2004/2008)；Gross (1998)；Davis (1983) |
| 情绪与状态 | 抑郁情绪筛查（`phq9`） | 9 题 | 单维 0–27 分（过去两周，文献分界 5/10/15/20，第 9 题安全监测） | 公开研究量表（中文待本土化验证） | Kroenke, Spitzer & Williams (2001), *JGIM* |
| 情绪与状态 | 焦虑情绪筛查（`gad7`） | 7 题 | 单维 0–21 分（过去两周，文献分界 5/10/15） | 公开研究量表（中文待本土化验证） | Spitzer, Kroenke, Williams & Löwe (2006), *Archives of Internal Medicine* |
| 情绪与状态 | 压力感受自评（`pss`） | 10 题 | 单维 0–40 分（过去一月，第 4/5/7/8 题反向计分，无公认分界仅报总分） | 公开研究量表（中文待本土化验证） | Cohen, Kamarck & Mermelstein (1983)；Cohen & Williamson (1988) |

---

## 三、目录结构

```text
├── docs/
│   └── psychometric-unverified-checklist.md  # 尚未实证验证项目与路线清单
├── scripts/
│   └── lint-bank.ts             # 题库静态质量门禁（题量/防剧透/难度均衡/1000种子洗牌校验）
├── src/
│   ├── app/
│   │   ├── api/                 # REST API（tests / sessions / reports / auth / profile / admin）
│   │   ├── tests/               # 测试中心 (/tests)、详情与知情同意 (/tests/[slug])、专注答题 (/tests/[slug]/take)
│   │   ├── reports/             # 报告列表 (/reports)、专业报告与筛查危机护栏页 (/reports/[sessionId])
│   │   ├── science/             # 心理测量学与实时样本公示库 (/science)
│   │   ├── profile/             # 个人中心、跨期对比图与一键清除 (/profile)
│   │   ├── admin/               # 教研后台管理与 N≥30 实证统计看板 (/admin)
│   │   ├── about/               # 隐私条款与伦理规范 (/about)
│   │   └── page.tsx             # 平台首页：热门直达 + 三大主题板块 (/)
│   ├── components/              # Navbar, AuthModal, CompositeProfileCard, VisualStimulus, TakeAssessmentClient, ReportShareCard, ReportFeedbackCard 等
│   ├── data/tests/              # 7 套测评题库（cognitive 80 / mbti 80 / bigfive 50 / eq 50 / phq9 9 / gad7 7 / pss 10，共 286 题）
│   ├── db/
│   │   ├── schema.ts            # Drizzle ORM 16 张表结构定义（含 user_feedbacks）
│   │   ├── bootstrap.ts         # 幂等建表 SQL
│   │   ├── index.ts             # PGlite / PostgreSQL 自动适配连接池与增量补种
│   │   └── seed.ts / seed-cli.ts# 幂等初始化种子数据
│   └── lib/
│       ├── scoring/             # 确定性计分引擎（cognitive / eq + bigfive / mbti / screening / composite）
│       ├── psychometrics/       # 确定性种子洗牌 (shuffle.ts) 与 N≥30 实证统计引擎 (stats.ts)
│       ├── ai/                  # OpenAI 兼容封装、Zod 校验、后置安全护栏、限流与 8 段式规则降级
│       ├── sections.ts          # 三大主题板块与首页热门排序单一数据源
│       ├── version.ts           # 全局平台版本常量（v2.2.2）
│       ├── auth.ts / password.ts# scrypt 密码哈希与 HMAC-SHA256 Cookie 鉴权
│       ├── queries.ts           # 只读查询、答题零剧透脱敏与实时样本统计
│       └── admin-versioning.ts  # 题库/计分更新自动版本递增工具
├── tests/
│   ├── scoring.test.ts          # 核心计分引擎单元测试
│   ├── db-api-flow.test.ts      # PGlite 全链路集成测试（含 7 套初始化、无损升级、反馈写入、PHQ-9 预警）
│   ├── v21-features.test.ts     # v2.1 筛查、洗牌、AI 护栏、限流与 N≥30 统计单元测试
│   ├── v22-features.test.ts     # v2.2 大五人格 IPIP-50、MBTI 中间极与全局一致性测试
│   └── composite-profile.test.ts# 跨测评每项评分与综合评价引擎单元测试
├── CHANGELOG.md                 # 版本更新日志
└── README.md                    # 项目总览与使用说明
```

---

## 四、16 张数据表说明（`src/db/schema.ts`）

| 表名 | 核心用途 |
|---|---|
| `users` | 注册用户与管理员账号（含密码哈希与隐私保留设置） |
| `tests` | 测评主表（slug、分类、科学证据等级、当前活跃版本） |
| `test_versions` | 测评版本快照与计分配置（`scoringConfig`），保障历史追溯 |
| `test_dimensions` | 各版本维度定义与低/中/高区间基础解释文案 |
| `questions` | 题干、维度归属、作答模式、视觉刺激 JSON、反向计分与解析 |
| `question_options` | 选项标签、分值权重、双极标签（E/I 等）与正误标示 |
| `test_sessions` | 测评会话状态（`in_progress` / `completed`）、断点页码与总用时 |
| `user_answers` | 单题选答记录与单题反应耗时（毫秒） |
| `test_results` | 确定性计算出的维度分、难度分解、筛查汇总、计时统计与科学边界说明 |
| `psychometric_evidence` | 开发者、授权状态、Alpha/Omega、五项效度与常模信息矩阵 |
| `research_references` | 关联权威学术文献及 DOI/URL |
| `ai_reports` | 缓存的 8 段式报告内容、模型来源、护栏状态及安全提示 |
| `consent_records` | 每次开测留存的隐私同意记录（零阻力默认记录，不阻断开测） |
| `user_favorites` | 用户/匿名访客收藏的测评 |
| `admin_audit_logs` | 后台题库、证据与版本变更审计日志 |
| `user_feedbacks` | 用户对报告符合度、题量体感、流畅度及文字建议的一对一会话反馈 |

---

## 五、环境变量配置（`.env`）

复制 `.env.example` 为 `.env`：

```dotenv
# 不填 DATABASE_URL 时默认使用本地 PGlite 持久化到 ./data/pgdata
# DATABASE_URL=postgres://postgres:password@localhost:5432/mindscope
PGLITE_DATA_DIR=./data/pgdata

# 会话与匿名 Cookie HMAC 签名密钥（线上务必替换为 32 位以上随机密钥）
AUTH_SECRET=mindscope-local-dev-secret-change-in-production-2026

# 可选：OpenAI 兼容接口（不配置、超时或未通过安全护栏时自动降级为确定性规则引擎）
# AI_API_KEY=sk-...
# AI_BASE_URL=https://api.openai.com/v1
# AI_MODEL=gpt-4o-mini

# 本地开发初始化管理员演示账号（生产环境请修改默认口令）
ADMIN_EMAIL=admin@mindscope.local
ADMIN_PASSWORD=MindScopeAdmin2026!
```

---

## 六、本地运行与质量门禁（PGlite 零外部数据库）

```bash
# 1. 安装依赖
pnpm install

# 2. 初始化建表并写入 7 套测评（286 题）及默认管理员（支持旧库无损增量补种与升级）
pnpm db:seed

# 3. 运行题库静态质量门禁、类型检查、ESLint、单元测试与生产构建
pnpm lint:bank
pnpm typecheck
pnpm lint
pnpm test
pnpm build

# 4. 启动本地服务
pnpm dev
```

---

## 七、线上 PostgreSQL + Vercel / Docker 部署指南

1. **独立 PostgreSQL 数据库**：在托管平台（Neon / Supabase / RDS）创建 PostgreSQL 实例并设置 `DATABASE_URL`。
2. **首次初始化表结构与题库**：配置好 `DATABASE_URL` 后执行一次 `pnpm db:seed`（`src/db/index.ts` 启动时亦会自动检查建表并在缺失新增测评时自动执行幂等补种）。
3. **Vercel 部署**：导入仓库，填入 `DATABASE_URL`、`AUTH_SECRET`、`ADMIN_EMAIL`、`ADMIN_PASSWORD` 及可选 `AI_API_KEY` 环境变量即可部署。
4. **Docker 自托管部署**：使用 Node 20+ 基础镜像执行 `pnpm install --frozen-lockfile && pnpm build`，运行 `pnpm start`（监听 3000 端口）。

---

## 八、尚未完成实证验证的说明

平台全部 7 套测评的未验证项目、N ≥ 30 样本探索门槛及未来校验路线已统一登记在 [未验证心理测量学清单](./docs/psychometric-unverified-checklist.md)，并与 `/science` 页面及 `/about` 页面保持完全一致口径。

---

## 支持 / 捐助

在线参考地址：https://mindscope.nathan.qzz.io

如果这个项目对你有帮助，欢迎扫码支持，谢谢！

<img src="assets/wechat-pay.jpg" alt="微信支付收款码" width="300">
