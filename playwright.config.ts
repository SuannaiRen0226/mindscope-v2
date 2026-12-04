import { defineConfig } from "@playwright/test";
// Stage 3: full anonymous flow — all 13 assessments end-to-end in a real
// browser, zero console errors. The production server is started by the
// config (reuseExistingServer when a dev already runs one); the DB must
// be seeded (457 questions) before running.
export default defineConfig({
  testDir: "./tests/e2e",
  // One assessment can take minutes (memory presenters are fixed 6 s,
  // cognitive 64 has 5 stimulus items); keep tests serial.
  timeout: 300_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npx next start -p 3000",
    url: "http://localhost:3000/api/tests",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
