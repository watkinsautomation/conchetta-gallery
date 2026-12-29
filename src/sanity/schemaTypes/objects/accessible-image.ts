import { defineField, defineType } from 'sanity'
import { ImageIcon } from '@sanity/icons/Image'

export const accessibleImage = defineType({
  name: 'accessibleImage',
  title: 'Photo',
  type: 'image',
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Describe the photo',
      type: 'string',
      description: 'For people who cannot see it, e.g. "Round copper pendant with blue and green enamel, held in a hand".',
      validation: (rule) =>
        rule.custom((alt, ctx) => {
          const parent = ctx.parent as { asset?: unknown } | undefined
          if (parent?.asset && !alt) return 'Add a short description of the photo so everyone can enjoy it.'
          return true
        }),
    }),
    defineField({
      name: 'role',
      title: 'What does this photo show?',
      type: 'string',
      options: {
        list: [
          { title: 'Front', value: 'front' },
          { title: 'Back', value: 'back' },
          { title: 'Close-up detail', value: 'detail' },
          { title: 'Worn or in a room', value: 'inSitu' },
          { title: 'Beside something for scale', value: 'scale' },
          { title: 'In the studio', value: 'studio' },
        ],
      },
    }),
    defineField({ name: 'caption', title: 'Caption (optional)', type: 'string' }),
  ],
})
