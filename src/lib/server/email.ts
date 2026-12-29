import 'server-only'
import { Resend } from 'resend'

export type MailResult = { ok: true } | { ok: false; reason: 'not-configured' | 'rejected' }

/** Sends a form message to the shop's inbox. Success only when Resend accepts it. */
export async function sendToShop({ to, replyTo, subject, text }: { to: string; replyTo: string; subject: string; text: string }): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  if (!key || !from) return { ok: false, reason: 'not-configured' }
  const resend = new Resend(key)
  const { error } = await resend.emails.send({ from, to, replyTo, subject, text })
  return error ? { ok: false, reason: 'rejected' } : { ok: true }
}
