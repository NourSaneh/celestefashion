import catalogue from '@/seed/catalogue.json'
import {SECTIONS, isAccessory, sectionLabel, type Section} from '../catalog'
import type {Collection, Img, Product, Settings} from '../types'
import {DEFAULT_SETTINGS, type ContentSource} from './source'

/**
 * The sample catalogue in /seed/catalogue.json, with its photos in /public/seed.
 * Used until Sanity is connected, and imported into Sanity by `npm run seed`.
 */

type SeedProduct = (typeof catalogue.products)[number]

/** Photos: a 480px WebP for cards (in /seed/sm) and the 1000px JPG for larger screens. */
const seedImg = (file: string, pos = '50% 22%'): Img => ({small: `/seed/sm/${file.replace(/\.jpg$/, '.webp')}`, file: `/seed/${file}`, pos})

const collections = [...catalogue.collections].sort((a, b) => a.order - b.order)
const collectionOrder = collections.map((c) => c.slug)

const toProduct = (p: SeedProduct): Product => {
  const col = collections.find((c) => c.slug === p.collection)!
  return {
    ...p,
    collection: {slug: col.slug, title: col.title},
    colours: p.colours.map((c) => ({...c, images: c.images.map((f) => seedImg(f))})),
  }
}

/** Lists get only what a card shows (same as the Sanity card query): first two photos per colour, no descriptions. */
const toCard = (p: SeedProduct): Product => {
  const {madeIn: _madeIn, ...card} = toProduct(p)
  return {...card, colours: card.colours.map((c) => ({...c, images: c.images.slice(0, 2)}))}
}

const toCollection = (c: (typeof collections)[number], withProducts = false): Collection => {
  const ps = catalogue.products.filter((p) => p.collection === c.slug)
  return {
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    swatch: seedImg(c.swatch, '50% 50%'),
    count: ps.length,
    products: withProducts ? ps.map(toCard) : undefined,
  }
}

/** Accessories by type; Women / Men / Kids are the clothing ticked for them (same rule as the Sanity query). */
const inSection = (p: SeedProduct, s: Section) =>
  s === 'accessories' ? isAccessory(p.type) : p.audience.includes(sectionLabel(s)) && !isAccessory(p.type)

export const seedSource: ContentSource = {
  async getSettings() {
    // heroLooks in the catalogue is only for the import script; without a dashboard the built-in looks are used
    const {windows, heroLooks: _heroLooks, ...s} = catalogue.settings
    const photo = (k: Section) => ({text: windows[k].text, image: seedImg(windows[k].image, '50% 18%')})
    return {
      ...DEFAULT_SETTINGS,
      ...s,
      windows: Object.fromEntries(SECTIONS.map(({slug}) => [slug, photo(slug)])) as Settings['windows'],
    }
  },

  async getCollections() {
    return collections.map((c) => toCollection(c))
  },

  async getCollection(slug) {
    const c = collections.find((x) => x.slug === slug)
    return c ? toCollection(c, true) : null
  },

  async getSectionProducts(section) {
    return catalogue.products
      .filter((p) => inSection(p, section))
      .sort((x, y) => collectionOrder.indexOf(x.collection) - collectionOrder.indexOf(y.collection) || x.sortOrder - y.sortOrder)
      .map(toCard)
  },

  async getSectionCounts() {
    return Object.fromEntries(SECTIONS.map(({slug}) => [slug, catalogue.products.filter((p) => inSection(p, slug)).length])) as Record<
      Section,
      number
    >
  },

  async getFeatured(limit) {
    return [...catalogue.products]
      .filter((p) => p.featured)
      .sort((a, b) => b.sortOrder - a.sortOrder)
      .slice(0, limit)
      .map(toCard)
  },

  async getProduct(slug) {
    const p = catalogue.products.find((x) => x.slug === slug)
    if (!p) return null
    const related = catalogue.products
      .filter((x) => x.collection === p.collection && x.slug !== p.slug)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .slice(0, 4)
      .map(toCard)
    return {...toProduct(p), related}
  },

  async getProductSlugs() {
    return catalogue.products.map((p) => p.slug)
  },
}
