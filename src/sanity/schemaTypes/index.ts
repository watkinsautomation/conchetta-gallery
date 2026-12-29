import { accessibleImage } from './objects/accessible-image'
import { dimensions } from './objects/dimensions'
import { seo } from './objects/seo'
import { socialLink } from './objects/social-link'
import { cvEntry } from './objects/cv-entry'
import { formField } from './objects/form-field'
import { commissionStep } from './objects/commission-step'
import { roomTypes } from './objects/rooms'
import { work } from './documents/work'
import { category, series } from './documents/taxonomy'
import { gallery } from './documents/gallery'
import { about, commissions, event, policyPage, processStory } from './documents/content-pages'
import { interfaceText, shippingRates, siteSettings } from './documents/settings'

export const singletonTypes = ['gallery', 'about', 'commissions', 'siteSettings', 'interfaceText', 'shippingRates'] as const

export const schemaTypes = [
  accessibleImage,
  dimensions,
  seo,
  socialLink,
  cvEntry,
  formField,
  commissionStep,
  ...roomTypes,
  work,
  category,
  series,
  gallery,
  processStory,
  about,
  commissions,
  event,
  policyPage,
  siteSettings,
  interfaceText,
  shippingRates,
]
