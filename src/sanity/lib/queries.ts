import { defineQuery } from 'next-sanity'

export const SITE_CHROME_QUERY = defineQuery(`{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    _id, _type, siteName, artistName, positioning, city, email, phone, newsletterText,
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

const img = `asset, hotspot, crop, alt, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions`

const workInRoom = `${workCard}, year, materials, dimensions`

export const HOME_QUERY = defineQuery(`{
  "gallery": *[_type == "gallery" && _id == "gallery"][0]{
    _id, _type,
    rooms[]{
      _key, _type, title, "anchor": anchor.current, hidden, intro,
      wallTone, lighting, layout, plinth, accent,
      opening,
      featuredWork->{ ${workInRoom} },
      works[]->{ ${workInRoom} },
      stories[]->{ _id, _type, title, text, image{ ${img} } }
    }
  },
  "about": *[_type == "about" && _id == "about"][0]{
    _id, _type, heading, statement,
    portrait{ ${img} },
    studioPhotos[0...2]{ _key, ${img} }
  },
  "commissions": *[_type == "commissions" && _id == "commissions"][0]{
    _id, _type, heading, intro, steps[]{ _key, title, text }, startingPrice, depositPercent, typicalTime
  },
  "events": *[_type == "event" && dateTime(start) > dateTime(now())] | order(start asc)[0...3]{ _id, _type, title, start, end, place, note }
}`)

export const SHOP_QUERY = defineQuery(`{
  "works": *[_type == "work" && hidden != true && defined(slug.current)
    && (!defined($category) || category->slug.current == $category)
    && (!defined($status) || availability == $status)
  ] | order(coalesce(year, 0) desc, _createdAt desc){ ${workCard}, year, "category": category->{ _id, title, "slug": slug.current } },
  "categories": *[_type == "category" && defined(slug.current)] | order(title asc){ _id, title, "slug": slug.current }
}`)

export const WORK_QUERY = defineQuery(`*[_type == "work" && slug.current == $slug && hidden != true][0]{
  ${workCard}, year, materials, dimensions, howMade, quantity, shippingBand,
  edition, seo{ title, description },
  images[]{ _key, asset, hotspot, crop, alt, caption, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions },
  "category": category->{ title, "slug": slug.current },
  "series": series->{ title }
}`)

export const WORK_SLUGS_QUERY = defineQuery(`*[_type == "work" && defined(slug.current) && hidden != true]{ "slug": slug.current }`)

export const WORK_CHECKOUT_QUERY = defineQuery(`*[_type == "work" && _id == $id][0]{
  _id, title, "slug": slug.current, availability, priceOnRequest, price, kind, quantity, shippingBand, hidden,
  "image": mainImage.asset->url
}`)

export const SHIPPING_QUERY = defineQuery(`*[_type == "shippingRates" && _id == "shippingRates"][0]{
  small, medium, large, shipsTo, shipsWorldwide, internationalSurcharge, internationalLabel, handlingTime, shippingLabel, pickupEnabled, pickupText, localPrice, checkoutNote
}`)

export const ABOUT_QUERY = defineQuery(`*[_type == "about" && _id == "about"][0]{
  _id, _type, heading, statement, bio,
  portrait{ asset, hotspot, crop, alt, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions },
  studioPhotos[]{ _key, asset, hotspot, crop, alt, "lqip": asset->metadata.lqip, "dimensions": asset->metadata.dimensions },
  "cv": cv[confirmed == true]{ _key, kind, title, place, year }
}`)

export const COMMISSIONS_QUERY = defineQuery(`*[_type == "commissions" && _id == "commissions"][0]{
  _id, _type, heading, intro, steps[]{ _key, title, text }, startingPrice, depositPercent, typicalTime,
  formFields[]{ _key, key, label, help, placeholder, options, required }, successMessage
}`)

export const POLICY_QUERY = defineQuery(`*[_type == "policyPage" && slug.current == $slug][0]{
  _id, _type, title, body, effectiveDate, seo{ title, description }
}`)

export const CONTACT_QUERY = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{ _id, contactSubjects }`)
