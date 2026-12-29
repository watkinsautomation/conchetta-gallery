import { expect, test, type Page } from '@playwright/test'
import { vercelStegaDecode } from '@vercel/stega'
import { allowlist } from './editability.allowlist'

/**
 * Proves the hard requirement: everything a visitor can see resolves to a
 * Sanity document and field in edit mode (Draft Mode). Text must carry stega;
 * images, numbers, presets, controls and 3D hit targets must carry data-sanity.
 */

const secret = process.env.EDITABILITY_TEST_SECRET
const routes = [
  '/',
  '/shop',
  '/work/placeholder-work',
  '/about',
  '/commissions',
  '/contact',
  '/contact?work=placeholder-work',
  '/shipping',
  '/checkout/success',
  '/checkout/cancelled',
  '/this-page-does-not-exist',
]

type Found = {
  kind: 'text' | 'media' | 'control' | 'hitTarget'
  tag: string
  text: string
  attr: string | null
}

async function enableEditMode(page: Page, to: string) {
  const res = await page.goto(`/api/draft-mode/test-enable?secret=${encodeURIComponent(secret ?? '')}&to=${encodeURIComponent(to)}`)
  expect(res?.status(), 'test switch for Draft Mode must answer').toBeLessThan(400)
}

async function collect(page: Page): Promise<Found[]> {
  return page.evaluate(() => {
    const out: { kind: 'text' | 'media' | 'control' | 'hitTarget'; tag: string; text: string; attr: string | null }[] = []
    const skip = (el: Element | null) =>
      !el || Boolean(el.closest('script,style,noscript,template,sanity-visual-editing,next-route-announcer,[data-sanity-overlay]'))
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0
    }
    const attrOf = (el: Element) => el.closest('[data-sanity]')?.getAttribute('data-sanity') ?? null

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement
      const raw = n.textContent ?? ''
      if (!el || skip(el) || !raw.trim() || !visible(el)) continue
      if (el.closest('.sr-only') && !el.matches(':focus')) continue
      out.push({ kind: 'text', tag: el.tagName.toLowerCase(), text: raw, attr: attrOf(el) })
    }
    for (const el of Array.from(document.querySelectorAll('img,video,picture,svg[role="img"]'))) {
      if (skip(el) || !visible(el)) continue
      out.push({ kind: 'media', tag: el.tagName.toLowerCase(), text: el.getAttribute('alt') ?? '', attr: attrOf(el) })
    }
    for (const el of Array.from(document.querySelectorAll('a[href],button,input,select,textarea'))) {
      if (skip(el) || !visible(el)) continue
      out.push({ kind: 'control', tag: el.tagName.toLowerCase(), text: el.textContent ?? el.getAttribute('aria-label') ?? '', attr: attrOf(el) })
    }
    for (const el of Array.from(document.querySelectorAll('[data-hit-target]'))) {
      out.push({ kind: 'hitTarget', tag: el.getAttribute('data-hit-target') ?? '', text: '', attr: el.getAttribute('data-sanity') })
    }
    return out
  })
}

function resolves(item: Found): boolean {
  const decoded = vercelStegaDecode(item.text) as { origin?: string; href?: string } | undefined
  if (decoded?.href && /[?&;]id=|\/intent\/edit\/id=/.test(decoded.href) && /path=/.test(decoded.href)) return true
  if (item.attr && /id=/.test(item.attr) && /path=/.test(item.attr)) return true
  return false
}

const clean = (s: string) => s.replace(/[\u200B-\u200D\uFEFF\u2060-\u2064]/g, '').trim()

test.describe('editability', () => {
  test.skip(!secret, 'EDITABILITY_TEST_SECRET is not set')

  for (const route of routes) {
    test(`everything visible on ${route} opens a Sanity field`, async ({ page }) => {
      await enableEditMode(page, route)
      await page.waitForLoadState('networkidle')
      // Wait for the 3D plinths to mount and their hit targets to be placed.
      await page.waitForTimeout(1500)
      const found = await collect(page)
      expect(found.length, 'the page should show something').toBeGreaterThan(0)

      const failures = found.filter((f) => !resolves(f) && !allowlist.some((a) => a.match.test(clean(f.text))))
      expect(failures.map((f) => `${f.kind} <${f.tag}> "${clean(f.text).slice(0, 60)}"`), 'not editable').toEqual([])

      // Each WebGL canvas needs DOM hit targets so the editor can click 3D objects.
      const canvases = await page.locator('canvas').count()
      const targets = found.filter((f) => f.kind === 'hitTarget')
      expect(targets.length).toBeGreaterThanOrEqual(canvases)
      for (const t of targets) expect(t.attr, `hit target ${t.tag} carries data-sanity`).toMatch(/path=/)
    })
  }

  test('the four stage 1 elements open the right fields', async ({ page }) => {
    await enableEditMode(page, '/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1500)

    const title = await page.locator('h3').first().textContent()
    const decoded = vercelStegaDecode(title ?? '') as { href?: string } | undefined
    expect(decodeURIComponent(decoded?.href ?? ''), 'work title').toMatch(/type=work.*path=title|path=title.*type=work/)

    const img = await page.locator('figure img').first().getAttribute('data-sanity')
    expect(img, 'work photo').toMatch(/path=mainImage/)

    const price = await page.locator('figcaption .tabular-nums').first().getAttribute('data-sanity')
    expect(price, 'work price').toMatch(/path=price/)

    const plinth = await page.locator('[data-hit-target="plinth"]').first()
    expect(await plinth.getAttribute('data-sanity'), 'plinth').toMatch(/path=rooms\[_key=="?[\w]+"?\]\.plinth|path=rooms%5B/)
    const box = await plinth.boundingBox()
    expect(box && box.width > 10 && box.height > 10, 'plinth hit target covers the 3D plinth').toBeTruthy()
  })

  test('visitors get no editing markup or stega', async ({ page }) => {
    const res = await page.goto('/')
    const html = await page.content()
    expect(html).not.toMatch(/data-sanity=/)
    expect(html).not.toMatch(/[\u200B-\u200D\uFEFF]{4,}/)
    expect(res?.status()).toBeLessThan(500)
  })
})
