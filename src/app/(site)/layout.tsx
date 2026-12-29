import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { draftMode } from 'next/headers'
import { VisualEditing } from 'next-sanity/visual-editing'
import { stegaClean } from 'next-sanity'
import { sanityFetch, SanityLive } from '@/sanity/lib/live'
import { SITE_CHROME_QUERY, SITE_SEO_QUERY } from '@/sanity/lib/queries'
import { editAttr } from '@/sanity/lib/edit'
import { LiveDraftRefresh } from '@/components/live-draft-refresh'
import { MotionProvider } from '@/components/motion'
import { EditorBar } from '@/components/editor-bar'
import { SiteFooter } from '@/components/site-footer'

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await sanityFetch({ query: SITE_SEO_QUERY, stega: false })
  const name = data?.siteName ?? undefined
  return {
    title: { default: data?.seo?.title ?? name ?? '', template: name ? `%s | ${name}` : '%s' },
    description: data?.seo?.description ?? data?.positioning ?? undefined,
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { isEnabled: editing } = await draftMode()
  const { data } = await sanityFetch({ query: SITE_CHROME_QUERY })
  const text = data?.text
  const settings = data?.settings
  const t = (path: string) => editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path })
  const nav = [
    ['/shop', 'navShop'],
    ['/about', 'navAbout'],
    ['/commissions', 'navCommissions'],
    ['/contact', 'navContact'],
  ] as const

  return (
    <div
      data-wall={stegaClean(settings?.defaultWallTone) ?? 'night'}
      data-accent={stegaClean(settings?.defaultAccent) ?? 'copper'}
      className="min-h-screen bg-[var(--wall)] text-[var(--ink)]"
    >
      <MotionProvider editing={editing}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[var(--ink)] focus:px-3 focus:py-2 focus:text-[var(--wall)]"
        >
          {text?.skipToContent}
        </a>
        <header className="relative z-30 flex flex-wrap items-baseline justify-between gap-4 px-6 py-6 md:px-12 lg:px-[7vw]">
          <Link href="/" className="font-[family-name:var(--font-display)] text-2xl tracking-wide">
            {settings?.siteName}
          </Link>
          <nav aria-label="Main" className="label flex flex-wrap gap-x-6 gap-y-2 text-[var(--ink-soft)]">
            {nav.map(([href, key]) => (
              <Link key={href} href={href} className="transition-colors hover:text-[var(--ink)]" data-sanity={t(key)}>
                {text?.[key]}
              </Link>
            ))}
          </nav>
        </header>
        <main id="main">{children}</main>
        <SiteFooter settings={settings} text={text} editing={editing} />
        {editing && (
          <EditorBar
            previewLabel={text?.editPreviewToggle}
            calmLabel={text?.editCalmToggle}
            exitLabel={text?.editExitPreview}
            previewAttr={t('editPreviewToggle')}
            calmAttr={t('editCalmToggle')}
            exitAttr={t('editExitPreview')}
          />
        )}
      </MotionProvider>
      {editing ? (
        <>
          <LiveDraftRefresh />
          <VisualEditing />
        </>
      ) : (
        <SanityLive />
      )}
    </div>
  )
}
