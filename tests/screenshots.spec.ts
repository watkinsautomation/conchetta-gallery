import { test } from '@playwright/test'

// Screenshots at the three review widths, in edit mode, for the stage report.
const secret = process.env.EDITABILITY_TEST_SECRET
const widths = [390, 820, 1440]
const routes: [string, string][] = [
  ['home', '/'],
  ['not-found', '/this-page-does-not-exist'],
]

test.skip(!secret, 'EDITABILITY_TEST_SECRET is not set')

for (const width of widths) {
  test(`screenshots at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : width < 1000 ? 1180 : 900 })
    for (const [name, route] of routes) {
      await page.goto(`/api/draft-mode/test-enable?secret=${encodeURIComponent(secret ?? '')}&to=${encodeURIComponent(route)}`)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `screenshots/${name}-${width}.png`, fullPage: true })
    }
  })
}
