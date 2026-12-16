import {ACCESSORY_TYPES, sectionLabel} from '@/lib/catalog'
import {getSectionProducts, getSettings} from '@/lib/data'
import type {Product, Section} from '@/lib/types'
import type {Facet} from '@/components/catalog/useFacets'
import SectionBrowser from './SectionBrowser'

/** Filter rows shown on each section page. */
const FACETS: Record<Section, Facet[]> = {
  women: ['collection', 'type'],
  men: ['collection', 'type'],
  kids: ['kids', 'collection', 'type'],
  accessories: ['type', 'for', 'collection'],
}

const accessoryOrder = ACCESSORY_TYPES as readonly string[]

/** Accessories read best grouped by kind (jewellery, hats, bags …); clothing keeps collection order. */
const arrange = (section: Section, products: Product[]) =>
  section === 'accessories'
    ? [...products].sort((x, y) => accessoryOrder.indexOf(x.type ?? '') - accessoryOrder.indexOf(y.type ?? ''))
    : products

/** /women, /men, /kids, /accessories: title and all the controls together, then the products. */
export default async function SectionPage({section}: {section: Section}) {
  const [all, s] = await Promise.all([getSectionProducts(section), getSettings()])
  const label = sectionLabel(section)
  return <SectionBrowser section={section} label={label} products={arrange(section, all)} currency={s.currency} facets={FACETS[section]} />
}
