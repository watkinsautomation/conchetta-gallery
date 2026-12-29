import { defineDocuments, defineLocations, type PresentationPluginOptions } from 'sanity/presentation'

export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: defineDocuments([
    { route: '/', filter: `_type == "gallery" && _id == "gallery"` },
    { route: '/work/:slug', filter: `_type == "work" && slug.current == $slug` },
  ]),
  locations: {
    gallery: defineLocations({ message: 'This is the gallery walk', locations: [{ title: 'Home', href: '/' }] }),
    work: defineLocations({
      select: { title: 'title', slug: 'slug.current' },
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{ title: doc.title || 'Untitled', href: `/work/${doc.slug}` }] : []),
          { title: 'Home', href: '/' },
        ],
      }),
    }),
    siteSettings: defineLocations({ message: 'Used on every page', tone: 'caution', locations: [{ title: 'Home', href: '/' }] }),
    interfaceText: defineLocations({ message: 'Used on every page', tone: 'caution', locations: [{ title: 'Home', href: '/' }] }),
  },
}
