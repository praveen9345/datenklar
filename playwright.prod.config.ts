import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Production-build e2e: serves dist/ WITH the production CSP from
// dist/_headers. Catches CSP-only failures local dev tests cannot see
// (2026-12-20 schematron incident). Run after `npm run build`.
const systemHeadlessShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumExecutablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (fs.existsSync(systemHeadlessShell) ? systemHeadlessShell : undefined);

export default defineConfig({
  testDir: './tests/e2e-prod',
  timeout: 120000,
  workers: 1,
  use: { baseURL: 'http://localhost:4174', headless: true },
  projects: [
    {
      name: 'chromium-prod-csp',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: chromiumExecutablePath
          ? { executablePath: chromiumExecutablePath }
          : undefined,
      },
    },
  ],
  webServer: {
    command: 'node scripts/serve-dist-csp.mjs',
    url: 'http://localhost:4174/de/',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
