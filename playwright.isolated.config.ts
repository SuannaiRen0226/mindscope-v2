// MindScope V2.0 — isolated E2E config for stage5.spec.ts (post-Stage 5).
// The version-flow test clones + publishes a version, which churns real
// version history when run against the dev database. This config runs the
// same spec against a disposable test database (mindscope_e2e) on port
// 3100, so the real bigfive history is never touched again.
// Run via:  npm run test:e2e:stage5   (scripts/run-stage5-e2e.sh sets up
// the test DB, runs this config, and drops the test DB on success).
// Do NOT point this config at the real DATABASE_URL.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "stage5.spec.ts",
  timeout: 300_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100/api/tests",
    // Never reuse a server that may be connected to the real database.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
