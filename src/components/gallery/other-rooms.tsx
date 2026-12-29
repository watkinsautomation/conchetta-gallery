import Link from 'next/link'
import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import { AddTarget } from '../add-target'
import { SanityImage } from '../sanity-image'
import { Portable } from '../portable'
import { WorkCard } from '../work-card'
import { RoomShell, roomAttr } from './room-shell'
import type { GalleryWork, ImageValue, RoomProps, Story } from './types'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function RoomHeading({ props, attr }: { props: RoomProps; attr: (p?: string) => string | undefined }) {
  const { room, text } = props
  return (
    <header className="max-w-2xl">
      <h2 id={`room-${room._key}`} className="font-[family-name:var(--font-display)] text-5xl leading-none font-light md:text-7xl">
        {room.title}
      </h2>
      {room.intro ? (
        <p className="mt-5 max-w-lg text-[var(--ink-soft)]">{room.intro}</p>
      ) : (
        <AddTarget label={text.editAddPrompt} attr={attr('.intro')} className="mt-5 max-w-lg" />
      )}
    </header>
  )
}

function MoreLink({ href, label, attr }: { href: string; label?: string | null; attr?: string }) {
  if (!label) return null
  return (
    <Link href={href} data-sanity={attr} className="label inline-block self-start border-b border-[var(--accent)] pb-1 transition-colors hover:text-[var(--accent)]">
      {label}
    </Link>
  )
}

const t = (editing: boolean, path: string) => editAttr(editing, { id: 'interfaceText', type: 'interfaceText', path })

/** Close-ups of the enamel surface, the kiln and the metalwork. */
export function ProcessRoom(props: RoomProps) {
  const { room, galleryId, text, editing } = props
  const g = roomAttr(editing, galleryId, room)
  const stories = (room.stories ?? []).filter((s): s is Story => Boolean(s))
  return (
    <RoomShell room={room} attr={g()} className="px-6 py-28 md:px-12 lg:px-[7vw]">
      <RoomHeading props={props} attr={g} />
      <div data-sanity={g('.stories')} className="mt-16 grid gap-20 md:mt-24">
        {stories.map((story, i) => {
          const s = (path: string) => editAttr(editing, { id: story._id, type: 'processStory', path })
          return (
            <article key={story._id} className={`grid items-center gap-8 md:grid-cols-[1.4fr_1fr] md:gap-16 ${i % 2 ? 'md:[&>*:first-child]:order-2 md:grid-cols-[1fr_1.4fr]' : ''}`}>
              <div className="overflow-hidden">
                {story.image?.asset ? (
                  <SanityImage image={story.image} attr={s('image')} sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[16/11] h-auto w-full object-cover" />
                ) : (
                  <AddTarget label={text.editAddPrompt} attr={s('image')} />
                )}
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-3xl font-light md:text-4xl">{story.title}</h3>
                <Portable value={story.text as object[] | null} className="mt-5 max-w-md text-[var(--ink-soft)]" />
              </div>
            </article>
          )
        })}
        {stories.length === 0 && <AddTarget label={text.editAddPrompt} attr={g('.stories')} />}
      </div>
    </RoomShell>
  )
}

type About = {
  _id: string
  heading?: string | null
  statement?: unknown[] | null
  portrait?: ImageValue
  studioPhotos?: ({ _key: string } & NonNullable<ImageValue>)[] | null
} | null | undefined

/** The studio: a portrait, the statement, and the room the work is made in. */
export function StudioRoom(props: RoomProps & { about: About }) {
  const { room, galleryId, text, editing, about } = props
  const g = roomAttr(editing, galleryId, room)
  const a = (path: string) => editAttr(editing, { id: 'about', type: 'about', path })
  const photo = about?.studioPhotos?.[0]
  return (
    <RoomShell room={room} attr={g()} className="px-6 py-28 md:px-12 lg:px-[7vw]">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div className="relative">
          {about?.portrait?.asset ? (
            <SanityImage image={about.portrait} attr={a('portrait')} sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5] h-auto w-full object-cover" />
          ) : (
            <AddTarget label={text.editAddPrompt} attr={a('portrait')} />
          )}
          {photo?.asset ? (
            <SanityImage
              image={photo}
              attr={a(`studioPhotos[_key=="${photo._key}"]`)}
              sizes="(min-width: 768px) 18vw, 45vw"
              className="absolute -right-6 -bottom-10 hidden aspect-[4/5] h-auto w-[42%] object-cover shadow-2xl md:block"
            />
          ) : null}
        </div>
        <div className="flex flex-col justify-center gap-8">
          <RoomHeading props={props} attr={g} />
          {about?.heading && <p className="font-[family-name:var(--font-display)] text-2xl italic md:text-3xl">{about.heading}</p>}
          <Portable value={about?.statement as object[] | null} className="max-w-lg text-[var(--ink-soft)]" />
          <MoreLink href="/about" label={text.navAbout} attr={t(editing, 'navAbout')} />
        </div>
      </div>
    </RoomShell>
  )
}

/** What can be bought today, with prices. */
export function AvailableRoom(props: RoomProps) {
  const { room, galleryId, text, editing } = props
  const g = roomAttr(editing, galleryId, room)
  const works = (room.works ?? []).filter((x): x is GalleryWork => Boolean(x))
  return (
    <RoomShell room={room} attr={g()} className="px-6 py-28 md:px-12 lg:px-[7vw]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <RoomHeading props={props} attr={g} />
        <MoreLink href="/shop" label={text.navShop} attr={t(editing, 'navShop')} />
      </div>
      <ul data-sanity={g('.works')} className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {works.map((work) => (
          <WorkCard key={work._id} work={work} text={text} editing={editing} />
        ))}
      </ul>
      {works.length === 0 && <AddTarget label={text.editAddPrompt} attr={g('.works')} className="mt-12" />}
    </RoomShell>
  )
}

type Commissions = {
  _id: string
  heading?: string | null
  intro?: unknown[] | null
  steps?: { _key: string; title?: string | null; text?: string | null }[] | null
  startingPrice?: number | null
  depositPercent?: number | null
  typicalTime?: string | null
} | null | undefined

/** How a commission works, where prices start, and the deposit. */
export function CommissionsRoom(props: RoomProps & { commissions: Commissions }) {
  const { room, galleryId, text, editing, commissions: c } = props
  const g = roomAttr(editing, galleryId, room)
  const a = (path: string) => editAttr(editing, { id: 'commissions', type: 'commissions', path })
  const facts = [
    typeof c?.startingPrice === 'number' && { key: 'start', label: text.commissionFrom, labelAttr: t(editing, 'commissionFrom'), value: usd.format(c.startingPrice), attr: a('startingPrice') },
    typeof c?.depositPercent === 'number' && { key: 'deposit', label: text.commissionDeposit, labelAttr: t(editing, 'commissionDeposit'), value: `${c.depositPercent}%`, attr: a('depositPercent') },
    c?.typicalTime && { key: 'time', label: text.commissionTime, labelAttr: t(editing, 'commissionTime'), value: c.typicalTime, attr: undefined },
  ].filter(Boolean) as { key: string; label?: string | null; labelAttr?: string; value: string; attr?: string }[]
  return (
    <RoomShell room={room} attr={g()} className="px-6 py-28 md:px-12 lg:px-[7vw]">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="flex flex-col gap-8">
          <RoomHeading props={props} attr={g} />
          {c?.heading && <p className="font-[family-name:var(--font-display)] text-2xl italic">{c.heading}</p>}
          <Portable value={c?.intro as object[] | null} className="max-w-md text-[var(--ink-soft)]" />
          <dl className="grid grid-cols-3 gap-6 border-t border-[var(--line)] pt-6">
            {facts.map((f) => (
              <div key={f.key}>
                <dt className="label text-[var(--ink-soft)]" data-sanity={f.labelAttr}>
                  {f.label}
                </dt>
                <dd className="mt-2 font-[family-name:var(--font-display)] text-2xl" data-sanity={f.attr}>
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
          <MoreLink href="/commissions" label={text.navCommissions} attr={t(editing, 'navCommissions')} />
        </div>
        <ol data-sanity={a('steps')} className="grid gap-px self-start bg-[var(--line)] sm:grid-cols-2">
          {(c?.steps ?? []).map((step, i) => (
            <li key={step._key} className="bg-[var(--wall)] p-8">
              <p className="font-[family-name:var(--font-display)] text-5xl font-light text-[var(--accent)]" aria-hidden>
                {i + 1}
              </p>
              <h3 className="mt-4 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </RoomShell>
  )
}

type Settings = {
  email?: string | null
  city?: string | null
  newsletterText?: string | null
  social?: { _key: string; label?: string | null; url?: string | null }[] | null
} | null | undefined

type Event = { _id: string; title?: string | null; start?: string | null; place?: string | null; note?: string | null }

/** Where to write, where to find the studio, and when it is open. */
export function ContactRoom(props: RoomProps & { settings: Settings; events: Event[] }) {
  const { room, galleryId, text, editing, settings, events } = props
  const g = roomAttr(editing, galleryId, room)
  const s = (path: string) => editAttr(editing, { id: 'siteSettings', type: 'siteSettings', path })
  const email = stegaClean(settings?.email)
  const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' })
  return (
    <RoomShell room={room} attr={g()} className="px-6 py-28 md:px-12 lg:px-[7vw]">
      <RoomHeading props={props} attr={g} />
      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          {email && (
            <a href={`mailto:${email}`} data-sanity={s('email')} className="font-[family-name:var(--font-display)] text-[clamp(1.6rem,4vw,3.2rem)] leading-tight break-words transition-colors hover:text-[var(--accent)]">
              {settings?.email}
            </a>
          )}
          <p className="label text-[var(--ink-soft)]" data-sanity={s('city')}>
            {settings?.city}
          </p>
          <ul className="flex flex-wrap gap-6">
            {settings?.social?.map((link) => (
              <li key={link._key}>
                <a href={stegaClean(link.url) ?? undefined} rel="noopener" data-sanity={s(`social[_key=="${link._key}"].url`)} className="label border-b border-[var(--line)] pb-1 hover:border-[var(--accent)]">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {settings?.newsletterText && <p className="max-w-sm text-[var(--ink-soft)]">{settings.newsletterText}</p>}
          <MoreLink href="/contact" label={text.navContact} attr={t(editing, 'navContact')} />
        </div>
        <ul className="grid content-start gap-6">
          {events.map((ev) => {
            const e = (path: string) => editAttr(editing, { id: ev._id, type: 'event', path })
            return (
              <li key={ev._id} className="border-t border-[var(--line)] pt-5">
                {ev.start && (
                  <p className="label text-[var(--accent)]" data-sanity={e('start')}>
                    {dateFmt.format(new Date(stegaClean(ev.start)))}
                  </p>
                )}
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl">{ev.title}</h3>
                {ev.place && <p className="text-sm text-[var(--ink-soft)]">{ev.place}</p>}
                {ev.note && <p className="mt-2 text-sm text-[var(--ink-soft)]">{ev.note}</p>}
              </li>
            )
          })}
        </ul>
      </div>
    </RoomShell>
  )
}
