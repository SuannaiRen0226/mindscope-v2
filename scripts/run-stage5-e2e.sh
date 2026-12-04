#!/usr/bin/env bash
# MindScope V2.0 — run stage5.spec.ts against a disposable test database.
# The version-flow test clones + publishes a version; running it against
# the dev database churned the real bigfive history (v2.0.2-v2.0.9). This
# script creates a fresh mindscope_e2e database, migrates + seeds it, runs
# the isolated Playwright config (port 3100, test DB only), and drops the
# test database when the run passes. On failure the test DB is kept for
# debugging and its name is printed.
# Usage: npm run test:e2e:stage5   (requires `npm run build` first, the
# isolated config uses `next start`).
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .next/BUILD_ID ]; then
  echo "缺少生产构建（.next/BUILD_ID 不存在），请先运行 npm run build。" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

BASE_URL="${DATABASE_URL%%\?*}"
ADMIN_URL="${BASE_URL%/*}/postgres"
TEST_DB="mindscope_e2e"
TEST_URL="${BASE_URL%/*}/${TEST_DB}?schema=public"

echo "== 准备隔离测试库 ${TEST_DB}（真实库不受影响） =="
psql "$ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS ${TEST_DB}" -c "CREATE DATABASE ${TEST_DB}"
DATABASE_URL="$TEST_URL" npx prisma migrate deploy
DATABASE_URL="$TEST_URL" npx tsx prisma/seed.ts

export E2E_DATABASE_URL="$TEST_URL"
export DATABASE_URL="$TEST_URL"
export MINDSCOPE_E2E_ISOLATED_DB=1
# Auth.js builds post-login redirects from NEXTAUTH_URL (.env pins port
# 3000); without this override the isolated server on :3100 redirects the
# browser to :3000 after register/login and the test loses the session.
# The CSRF allow-list (src/lib/admin-pure.ts) reads the same variable,
# so it stays consistent with the isolated origin.
export NEXTAUTH_URL="http://localhost:3100"

echo "== 运行隔离 E2E（stage5.spec.ts，端口 3100） =="
set +e
npx playwright test --config playwright.isolated.config.ts
STATUS=$?
set -e

if [ "$STATUS" -eq 0 ]; then
  echo "== 通过，清理隔离测试库 ${TEST_DB} =="
  psql "$ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS ${TEST_DB}"
else
  echo "== 未通过，保留隔离测试库 ${TEST_DB} 供排查（真实库未动） ==" >&2
fi
exit "$STATUS"
