import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "e2e",
  webServer: { command: "npm run dev -- --port 5174", port: 5174 },
  use: {
    baseURL: "http://localhost:5174",
    launchOptions: {
      executablePath: ["/usr/bin/chromium", "/opt/pw-browsers/chromium"].find(
        (path) => existsSync(path),
      ),
    },
  },
});
