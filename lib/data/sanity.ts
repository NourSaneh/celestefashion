import {client} from '@/sanity/lib/client'
import {focus, imageSrcSet, imageUrl} from '@/sanity/lib/image'
import {ACCESSORY_TYPES, SECTIONS, sectionLabel, type Section} from '../catalog'
import type {Collection, Img, Product, Settings} from '../types'
import * as q from './queries'
import {ACCESSORIES_FALLBACK_TEXT, DEFAULT_SETTINGS, type ContentSource} from './source'

/* eslint-disable @typescript-eslint/no-explicit-any -- raw query results are mapped into typed objects below */

/** Pages refresh their content from the dashboard at most once a minute (or right away via /api/revalidate). */
const fetchOptions: {next: {revalidate: number; tags: string[]}} = {next: {revalidate: 60, tags: ['sanity']}}

/**
 * Every query goes through here: a plain-string query, plain params and typed caching options.
 * (Passing literal query strings straight to client.fetch makes some editor TypeScript versions
 * try to type-check the GROQ itself and flag it.)
 */
type Params = Record<string, unknown>
const fetchQuery = <T = any>(query: string, params: Params = {}): Promise<T> =>
  (client.fetch as (q: string, p: Params, o: typeof fetchOptions) => Promise<T>)(query, params, fetchOptions)

const acc = [...ACCESSORY_TYPES]

// ---------- mapping raw results into the site's types ----------

const toImg = (img: any, fallbackPos?: string): Img => ({
  src: imageUrl(img, 480),
  srcSet: imageSrcSet(img),
  large: imageUrl(img, 1600),
  lqip: img?.asset?.metadata?.lqip,
  pos: focus(img, fallbackPos),
})

const toProduct = (p: any): Product => ({
  ...p,
  audience: p.audience ?? [],
  kidsFor: p.kidsFor ?? [],
  sizes: p.sizes ?? [],
  colours: (p.colours ?? [])
    .filter((c: any) => c?.images?.length)
    .map((c: any) => ({name: c.name, hex: c.hex, images: c.images.map((i: any) => toImg(i))})),
})

/** A product without any photo isn't shown. */
const withPhotos = (ps: Product[]) => ps.filter((p) => p.colours.length)

const toCollection = (c: any): Collection => ({
  slug: c.slug,
  title: c.title,
  subtitle: c.subtitle,
  description: c.description,
  swatch: toImg(c.swatch, '50% 50%'),
  count: c.count,
  products: c.products ? withPhotos(c.products.map(toProduct)) : undefined,
})

// ---------- the source ----------

export const sanitySource: ContentSource = {
  async getSettings() {
    const s = await fetchQuery(q.settingsQuery)
    const windows = {...(s?.windows ?? {})}
    if (!windows.accessories?.image?.asset) {
      // a missing panel photo should never break the site
      const image = await fetchQuery(q.accessoriesPhotoQuery, {acc}).catch(() => null)
      if (image) windows.accessories = {text: windows.accessories?.text ?? ACCESSORIES_FALLBACK_TEXT, image}
    }
    const photo = (k: Section) => ({text: windows[k]?.text, image: toImg(windows[k]?.image, '50% 20%')})
    return {
      ...DEFAULT_SETTINGS,
      ...(s ?? {}),
      announcements: s?.announcements ?? [],
      windows: Object.fromEntries(SECTIONS.map(({slug}) => [slug, photo(slug)])) as Settings['windows'],
    }
  },

  async getCollections() {
    return (await fetchQuery(q.collectionsQuery)).map(toCollection)
  },

  async getCollection(slug) {
    const c = await fetchQuery(q.collectionQuery, {slug})
    return c ? toCollection(c) : null
  },

  async getSectionProducts(section) {
    const rows = await fetchQuery(q.sectionProductsQuery(section), {label: sectionLabel(section), acc})
    return withPhotos(rows.map(toProduct))
  },

  getSectionCounts() {
    return fetchQuery(q.sectionCountsQuery, {acc})
  },

  async getFeatured(limit) {
    return withPhotos((await fetchQuery(q.featuredQuery, {limit})).map(toProduct))
  },

  async getProduct(slug) {
    const p = await fetchQuery(q.productQuery, {slug})
    return p ? toProduct(p) : null
  },

  getProductSlugs() {
    return fetchQuery(q.productSlugsQuery)
  },
}
