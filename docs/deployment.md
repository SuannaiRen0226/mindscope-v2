# MindScope V2.0 — 部署文档（Stage 5）

## 架构一览

- Next.js 15 App Router + React 19 + TypeScript `strict:true`，PostgreSQL 16 + Prisma 6。
- 匿名优先（HTTP-only 签名访客 Cookie）+ 可选邮箱登录（Auth.js v5 Credentials，scrypt 哈希）。
- AI 解读为服务端 OpenAI-Compatible 适配，未配 Key 时降级为本地规则报告（FALLBACK）。
- PDF 由服务端 Playwright 无头渲染，内嵌本地 Noto Sans CJK SC。

## 本地运行（开发机已有 PostgreSQL 16 时）

```bash
# 1. 启动数据库（apt 安装的本地 PostgreSQL 16）
pg_ctlcluster 16 main start
su postgres -c "psql -c \"ALTER USER postgres PASSWORD 'postgres';\""
su postgres -c "psql -c 'CREATE DATABASE mindscope;'"

# 2. 环境变量
cp .env.example .env   # 按需改 DATABASE_URL；NEXTAUTH_SECRET 用 openssl rand -base64 32 生成

# 3. 依赖、迁移、种子（db:seed 直接跑 tsx，不走 Prisma CLI 遥测，可离线）
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed        # 幂等；现行题库 387 题

# 4. 提权第一个管理员（先在 /account/register 注册该邮箱）
npx tsx scripts/promote-admin.ts admin@example.com

# 5. 启动
npm run dev            # 开发
npm run build && npm start   # 生产
```

## 本地运行（Docker PostgreSQL）

```bash
docker compose up -d db   # 见 docker-compose.yml（仅数据库服务，应用仍本地跑）
# .env 中 DATABASE_URL 保持 postgresql://postgres:postgres@localhost:5432/mindscope
npx prisma migrate deploy
npm run db:seed
npx tsx scripts/promote-admin.ts admin@example.com
npm run dev
```

> 注意：本机开发环境没有 Docker 命令时，改用上面 apt 安装的本地 PostgreSQL 16
>（阶段一已验证）。`docker-compose.yml` 只定义数据库服务，不打包应用镜像。

## 线上部署（VPS / 容器）

1. 准备 PostgreSQL 16（托管或自建），建库并记下连接串。
2. 在服务器上拉取仓库，复制 `.env.example` 为 `.env` 并填写：
   - `DATABASE_URL`（线上库连接串）
   - `NEXTAUTH_SECRET`（`openssl rand -base64 32` 生成，勿复用开发值）
   - `NEXTAUTH_URL`（线上域名，如 `https://mindscope.example.com`）
   - `GUEST_TOKEN_SECRET`（与 `NEXTAUTH_SECRET` 不同的随机值）
   - `AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL`（OpenAI-Compatible；留空则全部走规则解读 FALLBACK）
   - `CHECKPOINT_DISABLE=1`（离线/受限网络时必需）
3. `npm ci`（或 `npm install`）→ `npx prisma generate` → `npx prisma migrate deploy` → `npm run db:seed`。
4. 注册第一个管理员账号后，`npx tsx scripts/promote-admin.ts <email>` 提权。
5. `npm run build && npm start`（建议用 systemd / PM2 守护，监听 3000 端口，前置反向代理做 HTTPS）。
6. PDF 导出依赖 Playwright Chromium：部署机需装系统依赖（Debian/Ubuntu：`npx playwright install-deps chromium`）或复用构建期已装好的浏览器。

## 管理员安全须知

- 没有默认管理员账号，也没有默认管理员密码；前台注册一律为普通用户（Role USER）。
- 提权只能通过服务器上的 `scripts/promote-admin.ts <email>` 脚本完成。
- `/admin/**` 页面与 `/api/admin/**` 接口均在服务端校验 `session.user.role === "ADMIN"`，非管理员直接返回 403；写接口另做 Origin CSRF 校验。
- 审计日志在 `/admin/audit` 可查；不要把 `.env` 提交进仓库。

## 备份与恢复

- 定期备份 PostgreSQL（`pg_dump mindscope`）。题库与版本快照都在库里；恢复后跑 `npx prisma migrate deploy` 即可，不需要重跑 seed（seed 幂等，但已发布且有作答的版本会被跳过、不被改动）。
- 切勿用 `prisma migrate reset` / `db push --force-reset` 之类命令重置线上库：会清空题库与历史报告。
