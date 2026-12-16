import type {Collection, Product, Section, Settings} from '../types'

/**
 * What the site needs from a content source. Two implementations:
 *  - sanity.ts: the live dashboard (used once NEXT_PUBLIC_SANITY_PROJECT_ID is set)
 *  - seed.ts:   the sample catalogue in /seed (so the site runs before Sanity is connected)
 */
export type ContentSource = {
  getSettings(): Promise<Settings>
  getCollections(): Promise<Collection[]>
  /** One collection with its products, or null */
  getCollection(slug: string): Promise<Collection | null>
  /** The products shown on /women, /men, /kids or /accessories */
  getSectionProducts(section: Section): Promise<Product[]>
  getSectionCounts(): Promise<Record<Section, number>>
  /** Pieces ticked "New" in the dashboard, newest first */
  getFeatured(limit: number): Promise<Product[]>
  getProduct(slug: string): Promise<Product | null>
  getProductSlugs(): Promise<string[]>
}

/** Used when the dashboard has no value yet. */
import DEFAULT_TEXT from './default-text.json'

export const DEFAULT_SETTINGS: Omit<Settings, 'windows'> = {
  ...DEFAULT_TEXT,
  currency: 'AED',
  announcements: [],
  tagline: 'A summer escape awaits.',
  heroTitle: 'The art of Italian summer',
}

/** Shown on the homepage until FAQ entries are added in the dashboard. */
export {default as DEFAULT_FAQ} from './default-faq.json'

export const ACCESSORIES_FALLBACK_TEXT = 'Jewellery, hats, bags and beach towels'
