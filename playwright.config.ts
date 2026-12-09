import { defineConfig, devices } from "@playwright/test";

// PW_CHROME_CHANNEL=chrome uses an installed Google Chrome instead of the downloaded Chromium.
const channel = process.env.PW_CHROME_CHANNEL;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:5173",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) } }],
  webServer: [
    {
      // A throw-away database for every E2E run.
      command: "npm run start:e2e -w server",
      url: "http://localhost:3000/api/books",
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: "npm run dev -w client",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
