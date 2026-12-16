import ProductCard from '@/components/catalog/ProductCard'
import type {Product} from '@/lib/types'

/** A swipeable row of the pieces ticked "New" in the dashboard. */
export default function NewThisWeek({title, products, currency}: {title: string; products: Product[]; currency: string}) {
  if (!products.length) return null
  return (
    <section className="py-[clamp(48px,7vw,90px)]">
      <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-4 px-5">
        <h2 className="text-[clamp(28px,3.2vw,40px)]">{title}</h2>
        <span className="text-sm text-muted md:hidden">Swipe →</span>
      </div>
      {/* a swipe row on phones, a tidy grid of 5 per row from tablet width */}
      <div className="strip mx-auto mt-6 flex max-w-[1240px] gap-3 overflow-x-auto px-4 pb-4 sm:mt-8 md:grid md:grid-cols-4 md:gap-x-[22px] md:gap-y-10 md:overflow-visible md:px-5 lg:grid-cols-5">
        {products.map((p, i) => (
          <div key={p.slug} className="w-[min(240px,46vw)] flex-none md:w-auto">
            <ProductCard p={p} currency={currency} i={i} />
          </div>
        ))}
      </div>
    </section>
  )
}
