import fs from "node:fs";
import { defineConfig } from "@playwright/test";

const useSystemChrome =
  !process.env.CI && fs.existsSync("/usr/bin/google-chrome");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
    ...(useSystemChrome ? { channel: "chrome" } : {}),
  },
  webServer: [
    {
      command: "npm --prefix server run start",
      url: "http://127.0.0.1:4000/api/v1/health",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
      env: {
        ...process.env,
        NODE_ENV: "test",
      },
    },
    {
      command: "npx --prefix frontend vite --port 3000 --strictPort --no-open",
      url: "http://127.0.0.1:3000",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
