'use client'

import { useEffect, useRef, useState } from 'react'

type Entry = { id: string; label?: string | null; attr?: string }

/** A quiet index that jumps to any room, so nobody has to walk the whole gallery. */
export function RoomIndex({ heading, headingAttr, rooms }: { heading?: string | null; headingAttr?: string; rooms: Entry[] }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (rooms.length < 2) return null
  return (
    <div className="fixed bottom-5 left-5 z-40 text-[var(--ink)] md:bottom-8 md:left-8">
      {open && (
        <div ref={panel} id="room-index" className="mb-3 min-w-56 border border-[var(--line)] bg-[var(--wall-raised)]/95 p-5 shadow-2xl backdrop-blur">
          <ol className="grid gap-3">
            {rooms.map((r) => (
              <li key={r.id}>
                <a href={`#${r.id}`} onClick={() => setOpen(false)} className="font-[family-name:var(--font-display)] text-xl transition-colors hover:text-[var(--accent)]">
                  {r.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="room-index"
        onClick={() => setOpen((v) => !v)}
        data-sanity={headingAttr}
        className="label flex items-center gap-3 rounded-full border border-[var(--line)] bg-[var(--wall)]/80 px-4 py-2.5 backdrop-blur transition-colors hover:border-[var(--accent)]"
      >
        <span aria-hidden className="grid gap-[3px]">
          <span className="block h-px w-4 bg-current" />
          <span className="block h-px w-4 bg-current" />
          <span className="block h-px w-3 bg-current" />
        </span>
        {heading}
      </button>
    </div>
  )
}
