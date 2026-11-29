import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:5197",
    headless: true,
    launchOptions: { channel: "msedge" },
  },
  webServer: {
    command: "npm.cmd run dev -- --host 127.0.0.1 --port 5197 --strictPort",
    url: "http://127.0.0.1:5197",
    reuseExistingServer: false,
  },
  reporter: "list",
});
