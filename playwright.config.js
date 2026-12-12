import { defineConfig, devices } from '@playwright/test';

const published = process.env.LAB_PUBLIC_URL;
const baseURL = published || 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './tests/browser', timeout: 40_000, workers: 2,
  use: {
    baseURL,
    ...(process.env.LAB_CHROME && { launchOptions: { executablePath: process.env.LAB_CHROME } })
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 950 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ],
  ...(published ? {} : { webServer: { command: 'node scripts/serve.mjs', url: baseURL, reuseExistingServer: !process.env.CI } })
});
