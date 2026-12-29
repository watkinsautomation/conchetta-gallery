import { defineField } from 'sanity'
import { accentColors, layouts, lightingMoods, plinthStyles, wallTones } from './presets'

export const roomGroups = [
  { name: 'content', title: 'What it says', default: true },
  { name: 'look', title: 'How it looks' },
]

// Fields every room has: its name, whether it is shown, and its look.
export function roomFields() {
  return [
    defineField({
      name: 'title',
      title: 'Room name',
      type: 'string',
      group: 'content',
      description: 'Shown as the room heading and in the room index.',
      validation: (rule) => rule.required().error('Give the room a name, for example "Selected works".'),
    }),
    defineField({
      name: 'anchor',
      title: 'Short link name',
      type: 'slug',
      group: 'content',
      description: 'Used in links that jump to this room, like theconchetta.com/#selected-works.',
      options: { source: (_doc, ctx) => (ctx.parent as { title?: string })?.title ?? '' },
    }),
    defineField({
      name: 'hidden',
      title: 'Hide this room from visitors?',
      type: 'boolean',
      group: 'content',
      initialValue: false,
    }),
    defineField({
      name: 'wallTone',
      title: 'Wall colour',
      type: 'string',
      group: 'look',
      options: { list: wallTones, layout: 'radio' },
      initialValue: 'plaster',
    }),
    defineField({
      name: 'lighting',
      title: 'Lighting mood',
      type: 'string',
      group: 'look',
      options: { list: lightingMoods, layout: 'radio' },
      initialValue: 'gallery',
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      group: 'look',
      options: { list: layouts, layout: 'radio' },
      initialValue: 'single',
    }),
    defineField({
      name: 'plinth',
      title: 'Plinth style',
      type: 'string',
      group: 'look',
      options: { list: plinthStyles, layout: 'radio' },
      initialValue: 'stone',
    }),
    defineField({
      name: 'accent',
      title: 'Accent colour',
      type: 'string',
      group: 'look',
      options: { list: accentColors, layout: 'radio' },
      initialValue: 'copper',
    }),
  ]
}
