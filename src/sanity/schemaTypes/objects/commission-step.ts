import { defineField, defineType } from 'sanity'

export const commissionStep = defineType({
  name: 'commissionStep',
  title: 'Step',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'text', type: 'text', rows: 3 }),
  ],
})
