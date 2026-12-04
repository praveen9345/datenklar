import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const systemHeadlessShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (fs.existsSync(systemHeadlessShell) ? systemHeadlessShell : undefined);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/de',
    reuseExistingServer: true,
    timeout: 30000,
  },
});
