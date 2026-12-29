import { defineArrayMember, defineField, defineType } from 'sanity'
import { ImagesIcon } from '@sanity/icons/Images'

export const work = defineType({
  name: 'work',
  title: 'Work',
  type: 'document',
  icon: ImagesIcon,
  groups: [
    { name: 'essentials', title: 'Essentials', default: true },
    { name: 'details', title: 'Details' },
    { name: 'selling', title: 'Selling and shipping' },
    { name: 'media', title: 'More photos and 3D' },
    { name: 'seo', title: 'Search and sharing' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'essentials',
      validation: (r) => r.required().error('Give the piece a title.'),
    }),
    defineField({
      name: 'mainImage',
      title: 'Main photo',
      type: 'accessibleImage',
      group: 'essentials',
      validation: (r) => r.required().error('Add at least one photo of the piece.'),
    }),
    defineField({
      name: 'availability',
      title: 'Is this piece available?',
      type: 'string',
      group: 'essentials',
      options: {
        list: [
          { title: 'Available', value: 'available' },
          { title: 'Reserved', value: 'reserved' },
          { title: 'Sold', value: 'sold' },
          { title: 'Not for sale', value: 'notForSale' },
        ],
        layout: 'radio',
      },
      initialValue: 'available',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'priceOnRequest',
      title: 'Show "price on request" instead of a price?',
      type: 'boolean',
      group: 'essentials',
      initialValue: false,
    }),
    defineField({
      name: 'price',
      title: 'Price (US dollars)',
      type: 'number',
      group: 'essentials',
      description: 'Whole dollars, for example 154.',
      hidden: ({ document }) => Boolean(document?.priceOnRequest),
      validation: (r) =>
        r.min(1).integer().custom((price, ctx) => {
          const doc = ctx.document as { priceOnRequest?: boolean; availability?: string } | undefined
          if (!doc?.priceOnRequest && doc?.availability === 'available' && !price)
            return 'Add a price, or turn on "price on request".'
          return true
        }),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'details',
      description: 'Made from the title. Click Generate.',
      options: { source: 'title', maxLength: 80 },
    }),
    defineField({ name: 'year', type: 'number', group: 'details', validation: (r) => r.min(1900).max(2100).integer() }),
    defineField({ name: 'category', type: 'reference', to: [{ type: 'category' }], group: 'details' }),
    defineField({ name: 'series', type: 'reference', to: [{ type: 'series' }], group: 'details' }),
    defineField({
      name: 'materials',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
    }),
    defineField({ name: 'dimensions', title: 'Size', type: 'dimensions', group: 'details' }),
    defineField({
      name: 'howMade',
      title: 'How it was made',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [] })],
    }),
    defineField({
      name: 'kind',
      title: 'What kind of piece is this?',
      type: 'string',
      group: 'selling',
      options: {
        list: [
          { title: 'One of a kind', value: 'original' },
          { title: 'Made to order', value: 'madeToOrder' },
          { title: 'Edition or print', value: 'edition' },
          { title: 'I make more of these', value: 'repeatable' },
        ],
        layout: 'radio',
      },
      initialValue: 'original',
    }),
    defineField({
      name: 'quantity',
      title: 'How many are ready to ship?',
      type: 'number',
      group: 'selling',
      initialValue: 1,
      hidden: ({ document }) => document?.kind === 'original' || document?.kind === 'madeToOrder',
      validation: (r) => r.min(0).integer(),
    }),
    defineField({
      name: 'edition',
      title: 'Edition details',
      type: 'object',
      group: 'selling',
      hidden: ({ document }) => document?.kind !== 'edition',
      fields: [
        defineField({ name: 'size', title: 'Edition size', type: 'number' }),
        defineField({ name: 'note', type: 'string' }),
      ],
    }),
    defineField({
      name: 'shippingBand',
      title: 'Parcel size',
      type: 'string',
      group: 'selling',
      description: 'Sets the flat shipping charge at checkout.',
      options: {
        list: [
          { title: 'Small', value: 'small' },
          { title: 'Medium', value: 'medium' },
          { title: 'Large', value: 'large' },
          { title: 'Pickup only', value: 'pickupOnly' },
        ],
        layout: 'radio',
      },
      initialValue: 'small',
    }),
    defineField({
      name: 'packedWeight',
      title: 'Packed weight (ounces)',
      type: 'number',
      group: 'selling',
      validation: (r) => r.min(0),
    }),
    defineField({ name: 'care', title: 'Care note', type: 'reference', to: [{ type: 'policyPage' }], group: 'selling' }),
    defineField({
      name: 'images',
      title: 'More photos',
      type: 'array',
      group: 'media',
      of: [defineArrayMember({ type: 'accessibleImage' })],
    }),
    defineField({
      name: 'model',
      title: '3D model (optional)',
      type: 'file',
      group: 'media',
      description: 'Only a real scan or model of this exact piece. A .glb file.',
      options: { accept: '.glb,model/gltf-binary' },
      fields: [defineField({ name: 'poster', title: 'Picture shown while it loads', type: 'accessibleImage' })],
    }),
    defineField({ name: 'featured', title: 'Feature on the home page?', type: 'boolean', group: 'details', initialValue: false }),
    defineField({ name: 'hidden', title: 'Hide from visitors?', type: 'boolean', group: 'details', initialValue: false }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'title', media: 'mainImage', availability: 'availability', price: 'price' },
    prepare: ({ title, media, availability, price }) => ({
      title,
      media,
      subtitle: [availability, price ? `$${price}` : null].filter(Boolean).join(' · '),
    }),
  },
})
