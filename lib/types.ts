import type {Section} from './catalog'

export type {Section}

/** A photo, ready for <Pic>. src: card size · srcSet: every size for the browser to choose from · large: product page · lqip: tiny blurred preview */
export type Img = {src: string; large: string; pos: string; srcSet?: string; lqip?: string}

export type Colour = {name: string; hex: string; images: Img[]}

export type Product = {
  slug: string
  name: string
  code?: string
  /** Women / Men / Kids */
  audience: string[]
  /** Girls and/or Boys, for kids pieces */
  kidsFor?: string[]
  type?: string
  price?: number | null
  salePrice?: number | null
  sizes: string[]
  soldOut?: boolean
  featured?: boolean
  colours: Colour[]
  description?: string
  features?: string[]
  fabric?: string
  fit?: string
  care?: string
  madeIn?: string
  collection: {slug: string; title: string}
}

export type Collection = {
  slug: string
  title: string
  subtitle?: string
  description?: string
  swatch: Img
  count?: number
  products?: Product[]
}

/** The photo and line shown for a section (homepage panel and the top of its page). */
export type SectionPhoto = {image: Img; text?: string}

export type Settings = {
  whatsapp?: string
  currency: string
  announcements: string[]
  tagline: string
  heroTitle: string
  heroText?: string
  storyTitle?: string
  storyText?: string
  instagram?: string
  tiktok?: string
  footerNote?: string
  /** Stored as "windows" in the dashboard, a name kept from the first design. */
  windows: Record<Section, SectionPhoto>
}
