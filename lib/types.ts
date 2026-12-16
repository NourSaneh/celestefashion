export type Img = {src: string; large: string; pos: string}
export type Colour = {name: string; hex: string; images: Img[]}
export type Product = {
  slug: string
  name: string
  code?: string
  category?: string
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
export type Collection = {slug: string; title: string; subtitle?: string; description?: string; window: Img; products?: Product[]}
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
}
