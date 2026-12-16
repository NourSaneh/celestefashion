import {client} from '@/sanity/lib/client'
import {ACCESSORY_TYPES, SECTIONS, sectionLabel, type Section} from '../catalog'
import type {Settings} from '../types'
import {toCollection, toCollections, toFaq, toImg, toProduct, toProducts, toHeroSlides} from './map'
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
      announcements: (s?.announcements ?? []).filter((a: unknown) => typeof a === 'string' && a.trim()),
      faq: toFaq(s?.faq).length ? toFaq(s?.faq) : DEFAULT_FAQ,
      windows: Object.fromEntries(SECTIONS.map(({slug}) => [slug, photo(slug)])) as Settings['windows'],
      heroLooks: toHeroSlides(s?.heroLooks),
    }
  },

  async getCollections() {
    return toCollections(await fetchQuery(q.collectionsQuery))
  },

  async getCollection(slug) {
    const c = await fetchQuery(q.collectionQuery, {slug})
    return toCollection(c)
  },

  async getSectionProducts(section) {
    const rows = await fetchQuery(q.sectionProductsQuery(section), {label: sectionLabel(section), acc})
    return toProducts(rows)
  },

  async getSectionCounts() {
    const c = (await fetchQuery(q.sectionCountsQuery, {acc})) ?? {}
    return Object.fromEntries(SECTIONS.map(({slug}) => [slug, Number(c[slug]) || 0])) as Record<Section, number>
  },

  async getFeatured(limit) {
    return toProducts(await fetchQuery(q.featuredQuery, {limit}))
  },

  async getProduct(slug) {
    const p = await fetchQuery(q.productQuery, {slug})
    return toProduct(p)
  },

  async getProductSlugs() {
    const slugs = await fetchQuery(q.productSlugsQuery)
    return Array.isArray(slugs) ? slugs.filter((s): s is string => typeof s === 'string') : []
  },
}
