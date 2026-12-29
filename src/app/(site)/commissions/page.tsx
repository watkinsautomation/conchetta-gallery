import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { sanityFetch } from '@/sanity/lib/live'
import { COMMISSIONS_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { Portable } from '@/components/portable'
import { InquiryForm, type ExtraField, type FormText } from '@/components/forms/inquiry-form'
import { formAttrs } from '@/components/form-attrs'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await sanityFetch({ query: COMMISSIONS_QUERY, stega: false })
  return { title: data?.heading ?? undefined }
}

export default async function CommissionsPage() {
  const { isEnabled: editing } = await draftMode()
  const [{ data }, { data: chrome }] = await Promise.all([sanityFetch({ query: COMMISSIONS_QUERY }), sanityFetch({ query: SITE_CHROME_QUERY })])
  if (!data) notFound()
  const c = (path: string) => editAttr(editing, { id: data._id, type: 'commissions', path })
  const text = (chrome?.text ?? {}) as FormText & Record<string, string | null | undefined>
  const fields = (data.formFields ?? []) as ExtraField[]
  return (
    <section className="mx-auto max-w-3xl px-6 py-12 md:px-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{data.heading}</h1>
      <Portable value={data.intro} className="mt-6 text-lg text-[var(--ink-soft)]" />
      {data.steps && data.steps.length > 0 && (
        <ol className="mt-10 grid gap-6" data-sanity={c('steps')}>
          {data.steps.map((s, i) => (
            <li key={s._key} className="grid grid-cols-[2rem_1fr] gap-3">
              <span aria-hidden="true" className="font-[family-name:var(--font-display)] text-2xl text-[var(--accent)]">
                {i + 1}
              </span>
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl">{s.title}</h2>
                {s.text && <p className="mt-1 text-[var(--ink-soft)]">{s.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
      <dl className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        {typeof data.startingPrice === 'number' && (
          <>
            <dt className="text-[var(--ink-soft)]">{text.commissionFrom}</dt>
            <dd data-sanity={c('startingPrice')}>{usd.format(data.startingPrice)}</dd>
          </>
        )}
        {typeof data.depositPercent === 'number' && (
          <>
            <dt className="text-[var(--ink-soft)]">{text.commissionDeposit}</dt>
            <dd data-sanity={c('depositPercent')}>{data.depositPercent}%</dd>
          </>
        )}
        {data.typicalTime && (
          <>
            <dt className="text-[var(--ink-soft)]">{text.commissionTime}</dt>
            <dd>{data.typicalTime}</dd>
          </>
        )}
      </dl>
      <div className="mt-12">
        <InquiryForm
          type="commission"
          text={text}
          attrs={{
            ...formAttrs(editing),
            success: c('successMessage'),
            extra: Object.fromEntries(fields.map((f) => [f._key, c(`formFields[_key=="${f._key}"]`)])),
          }}
          extraFields={fields}
          successMessage={data.successMessage}
        />
      </div>
    </section>
  )
}
