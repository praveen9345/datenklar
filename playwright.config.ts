import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const systemHeadlessShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumExecutablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (fs.existsSync(systemHeadlessShell) ? systemHeadlessShell : undefined);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: chromiumExecutablePath ? { executablePath: chromiumExecutablePath } : undefined,
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
    },
    {
      name: 'mobile-chrome',
      grep: /12-13, 18:|22:|23:|24:/,
      use: {
        ...devices['Pixel 7'],
        launchOptions: chromiumExecutablePath ? { executablePath: chromiumExecutablePath } : undefined,
      },
    },
    {
      name: 'mobile-safari',
      grep: /12-13, 18:|22:|23:|24:/,
      use: {
        ...devices['iPhone 14'],
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/de',
    reuseExistingServer: true,
    timeout: 30000,
  },
});
