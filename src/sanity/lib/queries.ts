import { defineQuery } from 'next-sanity'

export const SITE_CHROME_QUERY = defineQuery(`{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    _id, _type, siteName, artistName, positioning, city, email, phone,
    social[]{ _key, label, url },
    defaultWallTone, defaultAccent
  },
  "text": *[_type == "interfaceText" && _id == "interfaceText"][0]
}`)

export const SITE_SEO_QUERY = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  siteName, positioning, city, seo{ title, description }
}`)

const workCard = `
  _id, _type, title, "slug": slug.current, availability, priceOnRequest, price, kind,
  mainImage{ asset, hotspot, crop, alt, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions }
`

export const HOME_QUERY = defineQuery(`*[_type == "gallery" && _id == "gallery"][0]{
  _id, _type,
  rooms[]{
    _key, _type, title, "anchor": anchor.current, hidden, intro,
    wallTone, lighting, layout, plinth, accent,
    featuredWork->{ ${workCard} },
    works[]->{ ${workCard} }
  }
}`)
