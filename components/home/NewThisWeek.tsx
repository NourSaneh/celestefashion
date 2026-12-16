import ProductCard from '@/components/catalog/ProductCard'
import type {Product} from '@/lib/types'

/** A swipeable row of the pieces ticked "New" in the dashboard. */
export default function NewThisWeek({products, currency}: {products: Product[]; currency: string}) {
  if (!products.length) return null
  return (
    <section className="py-[clamp(48px,7vw,90px)]">
      <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-4 px-5">
        <h2 className="text-[clamp(30px,4vw,46px)]">New this week</h2>
        <span className="text-sm text-muted">Swipe →</span>
      </div>
      <div className="strip mx-auto mt-6 flex max-w-[1240px] gap-3 overflow-x-auto px-4 pb-4 sm:mt-8 sm:gap-[22px] sm:px-5">
        {products.map((p, i) => (
          <div key={p.slug} className="w-[min(240px,46vw)] flex-none">
            <ProductCard p={p} currency={currency} i={i} />
          </div>
        ))}
      </div>
    </section>
  )
}
