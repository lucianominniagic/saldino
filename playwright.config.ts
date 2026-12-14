import { config } from "dotenv";
import { defineConfig, devices } from "@playwright/test";
import { requireE2eDatabaseUrl } from "./scripts/e2e-database";

config({ path: ".env.e2e" });

const databaseUrl = requireE2eDatabaseUrl(process.env.DATABASE_URL_E2E);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  workers: 1,
  expect: {
    timeout: 15_000,
  },
  use: {
    baseURL: "http://127.0.0.1:3100",
    acceptDownloads: true,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100/login",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl,
      SESSION_SECRET:
        process.env.SESSION_SECRET_E2E ?? "e2e-only-secret-not-for-production",
      ALLOW_REGISTRATION: process.env.ALLOW_REGISTRATION ?? "true",
      NEXT_DIST_DIR: ".next-e2e",
      NODE_ENV: "development",
    },
  },
});
