# MindScope V2.0 — README_STAGE1.md（阶段一）

> 阶段一范围：工程脚手架、数据库模型与 V1.2 缺陷清零迁移。
> 不包含：评分引擎（阶段二）、页面（阶段三）、AI/PDF/用户中心（阶段四）、管理后台（阶段五）。
> 原 V1.2 静态空间 `mindscope` 未被修改，可随时回退。

## 目录结构

```text
mindscope-v2/
├── prisma/
│   ├── schema.prisma          # 13 个模型：User / GuestSession / Test / TestVersion /
│   │                          #   TestDimension / Question / AssessmentSession /
│   │                          #   AnswerRecord / AssessmentResult / AIReport /
│   │                          #   PsychometricEvidence / ResearchReference /
│   │                          #   ConsentRecord / ResearchContribution（绝对脱敏）/
│   │                          #   AdminAuditLog
│   └── seed.ts                # 幂等种子：从 src/data/* 写入 v2.0.0 版本
├── src/
│   ├── psychometrics/
│   │   ├── types.ts           # 题库/作答/评分/证据统一契约（纯 TS）
│   │   └── linter.ts          # 题库静态质检门禁（纯 TS）
│   ├── data/                  # 迁移后的结构化题库（按测试拆分，10 文件 + index + references）
│   ├── lib/                   # db.ts（Prisma 单例）、env.ts（Zod 环境校验）
│   ├── components/svg-tasks/  # 参数化 SVG 图形题渲染器（基础组件）
│   └── app/                   # Next.js App Router；阶段一只含占位首页
├── tools/
│   ├── migrate-v12.py         # V1.2 → src/data/* 迁移脚本（含全部缺陷修复）
│   └── migration-report.json  # 迁移实测计数与修复清单
├── scripts/lint-bank.ts       # `npm run lint:bank` 入口
├── docker-compose.yml         # PostgreSQL 16 一键启库（本机无 Docker，见下）
├── CHANGELOG_STAGE1.md        # 迁移题数、每项缺陷修复、未完成/缺口清单
└── stage1-gates.log           # 真实门禁命令输出（见文末）
```

## 本地运行（阶段一）

### 前置条件

- Node.js 24、npm 10
- PostgreSQL 16（见下两种方式）

### 方式 A：Docker（推荐，部署文档用）

```bash
docker compose up -d db
```

### 方式 B：本机 apt 安装的 PostgreSQL（本次门禁实际采用）

本机没有 Docker 命令。已通过 `apt-get install -y postgresql-16` 安装，
并用以下命令启动与建库：

```bash
pg_ctlcluster 16 main start
su postgres -c "psql -c \"ALTER USER postgres PASSWORD 'postgres';\""
su postgres -c "psql -c 'CREATE DATABASE mindscope;'"
```

如需重启数据库：`pg_ctlcluster 16 main start`（若已在运行会提示）。

### 环境变量

```bash
cp .env.example .env   # 本地 .env 已按上述数据库填好
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mindscope?schema=public"
```

### 安装与门禁

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run lint:bank
npx tsc --noEmit
```

## 阶段一门禁结果

真实命令输出全文见 `stage1-gates.log`（2026-12-04 第二次完整运行，5 项全部通过）：

| 门禁 | 结果 |
|---|---|
| `npx prisma generate` | exit 0 — Generated Prisma Client v6.19.3 |
| `npx prisma migrate dev --name init` | exit 0 — 迁移 `20261204103057_init` 已应用，数据库同步 |
| `npx prisma db seed` | exit 0 — tests=10 versions=10 dimensions=66 questions=387 evidence=10 references=17 |
| `npm run lint:bank` | exit 0 — 0 errors，2 warnings（见下） |
| `npx tsc --noEmit` | exit 0 |

独立核对（psql 直查数据库，与 seed 输出一致）：

```text
tests | versions | dims | questions | evidence | refs
   10 |       10 |   66 |       387 |       10 |   17
bigfive 50, cognitive 96, critical 24, eq 34, hexaco 24,
learning 24, mbti 36, riasec 30, self 48, values 21
```

seed 幂等性：门禁完整跑过两次（第一次修 tsc 前、第二次修后），
两次 seed 后题数均为 387、参考文献 17，未翻倍。

linter 的 2 个 WARN（不阻塞门禁）：认知记忆题有两组重复题干
（「刚才屏幕上出现的数字序列，倒序排列是：」），原因是不同刺激
（不同数字序列）共用同一问法，属于合理情况，已记录在案。

### 本机环境变通（诚实记录）

1. **无 Docker**：本机没有 `docker` 命令。`docker-compose.yml` 已提供（部署用），
   本地门禁用 apt 安装的 PostgreSQL 16（`pg_ctlcluster 16 main`，数据库 `mindscope`）。
2. **Prisma 引擎下载被重置**：`npm install` 与 `prisma generate` 内置的 Node 下载
   在本机沙箱代理下对 `binaries.prisma.sh` 反复 ECONNRESET（`npm install` 因此失败两次）。
   解决：先 `npm install --ignore-scripts`（475 个包成功），再用 `curl` 直接下载
   引擎二进制（`libquery_engine.so.node`、`schema-engine`，commit
   `c2990dca591cba766e3b7ef5d9e8a84796e47ab7`，Prisma 6.19.3），
   存放于 `.prisma-engines/`（已加入 `.gitignore`），并通过
   `PRISMA_QUERY_ENGINE_LIBRARY` / `PRISMA_SCHEMA_ENGINE_BINARY` 环境变量指向它们。
   注意：Prisma 6 的客户端用 library 引擎，关键变量是
   `PRISMA_QUERY_ENGINE_LIBRARY`，只设 `PRISMA_QUERY_ENGINE_BINARY` 不生效。
   在网络正常的机器上 `npm install` 会自动下载引擎，这两个变量可以删除。
3. **Prisma 版本**：`package.json` 写的是 `^6.1.0`，实际解析为 6.19.3。
4. **第一次门禁的失败记录**（均已修复，见 `stage1-gates.log` 旧版与本说明）：
   第一次运行中 `prisma generate/migrate/seed` 因上述引擎下载失败（exit 1）；
   `lint:bank` 报 16 个 EQ 错误（linter 误把参考赋分题当作需要 `answer` 的单选题，
   已修正 linter 的 pts 校验）；`tsc` 报 seed.ts 的 Json 类型与 SvgTask 的 unknown
   类型错误（已修正）。第二次完整运行 5 项全部通过。

## 关键设计决策（阶段一已锁定）

- **版本不可变**：已发布且已有作答的 `TestVersion` 严禁原地修改题目或评分键；
  seed 与后续后台都必须克隆新版本号（seed 内含硬性拦截）。
- **绝对脱敏**：`ResearchContribution` 无 `userId`、`sessionId`、IP 或任何个人表外键。
- **计分与展示解耦**：题库只存原始题目与评分键；`scoring.ts` 在阶段二实现，
  本阶段不输出任何分数。
- **零虚构**：全部信度、效度、常模字段在无真实样本时写入「暂无经过验证的数据」。
