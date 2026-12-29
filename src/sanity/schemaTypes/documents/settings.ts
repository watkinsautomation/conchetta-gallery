import { defineArrayMember, defineField, defineType } from 'sanity'
import { CogIcon } from '@sanity/icons/Cog'
import { TranslateIcon } from '@sanity/icons/Translate'
import { PackageIcon } from '@sanity/icons/Package'
import { accentColors, wallTones } from '../shared/presets'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'identity', title: 'Name and contact', default: true },
    { name: 'look', title: 'Look' },
    { name: 'seo', title: 'Search and sharing' },
  ],
  fields: [
    defineField({ name: 'siteName', title: 'Shop name', type: 'string', group: 'identity', validation: (r) => r.required() }),
    defineField({ name: 'artistName', title: 'Artist name', type: 'string', group: 'identity' }),
    defineField({ name: 'positioning', title: 'One-line description', type: 'string', group: 'identity' }),
    defineField({ name: 'city', title: 'City', type: 'string', group: 'identity' }),
    defineField({
      name: 'email',
      title: 'Email for customers',
      type: 'string',
      group: 'identity',
      validation: (r) => r.email().error('This does not look like an email address.'),
    }),
    defineField({
      name: 'phone',
      title: 'Phone (optional)',
      type: 'string',
      group: 'identity',
      description: 'Leave empty to hide it.',
    }),
    defineField({ name: 'social', title: 'Social profiles', type: 'array', group: 'identity', of: [defineArrayMember({ type: 'socialLink' })] }),
    defineField({ name: 'newsletterText', title: 'Newsletter invitation', type: 'string', group: 'identity' }),
    defineField({
      name: 'defaultWallTone',
      title: 'Default wall colour',
      type: 'string',
      group: 'look',
      options: { list: wallTones, layout: 'radio' },
      initialValue: 'plaster',
    }),
    defineField({
      name: 'defaultAccent',
      title: 'Default accent colour',
      type: 'string',
      group: 'look',
      options: { list: accentColors, layout: 'radio' },
      initialValue: 'copper',
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
    defineField({
      name: 'googleListings',
      title: 'Share works with Google free listings?',
      type: 'boolean',
      group: 'seo',
      initialValue: false,
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
})

// Every word on buttons, menus and messages. Grouped the way they appear on the site.
type Item = [name: string, title: string, group: string]
const items: Item[] = [
  ['skipToContent', 'Skip-to-content link', 'navigation'],
  ['navShop', 'Menu: shop', 'navigation'],
  ['navAbout', 'Menu: about', 'navigation'],
  ['navCommissions', 'Menu: commissions', 'navigation'],
  ['navContact', 'Menu: contact', 'navigation'],
  ['roomIndexLabel', 'Room index heading', 'navigation'],
  ['statusAvailable', 'Label: available', 'status'],
  ['statusReserved', 'Label: reserved', 'status'],
  ['statusSold', 'Label: sold', 'status'],
  ['statusNotForSale', 'Label: not for sale', 'status'],
  ['priceOnRequest', 'Label: price on request', 'status'],
  ['buyButton', 'Button: buy', 'buttons'],
  ['askButton', 'Button: ask about this piece', 'buttons'],
  ['viewWorkLink', 'Link: view the piece', 'buttons'],
  ['plinthDescription', 'Description of the 3D plinth for screen readers', 'gallery'],
  ['editAddPrompt', 'Editor only: "Add…" prompt for empty fields', 'gallery'],
  ['editPreviewToggle', 'Editor only: preview full experience', 'gallery'],
  ['editCalmToggle', 'Editor only: back to calm editing', 'gallery'],
  ['editExitPreview', 'Editor only: leave preview', 'gallery'],
  ['footerNote', 'Footer note', 'footer'],
  ['cookieNotice', 'Cookie notice', 'footer'],
  ['notFoundTitle', '404 page: heading', 'notFound'],
  ['notFoundBody', '404 page: text', 'notFound'],
  ['notFoundLink', '404 page: link home', 'notFound'],
]

export const interfaceText = defineType({
  name: 'interfaceText',
  title: 'Words on buttons and messages',
  type: 'document',
  icon: TranslateIcon,
  groups: [
    { name: 'navigation', title: 'Menus', default: true },
    { name: 'status', title: 'Labels' },
    { name: 'buttons', title: 'Buttons' },
    { name: 'gallery', title: 'Gallery' },
    { name: 'footer', title: 'Footer' },
    { name: 'notFound', title: 'Page not found' },
  ],
  fields: items.map(([name, title, group]) => defineField({ name, title, type: 'string', group })),
  preview: { prepare: () => ({ title: 'Words on buttons and messages' }) },
})

export const shippingRates = defineType({
  name: 'shippingRates',
  title: 'Shipping',
  type: 'document',
  icon: PackageIcon,
  fields: [
    defineField({ name: 'small', title: 'Small parcel charge (US dollars)', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'medium', title: 'Medium parcel charge (US dollars)', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'large', title: 'Large parcel charge (US dollars)', type: 'number', validation: (r) => r.min(0) }),
    defineField({
      name: 'shipsTo',
      title: 'Countries we ship to',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Two-letter codes, for example US.',
      initialValue: ['US'],
    }),
    defineField({ name: 'handlingTime', title: 'Time from order to shipping', type: 'string' }),
    defineField({ name: 'pickupEnabled', title: 'Offer free local pickup?', type: 'boolean', initialValue: true }),
    defineField({ name: 'pickupText', title: 'Pickup wording at checkout', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Shipping' }) },
})
