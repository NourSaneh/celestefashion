import {focus, imageBase} from '@/sanity/lib/image'
import {SECTIONS, isAccessory, type Section} from '@/lib/catalog'
import type {Collection, HeroSlide, Img, Product} from '../types'

/*
 * Turning raw dashboard data into the site's types, defensively.
 * Editors can save half-finished work, delete a collection that products still point to, or leave a field empty;
 * none of that may crash a page. The rule: a product is shown only when it is complete enough to display
 * (a name, an address, a collection and at least one colour with a photo). Anything else gets a safe default.
 */

/* eslint-disable @typescript-eslint/no-explicit-any -- this file is exactly where untyped data is checked */

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : [])
const HEX = /^#([0-9a-f]{3}){1,2}$/i
const FALLBACK_HEX = '#d9d2c4'

/** Drop empty fields: every byte here is sent to the browser once per product. */
const compact = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '')) as T

export function toImg(img: any, fallbackPos?: string): Img {
  return compact({
    base: img?.asset ? imageBase(img) : undefined,
    pos: focus(img, fallbackPos),
    lqip: str(img?.asset?.metadata?.lqip),
    bg: str(img?.asset?.metadata?.palette?.dominant?.background),
  })
}

/** A product ready to show, or null when it isn't complete yet. */
export function toProduct(p: any): Product | null {
  const name = str(p?.name)
  const slug = str(p?.slug)
  const collection = p?.collection && str(p.collection.slug) && str(p.collection.title)
  if (!name || !slug || !collection) return null

  const colours = (Array.isArray(p.colours) ? p.colours : [])
    .map((c: any) => ({
      name: str(c?.name) ?? 'Colour',
      hex: HEX.test(c?.hex ?? '') ? c.hex : FALLBACK_HEX,
      images: (Array.isArray(c?.images) ? c.images : []).filter((i: any) => i?.asset).map((i: any) => toImg(i)),
    }))
    .filter((c: {images: Img[]}) => c.images.length)
  if (!colours.length) return null

  const price = num(p.price)
  const sale = num(p.salePrice)
  const kidsFor = strings(p.kidsFor)
  return compact({
    name,
    slug,
    code: str(p.code),
    audience: strings(p.audience),
    kidsFor: kidsFor.length ? kidsFor : undefined,
    type: str(p.type),
    price,
    salePrice: sale != null && price != null && sale < price ? sale : undefined,
    sizes: strings(p.sizes),
    soldOut: p.soldOut === true || undefined,
    featured: p.featured === true || undefined,
    colours,
    description: str(p.description),
    features: strings(p.features).length ? strings(p.features) : undefined,
    fabric: str(p.fabric),
    fit: str(p.fit),
    care: str(p.care),
    madeIn: str(p.madeIn),
    collection: {slug: p.collection.slug.trim(), title: p.collection.title.trim()},
    related: Array.isArray(p.related) ? toProducts(p.related) : undefined,
  }) as Product
}

/** Many products, skipping the ones that aren't ready. */
export const toProducts = (rows: unknown): Product[] =>
  (Array.isArray(rows) ? rows : []).map(toProduct).filter((p): p is Product => p !== null)

export function toCollection(c: any): Collection | null {
  const slug = str(c?.slug)
  const title = str(c?.title)
  if (!slug || !title) return null
  return {
    slug,
    title,
    subtitle: str(c.subtitle),
    description: str(c.description),
    swatch: toImg(c.swatch, '50% 50%'),
    count: num(c.count),
    products: Array.isArray(c.products) ? toProducts(c.products) : undefined,
  }
}

export const toCollections = (rows: unknown): Collection[] =>
  (Array.isArray(rows) ? rows : []).map(toCollection).filter((c): c is Collection => c !== null)

/** FAQ entries with both a question and an answer. */
export const toFaq = (rows: unknown) =>
  (Array.isArray(rows) ? rows : [])
    .map((r: any) => ({question: str(r?.question), answer: str(r?.answer)}))
    .filter((r): r is {question: string; answer: string} => !!r.question && !!r.answer)

/** Section a product belongs to, for the hero label: accessories by type, otherwise the first audience ticked. */
const sectionOf = (p: Product): Section | null =>
  isAccessory(p.type) ? 'accessories' : (SECTIONS.find((s) => s.slug !== 'accessories' && p.audience.includes(s.label))?.slug ?? null)

/** Hero photos picked in the dashboard. Looks whose product was deleted or has no photo are skipped. */
export function toHeroSlides(rows: unknown): HeroSlide[] {
  if (!Array.isArray(rows)) return []
  return rows.flatMap((row: any, i): HeroSlide[] => {
    const p = toProduct(row?.product)
    const section = p && sectionOf(p)
    if (!p || !section) return []
    const image = row?.photo?.asset ? toImg(row.photo, '50% 20%') : p.colours[0].images[0]
    return [{key: str(row?._key) ?? `${p.slug}-${i}`, section, image, alt: p.name, href: `/p/${p.slug}`}]
  })
}
