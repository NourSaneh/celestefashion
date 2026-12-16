import Link from 'next/link'
import ProductGrid, {type Facet} from '@/components/catalog/ProductGrid'
import Pic from '@/components/ui/Pic'
import {ACCESSORY_TYPES, SECTIONS, sectionLabel} from '@/lib/catalog'
import {getSectionProducts, getSettings} from '@/lib/data'
import type {Product, Section} from '@/lib/types'
import Breadcrumbs from './Breadcrumbs'

/** Filter rows shown on each section page. */
const FACETS: Record<Section, Facet[]> = {
  women: ['collection', 'type'],
  men: ['collection', 'type'],
  kids: ['kids', 'collection', 'type'],
  accessories: ['type', 'for', 'collection'],
}

/** Accessories read best grouped by kind (jewellery, hats, bags …); clothing keeps collection order. */
const arrange = (section: Section, products: Product[]) =>
  section === 'accessories'
    ? [...products].sort(
        (x, y) =>
          (ACCESSORY_TYPES as readonly string[]).indexOf(x.type ?? '') - (ACCESSORY_TYPES as readonly string[]).indexOf(y.type ?? ''),
      )
    : products

/** /women, /men, /kids, /accessories: an arched photo header, links to the other sections, then the filterable grid. */
export default async function SectionPage({section}: {section: Section}) {
  const [all, s] = await Promise.all([getSectionProducts(section), getSettings()])
  const products = arrange(section, all)
  const label = sectionLabel(section)
  const photo = s.windows[section]
  return (
    <>
      <section className="mx-auto grid max-w-[1240px] items-center gap-[clamp(24px,5vw,72px)] px-5 pb-8 pt-7 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] md:py-[clamp(30px,5vw,70px)]">
        <div className="relative mx-auto aspect-[4/5] w-[min(100%,300px)] overflow-hidden rounded-[999px_999px_6px_6px] bg-[#eef0f2] shadow-[0_30px_50px_-30px_rgba(7,85,138,.55)] md:w-full md:max-w-[440px]">
          <Pic
            img={photo.image}
            alt={`Celeste ${label.toLowerCase()}`}
            sizes="(max-width: 768px) 90vw, 440px"
            priority
            pos={section === 'accessories' ? '50% 30%' : '50% 10%'}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div>
          <Breadcrumbs title={label} />
          <h1 className="text-[clamp(52px,8vw,100px)]">{label}</h1>
          {photo.text && <p className="mb-4 mt-2 font-serif text-[clamp(22px,2.4vw,28px)] italic text-terra">{photo.text}</p>}
          <p className="mt-5 text-[13px] tracking-[.08em] text-muted">{products.length} PIECES</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {SECTIONS.filter((x) => x.slug !== section).map((o) => (
              <Link
                key={o.slug}
                href={`/${o.slug}`}
                className="pill min-h-11 border border-line bg-card px-5 tracking-normal hover:border-terra"
              >
                {o.label} →
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ProductGrid products={products} currency={s.currency} facets={FACETS[section]} />
    </>
  )
}
