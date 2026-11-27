import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const DEFAULT_WINDOWS_CHROME =
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const executablePath =
  process.env.PLAYWRIGHT_CHROME_PATH ||
  (fs.existsSync(DEFAULT_WINDOWS_CHROME) ? DEFAULT_WINDOWS_CHROME : undefined);

const PORT = Number(process.env.PW_PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: ["e2e/**/*.spec.ts", "a11y/**/*.spec.ts"],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  expect: {
    timeout: 12_000,
  },
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: BASE_URL,
    trace: "off",
    launchOptions: executablePath
      ? {
          executablePath,
          args: ["--no-sandbox", "--disable-dev-shm-usage"],
        }
      : undefined,
  },
  webServer: {
    command: `node "${path.join(__dirname, "scripts", "serve-static-out.mjs")}" --port ${PORT} --with-headers`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
