import { defineField, defineType } from 'sanity'
import { LinkIcon } from '@sanity/icons/Link'

export const socialLink = defineType({
  name: 'socialLink',
  title: 'Social profile',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({ name: 'label', title: 'Name shown', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'url',
      title: 'Link',
      type: 'url',
      validation: (r) => r.required().uri({ scheme: ['https'] }).error('Paste the full link, starting with https://'),
    }),
  ],
})
