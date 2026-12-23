import type {Section} from './catalog'

export type {Section}

/**
 * A photo, kept compact so pages stay light: sizes are worked out from it by lib/img.ts.
 *  - Sanity photos: `base` is the CDN address without a width.
 *  - Sample-catalogue photos: `small` (480px WebP) and `file` (1000px JPG).
 * While it loads, <Pic> shows a plain cream skeleton box (`noSkeleton` turns it off for hover photos).
 * `bg` is the photo's main colour, used behind hero slides.
 */
export type Img = {base?: string; small?: string; file?: string; pos: string; lqip?: string; bg?: string; noSkeleton?: boolean}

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
  /** Product page only: a few more pieces from the same collection */
  related?: Product[]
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

/** One photo in the homepage hero: what it shows, which section it belongs to, and the product it links to. */
export type HeroSlide = {key: string; section: Section; image: Img; alt: string; href?: string}

/** The photo and line shown for a section (homepage panel and the top of its page). */
export type SectionPhoto = {image: Img; text?: string}

export type Settings = {
  whatsapp?: string
  currency: string
  announcements: string[]
  tagline: string
  heroTitle: string
  heroText?: string
  /** Short headings and texts on the homepage; each falls back to lib/data/default-text.json when left empty */
  heroEyebrow: string
  shopTitle: string
  collectionsTitle: string
  collectionsText: string
  newTitle: string
  faqTitle: string
  orderTitle: string
  orderText: string
  /** The message that opens in WhatsApp when someone taps a WhatsApp button */
  whatsappGreeting: string
  /** Chosen in the dashboard; empty means the built-in looks */
  heroLooks?: HeroSlide[]
  storyTitle?: string
  storyText?: string
  instagram?: string
  tiktok?: string
  footerNote?: string
  /** Homepage FAQ, edited in Site settings */
  faq?: {question: string; answer: string}[]
  /** Stored as "windows" in the dashboard, a name kept from the first design. */
  windows: Record<Section, SectionPhoto>
}
