import {SECTIONS, type Section} from '../catalog'

/**
 * GROQ queries for the Sanity dashboard.
 * Params used: $slug, $limit, $label (Women / Men / Kids) and $acc (the accessory types).
 */

/** Image fields: the asset, a tiny blurred preview (lqip) to show while loading, and the hotspot/crop set in the dashboard. */
const IMG = `asset->{_id, metadata{lqip}}, hotspot, crop`

const PRODUCT = `
  name, "slug": slug.current, code, audience, kidsFor, type, price, salePrice, sizes, soldOut, featured,
  description, features, fabric, fit, care, madeIn,
  colours[]{name, hex, images[]{${IMG}}},
  "collection": collection->{title, "slug": slug.current}
`
const PRODUCT_ORDER = `order(coalesce(sortOrder, 999) asc, _createdAt desc)`
const COLLECTION = `title, "slug": slug.current, subtitle, description, swatch{${IMG}}`

/** Which products belong to a section: accessories by type; Women / Men / Kids are the clothing ticked for them. */
const inSection = (s: Section) => (s === 'accessories' ? 'type in $acc' : '$label in audience && !(type in $acc)')

const photo = (k: Section) => `${k}{text, image{${IMG}}}`

export const settingsQuery = `*[_id == "siteSettings"][0]{..., windows{${SECTIONS.map((s) => photo(s.slug)).join(', ')}}}`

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
  "products": *[_type == "product" && references(^._id) && defined(slug.current)] | ${PRODUCT_ORDER}{${PRODUCT}}
}`

export const sectionProductsQuery = (s: Section) =>
  `*[_type == "product" && ${inSection(s)} && defined(slug.current)] | order(collection->order asc, coalesce(sortOrder, 999) asc){${PRODUCT}}`

export const sectionCountsQuery = `{${SECTIONS.map(
  (s) => `"${s.slug}": count(*[_type == "product" && ${inSection(s.slug).replace('$label', `"${s.label}"`)}])`,
).join(', ')}}`

export const featuredQuery = `*[_type == "product" && featured == true && defined(slug.current)] | order(_updatedAt desc)[0...$limit]{${PRODUCT}}`

export const productQuery = `*[_type == "product" && slug.current == $slug][0]{${PRODUCT}}`

export const productSlugsQuery = `*[_type == "product" && defined(slug.current)].slug.current`
