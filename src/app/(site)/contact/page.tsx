import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { stegaClean } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import { CONTACT_QUERY, SITE_CHROME_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { InquiryForm, type FormText } from '@/components/forms/inquiry-form'
import { formAttrs } from '@/components/form-attrs'
import { textAttr } from '@/components/text-attr'
import { AddTarget } from '@/components/add-target'

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY, stega: false })
  return { title: data?.text?.contactHeading ?? undefined }
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ work?: string }> }) {
  const { isEnabled: editing } = await draftMode()
  const { work } = await searchParams
  const [{ data: chrome }, { data: contact }] = await Promise.all([sanityFetch({ query: SITE_CHROME_QUERY }), sanityFetch({ query: CONTACT_QUERY })])
  const text = (chrome?.text ?? {}) as FormText & Record<string, string | null | undefined>
  const safeWork = work && /^[a-z0-9-]{1,80}$/.test(work) ? work : undefined
  return (
    <section className="mx-auto max-w-3xl px-6 py-12 md:px-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">{text.contactHeading}</h1>
      {text.contactIntro ? (
        <p className="mt-4 text-lg text-[var(--ink-soft)]">{text.contactIntro}</p>
      ) : (
        <AddTarget label={text.editAddPrompt} attr={textAttr(editing, 'contactIntro')} className="mt-4" />
      )}
      <div className="mt-10">
        <InquiryForm
          type="inquiry"
          text={text}
          attrs={{
            ...formAttrs(editing),
            subjects: editAttr(editing, { id: 'siteSettings', type: 'siteSettings', path: 'contactSubjects' }),
          }}
          subjects={(contact?.contactSubjects ?? []).filter(Boolean).map((s) => stegaClean(s))}
          work={safeWork}
        />
      </div>
    </section>
  )
}
