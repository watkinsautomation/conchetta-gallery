import { defineArrayMember, defineField, defineType } from 'sanity'
import { UserIcon } from '@sanity/icons/User'
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import { ComposeIcon } from '@sanity/icons/Compose'

const richText = (name: string, title?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({ type: 'block' })],
  })

export const processStory = defineType({
  name: 'processStory',
  title: 'Process story',
  type: 'document',
  icon: BulbOutlineIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'image', type: 'accessibleImage' }),
    defineField({
      name: 'video',
      title: 'Short film (optional)',
      type: 'file',
      options: { accept: 'video/mp4,video/webm' },
      fields: [defineField({ name: 'poster', title: 'Picture shown before it plays', type: 'accessibleImage' })],
    }),
    richText('text'),
    defineField({
      name: 'relatedWorks',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'work' }] })],
    }),
  ],
})

export const about = defineType({
  name: 'about',
  title: 'About',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    richText('statement', 'Artist statement'),
    richText('bio', 'Short bio'),
    defineField({ name: 'portrait', title: 'Photo of the artist', type: 'accessibleImage' }),
    defineField({
      name: 'studioPhotos',
      title: 'Studio photos',
      type: 'array',
      of: [defineArrayMember({ type: 'accessibleImage' })],
    }),
    defineField({
      name: 'cv',
      title: 'CV',
      type: 'array',
      description: 'Only entries marked as confirmed are shown.',
      of: [defineArrayMember({ type: 'cvEntry' })],
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'About' }) },
})

export const commissions = defineType({
  name: 'commissions',
  title: 'Commissions',
  type: 'document',
  icon: ComposeIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    richText('intro', 'Introduction'),
    defineField({ name: 'steps', type: 'array', of: [defineArrayMember({ type: 'commissionStep' })] }),
    defineField({ name: 'startingPrice', title: 'Starting price (US dollars)', type: 'number' }),
    defineField({ name: 'depositPercent', title: 'Deposit (% of the price)', type: 'number', validation: (r) => r.min(0).max(100) }),
    defineField({ name: 'typicalTime', title: 'Usual time to make', type: 'string', description: 'For example "about 6 weeks".' }),
    defineField({
      name: 'formFields',
      title: 'Questions on the commission form',
      type: 'array',
      of: [defineArrayMember({ type: 'formField' })],
    }),
    defineField({ name: 'successMessage', title: 'Message after sending', type: 'text', rows: 2 }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Commissions' }) },
})

export const event = defineType({
  name: 'event',
  title: 'Open studio date',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'start', type: 'datetime', validation: (r) => r.required() }),
    defineField({
      name: 'end',
      type: 'datetime',
      validation: (r) =>
        r.custom((end, ctx) => {
          const start = (ctx.document as { start?: string } | undefined)?.start
          if (start && end && new Date(end) < new Date(start)) return 'The end must be after the start.'
          return true
        }),
    }),
    defineField({ name: 'place', type: 'string' }),
    defineField({ name: 'note', type: 'text', rows: 2 }),
  ],
})

export const policyPage = defineType({
  name: 'policyPage',
  title: 'Policy or info page',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      options: { source: 'title' },
      validation: (r) => r.required(),
    }),
    richText('body', 'Text'),
    defineField({ name: 'effectiveDate', title: 'In effect from', type: 'date' }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
})
