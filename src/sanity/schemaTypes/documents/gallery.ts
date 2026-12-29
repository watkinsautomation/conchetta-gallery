import { defineArrayMember, defineField, defineType } from 'sanity'
import { HomeIcon } from '@sanity/icons/Home'
import { roomTypes } from '../objects/rooms'

export const gallery = defineType({
  name: 'gallery',
  title: 'Gallery walk',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'rooms',
      title: 'Rooms, in walking order',
      type: 'array',
      description: 'Drag rooms to change the order. Hide a room instead of deleting it if you may want it back.',
      of: roomTypes.map((t) => defineArrayMember({ type: t.name })),
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Gallery walk' }) },
})
