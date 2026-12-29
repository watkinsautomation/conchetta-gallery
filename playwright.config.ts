import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PORT || 3000)
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${port}`

const storageState = process.env.VERCEL_SHARE_URL ? '/tmp/playwright-vercel-state.json' : undefined

export default defineConfig({
  testDir: './tests',
  globalSetup: process.env.VERCEL_SHARE_URL ? './tests/global-setup.ts' : undefined,
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', storageState },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], storageState } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: `npm run start -- -p ${port}`, url: baseURL, reuseExistingServer: !process.env.CI, timeout: 120_000 },
})
