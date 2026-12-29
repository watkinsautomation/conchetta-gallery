import { chromium, type FullConfig } from '@playwright/test'

/**
 * When testing a protected Vercel preview, open its share link once so the
 * access cookie is saved and reused by every test (pages and API calls).
 */
export default async function globalSetup(config: FullConfig) {
  const share = process.env.VERCEL_SHARE_URL
  if (!share) return
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(share)
  await page.context().storageState({ path: config.projects[0]?.use.storageState as string })
  await browser.close()
}
