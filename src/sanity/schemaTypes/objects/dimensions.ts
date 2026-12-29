import { defineField, defineType } from 'sanity'

export const dimensions = defineType({
  name: 'dimensions',
  title: 'Size',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({ name: 'width', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'height', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'depth', type: 'number', validation: (r) => r.min(0) }),
    defineField({
      name: 'unit',
      type: 'string',
      options: { list: [{ title: 'inches', value: 'in' }, { title: 'centimetres', value: 'cm' }], layout: 'radio' },
      initialValue: 'in',
    }),
    defineField({
      name: 'note',
      title: 'Size note (optional)',
      type: 'string',
      description: 'For example "pendant 1.5 in wide, chain 18 in".',
    }),
  ],
})
