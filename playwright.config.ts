import { defineConfig } from "@playwright/test";

// Browser tests for the main flows. They need the app running with a database:
// start `pnpm dev`, then run `pnpm test:e2e`. Uses your installed Chrome.
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    channel: "chrome",
    trace: "retain-on-failure",
  },
});
