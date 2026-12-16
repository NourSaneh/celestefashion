/** src: small (cards) · srcSet: all sizes for the browser to pick from · large: product page · lqip: tiny blurred preview */
export type Img = {src: string; large: string; pos: string; srcSet?: string; lqip?: string}
export type Colour = {name: string; hex: string; images: Img[]}
export type Audience = 'women' | 'men' | 'kids' | 'accessories'
export const AUDIENCES: {slug: Audience; label: 'Women' | 'Men' | 'Kids' | 'Accessories'}[] = [
  {slug: 'women', label: 'Women'},
  {slug: 'men', label: 'Men'},
  {slug: 'kids', label: 'Kids'},
  {slug: 'accessories', label: 'Accessories'},
]
/** Product types shown under Accessories instead of on the Women / Men / Kids pages. */
export const ACCESSORY_TYPES = ['Earrings', 'Necklaces', 'Hats', 'Caps', 'Bags', 'Scarves', 'Pareos', 'Beach towels']
export type Product = {
  slug: string
  name: string
  code?: string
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
export type Collection = {slug: string; title: string; subtitle?: string; description?: string; swatch: Img; count?: number; products?: Product[]}
export type Window = {image: Img; text?: string}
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
  windows: Record<Audience, Window>
}
