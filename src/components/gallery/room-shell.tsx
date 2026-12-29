import type { ReactNode } from 'react'
import { stegaClean } from 'next-sanity'
import { editAttr } from '@/sanity/lib/edit'
import type { GalleryRoom } from './types'

export function roomId(room: GalleryRoom) {
  return stegaClean(room.anchor) || room._key
}

export function roomAttr(editing: boolean, galleryId: string, room: GalleryRoom) {
  const base = `rooms[_key=="${room._key}"]`
  return (path = '') => editAttr(editing, { id: galleryId, type: 'gallery', path: `${base}${path}` })
}

/** The walls, light and accent of one room. Everything inside sits on this wall. */
export function RoomShell({
  room,
  attr,
  className = '',
  spot = true,
  children,
  ...rest
}: {
  room: GalleryRoom
  attr?: string
  className?: string
  spot?: boolean
  children: ReactNode
  'data-hscroll'?: boolean
  'data-room'?: string
}) {
  return (
    <section
      id={roomId(room)}
      aria-labelledby={`room-${room._key}`}
      data-wall={stegaClean(room.wallTone) || undefined}
      data-accent={stegaClean(room.accent) || undefined}
      data-light={stegaClean(room.lighting) || 'gallery'}
      data-sanity={attr}
      className={`${spot ? 'spotlight' : ''} grain relative overflow-hidden bg-[var(--wall)] text-[var(--ink)] ${className}`}
      {...rest}
    >
      {children}
    </section>
  )
}
