import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:4173", browserName: "chromium" },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1",
    url: "http://localhost:4173/CNAME",
    reuseExistingServer: true,
    stdout: "ignore",
    stderr: "ignore",
  },
});
