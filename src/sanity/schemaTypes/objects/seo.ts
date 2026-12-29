import { defineField, defineType } from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'Search and sharing',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: 'title',
      title: 'Title in search results',
      type: 'string',
      validation: (r) => r.max(60).warning('Search engines show about 60 characters.'),
    }),
    defineField({
      name: 'description',
      title: 'Description in search results',
      type: 'text',
      rows: 3,
      validation: (r) => r.max(155).warning('Search engines show about 155 characters.'),
    }),
    defineField({ name: 'image', title: 'Picture when shared', type: 'accessibleImage' }),
  ],
})
