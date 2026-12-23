import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 420_000,
  expect: { timeout: 12_000 },
  workers: 2,
  reporter: [["list"], ["html", { outputFolder: "qa-report/playwright-report", open: "never" }], ["json", { outputFile: "qa-report/playwright-results.json" }]],
  outputDir: "qa-report/test-results",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3217", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: {
    command: "npm run dev:test -- --hostname 127.0.0.1 --port 3217",
    url: "http://127.0.0.1:3217",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { ALLOW_DEMO_LOGIN: "true", QA_NEXT_DIST_DIR: ".next-qa" },
  },
});
