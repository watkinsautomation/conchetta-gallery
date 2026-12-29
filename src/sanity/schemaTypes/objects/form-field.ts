import { defineField, defineType } from 'sanity'

export const formField = defineType({
  name: 'formField',
  title: 'Form question',
  type: 'object',
  fields: [
    defineField({
      name: 'key',
      title: 'Question id',
      type: 'string',
      description: 'Set by the developer. Leave as it is.',
      readOnly: true,
    }),
    defineField({ name: 'label', title: 'Question', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'help', title: 'Help text (optional)', type: 'string' }),
    defineField({ name: 'placeholder', title: 'Example answer shown in the box (optional)', type: 'string' }),
    defineField({
      name: 'options',
      title: 'Choices (for pick-one questions)',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({ name: 'required', title: 'Must be answered?', type: 'boolean', initialValue: false }),
  ],
  preview: { select: { title: 'label', subtitle: 'key' } },
})
