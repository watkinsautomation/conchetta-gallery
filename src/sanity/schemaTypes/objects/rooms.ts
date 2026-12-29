import { defineArrayMember, defineField, defineType } from 'sanity'
import { BlockElementIcon } from '@sanity/icons/BlockElement'
import { roomFields, roomGroups } from '../shared/room-fields'

const intro = defineField({
  name: 'intro',
  title: 'Short introduction (optional)',
  type: 'text',
  rows: 3,
  group: 'content',
})

const worksField = defineField({
  name: 'works',
  title: 'Works in this room',
  type: 'array',
  group: 'content',
  description: 'Drag to change the order.',
  of: [defineArrayMember({ type: 'reference', to: [{ type: 'work' }] })],
  validation: (r) => r.unique().error('Each work can appear only once in a room.'),
})

function room(name: string, title: string, extra: ReturnType<typeof defineField>[] = []) {
  return defineType({
    name,
    title,
    type: 'object',
    icon: BlockElementIcon,
    groups: roomGroups,
    fields: [...roomFields(), intro, ...extra],
    preview: {
      select: { title: 'title', hidden: 'hidden' },
      prepare: ({ title, hidden }) => ({
        title: title || titleFallback(name),
        subtitle: `${titleFallback(name)}${hidden ? ' (hidden)' : ''}`,
      }),
    },
  })
}

function titleFallback(name: string) {
  return roomTitles[name] ?? name
}

const roomTitles: Record<string, string> = {
  arrivalRoom: 'Arrival',
  selectedWorksRoom: 'Selected works',
  processRoom: 'Material and process',
  studioRoom: 'Studio and about',
  availableRoom: 'Available now',
  commissionsRoom: 'Commissions',
  contactRoom: 'Contact and visit',
}

export const arrivalRoom = room('arrivalRoom', 'Arrival', [
  defineField({
    name: 'featuredWork',
    title: 'The piece people see first',
    type: 'reference',
    to: [{ type: 'work' }],
    group: 'content',
  }),
])
export const selectedWorksRoom = room('selectedWorksRoom', 'Selected works', [worksField])
export const processRoom = room('processRoom', 'Material and process', [
  defineField({
    name: 'stories',
    title: 'Process stories',
    type: 'array',
    group: 'content',
    of: [defineArrayMember({ type: 'reference', to: [{ type: 'processStory' }] })],
  }),
])
export const studioRoom = room('studioRoom', 'Studio and about')
export const availableRoom = room('availableRoom', 'Available now', [worksField])
export const commissionsRoom = room('commissionsRoom', 'Commissions')
export const contactRoom = room('contactRoom', 'Contact and visit')

export const roomTypes = [arrivalRoom, selectedWorksRoom, processRoom, studioRoom, availableRoom, commissionsRoom, contactRoom]
