import {SECTIONS, type Section} from '../catalog'

/**
 * GROQ queries for the Sanity dashboard.
 * Params used: $slug, $limit, $label (Women / Men / Kids) and $acc (the accessory types).
 */

/*
 * Keep list pages light: they only get what a card shows. Every product's data is sent to the browser
 * (the filters run there), so each extra field is multiplied by ~100 products.
 */

/** Image fields for lists: the asset, its main colour (placeholder while loading) and the hotspot/crop set in the dashboard. */
const IMG = `asset->{_id, metadata{palette{dominant{background}}}}, hotspot, crop`
/** Product-page images also get a tiny blurred preview (lqip). */
const IMG_FULL = `asset->{_id, metadata{lqip, palette{dominant{background}}}}, hotspot, crop`

const PRODUCT_ORDER = `order(coalesce(sortOrder, 999) asc, _createdAt desc)`

/** What a product card needs: no descriptions, and only the first two photos of each colour (main + hover). */
const PRODUCT_CARD = `
  name, "slug": slug.current, code, audience, kidsFor, type, price, salePrice, sizes, soldOut, featured,
  colours[]{name, hex, "images": images[0...2]{${IMG}}},
  "collection": collection->{title, "slug": slug.current}
`

/** Everything, for the product page, plus four more pieces from the same collection (one request, not two). */
const PRODUCT_FULL = `
  name, "slug": slug.current, code, audience, kidsFor, type, price, salePrice, sizes, soldOut, featured,
  description, features, fabric, fit, care, madeIn,
  colours[]{name, hex, images[]{${IMG_FULL}}},
  "collection": collection->{title, "slug": slug.current},
  "related": *[_type == "product" && collection._ref == ^.collection._ref && _id != ^._id && defined(slug.current)] | ${PRODUCT_ORDER}[0...4]{${PRODUCT_CARD}}
`

const COLLECTION = `title, "slug": slug.current, subtitle, description, swatch{${IMG}}`

/** Which products belong to a section: accessories by type; Women / Men / Kids are the clothing ticked for them. */
const inSection = (s: Section) => (s === 'accessories' ? 'type in $acc' : '$label in audience && !(type in $acc)')

const photo = (k: Section) => `${k}{text, image{${IMG}}}`

export const settingsQuery = `*[_id == "siteSettings"][0]{
  ...,
  windows{${SECTIONS.map((s) => photo(s.slug)).join(', ')}},
  heroLooks[]{_key, photo{${IMG}}, "product": product->{${PRODUCT_CARD}}}
}`

/** A photo for the Accessories panel when none is picked in the dashboard: the newest hat, else any accessory. */
export const accessoriesPhotoQuery = `coalesce(
  *[_type == "product" && type == "Hats" && defined(colours[0].images[0].asset)] | order(_updatedAt desc)[0],
  *[_type == "product" && type in $acc && defined(colours[0].images[0].asset)] | order(_updatedAt desc)[0]
).colours[0].images[0]{${IMG}}`

export const collectionsQuery = `*[_type == "collection" && defined(slug.current)] | order(order asc){
  ${COLLECTION}, "count": count(*[_type == "product" && references(^._id)])
}`

export const collectionQuery = `*[_type == "collection" && slug.current == $slug][0]{
  ${COLLECTION},
  "products": *[_type == "product" && references(^._id) && defined(slug.current)] | ${PRODUCT_ORDER}{${PRODUCT_CARD}}
}`

export const sectionProductsQuery = (s: Section) =>
  `*[_type == "product" && ${inSection(s)} && defined(slug.current)] | order(collection->order asc, coalesce(sortOrder, 999) asc){${PRODUCT_CARD}}`

export const sectionCountsQuery = `{${SECTIONS.map(
  (s) => `"${s.slug}": count(*[_type == "product" && ${inSection(s.slug).replace('$label', `"${s.label}"`)}])`,
).join(', ')}}`

export const featuredQuery = `*[_type == "product" && featured == true && defined(slug.current)] | order(_updatedAt desc)[0...$limit]{${PRODUCT_CARD}}`

export const productQuery = `*[_type == "product" && slug.current == $slug][0]{${PRODUCT_FULL}}`

export const productSlugsQuery = `*[_type == "product" && defined(slug.current)].slug.current`
