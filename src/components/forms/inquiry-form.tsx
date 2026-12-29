'use client'

import { useState, type FormEvent } from 'react'

export type FormText = {
  formName?: string | null
  formEmail?: string | null
  formSubject?: string | null
  formWork?: string | null
  formMessage?: string | null
  formSend?: string | null
  formSending?: string | null
  formSuccess?: string | null
  formError?: string | null
  formRequired?: string | null
  formInvalidEmail?: string | null
}

export type ExtraField = { _key: string; key?: string | null; label?: string | null; help?: string | null; placeholder?: string | null; options?: string[] | null; required?: boolean | null }

type Attrs = Partial<Record<keyof FormText | 'subjects' | 'success', string | undefined>> & { extra?: Record<string, string | undefined> }

/**
 * One form for inquiries and commissions. Confirms success only after the
 * server says the email was accepted.
 */
export function InquiryForm({
  type,
  text,
  attrs = {},
  subjects = [],
  work,
  extraFields = [],
  successMessage,
}: {
  type: 'inquiry' | 'commission'
  text: FormText
  attrs?: Attrs
  subjects?: string[]
  work?: string
  extraFields?: ExtraField[]
  successMessage?: string | null
}) {
  const [startedAt] = useState(() => Date.now())
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, 'required' | 'email'>>({})

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const extra: Record<string, string> = {}
    for (const f of extraFields) if (f.key) extra[f.label ?? f.key] = String(data.get(`extra-${f.key}`) ?? '')
    setState('sending')
    setErrors({})
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name: data.get('name'),
          email: data.get('email'),
          subject: data.get('subject'),
          work: data.get('work'),
          message: data.get('message'),
          website: data.get('website'),
          extra,
          startedAt,
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, 'required' | 'email'> }
      if (res.ok && json.ok) return setState('sent')
      if (json.errors) setErrors(json.errors)
      setState('error')
    } catch {
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <p role="status" className="rounded border border-[var(--wall-shadow)] p-4" data-sanity={successMessage ? attrs.success : attrs.formSuccess}>
        {successMessage ?? text.formSuccess}
      </p>
    )
  }

  const fieldError = (name: string) =>
    errors[name] ? (
      <span id={`${name}-error`} className="text-sm text-[var(--accent)]">
        {errors[name] === 'email' ? text.formInvalidEmail : text.formRequired}
      </span>
    ) : null
  const input = 'rounded border border-[var(--wall-shadow)] bg-transparent px-3 py-2'

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-xl gap-5">
      <label className="grid gap-1" data-sanity={attrs.formName}>
        <span>{text.formName}</span>
        <input name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby="name-error" className={input} />
        {fieldError('name')}
      </label>
      <label className="grid gap-1" data-sanity={attrs.formEmail}>
        <span>{text.formEmail}</span>
        <input name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby="email-error" className={input} />
        {fieldError('email')}
      </label>
      {type === 'inquiry' && subjects.length > 0 && (
        <label className="grid gap-1" data-sanity={attrs.subjects}>
          <span>{text.formSubject}</span>
          <select name="subject" className={input}>
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      )}
      {work && (
        <label className="grid gap-1" data-sanity={attrs.formWork}>
          <span>{text.formWork}</span>
          <input name="work" defaultValue={work} className={input} />
        </label>
      )}
      {extraFields.map((f) =>
        f.key && !['name', 'email', 'message'].includes(f.key) ? (
          <label key={f._key} className="grid gap-1" data-sanity={attrs.extra?.[f._key]}>
            <span>{f.label}</span>
            {f.options?.length ? (
              <select name={`extra-${f.key}`} className={input}>
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input name={`extra-${f.key}`} placeholder={f.placeholder ?? undefined} required={Boolean(f.required)} className={input} />
            )}
            {f.help && <span className="text-sm text-[var(--ink-soft)]">{f.help}</span>}
          </label>
        ) : null,
      )}
      <label className="grid gap-1" data-sanity={attrs.formMessage}>
        <span>{text.formMessage}</span>
        <textarea name="message" rows={6} required aria-invalid={Boolean(errors.message)} aria-describedby="message-error" className={input} />
        {fieldError('message')}
      </label>
      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state === 'error' && !Object.keys(errors).length && (
        <p role="alert" className="text-[var(--accent)]" data-sanity={attrs.formError}>
          {text.formError}
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'sending'}
        className="justify-self-start rounded-full bg-[var(--ink)] px-6 py-3 text-[var(--wall)] disabled:opacity-60"
        data-sanity={attrs.formSend}
      >
        {state === 'sending' ? text.formSending : text.formSend}
      </button>
    </form>
  )
}
