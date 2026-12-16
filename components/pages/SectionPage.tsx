import Pic from '@/components/ui/Pic'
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

/** /women, /men, /kids, /accessories: arched photo, title and all the controls together, then the products. */
export default async function SectionPage({section}: {section: Section}) {
  const [all, s] = await Promise.all([getSectionProducts(section), getSettings()])
  const label = sectionLabel(section)
  const photo = s.windows[section]
  return (
    <SectionBrowser
      section={section}
      label={label}
      tagline={photo.text}
      products={arrange(section, all)}
      currency={s.currency}
      facets={FACETS[section]}
      photo={
        <div className="relative mx-auto hidden aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-[999px_999px_6px_6px] bg-[#eef0f2] shadow-[0_30px_50px_-30px_rgba(7,85,138,.55)] lg:block">
          <Pic
            img={photo.image}
            alt={`Celeste ${label.toLowerCase()}`}
            sizes="380px"
            priority
            pos={section === 'accessories' ? '50% 30%' : '50% 10%'}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      }
    />
  )
}
