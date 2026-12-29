import { NextResponse, type NextRequest } from 'next/server'
import { freshClient } from '@/lib/server/sanity-write'
import { sendToShop } from '@/lib/server/email'

const MIN_FILL_MS = 3000
const email = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/

type Body = {
  type?: string
  name?: string
  email?: string
  subject?: string
  work?: string
  message?: string
  extra?: Record<string, string>
  website?: string // honeypot: people never see or fill this
  startedAt?: number
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

/** Inquiry and commission forms. Messages go to email only; nothing is stored. */
export async function POST(request: NextRequest) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 })
  }

  // Spam checks: a filled honeypot or an instant submit looks like a bot. Answer as if it worked.
  if (body.website || !body.startedAt || Date.now() - body.startedAt < MIN_FILL_MS) {
    return NextResponse.json({ ok: true })
  }

  const name = clip(body.name, 120)
  const from = clip(body.email, 200)
  const message = clip(body.message, 5000)
  const errors: Record<string, 'required' | 'email'> = {}
  if (!name) errors.name = 'required'
  if (!from) errors.email = 'required'
  else if (!email.test(from)) errors.email = 'email'
  if (!message) errors.message = 'required'
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  const settings = await freshClient.fetch<{ email?: string; siteName?: string } | null>(
    `*[_type == "siteSettings" && _id == "siteSettings"][0]{ email, siteName }`,
  )
  const to = process.env.INQUIRY_TO || settings?.email
  if (!to) return NextResponse.json({ ok: false, error: 'not-configured' }, { status: 503 })

  const kind = body.type === 'commission' ? 'Commission request' : 'Message'
  const work = clip(body.work, 120)
  const subject = clip(body.subject, 120)
  const extra = Object.entries(body.extra ?? {})
    .slice(0, 20)
    .map(([k, v]) => `${clip(k, 40)}: ${clip(v, 1000)}`)
    .join('\n')
  const lines = [`${kind} from the website`, `Name: ${name}`, `Email: ${from}`]
  if (subject) lines.push(`Subject: ${subject}`)
  if (work) lines.push(`Piece: ${work}`)
  if (extra) lines.push(extra)
  lines.push('', message)
  const text = lines.join('\n')

  const result = await sendToShop({
    to,
    replyTo: from,
    subject: `${kind}${work ? ` about ${work}` : ''}: ${name}`,
    text,
  })
  if (!result.ok) return NextResponse.json({ ok: false, error: result.reason }, { status: 502 })
  return NextResponse.json({ ok: true })
}
