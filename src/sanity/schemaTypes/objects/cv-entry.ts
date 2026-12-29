import { defineField, defineType } from 'sanity'

export const cvEntry = defineType({
  name: 'cvEntry',
  title: 'CV entry',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {
        list: ['Exhibition', 'Award', 'Residency', 'Grant', 'Press', 'Education', 'Collection'].map((t) => ({
          title: t,
          value: t.toLowerCase(),
        })),
      },
    }),
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'place', type: 'string' }),
    defineField({ name: 'year', type: 'number' }),
    defineField({
      name: 'confirmed',
      title: 'Is this confirmed and okay to show?',
      type: 'boolean',
      description: 'Only confirmed entries appear on the site.',
      initialValue: false,
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'year' } },
})
