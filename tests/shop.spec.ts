import { expect, test } from '@playwright/test'

/**
 * Stage S gate: forms and checkout. Paths that need outside services skip with
 * a reason until those services are configured, so a skip is visible, never silent.
 */

const stripeReady = Boolean(process.env.STRIPE_SECRET_KEY)
const resendReady = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM)
const soldWorkId = process.env.TEST_SOLD_WORK_ID // a published work marked Sold
const availableWorkId = process.env.TEST_AVAILABLE_WORK_ID // a published, available work with a price

test.describe('inquiry form API', () => {
  test('rejects a message with missing fields and says which', async ({ request }) => {
    const res = await request.post('/api/inquiry', { data: { name: '', email: 'not-an-email', message: '', startedAt: Date.now() - 10_000 } })
    expect(res.status()).toBe(422)
    const json = await res.json()
    expect(json.errors).toEqual({ name: 'required', email: 'email', message: 'required' })
  })

  test('quietly drops a filled honeypot without sending', async ({ request }) => {
    const res = await request.post('/api/inquiry', {
      data: { name: 'Bot', email: 'bot@example.com', message: 'spam', website: 'http://spam', startedAt: Date.now() - 10_000 },
    })
    expect(res.status()).toBe(200)
  })

  test('quietly drops an instant submit', async ({ request }) => {
    const res = await request.post('/api/inquiry', { data: { name: 'Bot', email: 'bot@example.com', message: 'spam', startedAt: Date.now() } })
    expect(res.status()).toBe(200)
  })

  test('reports failure, not success, when email is not set up', async ({ request }) => {
    test.skip(resendReady, 'Resend is configured; the success test covers this route')
    const res = await request.post('/api/inquiry', { data: { name: 'Test', email: 'test@example.com', message: 'Hello', startedAt: Date.now() - 10_000 } })
    expect(res.ok()).toBeFalsy()
  })

  test('confirms success only after the email is accepted', async ({ request }) => {
    test.skip(!resendReady, 'needs RESEND_API_KEY and RESEND_FROM')
    const res = await request.post('/api/inquiry', {
      data: { name: 'Site test', email: 'delivered@resend.dev', message: 'Automated form test', startedAt: Date.now() - 10_000 },
    })
    expect(res.status()).toBe(200)
    expect((await res.json()).ok).toBe(true)
  })
})

test.describe('checkout', () => {
  test('refuses a made-up work id', async ({ request }) => {
    const res = await request.post('/api/checkout', { form: { workId: 'does-not-exist' }, maxRedirects: 0 })
    expect(res.status()).toBe(303)
    expect(res.headers().location).toMatch(/\/shop$/)
  })

  test('refuses a draft id', async ({ request }) => {
    const res = await request.post('/api/checkout', { form: { workId: 'drafts.abc' }, maxRedirects: 0 })
    expect(res.status()).toBe(303)
    expect(res.headers().location).toMatch(/\/shop$/)
  })

  test('a sold work can never be bought', async ({ request }) => {
    test.skip(!soldWorkId, 'needs TEST_SOLD_WORK_ID (a published work marked Sold)')
    const res = await request.post('/api/checkout', { form: { workId: soldWorkId! }, maxRedirects: 0 })
    expect(res.status()).toBe(303)
    expect(res.headers().location).toMatch(/error=1/)
    expect(res.headers().location).not.toMatch(/checkout\.stripe\.com/)
  })

  test('an available work goes to Stripe Checkout', async ({ request }) => {
    test.skip(!stripeReady || !availableWorkId, 'needs STRIPE_SECRET_KEY (test mode) and TEST_AVAILABLE_WORK_ID')
    const res = await request.post('/api/checkout', { form: { workId: availableWorkId! }, maxRedirects: 0 })
    expect(res.status()).toBe(303)
    expect(res.headers().location).toMatch(/^https:\/\/checkout\.stripe\.com\//)
  })

  test('the webhook refuses an unsigned call', async ({ request }) => {
    const res = await request.post('/api/stripe/webhook', { data: '{}' })
    expect(res.status()).toBe(400)
  })
})
