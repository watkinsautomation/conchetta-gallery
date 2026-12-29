import type { StructureResolver } from 'sanity/structure'

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      singleton(S, 'gallery', 'Gallery walk'),
      S.documentTypeListItem('work').title('Works'),
      S.divider(),
      singleton(S, 'about', 'About'),
      singleton(S, 'commissions', 'Commissions'),
      S.documentTypeListItem('processStory').title('Process stories'),
      S.documentTypeListItem('event').title('Open studio dates'),
      S.documentTypeListItem('policyPage').title('Policy and info pages'),
      S.divider(),
      S.documentTypeListItem('category').title('Categories'),
      S.documentTypeListItem('series').title('Series'),
      S.divider(),
      singleton(S, 'shippingRates', 'Shipping'),
      singleton(S, 'interfaceText', 'Words on buttons and messages'),
      singleton(S, 'siteSettings', 'Site settings'),
    ])
