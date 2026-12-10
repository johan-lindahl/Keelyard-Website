import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:4173", browserName: "chromium" },
  webServer: {
    command: "node tests/serve.mjs 4173",
    url: "http://localhost:4173/CNAME",
    reuseExistingServer: true,
    stdout: "ignore",
    stderr: "ignore",
  },
});
