import {client} from '@/sanity/lib/client'
import {focus, imageBase} from '@/sanity/lib/image'
import {ACCESSORY_TYPES, SECTIONS, sectionLabel, type Section} from '../catalog'
import type {Collection, Img, Product, Settings} from '../types'
import * as q from './queries'
import {ACCESSORIES_FALLBACK_TEXT, DEFAULT_FAQ, DEFAULT_SETTINGS, type ContentSource} from './source'

/* eslint-disable @typescript-eslint/no-explicit-any -- raw query results are mapped into typed objects below */

/*
 * How Sanity is used (keeping well inside the free plan):
 *  - Visitors never query Sanity. Pages are built here and served from Vercel's cache worldwide.
 *  - Each query's result is cached by Next.js for an hour and shared by every page that asks for it,
 *    so a rebuild of 100 pages that all need the settings still makes one settings request.
 *  - Queries go to Sanity's API CDN (useCdn: true), which has the bigger free quota (1M/month).
 *  - Publishing in the dashboard calls the webhook (/api/revalidate), which clears the 'sanity' tag
 *    so changes show straight away instead of waiting for the hour.
 */
const fetchOptions: {next: {revalidate: number; tags: string[]}} = {next: {revalidate: 3600, tags: ['sanity']}}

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

/** Drop empty fields: every byte here is sent to the browser once per product. */
const compact = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '')) as T

const toImg = (img: any, fallbackPos?: string): Img =>
  compact({
    base: imageBase(img),
    pos: focus(img, fallbackPos),
    lqip: img?.asset?.metadata?.lqip,
    bg: img?.asset?.metadata?.palette?.dominant?.background,
  })

const toProduct = (p: any): Product =>
  compact({
    ...p,
    audience: p.audience ?? [],
    kidsFor: p.kidsFor?.length ? p.kidsFor : undefined,
    sizes: p.sizes ?? [],
    colours: (p.colours ?? [])
      .filter((c: any) => c?.images?.length)
      .map((c: any) => ({name: c.name, hex: c.hex, images: c.images.map((i: any) => toImg(i))})),
    related: p.related ? withPhotos(p.related.map(toProduct)) : undefined,
  })

/** A product without any photo isn't shown. */
function withPhotos(ps: Product[]) {
  return ps.filter((p) => p.colours.length)
}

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
      faq: s?.faq?.length ? s.faq : DEFAULT_FAQ,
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
