import 'server-only'
import {cache} from 'react'
import {client} from '@/sanity/lib/client'
import {focus, imageUrl} from '@/sanity/lib/image'
import {isSanityConfigured} from '@/sanity/env'
import catalogue from '@/seed/catalogue.json'
import type {Collection, Img, Product, Settings} from './types'

/* ------------------------------------------------------------------ *
 * Content comes from Sanity once NEXT_PUBLIC_SANITY_PROJECT_ID is set.
 * Until then the site runs on the sample catalogue in /seed, so you can
 * preview it straight away.
 * ------------------------------------------------------------------ */

const opts = {next: {revalidate: 60, tags: ['sanity']}}

// ---------- Sanity ----------
const productFields = `
  name, "slug": slug.current, code, category, price, salePrice, sizes, soldOut, featured,
  description, features, fabric, fit, care, madeIn,
  colours[]{name, hex, images[]{asset, hotspot}},
  "collection": collection->{title, "slug": slug.current}
`
const sImg = (img: any): Img => ({src: imageUrl(img, 900), large: imageUrl(img, 1800), pos: focus(img)})
const sProduct = (p: any): Product => ({
  ...p,
  sizes: p.sizes ?? [],
  colours: (p.colours ?? []).filter((c: any) => c?.images?.length).map((c: any) => ({name: c.name, hex: c.hex, images: c.images.map(sImg)})),
})
const sCollection = (c: any): Collection => ({
  slug: c.slug,
  title: c.title,
  subtitle: c.subtitle,
  description: c.description,
  window: {src: imageUrl(c.windowImage, 900), large: imageUrl(c.windowImage, 1400), pos: focus(c.windowImage)},
  products: c.products?.map(sProduct).filter((p: Product) => p.colours.length),
})

// ---------- Sample catalogue ----------
const seedImg = (file: string): Img => ({src: `/seed/${file}`, large: `/seed/${file}`, pos: '50% 22%'})
const seedCols = catalogue.collections
const seedProduct = (p: (typeof catalogue.products)[number]): Product => {
  const col = seedCols.find((c) => c.slug === p.collection)!
  return {
    ...p,
    collection: {slug: col.slug, title: col.title},
    colours: p.colours.map((c) => ({...c, images: c.images.map(seedImg)})),
  }
}
const seedCollection = (c: (typeof seedCols)[number], withProducts = false): Collection => ({
  slug: c.slug,
  title: c.title,
  subtitle: c.subtitle,
  description: c.description,
  window: {...seedImg(c.window), pos: '50% 20%'},
  products: withProducts ? catalogue.products.filter((p) => p.collection === c.slug).map(seedProduct) : undefined,
})

// ---------- Public API ----------
const defaults: Settings = {currency: 'AED', announcements: [], tagline: 'A summer escape awaits.', heroTitle: 'The art of Italian summer'}

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSanityConfigured) return {...defaults, ...catalogue.settings}
  const s = await client.fetch(`*[_id == "siteSettings"][0]`, {}, opts)
  return {...defaults, ...(s ?? {}), announcements: s?.announcements ?? []}
})

export const getCollections = cache(async (): Promise<Collection[]> => {
  if (!isSanityConfigured) return [...seedCols].sort((a, b) => a.order - b.order).map((c) => seedCollection(c))
  const rows = await client.fetch(`*[_type == "collection" && defined(slug.current)] | order(order asc){title, "slug": slug.current, subtitle, description, windowImage}`, {}, opts)
  return rows.map(sCollection)
})

export const getCollection = cache(async (slug: string): Promise<Collection | null> => {
  if (!isSanityConfigured) {
    const c = seedCols.find((x) => x.slug === slug)
    return c ? seedCollection(c, true) : null
  }
  const c = await client.fetch(
    `*[_type == "collection" && slug.current == $slug][0]{
      title, "slug": slug.current, subtitle, description, windowImage,
      "products": *[_type == "product" && references(^._id) && defined(slug.current)] | order(coalesce(sortOrder, 999) asc, _createdAt desc){${productFields}}
    }`,
    {slug},
    opts,
  )
  return c ? sCollection(c) : null
})

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  if (!isSanityConfigured) {
    const p = catalogue.products.find((x) => x.slug === slug)
    return p ? seedProduct(p) : null
  }
  const p = await client.fetch(`*[_type == "product" && slug.current == $slug][0]{${productFields}}`, {slug}, opts)
  return p ? sProduct(p) : null
})

export const getProductSlugs = async (): Promise<string[]> => {
  if (!isSanityConfigured) return catalogue.products.map((p) => p.slug)
  return client.fetch(`*[_type == "product" && defined(slug.current)].slug.current`, {}, opts)
}
