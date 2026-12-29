import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { AddTarget } from './add-target'

type Settings = {
  _id: string
  email?: string | null
  social?: { _key: string; label?: string | null; url?: string | null }[] | null
} | null | undefined

type Text = { footerNote?: string | null; editAddPrompt?: string | null } | null | undefined

export function SiteFooter({ settings, text, editing }: { settings: Settings; text: Text; editing: boolean }) {
  const s = (path: string) => editAttr(editing, { id: 'siteSettings', type: 'siteSettings', path })
  const email = stegaClean(settings?.email)
  return (
    <footer className="mt-24 flex flex-col gap-4 border-t border-[var(--wall-shadow)] px-6 py-10 text-sm text-[var(--ink-soft)] md:flex-row md:items-center md:justify-between md:px-12">
      {text?.footerNote ? <p>{text.footerNote}</p> : <AddTarget label={text?.editAddPrompt} attr={editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path: 'footerNote' })} />}
      <div className="flex flex-wrap gap-5">
        {email ? (
          <a href={`mailto:${email}`} data-sanity={s('email')} className="underline-offset-4 hover:underline">
            {settings?.email}
          </a>
        ) : (
          <AddTarget label={text?.editAddPrompt} attr={s('email')} />
        )}
        {settings?.social?.map((link) => (
          <a
            key={link._key}
            href={stegaClean(link.url) ?? undefined}
            rel="noopener"
            data-sanity={s(`social[_key=="${link._key}"].url`)}
            className="underline-offset-4 hover:underline"
          >
            {link.label}
          </a>
        ))}
      </div>
    </footer>
  )
}
