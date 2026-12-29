import { defineField, defineType } from 'sanity'
import { TagIcon } from '@sanity/icons/Tag'
import { StackIcon } from '@sanity/icons/Stack'

export const category = defineType({
  name: 'category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'description', type: 'text', rows: 2 }),
  ],
})

export const series = defineType({
  name: 'series',
  type: 'document',
  icon: StackIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'description', type: 'text', rows: 3 }),
  ],
})
