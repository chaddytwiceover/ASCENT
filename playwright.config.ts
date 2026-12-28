import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "e2e",
  webServer: [
    { command: "npm run dev -- --port 5174", port: 5174 },
    // The installable build, for the offline test.
    {
      command: "npm run build && npx vite preview --port 4174 --strictPort",
      port: 4174,
    },
  ],
  use: {
    baseURL: "http://localhost:5174",
    launchOptions: {
      executablePath: ["/usr/bin/chromium", "/opt/pw-browsers/chromium"].find(
        (path) => existsSync(path),
      ),
    },
  },
});
