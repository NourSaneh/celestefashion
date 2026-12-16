/**
 * The shop's vocabulary, in one place.
 *
 * The dashboard (Sanity schema), the filters, the pages and the menu all read these lists,
 * so adding a product type or a section is a one-line change here.
 * Keep this file free of imports: it is used both by the website and by the Sanity Studio.
 */

/** Top-level sections of the shop: each gets a page (/women …), a homepage panel and a menu link. */
export const SECTIONS = [
  {slug: 'women', label: 'Women'},
  {slug: 'men', label: 'Men'},
  {slug: 'kids', label: 'Kids'},
  {slug: 'accessories', label: 'Accessories'},
] as const

export type Section = (typeof SECTIONS)[number]['slug']

/** Who a piece is for: the "For" ticks in the dashboard. Accessories is decided by type instead (below). */
export const AUDIENCE_LABELS = ['Women', 'Men', 'Kids'] as const

/** Kids pieces can be ticked Girls and/or Boys; the Kids page filters on it. */
export const KIDS_GROUPS = ['Girls', 'Boys'] as const

/** Clothing types, in the order the filter buttons show them. */
export const CLOTHING_TYPES = ['Dresses', 'Sets', 'Tops & shirts', 'Shorts & skirts', 'Swim'] as const

/** Types that live on the Accessories page instead of Women / Men / Kids, in filter order. */
export const ACCESSORY_TYPES = ['Earrings', 'Necklaces', 'Hats', 'Caps', 'Bags', 'Scarves', 'Pareos', 'Beach towels'] as const

/** Types that belong to no section page (they still show in their collection). */
export const OTHER_TYPES = ['Home'] as const

/** Every product type: the dashboard dropdown, and the order of the Type filter buttons. */
export const PRODUCT_TYPES = [...CLOTHING_TYPES, ...ACCESSORY_TYPES, ...OTHER_TYPES] as const

/** Quick picks offered in the dashboard's Sizes field. */
export const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'S/M', 'L/XL', 'One size', '2Y', '4Y', '6Y', '8Y', '10Y', '12Y', '14Y']

/** Photos of these types are centred rather than framed on the face. */
export const CENTRED_PHOTO_TYPES: readonly string[] = [...ACCESSORY_TYPES, ...OTHER_TYPES]

export const isAccessory = (type?: string | null) => (ACCESSORY_TYPES as readonly string[]).includes(type ?? '')
export const sectionLabel = (s: Section) => SECTIONS.find((x) => x.slug === s)!.label
