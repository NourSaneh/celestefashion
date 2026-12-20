import type {Section} from '@/lib/catalog'
import type {HeroSlide} from '@/lib/types'

/**
 * The built-in hero looks, used until photos are picked in the dashboard (Settings → Homepage photos).
 * The photos that swipe in the homepage hero, in order. To change a look: put the photo in /public/hero
 * (a 1000px-wide .webp plus a 640px "-640" copy for phones) and point `slug` at the product being worn.
 * If that product is ever removed, its "Shop this look" button simply disappears.
 */
export type HeroLook = {
  section: Section
  slug: string
  file: string // name in /public/hero, without .webp
  alt: string
  bg: string // shown while the photo loads, taken from the photo's own background
}

export const HERO_LOOKS: HeroLook[] = [
  {
    section: 'women',
    slug: 'carretto-high-low-halter-maxi',
    file: 'women-carretto',
    alt: 'Model in the Carretto high-low halter maxi dress',
    bg: '#fcecd7',
  },
  {section: 'men', slug: 'mens-majolica-shirt', file: 'men-majolica', alt: 'Man in the turquoise majolica shirt', bg: '#f2dec6'},
  {
    section: 'kids',
    slug: 'kids-majolica-ruffle-dress',
    file: 'kids-ruffle',
    alt: 'Girl in the yellow majolica ruffle dress',
    bg: '#f3f4f6',
  },
  {
    section: 'women',
    slug: 'rose-lace-halter-maxi',
    file: 'women-lace',
    alt: 'Model in the white rose lace halter maxi dress',
    bg: '#73c7eb',
  },
  {
    section: 'kids',
    slug: 'kids-majolica-shirt-shorts',
    file: 'kids-set',
    alt: 'Boy in the turquoise majolica shirt and shorts',
    bg: '#e6e6e8',
  },
]

/** The built-in looks as hero slides; `slugs` are the products that exist, so a removed one loses its link. */
export const builtInSlides = (slugs: string[]): HeroSlide[] =>
  HERO_LOOKS.map((l) => ({
    key: l.file,
    section: l.section,
    alt: l.alt,
    image: {small: `/hero/${l.file}-640.webp`, file: `/hero/${l.file}.webp`, pos: '50% 0%', bg: l.bg},
    href: slugs.includes(l.slug) ? `/p/${l.slug}` : undefined,
  }))
